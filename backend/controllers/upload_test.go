package controllers

import "testing"

func TestDetectAllowedImageExt(t *testing.T) {
	jpegHead := []byte{0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 'J', 'F', 'I', 'F'}
	if ext, ok := detectAllowedImageExt(jpegHead); !ok || ext != ".jpg" {
		t.Fatalf("expected .jpg for JPEG header, got ext=%q ok=%v", ext, ok)
	}

	pngHead := []byte{0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'}
	if ext, ok := detectAllowedImageExt(pngHead); !ok || ext != ".png" {
		t.Fatalf("expected .png for PNG header, got ext=%q ok=%v", ext, ok)
	}

	spoofed := []byte("<html><script>alert(1)</script></html>")
	if _, ok := detectAllowedImageExt(spoofed); ok {
		t.Fatal("expected HTML payload to be rejected")
	}
}

