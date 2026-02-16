/* QA Engineer — Priority Feature Test Suite */
const BASE = 'http://localhost:3000';
let token = '';

async function run() {
    const results = [];

    // Setup: Register/login a test user
    try {
        const r = await fetch(`${BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'qa_pri_' + Date.now(), password: 'testpass123' }),
        });
        const d = await r.json();
        token = d.token;
    } catch (e) {
        console.log('SETUP FAILED:', e.message);
        return;
    }

    const auth = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

    // TEST 1: Create todo with priority "high"
    try {
        const r = await fetch(`${BASE}/api/todos`, {
            method: 'POST', headers: auth,
            body: JSON.stringify({ text: 'Urgent task', priority: 'high' }),
        });
        const d = await r.json();
        results.push({ test: '1. Create with priority high', status: r.status, pass: r.status === 201 && d.priority === 'high', detail: `priority=${d.priority}` });
    } catch (e) { results.push({ test: '1. Create with priority high', pass: false, detail: e.message }); }

    // TEST 2: Create todo with no priority (should default to medium)
    let todoId = '';
    try {
        const r = await fetch(`${BASE}/api/todos`, {
            method: 'POST', headers: auth,
            body: JSON.stringify({ text: 'Normal task' }),
        });
        const d = await r.json();
        todoId = d.id;
        results.push({ test: '2. Create without priority (default medium)', status: r.status, pass: r.status === 201 && d.priority === 'medium', detail: `priority=${d.priority}` });
    } catch (e) { results.push({ test: '2. Default priority', pass: false, detail: e.message }); }

    // TEST 3: Update todo priority to "low"
    try {
        const r = await fetch(`${BASE}/api/todos/${todoId}`, {
            method: 'PUT', headers: auth,
            body: JSON.stringify({ priority: 'low' }),
        });
        const d = await r.json();
        results.push({ test: '3. Update priority to low', status: r.status, pass: r.status === 200 && d.priority === 'low', detail: `priority=${d.priority}` });
    } catch (e) { results.push({ test: '3. Update priority', pass: false, detail: e.message }); }

    // TEST 4: Invalid priority value "urgent"
    try {
        const r = await fetch(`${BASE}/api/todos/${todoId}`, {
            method: 'PUT', headers: auth,
            body: JSON.stringify({ priority: 'urgent' }),
        });
        const d = await r.json();
        results.push({ test: '4. Invalid priority "urgent"', status: r.status, pass: r.status === 400, detail: d.error });
    } catch (e) { results.push({ test: '4. Invalid priority', pass: false, detail: e.message }); }

    // TEST 5: GET todos returns priority field
    try {
        const r = await fetch(`${BASE}/api/todos`, { headers: auth });
        const d = await r.json();
        const allHavePriority = d.every(t => ['high', 'medium', 'low'].includes(t.priority));
        results.push({ test: '5. GET todos include priority', status: r.status, pass: r.status === 200 && allHavePriority, detail: `${d.length} todos, all have valid priority` });
    } catch (e) { results.push({ test: '5. GET with priority', pass: false, detail: e.message }); }

    // Print results
    const allPassed = results.every(r => r.pass);
    console.log(`\n[STATUS: ${allPassed ? 'PASSED' : 'FAILED'}]\n`);
    results.forEach(r => {
        console.log(`${r.pass ? '✅' : '❌'} ${r.test} — HTTP ${r.status || '?'} ${r.detail || ''}`);
    });
    console.log(`\n${results.filter(r => r.pass).length}/${results.length} tests passed`);
}

run();
