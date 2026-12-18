package config

import (
	"log"
	"os"
	"strconv"
	"strings"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"
	}

	var err error
	DB, err = gorm.Open(postgres.New(postgres.Config{
		DSN:                  dsn,
		PreferSimpleProtocol: true,
	}), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		log.Fatalf("Gagal terhubung ke database PostgreSQL: %v", err)
	}

	if sqlDB, err := DB.DB(); err == nil {
		// Prisma Dev (PGlite on port 51214) only supports 1 active connection safely;
		// queuing via Go's sql.DB pool prevents concurrent query collisions.
		isPrismaDev := strings.Contains(dsn, ":51214/")
		maxOpen := 25
		maxIdle := 10
		if isPrismaDev {
			maxOpen = 1
			maxIdle = 1
		}
		if v := strings.TrimSpace(os.Getenv("DB_MAX_OPEN_CONNS")); v != "" {
			if n, convErr := strconv.Atoi(v); convErr == nil && n > 0 {
				maxOpen = n
				if maxIdle > maxOpen {
					maxIdle = maxOpen
				}
			}
		}
		sqlDB.SetMaxOpenConns(maxOpen)
		sqlDB.SetMaxIdleConns(maxIdle)
		sqlDB.SetConnMaxLifetime(30 * time.Minute)
	}

	log.Println("Berhasil terhubung ke database PostgreSQL.")
}
