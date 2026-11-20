package utils

import "testing"

func TestSlugify(t *testing.T) {
	cases := map[string]string{
		"Kopi & Roti (Cabang 1)": "kopi-roti-cabang-1",
		"  Sambal   Ibu Sari! ":  "sambal-ibu-sari",
		"---":                    "usaha",
	}
	for in, want := range cases {
		if got := Slugify(in, "usaha"); got != want {
			t.Fatalf("Slugify(%q) = %q, want %q", in, got, want)
		}
	}
}

