package middleware

import (
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gofiber/fiber/v2"
)

func TestGenerateAndValidateToken(t *testing.T) {
	t.Setenv("SESSION_SECRET", "test-secret-key-for-ci-1234567890")
	t.Setenv("APP_ENV", "production")

	token, err := GenerateToken("usr_123", "UMKM", "Andi Prasetyo", "andi@kopisenja.id")
	if err != nil {
		t.Fatalf("GenerateToken failed: %v", err)
	}

	claims, err := ValidateToken(token)
	if err != nil {
		t.Fatalf("ValidateToken failed: %v", err)
	}
	if claims.UserID != "usr_123" || claims.Peran != "UMKM" || claims.Email != "andi@kopisenja.id" {
		t.Fatalf("unexpected claims: %+v", claims)
	}

	// Tampered signature must fail validation
	parts := strings.Split(token, ".")
	parts[2] = parts[2][:len(parts[2])-2] + "aa"
	if _, err := ValidateToken(strings.Join(parts, ".")); err == nil {
		t.Fatal("expected tampered token to be rejected")
	}
}

func TestProductionMissingSecretFailsClosed(t *testing.T) {
	t.Setenv("APP_ENV", "production")
	t.Setenv("NODE_ENV", "")
	t.Setenv("SESSION_SECRET", "")

	if _, err := GenerateToken("usr_123", "UMKM", "Andi", "andi@kopisenja.id"); err == nil {
		t.Fatal("expected GenerateToken to fail in production without SESSION_SECRET")
	}
}

func TestRateLimitBlocksExcessRequests(t *testing.T) {
	app := fiber.New()
	app.Post("/ping", RateLimit(2, time.Minute), func(c *fiber.Ctx) error {
		return c.SendStatus(fiber.StatusOK)
	})

	for i := 1; i <= 3; i++ {
		req := httptest.NewRequest("POST", "/ping", nil)
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("request %d failed: %v", i, err)
		}
		if i <= 2 && resp.StatusCode != fiber.StatusOK {
			t.Fatalf("expected 200 on request %d, got %d", i, resp.StatusCode)
		}
		if i == 3 && resp.StatusCode != fiber.StatusTooManyRequests {
			t.Fatalf("expected 429 on request %d, got %d", i, resp.StatusCode)
		}
	}
}
