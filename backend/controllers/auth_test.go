package controllers

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"net/http/httptest"
	"testing"

	"backend/config"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func TestIsRecordNotFound(t *testing.T) {
	if !isRecordNotFound(gorm.ErrRecordNotFound) {
		t.Fatal("expected gorm.ErrRecordNotFound to return true")
	}
	if !isRecordNotFound(fmt.Errorf("wrapped: %w", gorm.ErrRecordNotFound)) {
		t.Fatal("expected wrapped gorm.ErrRecordNotFound to return true")
	}
	if isRecordNotFound(nil) {
		t.Fatal("expected nil error to return false")
	}
	if isRecordNotFound(errors.New("connection refused")) {
		t.Fatal("expected generic DB error to return false")
	}
}

func TestRegisterAndMe_ClosedDBReturns500(t *testing.T) {
	prevDB := config.DB
	t.Cleanup(func() { config.DB = prevDB })

	db := setupBursaTestDB(t)
	sqlDB, err := db.DB()
	if err != nil {
		t.Fatalf("gagal mendapatkan sql.DB: %v", err)
	}
	if err := sqlDB.Close(); err != nil {
		t.Fatalf("gagal menutup sql.DB: %v", err)
	}

	app := fiber.New()
	app.Post("/register", Register)
	app.Get("/me", func(c *fiber.Ctx) error {
		c.Locals("userId", "usr_test_1")
		return Me(c)
	})

	// 1. Me must return 500 DB_ERROR (not 404 NOT_FOUND) when DB fails
	meReq := httptest.NewRequest("GET", "/me", nil)
	meResp, err := app.Test(meReq)
	if err != nil {
		t.Fatalf("gagal menjalankan request /me: %v", err)
	}
	if meResp.StatusCode != fiber.StatusInternalServerError {
		t.Fatalf("/me status = %d, want %d", meResp.StatusCode, fiber.StatusInternalServerError)
	}
	var meErr utils.ErrorResponse
	if err := json.NewDecoder(meResp.Body).Decode(&meErr); err != nil {
		t.Fatalf("gagal decode body /me: %v", err)
	}
	if meErr.Error.Code != "DB_ERROR" {
		t.Fatalf("/me error code = %q, want %q", meErr.Error.Code, "DB_ERROR")
	}

	// 2. Register must detect DB failure on email lookup and return 500 DB_ERROR immediately
	payload := map[string]string{
		"nama":                "Budi",
		"email":               "budi@contoh.id",
		"password":            "password123",
		"peran":               "UMKM",
		"namaUsahaAtauStudio": "Warung Budi",
		"kategori":            "kat_umkm",
		"area":                "lok_1",
		"kontak":              "08123456789",
	}
	raw, _ := json.Marshal(payload)
	regReq := httptest.NewRequest("POST", "/register", bytes.NewReader(raw))
	regReq.Header.Set("Content-Type", "application/json")
	regResp, err := app.Test(regReq)
	if err != nil {
		t.Fatalf("gagal menjalankan request /register: %v", err)
	}
	if regResp.StatusCode != fiber.StatusInternalServerError {
		t.Fatalf("/register status = %d, want %d", regResp.StatusCode, fiber.StatusInternalServerError)
	}
	var regErr utils.ErrorResponse
	if err := json.NewDecoder(regResp.Body).Decode(&regErr); err != nil {
		t.Fatalf("gagal decode body /register: %v", err)
	}
	if regErr.Error.Code != "DB_ERROR" || regErr.Error.Message != "Terjadi gangguan koneksi database. Silakan coba lagi." {
		t.Fatalf("/register error = %+v, want DB_ERROR connection message", regErr.Error)
	}
}
