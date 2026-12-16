package controllers

import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gofiber/fiber/v2"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

func setupBursaTestDB(t *testing.T) *gorm.DB {
	t.Helper()
	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	if err != nil {
		if strings.Contains(err.Error(), "CGO_ENABLED=0") {
			t.Skip("melewati tes sqlite in-memory karena CGO_ENABLED=0 pada mesin tanpa kompiler C")
		}
		t.Fatalf("gagal membuka sqlite in-memory: %v", err)
	}
	err = db.AutoMigrate(
		&models.Pengguna{},
		&models.Kategori{},
		&models.Lokasi{},
		&models.Umkm{},
		&models.Kreator{},
		&models.Portofolio{},
		&models.LayananKreator{},
		&models.PermintaanJasa{},
		&models.PenawaranJasa{},
		&models.HistoriKerja{},
	)
	if err != nil {
		t.Fatalf("gagal AutoMigrate: %v", err)
	}
	config.DB = db
	return db
}

func seedBursaFixtures(t *testing.T, db *gorm.DB) {
	t.Helper()
	now := time.Now()
	db.Create(&models.Kategori{ID: "kat_umkm", Nama: "Kuliner", Slug: "kuliner", Untuk: "UMKM"})
	db.Create(&models.Kategori{ID: "kat_kreator", Nama: "Foto Produk", Slug: "foto-produk", Untuk: "KREATOR"})
	db.Create(&models.Lokasi{ID: "lok_1", Nama: "Kec. Tembalang", Kota: "Kota Semarang"})

	db.Create(&models.Pengguna{ID: "usr_umkm", Nama: "Pak Andi", Email: "andi@test.id", KataSandi: "hash", Peran: "UMKM", DibuatPada: now, Diperbarui: now})
	db.Create(&models.Pengguna{ID: "usr_kr1", Nama: "Mbak Rina", Email: "rina@test.id", KataSandi: "hash", Peran: "KREATOR", DibuatPada: now, Diperbarui: now})
	db.Create(&models.Pengguna{ID: "usr_kr2", Nama: "Mas Tara", Email: "tara@test.id", KataSandi: "hash", Peran: "KREATOR", DibuatPada: now, Diperbarui: now})

	db.Create(&models.Umkm{
		ID: "umkm_1", PenggunaID: "usr_umkm", NamaUsaha: "Kopi Senja",
		Deskripsi: "Kopi lokal", KategoriID: "kat_umkm", LokasiID: "lok_1",
		AlamatLengkap: "Jl. Banjarsari", Kontak: "08123456789",
		FotoSampul: "/images/hero-umkm-kopi.jpg", StatusVerifikasi: "TERVERIFIKASI",
		DibuatPada: now, Diperbarui: now,
	})

	db.Create(&models.Kreator{
		ID: "kr_1", PenggunaID: "usr_kr1", NamaStudio: "Studio Karsa",
		Bio: "Foto produk kuliner", KategoriID: "kat_kreator", LokasiID: "lok_1",
		HargaMulai: 150000, EstimasiHari: 3, KapasitasTersedia: true, RatingHistori: 4.8,
		Kontak: "0811111111", StatusVerifikasi: "TERVERIFIKASI", DibuatPada: now,
	})
	db.Create(&models.Kreator{
		ID: "kr_2", PenggunaID: "usr_kr2", NamaStudio: "Tara Visual",
		Bio: "Desain & foto", KategoriID: "kat_kreator", LokasiID: "lok_1",
		HargaMulai: 200000, EstimasiHari: 4, KapasitasTersedia: true, RatingHistori: 4.6,
		Kontak: "0822222222", StatusVerifikasi: "TERVERIFIKASI", DibuatPada: now,
	})

	db.Create(&models.PermintaanJasa{
		ID: "pmj_1", UmkmID: "umkm_1", KategoriJasa: "Foto Produk",
		Deskripsi: "Butuh 10 foto menu kopi", AnggaranMaks: 300000, TenggatHari: 5,
		Status: "MENINJAU", DibuatPada: now,
	})
}

func withMockUser(userID string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		c.Locals("userId", userID)
		return c.Next()
	}
}

