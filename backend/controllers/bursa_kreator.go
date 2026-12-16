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
	"gorm.io/gorm"
)

func findKreatorByUserID(userID string) (models.Kreator, error) {
	var kreator models.Kreator
	err := config.DB.Where(`"penggunaId" = ?`, userID).First(&kreator).Error
	return kreator, err
}

func findUmkmByUserID(userID string) (models.Umkm, error) {
	var umkm models.Umkm
	err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error
	return umkm, err
}

// GetPublicLayananList mengembalikan katalog paket jasa (gigs) aktif milik kreator terverifikasi.
func GetPublicLayananList(c *fiber.Ctx) error {
	q := strings.TrimSpace(strings.ToLower(c.Query("q")))
	kategori := strings.TrimSpace(c.Query("kategori"))
	lokasi := strings.TrimSpace(c.Query("lokasi"))
	maxHargaStr := strings.TrimSpace(c.Query("maxHarga"))

	db := config.DB.
		Model(&models.LayananKreator{}).
		Joins(`JOIN "Kreator" ON "Kreator"."id" = "LayananKreator"."kreatorId"`).
		Preload("Kreator.Kategori").
		Preload("Kreator.Lokasi").
		Preload("Kreator.Portofolio").
		Where(`"LayananKreator"."aktif" = ? AND "Kreator"."statusVerifikasi" = ?`, true, "TERVERIFIKASI")

	if kategori != "" {
		var kat models.Kategori
		if err := config.DB.Where(`"slug" = ? OR "id" = ?`, kategori, kategori).First(&kat).Error; err == nil {
			db = db.Where(`"Kreator"."kategoriId" = ?`, kat.ID)
		} else {
			db = db.Where(`"Kreator"."kategoriId" = ?`, kategori)
		}
	}

	if lokasi != "" {
		db = db.Where(`"Kreator"."lokasiId" = ?`, lokasi)
	}

	if maxHargaStr != "" {
		if maxHarga, err := strconv.Atoi(maxHargaStr); err == nil && maxHarga > 0 {
			db = db.Where(`"LayananKreator"."harga" <= ?`, maxHarga)
		}
	}

	if q != "" {
		like := "%" + q + "%"
		db = db.Where(
			`LOWER("LayananKreator"."judul") LIKE ? OR LOWER("LayananKreator"."deskripsi") LIKE ? OR LOWER("Kreator"."namaStudio") LIKE ?`,
			like, like, like,
		)
	}

	var layanan []models.LayananKreator
	if err := db.Order(`"Kreator"."ratingHistori" DESC, "LayananKreator"."harga" ASC`).Find(&layanan).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat katalog paket jasa.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, layanan, "Katalog paket jasa berhasil dimuat.")
}

// GetKreatorDetail mengembalikan profil publik kreator terverifikasi beserta portofolio, paket layanan, dan ulasan kerja tercatat.
func GetKreatorDetail(c *fiber.Ctx) error {
	kreatorID := strings.TrimSpace(c.Params("id"))
	if kreatorID == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "ID kreator wajib diisi.")
	}

	var kreator models.Kreator
	if err := config.DB.
		Preload("Kategori").
		Preload("Lokasi").
		Preload("Portofolio").
		Preload("Layanan", `"aktif" = ?`, true).
		Where(`"id" = ? AND "statusVerifikasi" = ?`, kreatorID, "TERVERIFIKASI").
		First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Kreator tidak ditemukan atau belum terverifikasi.")
	}

	var ulasan []models.HistoriKerja
	config.DB.
		Preload("Umkm", func(db *gorm.DB) *gorm.DB {
			return db.Select(`"id", "namaUsaha", "lokasiId"`)
		}).
		Where(`"kreatorId" = ? AND "selesai" = ?`, kreator.ID, true).
		Order(`"dicatatPada" DESC`).
		Limit(20).
		Find(&ulasan)

	var totalSelesai int64
	config.DB.Model(&models.HistoriKerja{}).
		Where(`"kreatorId" = ? AND "selesai" = ?`, kreator.ID, true).
		Count(&totalSelesai)

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"kreator":      kreator,
		"totalSelesai": totalSelesai,
		"totalUlasan":  len(ulasan),
		"ulasan":       ulasan,
	}, "Detail kreator berhasil dimuat.")
}

