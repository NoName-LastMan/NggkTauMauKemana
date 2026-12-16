package controllers

import (
	"math"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
)

func GetKategori(c *fiber.Ctx) error {
	untuk := c.Query("untuk")
	dbQuery := config.DB.Model(&models.Kategori{}).Order(`"nama" ASC`)
	if untuk != "" {
		dbQuery = dbQuery.Where(`"untuk" = ?`, untuk)
	}

	var kategoris []models.Kategori
	if err := dbQuery.Find(&kategoris).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat kategori.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, kategoris, "Daftar kategori berhasil dimuat.")
}

func GetLokasi(c *fiber.Ctx) error {
	var lokasis []models.Lokasi
	if err := config.DB.Model(&models.Lokasi{}).Order(`"nama" ASC`).Find(&lokasis).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat lokasi.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, lokasis, "Daftar lokasi berhasil dimuat.")
}

func GetDampakStats(c *fiber.Ctx) error {
	var totalUmkmTerverifikasi, totalUmkmMenunggu int64
	config.DB.Model(&models.Umkm{}).Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").Count(&totalUmkmTerverifikasi)
	config.DB.Model(&models.Umkm{}).Where(`"statusVerifikasi" = ?`, "MENUNGGU").Count(&totalUmkmMenunggu)

	var totalKreatorTerverifikasi int64
	config.DB.Model(&models.Kreator{}).Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").Count(&totalKreatorTerverifikasi)

	var totalPaketJasa int64
	config.DB.Model(&models.LayananKreator{}).
		Joins(`JOIN "Kreator" ON "Kreator"."id" = "LayananKreator"."kreatorId"`).
		Where(`"LayananKreator"."aktif" = ? AND "Kreator"."statusVerifikasi" = ?`, true, "TERVERIFIKASI").
		Count(&totalPaketJasa)

	var totalBrief, totalBriefTerpenuhi int64
	config.DB.Model(&models.PermintaanJasa{}).Count(&totalBrief)
	config.DB.Model(&models.PermintaanJasa{}).Where(`"status" IN ?`, []string{"DIPILIH", "DIKERJAKAN", "SELESAI"}).Count(&totalBriefTerpenuhi)

	var totalKolaborasiTercatat, totalKolaborasiSelesai, totalKolaborasiBatal int64
	config.DB.Model(&models.HistoriKerja{}).Count(&totalKolaborasiTercatat)
	config.DB.Model(&models.HistoriKerja{}).Where(`"selesai" = ?`, true).Count(&totalKolaborasiSelesai)
	config.DB.Model(&models.HistoriKerja{}).Where(`"selesai" = ?`, false).Count(&totalKolaborasiBatal)

	var rataRataRating float64
	if totalKolaborasiSelesai > 0 {
		config.DB.Model(&models.HistoriKerja{}).
			Where(`"selesai" = ? AND "rating" > 0`, true).
			Select(`COALESCE(AVG("rating"), 0)`).
			Scan(&rataRataRating)
		rataRataRating = math.Round(rataRataRating*10) / 10
	}

	var umkms []models.Umkm
	config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").
		Order(`"dibuatPada" DESC`).
		Find(&umkms)

	var kreators []models.Kreator
	config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").
		Order(`"ratingHistori" DESC`).
		Find(&kreators)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"totalUmkmTerverifikasi":    totalUmkmTerverifikasi,
		"totalUmkmMenunggu":         totalUmkmMenunggu,
		"totalKreatorTerverifikasi": totalKreatorTerverifikasi,
		"totalPaketJasa":            totalPaketJasa,
		"totalBrief":                totalBrief,
		"totalBriefTerpenuhi":       totalBriefTerpenuhi,
		"totalKolaborasiSelesai":    totalKolaborasiSelesai,
		"rataRataRating":            rataRataRating,
		"collaborationStats": fiber.Map{
			"totalRecorded": totalKolaborasiTercatat,
			"completed":     totalKolaborasiSelesai,
			"cancelled":     totalKolaborasiBatal,
			"avgRating":     rataRataRating,
		},
		"umkms":    umkms,
		"kreators": kreators,
	}, "Statistik dampak kolaborasi UMKM dan kreator berhasil dimuat.")
}
