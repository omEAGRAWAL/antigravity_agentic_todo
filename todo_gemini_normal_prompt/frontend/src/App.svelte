<script>
  import Router from 'svelte-spa-router';
  import Login from './pages/Login.svelte';
  import Register from './pages/Register.svelte';
  import TodoList from './pages/TodoList.svelte';
  import { token } from './stores.js';

  const routes = {
      '/': TodoList,
      '/login': Login,
      '/register': Register,
      '*': Login
  };

  // Basic auth guard
  $: if (!$token) {
      // If no token, redirect to login unless already there or registering
      const loc = window.location.hash;
      if (loc !== '#/login' && loc !== '#/register') {
          // push('#/login'); // Router doesn't export push directly easily in script without import
          window.location.hash = '#/login';
      }
  }
</script>

<main>
  <Router {routes} />
</main>

<style>
  :global(body) {
      font-family: 'Inter', sans-serif;
      background-color: #f3f4f6;
      margin: 0;
      padding: 0;
      display: flex;
      justify-content: center;
      min-height: 100vh;
  }
  main {
      width: 100%;
      max-width: 600px;
      margin-top: 50px;
      padding: 20px;
  }
</style>
