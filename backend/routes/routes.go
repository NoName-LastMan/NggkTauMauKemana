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

	// 2. Master Data & Statistik Dampak SDG 8 (Publik)
	master := api.Group("/master")
	master.Get("/kategori", controllers.GetKategori)
	master.Get("/lokasi", controllers.GetLokasi)

	api.Get("/dampak", controllers.GetDampakStats)

	// 3. Katalog Jasa & Profil Kreator (Publik - terpisah total dari rute penjual /kreator/*)
	jasa := api.Group("/jasa")
	jasa.Get("/", controllers.GetPublicLayananList)
	jasa.Get("/kreator", controllers.GetKreatorList)
	jasa.Get("/kreator/:id", controllers.GetKreatorDetail)
	jasa.Get("/kreator/:id/layanan", controllers.GetPublicKreatorLayanan)

	// 4. Upload Media Terverifikasi (UMKM & KREATOR)
	api.Post(
		"/upload",
		middleware.AuthRequired(),
		middleware.RequireRoles("UMKM", "KREATOR"),
		middleware.RequireVerified(),
		middleware.RateLimit(20, time.Minute),
		controllers.UploadImage,
	)

	// 5. Workspace UMKM (100% Pembeli Jasa - wajib TERVERIFIKASI)
	umkm := api.Group("/umkm", middleware.AuthRequired(), middleware.RequireRoles("UMKM"), middleware.RequireVerified())
	umkm.Get("/dashboard", controllers.GetUmkmDashboard)
	umkm.Patch("/profil", controllers.UpdateProfilUmkm)
	umkm.Get("/permintaan-jasa", controllers.GetUmkmPermintaanList)
	umkm.Post("/permintaan-jasa", controllers.CreatePermintaanJasa)
	umkm.Get("/permintaan-jasa/:id", controllers.GetPermintaanJasaDetail)
	umkm.Get("/permintaan-jasa/:id/penawaran", controllers.GetBriefPenawaran)
	umkm.Post("/permintaan-jasa/:id/terima-penawaran", controllers.AcceptPenawaran)
	umkm.Patch("/permintaan-jasa/:id/batal", controllers.CancelUmkmPermintaan)
	umkm.Patch("/permintaan-jasa", controllers.RecordWorkCompletion)

	// 6. Workspace Kreator (100% Penjual Jasa - wajib TERVERIFIKASI)
	kreator := api.Group("/kreator", middleware.AuthRequired(), middleware.RequireRoles("KREATOR"), middleware.RequireVerified())
	kreator.Get("/dashboard", controllers.GetKreatorDashboard)
	kreator.Put("/profil", controllers.UpdateProfilKreator)
	kreator.Patch("/profil", controllers.UpdateProfilKreator)
	kreator.Post("/profil", controllers.CreatePortofolio)
	kreator.Post("/portofolio", controllers.CreatePortofolio)
	kreator.Delete("/portofolio/:id", controllers.DeletePortofolio)
	kreator.Get("/layanan", controllers.GetMyLayanan)
	kreator.Post("/layanan", controllers.CreateLayanan)
	kreator.Patch("/layanan/:id", controllers.UpdateLayanan)
	kreator.Delete("/layanan/:id", controllers.DeleteLayanan)
	kreator.Get("/brief-terbuka", controllers.GetOpenBriefsForKreator)
	kreator.Get("/penawaran", controllers.GetMyPenawaran)
	kreator.Post("/penawaran", controllers.CreatePenawaran)
	kreator.Patch("/permintaan/:id/tanggapan", controllers.RespondToAssignedBrief)

	// 7. Workspace Admin (Kurator)
	admin := api.Group("/admin", middleware.AuthRequired(), middleware.RequireRoles("ADMIN"))
	admin.Get("/dashboard", controllers.GetAdminDashboard)
	admin.Patch("/verifikasi", controllers.VerifyEntity)
	admin.Post("/master", controllers.CreateMaster)
	admin.Delete("/master", controllers.DeleteMaster)
}
