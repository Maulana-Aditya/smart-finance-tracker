package main

import (
	"log"
	"os"

	"user-service/routes"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
	_ "github.com/lib/pq"
)

func connectDB() *sqlx.DB {
	db, err := sqlx.Connect("postgres",
		"host=db user=admin password=secret dbname=smartfinance sslmode=disable")
	if err != nil {
		log.Fatalf("❌ Failed to connect database: %v", err)
	}
	log.Println("✅ Connected to PostgreSQL")
	return db
}

func main() {
	db := connectDB()

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))
	routes.SetupRoutes(r, db)

	port := os.Getenv("USER_SERVICE_PORT")
	if port == "" {
		port = "8001"
	}

	log.Printf("🚀 User Service running on port %s\n", port)
	r.Run(":" + port)
}
