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
