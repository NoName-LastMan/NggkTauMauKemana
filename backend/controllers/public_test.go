package controllers

import "testing"

func TestSanitizeLocalImagePath(t *testing.T) {
	fallback := "/images/hero-umkm-kopi.jpg"
	cases := []struct {
		raw  string
		want string
	}{
		{"/images/umkm-kuliner-sambal.jpg", "/images/umkm-kuliner-sambal.jpg"},
		{"/uploads/abc123.webp", "/uploads/abc123.webp"},
		{"/uploads/../etc/passwd", fallback},
		{"https://evil.example/img.png", fallback},
		{"javascript:alert(1)", fallback},
		{"   ", fallback},
	}
	for _, tc := range cases {
		if got := sanitizeLocalImagePath(tc.raw, fallback); got != tc.want {
			t.Errorf("sanitizeLocalImagePath(%q) = %q, want %q", tc.raw, got, tc.want)
		}
	}
}