// GetPublicKreatorLayanan mengembalikan daftar paket layanan (gigs) aktif milik kreator terverifikasi.
func GetPublicKreatorLayanan(c *fiber.Ctx) error {
	kreatorID := strings.TrimSpace(c.Params("id"))

	var kreator models.Kreator
	if err := config.DB.
		Select(`"id"`).
		Where(`"id" = ? AND "statusVerifikasi" = ?`, kreatorID, "TERVERIFIKASI").
		First(&kreator).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Kreator tidak ditemukan atau belum terverifikasi.")
	}

	var layanan []models.LayananKreator
	if err := config.DB.
		Where(`"kreatorId" = ? AND "aktif" = ?`, kreator.ID, true).
		Order(`"harga" ASC`).
		Find(&layanan).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat paket layanan kreator.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, layanan, "Paket layanan kreator berhasil dimuat.")
}

// GetMyLayanan mengembalikan seluruh paket layanan milik kreator yang sedang login.
func GetMyLayanan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var layanan []models.LayananKreator
	if err := config.DB.
		Where(`"kreatorId" = ?`, kreator.ID).
		Order(`"dibuatPada" DESC`).
		Find(&layanan).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat daftar paket layanan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, layanan, "Daftar paket layanan Anda berhasil dimuat.")
}

type LayananRequest struct {
	Judul        string `json:"judul"`
	Deskripsi    string `json:"deskripsi"`
	Deliverables string `json:"deliverables"`
	Harga        int    `json:"harga"`
	EstimasiHari int    `json:"estimasiHari"`
	JumlahRevisi *int   `json:"jumlahRevisi"`
	Aktif        *bool  `json:"aktif"`
}

func CreateLayanan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var req LayananRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.Judul) == "" || strings.TrimSpace(req.Deskripsi) == "" || strings.TrimSpace(req.Deliverables) == "" || req.Harga <= 0 || req.EstimasiHari <= 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Judul, deskripsi, deliverables, harga (>0), dan estimasiHari (>0) wajib diisi.")
	}

	revisi := 2
	if req.JumlahRevisi != nil && *req.JumlahRevisi >= 0 {
		revisi = *req.JumlahRevisi
	}
	aktif := true
	if req.Aktif != nil {
		aktif = *req.Aktif
	}

	item := models.LayananKreator{
		ID:           "lay_" + uuid.New().String()[:12],
		KreatorID:    kreator.ID,
		Judul:        strings.TrimSpace(req.Judul),
		Deskripsi:    strings.TrimSpace(req.Deskripsi),
		Deliverables: strings.TrimSpace(req.Deliverables),
		Harga:        req.Harga,
		EstimasiHari: req.EstimasiHari,
		JumlahRevisi: revisi,
		Aktif:        aktif,
		DibuatPada:   time.Now(),
	}

	if err := config.DB.Create(&item).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan paket layanan.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, item, "Paket layanan berhasil ditambahkan.")
}

func UpdateLayanan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	layananID := strings.TrimSpace(c.Params("id"))

	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var item models.LayananKreator
	if err := config.DB.Where(`"id" = ? AND "kreatorId" = ?`, layananID, kreator.ID).First(&item).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Paket layanan tidak ditemukan.")
	}

	var req LayananRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	updates := map[string]interface{}{}
	if strings.TrimSpace(req.Judul) != "" {
		updates["judul"] = strings.TrimSpace(req.Judul)
	}
	if strings.TrimSpace(req.Deskripsi) != "" {
		updates["deskripsi"] = strings.TrimSpace(req.Deskripsi)
	}
	if strings.TrimSpace(req.Deliverables) != "" {
		updates["deliverables"] = strings.TrimSpace(req.Deliverables)
	}
	if req.Harga > 0 {
		updates["harga"] = req.Harga
	}
	if req.EstimasiHari > 0 {
		updates["estimasiHari"] = req.EstimasiHari
	}
	if req.JumlahRevisi != nil && *req.JumlahRevisi >= 0 {
		updates["jumlahRevisi"] = *req.JumlahRevisi
	}
	if req.Aktif != nil {
		updates["aktif"] = *req.Aktif
	}

	if len(updates) == 0 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Tidak ada perubahan yang dikirim.")
	}

	if err := config.DB.Model(&item).Updates(updates).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui paket layanan.")
	}

	config.DB.Where(`"id" = ?`, item.ID).First(&item)
	return utils.SendSuccess(c, fiber.StatusOK, item, "Paket layanan berhasil diperbarui.")
}

func DeleteLayanan(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	layananID := strings.TrimSpace(c.Params("id"))

	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	res := config.DB.Where(`"id" = ? AND "kreatorId" = ?`, layananID, kreator.ID).Delete(&models.LayananKreator{})
	if res.Error != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menghapus paket layanan.")
	}
	if res.RowsAffected == 0 {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Paket layanan tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, nil, "Paket layanan berhasil dihapus.")
}

