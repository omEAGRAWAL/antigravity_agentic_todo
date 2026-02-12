package main

import (
	"log"
	"net/http"
	"todo_app/internal/db"
	"todo_app/internal/handlers"
	"todo_app/internal/middleware"
)

func main() {
	// Initialize database
	if err := db.InitDB("todo.db"); err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	defer db.CloseDB()

	// Set up router
	mux := http.NewServeMux()

	// Public routes
	mux.HandleFunc("POST /api/register", handlers.Register)
	mux.HandleFunc("POST /api/login", handlers.Login)

	// Protected routes
	mux.HandleFunc("GET /api/tasks", func(w http.ResponseWriter, r *http.Request) {
		middleware.AuthMiddleware(http.HandlerFunc(handlers.GetTasks)).ServeHTTP(w, r)
	})
	mux.HandleFunc("POST /api/tasks", func(w http.ResponseWriter, r *http.Request) {
		middleware.AuthMiddleware(http.HandlerFunc(handlers.CreateTask)).ServeHTTP(w, r)
	})
	mux.HandleFunc("PUT /api/tasks/{id}", func(w http.ResponseWriter, r *http.Request) {
		middleware.AuthMiddleware(http.HandlerFunc(handlers.UpdateTask)).ServeHTTP(w, r)
	})
	mux.HandleFunc("DELETE /api/tasks/{id}", func(w http.ResponseWriter, r *http.Request) {
		middleware.AuthMiddleware(http.HandlerFunc(handlers.DeleteTask)).ServeHTTP(w, r)
	})

	log.Println("Server starting on :8080")
	if err := http.ListenAndServe(":8080", mux); err != nil {
		log.Fatal(err)
	}
}
