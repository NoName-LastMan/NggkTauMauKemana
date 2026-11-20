package controllers

import (
	"encoding/json"
	"math"
	"strings"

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

type umkmDampakDTO struct {
	models.Umkm
	ProdukAktifCount int64 `json:"produkAktifCount"`
}

func canonicalCriterionKey(jenis, rawKey string) string {
	k := strings.ToLower(strings.TrimSpace(rawKey))
	if strings.Contains(k, "harga") {
		return "harga"
	}
	if jenis == "KREATOR" {
		if strings.Contains(k, "rating") {
			return "rating"
		}
		if strings.Contains(k, "sesuai") || strings.Contains(k, "portofolio") || strings.Contains(k, "lokasi") {
			return "kesesuaian"
		}
		return ""
	}
	if strings.Contains(k, "kualitas") || strings.Contains(k, "mutu") {
		return "kualitas"
	}
	if strings.Contains(k, "waktu") || strings.Contains(k, "kirim") {
		return "waktu"
	}
	return ""
}

func computeEcosystemWeightProfile() fiber.Map {
	type rawLogWeight struct {
		Jenis        string `gorm:"column:jenis"`
		BobotDipakai string `gorm:"column:bobotDipakai"`
	}
	var rows []rawLogWeight
	config.DB.Model(&models.LogKeputusan{}).Select(`"jenis", "bobotDipakai"`).Scan(&rows)

	kreatorSums := map[string]float64{"harga": 0, "rating": 0, "kesesuaian": 0}
	supplierSums := map[string]float64{"harga": 0, "kualitas": 0, "waktu": 0}
	var kreatorCount, supplierCount float64

	for _, r := range rows {
		var parsed map[string]float64
		if err := json.Unmarshal([]byte(r.BobotDipakai), &parsed); err != nil || len(parsed) == 0 {
			continue
		}
		total := 0.0
		bucket := map[string]float64{}
		for rawK, val := range parsed {
			if val < 0 || math.IsNaN(val) || math.IsInf(val, 0) {
				continue
			}
			ck := canonicalCriterionKey(r.Jenis, rawK)
			if ck == "" {
				continue
			}
			bucket[ck] += val
			total += val
		}
		if total <= 0 {
			continue
		}
		if r.Jenis == "KREATOR" {
			kreatorCount++
			for k, v := range bucket {
				kreatorSums[k] += (v / total) * 100
			}
		} else if r.Jenis == "SUPPLIER" {
			supplierCount++
			for k, v := range bucket {
				supplierSums[k] += (v / total) * 100
			}
		}
	}

	avgMap := func(sums map[string]float64, count float64) map[string]float64 {
		out := make(map[string]float64, len(sums))
		for k, v := range sums {
			if count > 0 {
				out[k] = math.Round((v/count)*10) / 10
			} else {
				out[k] = 0
			}
		}
		return out
	}

	return fiber.Map{
		"kreatorSamples":  int(kreatorCount),
		"supplierSamples": int(supplierCount),
		"kreator":         avgMap(kreatorSums, kreatorCount),
		"supplier":        avgMap(supplierSums, supplierCount),
	}
}

func GetDampakStats(c *fiber.Ctx) error {
	var totalUmkmVerified, totalUmkmPending int64
	config.DB.Model(&models.Umkm{}).Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").Count(&totalUmkmVerified)
	config.DB.Model(&models.Umkm{}).Where(`"statusVerifikasi" = ?`, "MENUNGGU").Count(&totalUmkmPending)

	var totalKreatorVerified int64
	config.DB.Model(&models.Kreator{}).Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").Count(&totalKreatorVerified)

	var totalBriefs, fulfilledBriefs int64
	config.DB.Model(&models.PermintaanJasa{}).Count(&totalBriefs)
	config.DB.Model(&models.PermintaanJasa{}).Where(`"status" IN ?`, []string{"DIPILIH", "SELESAI"}).Count(&fulfilledBriefs)

	var totalDecisions, adheredDecisions int64
	config.DB.Model(&models.LogKeputusan{}).Count(&totalDecisions)
	config.DB.Model(&models.LogKeputusan{}).Where(`"berbedaDariSaran" = ?`, false).Count(&adheredDecisions)

	var totalEstimasiStok int64
	config.DB.Model(&models.EstimasiStok{}).Count(&totalEstimasiStok)

	// Rincian kanal kunjungan etalase (QR vs Direktori vs Tautan WA)
	var channelRows []countRow
	config.DB.Model(&models.KunjunganEtalase{}).
		Select(`"sumber" as ref_id, COUNT(*) as total`).
		Group(`"sumber"`).
		Scan(&channelRows)
	visitChannels := fiber.Map{"qr": int64(0), "direktori": int64(0), "tautan": int64(0)}
	for _, r := range channelRows {
		if r.RefID == "qr" || r.RefID == "direktori" || r.RefID == "tautan" {
			visitChannels[r.RefID] = r.Total
		}
	}

	// Statistik hasil kolaborasi nyata (HistoriKerja)
	var histTotal, histCompleted, histCancelled int64
	config.DB.Model(&models.HistoriKerja{}).Count(&histTotal)
	config.DB.Model(&models.HistoriKerja{}).Where(`"selesai" = ?`, true).Count(&histCompleted)
	config.DB.Model(&models.HistoriKerja{}).Where(`"selesai" = ?`, false).Count(&histCancelled)
	var avgCollabRating float64
	if histCompleted > 0 {
		config.DB.Model(&models.HistoriKerja{}).
			Where(`"selesai" = ? AND "rating" > 0`, true).
			Select(`COALESCE(AVG("rating"), 0)`).
			Scan(&avgCollabRating)
		avgCollabRating = math.Round(avgCollabRating*10) / 10
	}

	// Statistik evaluasi pasca-keputusan Supplier
	var supEvaluated, supSesuai int64
	config.DB.Model(&models.LogKeputusan{}).
		Where(`"jenis" = ? AND "statusHasil" IS NOT NULL`, "SUPPLIER").
		Count(&supEvaluated)
	config.DB.Model(&models.LogKeputusan{}).
		Where(`"jenis" = ? AND "statusHasil" = ?`, "SUPPLIER", "SESUAI_HARAPAN").
		Count(&supSesuai)
	var avgSupRating float64
	if supEvaluated > 0 {
		config.DB.Model(&models.LogKeputusan{}).
			Where(`"jenis" = ? AND "ratingHasil" > 0`, "SUPPLIER").
			Select(`COALESCE(AVG("ratingHasil"), 0)`).
			Scan(&avgSupRating)
		avgSupRating = math.Round(avgSupRating*10) / 10
	}

	var umkms []models.Umkm
	config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").
		Find(&umkms)

	// Agregasi jumlah produk aktif per UMKM lewat 1 query SQL COUNT (hindari preload semua baris Produk)
	var prodRows []countRow
	config.DB.Model(&models.Produk{}).
		Select(`"umkmId" as ref_id, COUNT(*) as total`).
		Where(`"tersedia" = ?`, true).
		Group(`"umkmId"`).
		Scan(&prodRows)
	prodCountByUmkm := make(map[string]int64, len(prodRows))
	for _, r := range prodRows {
		prodCountByUmkm[r.RefID] = r.Total
	}

	umkmDTOs := make([]umkmDampakDTO, len(umkms))
	for i, u := range umkms {
		umkmDTOs[i] = umkmDampakDTO{
			Umkm:             u,
			ProdukAktifCount: prodCountByUmkm[u.ID],
		}
	}

	var kreators []models.Kreator
	config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI").
		Find(&kreators)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"totalUmkmVerified":    totalUmkmVerified,
		"totalUmkmPending":     totalUmkmPending,
		"totalKreatorVerified": totalKreatorVerified,
		"totalBriefs":          totalBriefs,
		"fulfilledBriefs":      fulfilledBriefs,
		"totalDecisions":       totalDecisions,
		"adheredDecisions":     adheredDecisions,
		"totalEstimasiStok":    totalEstimasiStok,
		"visitChannels":        visitChannels,
		"collaborationStats": fiber.Map{
			"totalRecorded": histTotal,
			"completed":     histCompleted,
			"cancelled":     histCancelled,
			"avgRating":     avgCollabRating,
		},
		"supplierOutcomes": fiber.Map{
			"evaluated":     supEvaluated,
			"sesuaiHarapan": supSesuai,
			"avgRating":     avgSupRating,
		},
		"sawWeightProfile": computeEcosystemWeightProfile(),
		"umkms":            umkmDTOs,
		"kreators":         kreators,
	}, "Statistik dampak lokal berhasil dimuat.")
}