// GetOpenBriefsForKreator menampilkan bursa permintaan jasa UMKM yang masih terbuka (MENINJAU) ala Buyer Requests di Fiverr.
func GetOpenBriefsForKreator(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	dbQuery := config.DB.Model(&models.PermintaanJasa{}).
		Preload("Umkm", func(db *gorm.DB) *gorm.DB {
			return db.Select(`"id", "namaUsaha", "kategoriId", "lokasiId", "statusVerifikasi"`)
		}).
		Preload("Umkm.Kategori").
		Preload("Umkm.Lokasi").
		Where(`"tipe" = ? AND "status" = ? AND "kreatorTerpilihId" IS NULL`, "BRIEF", "MENINJAU")

	if kat := strings.TrimSpace(c.Query("kategori")); kat != "" && kat != "semua" {
		dbQuery = dbQuery.Where(`"kategoriJasa" ILIKE ?`, "%"+kat+"%")
	}
	if minAnggaran, err := strconv.Atoi(strings.TrimSpace(c.Query("minAnggaran"))); err == nil && minAnggaran > 0 {
		dbQuery = dbQuery.Where(`"anggaranMaks" >= ?`, minAnggaran)
	}
	if maxHari, err := strconv.Atoi(strings.TrimSpace(c.Query("maxHari"))); err == nil && maxHari > 0 {
		dbQuery = dbQuery.Where(`"tenggatHari" <= ?`, maxHari)
	}

	var briefs []models.PermintaanJasa
	if err := dbQuery.Order(`"dibuatPada" DESC`).Limit(30).Find(&briefs).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat bursa brief terbuka.")
	}

	var myProposals []models.PenawaranJasa
	config.DB.Select(`"permintaanId", "status"`).Where(`"kreatorId" = ?`, kreator.ID).Find(&myProposals)
	proposalStatusByBrief := make(map[string]string, len(myProposals))
	for _, p := range myProposals {
		proposalStatusByBrief[p.PermintaanID] = p.Status
	}

	type openBriefDTO struct {
		models.PermintaanJasa
		SudahMenawar    bool   `json:"sudahMenawar"`
		StatusPenawaran string `json:"statusPenawaran,omitempty"`
	}

	result := make([]openBriefDTO, len(briefs))
	for i, b := range briefs {
		status, ok := proposalStatusByBrief[b.ID]
		result[i] = openBriefDTO{
			PermintaanJasa:  b,
			SudahMenawar:    ok,
			StatusPenawaran: status,
		}
	}

	return utils.SendSuccess(c, fiber.StatusOK, result, "Daftar brief terbuka berhasil dimuat.")
}

type CreatePenawaranRequest struct {
	PermintaanID  string `json:"permintaanId"`
	HargaTawaran  int    `json:"hargaTawaran"`
	EstimasiHari  int    `json:"estimasiHari"`
	PesanProposal string `json:"pesanProposal"`
}

// CreatePenawaran memungkinkan kreator mengirim penawaran/proposal ke brief UMKM yang masih terbuka.
func CreatePenawaran(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var req CreatePenawaranRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if strings.TrimSpace(req.PermintaanID) == "" || req.HargaTawaran <= 0 || req.EstimasiHari <= 0 || strings.TrimSpace(req.PesanProposal) == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "permintaanId, hargaTawaran (>0), estimasiHari (>0), dan pesanProposal wajib diisi.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where(`"id" = ?`, req.PermintaanID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}
	if brief.Status != "MENINJAU" || brief.KreatorTerpilihID != nil {
		return utils.SendError(c, fiber.StatusConflict, "BRIEF_CLOSED", "Permintaan jasa ini sudah tidak terbuka untuk penawaran baru.")
	}

	var existing int64
	config.DB.Model(&models.PenawaranJasa{}).
		Where(`"permintaanId" = ? AND "kreatorId" = ?`, brief.ID, kreator.ID).
		Count(&existing)
	if existing > 0 {
		return utils.SendError(c, fiber.StatusConflict, "DUPLICATE_OFFER", "Anda sudah mengirim penawaran untuk permintaan jasa ini.")
	}

	offer := models.PenawaranJasa{
		ID:            "pnw_" + uuid.New().String()[:12],
		PermintaanID:  brief.ID,
		KreatorID:     kreator.ID,
		HargaTawaran:  req.HargaTawaran,
		EstimasiHari:  req.EstimasiHari,
		PesanProposal: strings.TrimSpace(req.PesanProposal),
		Status:        "MENUNGGU",
		DibuatPada:    time.Now(),
	}

	if err := config.DB.Create(&offer).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal mengirim penawaran.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, offer, "Penawaran berhasil dikirim ke UMKM.")
}

