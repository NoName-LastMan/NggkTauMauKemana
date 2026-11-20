package main

import (
	"log"
	"os"

	"backend/config"
	"backend/routes"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/joho/godotenv"
)

func main() {
	// Muat .env jika ada di folder root atau backend
	_ = godotenv.Load("../.env")
	_ = godotenv.Load(".env")

	// Inisialisasi Database PostgreSQL
	config.ConnectDB()

	// Inisialisasi Fiber
	app := fiber.New(fiber.Config{
		AppName:      "Pasar Lokal Pintar REST API (Golang)",
		ServerHeader: "Go-Fiber",
	})

	// Middleware
	app.Use(logger.New())
	app.Use(recover.New())
	corsOrigins := os.Getenv("CORS_ORIGINS")
	if corsOrigins == "" {
		corsOrigins = "http://localhost:3000, http://127.0.0.1:3000"
	}
	app.Use(cors.New(cors.Config{
		AllowOrigins:     corsOrigins,
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, PUT, PATCH, DELETE, OPTIONS",
		AllowCredentials: true,
	}))

	// Health check endpoint
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status":  "healthy",
			"service": "Pasar Lokal Pintar Backend API (Go)",
			"version": "1.0.0",
		})
	})

	// Sajikan file gambar unggahan terverifikasi
	_ = os.MkdirAll("./uploads", 0o755)
	app.Static("/uploads", "./uploads")

	// Daftarkan seluruh rute REST API
	routes.SetupRoutes(app)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server REST API Golang berjalan di http://localhost:%s\n", port)
	if err := app.Listen(":" + port); err != nil {
		log.Fatalf("Gagal menjalankan server: %v", err)
	}
}
