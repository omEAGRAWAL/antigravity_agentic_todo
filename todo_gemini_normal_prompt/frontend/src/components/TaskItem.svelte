<script>
    import { createEventDispatcher } from "svelte";
    export let task;

    const dispatch = createEventDispatcher();

    function toggle() {
        dispatch("toggle", task);
    }

    function remove() {
        dispatch("remove", task.id);
    }

    const priorityColors = {
        high: "#ef4444",
        medium: "#fbbf24",
        low: "#10b981",
    };
</script>

<div class="task-item" class:completed={task.completed}>
    <div class="info">
        <input type="checkbox" checked={task.completed} on:change={toggle} />
        <span class="title">{task.title}</span>
        <span
            class="priority"
            style="background-color: {priorityColors[task.priority]}"
            >{task.priority}</span
        >
    </div>
    <button on:click={remove}>Delete</button>
</div>

<style>
    .task-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: white;
        border-bottom: 1px solid #e5e7eb;
    }
    .task-item:last-child {
        border-bottom: none;
    }
    .completed .title {
        text-decoration: line-through;
        color: #9ca3af;
    }
    .info {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .priority {
        padding: 2px 6px;
        border-radius: 12px;
        font-size: 0.75rem;
        color: white;
        text-transform: capitalize;
    }
    button {
        padding: 5px 10px;
        background-color: #ef4444;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    button:hover {
        background-color: #dc2626;
    }
</style>
