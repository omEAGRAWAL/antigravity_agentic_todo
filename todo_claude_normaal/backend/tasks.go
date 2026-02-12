package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

func CreateTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)

	var req CreateTaskRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	// Validate priority
	priority := strings.ToLower(req.Priority)
	if priority != "high" && priority != "medium" && priority != "low" {
		priority = "medium"
	}

	result, err := db.Exec(
		"INSERT INTO tasks (user_id, title, description, priority) VALUES (?, ?, ?, ?)",
		userID, req.Title, req.Description, priority,
	)
	if err != nil {
		http.Error(w, "Error creating task", http.StatusInternalServerError)
		return
	}

	taskID, _ := result.LastInsertId()

	// Fetch the created task
	var task Task
	err = db.QueryRow(
		"SELECT id, user_id, title, description, priority, completed, created_at FROM tasks WHERE id = ?",
		taskID,
	).Scan(&task.ID, &task.UserID, &task.Title, &task.Description, &task.Priority, &task.Completed, &task.CreatedAt)

	if err != nil {
		http.Error(w, "Error fetching task", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(task)
}

func GetTasks(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)

	rows, err := db.Query(
		"SELECT id, user_id, title, description, priority, completed, created_at FROM tasks WHERE user_id = ? ORDER BY created_at DESC",
		userID,
	)
	if err != nil {
		http.Error(w, "Error fetching tasks", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	tasks := []Task{}
	for rows.Next() {
		var task Task
		err := rows.Scan(&task.ID, &task.UserID, &task.Title, &task.Description, &task.Priority, &task.Completed, &task.CreatedAt)
		if err != nil {
			continue
		}
		tasks = append(tasks, task)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(tasks)
}

func UpdateTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	taskID := r.URL.Query().Get("id")

	var req UpdateTaskRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request", http.StatusBadRequest)
		return
	}

	// Validate priority
	priority := strings.ToLower(req.Priority)
	if priority != "high" && priority != "medium" && priority != "low" {
		priority = "medium"
	}

	_, err := db.Exec(
		"UPDATE tasks SET title = ?, description = ?, priority = ?, completed = ? WHERE id = ? AND user_id = ?",
		req.Title, req.Description, priority, req.Completed, taskID, userID,
	)
	if err != nil {
		http.Error(w, "Error updating task", http.StatusInternalServerError)
		return
	}

	// Fetch updated task
	var task Task
	err = db.QueryRow(
		"SELECT id, user_id, title, description, priority, completed, created_at FROM tasks WHERE id = ? AND user_id = ?",
		taskID, userID,
	).Scan(&task.ID, &task.UserID, &task.Title, &task.Description, &task.Priority, &task.Completed, &task.CreatedAt)

	if err != nil {
		http.Error(w, "Task not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(task)
}

func DeleteTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	taskID := r.URL.Query().Get("id")

	result, err := db.Exec("DELETE FROM tasks WHERE id = ? AND user_id = ?", taskID, userID)
	if err != nil {
		http.Error(w, "Error deleting task", http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		http.Error(w, "Task not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"message": "Task deleted successfully"})
}

func ToggleTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	taskIDStr := r.URL.Query().Get("id")
	taskID, err := strconv.Atoi(taskIDStr)
	if err != nil {
		http.Error(w, "Invalid task ID", http.StatusBadRequest)
		return
	}

	// Get current completed status
	var completed bool
	err = db.QueryRow("SELECT completed FROM tasks WHERE id = ? AND user_id = ?", taskID, userID).Scan(&completed)
	if err != nil {
		http.Error(w, "Task not found", http.StatusNotFound)
		return
	}

	// Toggle completed status
	_, err = db.Exec("UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?", !completed, taskID, userID)
	if err != nil {
		http.Error(w, "Error updating task", http.StatusInternalServerError)
		return
	}

	// Fetch updated task
	var task Task
	err = db.QueryRow(
		"SELECT id, user_id, title, description, priority, completed, created_at FROM tasks WHERE id = ? AND user_id = ?",
		taskID, userID,
	).Scan(&task.ID, &task.UserID, &task.Title, &task.Description, &task.Priority, &task.Completed, &task.CreatedAt)

	if err != nil {
		http.Error(w, "Error fetching task", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(task)
}
