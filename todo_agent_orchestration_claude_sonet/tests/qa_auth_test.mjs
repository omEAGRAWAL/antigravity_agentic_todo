/* QA Engineer — Auth Test Suite */
const BASE = 'http://localhost:3000';

async function run() {
    const results = [];
    let tokenA = '', tokenB = '';

    // TEST 1: Register alice
    try {
        const r = await fetch(`${BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'alice', password: 'password123' }),
        });
        const d = await r.json();
        tokenA = d.token || '';
        results.push({ test: '1. Register alice', status: r.status, pass: r.status === 201 && !!d.token, detail: d.user?.username });
    } catch (e) { results.push({ test: '1. Register alice', pass: false, detail: e.message }); }

    // TEST 2: Duplicate registration
    try {
        const r = await fetch(`${BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'alice', password: 'password123' }),
        });
        const d = await r.json();
        results.push({ test: '2. Duplicate username', status: r.status, pass: r.status === 400, detail: d.error });
    } catch (e) { results.push({ test: '2. Duplicate username', pass: false, detail: e.message }); }

    // TEST 3: Login alice
    try {
        const r = await fetch(`${BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'alice', password: 'password123' }),
        });
        const d = await r.json();
        tokenA = d.token || tokenA;
        results.push({ test: '3. Login alice', status: r.status, pass: r.status === 200 && !!d.token, detail: d.user?.username });
    } catch (e) { results.push({ test: '3. Login alice', pass: false, detail: e.message }); }

    // TEST 4: Login wrong password
    try {
        const r = await fetch(`${BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'alice', password: 'wrongpassword' }),
        });
        const d = await r.json();
        results.push({ test: '4. Wrong password', status: r.status, pass: r.status === 401, detail: d.error });
    } catch (e) { results.push({ test: '4. Wrong password', pass: false, detail: e.message }); }

    // TEST 5: Access todos without token
    try {
        const r = await fetch(`${BASE}/api/todos`);
        results.push({ test: '5. No token → 401', status: r.status, pass: r.status === 401 });
    } catch (e) { results.push({ test: '5. No token → 401', pass: false, detail: e.message }); }

    // TEST 6: Access todos with valid token
    try {
        const r = await fetch(`${BASE}/api/todos`, {
            headers: { 'Authorization': `Bearer ${tokenA}` },
        });
        const d = await r.json();
        results.push({ test: '6. Valid token → 200', status: r.status, pass: r.status === 200 && Array.isArray(d) });
    } catch (e) { results.push({ test: '6. Valid token → 200', pass: false, detail: e.message }); }

    // TEST 7a: Alice adds a todo
    try {
        await fetch(`${BASE}/api/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenA}` },
            body: JSON.stringify({ text: 'Alice private todo' }),
        });
    } catch { }

    // TEST 7b: Register bob
    try {
        const r = await fetch(`${BASE}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'bob', password: 'bobpass123' }),
        });
        const d = await r.json();
        tokenB = d.token || '';
    } catch { }

    // TEST 7c: Bob should NOT see Alice's todos
    try {
        const r = await fetch(`${BASE}/api/todos`, {
            headers: { 'Authorization': `Bearer ${tokenB}` },
        });
        const d = await r.json();
        const hasAliceTodo = d.some(t => t.text === 'Alice private todo');
        results.push({ test: '7. User isolation (Bob ≠ Alice)', status: r.status, pass: !hasAliceTodo && r.status === 200, detail: `Bob sees ${d.length} todos` });
    } catch (e) { results.push({ test: '7. User isolation', pass: false, detail: e.message }); }

    // Print results
    const allPassed = results.every(r => r.pass);
    console.log(`\n[STATUS: ${allPassed ? 'PASSED' : 'FAILED'}]\n`);
    results.forEach(r => {
        console.log(`${r.pass ? '✅' : '❌'} ${r.test} — HTTP ${r.status || '?'} ${r.detail || ''}`);
    });
    console.log(`\n${results.filter(r => r.pass).length}/${results.length} tests passed`);
}

run();
