package controllers

import (
	"strconv"
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

func GetKreatorDashboard(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var kreator models.Kreator
	if err := config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Preload("Portofolio").
		Where(`"penggunaId" = ?`, userID).
		First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var activeBriefs []models.PermintaanJasa
	config.DB.
		Preload("Umkm.Lokasi").
		Preload("Layanan").
		Preload("Penawaran").
		Preload("HistoriKerja").
		Where(`"kreatorTerpilihId" = ?`, kreator.ID).
		Order(`"dibuatPada" DESC`).
		Limit(20).
		Find(&activeBriefs)

	var history []models.HistoriKerja
	config.DB.
		Preload("Umkm").
		Where(`"kreatorId" = ?`, kreator.ID).
		Order(`"dicatatPada" DESC`).
		Find(&history)

	// Agregat anonim permintaan jasa per kecamatan & kategori untuk Radar Peluang Kreator
	type demandRadarRow struct {
		LokasiID     string `gorm:"column:lokasi_id" json:"lokasiId"`
		LokasiNama   string `gorm:"column:lokasi_nama" json:"lokasiNama"`
		KategoriJasa string `gorm:"column:kategori_jasa" json:"kategoriJasa"`
		JumlahBrief  int64  `gorm:"column:jumlah_brief" json:"jumlahBrief"`
		KreatorAktif int64  `gorm:"-" json:"kreatorAktif"`
	}
	var radarRows []demandRadarRow
	config.DB.Table(`"PermintaanJasa" AS p`).
		Select(`u."lokasiId" AS lokasi_id, l."nama" AS lokasi_nama, p."kategoriJasa" AS kategori_jasa, COUNT(*) AS jumlah_brief`).
		Joins(`JOIN "Umkm" AS u ON u."id" = p."umkmId"`).
		Joins(`JOIN "Lokasi" AS l ON l."id" = u."lokasiId"`).
		Where(`p."status" IN ?`, []string{"MENINJAU", "DIPILIH", "DIKERJAKAN"}).
		Group(`u."lokasiId", l."nama", p."kategoriJasa"`).
		Order(`jumlah_brief DESC`).
		Limit(8).
		Scan(&radarRows)

	type creatorSupplyRow struct {
		LokasiID     string `gorm:"column:lokasi_id"`
		KategoriNama string `gorm:"column:kategori_nama"`
		Total        int64  `gorm:"column:total"`
	}
	var supplyRows []creatorSupplyRow
	config.DB.Table(`"Kreator" AS k`).
		Select(`k."lokasiId" AS lokasi_id, cat."nama" AS kategori_nama, COUNT(*) AS total`).
		Joins(`JOIN "Kategori" AS cat ON cat."id" = k."kategoriId"`).
		Where(`k."statusVerifikasi" = ? AND k."kapasitasTersedia" = ?`, "TERVERIFIKASI", true).
		Group(`k."lokasiId", cat."nama"`).
		Scan(&supplyRows)

	supplyMap := make(map[string]int64, len(supplyRows))
	for _, s := range supplyRows {
		supplyMap[s.LokasiID+"|"+s.KategoriNama] = s.Total
	}
	for i := range radarRows {
		radarRows[i].KreatorAktif = supplyMap[radarRows[i].LokasiID+"|"+radarRows[i].KategoriJasa]
	}

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"kreator":          kreator,
		"activeBriefs":     activeBriefs,
		"history":          history,
		"opportunityRadar": radarRows,
	}, "Dashboard kreator berhasil dimuat.")
}

type UpdateKreatorRequest struct {
	NamaStudio        string `json:"namaStudio"`
	Bio               string `json:"bio"`
	KategoriID        string `json:"kategoriId"`
	LokasiID          string `json:"lokasiId"`
	HargaMulai        int    `json:"hargaMulai"`
	EstimasiHari      int    `json:"estimasiHari"`
	KapasitasTersedia *bool  `json:"kapasitasTersedia"`
	Kontak            string `json:"kontak"`
}

func UpdateProfilKreator(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req UpdateKreatorRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	var kreator models.Kreator
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data kreator tidak ditemukan.")
	}

	updates := map[string]interface{}{}
	if strings.TrimSpace(req.NamaStudio) != "" {
		updates["namaStudio"] = strings.TrimSpace(req.NamaStudio)
	}
	if strings.TrimSpace(req.Bio) != "" {
		updates["bio"] = strings.TrimSpace(req.Bio)
	}
	if req.KategoriID != "" {
		updates["kategoriId"] = req.KategoriID
	}
	if req.LokasiID != "" {
		updates["lokasiId"] = req.LokasiID
	}
	if req.HargaMulai > 0 {
		updates["hargaMulai"] = req.HargaMulai
	}
	if req.EstimasiHari > 0 {
		updates["estimasiHari"] = req.EstimasiHari
	}
	if req.KapasitasTersedia != nil {
		updates["kapasitasTersedia"] = *req.KapasitasTersedia
	}
	if strings.TrimSpace(req.Kontak) != "" {
		updates["kontak"] = strings.TrimSpace(req.Kontak)
	}

	if err := config.DB.Model(&kreator).Updates(updates).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui profil kreator.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, kreator, "Profil kreator berhasil diperbarui.")
}

