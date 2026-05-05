package service

import (
	"encoding/json"
	"fmt"
	"net/http"

	amqp "github.com/rabbitmq/amqp091-go"
	"vietnguyendang.com/order/internal/config"
	"vietnguyendang.com/order/internal/model"
	"vietnguyendang.com/order/internal/repository"
)

type OrderService interface {
	CreateOrder(userID uint, req model.CreateOrderRequest) (*model.Order, error)
	GetOrder(id uint) (*model.Order, error)
}

type orderService struct {
	repo   repository.OrderRepository
	cfg    *config.Config
	rabbit *amqp.Connection
}

func NewOrderService(repo repository.OrderRepository, cfg *config.Config, rabbit *amqp.Connection) OrderService {
	return &orderService{repo: repo, cfg: cfg, rabbit: rabbit}
}

func (s *orderService) CreateOrder(userID uint, req model.CreateOrderRequest) (*model.Order, error) {
	var totalAmount float64
	var orderItems []model.OrderItem

	for _, item := range req.Items {
		// Call Product Service to get price
		url := fmt.Sprintf("%s/api/v1/products/%d", s.cfg.Services.ProductURL, item.ProductID)
		resp, err := http.Get(url)
		if err != nil {
			return nil, fmt.Errorf("failed to fetch product %d: %v", item.ProductID, err)
		}
		if resp.StatusCode != http.StatusOK {
			return nil, fmt.Errorf("failed to fetch product %d: status %d", item.ProductID, resp.StatusCode)
		}

		var product struct {
			ID    uint    `json:"id"`
			Price float64 `json:"price"`
			Stock int     `json:"stock"`
		}
		json.NewDecoder(resp.Body).Decode(&product)

		if product.Stock < item.Quantity {
			return nil, fmt.Errorf("insufficient stock for product %d: requested %d, available %d", item.ProductID, item.Quantity, product.Stock)
		}

		orderItems = append(orderItems, model.OrderItem{
			ProductID: item.ProductID,
			Quantity:  item.Quantity,
			Price:     product.Price,
		})
		totalAmount += product.Price * float64(item.Quantity)
	}

	order := &model.Order{
		UserID:      userID,
		Status:      "created",
		TotalAmount: totalAmount,
		Items:       orderItems,
	}

	if err := s.repo.Create(order); err != nil {
		return nil, err
	}

	// Simple Multi-Service Flow: Notify RabbitMQ
	if s.rabbit != nil {
		ch, err := s.rabbit.Channel()
		if err == nil {
			defer ch.Close()
			body, _ := json.Marshal(order)
			ch.Publish("order-exchange", "order-created", false, false, amqp.Publishing{
				ContentType: "application/json",
				Body:        body,
			})
		}
	}

	return order, nil
}

func (s *orderService) GetOrder(id uint) (*model.Order, error) {
	return s.repo.FindByID(id)
}
