package service

import (
	"encoding/json"
	"fmt"
	"log"
	"net/smtp"

	amqp "github.com/rabbitmq/amqp091-go"
	"vietnguyendang.com/mail/internal/config"
)

type MailService struct {
	cfg    *config.Config
	rabbit *amqp.Connection
}

type OrderEvent struct {
	ID          uint    `json:"id"`
	UserID      uint    `json:"user_id"`
	TotalAmount float64 `json:"total_amount"`
	Status      string  `json:"status"`
}

func NewMailService(cfg *config.Config, rabbit *amqp.Connection) *MailService {
	return &MailService{cfg: cfg, rabbit: rabbit}
}

func (s *MailService) StartConsuming() {
	if s.rabbit == nil {
		log.Println("RabbitMQ connection is nil, cannot consume")
		return
	}

	ch, err := s.rabbit.Channel()
	if err != nil {
		log.Fatalf("Failed to open a channel: %v", err)
	}
	defer ch.Close()

	q, err := ch.QueueDeclare(
		"order-created", // name
		false,           // durable
		false,           // delete when unused
		false,           // exclusive
		false,           // no-wait
		nil,             // arguments
	)
	if err != nil {
		log.Fatalf("Failed to declare a queue: %v", err)
	}

	msgs, err := ch.Consume(
		q.Name, // queue
		"",     // consumer
		true,   // auto-ack
		false,  // exclusive
		false,  // no-local
		false,  // no-wait
		nil,    // args
	)
	if err != nil {
		log.Fatalf("Failed to register a consumer: %v", err)
	}

	var forever chan struct{}

	go func() {
		for d := range msgs {
			var event OrderEvent
			if err := json.Unmarshal(d.Body, &event); err != nil {
				log.Printf("Error unmarshalling message: %v", err)
				continue
			}
			log.Printf("Received order created event: %+v", event)
			s.sendEmail(event)
		}
	}()

	log.Printf(" [*] Waiting for messages. To exit press CTRL+C")
	<-forever
}

func (s *MailService) sendEmail(event OrderEvent) {
	subject := fmt.Sprintf("Order #%d Confirmation", event.ID)
	body := fmt.Sprintf("Hello User %d,\n\nYour order #%d has been successfully created.\nTotal Amount: $%.2f\nStatus: %s\n\nThank you for shopping with us!",
		event.UserID, event.ID, event.TotalAmount, event.Status)

	message := []byte(fmt.Sprintf("To: user%d@example.com\r\n"+
		"Subject: %s\r\n"+
		"\r\n"+
		"%s\r\n", event.UserID, subject, body))

	auth := smtp.PlainAuth("", s.cfg.SMTP.User, s.cfg.SMTP.Password, s.cfg.SMTP.Host)
	
	// If no user/password, use nil auth (common for dev SMTP like Mailpit)
	if s.cfg.SMTP.User == "" {
		auth = nil
	}

	addr := fmt.Sprintf("%s:%s", s.cfg.SMTP.Host, s.cfg.SMTP.Port)
	err := smtp.SendMail(addr, auth, s.cfg.SMTP.From, []string{fmt.Sprintf("user%d@example.com", event.UserID)}, message)
	if err != nil {
		log.Printf("Failed to send email: %v", err)
		return
	}

	log.Printf("Email sent successfully for Order #%d", event.ID)
}
