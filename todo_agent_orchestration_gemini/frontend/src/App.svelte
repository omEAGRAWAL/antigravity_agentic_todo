<script>
    import Router from "svelte-spa-router";
    import Login from "./routes/Login.svelte";
    import Register from "./routes/Register.svelte";
    import Dashboard from "./routes/Dashboard.svelte";

    const routes = {
        "/": Login,
        "/login": Login,
        "/register": Register,
        "/dashboard": Dashboard,
    };
</script>

<main>
    <Router {routes} />
</main>

<style>
    :global(body) {
        font-family: "Inter", sans-serif;
        background-color: #f3f4f6;
        margin: 0;
        padding: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
    }
    main {
        width: 100%;
        max-width: 800px;
        padding: 2rem;
    }
</style>
