# Gunakan image Go terbaru
FROM golang:1.25.2-alpine

# Set environment agar build Go lebih stabil
ENV CGO_ENABLED=0 GOOS=linux

WORKDIR /app

# Copy go.mod dan go.sum untuk cache dependency
COPY go.mod go.sum ./
RUN go mod download

# Copy seluruh kode
COPY . .

# Build binary
RUN go build -o user-service main.go

# Expose port
EXPOSE 8001

# Jalankan binary
CMD ["./user-service"]
