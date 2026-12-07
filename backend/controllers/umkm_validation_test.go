package controllers

import "testing"

func TestFirstNonEmptyHelper(t *testing.T) {
	if got := firstNonEmpty("   ", "", "  krt_01 ", "krt_02"); got != "krt_01" {
		t.Fatalf("firstNonEmpty salah, dapat: %s", got)
	}
	if got := firstNonEmpty("", "  "); got != "" {
		t.Fatalf("firstNonEmpty kosong seharusnya string kosong, dapat: %s", got)
	}
}