type CreatePortofolioRequest struct {
	Judul     string `json:"judul"`
	Ringkasan string `json:"ringkasan"`
	Gambar    string `json:"gambar"`
	Tahun     int    `json:"tahun"`
}

func CreatePortofolio(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var req CreatePortofolioRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.Judul) == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Judul portofolio wajib diisi.")
	}
	if req.Tahun <= 0 {
		req.Tahun = time.Now().Year()
	}

	var kreator models.Kreator
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data kreator tidak ditemukan.")
	}

	porto := models.Portofolio{
		ID:        "pto_" + uuid.New().String()[:12],
		KreatorID: kreator.ID,
		Judul:     strings.TrimSpace(req.Judul),
		Ringkasan: strings.TrimSpace(req.Ringkasan),
		Gambar:    sanitizeLocalImagePath(req.Gambar, "/images/creator-studio-session.jpg"),
		Tahun:     req.Tahun,
	}

	if err := config.DB.Create(&porto).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menambahkan karya portofolio.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, porto, "Portofolio berhasil ditambahkan.")
}

func DeletePortofolio(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	portoID := c.Params("id")
	if portoID == "" {
		portoID = c.Query("id")
	}

	var kreator models.Kreator
	if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data kreator tidak ditemukan.")
	}

	res := config.DB.Where(`"id" = ? AND "kreatorId" = ?`, portoID, kreator.ID).Delete(&models.Portofolio{})
	if res.Error != nil || res.RowsAffected == 0 {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Karya portofolio tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Karya portofolio berhasil dihapus.")
}

func GetKreatorList(c *fiber.Ctx) error {
	kategoriSlug := c.Query("kategori")
	lokasiID := c.Query("lokasi")
	searchQ := strings.TrimSpace(c.Query("q"))
	maxHargaStr := strings.TrimSpace(c.Query("maxHarga"))
	maxHariStr := strings.TrimSpace(c.Query("maxHari"))
	tersediaStr := strings.TrimSpace(c.Query("tersedia"))
	sortBy := strings.TrimSpace(c.Query("sort"))

	dbQuery := config.DB.Model(&models.Kreator{}).
		Preload("Kategori").
		Preload("Lokasi").
		Preload("Portofolio").
		Preload("Layanan", `"aktif" = ?`, true).
		Where(`"statusVerifikasi" = ?`, "TERVERIFIKASI")

	if kategoriSlug != "" && kategoriSlug != "semua" {
		var kat models.Kategori
		if err := config.DB.Where(`"slug" = ?`, kategoriSlug).First(&kat).Error; err == nil {
			dbQuery = dbQuery.Where(`"kategoriId" = ?`, kat.ID)
		}
	}

	if lokasiID != "" && lokasiID != "semua" {
		dbQuery = dbQuery.Where(`"lokasiId" = ?`, lokasiID)
	}

	if searchQ != "" {
		likePattern := "%" + searchQ + "%"
		dbQuery = dbQuery.Where(`("namaStudio" ILIKE ? OR "bio" ILIKE ?)`, likePattern, likePattern)
	}

	if maxHargaStr != "" {
		if maxHarga, err := strconv.Atoi(maxHargaStr); err == nil && maxHarga > 0 {
			dbQuery = dbQuery.Where(`"hargaMulai" <= ?`, maxHarga)
		}
	}

	if maxHariStr != "" {
		if maxHari, err := strconv.Atoi(maxHariStr); err == nil && maxHari > 0 {
			dbQuery = dbQuery.Where(`"estimasiHari" <= ?`, maxHari)
		}
	}

	if tersediaStr == "true" {
		dbQuery = dbQuery.Where(`"kapasitasTersedia" = ?`, true)
	}

	orderClause := `"ratingHistori" DESC`
	switch sortBy {
	case "termurah":
		orderClause = `"hargaMulai" ASC, "ratingHistori" DESC`
	case "tercepat":
		orderClause = `"estimasiHari" ASC, "ratingHistori" DESC`
	case "terbaru":
		orderClause = `"dibuatPada" DESC`
	}

	var kreators []models.Kreator
	if err := dbQuery.Order(orderClause).Find(&kreators).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat daftar kreator.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, kreators, "Daftar kreator berhasil dimuat.")
}
