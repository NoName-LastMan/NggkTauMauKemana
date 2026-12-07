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
	MasalahID              string                 `json:"masalahId"`
	Jenis                  string                 `json:"jenis"` // KREATOR | SUPPLIER
	Judul                  string                 `json:"judul"`
	AlternatifTerpilihID   string                 `json:"alternatifTerpilihId"`
	PilihanAkhirID         string                 `json:"pilihanAkhirId"`
	PeringkatTeratasID     string                 `json:"peringkatTeratasId"`
	RekomendasiTeratasID   string                 `json:"rekomendasiTeratasId"`
	Alasan                 string                 `json:"alasan"`
	PeringkatJSON          []fiber.Map            `json:"peringkatJson"`
	PeringkatSnapshot      []fiber.Map            `json:"peringkatSnapshot"`
	BobotDipakai           map[string]interface{} `json:"bobotDipakai"`
	RingkasanMasukan       map[string]interface{} `json:"ringkasanMasukan"`
	RekomendasiSistem      string                 `json:"rekomendasiSistem"`
	RekomendasiTeratasNama string                 `json:"rekomendasiTeratasNama"`
	PilihanAkhir           string                 `json:"pilihanAkhir"`
	PilihanAkhirNama       string                 `json:"pilihanAkhirNama"`
	ReferensiID            string                 `json:"referensiId"`
}

func firstNonEmpty(vals ...string) string {
	for _, v := range vals {
		if s := strings.TrimSpace(v); s != "" {
			return s
		}
	}
	return ""
}

func CommitDecision(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req DecisionCommitRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	terpilihID := firstNonEmpty(req.AlternatifTerpilihID, req.PilihanAkhirID)
	teratasID := firstNonEmpty(req.PeringkatTeratasID, req.RekomendasiTeratasID)
	rekomNama := firstNonEmpty(req.RekomendasiSistem, req.RekomendasiTeratasNama)
	pilihanNama := firstNonEmpty(req.PilihanAkhir, req.PilihanAkhirNama)
	judul := firstNonEmpty(req.Judul, "Keputusan SAW "+req.Jenis)

	peringkat := req.PeringkatJSON
	if len(peringkat) == 0 {
		peringkat = req.PeringkatSnapshot
	}

	if req.Jenis != "KREATOR" && req.Jenis != "SUPPLIER" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Jenis keputusan harus KREATOR atau SUPPLIER.")
	}
	if terpilihID == "" || teratasID == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Alternatif terpilih dan peringkat teratas wajib diisi.")
	}

	berbeda := terpilihID != teratasID
	if berbeda && len(strings.TrimSpace(req.Alasan)) < 10 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Karena pilihan berbeda dari rekomendasi teratas, tulis alasan minimal 10 karakter.")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	// Validasi eksistensi dan kepemilikan alternatif terpilih sebelum mencatat keputusan
	if req.Jenis == "KREATOR" {
		var count int64
		config.DB.Model(&models.Kreator{}).
			Where(`"id" = ? AND "statusVerifikasi" = ?`, terpilihID, "TERVERIFIKASI").
			Count(&count)
		if count == 0 {
			return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Kreator terpilih tidak ditemukan atau belum terverifikasi.")
		}
		if req.ReferensiID != "" {
			var brief models.PermintaanJasa
			if err := config.DB.Where(`"id" = ? AND "umkmId" = ?`, req.ReferensiID, umkm.ID).First(&brief).Error; err != nil {
				return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa terkait tidak ditemukan.")
			}
			var histCount int64
			config.DB.Model(&models.HistoriKerja{}).Where(`"permintaanId" = ?`, brief.ID).Count(&histCount)
			if brief.Status == "SELESAI" || brief.Status == "BATAL" || histCount > 0 {
				return utils.SendError(c, fiber.StatusConflict, "BRIEF_FINAL", "Permintaan jasa ini sudah final (selesai atau dibatalkan) sehingga pilihan kreator tidak dapat diubah.")
			}
		}
	} else {
		var count int64
		config.DB.Model(&models.Supplier{}).
			Where(`"id" = ? AND "umkmId" = ?`, terpilihID, umkm.ID).
			Count(&count)
		if count == 0 {
			return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Supplier terpilih tidak ditemukan pada akun UMKM Anda.")
		}
	}

	peringkatBytes, _ := json.Marshal(peringkat)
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
				Judul:       judul,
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
			RekomendasiTeratasID: teratasID,
			PilihanAkhirID:       terpilihID,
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
			RekomendasiSistem: rekomNama,
			PilihanAkhir:      pilihanNama,
			BerbedaDariSaran:  berbeda,
			Alasan:            alasanPtr,
			Waktu:             now,
		}
		if err := tx.Create(&logKeputusan).Error; err != nil {
			return err
		}

		if req.Jenis == "KREATOR" && req.ReferensiID != "" {
			if err := tx.Model(&models.PermintaanJasa{}).
				Where(`"id" = ? AND "umkmId" = ?`, req.ReferensiID, umkm.ID).
				Updates(map[string]interface{}{
					"status":            "DIPILIH",
					"kreatorTerpilihId": terpilihID,
				}).Error; err != nil {
				return err
			}
			if err := tx.Model(&models.PenawaranJasa{}).
				Where(`"permintaanId" = ? AND "kreatorId" = ?`, req.ReferensiID, terpilihID).
				Update("status", "DITERIMA").Error; err != nil {
				return err
			}
			if err := tx.Model(&models.PenawaranJasa{}).
				Where(`"permintaanId" = ? AND "kreatorId" != ? AND "status" = ?`, req.ReferensiID, terpilihID, "MENUNGGU").
				Update("status", "DITOLAK").Error; err != nil {
				return err
			}
		}

		return nil
	})

	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan komitmen keputusan SAW.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, nil, "Keputusan berhasil disimpan dan dicatat dalam riwayat.")
}

