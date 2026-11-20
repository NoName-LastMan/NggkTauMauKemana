package middleware

import (
	"sync"
	"time"

	"backend/utils"

	"github.com/gofiber/fiber/v2"
)

type rateBucket struct {
	count   int
	resetAt time.Time
}

// RateLimit membatasi jumlah permintaan per IP dalam jendela waktu tetap.
// shortcut: in-memory per-process limiter, switch to Redis store when running >1 backend instance.
func RateLimit(maxRequests int, window time.Duration) fiber.Handler {
	var (
		mu      sync.Mutex
		buckets = make(map[string]rateBucket)
	)

	return func(c *fiber.Ctx) error {
		now := time.Now()
		ip := c.IP()

		mu.Lock()
		if len(buckets) > 1000 {
			for k, v := range buckets {
				if now.After(v.resetAt) {
					delete(buckets, k)
				}
			}
		}

		b := buckets[ip]
		if now.After(b.resetAt) {
			b = rateBucket{count: 1, resetAt: now.Add(window)}
		} else {
			b.count++
		}
		buckets[ip] = b
		exceeded := b.count > maxRequests
		mu.Unlock()

		if exceeded {
			return utils.SendError(
				c,
				fiber.StatusTooManyRequests,
				"RATE_LIMITED",
				"Terlalu banyak permintaan dalam waktu singkat. Coba lagi sebentar lagi.",
			)
		}

		return c.Next()
	}
}

