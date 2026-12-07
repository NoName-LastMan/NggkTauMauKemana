package controllers

import (
	"testing"

	"backend/models"
)

func TestBuildWorkspaceContract(t *testing.T) {
	umkmUser := models.Pengguna{
		Peran: "UMKM",
		Umkm:  &models.Umkm{StatusVerifikasi: "TERVERIFIKASI"},
	}
	wsUmkm := buildWorkspaceContract(umkmUser)
	if wsUmkm["mode"] != "PEMBELI" || wsUmkm["homePath"] != "/umkm" || wsUmkm["verified"] != true {
		t.Errorf("workspace UMKM tidak sesuai: %+v", wsUmkm)
	}

	kreatorUser := models.Pengguna{
		Peran:   "KREATOR",
		Kreator: &models.Kreator{StatusVerifikasi: "MENUNGGU"},
	}
	wsKreator := buildWorkspaceContract(kreatorUser)
	if wsKreator["mode"] != "PENJUAL" || wsKreator["homePath"] != "/kreator" || wsKreator["verified"] != false {
		t.Errorf("workspace KREATOR tidak sesuai: %+v", wsKreator)
	}

	adminUser := models.Pengguna{Peran: "ADMIN"}
	wsAdmin := buildWorkspaceContract(adminUser)
	if wsAdmin["mode"] != "KURATOR" || wsAdmin["homePath"] != "/admin" || wsAdmin["verified"] != true {
		t.Errorf("workspace ADMIN tidak sesuai: %+v", wsAdmin)
	}
}
