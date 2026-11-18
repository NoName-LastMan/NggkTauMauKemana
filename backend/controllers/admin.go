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

func GetAdminDashboard(c *fiber.Ctx) error {
	var umkms []models.Umkm
	config.DB.Preload("Kategori").Preload("Lokasi").Preload("Produk").Order("dibuatPada DESC").Find(&umkms)

	var kreators []models.Kreator
	config.DB.Preload("Kategori").Preload("Lokasi").Preload("Portofolio").Order("dibuatPada DESC").Find(&kreators)

	var produk []models.Produk
	config.DB.Order("dibuatPada DESC").Find(&produk)

	var kategoris []models.Kategori
	config.DB.Order("nama ASC").Find(&kategoris)

	var lokasis []models.Lokasi
	config.DB.Order("nama ASC").Find(&lokasis)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"umkms":     umkms,
		"kreators":  kreators,
		"produk":    produk,
		"kategoris": kategoris,
		"lokasis":   lokasis,
	}, "Dashboard admin berhasil dimuat.")
}

type VerifikasiRequest struct {
	Target       string  `json:"target"` // UMKM | KREATOR | PRODUK
	ID           string  `json:"id"`
	Status       string  `json:"status"` // MENUNGGU | TERVERIFIKASI | DITOLAK
	CatatanAdmin *string `json:"catatanAdmin"`
	Aksi         string  `json:"aksi"`     // TOGGLE | HAPUS
	Tersedia     *bool   `json:"tersedia"` // for TOGGLE
}

func VerifyEntity(c *fiber.Ctx) error {
	var req VerifikasiRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if req.Target == "UMKM" {
		if req.Status == "DITOLAK" && (req.CatatanAdmin == nil || len(strings.TrimSpace(*req.CatatanAdmin)) < 6) {
			return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Penolakan wajib menyertakan alasan minimal 6 karakter.")
		}
		res := config.DB.Model(&models.Umkm{}).Where("id = ?", req.ID).Updates(map[string]interface{}{
			"statusVerifikasi": req.Status,
			"catatanAdmin":     req.CatatanAdmin,
			"diperbarui":       time.Now(),
		})
		if res.Error != nil || res.RowsAffected == 0 {
			return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "UMKM tidak ditemukan.")
		}
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Status verifikasi UMKM diperbarui.")
	} else if req.Target == "KREATOR" {
		if req.Status == "DITOLAK" && (req.CatatanAdmin == nil || len(strings.TrimSpace(*req.CatatanAdmin)) < 6) {
			return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Penolakan wajib menyertakan alasan minimal 6 karakter.")
		}
		res := config.DB.Model(&models.Kreator{}).Where("id = ?", req.ID).Updates(map[string]interface{}{
			"statusVerifikasi": req.Status,
			"catatanAdmin":     req.CatatanAdmin,
		})
		if res.Error != nil || res.RowsAffected == 0 {
			return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Kreator tidak ditemukan.")
		}
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Status verifikasi kreator diperbarui.")
	} else if req.Target == "PRODUK" {
		if req.Aksi == "HAPUS" {
			res := config.DB.Where("id = ?", req.ID).Delete(&models.Produk{})
			if res.Error != nil || res.RowsAffected == 0 {
				return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Produk tidak ditemukan.")
			}
			return utils.SendSuccess(c, fiber.StatusOK, nil, "Produk berhasil dihapus.")
		} else if req.Aksi == "TOGGLE" && req.Tersedia != nil {
			res := config.DB.Model(&models.Produk{}).Where("id = ?", req.ID).Update("tersedia", *req.Tersedia)
			if res.Error != nil || res.RowsAffected == 0 {
				return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Produk tidak ditemukan.")
			}
			return utils.SendSuccess(c, fiber.StatusOK, nil, "Ketersediaan produk diperbarui.")
		}
	}

	return utils.SendError(c, fiber.StatusBadRequest, "INVALID_TARGET", "Target verifikasi tidak valid.")
}

type CreateMasterRequest struct {
	Type  string `json:"type"` // KATEGORI | LOKASI
	Nama  string `json:"nama"`
	Slug  string `json:"slug"`
	Untuk string `json:"untuk"`
	Kota  string `json:"kota"`
}

func CreateMaster(c *fiber.Ctx) error {
	var req CreateMasterRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	req.Nama = strings.TrimSpace(req.Nama)
	if req.Nama == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Nama master data wajib diisi.")
	}

	if req.Type == "KATEGORI" {
		slug := req.Slug
		if slug == "" {
			slug = strings.ToLower(strings.ReplaceAll(req.Nama, " ", "-"))
		}
		kat := models.Kategori{
			ID:    "kat_" + uuid.New().String()[:12],
			Nama:  req.Nama,
			Slug:  slug,
			Untuk: req.Untuk,
		}
		if err := config.DB.Create(&kat).Error; err != nil {
			return utils.SendError(c, fiber.StatusConflict, "CONFLICT", "Kategori dengan nama atau slug ini sudah ada.")
		}
		return utils.SendSuccess(c, fiber.StatusCreated, kat, "Kategori berhasil dibuat.")
	} else if req.Type == "LOKASI" {
		lok := models.Lokasi{
			ID:   "lok_" + uuid.New().String()[:12],
			Nama: req.Nama,
			Kota: req.Kota,
		}
		if err := config.DB.Create(&lok).Error; err != nil {
			return utils.SendError(c, fiber.StatusConflict, "CONFLICT", "Lokasi ini sudah ada.")
		}
		return utils.SendSuccess(c, fiber.StatusCreated, lok, "Lokasi berhasil dibuat.")
	}

	return utils.SendError(c, fiber.StatusBadRequest, "INVALID_TYPE", "Tipe master data tidak valid.")
}

func DeleteMaster(c *fiber.Ctx) error {
	masterType := c.Query("type")
	id := c.Query("id")

	if masterType == "KATEGORI" {
		var umkmCount, kreatorCount int64
		config.DB.Model(&models.Umkm{}).Where("kategoriId = ?", id).Count(&umkmCount)
		config.DB.Model(&models.Kreator{}).Where("kategoriId = ?", id).Count(&kreatorCount)
		if umkmCount > 0 || kreatorCount > 0 {
			return utils.SendError(c, fiber.StatusBadRequest, "HAS_RELATION", "Kategori tidak dapat dihapus karena masih digunakan oleh mitra.")
		}
		config.DB.Where("id = ?", id).Delete(&models.Kategori{})
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Kategori berhasil dihapus.")
	} else if masterType == "LOKASI" {
		var umkmCount, kreatorCount int64
		config.DB.Model(&models.Umkm{}).Where("lokasiId = ?", id).Count(&umkmCount)
		config.DB.Model(&models.Kreator{}).Where("lokasiId = ?", id).Count(&kreatorCount)
		if umkmCount > 0 || kreatorCount > 0 {
			return utils.SendError(c, fiber.StatusBadRequest, "HAS_RELATION", "Lokasi tidak dapat dihapus karena masih digunakan oleh mitra.")
		}
		config.DB.Where("id = ?", id).Delete(&models.Lokasi{})
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Lokasi berhasil dihapus.")
	}

	return utils.SendError(c, fiber.StatusBadRequest, "INVALID_TYPE", "Tipe master tidak valid.")
}
