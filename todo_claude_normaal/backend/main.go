package main

import (
	"log"
	"net/http"

	"github.com/rs/cors"
)

func main() {
	// Initialize database
	if err := InitDB(); err != nil {
		log.Fatal("Failed to initialize database:", err)
	}

	// Create HTTP router
	mux := http.NewServeMux()

	// Auth routes
	mux.HandleFunc("/api/register", Register)
	mux.HandleFunc("/api/login", Login)
	mux.HandleFunc("/api/me", AuthMiddleware(GetMe))

	// Protected task routes
	mux.HandleFunc("/api/tasks", AuthMiddleware(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			GetTasks(w, r)
		case http.MethodPost:
			CreateTask(w, r)
		case http.MethodPut:
			UpdateTask(w, r)
		case http.MethodDelete:
			DeleteTask(w, r)
		default:
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	}))

	mux.HandleFunc("/api/tasks/toggle", AuthMiddleware(ToggleTask))

	// Setup CORS
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Content-Type", "Authorization"},
		AllowCredentials: true,
	})

	handler := c.Handler(mux)

	log.Println("Server starting on :8080")
	if err := http.ListenAndServe(":8080", handler); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}
