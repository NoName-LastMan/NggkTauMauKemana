package controllers

import (
	"io"
	"net/http"
	"os"
	"path/filepath"

	"backend/utils"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

const maxUploadBytes = 2 * 1024 * 1024 // 2 MB

func detectAllowedImageExt(head []byte) (string, bool) {
	mimeType := http.DetectContentType(head)
	switch mimeType {
	case "image/jpeg":
		return ".jpg", true
	case "image/png":
		return ".png", true
	case "image/webp":
		return ".webp", true
	default:
		return "", false
	}
}

// UploadImage menerima unggahan gambar terverifikasi magic bytes (maks 2 MB).
// shortcut: saves images to local ./uploads folder, move to S3/R2 object storage when scaling beyond 1 instance.
func UploadImage(c *fiber.Ctx) error {
	fileHeader, err := c.FormFile("file")
	if err != nil {
		return utils.SendError(c, fiber.StatusBadRequest, "MISSING_FILE", "File gambar wajib dilampirkan pada field 'file'.")
	}
	if fileHeader.Size <= 0 || fileHeader.Size > maxUploadBytes {
		return utils.SendError(c, fiber.StatusBadRequest, "FILE_TOO_LARGE", "Ukuran gambar harus antara 1 byte hingga 2 MB.")
	}

	src, err := fileHeader.Open()
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "READ_ERROR", "Gagal membaca file unggahan.")
	}
	defer src.Close()

	limited := io.LimitReader(src, maxUploadBytes+1)
	data, err := io.ReadAll(limited)
	if err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "READ_ERROR", "Gagal memproses isi file.")
	}
	if len(data) == 0 || len(data) > maxUploadBytes {
		return utils.SendError(c, fiber.StatusBadRequest, "FILE_TOO_LARGE", "Ukuran file melebihi batas 2 MB.")
	}

	headLen := 512
	if len(data) < headLen {
		headLen = len(data)
	}
	ext, ok := detectAllowedImageExt(data[:headLen])
	if !ok {
		return utils.SendError(c, fiber.StatusBadRequest, "INVALID_FILE_TYPE", "Hanya file gambar JPEG, PNG, atau WebP asli yang diizinkan.")
	}

	uploadDir := "./uploads"
	if err := os.MkdirAll(uploadDir, 0o755); err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "STORAGE_ERROR", "Gagal menyiapkan direktori penyimpanan gambar.")
	}

	fileName := "upl_" + uuid.New().String()[:12] + ext
	destPath := filepath.Join(uploadDir, fileName)
	if err := os.WriteFile(destPath, data, 0o644); err != nil {
		return utils.SendError(c, fiber.StatusInternalServerError, "STORAGE_ERROR", "Gagal menyimpan file gambar.")
	}

	return utils.SendSuccess(c, fiber.StatusCreated, fiber.Map{
		"url":  "/uploads/" + fileName,
		"size": len(data),
	}, "Gambar berhasil diunggah.")
}

