package controllers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"backend/models"

	"github.com/gofiber/fiber/v2"
)

func TestCreatePermintaanBriefAndDirectGig(t *testing.T) {
	db := setupBursaTestDB(t)
	seedBursaFixtures(t, db)

	now := time.Now()
	db.Create(&models.LayananKreator{
		ID:           "lyn_active",
		KreatorID:    "kr_1",
		Judul:        "Foto Katalog 10 Menu",
		Deskripsi:    "Foto produk kopi & roti",
		Deliverables: "10 foto HD",
		Harga:        180000,
		EstimasiHari: 3,
		JumlahRevisi: 2,
		Aktif:        true,
		DibuatPada:   now,
	})
	db.Create(&models.LayananKreator{
		ID:           "lyn_inactive",
		KreatorID:    "kr_1",
		Judul:        "Paket Nonaktif",
		Deskripsi:    "Sudah tutup",
		Deliverables: "-",
		Harga:        100000,
		EstimasiHari: 2,
		JumlahRevisi: 1,
		Aktif:        false,
		DibuatPada:   now,
	})

	app := fiber.New()
	app.Post("/umkm/permintaan-jasa", withMockUser("usr_umkm"), CreatePermintaanJasa)

	// 1. Pesan paket langsung (layananId aktif) -> 201 & status DIPILIH
	bodyDirect, _ := json.Marshal(map[string]interface{}{
		"layananId": "lyn_active",
		"deskripsi": "Tolong foto 10 menu kopi susu",
	})
	req1 := httptest.NewRequest(http.MethodPost, "/umkm/permintaan-jasa", bytes.NewReader(bodyDirect))
	req1.Header.Set("Content-Type", "application/json")
	resp1, err := app.Test(req1)
	if err != nil {
		t.Fatalf("gagal uji pesan paket langsung: %v", err)
	}
	if resp1.StatusCode != http.StatusCreated {
		t.Fatalf("pesan paket langsung dapat status %d, seharusnya 201", resp1.StatusCode)
	}

	var savedDirect models.PermintaanJasa
	if err := db.Where(`"layananId" = ?`, "lyn_active").First(&savedDirect).Error; err != nil {
		t.Fatalf("pesanan paket langsung tidak tersimpan di DB: %v", err)
	}
	if savedDirect.Tipe != "PAKET_LANGSUNG" || savedDirect.Status != "DIPILIH" || savedDirect.AnggaranMaks != 180000 {
		t.Errorf("field pesanan paket langsung salah: tipe=%s status=%s anggaran=%d", savedDirect.Tipe, savedDirect.Status, savedDirect.AnggaranMaks)
	}

	// 2. Pesan layanan nonaktif -> 404
	bodyInactive, _ := json.Marshal(map[string]interface{}{
		"layananId": "lyn_inactive",
	})
	req2 := httptest.NewRequest(http.MethodPost, "/umkm/permintaan-jasa", bytes.NewReader(bodyInactive))
	req2.Header.Set("Content-Type", "application/json")
	resp2, _ := app.Test(req2)
	if resp2.StatusCode != http.StatusNotFound {
		t.Errorf("layanan nonaktif dapat status %d, seharusnya 404", resp2.StatusCode)
	}

	// 3. Brief terbuka tidak lengkap -> 400
	bodyBad, _ := json.Marshal(map[string]interface{}{
		"deskripsi": "",
	})
	req3 := httptest.NewRequest(http.MethodPost, "/umkm/permintaan-jasa", bytes.NewReader(bodyBad))
	req3.Header.Set("Content-Type", "application/json")
	resp3, _ := app.Test(req3)
	if resp3.StatusCode != http.StatusBadRequest {
		t.Errorf("brief kosong dapat status %d, seharusnya 400", resp3.StatusCode)
	}
}

