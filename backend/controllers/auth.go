package controllers

import (
	"errors"
	"log"
	"os"
	"strings"
	"time"

	"backend/config"
	"backend/middleware"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func isRecordNotFound(err error) bool {
	return err != nil && errors.Is(err, gorm.ErrRecordNotFound)
}

func isSecureCookie(c *fiber.Ctx) bool {
	return c.Protocol() == "https" ||
		strings.EqualFold(c.Get("X-Forwarded-Proto"), "https") ||
		os.Getenv("COOKIE_SECURE") == "true" ||
		os.Getenv("APP_ENV") == "production"
}

func buildSessionCookie(c *fiber.Ctx, token string, maxAge int) *fiber.Cookie {
	cookie := &fiber.Cookie{
		Name:     "plp_token",
		Value:    token,
		Path:     "/",
		MaxAge:   maxAge,
		HTTPOnly: true,
		Secure:   isSecureCookie(c),
		SameSite: "Lax",
	}
	if maxAge <= 0 {
		cookie.Expires = time.Unix(0, 0)
	} else {
		cookie.Expires = time.Now().Add(time.Duration(maxAge) * time.Second)
	}
	return cookie
}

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
	if err := config.DB.
		Preload("Umkm.Kategori").
		Preload("Umkm.Lokasi").
		Preload("Kreator.Kategori").
		Preload("Kreator.Lokasi").
		Preload("Kreator.Portofolio").
		Preload("Admin").
		Where("email = ?", req.Email).
		First(&user).Error; err != nil {
		if isRecordNotFound(err) {
			return utils.SendError(c, fiber.StatusUnauthorized, "AUTH_FAILED", "Email atau kata sandi tidak sesuai.")
		}
		log.Printf("[auth.Login] DB error saat mencari pengguna %s: %v", req.Email, err)
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Terjadi gangguan koneksi database. Silakan coba lagi.")
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.KataSandi), []byte(req.Password)); err != nil {
		return utils.SendError(c, fiber.StatusUnauthorized, "AUTH_FAILED", "Email atau kata sandi tidak sesuai.")
	}

	token, err := middleware.GenerateToken(user.ID, user.Peran, user.Nama, user.Email)
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "TOKEN_ERROR", "Gagal menerbitkan token otentikasi.")
	}

	c.Cookie(buildSessionCookie(c, token, 7*24*60*60))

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
	req.Nama = strings.TrimSpace(req.Nama)
	req.NamaUsahaAtauStudio = strings.TrimSpace(req.NamaUsahaAtauStudio)
	req.Kategori = strings.TrimSpace(req.Kategori)
	req.Area = strings.TrimSpace(req.Area)
	req.Kontak = strings.TrimSpace(req.Kontak)

	if req.Nama == "" || req.Email == "" || len(req.Password) < 8 || req.NamaUsahaAtauStudio == "" || req.Kategori == "" || req.Area == "" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Data pendaftaran belum lengkap (nama, email, sandi minimal 8 karakter, usaha/studio, kategori, dan wilayah wajib diisi).")
	}
	if req.Peran != "UMKM" && req.Peran != "KREATOR" {
		return utils.SendError(c, fiber.StatusBadRequest, "VALIDATION_ERROR", "Peran harus berupa UMKM atau KREATOR.")
	}

	var existing models.Pengguna
	if err := config.DB.Where("email = ?", req.Email).First(&existing).Error; err == nil {
		return utils.SendError(c, fiber.StatusConflict, "EMAIL_EXISTS", "Email sudah terdaftar. Silakan gunakan email lain.")
	} else if !isRecordNotFound(err) {
		log.Printf("[auth.Register] DB error saat memeriksa email %s: %v", req.Email, err)
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Terjadi gangguan koneksi database. Silakan coba lagi.")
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

	slugBase := utils.Slugify(req.NamaUsahaAtauStudio, "usaha")
	slug := slugBase + "-" + uuid.New().String()[:6]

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

	if err := tx.Commit().Error; err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal menyelesaikan transaksi pendaftaran akun.")
	}

	token, err := middleware.GenerateToken(user.ID, user.Peran, user.Nama, user.Email)
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "TOKEN_ERROR", "Akun berhasil dibuat, namun gagal menerbitkan sesi. Silakan masuk ulang.")
	}
	c.Cookie(buildSessionCookie(c, token, 7*24*60*60))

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
	if err := config.DB.
		Preload("Umkm.Kategori").
		Preload("Umkm.Lokasi").
		Preload("Kreator.Kategori").
		Preload("Kreator.Lokasi").
		Preload("Kreator.Portofolio").
		Preload("Admin").
		Where(`"id" = ?`, userID).
		First(&user).Error; err != nil {
		if isRecordNotFound(err) {
			return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Pengguna tidak ditemukan.")
		}
		log.Printf("[auth.Me] DB error saat memuat profil %s: %v", userID, err)
		return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Terjadi gangguan koneksi database. Silakan coba lagi.")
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
	c.Cookie(buildSessionCookie(c, "", -1))
	return utils.SendSuccess(c, fiber.StatusOK, nil, "Berhasil keluar.")
}

