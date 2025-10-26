package routes

import (
	"user-service/handlers"
	"user-service/utils"

	"github.com/gin-gonic/gin"
	"github.com/jmoiron/sqlx"
)

func SetupRoutes(r *gin.Engine, db *sqlx.DB) {
	h := handlers.UserHandler{DB: db}

	api := r.Group("/api/user")
	{
		api.POST("/register", h.Register)
		api.POST("/login", h.Login)

		// route yang butuh login
		api.GET("/profile", utils.JWTMiddleware(), h.Profile)
		api.POST("/verify-token", h.VerifyToken)
	}
}
