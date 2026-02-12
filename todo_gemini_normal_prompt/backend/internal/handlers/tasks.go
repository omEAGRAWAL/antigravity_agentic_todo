package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"todo_app/internal/db"
	"todo_app/internal/models"
)

func GetTasks(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)

	rows, err := db.DB.Query("SELECT id, user_id, title, priority, completed, created_at FROM tasks WHERE user_id = ? ORDER BY created_at DESC", userID)
	if err != nil {
		http.Error(w, "Error fetching tasks", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var tasks []models.Task
	for rows.Next() {
		var task models.Task
		if err := rows.Scan(&task.ID, &task.UserID, &task.Title, &task.Priority, &task.Completed, &task.CreatedAt); err != nil {
			http.Error(w, "Error scanning task", http.StatusInternalServerError)
			return
		}
		tasks = append(tasks, task)
	}

	json.NewEncoder(w).Encode(tasks)
}

func CreateTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)

	var task models.Task
	if err := json.NewDecoder(r.Body).Decode(&task); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Validate priority
	if task.Priority != "high" && task.Priority != "medium" && task.Priority != "low" {
		task.Priority = "medium"
	}

	res, err := db.DB.Exec("INSERT INTO tasks (user_id, title, priority) VALUES (?, ?, ?)", userID, task.Title, task.Priority)
	if err != nil {
		http.Error(w, "Error creating task", http.StatusInternalServerError)
		return
	}

	id, _ := res.LastInsertId()
	task.ID = int(id)
	task.UserID = userID

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(task)
}

func UpdateTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	idStr := r.PathValue("id") // Go 1.22+
	id, _ := strconv.Atoi(idStr)

	var task models.Task
	if err := json.NewDecoder(r.Body).Decode(&task); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	_, err := db.DB.Exec("UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?", task.Completed, id, userID)
	if err != nil {
		http.Error(w, "Error updating task", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}

func DeleteTask(w http.ResponseWriter, r *http.Request) {
	userID := r.Context().Value("user_id").(int)
	idStr := r.PathValue("id")
	id, _ := strconv.Atoi(idStr)

	_, err := db.DB.Exec("DELETE FROM tasks WHERE id = ? AND user_id = ?", id, userID)
	if err != nil {
		http.Error(w, "Error deleting task", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
}
