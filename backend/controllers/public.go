package controllers

import (
	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
)

func GetKategori(c *fiber.Ctx) error {
	untuk := c.Query("untuk")
	dbQuery := config.DB.Model(&models.Kategori{}).Order("nama ASC")
	if untuk != "" {
		dbQuery = dbQuery.Where("untuk = ?", untuk)
	}

	var kategoris []models.Kategori
	if err := dbQuery.Find(&kategoris).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat kategori.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, kategoris, "Daftar kategori berhasil dimuat.")
}

func GetLokasi(c *fiber.Ctx) error {
	var lokasis []models.Lokasi
	if err := config.DB.Model(&models.Lokasi{}).Order("nama ASC").Find(&lokasis).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat lokasi.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, lokasis, "Daftar lokasi berhasil dimuat.")
}

func GetDampakStats(c *fiber.Ctx) error {
	var totalUmkmVerified, totalUmkmPending int64
	config.DB.Model(&models.Umkm{}).Where("statusVerifikasi = ?", "TERVERIFIKASI").Count(&totalUmkmVerified)
	config.DB.Model(&models.Umkm{}).Where("statusVerifikasi = ?", "MENUNGGU").Count(&totalUmkmPending)

	var totalKreatorVerified int64
	config.DB.Model(&models.Kreator{}).Where("statusVerifikasi = ?", "TERVERIFIKASI").Count(&totalKreatorVerified)

	var totalBriefs, fulfilledBriefs int64
	config.DB.Model(&models.PermintaanJasa{}).Count(&totalBriefs)
	config.DB.Model(&models.PermintaanJasa{}).Where("status IN ?", []string{"DIPILIH", "SELESAI"}).Count(&fulfilledBriefs)

	var totalDecisions, adheredDecisions int64
	config.DB.Model(&models.LogKeputusan{}).Count(&totalDecisions)
	config.DB.Model(&models.LogKeputusan{}).Where("berbedaDariSaran = ?", false).Count(&adheredDecisions)

	var totalEstimasiStok int64
	config.DB.Model(&models.EstimasiStok{}).Count(&totalEstimasiStok)

	var umkms []models.Umkm
	config.DB.Preload("Kategori").Preload("Lokasi").Where("statusVerifikasi = ?", "TERVERIFIKASI").Find(&umkms)

	var kreators []models.Kreator
	config.DB.Preload("Kategori").Preload("Lokasi").Where("statusVerifikasi = ?", "TERVERIFIKASI").Find(&kreators)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"totalUmkmVerified":    totalUmkmVerified,
		"totalUmkmPending":     totalUmkmPending,
		"totalKreatorVerified": totalKreatorVerified,
		"totalBriefs":          totalBriefs,
		"fulfilledBriefs":      fulfilledBriefs,
		"totalDecisions":       totalDecisions,
		"adheredDecisions":     adheredDecisions,
		"totalEstimasiStok":    totalEstimasiStok,
		"umkms":                umkms,
		"kreators":             kreators,
	}, "Statistik dampak lokal berhasil dimuat.")
}
