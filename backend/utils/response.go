package utils

import (
	"regexp"
	"strings"

	"github.com/gofiber/fiber/v2"
)

var nonAlnumRegex = regexp.MustCompile(`[^a-z0-9]+`)

// Slugify menghasilkan slug URL aman dari teks bebas.
func Slugify(raw, fallback string) string {
	clean := strings.ToLower(strings.TrimSpace(raw))
	clean = nonAlnumRegex.ReplaceAllString(clean, "-")
	clean = strings.Trim(clean, "-")
	if clean == "" {
		return fallback
	}
	return clean
}

type SuccessResponse struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Meta    interface{} `json:"meta,omitempty"`
}

type ErrorDetail struct {
	Field   string `json:"field,omitempty"`
	Message string `json:"message"`
}

type ErrorResponse struct {
	Success bool      `json:"success"`
	Error   ErrorBody `json:"error"`
}

type ErrorBody struct {
	Code    string        `json:"code"`
	Message string        `json:"message"`
	Details []ErrorDetail `json:"details,omitempty"`
}

func SendSuccess(c *fiber.Ctx, status int, data interface{}, message string) error {
	return c.Status(status).JSON(SuccessResponse{
		Success: true,
		Message: message,
		Data:    data,
	})
}

func SendSuccessWithMeta(c *fiber.Ctx, status int, data interface{}, meta interface{}, message string) error {
	return c.Status(status).JSON(SuccessResponse{
		Success: true,
		Message: message,
		Data:    data,
		Meta:    meta,
	})
}

func SendError(c *fiber.Ctx, status int, code, message string, details ...ErrorDetail) error {
	return c.Status(status).JSON(ErrorResponse{
		Success: false,
		Error: ErrorBody{
			Code:    code,
			Message: message,
			Details: details,
		},
	})
}
