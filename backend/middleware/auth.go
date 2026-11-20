package middleware

import (
	"errors"
	"os"
	"strings"
	"time"

	"backend/config"
	"backend/models"
	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

type JWTClaims struct {
	UserID string `json:"userId"`
	Peran  string `json:"peran"`
	Nama   string `json:"nama"`
	Email  string `json:"email"`
	jwt.RegisteredClaims
}

func getSecret() ([]byte, error) {
	secret := strings.TrimSpace(os.Getenv("SESSION_SECRET"))
	if secret != "" {
		return []byte(secret), nil
	}
	if os.Getenv("APP_ENV") == "production" || os.Getenv("NODE_ENV") == "production" {
		return nil, errors.New("SESSION_SECRET wajib disetel di lingkungan production")
	}
	return []byte("pasar-lokal-pintar-dev-session-secret-key-super-secure"), nil
}

func GenerateToken(userID, peran, nama, email string) (string, error) {
	secret, err := getSecret()
	if err != nil {
		return "", err
	}
	claims := JWTClaims{
		UserID: userID,
		Peran:  peran,
		Nama:   nama,
		Email:  email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(secret)
}

func ValidateToken(tokenStr string) (*JWTClaims, error) {
	secret, err := getSecret()
	if err != nil {
		return nil, err
	}
	token, err := jwt.ParseWithClaims(tokenStr, &JWTClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("metode signing tidak valid")
		}
		return secret, nil
	})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*JWTClaims)
	if !ok || !token.Valid {
		return nil, errors.New("token tidak valid")
	}
	return claims, nil
}

func AuthRequired() fiber.Handler {
	return func(c *fiber.Ctx) error {
		var tokenStr string

		authHeader := c.Get("Authorization")
		if authHeader != "" && strings.HasPrefix(authHeader, "Bearer ") {
			tokenStr = strings.TrimPrefix(authHeader, "Bearer ")
		} else if cookie := c.Cookies("plp_token"); cookie != "" {
			tokenStr = cookie
		}

		if tokenStr == "" {
			return utils.SendError(c, fiber.StatusUnauthorized, "UNAUTHORIZED", "Sesi autentikasi diperlukan. Silakan masuk terlebih dahulu.")
		}

		claims, err := ValidateToken(tokenStr)
		if err != nil {
			return utils.SendError(c, fiber.StatusUnauthorized, "INVALID_TOKEN", "Token kedaluwarsa atau tidak valid.")
		}

		c.Locals("userId", claims.UserID)
		c.Locals("peran", claims.Peran)
		c.Locals("nama", claims.Nama)
		c.Locals("email", claims.Email)

		return c.Next()
	}
}

func RequireRoles(allowedRoles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		peran, ok := c.Locals("peran").(string)
		if !ok {
			return utils.SendError(c, fiber.StatusForbidden, "FORBIDDEN", "Akses ditolak: identitas peran tidak ditemukan.")
		}

		for _, role := range allowedRoles {
			if peran == role {
				return c.Next()
			}
		}

		return utils.SendError(c, fiber.StatusForbidden, "FORBIDDEN", "Anda tidak memiliki izin untuk mengakses resource ini.")
	}
}

// RequireVerified memblokir akses operasional UMKM/Kreator yang belum TERVERIFIKASI.
func RequireVerified() fiber.Handler {
	return func(c *fiber.Ctx) error {
		peran, _ := c.Locals("peran").(string)
		userID, _ := c.Locals("userId").(string)

		if peran == "ADMIN" {
			return c.Next()
		}

		var count int64
		switch peran {
		case "UMKM":
			config.DB.Model(&models.Umkm{}).
				Where(`"penggunaId" = ? AND "statusVerifikasi" = ?`, userID, "TERVERIFIKASI").
				Count(&count)
		case "KREATOR":
			config.DB.Model(&models.Kreator{}).
				Where(`"penggunaId" = ? AND "statusVerifikasi" = ?`, userID, "TERVERIFIKASI").
				Count(&count)
		}

		if count == 0 {
			return utils.SendError(
				c,
				fiber.StatusForbidden,
				"VERIFICATION_REQUIRED",
				"Akun Anda belum terverifikasi oleh kurator. Tunggu persetujuan atau ajukan perbaikan terlebih dahulu.",
			)
		}

		return c.Next()
	}
}
