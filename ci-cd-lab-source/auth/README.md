# Auth Service

User Authentication Service written in Go, using a standard Layered Architecture.

## 🚀 Features
- **Register**: Password hashing using Bcrypt.
- **Login**: Authentication and JWT (JSON Web Token) issuance.
- **Authorization**: Protect APIs using JWT.
- **Dynamic Configuration**: Powered by Viper with support for both YAML files and Environment Variables.
- **Database**: GORM (MySQL) integration with Auto Migration.

## 🛠 Tech Stack
- **Language**: Go 1.22+
- **Framework**: [Gin Gonic](https://github.com/gin-gonic/gin)
- **ORM**: [GORM](https://gorm.io/)
- **Config**: [Viper](https://github.com/spf13/viper)
- **Token**: [Golang-JWT](https://github.com/golang-jwt/jwt)
- **Database**: MySQL 8.0

## 📁 Project Structure
```text
.
├── cmd/api/            # Application entry point (main.go)
├── configs/            # Configuration files (config.yaml)
├── internal/           # Private application code
│   ├── config/         # Configuration loading logic (Viper)
│   ├── handler/        # HTTP Handlers (Controller layer)
│   ├── service/        # Business Logic layer
│   ├── repository/     # Data Access layer (GORM)
│   ├── model/          # Database Models & DTOs
│   └── middleware/     # JWT Authentication Middleware
├── deployments/        # Docker and CI/CD (Jenkins) configurations
└── README.md
```

## ⚙️ Installation & Running

### 1. Prerequisites
- Go installed
- MySQL running (Local or Docker)

### 2. Configuration
Edit `configs/config.yaml` or set environment variables:
```yaml
server:
  port: "8080"
database:
  host: "localhost"
  port: "3306"
  user: "root"
  password: "your_password"
  name: "auth_db"
jwt:
  secret: "your_secret_key"
  expiry: 24
```

### 3. Run the application
```bash
go mod tidy
go run cmd/api/main.go
```

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Check service health status | No |
| `POST` | `/api/v1/auth/register` | Register a new account | No |
| `POST` | `/api/v1/auth/login` | Login and receive Token | No |
| `GET` | `/api/v1/user/profile` | View personal profile | **Yes** |

### Register Example (JSON Body):
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secretpassword"
}
```

### Authorization Header Example:
```text
Authorization: Bearer <your_jwt_token>
```

## 🐳 Docker
Build the image:
```bash
docker build -t auth-service -f deployments/Dockerfile .
```
