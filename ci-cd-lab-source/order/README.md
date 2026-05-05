# Order Service

The Order Service handles customer orders. It orchestrates flow between users and products.

## 🚀 Features
- **Order Creation**: Place orders for multiple products.
- **Order Tracking**: Retrieve order status and details.
- **Inter-service Communication**: Ready for calls to Authentication and Product services.

## 🛠 Tech Stack
- **Language**: Go 1.22+
- **Framework**: Gin
- **ORM**: GORM (MySQL)
- **Config**: Viper

## 🔌 API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check |
| `POST` | `/api/v1/orders` | Create a new order |
| `GET` | `/api/v1/orders/:id` | Get order details |

## ⚙️ How to Run
1. Configure `configs/config.yaml`.
2. Run `go run cmd/api/main.go`.
