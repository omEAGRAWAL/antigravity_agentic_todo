<script>
  import { api } from "../lib/api";

  let email = "";
  let password = "";
  let error = "";
  let loading = false;

  export let onLogin;
  export let switchToRegister;

  async function handleSubmit() {
    error = "";
    loading = true;

    try {
      const data = await api.login(email, password);
      onLogin(data.user);
    } catch (err) {
      error = err.message || "Login failed. Please check your credentials.";
    } finally {
      loading = false;
    }
  }
</script>

<div class="auth-card card">
  <h1>Welcome Back!</h1>
  <p class="text-center mb-3" style="color: var(--gray);">
    Sign in to manage your tasks
  </p>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <form on:submit|preventDefault={handleSubmit}>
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

    <button type="submit" class="btn-primary" disabled={loading}>
      {loading ? "Signing in..." : "Sign In"}
    </button>
  </form>

  <p class="text-center mt-3">
    Don't have an account?
    <button type="button" class="btn-link" on:click={switchToRegister}
      >Sign up</button
    >
  </p>
</div>