type riwayatLogDTO struct {
	models.LogKeputusan
	HistoriKerja *models.HistoriKerja `json:"historiKerja,omitempty"`
}

func GetRiwayatKeputusan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var logs []models.LogKeputusan
	if err := config.DB.
		Preload("Masalah.Hasil").
		Where(`"penggunaId" = ?`, userID).
		Order(`"waktu" DESC`).
		Find(&logs).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat log riwayat keputusan.")
	}

	// Lampirkan outcome HistoriKerja untuk log KREATOR lewat 1 query batch (hindari N+1)
	refIDs := make([]string, 0)
	for _, l := range logs {
		if l.Jenis == "KREATOR" && l.Masalah != nil && l.Masalah.ReferensiID != nil && *l.Masalah.ReferensiID != "" {
			refIDs = append(refIDs, *l.Masalah.ReferensiID)
		}
	}

	histMap := make(map[string]models.HistoriKerja)
	if len(refIDs) > 0 {
		var histories []models.HistoriKerja
		config.DB.Where(`"permintaanId" IN ?`, refIDs).Order(`"dicatatPada" DESC`).Find(&histories)
		for _, h := range histories {
			if _, exists := histMap[h.PermintaanID]; !exists {
				histMap[h.PermintaanID] = h
			}
		}
	}

	result := make([]riwayatLogDTO, len(logs))
	for i, l := range logs {
		dto := riwayatLogDTO{LogKeputusan: l}
		if l.Masalah != nil && l.Masalah.ReferensiID != nil {
			if h, ok := histMap[*l.Masalah.ReferensiID]; ok {
				hCopy := h
				dto.HistoriKerja = &hCopy
			}
		}
		result[i] = dto
	}

	return utils.SendSuccess(c, fiber.StatusOK, result, "Riwayat keputusan berhasil dimuat.")
}

type EvaluateOutcomeRequest struct {
	StatusHasil     string `json:"statusHasil"` // SESUAI_HARAPAN | TERLAMBAT | KUALITAS_KURANG | BATAL
	RatingHasil     int    `json:"ratingHasil"` // 1..5
	CatatanEvaluasi string `json:"catatanEvaluasi"`
}

func EvaluateDecisionOutcome(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	logID := c.Params("id")
	if logID == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "ID log keputusan wajib diisi.")
	}

	var req EvaluateOutcomeRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	switch req.StatusHasil {
	case "SESUAI_HARAPAN", "TERLAMBAT", "KUALITAS_KURANG", "BATAL":
	default:
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Status hasil harus SESUAI_HARAPAN, TERLAMBAT, KUALITAS_KURANG, atau BATAL.")
	}
	if req.RatingHasil < 1 || req.RatingHasil > 5 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Rating evaluasi hasil harus berada pada rentang 1 sampai 5.")
	}

	var logRow models.LogKeputusan
	if err := config.DB.Where(`"id" = ? AND "penggunaId" = ?`, logID, userID).First(&logRow).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Catatan keputusan tidak ditemukan.")
	}
	if logRow.Jenis != "SUPPLIER" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Evaluasi hasil keputusan kreator dicatat langsung melalui status permintaan jasa terkait.")
	}

	now := time.Now()
	catatan := strings.TrimSpace(req.CatatanEvaluasi)
	var catatanPtr *string
	if catatan != "" {
		catatanPtr = &catatan
	}

	if err := config.DB.Model(&logRow).Updates(map[string]interface{}{
		"statusHasil":     req.StatusHasil,
		"ratingHasil":     req.RatingHasil,
		"catatanEvaluasi": catatanPtr,
		"dievaluasiPada":  now,
	}).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan evaluasi hasil keputusan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"id":              logRow.ID,
		"statusHasil":     req.StatusHasil,
		"ratingHasil":     req.RatingHasil,
		"catatanEvaluasi": catatanPtr,
		"dievaluasiPada":  now,
	}, "Evaluasi pasca-keputusan berhasil disimpan.")
}
