package controllers

import (
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

func GetEtalaseList(c *fiber.Ctx) error {
	query := c.Query("q")
	kategoriSlug := c.Query("kategori")
	lokasiID := c.Query("lokasi")

	dbQuery := config.DB.Model(&models.Umkm{}).
		Preload("Kategori").
		Preload("Lokasi").
		Preload("Produk", `"tersedia" = ?`, true).
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI")

	if query != "" {
		likePattern := "%" + query + "%"
		dbQuery = dbQuery.Where(`"namaUsaha" ILIKE ? OR "deskripsi" ILIKE ?`, likePattern, likePattern)
	}

	if kategoriSlug != "" && kategoriSlug != "semua" {
		var kat models.Kategori
		if err := config.DB.Where(`"slug" = ?`, kategoriSlug).First(&kat).Error; err == nil {
			dbQuery = dbQuery.Where(`"kategoriId" = ?`, kat.ID)
		}
	}

	if lokasiID != "" && lokasiID != "semua" {
		dbQuery = dbQuery.Where(`"lokasiId" = ?`, lokasiID)
	}

	var umkms []models.Umkm
	if err := dbQuery.Order(`"jumlahKunjungan" DESC, "dibuatPada" DESC`).Find(&umkms).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat etalase.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, umkms, "Daftar etalase berhasil dimuat.")
}

func GetEtalaseDetail(c *fiber.Ctx) error {
	slug := c.Params("slug")

	var umkm models.Umkm
	if err := config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Preload("Produk", `"tersedia" = ?`, true).
		Where(`"slug" = ? AND "statusVerifikasi" = ?`, slug, "TERVERIFIKASI").
		First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Etalase UMKM tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, umkm, "Detail etalase berhasil dimuat.")
}

type VisitRequest struct {
	Sumber string `json:"sumber"` // tautan | qr | direktori
}

func RecordVisit(c *fiber.Ctx) error {
	slug := c.Params("slug")
	var req VisitRequest
	_ = c.BodyParser(&req)
	switch req.Sumber {
	case "qr", "direktori", "tautan":
	default:
		req.Sumber = "tautan"
	}

	var umkm models.Umkm
	if err := config.DB.Where(`"slug" = ? AND "statusVerifikasi" = ?`, slug, "TERVERIFIKASI").First(&umkm).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "UMKM tidak ditemukan.")
	}

	visit := models.KunjunganEtalase{
		ID:     "vst_" + uuid.New().String()[:12],
		UmkmID: umkm.ID,
		Sumber: req.Sumber,
		Waktu:  time.Now(),
	}

	if err := config.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&visit).Error; err != nil {
			return err
		}
		return tx.Model(&umkm).UpdateColumn("jumlahKunjungan", gorm.Expr(`"jumlahKunjungan" + 1`)).Error
	}); err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal mencatat kunjungan etalase.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"jumlahKunjungan": umkm.JumlahKunjungan + 1,
	}, "Kunjungan dicatat.")
}
