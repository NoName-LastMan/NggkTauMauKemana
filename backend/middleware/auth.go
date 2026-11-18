package middleware

import (
	"errors"
	"os"
	"strings"
	"time"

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

func getSecret() []byte {
	secret := os.Getenv("SESSION_SECRET")
	if secret == "" {
		secret = "pasar-lokal-pintar-dev-session-secret-key-super-secure"
	}
	return []byte(secret)
}

func GenerateToken(userID, peran, nama, email string) (string, error) {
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
	return token.SignedString(getSecret())
}

func ValidateToken(tokenStr string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &JWTClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("metode signing tidak valid")
		}
		return getSecret(), nil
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
