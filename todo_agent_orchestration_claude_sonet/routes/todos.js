const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const DB_PATH = path.join(__dirname, '..', 'db.json');
const VALID_PRIORITIES = ['high', 'medium', 'low'];

// ── Helpers ──────────────────────────────────────────────
function readDB() {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
}

function writeDB(data) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ── GET /api/todos ─── scoped to authenticated user ──────
router.get('/', (req, res) => {
    const db = readDB();
    const userTodos = db.todos.filter((t) => t.userId === req.user.id);
    res.json(userTodos);
});

// ── POST /api/todos ──────────────────────────────────────
router.post('/', (req, res) => {
    const { text, priority } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
        return res.status(400).json({ error: 'Task text is required and cannot be empty.' });
    }

    const todoPriority = (priority && VALID_PRIORITIES.includes(priority)) ? priority : 'medium';

    const db = readDB();
    const newTodo = {
        id: uuidv4(),
        userId: req.user.id,
        text: text.trim(),
        priority: todoPriority,
        completed: false,
        createdAt: new Date().toISOString(),
    };

    db.todos.push(newTodo);
    writeDB(db);
    res.status(201).json(newTodo);
});

// ── PUT /api/todos/:id ──────────────────────────────────
router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { text, completed, priority } = req.body;
    const db = readDB();

    const index = db.todos.findIndex((t) => t.id === id && t.userId === req.user.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    if (text !== undefined) {
        if (typeof text !== 'string' || text.trim().length === 0) {
            return res.status(400).json({ error: 'Task text cannot be empty.' });
        }
        db.todos[index].text = text.trim();
    }

    if (completed !== undefined) {
        db.todos[index].completed = Boolean(completed);
    }

    if (priority !== undefined) {
        if (!VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({ error: 'Priority must be high, medium, or low.' });
        }
        db.todos[index].priority = priority;
    }

    writeDB(db);
    res.json(db.todos[index]);
});

// ── DELETE /api/todos/:id ────────────────────────────────
router.delete('/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();

    const index = db.todos.findIndex((t) => t.id === id && t.userId === req.user.id);
    if (index === -1) {
        return res.status(404).json({ error: 'Todo not found.' });
    }

    db.todos.splice(index, 1);
    writeDB(db);
    res.json({ message: 'Deleted' });
});

module.exports = router;
