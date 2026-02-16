/* ═══════════════════════════════════════════════════════════
   Todo App — Frontend Logic (with Authentication)
   Dev 2: Frontend Developer Agent
   ═══════════════════════════════════════════════════════════ */

const API = '/api/todos';

// ── Auth Check — redirect to login if no token ────────────
const token = localStorage.getItem('token');
if (!token) {
    window.location.href = '/auth.html';
}

// ── Auth Headers ──────────────────────────────────────────
function authHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
    };
}

// ── DOM Refs ──────────────────────────────────────────────
const form = document.getElementById('add-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const counter = document.getElementById('task-counter');
const emptyState = document.getElementById('empty-state');
const toast = document.getElementById('toast');
const filterBtns = document.querySelectorAll('.filter-btn');
const usernameEl = document.getElementById('display-username');
const logoutBtn = document.getElementById('btn-logout');

let todos = [];
let currentFilter = 'all';
let selectedPriority = 'medium';
const PRIORITY_ORDER = ['high', 'medium', 'low'];
const PRIORITY_LABELS = { high: 'H', medium: 'M', low: 'L' };

// ── Display Username ──────────────────────────────────────
const storedUsername = localStorage.getItem('username');
if (usernameEl && storedUsername) {
    usernameEl.textContent = storedUsername;
}

// ── Logout ────────────────────────────────────────────────
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = '/auth.html';
    });
}

// ── Priority Selector ─────────────────────────────────────
const priBtns = document.querySelectorAll('.pri-btn');
priBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        selectedPriority = btn.dataset.pri;
        priBtns.forEach(b => b.classList.toggle('active', b === btn));
    });
});

// ── Init ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', fetchTodos);

async function fetchTodos() {
    try {
        const res = await fetch(API, { headers: authHeaders() });

        if (res.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('username');
            window.location.href = '/auth.html';
            return;
        }

        todos = await res.json();
        render();
    } catch (err) {
        showToast('Failed to load tasks.');
    }
}

// ── Render ────────────────────────────────────────────────
function render() {
    const filtered = todos.filter(t => {
        if (currentFilter === 'active') return !t.completed;
        if (currentFilter === 'completed') return t.completed;
        return true;
    });

    list.innerHTML = '';

    filtered.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item${todo.completed ? ' completed' : ''}`;
        li.dataset.id = todo.id;
        const pri = todo.priority || 'medium';
        li.innerHTML = `
      <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} aria-label="Mark task ${todo.completed ? 'incomplete' : 'complete'}" />
      <span class="priority-badge" data-priority="${pri}" title="Priority: ${pri} — click to cycle">${PRIORITY_LABELS[pri]}</span>
      <span class="todo-text">${escapeHTML(todo.text)}</span>
      <div class="todo-actions">
        <button class="btn-icon btn-edit" aria-label="Edit task" title="Edit">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="btn-icon btn-delete" aria-label="Delete task" title="Delete">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </button>
      </div>
    `;
        list.appendChild(li);
    });

    // Counter
    const active = todos.filter(t => !t.completed).length;
    const total = todos.length;
    counter.textContent = `${active} active / ${total} total`;

    // Empty state
    emptyState.classList.toggle('hidden', filtered.length > 0);
}

// ── Add ───────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
        showToast('Please enter a task.');
        input.focus();
        return;
    }

    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ text, priority: selectedPriority }),
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/auth.html';
            return;
        }

        if (!res.ok) {
            const err = await res.json();
            showToast(err.error || 'Failed to add task.');
            return;
        }

        const newTodo = await res.json();
        todos.unshift(newTodo);
        input.value = '';
        // Reset priority selector to medium
        selectedPriority = 'medium';
        priBtns.forEach(b => b.classList.toggle('active', b.dataset.pri === 'medium'));
        render();
    } catch {
        showToast('Network error. Please try again.');
    }
});

// ── Delegated Events (Toggle, Edit, Delete) ───────────────
list.addEventListener('click', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item) return;
    const id = item.dataset.id;

    if (e.target.classList.contains('todo-checkbox')) {
        toggleTodo(id);
        return;
    }
    if (e.target.closest('.btn-delete')) {
        deleteTodo(id, item);
        return;
    }
    if (e.target.closest('.btn-edit')) {
        startEdit(id, item);
        return;
    }
    if (e.target.closest('.priority-badge')) {
        cyclePriority(id);
        return;
    }
});

list.addEventListener('dblclick', (e) => {
    const item = e.target.closest('.todo-item');
    if (!item || e.target.classList.contains('todo-checkbox')) return;
    startEdit(item.dataset.id, item);
});

// ── Toggle ────────────────────────────────────────────────
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const newState = !todo.completed;
    todo.completed = newState;
    render();

    try {
        const res = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify({ completed: newState }),
        });
        if (!res.ok) throw new Error();
    } catch {
        todo.completed = !newState;
        render();
        showToast('Failed to update task.');
    }
}

// ── Cycle Priority ────────────────────────────────────────
async function cyclePriority(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const current = todo.priority || 'medium';
    const idx = PRIORITY_ORDER.indexOf(current);
    const next = PRIORITY_ORDER[(idx + 1) % PRIORITY_ORDER.length];

    // Optimistic update
    todo.priority = next;
    render();

    try {
        const res = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify({ priority: next }),
        });
        if (!res.ok) throw new Error();
    } catch {
        todo.priority = current;
        render();
        showToast('Failed to update priority.');
    }
}

// ── Delete ────────────────────────────────────────────────
async function deleteTodo(id, item) {
    item.classList.add('removing');
    await new Promise(r => setTimeout(r, 300));

    try {
        const res = await fetch(`${API}/${id}`, {
            method: 'DELETE',
            headers: authHeaders(),
        });
        if (!res.ok) throw new Error();
        todos = todos.filter(t => t.id !== id);
        render();
    } catch {
        item.classList.remove('removing');
        showToast('Failed to delete task.');
    }
}

// ── Inline Edit ───────────────────────────────────────────
function startEdit(id, item) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const textSpan = item.querySelector('.todo-text');
    if (!textSpan || item.querySelector('.todo-edit-input')) return;

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = todo.text;
    editInput.maxLength = 200;
    editInput.setAttribute('aria-label', 'Edit task text');

    textSpan.replaceWith(editInput);
    editInput.focus();
    editInput.select();

    const commitEdit = async () => {
        const newText = editInput.value.trim();
        if (!newText || newText === todo.text) {
            const span = document.createElement('span');
            span.className = 'todo-text';
            span.textContent = todo.text;
            editInput.replaceWith(span);
            return;
        }

        try {
            const res = await fetch(`${API}/${id}`, {
                method: 'PUT',
                headers: authHeaders(),
                body: JSON.stringify({ text: newText }),
            });
            if (!res.ok) throw new Error();
            todo.text = newText;
            render();
        } catch {
            showToast('Failed to update task.');
            render();
        }
    };

    editInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); commitEdit(); }
        if (e.key === 'Escape') {
            const span = document.createElement('span');
            span.className = 'todo-text';
            span.textContent = todo.text;
            editInput.replaceWith(span);
        }
    });

    editInput.addEventListener('blur', commitEdit);
}

// ── Filters ───────────────────────────────────────────────
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        filterBtns.forEach(b => {
            b.classList.toggle('active', b === btn);
            b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        render();
    });
});

// ── Toast ─────────────────────────────────────────────────
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ── Utility ───────────────────────────────────────────────
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
