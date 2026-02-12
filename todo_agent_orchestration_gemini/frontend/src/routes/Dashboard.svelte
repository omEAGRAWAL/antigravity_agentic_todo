<script>
    import { onMount } from "svelte";
    import { push } from "svelte-spa-router";

    let todos = [];
    let newTodo = "";
    let priority = "Medium";

    onMount(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            push("/login");
            return;
        }
        await fetchTodos();
    });

    async function fetchTodos() {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:8080/todos", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                todos = await res.json();
            } else if (res.status === 401) {
                logout();
            }
        } catch (e) {
            console.error("Failed to fetch todos", e);
        }
    }

    async function addTodo() {
        if (!newTodo) return;
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:8080/todos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ text: newTodo, priority }),
        });

        if (res.ok) {
            newTodo = "";
            await fetchTodos();
        }
    }

    async function deleteTodo(id) {
        const token = localStorage.getItem("token");
        await fetch(`http://localhost:8080/todos/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });
        await fetchTodos();
    }

    async function toggleDone(todo) {
        const token = localStorage.getItem("token");
        await fetch(`http://localhost:8080/todos/${todo.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ ...todo, done: !todo.done }),
        });
        await fetchTodos();
    }

    function logout() {
        localStorage.removeItem("token");
        push("/login");
    }
</script>

<div class="container">
    <div class="header">
        <h1>Your Tasks</h1>
        <button class="logout-btn" on:click={logout}>Logout</button>
    </div>

    <div class="add-task">
        <input type="text" placeholder="New Task..." bind:value={newTodo} />
        <select bind:value={priority}>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
        </select>
        <button on:click={addTodo}>Add</button>
    </div>

    <ul>
        {#each todos as todo}
            <li
                class:done={todo.done}
                class:high={todo.priority === "High"}
                class:medium={todo.priority === "Medium"}
                class:low={todo.priority === "Low"}
            >
                <span on:click={() => toggleDone(todo)}
                    >{todo.text} <small>({todo.priority})</small></span
                >
                <button class="delete-btn" on:click={() => deleteTodo(todo.id)}
                    >x</button
                >
            </li>
        {/each}
    </ul>
</div>

<style>
    .container {
        background: white;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        width: 100%;
        max-width: 600px;
    }
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }
    .logout-btn {
        background: #ef4444;
        color: white;
        padding: 5px 10px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    .add-task {
        display: flex;
        gap: 10px;
        margin-bottom: 1rem;
    }
    input {
        flex: 1;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
    }
    select {
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
    }
    button {
        padding: 10px 20px;
        background: #3b82f6;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    ul {
        list-style: none;
        padding: 0;
    }
    li {
        background: #f9fafb;
        padding: 10px;
        border-bottom: 1px solid #eee;
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        border-radius: 4px;
        margin-bottom: 5px;
    }
    li.done span {
        text-decoration: line-through;
        color: #9ca3af;
    }
    li.high {
        border-left: 5px solid #ef4444;
    }
    li.medium {
        border-left: 5px solid #f59e0b;
    }
    li.low {
        border-left: 5px solid #10b981;
    }

    .delete-btn {
        background: none;
        color: #ef4444;
        padding: 0 5px;
        min-width: auto;
        font-weight: bold;
    }
</style>