// GetMyPenawaran menampilkan riwayat penawaran yang pernah dikirim oleh kreator.
func GetMyPenawaran(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var offers []models.PenawaranJasa
	if err := config.DB.
		Preload("Permintaan.Umkm", func(db *gorm.DB) *gorm.DB {
			return db.Select(`"id", "namaUsaha", "lokasiId"`)
		}).
		Where(`"kreatorId" = ?`, kreator.ID).
		Order(`"dibuatPada" DESC`).
		Find(&offers).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat daftar penawaran Anda.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, offers, "Daftar penawaran Anda berhasil dimuat.")
}

type RespondBriefRequest struct {
	Aksi string `json:"aksi"` // "TERIMA" | "TOLAK"
}

// RespondToAssignedBrief memungkinkan kreator menanggapi permintaan jasa yang menunjuk dirinya.
func RespondToAssignedBrief(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	briefID := strings.TrimSpace(c.Params("id"))

	kreator, err := findKreatorByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
	}

	var req RespondBriefRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	aksi := strings.ToUpper(strings.TrimSpace(req.Aksi))
	if aksi != "TERIMA" && aksi != "TOLAK" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Aksi harus bernilai TERIMA atau TOLAK.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where(`"id" = ? AND "kreatorTerpilihId" = ?`, briefID, kreator.ID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa yang menunjuk Anda tidak ditemukan.")
	}

	if brief.Status == "DIKERJAKAN" || brief.Status == "SELESAI" || brief.Status == "BATAL" {
		return utils.SendError(c, fiber.StatusConflict, "BRIEF_LOCKED", "Permintaan jasa ini sudah dikonfirmasi, selesai, atau dibatalkan sehingga tidak dapat diubah lagi.")
	}

	if aksi == "TOLAK" {
		if brief.Tipe == "PAKET_LANGSUNG" {
			if err := config.DB.Model(&brief).Update("status", "BATAL").Error; err != nil {
				return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui status pesanan paket jasa.")
			}
			config.DB.Where(`"id" = ?`, brief.ID).First(&brief)
			return utils.SendSuccess(c, fiber.StatusOK, brief, "Pesanan paket langsung ditolak dan berstatus BATAL.")
		}

		err := config.DB.Transaction(func(tx *gorm.DB) error {
			if err := tx.Model(&brief).Updates(map[string]interface{}{
				"kreatorTerpilihId": nil,
				"status":            "MENINJAU",
			}).Error; err != nil {
				return err
			}
			if err := tx.Model(&models.PenawaranJasa{}).
				Where(`"permintaanId" = ? AND "kreatorId" = ?`, brief.ID, kreator.ID).
				Update("status", "DITOLAK").Error; err != nil {
				return err
			}
			return tx.Model(&models.PenawaranJasa{}).
				Where(`"permintaanId" = ? AND "kreatorId" != ? AND "status" = ?`, brief.ID, kreator.ID, "DITOLAK").
				Update("status", "MENUNGGU").Error
		})
		if err != nil {
			return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memperbarui status permintaan jasa.")
		}
		config.DB.Where(`"id" = ?`, brief.ID).First(&brief)
		return utils.SendSuccess(c, fiber.StatusOK, brief, "Penunjukan ditolak; brief dikembalikan ke status MENINJAU.")
	}

	if err := config.DB.Model(&brief).Update("status", "DIKERJAKAN").Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal mengonfirmasi pengerjaan pesanan jasa.")
	}
	config.DB.Where(`"id" = ?`, brief.ID).First(&brief)
	return utils.SendSuccess(c, fiber.StatusOK, brief, "Penunjukan dikonfirmasi (DIKERJAKAN). Silakan lanjutkan koordinasi via WhatsApp UMKM.")
}

