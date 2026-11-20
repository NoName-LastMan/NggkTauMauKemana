package controllers

import (
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type EstimasiStokRequest struct {
	NamaProduk          string  `json:"namaProduk"`
	RerataPenjualan     float64 `json:"rerataPenjualan"`
	FaktorPenyesuaian   float64 `json:"faktorPenyesuaian"`
	StokSaatIni         int     `json:"stokSaatIni"`
	PerkiraanPermintaan int     `json:"perkiraanPermintaan"`
	OpsiDipilih         string  `json:"opsiDipilih"`
}

func GetEstimasiStok(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var list []models.EstimasiStok
	config.DB.Where(`"umkmId" = ?`, umkm.ID).Order(`"dibuatPada" DESC`).Find(&list)

	return utils.SendSuccess(c, fiber.StatusOK, list, "Riwayat estimasi stok berhasil dimuat.")
}

func CreateEstimasiStok(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req EstimasiStokRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.NamaProduk) == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Nama produk wajib diisi.")
	}
	if req.RerataPenjualan < 0 || req.FaktorPenyesuaian <= 0 || req.StokSaatIni < 0 || req.PerkiraanPermintaan < 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Parameter penjualan, stok, dan perkiraan permintaan tidak boleh negatif, serta faktor penyesuaian harus > 0.")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	estimasi := models.EstimasiStok{
		ID:                  "stk_" + uuid.New().String()[:12],
		UmkmID:              umkm.ID,
		NamaProduk:          strings.TrimSpace(req.NamaProduk),
		RerataPenjualan:     req.RerataPenjualan,
		FaktorPenyesuaian:   req.FaktorPenyesuaian,
		StokSaatIni:         req.StokSaatIni,
		PerkiraanPermintaan: req.PerkiraanPermintaan,
		OpsiDipilih:         req.OpsiDipilih,
		DibuatPada:          time.Now(),
	}

	if err := config.DB.Create(&estimasi).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan estimasi stok.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, estimasi, "Hasil estimasi stok berhasil disimpan.")
}
