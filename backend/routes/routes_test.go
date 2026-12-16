package routes

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func setupTestApp() *fiber.App {
	app := fiber.New()
	SetupRoutes(app)
	return app
}

func TestRemovedLegacyRoutesReturn404(t *testing.T) {
	app := setupTestApp()

	// 1. Pastikan tidak ada satupun rute legacy terdaftar di router Fiber
	forbiddenFragments := []string{"/etalase", "/produk", "/supplier", "/stok", "/saw", "/riwayat"}
	for _, r := range app.GetRoutes() {
		for _, frag := range forbiddenFragments {
			if strings.Contains(r.Path, frag) {
				t.Errorf("rute legacy masih terdaftar di router: %s %s", r.Method, r.Path)
			}
		}
	}

	// 2. Rute publik legacy wajib mengembalikan 404
	publicLegacy := []struct {
		method string
		path   string
	}{
		{http.MethodGet, "/api/v1/etalase"},
		{http.MethodGet, "/api/v1/etalase/kopi-senja"},
		{http.MethodPost, "/api/v1/saw/commit"},
	}

	for _, tc := range publicLegacy {
		req := httptest.NewRequest(tc.method, tc.path, nil)
		resp, err := app.Test(req)
		if err != nil {
			t.Fatalf("%s %s gagal diuji: %v", tc.method, tc.path, err)
		}
		if resp.StatusCode != http.StatusNotFound {
			t.Errorf("%s %s mengembalikan %d, seharusnya 404", tc.method, tc.path, resp.StatusCode)
		}
	}
}

func TestRoleIsolationBlocksCrossAccess(t *testing.T) {
	app := setupTestApp()

	umkmToken, err := middleware.GenerateToken("usr_umkm", "UMKM", "Andi", "andi@test.id")
	if err != nil {
		t.Fatalf("gagal generate token UMKM: %v", err)
	}
	kreatorToken, err := middleware.GenerateToken("usr_krt", "KREATOR", "Rina", "rina@test.id")
	if err != nil {
		t.Fatalf("gagal generate token KREATOR: %v", err)
	}

	// Tanpa token -> 401
	reqUnauth := httptest.NewRequest(http.MethodGet, "/api/v1/umkm/dashboard", nil)
	respUnauth, _ := app.Test(reqUnauth)
	if respUnauth.StatusCode != http.StatusUnauthorized {
		t.Errorf("tanpa token ke /umkm/dashboard dapat %d, seharusnya 401", respUnauth.StatusCode)
	}

	// KREATOR akses area UMKM -> 403
	reqCross1 := httptest.NewRequest(http.MethodGet, "/api/v1/umkm/dashboard", nil)
	reqCross1.Header.Set("Authorization", "Bearer "+kreatorToken)
	respCross1, _ := app.Test(reqCross1)
	if respCross1.StatusCode != http.StatusForbidden {
		t.Errorf("KREATOR ke /umkm/dashboard dapat %d, seharusnya 403", respCross1.StatusCode)
	}

	// UMKM akses area KREATOR -> 403
	reqCross2 := httptest.NewRequest(http.MethodGet, "/api/v1/kreator/dashboard", nil)
	reqCross2.Header.Set("Authorization", "Bearer "+umkmToken)
	respCross2, _ := app.Test(reqCross2)
	if respCross2.StatusCode != http.StatusForbidden {
		t.Errorf("UMKM ke /kreator/dashboard dapat %d, seharusnya 403", respCross2.StatusCode)
	}

	// UMKM akses area ADMIN -> 403
	reqCross3 := httptest.NewRequest(http.MethodGet, "/api/v1/admin/dashboard", nil)
	reqCross3.Header.Set("Authorization", "Bearer "+umkmToken)
	respCross3, _ := app.Test(reqCross3)
	if respCross3.StatusCode != http.StatusForbidden {
		t.Errorf("UMKM ke /admin/dashboard dapat %d, seharusnya 403", respCross3.StatusCode)
	}

	// Cancel brief tanpa token -> 401; dengan token KREATOR -> 403
	reqCancelUnauth := httptest.NewRequest(http.MethodPatch, "/api/v1/umkm/permintaan-jasa/pmj_1/batal", nil)
	respCancelUnauth, _ := app.Test(reqCancelUnauth)
	if respCancelUnauth.StatusCode != http.StatusUnauthorized {
		t.Errorf("tanpa token ke PATCH /umkm/permintaan-jasa/:id/batal dapat %d, seharusnya 401", respCancelUnauth.StatusCode)
	}

	reqCancelCross := httptest.NewRequest(http.MethodPatch, "/api/v1/umkm/permintaan-jasa/pmj_1/batal", nil)
	reqCancelCross.Header.Set("Authorization", "Bearer "+kreatorToken)
	respCancelCross, _ := app.Test(reqCancelCross)
	if respCancelCross.StatusCode != http.StatusForbidden {
		t.Errorf("KREATOR ke PATCH /umkm/permintaan-jasa/:id/batal dapat %d, seharusnya 403", respCancelCross.StatusCode)
	}
}
