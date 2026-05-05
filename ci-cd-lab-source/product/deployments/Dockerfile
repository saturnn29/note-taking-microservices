# Build stage
FROM golang:1.25-alpine AS build-stage

WORKDIR /app

COPY go.mod ./
# COPY go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 GOOS=linux go build -o /product-api ./cmd/api/main.go

# Runtime stage
FROM alpine:latest AS runtime-stage

WORKDIR /

COPY --from=build-stage /product-api /product-api

EXPOSE 8080

ENTRYPOINT ["/product-api"]