type ResubmitVerificationRequest struct {
	NamaUsahaAtauStudio string `json:"namaUsahaAtauStudio"`
	Deskripsi           string `json:"deskripsi"`
	Kontak              string `json:"kontak"`
}

func ResubmitVerification(c *fiber.Ctx) error {
	userID := c.Locals("userId").(string)
	peran := c.Locals("peran").(string)

	var req ResubmitVerificationRequest
	if err := c.BodyParser(&req); err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_BODY", "Format JSON tidak valid.")
	}

	if peran == "UMKM" {
		var umkm models.Umkm
		if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&umkm).Error; err != nil {
			return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil UMKM tidak ditemukan.")
		}
		if umkm.StatusVerifikasi != "DITOLAK" {
			return utils.SendError(c, fiber.StatusBadRequest, "INVALID_STATE", "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator.")
		}

		updates := map[string]interface{}{
			"statusVerifikasi": "MENUNGGU",
			"catatanAdmin":     nil,
			"diperbarui":       time.Now(),
		}
		if v := strings.TrimSpace(req.NamaUsahaAtauStudio); v != "" {
			updates["namaUsaha"] = v
		}
		if v := strings.TrimSpace(req.Deskripsi); v != "" {
			updates["deskripsi"] = v
		}
		if v := strings.TrimSpace(req.Kontak); v != "" {
			updates["kontak"] = v
		}

		if err := config.DB.Model(&umkm).Updates(updates).Error; err != nil {
			return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal mengirim ulang pengajuan verifikasi UMKM.")
		}
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Perbaikan profil UMKM dikirim kembali ke antrean kurasi.")
	}

	if peran == "KREATOR" {
		var kreator models.Kreator
		if err := config.DB.Where(`"penggunaId" = ?`, userID).First(&kreator).Error; err != nil {
			return utils.SendError(c, fiber.StatusNotFound, "NOT_FOUND", "Profil kreator tidak ditemukan.")
		}
		if kreator.StatusVerifikasi != "DITOLAK" {
			return utils.SendError(c, fiber.StatusBadRequest, "INVALID_STATE", "Pengajuan ulang hanya berlaku untuk akun yang ditolak kurator.")
		}

		updates := map[string]interface{}{
			"statusVerifikasi": "MENUNGGU",
			"catatanAdmin":     nil,
		}
		if v := strings.TrimSpace(req.NamaUsahaAtauStudio); v != "" {
			updates["namaStudio"] = v
		}
		if v := strings.TrimSpace(req.Deskripsi); v != "" {
			updates["bio"] = v
		}
		if v := strings.TrimSpace(req.Kontak); v != "" {
			updates["kontak"] = v
		}

		if err := config.DB.Model(&kreator).Updates(updates).Error; err != nil {
			return utils.SendError(c, fiber.StatusInternalServerError, "DB_ERROR", "Gagal mengirim ulang pengajuan verifikasi kreator.")
		}
		return utils.SendSuccess(c, fiber.StatusOK, nil, "Perbaikan profil kreator dikirim kembali ke antrean kurasi.")
	}

	return utils.SendError(c, fiber.StatusForbidden, "FORBIDDEN", "Peran ini tidak memerlukan pengajuan verifikasi ulang.")
}
