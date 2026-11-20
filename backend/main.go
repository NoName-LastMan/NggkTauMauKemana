package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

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
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
		BodyLimit:    4 * 1024 * 1024,
	})

	// Middleware
	app.Use(logger.New())
	app.Use(recover.New())
	app.Use(func(c *fiber.Ctx) error {
		c.Set("X-Content-Type-Options", "nosniff")
		c.Set("X-Frame-Options", "DENY")
		c.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		c.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		return c.Next()
	})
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

	// Health check endpoint dengan verifikasi koneksi database
	app.Get("/health", func(c *fiber.Ctx) error {
		sqlDB, err := config.DB.DB()
		if err != nil {
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
				"status":  "degraded",
				"service": "Pasar Lokal Pintar Backend API (Go)",
				"error":   "database handle unavailable",
			})
		}
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		if err := sqlDB.PingContext(ctx); err != nil {
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{
				"status":  "degraded",
				"service": "Pasar Lokal Pintar Backend API (Go)",
				"error":   "database unreachable",
			})
		}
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

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, os.Interrupt, syscall.SIGTERM)

	go func() {
		log.Printf("Server REST API Golang berjalan di http://localhost:%s\n", port)
		if err := app.Listen(":" + port); err != nil {
			log.Printf("Server berhenti: %v", err)
		}
	}()

	<-quit
	log.Println("Menerima sinyal berhenti, menutup koneksi aktif...")
	if err := app.ShutdownWithTimeout(10 * time.Second); err != nil {
		log.Printf("Gagal menutup server dengan bersih: %v", err)
	}
	if sqlDB, err := config.DB.DB(); err == nil {
		_ = sqlDB.Close()
	}
}
