FROM golang:1.25-alpine AS build-stage

WORKDIR /app

COPY go.mod ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /auth-api ./cmd/api/main.go

FROM alpine:latest AS runtime-stage

WORKDIR /
COPY --from=build-stage /auth-api /auth-api

EXPOSE 8080

ENTRYPOINT ["/auth-api"]
