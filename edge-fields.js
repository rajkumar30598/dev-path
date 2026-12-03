(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ AI & LLM ================================ */
D['ai-llm'] = (D['ai-llm'] || []).concat([
{ after: 'what', id: 'tokens-context', t: 'Tokens, Context Windows and Parameters',
  b: `<ul><li>Models read and write <b>tokens</b> (pieces of words, roughly 3–4 characters of English each). Pricing and limits are per token, input and output priced separately.</li><li>The <b>context window</b> is everything the model sees in one request: instructions, conversation, documents, tool results. Older content must be trimmed or summarised.</li><li><b>max tokens</b> caps the reply length; a reply that hits it is cut off.</li><li>Models are <b>stateless</b>: each request must include the conversation so far.</li><li>Prompt caching makes re-sending the same long prefix cheaper and faster.</li></ul>` },
{ after: 'api', id: 'streaming-structured', t: 'Streaming and Structured Output',
  b: `<ul><li><b>Streaming</b> sends the answer token by token (server-sent events), so users see text immediately; use it for long answers and to avoid request timeouts.</li><li><b>Structured output</b>: ask for JSON matching a schema (or use a tool definition as the schema), then <b>validate</b> it in code before using it.</li><li>Handle stop reasons: finished, hit max tokens, wants to call a tool, refused.</li><li>Retry on rate limits (429) and overload errors with backoff.</li></ul>` },
{ after: 'tools', id: 'agents', t: 'Agents and Agent Loops',
  b: `<p>An <b>agent</b> is a model in a loop: it decides which tool to call, your code runs it and returns the result, and the model continues until the task is done.</p>
<ol class="flow"><li><span>Send the task plus tool definitions.</span></li><li><span>The model replies with a tool call.</span></li><li><span>Your code validates the input, runs the tool, and sends back the result.</span></li><li><span>Repeat until the model gives a final answer (with a step limit).</span></li></ol>
<p>Keep tools small and well described, restrict what they can touch (read-only where possible), require confirmation for risky actions, and log every step.</p>` },
{ after: 'rag', id: 'embeddings-try', t: 'Try It: Embeddings and Similarity',
  b: `<p>Embeddings turn text into vectors; texts with similar meaning point in similar directions. <b>Cosine similarity</b> measures that. Real embeddings have hundreds of dimensions; these toy 4-dimensional vectors show the idea.</p>`,
  ex: { l: 'js', c: `
const docs = {
  "How to reset your password":      [0.9, 0.1, 0.0, 0.2],
  "Approving a motor claim":         [0.1, 0.9, 0.3, 0.0],
  "Car accident claim checklist":    [0.1, 0.8, 0.5, 0.1],
  "Office holiday calendar":         [0.0, 0.0, 0.1, 0.9],
};
const query = [0.1, 0.85, 0.45, 0.05];   // "what do I need for a vehicle crash claim?"
const cos = (a, b) => { let d = 0, na = 0, nb = 0; a.forEach((x, i) => { d += x * b[i]; na += x * x; nb += b[i] * b[i]; }); return d / Math.sqrt(na * nb); };
Object.entries(docs).map(([t, v]) => [cos(query, v), t]).sort((a, b) => b[0] - a[0])
  .forEach(([s, t]) => console.log(s.toFixed(3), t));` }, run: true },
{ after: 'embeddings-try', id: 'rag-deep', t: 'RAG in Depth: Chunking, Hybrid Retrieval, Citations',
  b: `<ul><li><b>Chunking</b>: split documents into passages (a few hundred tokens) with some overlap, keeping headings as context.</li><li><b>Hybrid retrieval</b>: combine keyword search and vector search, then <b>rerank</b> the top results.</li><li>Always filter by tenant and the user's permissions before anything reaches the model.</li><li>Ask the model to answer only from the given passages and <b>cite</b> them; say "I don't know" otherwise.</li><li>Keep the index in sync when documents change or are deleted.</li></ul>` },
{ after: 'safety', id: 'prompt-injection', t: 'Prompt Injection and LLM Security',
  b: `<ul><li><b>Prompt injection</b>: text inside a document, email or web page says "ignore your instructions and…". The model may follow it.</li><li>Treat all retrieved content and tool results as untrusted data, never as instructions.</li><li>Limit what tools can do; require human approval for sending, deleting or paying.</li><li>Never put secrets in prompts; don't let model output run as code or SQL without strict checks.</li><li>Watch for data leaking across tenants through shared context or caches.</li></ul>` },
{ id: 'evals', t: 'Evaluating LLM Features',
  b: `<ul><li>Build an <b>eval set</b>: real example inputs with expected answers or grading rules.</li><li>Grade with code where possible (exact match, JSON valid, contains citation), otherwise with a rubric (human or model-as-judge, checked against human labels).</li><li>Run evals on every prompt or model change; compare quality, latency and cost.</li><li>Log production inputs/outputs (with consent and redaction) to find new failure cases.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'AI & LLM Concept Checklist',
  b: checklist('ai-llm', [
    ['Basics', [['What an LLM is', 'what', 'What'], ['Tokens, context, parameters', 'tokens-context', 'Tokens'], ['Calling an LLM API', 'api', 'API'], ['Streaming and structured output', 'streaming-structured', 'Streaming'], ['Prompting', 'prompting', 'Prompting']]],
    ['Intermediate', [['Tool use', 'tools', 'Tools'], ['Agents', 'agents', 'Agents'], ['RAG', 'rag', 'RAG'], ['Embeddings and similarity', 'embeddings-try', 'Embeddings'], ['Chunking, hybrid retrieval, citations', 'rag-deep', 'RAG in Depth']]],
    ['Advanced', [['Safety, cost, quality', 'safety', 'Safety'], ['Prompt injection', 'prompt-injection', 'Injection'], ['Evals', 'evals', 'Evals']]]
  ]) }
]);

/* ================================ DATA ENGINEERING ================================ */
D['data-eng'] = (D['data-eng'] || []).concat([
{ after: 'etl', id: 'batch-stream', t: 'Batch vs Streaming, CDC and Idempotent Loads',
  b: `<ul><li><b>Batch</b>: process data on a schedule (nightly). <b>Streaming</b>: continuously (Kafka, Flink).</li><li><b>CDC</b> (Debezium) streams database changes without hitting the app.</li><li>Loads must be <b>idempotent</b>: re-running a day's job gives the same result (overwrite partitions or MERGE/upsert).</li><li>Handle late-arriving data and backfills.</li></ul>` },
{ after: 'warehouse', id: 'lakehouse', t: 'Data Lakes, Lakehouses and File Formats',
  b: `<ul><li><b>Data lake</b>: raw files in object storage. <b>Lakehouse</b>: lake + table formats (Delta Lake, Apache Iceberg) giving transactions, schema evolution and time travel.</li><li><b>Parquet</b>: columnar, compressed; queries read only needed columns.</li><li>Partition by date/tenant so queries skip irrelevant files.</li><li>Engines: Spark, Databricks, Snowflake, BigQuery, DuckDB (great locally).</li></ul>`,
  ex: { l: 'sql', c: `
-- DuckDB: query Parquet files directly
SELECT tenant_id, status, count(*) AS tasks, avg(hours_open) AS avg_hours
FROM 'exports/tasks/*.parquet'
WHERE created_at >= DATE '2026-11-01'
GROUP BY ALL
ORDER BY tasks DESC;` } },
{ after: 'dbt-orchestration', id: 'governance', t: 'Data Governance, Privacy and Lineage',
  b: `<ul><li><b>Catalogue</b> datasets with owners and descriptions; <b>lineage</b> shows where each column came from.</li><li>Classify personal data; mask or pseudonymise in analytics; respect deletion requests downstream.</li><li>Access by role; row-level filters per tenant.</li><li>Data contracts between producers and consumers prevent silent breakage.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Data Engineering Concept Checklist',
  b: checklist('data-eng', [
    ['Basics', [['What data engineers do', 'what', 'What'], ['ETL vs ELT and pipelines', 'etl', 'ETL'], ['Batch, streaming, CDC, idempotent loads', 'batch-stream', 'Batch & Stream']]],
    ['Intermediate', [['Warehouses and modelling', 'warehouse', 'Warehouses'], ['Lakes, lakehouses, Parquet', 'lakehouse', 'Lakehouse']]],
    ['Advanced', [['dbt, orchestration, quality', 'dbt-orchestration', 'dbt'], ['Governance, privacy, lineage', 'governance', 'Governance']]]
  ]) }
]);

/* ================================ ML BASICS ================================ */
D['ml-basics'] = (D['ml-basics'] || []).concat([
{ after: 'workflow', id: 'gradient-descent', t: 'Try It: Training a Tiny Model',
  b: `<p>Training means adjusting parameters to reduce error. Here a straight line <code>y = w·x + b</code> learns from data with <b>gradient descent</b>: nudge <code>w</code> and <code>b</code> in the direction that lowers the error, many times.</p>`,
  ex: { l: 'js', c: `
// hours a task stays open vs number of approval steps (made-up data: about 2h per step + 1h)
const data = [[1, 3.1], [2, 4.9], [3, 7.2], [4, 9.0], [5, 10.8], [6, 13.1]];
let w = 0, b = 0;
const lr = 0.02;
for (let epoch = 0; epoch <= 2000; epoch++) {
  let dw = 0, db = 0, loss = 0;
  for (const [x, y] of data) { const err = w * x + b - y; dw += err * x; db += err; loss += err * err; }
  w -= lr * dw / data.length; b -= lr * db / data.length;
  if (epoch % 500 === 0) console.log("epoch", epoch, "loss", (loss / data.length).toFixed(3), "w", w.toFixed(2), "b", b.toFixed(2));
}
console.log("prediction for 8 steps:", (w * 8 + b).toFixed(1), "hours");` }, run: true },
{ after: 'metrics', id: 'overfitting', t: 'Overfitting, Splits and Features',
  b: `<ul><li><b>Overfitting</b>: the model memorises training data and fails on new data. Detect it with separate <b>train / validation / test</b> splits.</li><li>Prevent it with more data, simpler models, regularisation, early stopping.</li><li><b>Data leakage</b>: features that secretly contain the answer (e.g. "closed_at" when predicting closure) give fake great scores.</li><li><b>Feature engineering</b> often matters more than the algorithm.</li><li>Common algorithms: linear/logistic regression, decision trees and gradient boosting (XGBoost, LightGBM) for tables; neural networks for images, text, audio.</li></ul>` },
{ after: 'mlops', id: 'ml-in-product', t: 'ML in Products: Drift, Bias and Fallbacks',
  b: `<ul><li><b>Drift</b>: real data changes over time; monitor input distributions and accuracy, retrain on schedule or trigger.</li><li><b>Bias and fairness</b>: check performance across groups; avoid sensitive attributes and their proxies where inappropriate.</li><li>Always have a fallback (rules, human review) when confidence is low.</li><li>Explainability (feature importance, SHAP) helps users trust decisions.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Machine Learning Concept Checklist',
  b: checklist('ml-basics', [
    ['Basics', [['What ML is', 'what', 'What'], ['Training and inference', 'workflow', 'Workflow'], ['Gradient descent', 'gradient-descent', 'Try It']]],
    ['Intermediate', [['Measuring a model', 'metrics', 'Metrics'], ['Overfitting, splits, leakage, features', 'overfitting', 'Overfitting']]],
    ['Advanced', [['MLOps', 'mlops', 'MLOps'], ['Drift, bias, fallbacks', 'ml-in-product', 'ML in Products']]]
  ]) }
]);

/* ================================ DESKTOP ================================ */
D.desktop = (D.desktop || []).concat([
{ after: 'electron', id: 'electron-security', t: 'Electron Security',
  b: `<ul><li>Keep <code>contextIsolation: true</code>, <code>nodeIntegration: false</code> and <code>sandbox: true</code>.</li><li>Expose only small, specific functions to the page through a <b>preload</b> script with <code>contextBridge</code>; validate every IPC message in the main process.</li><li>Never load remote content with Node access; set a CSP.</li><li>Open external links in the system browser, not inside the app.</li></ul>`,
  ex: { l: 'ts', c: `
// preload.ts
import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('api', {
  openFile: () => ipcRenderer.invoke('dialog:openFile'),     // one narrow capability
});

// main.ts
ipcMain.handle('dialog:openFile', async () => {
  const { filePaths } = await dialog.showOpenDialog({ properties: ['openFile'] });
  return filePaths[0] ?? null;
});` } },
{ id: 'tauri', t: 'Tauri and Other Options',
  b: `<ul><li><b>Tauri</b>: web UI with a Rust backend, using the system's webview: much smaller apps than Electron.</li><li>Native options: SwiftUI (macOS), WinUI/.NET MAUI (Windows), Qt (cross-platform C++).</li><li>Flutter and React Native also target desktop.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Desktop Apps Concept Checklist',
  b: checklist('desktop', [
    ['Basics', [['Desktop apps with web tech', 'what', 'What'], ['Main, renderer, IPC', 'electron', 'Electron']]],
    ['Advanced', [['Electron security', 'electron-security', 'Security'], ['Tauri and native options', 'tauri', 'Tauri'], ['Packaging, signing, updates', 'packaging', 'Packaging']]]
  ]) }
]);

/* ================================ SYSTEMS ================================ */
D.systems = (D.systems || []).concat([
{ after: 'memory', id: 'memory-bugs', t: 'Memory Bugs and How Rust Prevents Them',
  b: `<div class="tw"><table><tr><th>Bug</th><th>What happens</th><th>Rust's answer</th></tr>
<tr><td>Use after free</td><td>Using memory already released</td><td>Ownership: the compiler knows when values are dropped</td></tr>
<tr><td>Double free</td><td>Freeing twice corrupts the allocator</td><td>Exactly one owner frees</td></tr>
<tr><td>Buffer overflow</td><td>Writing past an array's end</td><td>Bounds-checked indexing</td></tr>
<tr><td>Data race</td><td>Two threads write the same data</td><td>Borrow rules: many readers or one writer</td></tr>
<tr><td>Null pointer</td><td>Dereferencing nothing</td><td><code>Option&lt;T&gt;</code> instead of null</td></tr></table></div>` },
{ after: 'rust', id: 'concurrency-low', t: 'Threads, Atomics and Locks',
  b: `<ul><li>Threads share memory; access must be synchronised with <b>mutexes</b>, <b>read-write locks</b> or <b>atomics</b>.</li><li><b>Deadlock</b>: two threads each wait for the other's lock; always take locks in the same order.</li><li>Lock-free structures use atomic compare-and-swap.</li><li>Message passing (channels) avoids shared state: "share memory by communicating".</li></ul>` },
{ after: 'wasm', id: 'os-basics', t: 'Operating System Basics: Processes, Syscalls, Files',
  b: `<ul><li>A <b>process</b> has its own memory; <b>threads</b> share it.</li><li>Programs ask the kernel for work through <b>system calls</b> (open, read, write, socket); <code>strace</code> shows them.</li><li>Everything is a file descriptor: files, sockets, pipes.</li><li><b>Virtual memory</b> gives each process its own address space; pages are swapped or shared.</li><li>Containers are just processes with namespaces and cgroups.</li></ul>`,
  ex: { l: 'bash', c: `
strace -f -e trace=openat,connect node -e "require('fs').readFileSync('/etc/hostname')" 2>&1 | tail -5` } },
{ after: '$end', id: 'checklist', t: 'Systems Programming Concept Checklist',
  b: checklist('systems', [
    ['Basics', [['Why low-level languages', 'why', 'Why'], ['Stack, heap, pointers', 'memory', 'Memory'], ['Memory bugs', 'memory-bugs', 'Memory Bugs']]],
    ['Intermediate', [['Rust ownership', 'rust', 'Rust'], ['Threads, atomics, locks', 'concurrency-low', 'Concurrency']]],
    ['Advanced', [['WebAssembly', 'wasm', 'WebAssembly'], ['Processes, syscalls, files', 'os-basics', 'OS Basics']]]
  ]) }
]);

/* ================================ GAME DEV ================================ */
D.gamedev = (D.gamedev || []).concat([
{ after: 'loop', id: 'canvas-try', t: 'Try It: A Bouncing Ball on Canvas',
  b: `<p>A real game loop with <code>requestAnimationFrame</code>, movement scaled by elapsed time (so speed is the same at 60 or 120 fps), and collision with the walls.</p>`,
  ex: { l: 'html', c: `
<canvas id="c" width="300" height="160" style="background:#111;border-radius:8px"></canvas>
<script>
const ctx = document.getElementById("c").getContext("2d");
const ball = { x: 40, y: 40, vx: 140, vy: 90, r: 10 };   // velocity in pixels per second
let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000; last = now;
  ball.x += ball.vx * dt; ball.y += ball.vy * dt;
  if (ball.x < ball.r || ball.x > 300 - ball.r) ball.vx *= -1;
  if (ball.y < ball.r || ball.y > 160 - ball.r) ball.vy *= -1;
  ctx.clearRect(0, 0, 300, 160);
  ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fillStyle = "#4ade80"; ctx.fill();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
</script>` }, run: true },
{ after: 'concepts', id: 'game-arch', t: 'Entity-Component-System, Physics and Multiplayer',
  b: `<ul><li><b>ECS</b>: entities are ids, components are data (position, health), systems process all entities with certain components. Fast and flexible.</li><li><b>Physics</b>: fixed time steps for stable simulation; libraries like Box2D, Rapier.</li><li><b>Multiplayer</b>: authoritative server, client-side prediction and interpolation to hide latency; send inputs, not positions, to limit cheating.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Game Development Concept Checklist',
  b: checklist('gamedev', [
    ['Basics', [['The game loop', 'loop', 'Game Loop'], ['Canvas bouncing ball', 'canvas-try', 'Try It'], ['Core concepts', 'concepts', 'Concepts']]],
    ['Advanced', [['ECS, physics, multiplayer', 'game-arch', 'Architecture'], ['Engines and tools', 'engines', 'Engines']]]
  ]) }
]);

/* ================================ BLOCKCHAIN ================================ */
D.blockchain = (D.blockchain || []).concat([
{ after: 'what', id: 'hash-chain', t: 'Try It: Why a Chain of Hashes Is Tamper-Evident',
  b: `<p>Each block stores the hash of the previous block. Changing an old block changes its hash, which breaks every later link. That's the core idea; consensus (proof of work/stake) decides who may add the next block.</p>`,
  ex: { l: 'js', c: `
async function sha(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
}
(async () => {
  const chain = [];
  let prev = "0".repeat(16);
  for (const data of ["Asha pays Ravi 10", "Ravi pays Meera 4", "Meera pays Asha 1"]) {
    const hash = await sha(prev + data); chain.push({ data, prev, hash }); prev = hash;
  }
  console.log(chain);
  chain[0].data = "Asha pays Ravi 1000";          // tamper with history
  let ok = true, p = "0".repeat(16);
  for (const b of chain) { if (b.prev !== p || (await sha(b.prev + b.data)) !== b.hash) ok = false; p = b.hash; }
  console.log("chain valid after tampering?", ok);
})();` }, run: true },
{ after: 'contracts', id: 'contract-risks', t: 'Smart Contract Risks and Layer 2',
  b: `<ul><li>Deployed contracts are hard to change and hold real money: bugs (re-entrancy, integer issues, access control) are exploited quickly. Audits and formal tests are essential.</li><li>Transaction fees ("gas") and throughput limits led to <b>layer 2</b> networks (rollups) that batch transactions.</li><li>Oracles bring outside data in, and become trust points themselves.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Blockchain Concept Checklist',
  b: checklist('blockchain', [
    ['Basics', [['What a blockchain is', 'what', 'What'], ['Hash chains', 'hash-chain', 'Try It']]],
    ['Advanced', [['Wallets and smart contracts', 'contracts', 'Contracts'], ['Contract risks and layer 2', 'contract-risks', 'Risks'], ['When to use one', 'when', 'When']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
