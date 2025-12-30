# Build stage
FROM golang:1.21-alpine AS builder

WORKDIR /app

# Install build dependencies (needed for CGO and SQLite)
RUN apk add --no-cache gcc musl-dev sqlite-dev

COPY go.mod go.sum ./
RUN go mod download

COPY . .

# Build with CGO enabled for SQLite
RUN CGO_ENABLED=1 GOOS=linux go build -o main .

# Runtime stage
FROM alpine:latest

RUN apk --no-cache add ca-certificates sqlite-libs

WORKDIR /app

COPY --from=builder /app/main .

# Create storage directory
RUN mkdir -p /app/storage

EXPOSE 8080

CMD ["./main"]
