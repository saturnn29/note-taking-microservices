# Product Service

The Product Service manages the product catalog, including names, descriptions, prices, and stock levels.

## 🚀 Features
- **Product Management**: Create and retrieve products.
- **Inventory Check**: Base for stock management logic.
- **Auto Migration**: Automatic table creation with GORM.

## 🛠 Tech Stack
- **Language**: Go 1.22+
- **Framework**: Gin
- **ORM**: GORM (MySQL)
- **Config**: Viper

## 🔌 API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Health check |
| `POST` | `/api/v1/products` | Create a new product |
| `GET` | `/api/v1/products` | List all products |
| `GET` | `/api/v1/products/:id` | Get product details |

## ⚙️ How to Run
1. Configure `configs/config.yaml`.
2. Run `go run cmd/api/main.go`.
