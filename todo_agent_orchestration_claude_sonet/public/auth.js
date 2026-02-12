/* ═══════════════════════════════════════════════════════════
   Auth Page Logic — Dev 2
   Handles login/register forms, token storage, redirect
   ═══════════════════════════════════════════════════════════ */

const AUTH_API = '/api/auth';

// ── If already logged in, redirect to app ─────────────────
if (localStorage.getItem('token')) {
    window.location.href = '/';
}

// ── DOM Refs ──────────────────────────────────────────────
const tabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const toast = document.getElementById('auth-toast');

// ── Tab Switching ─────────────────────────────────────────
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        tabs.forEach(t => {
            t.classList.toggle('active', t === tab);
            t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        loginForm.classList.toggle('hidden', target !== 'login');
        registerForm.classList.toggle('hidden', target !== 'register');
        hideToast();
    });
});

// ── Login ─────────────────────────────────────────────────
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const btn = document.getElementById('btn-login');
    const loader = document.getElementById('login-loader');

    if (!username || !password) {
        showToast('Please fill in all fields.', 'error');
        return;
    }

    setLoading(btn, loader, true);

    try {
        const res = await fetch(`${AUTH_API}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(data.error || 'Login failed.', 'error');
            return;
        }

        // Store token and redirect
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.user.username);
        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => window.location.href = '/', 600);
    } catch {
        showToast('Network error. Please try again.', 'error');
    } finally {
        setLoading(btn, loader, false);
    }
});

// ── Register ──────────────────────────────────────────────
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;
    const btn = document.getElementById('btn-register');
    const loader = document.getElementById('register-loader');

    if (!username || !password || !confirm) {
        showToast('Please fill in all fields.', 'error');
        return;
    }

    if (password !== confirm) {
        showToast('Passwords do not match.', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Password must be at least 6 characters.', 'error');
        return;
    }

    setLoading(btn, loader, true);

    try {
        const res = await fetch(`${AUTH_API}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await res.json();

        if (!res.ok) {
            showToast(data.error || 'Registration failed.', 'error');
            return;
        }

        // Auto-login after register
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.user.username);
        showToast('Account created! Redirecting...', 'success');
        setTimeout(() => window.location.href = '/', 600);
    } catch {
        showToast('Network error. Please try again.', 'error');
    } finally {
        setLoading(btn, loader, false);
    }
});

// ── Helpers ───────────────────────────────────────────────
function showToast(msg, type = 'error') {
    toast.textContent = msg;
    toast.className = `toast ${type}`;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => hideToast(), 4000);
}

function hideToast() {
    toast.className = 'toast hidden';
}

function setLoading(btn, loader, isLoading) {
    btn.disabled = isLoading;
    loader.classList.toggle('hidden', !isLoading);
    btn.querySelector('.btn-text').textContent = isLoading
        ? ''
        : btn.id === 'btn-login' ? 'Sign In' : 'Create Account';
}
