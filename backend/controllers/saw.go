package controllers

import (
	"encoding/json"
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DecisionCommitRequest struct {
	MasalahID            string                 `json:"masalahId"`
	Jenis                string                 `json:"jenis"` // KREATOR | SUPPLIER
	AlternatifTerpilihID string                 `json:"alternatifTerpilihId"`
	PeringkatTeratasID   string                 `json:"peringkatTeratasId"`
	Alasan               string                 `json:"alasan"`
	PeringkatJSON        []fiber.Map            `json:"peringkatJson"`
	BobotDipakai         map[string]interface{} `json:"bobotDipakai"`
	RingkasanMasukan     map[string]interface{} `json:"ringkasanMasukan"`
	RekomendasiSistem    string                 `json:"rekomendasiSistem"`
	PilihanAkhir         string                 `json:"pilihanAkhir"`
	ReferensiID          string                 `json:"referensiId"`
}

func CommitDecision(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req DecisionCommitRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if req.AlternatifTerpilihID == "" || req.PeringkatTeratasID == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Alternatif terpilih dan peringkat teratas wajib ada.")
	}

	berbeda := req.AlternatifTerpilihID != req.PeringkatTeratasID
	if berbeda && len(strings.TrimSpace(req.Alasan)) < 10 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Karena pilihan berbeda dari rekomendasi teratas, tulis alasan minimal 10 karakter (BR-05).")
	}

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	peringkatBytes, _ := json.Marshal(req.PeringkatJSON)
	bobotBytes, _ := json.Marshal(req.BobotDipakai)
	ringkasanBytes, _ := json.Marshal(req.RingkasanMasukan)

	now := time.Now()
	var alasanPtr *string
	if strings.TrimSpace(req.Alasan) != "" {
		al := strings.TrimSpace(req.Alasan)
		alasanPtr = &al
	}

	err := config.DB.Transaction(func(tx *gorm.DB) error {
		masalahID := req.MasalahID
		if masalahID == "" {
			masalahID = "msk_" + uuid.New().String()[:12]
			var refPtr *string
			if req.ReferensiID != "" {
				ref := req.ReferensiID
				refPtr = &ref
			}
			masalah := models.MasalahKeputusan{
				ID:          masalahID,
				UmkmID:      umkm.ID,
				Jenis:       req.Jenis,
				Judul:       "Keputusan SAW " + req.Jenis,
				ReferensiID: refPtr,
				DibuatPada:  now,
			}
			if err := tx.Create(&masalah).Error; err != nil {
				return err
			}
		}

		hasil := models.HasilKeputusan{
			ID:                   "hsl_" + uuid.New().String()[:12],
			MasalahID:            masalahID,
			PeringkatJSON:        string(peringkatBytes),
			RekomendasiTeratasID: req.PeringkatTeratasID,
			PilihanAkhirID:       req.AlternatifTerpilihID,
			AlasanPilihan:        alasanPtr,
			DitetapkanPada:       now,
		}
		if err := tx.Create(&hasil).Error; err != nil {
			return err
		}

		logKeputusan := models.LogKeputusan{
			ID:                "log_" + uuid.New().String()[:12],
			PenggunaID:        userID,
			MasalahID:         masalahID,
			Jenis:             req.Jenis,
			RingkasanMasukan:  string(ringkasanBytes),
			BobotDipakai:      string(bobotBytes),
			RekomendasiSistem: req.RekomendasiSistem,
			PilihanAkhir:      req.PilihanAkhir,
			BerbedaDariSaran:  berbeda,
			Alasan:            alasanPtr,
			Waktu:             now,
		}
		if err := tx.Create(&logKeputusan).Error; err != nil {
			return err
		}

		if req.Jenis == "KREATOR" && req.ReferensiID != "" {
			_ = tx.Model(&models.PermintaanJasa{}).
				Where("id = ?", req.ReferensiID).
				Updates(map[string]interface{}{
					"status":            "DIPILIH",
					"kreatorTerpilihId": req.AlternatifTerpilihID,
				})
		}

		return nil
	})

	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan komitmen keputusan SAW.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, nil, "Keputusan berhasil disimpan dan dicatat dalam audit log.")
}

func GetRiwayatKeputusan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var logs []models.LogKeputusan
	if err := config.DB.Where("penggunaId = ?", userID).Order("waktu DESC").Find(&logs).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat log riwayat keputusan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, logs, "Riwayat keputusan berhasil dimuat.")
}
