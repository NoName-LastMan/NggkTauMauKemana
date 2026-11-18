package controllers

import (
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
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	brief := models.PermintaanJasa{
		ID:           "pmj_" + uuid.New().String()[:12],
		UmkmID:       umkm.ID,
		KategoriJasa: req.KategoriJasa,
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
	id := c.Params("id")

	var brief models.PermintaanJasa
	if err := config.DB.
		Preload("Umkm").
		Preload("KreatorTerpilih").
		Where("id = ?", id).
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

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where("id = ? AND umkmId = ?", req.PermintaanID, umkm.ID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}

	if brief.KreatorTerpilihID == nil {
		return utils.SendError(c, fiber.StatusBadRequest, "BAD_REQUEST", "Belum ada kreator yang terpilih untuk pekerjaan ini.")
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
			Rating:       req.Rating,
			Catatan:      &catatan,
			DicatatPada:  time.Now(),
		}
		return tx.Create(&history).Error
	})

	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui status kerja sama.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Status kerja sama berhasil dicatat.")
}