func TestBursaKreatorLayananDanPenawaranFlow(t *testing.T) {
	db := setupBursaTestDB(t)
	seedBursaFixtures(t, db)

	app := fiber.New()
	app.Get("/api/v1/kreator/:id/layanan", GetPublicKreatorLayanan)
	app.Get("/api/v1/kreator/:id", GetKreatorDetail)

	app.Post("/kr1/layanan", withMockUser("usr_kr1"), CreateLayanan)
	app.Get("/kr1/brief-terbuka", withMockUser("usr_kr1"), GetOpenBriefsForKreator)
	app.Post("/kr1/penawaran", withMockUser("usr_kr1"), CreatePenawaran)
	app.Post("/kr2/penawaran", withMockUser("usr_kr2"), CreatePenawaran)
	app.Patch("/kr1/permintaan/:id/tanggapan", withMockUser("usr_kr1"), RespondToAssignedBrief)

	app.Get("/umkm/permintaan-jasa/:id/penawaran", withMockUser("usr_umkm"), GetBriefPenawaran)
	app.Post("/umkm/permintaan-jasa/:id/terima-penawaran", withMockUser("usr_umkm"), AcceptPenawaran)

	// 1. Kreator 1 membuat paket layanan (gig)
	layananBody := `{"judul":"Paket Foto Menu Kopi","deskripsi":"10 foto HD siap pakai","deliverables":"10 foto edit, 2 revisi","harga":180000,"estimasiHari":3,"jumlahRevisi":2}`
	req := httptest.NewRequest("POST", "/kr1/layanan", bytes.NewBufferString(layananBody))
	req.Header.Set("Content-Type", "application/json")
	resp, err := app.Test(req)
	if err != nil || resp.StatusCode != 201 {
		t.Fatalf("CreateLayanan gagal: status=%d err=%v", resp.StatusCode, err)
	}

	// 2. Publik melihat paket layanan & detail kreator
	respDetail, err := app.Test(httptest.NewRequest("GET", "/api/v1/kreator/kr_1", nil))
	if err != nil || respDetail.StatusCode != 200 {
		t.Fatalf("GetKreatorDetail gagal: status=%d err=%v", respDetail.StatusCode, err)
	}

	// 3. Kreator 1 & 2 mengirim penawaran ke brief terbuka pmj_1
	offer1Body := `{"permintaanId":"pmj_1","hargaTawaran":175000,"estimasiHari":3,"pesanProposal":"Siap foto di lokasi Tembalang"}`
	reqO1 := httptest.NewRequest("POST", "/kr1/penawaran", bytes.NewBufferString(offer1Body))
	reqO1.Header.Set("Content-Type", "application/json")
	respO1, err := app.Test(reqO1)
	if err != nil || respO1.StatusCode != 201 {
		t.Fatalf("CreatePenawaran kr1 gagal: status=%d err=%v", respO1.StatusCode, err)
	}

	var o1Parsed struct {
		Data models.PenawaranJasa `json:"data"`
	}
	if err := json.NewDecoder(respO1.Body).Decode(&o1Parsed); err != nil {
		t.Fatalf("gagal decode response offer1: %v", err)
	}

	offer2Body := `{"permintaanId":"pmj_1","hargaTawaran":220000,"estimasiHari":4,"pesanProposal":"Termasuk properti foto"}`
	reqO2 := httptest.NewRequest("POST", "/kr2/penawaran", bytes.NewBufferString(offer2Body))
	reqO2.Header.Set("Content-Type", "application/json")
	respO2, err := app.Test(reqO2)
	if err != nil || respO2.StatusCode != 201 {
		t.Fatalf("CreatePenawaran kr2 gagal: status=%d err=%v", respO2.StatusCode, err)
	}

	// 4. UMKM menerima penawaran Kreator 1
	acceptBody, _ := json.Marshal(map[string]string{"penawaranId": o1Parsed.Data.ID})
	reqAcc := httptest.NewRequest("POST", "/umkm/permintaan-jasa/pmj_1/terima-penawaran", bytes.NewReader(acceptBody))
	reqAcc.Header.Set("Content-Type", "application/json")
	respAcc, err := app.Test(reqAcc)
	if err != nil || respAcc.StatusCode != 200 {
		t.Fatalf("AcceptPenawaran gagal: status=%d err=%v", respAcc.StatusCode, err)
	}

	var brief models.PermintaanJasa
	db.Where(`"id" = ?`, "pmj_1").First(&brief)
	if brief.Status != "DIPILIH" || brief.KreatorTerpilihID == nil || *brief.KreatorTerpilihID != "kr_1" {
		t.Fatalf("brief tidak terupdate sesuai ekspektasi: status=%s kreator=%v", brief.Status, brief.KreatorTerpilihID)
	}

	var offer2 models.PenawaranJasa
	db.Where(`"kreatorId" = ?`, "kr_2").First(&offer2)
	if offer2.Status != "DITOLAK" {
		t.Fatalf("penawaran kompetitor harus DITOLAK, dapat: %s", offer2.Status)
	}

	// 5. Kreator 1 menolak penunjukan -> brief kembali MENINJAU
	reqResp := httptest.NewRequest("PATCH", "/kr1/permintaan/pmj_1/tanggapan", bytes.NewBufferString(`{"aksi":"TOLAK"}`))
	reqResp.Header.Set("Content-Type", "application/json")
	respReject, err := app.Test(reqResp)
	if err != nil || respReject.StatusCode != 200 {
		t.Fatalf("RespondToAssignedBrief TOLAK gagal: status=%d err=%v", respReject.StatusCode, err)
	}

	db.Where(`"id" = ?`, "pmj_1").First(&brief)
	if brief.Status != "MENINJAU" || brief.KreatorTerpilihID != nil {
		t.Fatalf("brief harus kembali MENINJAU setelah ditolak kreator: status=%s kreator=%v", brief.Status, brief.KreatorTerpilihID)
	}
}

