<script>
    import { onMount, tick } from "svelte"; // tick not used but onMount is
    import { push } from "svelte-spa-router";
    import { token, user } from "../stores.js";
    import TaskItem from "../components/TaskItem.svelte";

    let tasks = [];
    let newTaskTitle = "";
    let newTaskPriority = "medium";
    let loading = true;

    onMount(async () => {
        if (!$token) {
            push("/login");
            return;
        }
        await fetchTasks();
    });

    async function fetchTasks() {
        try {
            const res = await fetch("/api/tasks", {
                headers: { Authorization: `Bearer ${$token}` },
            });
            if (res.status === 401) {
                token.set(null);
                push("/login");
                return;
            }
            if (res.ok) {
                tasks = await res.json();
            }
        } catch (e) {
            console.error(e);
        } finally {
            loading = false;
        }
    }

    async function addTask() {
        if (!newTaskTitle.trim()) return;

        try {
            const res = await fetch("/api/tasks", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${$token}`,
                },
                body: JSON.stringify({
                    title: newTaskTitle,
                    priority: newTaskPriority,
                }),
            });

            if (res.ok) {
                const task = await res.json();
                tasks = [task, ...tasks];
                newTaskTitle = "";
                newTaskPriority = "medium";
            }
        } catch (e) {
            console.error(e);
        }
    }

    async function toggleTask(event) {
        const task = event.detail;
        // Optimistic update
        task.completed = !task.completed;
        tasks = tasks;

        try {
            await fetch(`/api/tasks/${task.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${$token}`,
                },
                body: JSON.stringify({ completed: task.completed }),
            });
        } catch (e) {
            // Revert changes on error
            task.completed = !task.completed;
            tasks = tasks;
            console.error(e);
        }
    }

    async function removeTask(event) {
        const id = event.detail;
        const oldTasks = tasks;
        tasks = tasks.filter((t) => t.id !== id);

        try {
            await fetch(`/api/tasks/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${$token}` },
            });
        } catch (e) {
            tasks = oldTasks;
            console.error(e);
        }
    }

    function logout() {
        token.set(null);
        push("/login");
    }
</script>

<div class="container">
    <header>
        <h1>My Tasks</h1>
        <button class="logout-btn" on:click={logout}>Logout</button>
    </header>

    <div class="add-task">
        <input
            type="text"
            placeholder="Add a new task..."
            bind:value={newTaskTitle}
            on:keydown={(e) => e.key === "Enter" && addTask()}
        />
        <select bind:value={newTaskPriority}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
        </select>
        <button on:click={addTask}>Add</button>
    </div>

    {#if loading}
        <p>Loading...</p>
    {:else if tasks.length === 0}
        <p class="empty">No tasks yet. Add one above!</p>
    {:else}
        <div class="task-list">
            {#each tasks as task (task.id)}
                <TaskItem
                    {task}
                    on:toggle={toggleTask}
                    on:remove={removeTask}
                />
            {/each}
        </div>
    {/if}
</div>

<style>
    .container {
        max-width: 600px;
        margin: 0 auto;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        overflow: hidden;
    }
    header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        background-color: #f9fafb;
        border-bottom: 1px solid #e5e7eb;
    }
    h1 {
        margin: 0;
        font-size: 1.5rem;
        color: #1f2937;
    }
    .logout-btn {
        background: none;
        border: 1px solid #d1d5db;
        padding: 5px 10px;
        border-radius: 4px;
        cursor: pointer;
        color: #4b5563;
    }
    .logout-btn:hover {
        background-color: #f3f4f6;
    }

    .add-task {
        display: flex;
        padding: 20px;
        gap: 10px;
        border-bottom: 1px solid #e5e7eb;
    }
    .add-task input {
        flex: 1;
        padding: 8px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
    }
    .add-task select {
        padding: 8px;
        border: 1px solid #d1d5db;
        border-radius: 4px;
    }
    .add-task button {
        padding: 8px 16px;
        background-color: #3b82f6;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    .add-task button:hover {
        background-color: #2563eb;
    }

    .task-list {
        max-height: 500px; /* simple scroll */
        overflow-y: auto;
    }
    .empty {
        padding: 20px;
        text-align: center;
        color: #6b7280;
    }
</style>
