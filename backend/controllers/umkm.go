package controllers

import (
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
)

func GetUmkmDashboard(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var umkm models.Umkm
	if err := config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Where(`"penggunaId" = ?`, userID).
		First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM belum ditemukan untuk akun ini.")
	}

	var briefTerbuka, pesananBerjalan, pesananSelesai int64
	config.DB.Model(&models.PermintaanJasa{}).Where(`"umkmId" = ? AND "status" = ?`, umkm.ID, "MENINJAU").Count(&briefTerbuka)
	config.DB.Model(&models.PermintaanJasa{}).Where(`"umkmId" = ? AND "status" IN ?`, umkm.ID, []string{"DIPILIH", "DIKERJAKAN"}).Count(&pesananBerjalan)
	config.DB.Model(&models.PermintaanJasa{}).Where(`"umkmId" = ? AND "status" = ?`, umkm.ID, "SELESAI").Count(&pesananSelesai)

	var pesananTerbaru []models.PermintaanJasa
	config.DB.
		Preload("Layanan").
		Preload("KreatorTerpilih.Kategori").
		Preload("KreatorTerpilih.Lokasi").
		Preload("HistoriKerja").
		Preload("Penawaran").
		Where(`"umkmId" = ?`, umkm.ID).
		Order(`"dibuatPada" DESC`).
		Limit(15).
		Find(&pesananTerbaru)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"umkm": umkm,
		"ringkasan": fiber.Map{
			"briefTerbuka":    briefTerbuka,
			"pesananBerjalan": pesananBerjalan,
			"pesananSelesai":  pesananSelesai,
		},
		"pesananTerbaru": pesananTerbaru,
	}, "Dashboard UMKM berhasil dimuat.")
}

type UpdateProfilUmkmRequest struct {
	NamaUsaha     string `json:"namaUsaha"`
	Deskripsi     string `json:"deskripsi"`
	AlamatLengkap string `json:"alamatLengkap"`
	Kontak        string `json:"kontak"`
	FotoSampul    string `json:"fotoSampul"`
	KategoriID    string `json:"kategoriId"`
	LokasiID      string `json:"lokasiId"`
}

func sanitizeLocalImagePath(raw, fallback string) string {
	clean := strings.TrimSpace(raw)
	if (strings.HasPrefix(clean, "/images/") || strings.HasPrefix(clean, "/uploads/")) && !strings.Contains(clean, "..") {
		return clean
	}
	return fallback
}

func UpdateProfilUmkm(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req UpdateProfilUmkmRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	updates := map[string]interface{}{
		"diperbarui": time.Now(),
	}
	if v := strings.TrimSpace(req.NamaUsaha); v != "" {
		updates["namaUsaha"] = v
	}
	if v := strings.TrimSpace(req.Deskripsi); v != "" {
		updates["deskripsi"] = v
	}
	if v := strings.TrimSpace(req.AlamatLengkap); v != "" {
		updates["alamatLengkap"] = v
	}
	if v := strings.TrimSpace(req.Kontak); v != "" {
		updates["kontak"] = v
	}
	if strings.TrimSpace(req.FotoSampul) != "" {
		updates["fotoSampul"] = sanitizeLocalImagePath(req.FotoSampul, "/images/hero-umkm-kopi.jpg")
	}
	if v := strings.TrimSpace(req.KategoriID); v != "" {
		updates["kategoriId"] = v
	}
	if v := strings.TrimSpace(req.LokasiID); v != "" {
		updates["lokasiId"] = v
	}

	if err := config.DB.Model(&umkm).Updates(updates).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui profil usaha UMKM.")
	}

	config.DB.Preload("Kategori").Preload("Lokasi").Where(`"id" = ?`, umkm.ID).First(&umkm)

	return utils.SendSuccess(c, fiber.StatusOK, umkm, "Profil usaha UMKM berhasil diperbarui.")
}
