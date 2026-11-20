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

	var productCount int64
	config.DB.Model(&models.Produk{}).Where(`"umkmId" = ?`, umkm.ID).Count(&productCount)

	var supplierCount int64
	config.DB.Model(&models.Supplier{}).Where(`"umkmId" = ?`, umkm.ID).Count(&supplierCount)

	var activeBriefs []models.PermintaanJasa
	config.DB.
		Preload("KreatorTerpilih").
		Preload("HistoriKerja").
		Where(`"umkmId" = ?`, umkm.ID).
		Order(`"dibuatPada" DESC`).
		Limit(10).
		Find(&activeBriefs)

	var decisionCount int64
	config.DB.Model(&models.LogKeputusan{}).Where(`"penggunaId" = ?`, userID).Count(&decisionCount)

	var recentLogs []models.LogKeputusan
	config.DB.
		Where(`"penggunaId" = ?`, userID).
		Order(`"waktu" DESC`).
		Limit(5).
		Find(&recentLogs)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"umkm":          umkm,
		"productCount":  productCount,
		"supplierCount": supplierCount,
		"decisionCount": decisionCount,
		"activeBriefs":  activeBriefs,
		"recentLogs":    recentLogs,
	}, "Dashboard UMKM berhasil dimuat.")
}

type UpdateEtalaseRequest struct {
	NamaUsaha     string `json:"namaUsaha"`
	Deskripsi     string `json:"deskripsi"`
	AlamatLengkap string `json:"alamatLengkap"`
	JamBuka       string `json:"jamBuka"`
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

func UpdateProfilEtalase(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req UpdateEtalaseRequest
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
	if strings.TrimSpace(req.NamaUsaha) != "" {
		updates["namaUsaha"] = strings.TrimSpace(req.NamaUsaha)
	}
	if strings.TrimSpace(req.Deskripsi) != "" {
		updates["deskripsi"] = strings.TrimSpace(req.Deskripsi)
	}
	if strings.TrimSpace(req.AlamatLengkap) != "" {
		updates["alamatLengkap"] = strings.TrimSpace(req.AlamatLengkap)
	}
	if strings.TrimSpace(req.JamBuka) != "" {
		updates["jamBuka"] = strings.TrimSpace(req.JamBuka)
	}
	if strings.TrimSpace(req.Kontak) != "" {
		updates["kontak"] = strings.TrimSpace(req.Kontak)
	}
	if strings.TrimSpace(req.FotoSampul) != "" {
		updates["fotoSampul"] = sanitizeLocalImagePath(req.FotoSampul, "/images/hero-umkm-kopi.jpg")
	}
	if req.KategoriID != "" {
		updates["kategoriId"] = req.KategoriID
	}
	if req.LokasiID != "" {
		updates["lokasiId"] = req.LokasiID
	}

	if err := config.DB.Model(&umkm).Updates(updates).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui profil etalase.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, umkm, "Profil etalase berhasil diperbarui.")
}

type CreateProductRequest struct {
	Nama      string `json:"nama"`
	Harga     int    `json:"harga"`
	Deskripsi string `json:"deskripsi"`
	Foto      string `json:"foto"`
}

func GetProduk(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var produk []models.Produk
	config.DB.Where(`"umkmId" = ?`, umkm.ID).Order(`"dibuatPada" DESC`).Find(&produk)

	return utils.SendSuccess(c, fiber.StatusOK, produk, "Daftar produk berhasil dimuat.")
}

func CreateProduk(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req CreateProductRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.Nama) == "" || req.Harga <= 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Nama produk dan harga yang valid wajib diisi.")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	prod := models.Produk{
		ID:         "prd_" + uuid.New().String()[:12],
		UmkmID:     umkm.ID,
		Nama:       strings.TrimSpace(req.Nama),
		Harga:      req.Harga,
		Deskripsi:  strings.TrimSpace(req.Deskripsi),
		Foto:       sanitizeLocalImagePath(req.Foto, "/images/hero-umkm-kopi.jpg"),
		Tersedia:   true,
		DibuatPada: time.Now(),
	}

	if err := config.DB.Create(&prod).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menambahkan produk.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, prod, "Produk berhasil ditambahkan.")
}

func DeleteProduk(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	prodID := c.Params("id")
	if prodID == "" {
		prodID = c.Query("id")
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	result := config.DB.Where(`"id" = ? AND "umkmId" = ?`, prodID, umkm.ID).Delete(&models.Produk{})
	if result.Error != nil || result.RowsAffected == 0 {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Produk tidak ditemukan atau tidak dapat dihapus.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Produk berhasil dihapus.")
}
