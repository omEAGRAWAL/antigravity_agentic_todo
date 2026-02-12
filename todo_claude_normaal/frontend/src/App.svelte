<script>
  import "./app.css";
  import { onMount } from "svelte";
  import { api, isAuthenticated } from "./lib/api";
  import Login from "./components/Login.svelte";
  import Register from "./components/Register.svelte";
  import TodoList from "./components/TodoList.svelte";

  let currentView = "login";
  let user = null;

  onMount(async () => {
    if (isAuthenticated()) {
      try {
        const userData = await api.getMe();
        user = userData;
        currentView = "todos";
      } catch (err) {
        console.error("Failed to restore session:", err);
        api.logout();
        currentView = "login";
      }
    }
  });

  function handleLogin(userData) {
    user = userData;
    currentView = "todos";
  }

  function switchToLogin() {
    currentView = "login";
  }

  function switchToRegister() {
    currentView = "register";
  }
</script>

<main>
  {#if currentView === "login"}
    <Login onLogin={handleLogin} {switchToRegister} />
  {:else if currentView === "register"}
    <Register {switchToLogin} />
  {:else if currentView === "todos"}
    <TodoList {user} />
  {/if}
</main>
