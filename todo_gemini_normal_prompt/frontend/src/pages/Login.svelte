<script>
    import { push } from "svelte-spa-router";
    import { token, user } from "../stores.js";

    let username = "";
    let password = "";
    let error = "";

    async function handleLogin() {
        error = "";
        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text || "Login failed");
            }

            const data = await response.json();
            token.set(data.token);
            // Ideally fetch user info here using the token
            push("/");
        } catch (e) {
            error = e.message;
        }
    }
</script>

<div class="container">
    <h2>Login</h2>
    {#if error}
        <p class="error">{error}</p>
    {/if}
    <form on:submit|preventDefault={handleLogin}>
        <div class="form-group">
            <label for="username">Username</label>
            <input type="text" id="username" bind:value={username} required />
        </div>
        <div class="form-group">
            <label for="password">Password</label>
            <input
                type="password"
                id="password"
                bind:value={password}
                required
            />
        </div>
        <button type="submit">Login</button>
    </form>
    <p>Don't have an account? <a href="#/register">Register</a></p>
</div>

<style>
    .container {
        max-width: 400px;
        margin: 0 auto;
        padding: 20px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    h2 {
        text-align: center;
        color: #1f2937;
    }
    .form-group {
        margin-bottom: 15px;
    }
    label {
        display: block;
        margin-bottom: 5px;
        color: #4b5563;
    }
    input {
        width: 100%;
        padding: 8px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
        box-sizing: border-box;
    }
    button {
        width: 100%;
        padding: 10px;
        background-color: #3b82f6;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    button:hover {
        background-color: #2563eb;
    }
    .error {
        color: #ef4444;
        text-align: center;
    }
    p {
        text-align: center;
        margin-top: 15px;
    }
</style>
