package main

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
)

type Todo struct {
	ID       int    `json:"id"`
	Text     string `json:"text"`
	Priority string `json:"priority"`
	Done     bool   `json:"done"`
	UserID   int    `json:"-"`
}

func getTodosHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)

	rows, err := db.Query("SELECT id, text, priority, done FROM todos WHERE user_id = ? ORDER BY id DESC", userID)
	if err != nil {
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var todos []Todo
	for rows.Next() {
		var t Todo
		if err := rows.Scan(&t.ID, &t.Text, &t.Priority, &t.Done); err != nil {
			continue
		}
		todos = append(todos, t)
	}

	jsonResponse(w, http.StatusOK, todos)
}

func createTodoHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	var t Todo
	if err := json.NewDecoder(r.Body).Decode(&t); err != nil {
		http.Error(w, "Invalid request payload", http.StatusBadRequest)
		return
	}

	if t.Priority == "" {
		t.Priority = "Medium"
	}

	res, err := db.Exec("INSERT INTO todos (text, priority, user_id, done) VALUES (?, ?, ?, 0)", t.Text, t.Priority, userID)
	if err != nil {
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}

	id, _ := res.LastInsertId()
	t.ID = int(id)
	t.Done = false

	jsonResponse(w, http.StatusCreated, t)
}

func updateTodoHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	idStr := chi.URLParam(r, "id")
	id, _ := strconv.Atoi(idStr)

	var t Todo
	if err := json.NewDecoder(r.Body).Decode(&t); err != nil {
		http.Error(w, "Invalid request payload", http.StatusBadRequest)
		return
	}

	_, err := db.Exec("UPDATE todos SET text = ?, priority = ?, done = ? WHERE id = ? AND user_id = ?", t.Text, t.Priority, t.Done, id, userID)
	if err != nil {
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}

	jsonResponse(w, http.StatusOK, map[string]string{"message": "Todo updated"})
}

func deleteTodoHandler(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	idStr := chi.URLParam(r, "id")
	id, _ := strconv.Atoi(idStr)

	result, err := db.Exec("DELETE FROM todos WHERE id = ? AND user_id = ?", id, userID)
	if err != nil {
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Todo not found or not authorized", http.StatusNotFound)
		return
	}

	jsonResponse(w, http.StatusOK, map[string]string{"message": "Todo deleted"})
}
