package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	amqp "github.com/rabbitmq/amqp091-go"
	"vietnguyendang.com/mail/internal/config"
	"vietnguyendang.com/mail/internal/service"
)

func main() {
	cfg := config.LoadConfig()

	// Connect RabbitMQ
	conn, err := amqp.Dial(cfg.RabbitMQ.URL)
	if err != nil {
		log.Printf("Failed to connect to RabbitMQ: %v", err)
	} else {
		defer conn.Close()
	}

	mailSvc := service.NewMailService(cfg, conn)
	
	// Start consuming in a background goroutine
	go mailSvc.StartConsuming()

	// HTTP Server for health checks
	r := gin.Default()
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "UP"})
	})

	// Metrics
	log.Println("Registering /metrics endpoint...")
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	log.Printf("Mail Service starting on port %s", cfg.Server.Port)
	if err := r.Run(":" + cfg.Server.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
