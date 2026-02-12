const API_URL = 'http://localhost:8080/api';

let token = localStorage.getItem('token');

export function setToken(newToken) {
  token = newToken;
  if (newToken) {
    localStorage.setItem('token', newToken);
  } else {
    localStorage.removeItem('token');
  }
}

export function getToken() {
  return token;
}

export function isAuthenticated() {
  return !!token;
}

async function request(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || 'Request failed');
  }

  return response.json();
}

export const api = {
  register: (username, email, password) =>
    request('/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: async (email, password) => {
    const data = await request('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    return data;
  },

  logout: () => {
    setToken(null);
  },

  getTasks: () => request('/tasks'),

  getMe: () => request('/me'),

  createTask: (title, description, priority) =>
    request('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, description, priority }),
    }),

  updateTask: (id, title, description, priority, completed) =>
    request(`/tasks?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, description, priority, completed }),
    }),

  deleteTask: (id) =>
    request(`/tasks?id=${id}`, {
      method: 'DELETE',
    }),

  toggleTask: (id) =>
    request(`/tasks/toggle?id=${id}`, {
      method: 'PUT',
    }),
};