// GetUmkmPermintaanList menampilkan semua permintaan jasa milik UMKM beserta jumlah penawaran masuk.
func GetUmkmPermintaanList(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	umkm, err := findUmkmByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var briefs []models.PermintaanJasa
	if err := config.DB.
		Preload("Layanan").
		Preload("KreatorTerpilih.Lokasi").
		Preload("HistoriKerja").
		Preload("Penawaran").
		Where(`"umkmId" = ?`, umkm.ID).
		Order(`"dibuatPada" DESC`).
		Find(&briefs).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat daftar permintaan jasa.")
	}

	type offerCountRow struct {
		PermintaanID string `gorm:"column:permintaanId"`
		Total        int64  `gorm:"column:total"`
	}
	var counts []offerCountRow
	if len(briefs) > 0 {
		ids := make([]string, len(briefs))
		for i, b := range briefs {
			ids[i] = b.ID
		}
		config.DB.Model(&models.PenawaranJasa{}).
			Select(`"permintaanId", COUNT(*) AS total`).
			Where(`"permintaanId" IN ?`, ids).
			Group(`"permintaanId"`).
			Scan(&counts)
	}
	countMap := make(map[string]int64, len(counts))
	for _, r := range counts {
		countMap[r.PermintaanID] = r.Total
	}

	type umkmBriefDTO struct {
		models.PermintaanJasa
		JumlahPenawaran int64 `json:"jumlahPenawaran"`
	}
	out := make([]umkmBriefDTO, len(briefs))
	for i, b := range briefs {
		out[i] = umkmBriefDTO{
			PermintaanJasa:  b,
			JumlahPenawaran: countMap[b.ID],
		}
	}

	return utils.SendSuccess(c, fiber.StatusOK, out, "Daftar permintaan jasa UMKM berhasil dimuat.")
}

// GetBriefPenawaran menampilkan daftar penawaran/proposal kreator yang masuk ke suatu brief UMKM.
func GetBriefPenawaran(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	briefID := strings.TrimSpace(c.Params("id"))

	umkm, err := findUmkmByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where(`"id" = ? AND "umkmId" = ?`, briefID, umkm.ID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}

	var offers []models.PenawaranJasa
	if err := config.DB.
		Preload("Kreator.Kategori").
		Preload("Kreator.Lokasi").
		Preload("Kreator.Portofolio").
		Where(`"permintaanId" = ?`, brief.ID).
		Order(`"dibuatPada" DESC`).
		Find(&offers).Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal memuat daftar penawaran.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, offers, "Daftar penawaran kreator berhasil dimuat.")
}

type AcceptPenawaranRequest struct {
	PenawaranID string `json:"penawaranId"`
}

// AcceptPenawaran memungkinkan UMKM menerima salah satu penawaran kreator untuk brief miliknya (non-transaksi uang).
func AcceptPenawaran(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	briefID := strings.TrimSpace(c.Params("id"))

	umkm, err := findUmkmByUserID(userID)
	if err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Data UMKM tidak ditemukan.")
	}

	var req AcceptPenawaranRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}
	if strings.TrimSpace(req.PenawaranID) == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "penawaranId wajib diisi.")
	}

	var brief models.PermintaanJasa
	if err := config.DB.Where(`"id" = ? AND "umkmId" = ?`, briefID, umkm.ID).First(&brief).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Permintaan jasa tidak ditemukan.")
	}
	if brief.Status != "MENINJAU" || brief.KreatorTerpilihID != nil {
		return utils.SendError(c, fiber.StatusConflict, "BRIEF_LOCKED", "Permintaan jasa ini sudah memiliki kreator terpilih atau sudah ditutup.")
	}

	var offer models.PenawaranJasa
	if err := config.DB.Where(`"id" = ? AND "permintaanId" = ?`, req.PenawaranID, brief.ID).First(&offer).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Penawaran tidak ditemukan pada permintaan jasa ini.")
	}

	err = config.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Model(&brief).Updates(map[string]interface{}{
			"kreatorTerpilihId": offer.KreatorID,
			"status":            "DIPILIH",
		}).Error; err != nil {
			return err
		}

		if err := tx.Model(&models.PenawaranJasa{}).
			Where(`"id" = ?`, offer.ID).
			Update("status", "DITERIMA").Error; err != nil {
			return err
		}

		if err := tx.Model(&models.PenawaranJasa{}).
			Where(`"permintaanId" = ? AND "id" != ?`, brief.ID, offer.ID).
			Update("status", "DITOLAK").Error; err != nil {
			return err
		}
		return nil
	})
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menerima penawaran kreator.")
	}

	config.DB.Preload("KreatorTerpilih").Where(`"id" = ?`, brief.ID).First(&brief)
	return utils.SendSuccess(c, fiber.StatusOK, brief, "Penawaran diterima. Silakan lanjutkan kesepakatan langsung melalui WhatsApp kreator.")
}