func TestAdminVerifyLayananAndPermintaanStats(t *testing.T) {
	db := setupBursaTestDB(t)
	seedBursaFixtures(t, db)

	now := time.Now()
	db.Create(&models.LayananKreator{
		ID: "lyn_mod_1", KreatorID: "kr_1", Judul: "Paket Foto Moderasi",
		Deskripsi: "Deskripsi", Deliverables: "10 foto",
		Harga: 180000, EstimasiHari: 3, JumlahRevisi: 2, Aktif: true, DibuatPada: now,
	})

	app := fiber.New()
	app.Patch("/admin/verifikasi", VerifyEntity)
	app.Get("/admin/dashboard", GetAdminDashboard)

	// 1. Nonaktifkan layanan via admin
	reqOff := httptest.NewRequest("PATCH", "/admin/verifikasi", bytes.NewBufferString(`{"target":"LAYANAN","id":"lyn_mod_1","status":"NONAKTIF"}`))
	reqOff.Header.Set("Content-Type", "application/json")
	respOff, err := app.Test(reqOff)
	if err != nil || respOff.StatusCode != 200 {
		t.Fatalf("VerifyEntity LAYANAN NONAKTIF gagal: status=%d err=%v", respOff.StatusCode, err)
	}
	var lay models.LayananKreator
	db.Where(`"id" = ?`, "lyn_mod_1").First(&lay)
	if lay.Aktif {
		t.Errorf("LayananKreator.Aktif harus false setelah NONAKTIF")
	}

	// 2. Aktifkan kembali layanan via admin
	reqOn := httptest.NewRequest("PATCH", "/admin/verifikasi", bytes.NewBufferString(`{"target":"LAYANAN","id":"lyn_mod_1","status":"AKTIF"}`))
	reqOn.Header.Set("Content-Type", "application/json")
	respOn, err := app.Test(reqOn)
	if err != nil || respOn.StatusCode != 200 {
		t.Fatalf("VerifyEntity LAYANAN AKTIF gagal: status=%d err=%v", respOn.StatusCode, err)
	}
	db.Where(`"id" = ?`, "lyn_mod_1").First(&lay)
	if !lay.Aktif {
		t.Errorf("LayananKreator.Aktif harus true setelah AKTIF")
	}

	// 3. GetAdminDashboard menyertakan permintaanStats
	respDash, err := app.Test(httptest.NewRequest("GET", "/admin/dashboard", nil))
	if err != nil || respDash.StatusCode != 200 {
		t.Fatalf("GetAdminDashboard gagal: status=%d err=%v", respDash.StatusCode, err)
	}
	var parsed struct {
		Data struct {
			PermintaanStats struct {
				TotalBrief    int64 `json:"totalBrief"`
				PaketLangsung int64 `json:"paketLangsung"`
				Selesai       int64 `json:"selesai"`
			} `json:"permintaanStats"`
		} `json:"data"`
	}
	if err := json.NewDecoder(respDash.Body).Decode(&parsed); err != nil {
		t.Fatalf("gagal decode dashboard admin: %v", err)
	}
	if parsed.Data.PermintaanStats.TotalBrief != 1 {
		t.Errorf("permintaanStats.totalBrief harus 1, dapat %d", parsed.Data.PermintaanStats.TotalBrief)
	}
}
