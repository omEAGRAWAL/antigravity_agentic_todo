<script>
    import { push } from "svelte-spa-router";

    let username = "";
    let password = "";
    let error = "";

    async function login() {
        try {
            const res = await fetch("http://localhost:8080/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (res.ok) {
                const data = await res.json();
                localStorage.setItem("token", data.token);
                push("/dashboard");
            } else {
                error = "Invalid credentials";
            }
        } catch (e) {
            error = "Server unreachable";
        }
    }
</script>

<div class="card">
    <h2>Login</h2>
    {#if error}
        <p class="error">{error}</p>
    {/if}
    <input type="text" placeholder="Username" bind:value={username} />
    <input type="password" placeholder="Password" bind:value={password} />
    <button on:click={login}>Login</button>
    <p>Don't have an account? <a href="#/register">Register</a></p>
</div>

<style>
    .card {
        background: white;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        text-align: center;
    }
    input {
        display: block;
        width: 100%;
        margin: 10px 0;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        box-sizing: border-box;
    }
    button {
        background: #3b82f6;
        color: white;
        padding: 10px 20px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        width: 100%;
    }
    button:hover {
        background: #2563eb;
    }
    .error {
        color: red;
    }
</style>
