<script>
    import { onMount } from "svelte";
    import { api } from "../lib/api";

    export let user;

    let tasks = [];
    let newTitle = "";
    let newDescription = "";
    let newPriority = "medium";
    let loading = false;
    let editingTask = null;

    onMount(async () => {
        await loadTasks();
    });

    async function loadTasks() {
        try {
            tasks = await api.getTasks();
        } catch (err) {
            console.error("Failed to load tasks:", err);
        }
    }

    async function handleAddTask() {
        if (!newTitle.trim()) return;

        loading = true;
        try {
            const task = await api.createTask(
                newTitle,
                newDescription,
                newPriority,
            );
            tasks = [task, ...tasks];
            newTitle = "";
            newDescription = "";
            newPriority = "medium";
        } catch (err) {
            alert("Failed to create task");
        } finally {
            loading = false;
        }
    }

    async function handleToggle(task) {
        try {
            const updated = await api.toggleTask(task.id);
            tasks = tasks.map((t) => (t.id === task.id ? updated : t));
        } catch (err) {
            alert("Failed to update task");
        }
    }

    async function handleDelete(taskId) {
        if (!confirm("Are you sure you want to delete this task?")) return;

        try {
            await api.deleteTask(taskId);
            tasks = tasks.filter((t) => t.id !== taskId);
        } catch (err) {
            alert("Failed to delete task");
        }
    }

    function startEdit(task) {
        editingTask = { ...task };
    }

    function cancelEdit() {
        editingTask = null;
    }

    async function saveEdit() {
        try {
            const updated = await api.updateTask(
                editingTask.id,
                editingTask.title,
                editingTask.description,
                editingTask.priority,
                editingTask.completed,
            );
            tasks = tasks.map((t) => (t.id === updated.id ? updated : t));
            editingTask = null;
        } catch (err) {
            alert("Failed to update task");
        }
    }

    function handleLogout() {
        api.logout();
        window.location.reload();
    }

    function getPriorityClass(priority) {
        return `priority-${priority}`;
    }
</script>

<div class="container">
    <div class="card">
        <div class="header">
            <div>
                <h1>My Tasks</h1>
                <p style="color: var(--gray); margin: 0;">
                    Stay organized and productive
                </p>
            </div>
            <div class="user-info">
                <div class="avatar">
                    {user.username.charAt(0).toUpperCase()}
                </div>
                <div>
                    <div style="font-weight: 600;">{user.username}</div>
                    <span
                        class="link"
                        style="font-size: 0.875rem;"
                        on:click={handleLogout}>Logout</span
                    >
                </div>
            </div>
        </div>

        <div class="add-task-form">
            <h3 style="margin-bottom: 1rem;">Add New Task</h3>
            <div class="form-group">
                <input
                    type="text"
                    bind:value={newTitle}
                    placeholder="Task title..."
                    on:keypress={(e) => e.key === "Enter" && handleAddTask()}
                />
            </div>
            <div class="form-group">
                <textarea
                    bind:value={newDescription}
                    placeholder="Description (optional)..."
                ></textarea>
            </div>
            <div class="form-row">
                <div class="form-group" style="margin: 0;">
                    <select bind:value={newPriority}>
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                    </select>
                </div>
                <button
                    class="btn-primary"
                    on:click={handleAddTask}
                    disabled={loading}
                    style="width: auto;"
                >
                    {loading ? "Adding..." : "+ Add Task"}
                </button>
            </div>
        </div>

        {#if tasks.length === 0}
            <div class="empty-state">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                </svg>
                <h3>No tasks yet</h3>
                <p>Create your first task to get started!</p>
            </div>
        {:else}
            <div class="task-list">
                {#each tasks as task (task.id)}
                    <div class="task-item" class:completed={task.completed}>
                        {#if editingTask && editingTask.id === task.id}
                            <div>
                                <div class="form-group">
                                    <input
                                        type="text"
                                        bind:value={editingTask.title}
                                    />
                                </div>
                                <div class="form-group">
                                    <textarea
                                        bind:value={editingTask.description}
                                    ></textarea>
                                </div>
                                <div class="form-group">
                                    <select bind:value={editingTask.priority}>
                                        <option value="low">Low Priority</option
                                        >
                                        <option value="medium"
                                            >Medium Priority</option
                                        >
                                        <option value="high"
                                            >High Priority</option
                                        >
                                    </select>
                                </div>
                                <div style="display: flex; gap: 0.5rem;">
                                    <button
                                        class="btn-success"
                                        on:click={saveEdit}>Save</button
                                    >
                                    <button
                                        class="btn-secondary"
                                        on:click={cancelEdit}>Cancel</button
                                    >
                                </div>
                            </div>
                        {:else}
                            <div class="task-header">
                                <input
                                    type="checkbox"
                                    class="checkbox"
                                    checked={task.completed}
                                    on:change={() => handleToggle(task)}
                                />
                                <div class="task-title">{task.title}</div>
                                <span
                                    class="priority-badge {getPriorityClass(
                                        task.priority,
                                    )}"
                                >
                                    {task.priority}
                                </span>
                            </div>
                            {#if task.description}
                                <div class="task-description">
                                    {task.description}
                                </div>
                            {/if}
                            <div class="task-actions">
                                <button
                                    class="btn-secondary"
                                    on:click={() => startEdit(task)}
                                    >Edit</button
                                >
                                <button
                                    class="btn-danger"
                                    on:click={() => handleDelete(task.id)}
                                    >Delete</button
                                >
                            </div>
                        {/if}
                    </div>
                {/each}
            </div>
        {/if}
    </div>
</div>
