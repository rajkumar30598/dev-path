(function () {
  var OR = window.SCHOOL_OR, S = window.SCHOOL_SCENARIOS, E = window.SCHOOL_EXTRAS;
  function L(href, text) { return '<a href="#' + href + '">' + text + '</a>'; }

  /* ---------- career skills go into the Expert track ---------- */
  window.SCHOOL_ADD_TOPICS.push({ track: 'expert', after: 'lead', topic: { id: 'career', name: 'Career & Soft Skills', level: 'beg', blurb: 'Communication, writing, estimation, asking for help, interviews and growing your career.', lessons: [
  { id: 'communication', t: 'Communicating at Work',
    b: `<ul><li>Lead with the point: "The deploy is blocked by a failing migration; I need DB access to fix it."</li><li>Give context, what you tried, and what you need, in one message.</li><li>Update before people ask: a short daily note on progress and blockers.</li><li>Say "I don't know yet, I'll find out by 3 pm" instead of guessing.</li><li>Disagree with ideas, not people; bring data.</li></ul>` },
  { id: 'writing', t: 'Writing for Engineers',
    b: `<ul><li><b>Commit messages</b>: what and why, with the ticket key.</li><li><b>PR descriptions</b>: problem, change, how tested, screenshots, risks.</li><li><b>Tickets</b>: steps to reproduce, expected vs actual, environment, logs.</li><li><b>Docs and runbooks</b>: short sentences, numbered steps, copy-pasteable commands.</li><li>Write for the reader who is tired, busy and new to the topic.</li></ul>` },
  { id: 'estimation', t: 'Estimating and Delivering',
    b: `<ul><li>Break work into tasks of a day or less; estimate each; add time for tests, review and unknowns.</li><li>Give ranges ("2–4 days") and say what would change them.</li><li>Raise risks early; a surprise on the last day hurts trust more than a slip on day one.</li><li>"Done" means merged, deployed, verified and documented.</li></ul>` },
  { id: 'learning', t: 'Learning Effectively',
    b: `<ul><li>Build things: every concept sticks after you use it in a project.</li><li>Read code from good projects; trace one feature end to end.</li><li>Teach: explaining to someone else shows what you don't understand yet.</li><li>Keep a "today I learned" log.</li><li>Ask for help after 30–60 minutes stuck, with what you tried.</li></ul>` },
  { id: 'interviews', t: 'Interviews and Career Growth',
    b: `<ul><li>Typical rounds: coding (DSA), system design, a project deep-dive, behavioural questions.</li><li>Behavioural answers: <b>STAR</b> (Situation, Task, Action, Result), with numbers.</li><li>Keep a "brag document" of what you shipped and its impact.</li><li>Growth comes from widening scope: feature → system → team → organisation.</li><li>Find mentors; later, mentor others.</li></ul>` + L('curve-how', 'Learning Curve') + ` to see what each level expects.</p>` }
  ]}});

  /* ---------- More Fields track ---------- */
  window.SCHOOL_TRACKS.push({ id: 'fields', name: 'More Fields', topics: [

  { id: 'data-eng', name: 'Data Engineering', level: 'int', blurb: 'ETL/ELT pipelines, warehouses (BigQuery, Snowflake), dbt, orchestration and data quality.', lessons: [
  { id: 'what', t: 'What Data Engineers Do',
    b: `<p>Data engineers move data from operational systems (like an app's Postgres database) into analytics systems where it can be reported on without slowing the product down.</p>
<ul><li><b>OLTP</b> databases serve the app: many small reads and writes.</li><li><b>OLAP</b> warehouses serve analysis: few huge queries over years of data.</li><li>Never run heavy reports on the production database.</li></ul>` },
  { id: 'etl', t: 'ETL vs ELT and Pipelines',
    b: `<ul><li><b>ETL</b>: extract, transform, then load into the warehouse.</li><li><b>ELT</b>: load raw data first, transform inside the warehouse with SQL (the modern default).</li><li>Sources: database replicas, change data capture (CDC), event streams (Kafka), APIs, files.</li><li>Pipelines run in batches (nightly) or streams (near real time).</li></ul>` },
  { id: 'warehouse', t: 'Warehouses and Modelling',
    b: `<ul><li>Warehouses: BigQuery, Snowflake, Azure Synapse/Fabric, Redshift, ClickHouse.</li><li>Columnar storage makes "sum over 100 million rows" fast.</li><li><b>Star schema</b>: a <b>fact</b> table (events, tasks completed) with <b>dimension</b> tables (tenant, user, date).</li><li>Partition and cluster by date for cost and speed.</li></ul>`,
    ex: { l: 'sql', c: `
SELECT d.month, t.tenant_name, count(*) AS tasks_completed, avg(f.minutes_to_complete) AS avg_minutes
FROM fact_task_completed f
JOIN dim_date d   ON d.date_key = f.date_key
JOIN dim_tenant t ON t.tenant_key = f.tenant_key
WHERE d.year = 2026
GROUP BY d.month, t.tenant_name
ORDER BY d.month;` } },
  { id: 'dbt-orchestration', t: 'dbt, Orchestration and Data Quality',
    b: `<ul><li><b>dbt</b>: SQL models in git with tests, docs and dependencies; builds tables in the warehouse.</li><li><b>Orchestrators</b> (Airflow, Dagster, Prefect) schedule and retry pipeline steps.</li><li><b>Data quality</b> tests: not null, unique, accepted values, row-count checks, freshness alerts.</li><li><b>Privacy</b>: mask personal data; respect tenant boundaries and retention in analytics too.</li></ul>` }
  ]},

  { id: 'ml-basics', name: 'Machine Learning Basics', level: 'int', blurb: 'Supervised learning, training vs inference, features, evaluation metrics and MLOps.', lessons: [
  { id: 'what', t: 'What Machine Learning Is',
    b: `<p><b>Machine learning</b> finds patterns in examples instead of following hand-written rules.</p>
<ul><li><b>Supervised</b>: learn from labelled examples (claims marked fraud / not fraud).</li><li><b>Unsupervised</b>: find structure without labels (group similar cases).</li><li><b>Reinforcement</b>: learn by trial and reward.</li><li>LLMs are very large models trained on text; you usually <b>use</b> them through an API rather than train them.</li></ul>` },
  { id: 'workflow', t: 'Training and Inference',
    b: `<ol class="flow"><li><span>Collect and clean data; choose <b>features</b> (inputs) and a <b>label</b> (the answer).</span></li><li><span>Split into <b>training</b>, <b>validation</b> and <b>test</b> sets.</span></li><li><span><b>Train</b> a model (scikit-learn, PyTorch).</span></li><li><span><b>Evaluate</b> on unseen test data.</span></li><li><span><b>Deploy</b> for <b>inference</b> behind an API.</span></li><li><span><b>Monitor</b> for drift: real data changes over time.</span></li></ol>`,
    ex: { l: 'python', c: `
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

X_train, X_test, y_train, y_test = train_test_split(features, labels, test_size=0.2, random_state=42)
model = RandomForestClassifier(n_estimators=200).fit(X_train, y_train)
print(classification_report(y_test, model.predict(X_test)))` } },
  { id: 'metrics', t: 'Measuring a Model',
    b: `<ul><li><b>Accuracy</b> misleads when classes are rare (1% fraud: predicting "never fraud" is 99% accurate).</li><li><b>Precision</b>: of the cases flagged, how many were right? <b>Recall</b>: of the real cases, how many did we catch?</li><li><b>Overfitting</b>: great on training data, poor on new data.</li><li>Check fairness: does it perform equally for different groups?</li></ul>` },
  { id: 'mlops', t: 'MLOps: Models in Production',
    b: `<ul><li>Version data, code and models together.</li><li>Serve models as containers behind an API, like any service.</li><li>Log predictions and outcomes; retrain on a schedule or when drift is detected.</li><li>Keep a human in the loop for high-impact decisions.</li></ul>` }
  ]},

  { id: 'desktop', name: 'Desktop Apps', level: 'int', blurb: 'Electron and Tauri: web tech on the desktop, main vs renderer, IPC, packaging and updates.', lessons: [
  { id: 'what', t: 'Desktop Apps with Web Technology',
    b: `<ul><li><b>Electron</b> bundles Chromium + Node.js: your web app becomes a desktop app (VS Code, Slack, Teams are built this way).</li><li><b>Tauri</b> uses the system's web view and a Rust backend: much smaller apps.</li><li>Both let an Angular or React frontend run as a Windows, macOS and Linux app.</li></ul>` },
  { id: 'electron', t: 'Electron: Main, Renderer and IPC',
    b: `<ul><li>The <b>main process</b> (Node) creates windows and accesses the OS.</li><li>The <b>renderer</b> (Chromium) shows your web UI.</li><li>They talk through <b>IPC</b>, exposed safely with a <b>preload</b> script and <code>contextBridge</code>.</li><li>Security: <code>contextIsolation: true</code>, <code>nodeIntegration: false</code>, never load remote code with Node access.</li></ul>`,
    ex: { l: 'js', c: `
// main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
app.whenReady().then(() => {
  const win = new BrowserWindow({ webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } });
  win.loadFile('dist/web/browser/index.html');
  ipcMain.handle('app:version', () => app.getVersion());
});

// preload.js
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', { version: () => ipcRenderer.invoke('app:version') });` } },
  { id: 'packaging', t: 'Packaging, Signing and Updates',
    b: `<ul><li>Build installers per OS with electron-builder or Electron Forge.</li><li><b>Code signing</b> (Apple, Windows certificates) so the OS trusts the app.</li><li><b>Auto-update</b> from a release server; ship security fixes quickly.</li><li>Test on all three operating systems in CI.</li></ul>` }
  ]},

  { id: 'systems', name: 'Systems Programming (C & Rust)', level: 'adv', blurb: 'Memory, pointers, stack vs heap, ownership in Rust, and when low-level code matters.', lessons: [
  { id: 'why', t: 'Why Low-Level Languages',
    b: `<p>Operating systems, databases, browsers, game engines and network proxies are written in C, C++ or Rust because they need direct control of memory and maximum speed. Node itself is built on C++ (V8, libuv).</p>` },
  { id: 'memory', t: 'Memory: Stack, Heap and Pointers',
    b: `<ul><li><b>Stack</b>: fast, automatic memory for local variables; freed when a function returns.</li><li><b>Heap</b>: memory you request and must free (in C) or that a garbage collector frees (in JavaScript).</li><li>A <b>pointer</b> is a memory address.</li><li>Classic C bugs: use after free, buffer overflows, memory leaks; many security holes come from these.</li></ul>`,
    ex: { l: 'c', c: `
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int count = 3;                              /* stack */
    int *scores = malloc(count * sizeof(int));  /* heap */
    if (!scores) return 1;
    for (int i = 0; i < count; i++) scores[i] = (i + 1) * 10;
    printf("%d\\n", scores[2]);
    free(scores);                                /* you must free it */
    return 0;
}` } },
  { id: 'rust', t: 'Rust: Safety Without a Garbage Collector',
    b: `<ul><li><b>Ownership</b>: each value has one owner; when the owner goes out of scope, memory is freed.</li><li><b>Borrowing</b>: references are checked at compile time, so use-after-free and data races don't compile.</li><li>Errors are values (<code>Result</code>), not exceptions.</li><li>Used for fast, safe tools: many modern JS tools (Rolldown, oxc, Turbopack) are written in Rust.</li></ul>`,
    ex: { l: 'rust', c: `
fn total(tasks: &[u32]) -> u32 {      // borrows, doesn't take ownership
    tasks.iter().sum()
}

fn main() {
    let tasks = vec![3, 5, 8];
    println!("{}", total(&tasks));
    let moved = tasks;                // ownership moves
    // println!("{:?}", tasks);       // compile error: value was moved
    println!("{:?}", moved);
}` } },
  { id: 'wasm', t: 'WebAssembly',
    b: `<p><b>WebAssembly</b> (Wasm) runs compiled C, C++ or Rust code in the browser or on servers at near-native speed, safely sandboxed. Used for image processing, PDF rendering, games and running other languages on the web.</p>` }
  ]},

  { id: 'gamedev', name: 'Game Development', level: 'int', blurb: 'The game loop, rendering, input, physics, engines and browser games.', lessons: [
  { id: 'loop', t: 'The Game Loop',
    b: `<p>Every game runs a loop many times per second: <b>read input → update the world → draw</b>. Use elapsed time (<b>delta time</b>) so movement is the same speed on fast and slow machines.</p>`,
    ex: { l: 'html', c: `
<canvas id="c" width="320" height="160" style="border:1px solid #ccc"></canvas>
<p>Use the left and right arrow keys (click the canvas first).</p>
<script>
  const g = c.getContext('2d'); let x = 150, keys = {}, last = performance.now();
  c.tabIndex = 0;
  c.onkeydown = e => keys[e.key] = true; c.onkeyup = e => keys[e.key] = false;
  function frame(now) {
    const dt = (now - last) / 1000; last = now;
    if (keys.ArrowLeft) x -= 150 * dt;
    if (keys.ArrowRight) x += 150 * dt;
    x = Math.max(0, Math.min(300, x));
    g.clearRect(0, 0, 320, 160);
    g.fillStyle = '#0e7a5f'; g.fillRect(x, 120, 20, 20);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>` }, run: true },
  { id: 'concepts', t: 'Core Game Concepts',
    b: `<ul><li><b>Sprites</b> and animation frames.</li><li><b>Collision detection</b>: bounding boxes or circles.</li><li><b>Physics</b>: velocity, acceleration, gravity, friction.</li><li><b>State machines</b> for menus, levels and characters.</li><li><b>Entity-component systems</b> for many game objects.</li><li>Audio, saving progress, and steady frame rates.</li></ul>` },
  { id: 'engines', t: 'Engines and Tools',
    b: `<ul><li><b>Browser</b>: Canvas/WebGL directly, or Phaser (2D), Three.js / Babylon.js (3D).</li><li><b>Engines</b>: Unity (C#), Unreal (C++), Godot (open source).</li><li>Multiplayer needs an authoritative server, real-time networking (WebSockets/UDP) and cheat protection.</li></ul>` }
  ]},

  { id: 'blockchain', name: 'Blockchain Basics', level: 'int', blurb: 'Ledgers, consensus, wallets, smart contracts and when a blockchain is (rarely) the right tool.', lessons: [
  { id: 'what', t: 'What a Blockchain Is',
    b: `<ul><li>A <b>blockchain</b> is an append-only ledger copied across many computers.</li><li>Each block contains a hash of the previous one, so changing history is detectable.</li><li><b>Consensus</b> (proof of work, proof of stake) decides which new block everyone accepts.</li><li>Public chains (Bitcoin, Ethereum) let anyone join; private ones limit members.</li></ul>`,
    ex: { l: 'js', c: `
async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}
(async () => {
  const chain = [{ data: 'genesis', prev: '0', hash: await sha('genesis0') }];
  for (const data of ['pay Asha 10', 'pay Ravi 5']) {
    const prev = chain.at(-1).hash;
    chain.push({ data, prev, hash: await sha(data + prev) });
  }
  console.log(chain);
  chain[1].data = 'pay Asha 1000';                       // tamper
  const valid = (await sha(chain[1].data + chain[1].prev)) === chain[1].hash;
  console.log('block 1 still valid?', valid);
})();` }, run: true },
  { id: 'contracts', t: 'Wallets and Smart Contracts',
    b: `<ul><li>A <b>wallet</b> holds a private key; whoever has the key controls the funds. Lost key = lost funds.</li><li><b>Smart contracts</b> are programs on the chain (Solidity on Ethereum); once deployed, bugs are hard to fix and can be exploited for real money.</li><li>Every write costs a transaction fee and takes seconds to minutes.</li></ul>` },
  { id: 'when', t: 'When to Use One',
    b: `<p>Use a blockchain only when several parties who don't trust each other must share one tamper-evident record <b>and</b> no trusted operator can run a normal database. For almost every business app, a regular database with audit logs, backups and access control is simpler, faster and cheaper.</p>` }
  ]}
  ]});

  OR('career', 'Career & Soft Skills', { what: `<p>The human skills that decide how far your technical skills take you.</p>`, why: `<p>Engineers who communicate clearly, deliver predictably and help others grow faster.</p>`, life: `<p>A great chef who also runs the kitchen well: timing, teamwork and clear orders.</p>`, terms: [['STAR', 'Situation, Task, Action, Result.'], ['Brag document', 'Your running record of impact.'], ['Scope', 'How much of the system you own.']], know: ['Clear, early communication.', 'Writing PRs, tickets and docs.', 'Estimating with ranges.', 'Learning effectively.', 'Interviews and growth.'], mistakes: ['Staying silent when blocked.', 'Surprises on the deadline.'], next: `<p>See ` + L('curve-how', 'Your Learning Curve') + `.</p>` });
  OR('data-eng', 'Data Engineering', { what: `<p>Moving and shaping data for analytics, separate from the live product.</p>`, why: `<p>Business questions need years of data across systems, without slowing the app.</p>`, life: `<p>A shop's till (OLTP) vs the accountant's yearly books (OLAP).</p>`, terms: [['OLTP / OLAP', 'Transactions / analytics.'], ['ETL / ELT', 'Transform before / after loading.'], ['Fact / dimension', 'Events / descriptive tables.'], ['dbt', 'SQL models with tests.'], ['CDC', 'Streaming database changes.']], know: ['OLTP vs OLAP.', 'ETL vs ELT and pipeline sources.', 'Warehouses and star schemas.', 'dbt, orchestration and data quality.'], mistakes: ['Heavy reports on the production database.', 'Personal data copied unmasked into analytics.'], next: `<p>` + L('ml-basics-overview', 'Machine Learning Basics') + `.</p>` });
  OR('ml-basics', 'Machine Learning Basics', { what: `<p>Building models that learn patterns from data.</p>`, why: `<p>Some problems (fraud scores, routing, forecasting) are easier to learn from examples than to write as rules.</p>`, life: `<p>Learning to spot ripe mangoes by checking hundreds of them, not by reading a rule book.</p>`, terms: [['Feature / label', 'Input / answer.'], ['Training / inference', 'Learning / predicting.'], ['Precision / recall', 'Correct flags / caught cases.'], ['Overfitting', 'Memorising instead of learning.'], ['Drift', 'Real data changing over time.']], know: ['Types of ML.', 'The training and deployment workflow.', 'Metrics beyond accuracy.', 'MLOps basics.'], mistakes: ['Testing on training data.', 'Ignoring drift and fairness.'], next: `<p>` + L('desktop-overview', 'Desktop Apps') + `.</p>` });
  OR('desktop', 'Desktop Apps', { what: `<p>Packaging web apps as installable desktop applications.</p>`, why: `<p>Some users need offline work, OS integration or a dedicated app.</p>`, life: `<p>Putting your web shop inside its own branded building.</p>`, terms: [['Main process', 'Node side with OS access.'], ['Renderer', 'The web UI.'], ['IPC', 'Messages between them.'], ['Code signing', 'Proving who built the app.']], know: ['Electron vs Tauri.', 'Main, renderer, preload and IPC.', 'Security settings.', 'Packaging, signing and updates.'], mistakes: ['nodeIntegration in the renderer.', 'No auto-update for security fixes.'], next: `<p>` + L('systems-overview', 'Systems Programming') + `.</p>` });
  OR('systems', 'Systems Programming', { what: `<p>Writing low-level software with direct control over memory and performance.</p>`, why: `<p>The tools you use every day (runtimes, databases, bundlers) are built this way; knowing the basics explains their behaviour.</p>`, life: `<p>Building the car engine instead of driving the car.</p>`, terms: [['Stack / heap', 'Automatic / manual memory.'], ['Pointer', 'A memory address.'], ['Ownership', 'Rust\'s memory rule.'], ['WebAssembly', 'Portable compiled code for browsers and servers.']], know: ['Why low-level languages exist.', 'Stack, heap and pointers.', 'Rust ownership and borrowing.', 'What WebAssembly is.'], mistakes: ['Forgetting to free memory in C.', 'Assuming lower level always means faster in practice.'], next: `<p>` + L('gamedev-overview', 'Game Development') + `.</p>` });
  OR('gamedev', 'Game Development', { what: `<p>Building interactive real-time games.</p>`, why: `<p>A fun way to practise loops, maths, state machines and performance.</p>`, life: `<p>A flip-book: draw a slightly different picture many times a second.</p>`, terms: [['Game loop', 'Input, update, draw.'], ['Delta time', 'Seconds since last frame.'], ['Collision', 'Detecting overlaps.'], ['Engine', 'Framework for games.']], know: ['The game loop with delta time.', 'Core game concepts.', 'Engines and multiplayer basics.'], mistakes: ['Movement tied to frame rate.', 'Trusting the client in multiplayer.'], next: `<p>` + L('blockchain-overview', 'Blockchain Basics') + `.</p>` });
  OR('blockchain', 'Blockchain Basics', { what: `<p>Shared, append-only ledgers maintained by many computers.</p>`, why: `<p>They allow untrusting parties to agree on one record without a central operator, at a high cost in speed and complexity.</p>`, life: `<p>A notebook copied to every villager; changing a past page is obvious because every copy disagrees.</p>`, terms: [['Hash', 'A fingerprint of data.'], ['Consensus', 'How nodes agree on new blocks.'], ['Wallet', 'Holder of a private key.'], ['Smart contract', 'A program on the chain.']], know: ['How blocks chain with hashes.', 'Wallets and smart contracts.', 'When a blockchain is and isn\'t appropriate.'], mistakes: ['Using a blockchain where a database with audit logs would do.'], next: `<p>Back to the ` + L('roadmap', 'Roadmap') + `.</p>` });

  S['data-eng'] = [{ t: 'Production slows every morning at 9', s: 'A BI dashboard runs heavy queries directly on the production database when managers open it.', h: ['Point the dashboard at a read replica immediately.', 'Build a nightly ELT into a warehouse with pre-aggregated tables.', 'Block analytics users from the primary database.'] }];

  /* ---------- Learning Curve: place the newer topics on levels ---------- */
  function more(title, items) { return '<h3>' + title + '</h3><ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  E.curve = { more: {
    'level-1': more('Also at this level', ['How computers work: ' + L('cs-basics-overview', 'How Computers Work')]),
    'level-2': more('Also at this level', ['Algorithms and Big-O: ' + L('dsa-overview', 'Data Structures &amp; Algorithms'), 'How the browser renders: ' + L('browser-overview', 'How Browsers Work'), 'Clear communication and writing: ' + L('career-overview', 'Career &amp; Soft Skills')]),
    'level-3': more('Also at this level', ['React and Next.js: ' + L('react-overview', 'React') + ', ' + L('nextjs-overview', 'Next.js'), 'Real-time and PWAs: ' + L('realtime-overview', 'Real-Time Web') + ', ' + L('pwa-overview', 'PWAs'), 'State and UI systems: ' + L('ngrx-overview', 'NgRx') + ', ' + L('design-systems-overview', 'Design Systems'), 'More data stores: ' + L('nosql-overview', 'NoSQL') + ', ' + L('storage-overview', 'File &amp; Object Storage'), 'Background work: ' + L('jobs-overview', 'Background Jobs'), 'Other API styles: ' + L('graphql-overview', 'GraphQL &amp; gRPC'), 'Tenant-safe data: ' + L('multitenancy-overview', 'Multi-Tenant Data Design'), 'Email, notifications, payments: ' + L('email-payments-overview', 'Email, Notifications &amp; Payments'), 'AI features: ' + L('ai-llm-overview', 'AI &amp; LLM Features')]),
    'level-4': more('Also at this level', ['Event streaming: ' + L('kafka-overview', 'Kafka'), 'Edge and gateways: ' + L('api-gateway-overview', 'API Gateways'), 'Deep networking: ' + L('linux-net-overview', 'Linux Networking Internals'), 'GitOps and mesh: ' + L('argocd-overview', 'Argo CD') + ', ' + L('service-mesh-overview', 'Service Mesh'), 'Other clouds and cost: ' + L('aws-gcp-overview', 'AWS &amp; Google Cloud') + ', ' + L('finops-overview', 'FinOps'), 'Server configuration: ' + L('ansible-overview', 'Ansible'), 'Frontend architecture: ' + L('microfrontends-overview', 'Micro-Frontends') + ', ' + L('mobile-overview', 'Mobile Apps')]),
    'level-5': more('Also at this level', ['Career growth and mentoring: ' + L('career-overview', 'Career &amp; Soft Skills'), 'Breadth across fields: ' + L('data-eng-overview', 'Data Engineering') + ', ' + L('ml-basics-overview', 'Machine Learning') + ', ' + L('systems-overview', 'Systems Programming'), 'Other ecosystems: ' + L('other-langs-overview', 'Other Backend Languages') + ', ' + L('vue-svelte-overview', 'Vue &amp; Svelte')]),
    'self-check': more('More checks', ['Level 2: Can I spot an O(n²) loop and fix it with a Map?', 'Level 3: Can I explain when to use Kafka, RabbitMQ or a job queue?', 'Level 4: Can I trace why a pod can\'t reach a service, from DNS to network policy?', 'Level 5: Can I explain the trade-offs of shared tables vs database per tenant?']),
    'plan': '<p><b>Optional breadth (after month 12):</b> pick one of ' + L('data-eng-overview', 'Data Engineering') + ', ' + L('ml-basics-overview', 'Machine Learning') + ', ' + L('desktop-overview', 'Desktop Apps') + ', ' + L('systems-overview', 'Systems Programming') + ', ' + L('gamedev-overview', 'Game Development') + ' or ' + L('blockchain-overview', 'Blockchain') + ' each quarter, based on your interests and your team\'s needs.</p>'
  }};
})();
