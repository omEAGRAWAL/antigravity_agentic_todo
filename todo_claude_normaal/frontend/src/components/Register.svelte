<script>
    import { api } from "../lib/api";

    let username = "";
    let email = "";
    let password = "";
    let confirmPassword = "";
    let error = "";
    let success = "";
    let loading = false;

    export let switchToLogin;

    async function handleSubmit() {
        error = "";
        success = "";

        if (password !== confirmPassword) {
            error = "Passwords do not match";
            return;
        }

        if (password.length < 6) {
            error = "Password must be at least 6 characters";
            return;
        }

        loading = true;

        try {
            await api.register(username, email, password);
            success = "Account created successfully! Please sign in.";
            setTimeout(() => {
                switchToLogin();
            }, 1500);
        } catch (err) {
            error =
                err.message ||
                "Registration failed. Email might already be in use.";
        } finally {
            loading = false;
        }
    }
</script>

<div class="auth-card card">
    <h1>Create Account</h1>
    <p class="text-center mb-3" style="color: var(--gray);">
        Join us to start organizing your tasks
    </p>

    {#if error}
        <div class="error">{error}</div>
    {/if}

    {#if success}
        <div class="success">{success}</div>
    {/if}

    <form on:submit|preventDefault={handleSubmit}>
        <div class="form-group">
            <label for="username">Username</label>
            <input
                type="text"
                id="username"
                bind:value={username}
                placeholder="johndoe"
                required
            />
        </div>

        <div class="form-group">
            <label for="email">Email</label>
            <input
                type="email"
                id="email"
                bind:value={email}
                placeholder="you@example.com"
                required
            />
        </div>

        <div class="form-group">
            <label for="password">Password</label>
            <input
                type="password"
                id="password"
                bind:value={password}
                placeholder="••••••••"
                required
            />
        </div>

        <div class="form-group">
            <label for="confirmPassword">Confirm Password</label>
            <input
                type="password"
                id="confirmPassword"
                bind:value={confirmPassword}
                placeholder="••••••••"
                required
            />
        </div>

        <button type="submit" class="btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Sign Up"}
        </button>
    </form>

    <p class="text-center mt-3">
        Already have an account?
        <button type="button" class="btn-link" on:click={switchToLogin}
            >Sign in</button
        >
    </p>
</div>
