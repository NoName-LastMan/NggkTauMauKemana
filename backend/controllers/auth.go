package controllers

import (
	"strings"
	"time"

	"backend/config"
	"backend/middleware"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type RegisterRequest struct {
	Nama                string `json:"nama"`
	Email               string `json:"email"`
	Password            string `json:"password"`
	Peran               string `json:"peran"` // UMKM | KREATOR
	NamaUsahaAtauStudio string `json:"namaUsahaAtauStudio"`
	Kategori            string `json:"kategori"`
	Area                string `json:"area"`
	Kontak              string `json:"kontak"`
}

func Login(c *fiber.Ctx) error {
	var req LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Email == "" || req.Password == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Email dan kata sandi wajib diisi.")
	}

	var user models.Pengguna
	if err := config.DB.Preload("Umkm").Preload("Kreator").Preload("Admin").Where("email = ?", req.Email).First(&user).Error; err != nil {
		return utils.SendError(c, fiber.StatusUnauthorized, "AUTH_FAILED", "Email atau kata sandi tidak sesuai.")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.KataSandi), []byte(req.Password)); err != nil {
		return utils.SendError(c, fiber.StatusUnauthorized, "AUTH_FAILED", "Email atau kata sandi tidak sesuai.")
	}

	token, err := middleware.GenerateToken(user.ID, user.Peran, user.Nama, user.Email)
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "TOKEN_ERROR", "Gagal menerbitkan token otentikasi.")
	}

	c.Cookie(&fiber.Cookie{
		Name:     "plp_token",
		Value:    token,
		Expires:  time.Now().Add(7 * 24 * time.Hour),
		HTTPOnly: true,
		SameSite: "Lax",
	})

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"token": token,
		"user": fiber.Map{
			"id":      user.ID,
			"nama":    user.Nama,
			"email":   user.Email,
			"peran":   user.Peran,
			"umkm":    user.Umkm,
			"kreator": user.Kreator,
			"admin":   user.Admin,
		},
	}, "Berhasil masuk.")
}

func Register(c *fiber.Ctx) error {
	var req RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	req.Email = strings.TrimSpace(strings.ToLower(req.Email))
	if req.Nama == "" || req.Email == "" || len(req.Password) < 8 {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Data pendaftaran tidak lengkap atau kata sandi kurang dari 8 karakter.")
	}
	if req.Peran != "UMKM" && req.Peran != "KREATOR" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Peran harus berupa UMKM atau KREATOR.")
	}

	var existing models.Pengguna
	if err := config.DB.Where("email = ?", req.Email).First(&existing).Error; err == nil {
		return utils.SendError(c, fiber.StatusConflict, "EMAIL_EXISTS", "Email sudah terdaftar. Silakan gunakan email lain.")
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), 10)
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "HASH_ERROR", "Gagal mengamankan kata sandi.")
	}

	userID := "usr_" + uuid.New().String()[:12]
	now := time.Now()

	user := models.Pengguna{
		ID:         userID,
		Nama:       req.Nama,
		Email:      req.Email,
		KataSandi:  string(hash),
		Peran:      req.Peran,
		DibuatPada: now,
		Diperbarui: now,
	}

	tx := config.DB.Begin()
	if err := tx.Create(&user).Error; err != nil {
		tx.Rollback()
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyimpan akun pengguna.")
	}

	slugBase := strings.ToLower(strings.ReplaceAll(req.NamaUsahaAtauStudio, " ", "-"))
	slug := slugBase + "-" + uuid.New().String()[:6]
	
	
	//harcodde



	
	if req.Peran == "UMKM" {
		umkm := models.Umkm{
			ID:               "umkm_" + uuid.New().String()[:12],
			PenggunaID:       userID,
			Slug:             slug,
			NamaUsaha:        req.NamaUsahaAtauStudio,
			Deskripsi:        "Profil usaha baru di Pasar Lokal Pintar.",
			KategoriID:       req.Kategori,
			LokasiID:         req.Area,
			AlamatLengkap:    "-",
			JamBuka:          "08.00 - 20.00 WIB",
			Kontak:           req.Kontak,
			FotoSampul:       "/images/hero-umkm-kopi.jpg",
			StatusVerifikasi: "MENUNGGU",
			JumlahKunjungan:  0,
			DibuatPada:       now,
			Diperbarui:       now,
		}
		if err := tx.Create(&umkm).Error; err != nil {
			tx.Rollback()
			return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal membuat profil UMKM.")
		}
	} else {
		kreator := models.Kreator{
			ID:                "krt_" + uuid.New().String()[:12],
			PenggunaID:        userID,
			NamaStudio:        req.NamaUsahaAtauStudio,
			Bio:               "Kreator lokal siap bermitra dengan UMKM.",
			KategoriID:        req.Kategori,
			LokasiID:          req.Area,
			HargaMulai:        100000,
			EstimasiHari:      3,
			KapasitasTersedia: true,
			RatingHistori:     4.5,
			Kontak:            req.Kontak,
			StatusVerifikasi:  "MENUNGGU",
			DibuatPada:        now,
		}
		if err := tx.Create(&kreator).Error; err != nil {
			tx.Rollback()
			return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal membuat profil Kreator.")
		}
	}

	tx.Commit()

	token, _ := middleware.GenerateToken(user.ID, user.Peran, user.Nama, user.Email)
	c.Cookie(&fiber.Cookie{
		Name:     "plp_token",
		Value:    token,
		Expires:  time.Now().Add(7 * 24 * time.Hour),
		HTTPOnly: true,
		SameSite: "Lax",
	})

	return utils.SendSuccess(c, fiber.StatusCreated, fiber.Map{
		"token": token,
		"user": fiber.Map{
			"id":    user.ID,
			"nama":  user.Nama,
			"email": user.Email,
			"peran": user.Peran,
		},
	}, "Pendaftaran berhasil. Akun sedang menunggu verifikasi kurator.")
}

func Me(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)

	var user models.Pengguna
	if err := config.DB.Preload("Umkm").Preload("Kreator").Preload("Admin").Where("id = ?", userID).First(&user).Error; err != nil {
		return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Pengguna tidak ditemukan.")
	}

	return utils.SendSuccess(c, fiber.StatusOK, fiber.Map{
		"id":      user.ID,
		"nama":    user.Nama,
		"email":   user.Email,
		"peran":   user.Peran,
		"umkm":    user.Umkm,
		"kreator": user.Kreator,
		"admin":   user.Admin,
	}, "Profil pengguna aktif.")
}

func Logout(c *fiber.Ctx) error {
	c.Cookie(&fiber.Cookie{
		Name:     "plp_token",
		Value:    "",
		Expires:  time.Now().Add(-1 * time.Hour),
		HTTPOnly: true,
		SameSite: "Lax",
	})
	return utils.SendSuccess(c, fiber.StatusOK, nil, "Berhasil keluar.")
}
