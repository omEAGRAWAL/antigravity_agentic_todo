# PROJECT_STATUS.md — Manager's Orchestration Log
**Maintained by:** 🎯 Manager Agent  
**Task:** Add Authentication to Todo App  
**Started:** 2026-02-12T11:23:00+05:30

---

## 🎯 MANAGER → Assigns ANALYST

**Assignment:**  
> @analyst — The user wants authentication added to the existing todo app. Analyze this requirement and produce a detailed JSON tech spec. The existing app has: Express server, CRUD REST API at `/api/todos`, JSON file DB, vanilla HTML/CSS/JS frontend.

**Status:** ✅ Analyst delivered

---

## 📋 ANALYST → Reports to MANAGER

**Report:**  
> @manager — I've completed the auth tech spec at `auth_spec.json`. It includes:
> - 5 user stories (Register, Login, Private Todos, Logout, Username Display)
> - API contract: `POST /api/auth/register`, `POST /api/auth/login`
> - JWT middleware on all `/api/todos` routes
> - Data model: `users` array in db.json, `userId` field on todos
> - Tech: `bcryptjs` for hashing, `jsonwebtoken` for JWT

**Manager Review:** ✅ Approved — spec is comprehensive.

---

## 🎯 MANAGER → Assigns DEVELOPER POOL

**Assignment to Dev 1 (Backend):**  
> @dev1 — Implement the auth backend per `auth_spec.json`:
> 1. Install `bcryptjs` and `jsonwebtoken`
> 2. Create `routes/auth.js` with register/login endpoints
> 3. Create `middleware/auth.js` JWT verification middleware
> 4. Update `routes/todos.js` to scope todos by `userId`
> 5. Update `db.json` schema to include `users` array
> 6. Update `server.js` to mount auth routes

**Assignment to Dev 2 (Frontend):**  
> @dev2 — Implement the auth UI per `auth_spec.json`:
> 1. Create `public/auth.html` with login/register forms
> 2. Create `public/auth.css` matching existing dark-mode design
> 3. Create `public/auth.js` with form handling, token storage
> 4. Update `public/app.js` to send JWT in API headers + logout button
> 5. Update `public/index.html` to show username + logout

**Coordination Rule:** Dev 2's frontend must use the exact API contract Dev 1 builds. Token format: `Bearer <jwt>` in Authorization header.

**Status:** ✅ Both Devs delivered

---

## 👨‍💻 DEV 1 (Backend) → Reports to MANAGER

**Report:**  
> @manager — Backend auth complete. Files delivered:
> - `routes/auth.js` — register (bcrypt hash) + login (JWT 7-day token)
> - `middleware/auth.js` — Bearer token verification, attaches `req.user`
> - Updated `routes/todos.js` — all queries scoped by `req.user.id`
> - Updated `server.js` — mounts auth routes (public), protects todo routes
> - Updated `db.json` — added `users: []` array
> - Installed `bcryptjs` + `jsonwebtoken`
>
> API contract matches Analyst spec exactly.

---

## 👨‍💻 DEV 2 (Frontend) → Reports to MANAGER

**Report:**  
> @manager — Frontend auth complete. Files delivered:
> - `public/auth.html` — login/register tabs UI
> - `public/auth.css` — matching dark-mode design
> - `public/auth.js` — form handling, token storage, auto-redirect
> - Updated `public/index.html` — user bar with greeting + logout
> - Updated `public/app.js` — Bearer token in all API headers, 401 handling, logout
>
> Coordination with Dev 1: Using exact same token format (Bearer JWT in Authorization header) and API paths (/api/auth/register, /api/auth/login).

**Manager Review:** ✅ Both devs' outputs are compatible. Token format aligned. Ready for QA.

---

## 🎯 MANAGER → Assigns QA ENGINEER

**Assignment:**
> @qa — Test the authentication feature against `auth_spec.json`:
> 1. Register a new user → should get token
> 2. Register with duplicate username → should get 400
> 3. Login with valid creds → should get token
> 4. Login with wrong password → should get 401
> 5. Access /api/todos without token → should get 401
> 6. Access /api/todos with valid token → should get user's todos
> 7. Verify user isolation — User A cannot see User B's todos

**Status:** ✅ QA delivered

---

## 🧪 QA ENGINEER → Reports to MANAGER

**Report:**  
> @manager — All 7 auth tests **PASSED**:
>
> | # | Test | HTTP | Result |
> |---|------|------|--------|
> | 1 | Register alice | 201 | ✅ PASS |
> | 2 | Duplicate username | 400 | ✅ PASS |
> | 3 | Login alice | 200 | ✅ PASS |
> | 4 | Wrong password | 401 | ✅ PASS |
> | 5 | No token access | 401 | ✅ PASS |
> | 6 | Valid token access | 200 | ✅ PASS |
> | 7 | User isolation | 200 | ✅ PASS (Bob sees 0 of Alice's todos) |
>
> **[STATUS: PASSED]** — No feedback loop needed.

---

## 🎯 MANAGER → Delivers to USER

> All agents have reported. QA passed 7/7. Authentication feature is complete.  
> The app is live at http://localhost:3000. Visit `/auth.html` to register/login.

**Final Status:** ✅ DELIVERED

---
