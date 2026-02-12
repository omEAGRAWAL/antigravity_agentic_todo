package models

import "time"

type User struct {
	ID           int    `json:"id"`
	Username     string `json:"username"`
	Password     string `json:"password,omitempty"`
	PasswordHash string `json:"-"`
}

type Task struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	Title     string    `json:"title"`
	Priority  string    `json:"priority"` // 'high', 'medium', 'low'
	Completed bool      `json:"completed"`
	CreatedAt time.Time `json:"created_at"`
}