func TestRespondToDirectOrderAndCancelBrief(t *testing.T) {
	db := setupBursaTestDB(t)
	seedBursaFixtures(t, db)

	now := time.Now()
	layananID := "lyn_direct_1"
	kr1ID := "kr_1"
	db.Create(&models.LayananKreator{
		ID: layananID, KreatorID: kr1ID, Judul: "Paket Foto Cepat",
		Deskripsi: "8 foto", Deliverables: "8 foto HD",
		Harga: 150000, EstimasiHari: 2, JumlahRevisi: 2, Aktif: true, DibuatPada: now,
	})

	// Pesanan paket langsung #1 untuk uji TERIMA -> DIKERJAKAN
	db.Create(&models.PermintaanJasa{
		ID: "pmj_direct_accept", UmkmID: "umkm_1", Tipe: "PAKET_LANGSUNG", LayananID: &layananID,
		KategoriJasa: "Foto Produk", Deskripsi: "Pesan paket langsung",
		AnggaranMaks: 150000, TenggatHari: 2, Status: "DIPILIH", KreatorTerpilihID: &kr1ID, DibuatPada: now,
	})
	// Pesanan paket langsung #2 untuk uji TOLAK -> BATAL (tidak bocor ke bursa brief)
	db.Create(&models.PermintaanJasa{
		ID: "pmj_direct_reject", UmkmID: "umkm_1", Tipe: "PAKET_LANGSUNG", LayananID: &layananID,
		KategoriJasa: "Foto Produk", Deskripsi: "Pesan paket ditolak",
		AnggaranMaks: 150000, TenggatHari: 2, Status: "DIPILIH", KreatorTerpilihID: &kr1ID, DibuatPada: now,
	})
	// Proposal masuk pada pmj_1 (MENINJAU) untuk uji pembatalan brief
	db.Create(&models.PenawaranJasa{
		ID: "pnw_cancel_1", PermintaanID: "pmj_1", KreatorID: "kr_2",
		HargaTawaran: 200000, EstimasiHari: 3, PesanProposal: "Siap kerjakan",
		Status: "MENUNGGU", DibuatPada: now,
	})

	app := fiber.New()
	app.Patch("/kr1/permintaan/:id/tanggapan", withMockUser("usr_kr1"), RespondToAssignedBrief)
	app.Get("/kr2/brief-terbuka", withMockUser("usr_kr2"), GetOpenBriefsForKreator)
	app.Patch("/umkm/permintaan-jasa/:id/batal", withMockUser("usr_umkm"), CancelUmkmPermintaan)

	// 1. TERIMA pada PAKET_LANGSUNG -> status menjadi DIKERJAKAN
	reqAcc := httptest.NewRequest(http.MethodPatch, "/kr1/permintaan/pmj_direct_accept/tanggapan", bytes.NewBufferString(`{"aksi":"TERIMA"}`))
	reqAcc.Header.Set("Content-Type", "application/json")
	respAcc, err := app.Test(reqAcc)
	if err != nil || respAcc.StatusCode != http.StatusOK {
		t.Fatalf("TERIMA pesanan langsung gagal: status=%d err=%v", respAcc.StatusCode, err)
	}
	var accepted models.PermintaanJasa
	db.Where(`"id" = ?`, "pmj_direct_accept").First(&accepted)
	if accepted.Status != "DIKERJAKAN" {
		t.Errorf("status setelah TERIMA harus DIKERJAKAN, dapat %s", accepted.Status)
	}

	// 2. TERIMA ulang pada pesanan yang sudah DIKERJAKAN -> 409
	reqDup := httptest.NewRequest(http.MethodPatch, "/kr1/permintaan/pmj_direct_accept/tanggapan", bytes.NewBufferString(`{"aksi":"TERIMA"}`))
	reqDup.Header.Set("Content-Type", "application/json")
	respDup, _ := app.Test(reqDup)
	if respDup.StatusCode != http.StatusConflict {
		t.Errorf("TERIMA ulang pada status DIKERJAKAN harus 409, dapat %d", respDup.StatusCode)
	}

	// 3. TOLAK pada PAKET_LANGSUNG -> status menjadi BATAL dan tidak muncul di brief-terbuka
	reqRej := httptest.NewRequest(http.MethodPatch, "/kr1/permintaan/pmj_direct_reject/tanggapan", bytes.NewBufferString(`{"aksi":"TOLAK"}`))
	reqRej.Header.Set("Content-Type", "application/json")
	respRej, err := app.Test(reqRej)
	if err != nil || respRej.StatusCode != http.StatusOK {
		t.Fatalf("TOLAK pesanan langsung gagal: status=%d err=%v", respRej.StatusCode, err)
	}
	var rejected models.PermintaanJasa
	db.Where(`"id" = ?`, "pmj_direct_reject").First(&rejected)
	if rejected.Status != "BATAL" {
		t.Errorf("TOLAK pada PAKET_LANGSUNG harus menjadi BATAL, dapat %s", rejected.Status)
	}

	respOpen, _ := app.Test(httptest.NewRequest(http.MethodGet, "/kr2/brief-terbuka", nil))
	var openParsed struct {
		Data []models.PermintaanJasa `json:"data"`
	}
	_ = json.NewDecoder(respOpen.Body).Decode(&openParsed)
	for _, b := range openParsed.Data {
		if b.Tipe != "BRIEF" || b.ID == "pmj_direct_reject" {
			t.Errorf("bursa brief terbuka membocorkan pesanan non-BRIEF: id=%s tipe=%s", b.ID, b.Tipe)
		}
	}

	// 4. UMKM batalkan brief MENINJAU (pmj_1) -> 200, status BATAL, proposal menjadi DITOLAK
	respCancel, err := app.Test(httptest.NewRequest(http.MethodPatch, "/umkm/permintaan-jasa/pmj_1/batal", nil))
	if err != nil || respCancel.StatusCode != http.StatusOK {
		t.Fatalf("CancelUmkmPermintaan gagal: status=%d err=%v", respCancel.StatusCode, err)
	}
	var cancelled models.PermintaanJasa
	db.Where(`"id" = ?`, "pmj_1").First(&cancelled)
	if cancelled.Status != "BATAL" {
		t.Errorf("brief dibatalkan harus berstatus BATAL, dapat %s", cancelled.Status)
	}
	var prop models.PenawaranJasa
	db.Where(`"id" = ?`, "pnw_cancel_1").First(&prop)
	if prop.Status != "DITOLAK" {
		t.Errorf("penawaran pada brief dibatalkan harus DITOLAK, dapat %s", prop.Status)
	}

	// 5. UMKM mencoba membatalkan pesanan yang sudah DIKERJAKAN -> 409
	respCancelLocked, _ := app.Test(httptest.NewRequest(http.MethodPatch, "/umkm/permintaan-jasa/pmj_direct_accept/batal", nil))
	if respCancelLocked.StatusCode != http.StatusConflict {
		t.Errorf("batalkan pesanan DIKERJAKAN harus 409, dapat %d", respCancelLocked.StatusCode)
	}
}
