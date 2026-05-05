package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/prometheus/client_golang/prometheus/promhttp"
	amqp "github.com/rabbitmq/amqp091-go"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"vietnguyendang.com/order/internal/config"
	"vietnguyendang.com/order/internal/handler"
	"vietnguyendang.com/order/internal/middleware"
	"vietnguyendang.com/order/internal/model"
	"vietnguyendang.com/order/internal/repository"
	"vietnguyendang.com/order/internal/service"
	// Note: You might need to copy the middleware from Auth service or share it via pkg
)

func main() {
	cfg := config.LoadConfig()

	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		cfg.Database.Host, cfg.Database.User, cfg.Database.Password, cfg.Database.Name, cfg.Database.Port)
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Connect RabbitMQ
	conn, err := amqp.Dial(cfg.RabbitMQ.URL)
	if err != nil {
		log.Printf("Failed to connect to RabbitMQ: %v", err)
	} else {
		defer conn.Close()
		ch, err := conn.Channel()
		if err != nil {
			log.Printf("Failed to open a channel: %v", err)
		} else {
			defer ch.Close()
			_, err = ch.QueueDeclare("order-created", false, false, false, false, nil)
			if err != nil {
				log.Printf("Failed to declare a queue: %v", err)
			}
		}
	}

	db.AutoMigrate(&model.Order{}, &model.OrderItem{})

	orderRepo := repository.NewOrderRepository(db)
	orderSvc := service.NewOrderService(orderRepo, cfg, conn)
	orderHandler := handler.NewOrderHandler(orderSvc)

	r := gin.Default()

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "UP"})
	})

	// Metrics
	r.GET("/metrics", gin.WrapH(promhttp.Handler()))

	api := r.Group("/api/v1")
	{
		orders := api.Group("/orders")
		orders.Use(middleware.AuthMiddleware(cfg.JWT.Secret))
		{
			orders.POST("/", orderHandler.Create)
			orders.GET("/:id", orderHandler.Get)
		}
	}

	log.Printf("Order Service starting on port %s", cfg.Server.Port)
	if err := r.Run(":" + cfg.Server.Port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
