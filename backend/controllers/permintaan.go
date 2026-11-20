package controllers

import (
	"math"
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type CreateBriefRequest struct {
	KategoriJasa string `json:"kategoriJasa"`
	Deskripsi    string `json:"deskripsi"`
	AnggaranMaks int    `json:"anggaranMaks"`
	TenggatHari  int    `json:"tenggatHari"`
}

type WorkHistoryRequest struct {
	PermintaanID string `json:"permintaanId"`
	Selesai      bool   `json:"selesai"`
	Rating       int    `json:"rating"`
	Catatan      string `json:"catatan"`
}

func CreatePermintaanJasa(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req CreateBriefRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.Deskripsi) == "" || req.AnggaranMaks <= 0 || req.TenggatHari <= 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Data permintaan jasa tidak lengkap.")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	brief := models.PermintaanJasa{
		ID:           "pmj_" + uuid.New().String()[:12],
		UmkmID:       umkm.ID,
		KategoriJasa: strings.TrimSpace(req.KategoriJasa),
		Deskripsi:    strings.TrimSpace(req.Deskripsi),
		AnggaranMaks: req.AnggaranMaks,
		TenggatHari:  req.TenggatHari,
		Status:       "MENINJAU",
		DibuatPada:   time.Now(),
	}

	if err := config.DB.Create(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan permintaan jasa.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, fiber.Map{
		"id": brief.ID,
	}, "Permintaan jasa berhasil diajukan.")
}

func GetPermintaanJasaDetail(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	id := c.Params("id")

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.
		Preload("Umkm").
		Preload("KreatorTerpilih").
		Preload("HistoriKerja").
		Where(`"id" = ? AND "umkmId" = ?`, id, umkm.ID).
		First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, brief, "Detail permintaan jasa berhasil dimuat.")
}

func RecordWorkCompletion(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req WorkHistoryRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if req.Selesai && (req.Rating < 1 || req.Rating > 5) {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Rating hasil kerja selesai harus antara 1 sampai 5.")
	}
	storedRating := 0
	if req.Selesai {
		storedRating = req.Rating
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where(`"id" = ? AND "umkmId" = ?`, req.PermintaanID, umkm.ID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}

	if brief.KreatorTerpilihID == nil {
		return utils.SendError(c, fiber.StatusBadRequest, "BAD_REQUEST", "Belum ada kreator yang terpilih untuk pekerjaan ini.")
	}

	var existingCount int64
	config.DB.Model(&models.HistoriKerja{}).Where(`"permintaanId" = ?`, brief.ID).Count(&existingCount)
	if existingCount > 0 {
		return utils.SendError(c, fiber.StatusConflict, "ALREADY_RECORDED", "Hasil kerja sama untuk permintaan ini sudah pernah dicatat.")
	}

	newStatus := "BATAL"
	if req.Selesai {
		newStatus = "SELESAI"
	}

	err := config.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&brief).Update("status", newStatus).Error; err != nil {
			return err
		}

		catatan := strings.TrimSpace(req.Catatan)
		history := models.HistoriKerja{
			ID:           "his_" + uuid.New().String()[:12],
			PermintaanID: brief.ID,
			UmkmID:       umkm.ID,
			KreatorID:    *brief.KreatorTerpilihID,
			Selesai:      req.Selesai,
			Rating:       storedRating,
			Catatan:      &catatan,
			DicatatPada:  time.Now(),
		}
		if err := tx.Create(&history).Error; err != nil {
			return err
		}

		// Hanya hitung ulang ratingHistori dari pekerjaan yang benar-benar selesai
		var completedCount int64
		if err := tx.Model(&models.HistoriKerja{}).
			Where(`"kreatorId" = ? AND "selesai" = ? AND "rating" > 0`, *brief.KreatorTerpilihID, true).
			Count(&completedCount).Error; err != nil {
			return err
		}
		if completedCount > 0 {
			var avgRating float64
			if err := tx.Model(&models.HistoriKerja{}).
				Where(`"kreatorId" = ? AND "selesai" = ? AND "rating" > 0`, *brief.KreatorTerpilihID, true).
				Select(`COALESCE(AVG("rating"), 4.5)`).
				Scan(&avgRating).Error; err != nil {
				return err
			}
			rounded := math.Round(avgRating*10) / 10
			return tx.Model(&models.Kreator{}).
				Where(`"id" = ?`, *brief.KreatorTerpilihID).
				Update("ratingHistori", rounded).Error
		}
		return nil
	})

	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui status kerja sama.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Status kerja sama dan rating kreator berhasil dicatat.")
}
