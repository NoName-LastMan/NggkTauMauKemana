package controllers

import (
	"strings"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type SupplierRequest struct {
	Nama           string  `json:"nama"`
	BahanUtama     string  `json:"bahanUtama"`
	HargaPerUnit   int     `json:"hargaPerUnit"`
	KualitasSkor   float64 `json:"kualitasSkor"`
	WaktuKirimHari int     `json:"waktuKirimHari"`
	Tersedia       bool    `json:"tersedia"`
	Kontak         string  `json:"kontak"`
}

func GetSuppliers(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var suppliers []models.Supplier
	config.DB.Where("umkmId = ?", umkm.ID).Find(&suppliers)

	return utils.SendSuccess(c, fiber.StatusOK, suppliers, "Daftar supplier berhasil dimuat.")
}

func CreateSupplier(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req SupplierRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.Nama) == "" || req.HargaPerUnit <= 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Nama supplier dan harga yang valid wajib diisi.")
	}

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	supplier := models.Supplier{
		ID:             "sup_" + uuid.New().String()[:12],
		UmkmID:         umkm.ID,
		Nama:           strings.TrimSpace(req.Nama),
		BahanUtama:     strings.TrimSpace(req.BahanUtama),
		HargaPerUnit:   req.HargaPerUnit,
		KualitasSkor:   req.KualitasSkor,
		WaktuKirimHari: req.WaktuKirimHari,
		Tersedia:       req.Tersedia,
		Kontak:         strings.TrimSpace(req.Kontak),
	}

	if err := config.DB.Create(&supplier).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan supplier.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, supplier, "Supplier berhasil ditambahkan.")
}

func UpdateSupplier(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	id := c.Params("id")

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var req SupplierRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	updates := map[string]interface{}{}
	if strings.TrimSpace(req.Nama) != "" {
		updates["nama"] = strings.TrimSpace(req.Nama)
	}
	if strings.TrimSpace(req.BahanUtama) != "" {
		updates["bahanUtama"] = strings.TrimSpace(req.BahanUtama)
	}
	if req.HargaPerUnit > 0 {
		updates["hargaPerUnit"] = req.HargaPerUnit
	}
	if req.KualitasSkor > 0 {
		updates["kualitasSkor"] = req.KualitasSkor
	}
	if req.WaktuKirimHari > 0 {
		updates["waktuKirimHari"] = req.WaktuKirimHari
	}
	updates["tersedia"] = req.Tersedia
	if strings.TrimSpace(req.Kontak) != "" {
		updates["kontak"] = strings.TrimSpace(req.Kontak)
	}

	result := config.DB.Model(&models.Supplier{}).Where("id = ? AND umkmId = ?", id, umkm.ID).Updates(updates)
	if result.Error != nil || result.RowsAffected == 0 {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Supplier tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Supplier berhasil diperbarui.")
}

func DeleteSupplier(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	id := c.Params("id")
	if id == "" {
		id = c.Query("id")
	}

	var umkm models.Umkm
	if err := config.DB.Where("penggunaId = ?", userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	result := config.DB.Where("id = ? AND umkmId = ?", id, umkm.ID).Delete(&models.Supplier{})
	if result.Error != nil || result.RowsAffected == 0 {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Supplier tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Supplier berhasil dihapus.")
}
