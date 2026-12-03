(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ COMPUTER SCIENCE BASICS ================================ */
D['cs-basics'] = (D['cs-basics'] || []).concat([
{ after: 'binary', id: 'number-systems', t: 'Number Systems and Bitwise Operations',
  b: `<p>The same number can be written in different bases: decimal (base 10), <b>binary</b> (base 2, what hardware uses), <b>hexadecimal</b> (base 16, a compact way to write binary: one hex digit = 4 bits) and octal (base 8, Linux file permissions like <code>755</code>).</p>
<ul><li><b>Bitwise operators</b> work on individual bits: AND <code>&amp;</code>, OR <code>|</code>, XOR <code>^</code>, NOT <code>~</code>, shifts <code>&lt;&lt;</code> <code>&gt;&gt;</code>.</li><li><b>Bit flags</b> pack many yes/no settings into one number (permissions, feature flags).</li><li><b>Two's complement</b> is how computers store negative integers: flip all bits and add 1.</li></ul>`,
  ex: { l: 'js', c: `
const n = 202;
console.log("binary", n.toString(2), " hex", n.toString(16), " octal", n.toString(8));
console.log("back to decimal:", parseInt("11001010", 2), parseInt("ca", 16));

// Bit flags: one number holds several permissions
const READ = 0b100, WRITE = 0b010, EXEC = 0b001;
let perms = READ | WRITE;                    // 110 = 6
console.log("can write?", (perms & WRITE) !== 0, " can exec?", (perms & EXEC) !== 0);
perms |= EXEC; perms &= ~WRITE;              // add exec, remove write
console.log("now", perms.toString(2));        // 101 = r-x, like chmod 5

// Two's complement: how -5 looks in 8 bits
console.log("-5 as 8 bits:", ((-5) & 0xff).toString(2));` }, run: true },
{ after: 'number-systems', id: 'floats', t: 'Floating-Point Numbers and Money',
  b: `<p>Most languages store decimals as 64-bit <b>floating-point</b> numbers (IEEE 754). Many decimal fractions like 0.1 can't be stored exactly in binary, so tiny errors appear. JavaScript's <code>number</code> is always a float; integers are exact only up to 2<sup>53</sup> − 1.</p>
<ul><li>Never compare floats with <code>===</code> after arithmetic; compare with a small tolerance.</li><li>Store <b>money</b> as integer minor units (paise, cents) or use a decimal type (<code>NUMERIC</code> in Postgres), never floats.</li><li>Large ids (64-bit database ids) lose precision in JavaScript numbers: send them as strings or use <code>BigInt</code>.</li></ul>`,
  ex: { l: 'js', c: `
console.log(0.1 + 0.2);                          // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);                  // false
console.log(Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);   // true: compare with tolerance

const priceRupees = 1.10, qty = 3;
console.log("float total:", priceRupees * qty);  // 3.3000000000000003
const pricePaise = 110;
console.log("integer total:", (pricePaise * qty) / 100);   // 3.3
console.log("4.35 rupees in paise:", 4.35 * 100, "->", Math.round(4.35 * 100));   // round when converting

console.log(Number.MAX_SAFE_INTEGER);            // 9007199254740991
console.log(9007199254740993);                   // prints ...992: precision lost
console.log(9007199254740993n);                  // BigInt keeps it exact` }, run: true },
{ after: 'floats', id: 'unicode', t: 'Text: ASCII, Unicode and UTF-8',
  b: `<ul><li><b>ASCII</b> maps 128 characters (English letters, digits) to numbers.</li><li><b>Unicode</b> gives every character in every language (and emoji) a number called a <b>code point</b>.</li><li><b>UTF-8</b> stores code points as 1–4 bytes; it is the standard for the web, files and databases. ASCII text is valid UTF-8.</li><li>"Length" depends on what you count: bytes, UTF-16 code units (JavaScript's <code>.length</code>) or visible characters (<b>graphemes</b>).</li><li>Garbled text like <code>â€™</code> (<b>mojibake</b>) means bytes were decoded with the wrong encoding.</li><li>The same visible text can have different byte forms; <b>normalise</b> (<code>.normalize('NFC')</code>) before comparing.</li></ul>`,
  ex: { l: 'js', c: `
for (const s of ["A", "é", "₹", "😀", "नमस्ते"]) {
  const bytes = new TextEncoder().encode(s);
  console.log(s, " code point U+" + s.codePointAt(0).toString(16).toUpperCase(),
    " utf8 bytes:", bytes.length, " .length:", s.length,
    " graphemes:", [...new Intl.Segmenter().segment(s)].length);
}
const a = "caf\\u00e9", b = "cafe\\u0301";        // two ways to write "café"
console.log(a === b, a.normalize("NFC") === b.normalize("NFC"));` }, run: true },
{ after: 'cpu-memory', id: 'latency', t: 'Latency Numbers Every Developer Should Know',
  b: `<p>Rough orders of magnitude explain why caches, batching and fewer network calls matter so much.</p>
<div class="tw"><table><tr><th>Operation</th><th>Approximate time</th><th>Scaled: if 1 ns were 1 second</th></tr>
<tr><td>CPU L1 cache read</td><td>1 ns</td><td>1 second</td></tr>
<tr><td>Main memory (RAM) read</td><td>100 ns</td><td>under 2 minutes</td></tr>
<tr><td>Read 1 MB from RAM</td><td>~10 µs</td><td>about 3 hours</td></tr>
<tr><td>SSD random read</td><td>~100 µs</td><td>about a day</td></tr>
<tr><td>Round trip inside a data centre</td><td>~0.5 ms</td><td>about 6 days</td></tr>
<tr><td>Read 1 MB from SSD</td><td>~1 ms</td><td>about 12 days</td></tr>
<tr><td>Round trip Mumbai ↔ Europe</td><td>~120 ms</td><td>almost 4 years</td></tr></table></div>
<p>So one database query over the network costs as much as millions of in-memory operations: a loop that makes one query per item (N+1) is slow even when each query is "fast".</p>` },
{ after: 'os', id: 'memory-model', t: 'How a Program Runs: Call Stack, Heap and Garbage Collection',
  b: `<ul><li>Each function call pushes a <b>stack frame</b> (its local variables and where to return). Returning pops it.</li><li>Too-deep recursion overflows the stack: <code>RangeError: Maximum call stack size exceeded</code>.</li><li>Objects live on the <b>heap</b>. A <b>garbage collector</b> frees objects nothing references any more.</li><li>Memory leaks in GC languages come from references you forgot about (global caches, listeners, timers).</li><li>Languages without GC (C, Rust) free memory explicitly or through ownership rules.</li></ul>`,
  ex: { l: 'js', c: `
function depth(n) { try { return depth(n + 1); } catch (e) { return n; } }
console.log("max recursion depth here ≈", depth(0));

function a() { b(); } function b() { c(); } function c() { console.log(new Error("where am I?").stack.split("\\n").slice(1, 4).join("\\n")); }
a();                                            // the call stack, innermost first` }, run: true },
{ after: 'concurrency', id: 'time', t: 'Time, Clocks and Time Zones',
  b: `<ul><li>Store and transmit time in <b>UTC</b> (ISO 8601: <code>2026-12-03T10:30:00Z</code>); convert to the user's time zone only for display.</li><li><b>Unix time</b> counts seconds (or ms in JavaScript) since 1970-01-01 UTC.</li><li>Time zones have rules that change (daylight saving): use zone names like <code>Asia/Kolkata</code>, not fixed offsets.</li><li>Wall clocks can jump (NTP corrections); measure durations with a <b>monotonic</b> clock (<code>performance.now()</code>).</li><li>Different machines' clocks disagree slightly: don't rely on timestamps alone to order events across servers.</li></ul>`,
  ex: { l: 'js', c: `
const t = new Date("2026-12-03T10:30:00Z");
console.log("UTC:     ", t.toISOString());
console.log("unix ms: ", t.getTime());
for (const tz of ["Asia/Kolkata", "Europe/London", "America/New_York", "Asia/Tokyo"])
  console.log(tz.padEnd(18), new Intl.DateTimeFormat("en-GB", { timeZone: tz, dateStyle: "medium", timeStyle: "short" }).format(t));
const start = performance.now(); for (let i = 0; i < 1e6; i++); console.log("loop took", (performance.now() - start).toFixed(2), "ms (monotonic)");` }, run: true },
{ after: 'network-layers', id: 'hashing-crypto', t: 'Hashing, Encryption and Signatures',
  b: `<div class="tw"><table><tr><th>Tool</th><th>Reversible?</th><th>Used for</th></tr>
<tr><td><b>Hash</b> (SHA-256)</td><td>No; same input → same output</td><td>Checksums, cache keys, content addresses, deduplication</td></tr>
<tr><td><b>Password hash</b> (bcrypt, argon2)</td><td>No; deliberately slow, salted</td><td>Storing passwords</td></tr>
<tr><td><b>Symmetric encryption</b> (AES)</td><td>Yes, with the same key</td><td>Encrypting data at rest, TLS traffic</td></tr>
<tr><td><b>Asymmetric encryption</b> (RSA, elliptic curve)</td><td>Yes, private key decrypts what public key encrypted</td><td>Key exchange, TLS handshakes</td></tr>
<tr><td><b>Signature</b></td><td>Verifies, doesn't hide</td><td>JWTs, signed commits and images, webhooks (HMAC)</td></tr></table></div>
<p>Encoding (Base64) is none of these: anyone can decode it.</p>`,
  ex: { l: 'js', c: `
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
(async () => {
  console.log(await sha256("hello"));
  console.log(await sha256("hello!"));           // one character changes everything
  console.log("base64 is not encryption:", btoa("password123"), "->", atob(btoa("password123")));
})();` }, run: true },
{ after: 'compilers', id: 'abstraction', t: 'Abstraction Layers: From Transistors to Your App',
  b: `<ol class="flow"><li><span><b>Hardware</b>: transistors form logic gates, which form the CPU and memory.</span></li><li><span><b>Machine code</b>: the CPU's instructions (x86, ARM).</span></li><li><span><b>Operating system</b>: processes, memory, files, network (Linux, macOS, Windows).</span></li><li><span><b>Runtime / VM</b>: V8 for JavaScript, the JVM, .NET.</span></li><li><span><b>Language and libraries</b>: TypeScript, frameworks like Angular and NestJS.</span></li><li><span><b>Containers and orchestration</b>: Docker images run as processes; Kubernetes schedules them across machines.</span></li><li><span><b>Your application</b>.</span></li></ol>
<p>Each layer hides the one below. When something is strange (slow, flaky, out of memory), the cause is often one layer down: understanding the layers is what makes debugging possible.</p>` },
{ after: '$end', id: 'checklist', t: 'Computer Science Basics Concept Checklist',
  b: checklist('cs-basics', [
    ['Data', [['Bits, bytes, encoding', 'binary', 'Bits & Bytes'], ['Binary, hex, octal, bitwise, two’s complement', 'number-systems', 'Number Systems'], ['Floating point, money, big integers', 'floats', 'Floats'], ['ASCII, Unicode, UTF-8, normalisation', 'unicode', 'Text']]],
    ['Machines', [['CPU, memory, storage', 'cpu-memory', 'CPU & Memory'], ['Latency numbers', 'latency', 'Latency'], ['Operating systems, processes, threads', 'os', 'OS'], ['Call stack, heap, garbage collection', 'memory-model', 'Memory Model'], ['Concurrency and race conditions', 'concurrency', 'Concurrency'], ['Time, clocks, time zones', 'time', 'Time']]],
    ['Systems', [['Network layers', 'network-layers', 'Networks'], ['Hashing, encryption, signatures', 'hashing-crypto', 'Crypto Basics'], ['Compilers, interpreters, runtimes', 'compilers', 'Compilers'], ['Abstraction layers', 'abstraction', 'Layers']]]
  ]) }
]);

/* ================================ ALGORITHMS & DATA STRUCTURES ================================ */
D.dsa = (D.dsa || []).concat([
{ after: 'arrays-strings', id: 'two-pointers', t: 'Two Pointers and Sliding Window',
  b: `<p>Two common patterns turn O(n²) array problems into O(n):</p>
<ul><li><b>Two pointers</b>: one index from each end (on sorted data), moving inward.</li><li><b>Sliding window</b>: a range [left, right] that grows on the right and shrinks on the left, keeping a running total or count.</li></ul>`,
  ex: { l: 'js', c: `
// Two pointers: does a sorted list contain two amounts that add up to a target?
function pairSum(sorted, target) {
  let i = 0, j = sorted.length - 1;
  while (i < j) {
    const s = sorted[i] + sorted[j];
    if (s === target) return [sorted[i], sorted[j]];
    s < target ? i++ : j--;
  }
  return null;
}
console.log(pairSum([100, 250, 400, 600, 750], 1000));   // [250, 750]

// Sliding window: busiest 5-minute stretch in per-minute request counts
function busiest(counts, k) {
  let sum = 0, best = 0, at = 0;
  for (let r = 0; r < counts.length; r++) {
    sum += counts[r];
    if (r >= k) sum -= counts[r - k];
    if (r >= k - 1 && sum > best) { best = sum; at = r - k + 1; }
  }
  return { start: at, total: best };
}
console.log(busiest([3, 8, 2, 9, 12, 15, 4, 1, 7, 20, 18, 2], 5));` }, run: true },
{ after: 'stack-queue', id: 'heap', t: 'Heaps and Priority Queues (Build One)',
  b: `<p>A <b>heap</b> keeps the smallest (or largest) item at the top: add and remove-top are O(log n). It powers priority queues, schedulers (next timer due), "top K" queries and Dijkstra's shortest path.</p>`,
  ex: { l: 'js', c: `
class MinHeap {
  constructor(key = x => x) { this.a = []; this.key = key; }
  get size() { return this.a.length; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (this.key(a[p]) <= this.key(a[i])) break; [a[p], a[i]] = [a[i], a[p]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last; let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < a.length && this.key(a[l]) < this.key(a[m])) m = l;
        if (r < a.length && this.key(a[r]) < this.key(a[m])) m = r;
        if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
}
const timers = new MinHeap(t => t.dueAt);
[{ job: "reminder", dueAt: 900 }, { job: "escalate", dueAt: 300 }, { job: "cleanup", dueAt: 1200 }, { job: "sla-check", dueAt: 450 }]
  .forEach(t => timers.push(t));
while (timers.size) console.log(timers.pop());` }, run: true },
{ after: 'hash', id: 'lru', t: 'Design an LRU Cache',
  b: `<p>A <b>Least Recently Used</b> cache keeps a fixed number of items and evicts the one unused for longest. A JavaScript <code>Map</code> remembers insertion order, so deleting and re-inserting a key on each read moves it to the "newest" end: get and set are O(1).</p>`,
  ex: { l: 'js', c: `
class LRU {
  constructor(limit) { this.limit = limit; this.m = new Map(); }
  get(k) { if (!this.m.has(k)) return undefined; const v = this.m.get(k); this.m.delete(k); this.m.set(k, v); return v; }
  set(k, v) {
    this.m.delete(k); this.m.set(k, v);
    if (this.m.size > this.limit) this.m.delete(this.m.keys().next().value);   // oldest
  }
}
const cache = new LRU(3);
cache.set("org-a", 1); cache.set("org-b", 2); cache.set("org-c", 3);
cache.get("org-a");                  // org-a is now most recent
cache.set("org-d", 4);               // evicts org-b (least recently used)
console.log([...cache.m.keys()]);    // ["org-c", "org-a", "org-d"]` }, run: true },
{ after: 'trees', id: 'trie', t: 'Tries for Prefix Search',
  b: `<p>A <b>trie</b> stores strings letter by letter in a tree, so all words with a prefix share a branch. Lookups depend on the length of the word, not the number of words: ideal for autocomplete and routing tables.</p>`,
  ex: { l: 'js', c: `
class Trie {
  constructor() { this.root = {}; }
  add(word) { let n = this.root; for (const ch of word) n = n[ch] ??= {}; n.end = true; }
  withPrefix(prefix, limit = 5) {
    let n = this.root; for (const ch of prefix) { n = n[ch]; if (!n) return []; }
    const out = [];
    (function walk(node, acc) {
      if (out.length >= limit) return;
      if (node.end) out.push(acc);
      for (const ch of Object.keys(node).sort()) if (ch !== "end") walk(node[ch], acc + ch);
    })(n, prefix);
    return out;
  }
}
const t = new Trie();
["deploy", "deployment", "depends_on", "describe", "delete", "docker", "dockerfile", "dns"].forEach(w => t.add(w));
console.log(t.withPrefix("de"));
console.log(t.withPrefix("dock"));` }, run: true },
{ after: 'graphs', id: 'topo-sort', t: 'Topological Sort: Ordering Dependencies',
  b: `<p>When tasks depend on each other (build steps, database migrations, package installs, workflow nodes), a <b>topological sort</b> gives an order where every task comes after its dependencies. If no order exists, there is a <b>cycle</b>.</p>`,
  ex: { l: 'js', c: `
function topoSort(deps) {               // deps: { task: [tasks it needs first] }
  const indeg = {}, users = {};
  for (const [t, needs] of Object.entries(deps)) {
    indeg[t] ??= 0;
    for (const n of needs) { indeg[n] ??= 0; indeg[t]++; (users[n] ??= []).push(t); }
  }
  const ready = Object.keys(indeg).filter(t => indeg[t] === 0), order = [];
  while (ready.length) {
    const t = ready.shift(); order.push(t);
    for (const u of users[t] || []) if (--indeg[u] === 0) ready.push(u);
  }
  if (order.length < Object.keys(indeg).length) throw new Error("cycle detected");
  return order;
}
console.log(topoSort({ api: ["db", "queue"], worker: ["queue", "db"], frontend: ["api"], db: [], queue: [] }));
try { topoSort({ a: ["b"], b: ["c"], c: ["a"] }); } catch (e) { console.log(e.message); }` }, run: true },
{ after: 'topo-sort', id: 'dijkstra', t: 'Shortest Paths: Dijkstra',
  b: `<p>BFS finds the fewest hops; when edges have <b>weights</b> (distance, latency, cost), <b>Dijkstra's algorithm</b> finds the cheapest path by always expanding the closest unvisited node (a priority queue makes it O(E log V)). It needs non-negative weights.</p>`,
  ex: { l: 'js', c: `
function dijkstra(graph, start) {
  const dist = { [start]: 0 }, prev = {}, done = new Set();
  const queue = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);            // simple; use a heap for big graphs
    const [d, u] = queue.shift();
    if (done.has(u)) continue; done.add(u);
    for (const [v, w] of Object.entries(graph[u] || {})) {
      if (d + w < (dist[v] ?? Infinity)) { dist[v] = d + w; prev[v] = u; queue.push([dist[v], v]); }
    }
  }
  return { dist, prev };
}
// latency in ms between regions
const g = { mumbai: { singapore: 60, frankfurt: 110 }, singapore: { tokyo: 70, frankfurt: 160 }, frankfurt: { virginia: 90 }, tokyo: { virginia: 150 } };
const { dist, prev } = dijkstra(g, "mumbai");
const path = []; for (let n = "virginia"; n; n = prev[n]) path.unshift(n);
console.log(dist);
console.log("best route:", path.join(" -> "), dist.virginia + "ms");` }, run: true },
{ after: 'dijkstra', id: 'union-find', t: 'Union-Find: Grouping Connected Things',
  b: `<p><b>Union-find</b> (disjoint set) tracks which items belong to the same group as you merge them, in near-constant time. Uses: finding duplicate customer records linked by shared email or phone, network connectivity, clustering.</p>`,
  ex: { l: 'js', c: `
const parent = {};
const find = x => (parent[x] ??= x) === x ? x : (parent[x] = find(parent[x]));
const union = (a, b) => { parent[find(a)] = find(b); };

// records that share an email or phone belong to the same customer
const links = [["rec1", "rec4"], ["rec2", "rec3"], ["rec4", "rec7"], ["rec5", "rec6"], ["rec3", "rec8"]];
links.forEach(([a, b]) => union(a, b));
const groups = {};
for (const r of ["rec1", "rec2", "rec3", "rec4", "rec5", "rec6", "rec7", "rec8", "rec9"]) (groups[find(r)] ??= []).push(r);
console.log(Object.values(groups));` }, run: true },
{ after: 'sorting-searching', id: 'binary-search-deep', t: 'Binary Search Variations',
  b: `<p>Binary search halves the search space each step: O(log n). Beyond "is it there?", the useful variants find the <b>first position</b> where a condition becomes true: first item ≥ x (lower bound), first failing version (like <code>git bisect</code>), or the smallest capacity that works.</p>`,
  ex: { l: 'js', c: `
// first index where pred(i) is true, assuming false...false true...true
function firstTrue(lo, hi, pred) {
  while (lo < hi) { const mid = (lo + hi) >> 1; pred(mid) ? hi = mid : lo = mid + 1; }
  return lo;
}
const sorted = [3, 7, 7, 7, 12, 19, 25];
console.log("lower bound of 7:", firstTrue(0, sorted.length, i => sorted[i] >= 7));   // 1
console.log("insert 20 at:", firstTrue(0, sorted.length, i => sorted[i] >= 20));      // 6

// like git bisect: versions 1..100, bug introduced in version 73
const isBroken = v => v >= 73;
console.log("first broken version:", firstTrue(1, 100, isBroken));

// smallest number of workers that finishes 10 jobs of these sizes within 30 minutes each
const jobs = [12, 7, 19, 4, 22, 9, 15, 3, 11, 8];
const fits = w => { const loads = Array(w).fill(0); [...jobs].sort((a, b) => b - a).forEach(j => { loads[loads.indexOf(Math.min(...loads))] += j; }); return Math.max(...loads) <= 30; };
console.log("workers needed:", firstTrue(1, jobs.length, fits));` }, run: true },
{ after: 'recursion-dp', id: 'backtracking', t: 'Backtracking: Trying All Options',
  b: `<p><b>Backtracking</b> builds a solution step by step and undoes a step when it can't lead anywhere. It explores combinations, permutations and constraint puzzles (scheduling, sudoku). Prune early to stay fast.</p>`,
  ex: { l: 'js', c: `
// pick reviewers so that every required skill is covered, with as few people as possible
const people = { asha: ["angular", "css"], ravi: ["nestjs", "postgres"], meera: ["k8s", "helm", "docker"], john: ["angular", "nestjs"], lin: ["postgres", "k8s"] };
const need = ["angular", "nestjs", "postgres", "k8s"];
let best = null;
function search(i, chosen, covered) {
  if (best && chosen.length >= best.length) return;                 // prune
  if (need.every(s => covered.has(s))) { best = [...chosen]; return; }
  const names = Object.keys(people);
  if (i === names.length) return;
  const who = names[i];
  chosen.push(who); search(i + 1, chosen, new Set([...covered, ...people[who]])); chosen.pop();   // take
  search(i + 1, chosen, covered);                                                                    // skip
}
search(0, [], new Set());
console.log("smallest team:", best);` }, run: true },
{ after: 'backtracking', id: 'greedy-intervals', t: 'Greedy Algorithms and Intervals',
  b: `<p>A <b>greedy</b> algorithm makes the best local choice at each step. It's fast but only correct for some problems, so check it. Interval problems are a classic greedy area: merging overlapping time ranges, finding free slots, booking rooms.</p>`,
  ex: { l: 'js', c: `
// merge overlapping maintenance windows (minutes from midnight)
function merge(ranges) {
  const out = [];
  for (const [s, e] of [...ranges].sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    if (last && s <= last[1]) last[1] = Math.max(last[1], e); else out.push([s, e]);
  }
  return out;
}
console.log(merge([[60, 120], [100, 180], [300, 330], [320, 400], [10, 30]]));

// minimum meeting rooms needed (sweep over start/end events)
function rooms(meetings) {
  const ev = meetings.flatMap(([s, e]) => [[s, 1], [e, -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, max = 0; for (const [, d] of ev) max = Math.max(max, cur += d); return max;
}
console.log("rooms:", rooms([[9, 10], [9.5, 11], [10, 12], [11, 12.5], [9, 9.5]]));` }, run: true },
{ after: '$end', id: 'checklist', t: 'Algorithms & Data Structures Concept Checklist',
  b: checklist('dsa', [
    ['Foundations', [['Big-O', 'big-o', 'Big-O'], ['Arrays and strings', 'arrays-strings', 'Arrays'], ['Two pointers, sliding window', 'two-pointers', 'Two Pointers'], ['Hash maps and sets', 'hash', 'Hashing'], ['LRU cache design', 'lru', 'LRU'], ['Stacks, queues', 'stack-queue', 'Stacks & Queues'], ['Heaps and priority queues', 'heap', 'Heaps'], ['Linked lists', 'linked-lists', 'Linked Lists']]],
    ['Trees and graphs', [['Trees and BSTs', 'trees', 'Trees'], ['Tries', 'trie', 'Tries'], ['BFS and DFS', 'graphs', 'Graphs'], ['Topological sort and cycles', 'topo-sort', 'Topo Sort'], ['Dijkstra shortest paths', 'dijkstra', 'Dijkstra'], ['Union-find', 'union-find', 'Union-Find']]],
    ['Techniques', [['Sorting and binary search', 'sorting-searching', 'Sorting'], ['Binary search variations', 'binary-search-deep', 'Binary Search+'], ['Recursion and dynamic programming', 'recursion-dp', 'DP'], ['Backtracking', 'backtracking', 'Backtracking'], ['Greedy and intervals', 'greedy-intervals', 'Greedy'], ['Interview method', 'interview', 'Interviews']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
