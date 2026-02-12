package main

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
	_ "modernc.org/sqlite"
)

var db *sql.DB

func main() {
	var err error
	// Initialize SQLite database
	db, err = sql.Open("sqlite", "./todo.db")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	createTables()

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	// CORS configuration
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000"}, // Svelte default ports
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type", "X-CSRF-Token"},
		ExposedHeaders:   []string{"Link"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	r.Post("/register", registerHandler)
	r.Post("/login", loginHandler)

	r.Group(func(r chi.Router) {
		r.Use(authMiddleware)
		r.Get("/todos", getTodosHandler)
		r.Post("/todos", createTodoHandler)
		r.Put("/todos/{id}", updateTodoHandler)
		r.Delete("/todos/{id}", deleteTodoHandler)
	})

	log.Println("Server starting on :8080")
	http.ListenAndServe(":8080", r)
}

func createTables() {
	userTable := `CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		username TEXT NOT NULL UNIQUE,
		password TEXT NOT NULL
	);`

	todoTable := `CREATE TABLE IF NOT EXISTS todos (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		text TEXT NOT NULL,
		priority TEXT CHECK(priority IN ('High', 'Medium', 'Low')) DEFAULT 'Medium',
		done BOOLEAN DEFAULT 0,
		user_id INTEGER,
		FOREIGN KEY(user_id) REFERENCES users(id)
	);`

	if _, err := db.Exec(userTable); err != nil {
		log.Fatal("Error creating users table:", err)
	}
	if _, err := db.Exec(todoTable); err != nil {
		log.Fatal("Error creating todos table:", err)
	}
}

func jsonResponse(w http.ResponseWriter, status int, payload interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(payload)
}
