package controllers

import "testing"

func TestCanonicalCriterionKey(t *testing.T) {
	cases := []struct {
		jenis string
		raw   string
		want  string
	}{
		{"SUPPLIER", "Harga Satuan", "harga"},
		{"SUPPLIER", "kualitas", "kualitas"},
		{"SUPPLIER", "Waktu Kirim", "waktu"},
		{"SUPPLIER", "waktuKirim", "waktu"},
		{"KREATOR", "Harga Jasa", "harga"},
		{"KREATOR", "Rating Histori", "rating"},
		{"KREATOR", "Kesesuaian Portofolio", "kesesuaian"},
		{"KREATOR", "unknown", ""},
	}
	for _, tc := range cases {
		if got := canonicalCriterionKey(tc.jenis, tc.raw); got != tc.want {
			t.Errorf("canonicalCriterionKey(%q, %q) = %q, want %q", tc.jenis, tc.raw, got, tc.want)
		}
	}
}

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

