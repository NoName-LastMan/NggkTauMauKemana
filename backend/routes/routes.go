package routes

import (
	"time"

	"backend/controllers"
	"backend/middleware"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	api := app.Group("/api/v1")

	// 1. Auth Routes
	auth := api.Group("/auth")
	auth.Post("/login", middleware.RateLimit(20, time.Minute), controllers.Login)
	auth.Post("/register", middleware.RateLimit(10, time.Minute), controllers.Register)
	auth.Post("/logout", controllers.Logout)
	auth.Get("/me", middleware.AuthRequired(), controllers.Me)
	auth.Post("/ajukan-ulang", middleware.AuthRequired(), middleware.RequireRoles("UMKM", "KREATOR"), controllers.ResubmitVerification)

	// 2. Master Data & Public Routes
	master := api.Group("/master")
	master.Get("/kategori", controllers.GetKategori)
	master.Get("/lokasi", controllers.GetLokasi)

	api.Get("/dampak", controllers.GetDampakStats)

	// 3. Etalase Digital (Pilar 1 - Akses Pasar)
	etalase := api.Group("/etalase")
	etalase.Get("/", controllers.GetEtalaseList)
	etalase.Get("/:slug", controllers.GetEtalaseDetail)
	etalase.Post("/:slug/kunjungan", middleware.RateLimit(60, time.Minute), controllers.RecordVisit)

	// 4. Kreator Public & Verified Media Upload
	api.Get("/kreator/list", controllers.GetKreatorList)
	api.Post(
		"/upload",
		middleware.AuthRequired(),
		middleware.RequireRoles("UMKM", "KREATOR"),
		middleware.RequireVerified(),
		middleware.RateLimit(20, time.Minute),
		controllers.UploadImage,
	)

	// 5. UMKM Area (Pilar 1, 2, 3 - wajib TERVERIFIKASI)
	umkm := api.Group("/umkm", middleware.AuthRequired(), middleware.RequireRoles("UMKM"), middleware.RequireVerified())
	umkm.Get("/dashboard", controllers.GetUmkmDashboard)
	umkm.Patch("/etalase", controllers.UpdateProfilEtalase)

	// UMKM Produk
	umkm.Get("/produk", controllers.GetProduk)
	umkm.Post("/produk", controllers.CreateProduk)
	umkm.Patch("/produk/:id", controllers.UpdateProduk)
	umkm.Delete("/produk/:id", controllers.DeleteProduk)
	umkm.Delete("/produk", controllers.DeleteProduk) // query param support

	// UMKM Supplier (Pilar 3)
	umkm.Get("/supplier", controllers.GetSuppliers)
	umkm.Post("/supplier", controllers.CreateSupplier)
	umkm.Patch("/supplier", controllers.UpdateSupplier)
	umkm.Patch("/supplier/:id", controllers.UpdateSupplier)
	umkm.Delete("/supplier/:id", controllers.DeleteSupplier)
	umkm.Delete("/supplier", controllers.DeleteSupplier) // query param support

	// UMKM Estimasi Stok
	umkm.Get("/stok", controllers.GetEstimasiStok)
	umkm.Post("/stok", controllers.CreateEstimasiStok)

	// UMKM Permintaan Jasa (Pilar 2)
	umkm.Get("/permintaan-jasa", controllers.GetUmkmPermintaanList)
	umkm.Post("/permintaan-jasa", controllers.CreatePermintaanJasa)
	umkm.Get("/permintaan-jasa/:id", controllers.GetPermintaanJasaDetail)
	umkm.Get("/permintaan-jasa/:id/penawaran", controllers.GetBriefPenawaran)
	umkm.Post("/permintaan-jasa/:id/terima-penawaran", controllers.AcceptPenawaran)
	umkm.Patch("/permintaan-jasa", controllers.RecordWorkCompletion)

	// SAW Commit & Riwayat Keputusan
	umkm.Post("/saw/commit", controllers.CommitDecision)
	umkm.Get("/riwayat", controllers.GetRiwayatKeputusan)
	umkm.Patch("/riwayat/:id/evaluasi", controllers.EvaluateDecisionOutcome)

	// Juga expose /api/v1/saw/commit untuk kompatibilitas
	api.Post("/saw/commit", middleware.AuthRequired(), middleware.RequireRoles("UMKM"), middleware.RequireVerified(), controllers.CommitDecision)

	// 6. Kreator Area (Pilar 2 - Ekonomi Kreatif - wajib TERVERIFIKASI)
	kreator := api.Group("/kreator", middleware.AuthRequired(), middleware.RequireRoles("KREATOR"), middleware.RequireVerified())
	kreator.Get("/dashboard", controllers.GetKreatorDashboard)
	kreator.Put("/profil", controllers.UpdateProfilKreator)
	kreator.Patch("/profil", controllers.UpdateProfilKreator)
	kreator.Post("/profil", controllers.CreatePortofolio)
	kreator.Post("/portofolio", controllers.CreatePortofolio)
	kreator.Delete("/portofolio/:id", controllers.DeletePortofolio)

	// Paket Layanan (Gigs), Bursa Brief Terbuka, Penawaran, dan Tanggapan Kreator
	kreator.Get("/layanan", controllers.GetMyLayanan)
	kreator.Post("/layanan", controllers.CreateLayanan)
	kreator.Patch("/layanan/:id", controllers.UpdateLayanan)
	kreator.Delete("/layanan/:id", controllers.DeleteLayanan)
	kreator.Get("/brief-terbuka", controllers.GetOpenBriefsForKreator)
	kreator.Get("/penawaran", controllers.GetMyPenawaran)
	kreator.Post("/penawaran", controllers.CreatePenawaran)
	kreator.Patch("/permintaan/:id/tanggapan", controllers.RespondToAssignedBrief)

	// Rute Publik Detail Kreator & Layanan (didaftarkan setelah rute statis /kreator/*)
	api.Get("/kreator/:id/layanan", controllers.GetPublicKreatorLayanan)
	api.Get("/kreator/:id", controllers.GetKreatorDetail)

	// 7. Admin Area
	admin := api.Group("/admin", middleware.AuthRequired(), middleware.RequireRoles("ADMIN"))
	admin.Get("/dashboard", controllers.GetAdminDashboard)
	admin.Patch("/verifikasi", controllers.VerifyEntity)
	admin.Post("/master", controllers.CreateMaster)
	admin.Delete("/master", controllers.DeleteMaster)
}
