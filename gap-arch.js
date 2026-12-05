/* gap-arch.js: lessons that complete patterns, system-design, architecture, performance, security, devsecops, sre, lead, career, cs-basics, dsa (round 4 audit, Dec 2026). */
(function (D) {
function add(topic, lessons) { D[topic] = (D[topic] || []).concat(lessons); }
/* ================================ SYSTEM DESIGN ================================ */
add('system-design', [
{ after: 'data-scaling', id: 'replication', t: 'Replication: Leader-Follower, Multi-Leader, Leaderless and Quorums',
  b: `<p><b>Replication</b> keeps copies of the same data on several machines. You do it for three reasons: survive a machine dying (availability), serve more reads (scale), and put data near users (latency). There are three main designs.</p>
<div class="tw"><table><tr><th>Design</th><th>How writes work</th><th>Good for</th><th>Watch out for</th></tr>
<tr><td><b>Leader-follower</b> (primary-replica)</td><td>All writes go to one leader; followers copy its log</td><td>Postgres, MySQL, MongoDB, Redis. Most apps.</td><td>Replication lag; failover must pick a new leader safely</td></tr>
<tr><td><b>Multi-leader</b></td><td>Several leaders accept writes (often one per region) and sync with each other</td><td>Multi-region writes, offline-first apps</td><td>Write conflicts: two regions change the same row</td></tr>
<tr><td><b>Leaderless</b></td><td>Client writes to several nodes at once and reads from several</td><td>Cassandra, DynamoDB-style stores, ScyllaDB</td><td>You tune consistency per request with quorums</td></tr></table></div>
<h3>Synchronous vs asynchronous</h3>
<ul><li><b>Synchronous</b>: the leader waits until a follower confirms. No data loss on failover, but every write is as slow as the slowest replica.</li><li><b>Asynchronous</b>: the leader confirms at once. Fast, but if it dies, the last few writes may be lost.</li><li>Most production setups use one synchronous replica and the rest asynchronous ("semi-synchronous").</li></ul>
<h3>Replication lag and the bugs it causes</h3>
<p>A follower is usually milliseconds behind, but under load it can be seconds or minutes behind. Typical bugs: a user saves a profile, the next page reads from a replica and shows the old value. Fixes: read your own writes from the leader for a short time, or pass the write's log position and wait until the replica has reached it.</p>
<h3>Quorums (leaderless)</h3>
<p>With <b>N</b> copies, a write must succeed on <b>W</b> nodes and a read asks <b>R</b> nodes. If <b>R + W &gt; N</b>, every read set overlaps every write set, so at least one node returns the newest value. Typical: N = 3, W = 2, R = 2. Lower W or R for speed when stale data is acceptable.</p>
<h3>Failover and split brain</h3>
<p>When the leader dies, a new one is promoted (automatically by tools like Patroni, or by the cloud service). The danger is <b>split brain</b>: the old leader comes back and still thinks it is leader, so two nodes accept writes. Prevent it with a consensus system that decides who leads, plus <b>fencing</b> (the old leader's writes are rejected).</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Treating replicas as backups. A <code>DELETE</code> is replicated too; you still need backups.</li><li>Sending reads to replicas without thinking about lag.</li><li>Choosing multi-leader without a conflict strategy (last-write-wins silently loses data).</li></ul></div>`,
  ex: { l: 'js', c: `
// Leaderless quorum: N=3 replicas. Does a read see the latest write?
function simulate(N, W, R, trials) {
  let stale = 0;
  for (let t = 0; t < trials; t++) {
    const version = Array(N).fill(1);            // all replicas hold v1
    const order = [...Array(N).keys()].sort(() => Math.sin(t * 7 + order0++) );
    order.slice(0, W).forEach(i => version[i] = 2); // write v2 reaches W replicas
    const readFrom = [...Array(N).keys()].sort(() => Math.cos(t * 3 + order0++));
    const newest = Math.max(...readFrom.slice(0, R).map(i => version[i]));
    if (newest < 2) stale++;
  }
  return stale;
}
let order0 = 0;
for (const [W, R] of [[1, 1], [2, 1], [2, 2], [3, 1]]) {
  const s = simulate(3, W, R, 1000);
  console.log("N=3 W=" + W + " R=" + R + "  R+W>N: " + (R + W > 3) + "  stale reads: " + s + "/1000");
}` }, run: true },
{ after: 'replication', id: 'consensus', t: 'Leader Election, Consensus, Gossip and Two-Phase Commit',
  b: `<p>Many systems need machines to <b>agree</b> on something: who is the leader, which config is current, whether a transaction committed. This lesson covers the tools you will meet.</p>
<h3>Leader election</h3>
<p>One node is chosen to do a job alone (run the scheduler, accept writes, own a partition). Common ways:</p>
<ul><li><b>Lease in a coordination service</b>: nodes try to create a key in etcd, ZooKeeper or Consul with a time-to-live. The winner is leader and must renew the lease; if it stops, the key expires and another node wins. Kubernetes controllers use Lease objects this way.</li><li><b>Database lock</b>: <code>pg_try_advisory_lock</code> or a row with an expiry. Fine for small systems.</li><li><b>Consensus algorithm</b>: Raft and Paxos elect a leader as part of the protocol.</li></ul>
<p>Always use <b>fencing tokens</b>: each new leader gets a higher number, and storage rejects writes carrying an older number. A paused old leader (long GC, network blip) then cannot corrupt data.</p>
<h3>Consensus: Raft in one paragraph</h3>
<p>Raft keeps a replicated log on an odd number of nodes (3 or 5). Nodes are followers until they stop hearing heartbeats, then one becomes a candidate and asks for votes; a majority makes it leader for a numbered <b>term</b>. The leader appends commands to its log and a command is <b>committed</b> once a majority stored it. With 5 nodes you survive 2 failures. etcd, Consul, CockroachDB, and Kafka's KRaft mode use Raft. You almost never write it yourself: you use a system built on it.</p>
<h3>Gossip protocols</h3>
<p>In <b>gossip</b>, each node periodically tells a few random peers what it knows (membership, health, versions). News spreads like a rumour: in about log(N) rounds everyone knows. It scales to thousands of nodes and has no single point of failure, but is eventually consistent. Used by Cassandra, Consul (Serf/SWIM) and Redis Cluster for failure detection.</p>
<h3>Two-phase commit (2PC)</h3>
<p>2PC makes several databases commit together. A coordinator asks every participant to <b>prepare</b> (lock and promise), then tells all to <b>commit</b> if everyone said yes, or <b>abort</b>. Downside: if the coordinator dies after prepare, participants hold locks and wait. That is why microservices prefer <a href="#architecture-sagas">sagas</a>; 2PC still lives inside distributed databases and XA transactions.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Running 2 or 4 consensus nodes. An even count adds no failure tolerance; use 3 or 5.</li><li>Leader election without fencing.</li><li>Building your own consensus instead of using etcd, ZooKeeper or a managed lock.</li></ul></div>`,
  ex: { l: 'js', c: `
// Gossip: how many rounds until every node knows a piece of news?
let seed = 42;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function gossipRounds(n, fanout) {
  const knows = new Set([0]);
  let rounds = 0;
  while (knows.size < n) {
    rounds++;
    for (const node of [...knows]) {
      for (let k = 0; k < fanout; k++) knows.add(Math.floor(rand() * n));
    }
  }
  return rounds;
}
for (const n of [10, 100, 1000, 10000]) {
  console.log(n + " nodes, fanout 2: everyone knows after " + gossipRounds(n, 2) + " rounds (log2 n = " + Math.log2(n).toFixed(1) + ")");
}` }, run: true },
{ after: 'consistency-models', id: 'logical-clocks', t: 'Ordering Events: Lamport Clocks and Vector Clocks',
  b: `<p>Machines' wall clocks drift by milliseconds or more, so "which write came first?" cannot be answered by timestamps alone. <b>Logical clocks</b> order events by cause and effect instead.</p>
<h3>Lamport clocks</h3>
<ul><li>Each node keeps a counter. Before each event it adds 1.</li><li>Every message carries the counter. On receive: <code>counter = max(mine, received) + 1</code>.</li><li>Guarantee: if A caused B, then <code>L(A) &lt; L(B)</code>. But a smaller number does not prove causation.</li><li>Use: a total order for events (tie-break by node id), e.g. ordering log entries.</li></ul>
<h3>Vector clocks</h3>
<ul><li>Each node keeps one counter <b>per node</b>: <code>{A:2, B:1, C:0}</code>.</li><li>Compare two vectors: if every entry of X ≤ Y, X happened before Y. If neither is ≤ the other, the events were <b>concurrent</b>: a real conflict.</li><li>Use: detecting conflicting writes in multi-leader or leaderless stores (Dynamo-style systems, CRDT libraries), so you can merge instead of silently overwriting.</li></ul>
<h3>What real systems do</h3>
<div class="tw"><table><tr><th>Approach</th><th>Used in</th></tr>
<tr><td>Version number per row (optimistic locking)</td><td>Most apps: <code>UPDATE ... WHERE version = 7</code></td></tr>
<tr><td>Hybrid logical clocks (wall clock + counter)</td><td>CockroachDB, YugabyteDB, MongoDB</td></tr>
<tr><td>Tightly bounded atomic clocks</td><td>Google Spanner (TrueTime)</td></tr>
<tr><td>Vector clocks / version vectors</td><td>Riak, CRDT libraries such as Automerge and Yjs</td></tr></table></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Last-write-wins with wall clocks: the node with the fast clock always wins and real updates vanish.</li><li>Thinking a Lamport timestamp proves causation. Only vector clocks detect concurrency.</li></ul></div>`,
  ex: { l: 'js', c: `
// Vector clocks: detect whether two edits conflict
const inc = (vc, node) => ({ ...vc, [node]: (vc[node] || 0) + 1 });
const merge = (a, b) => { const r = { ...a }; for (const k in b) r[k] = Math.max(r[k] || 0, b[k]); return r; };
function compare(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let aLess = false, bLess = false;
  for (const k of keys) { if ((a[k] || 0) < (b[k] || 0)) aLess = true; if ((a[k] || 0) > (b[k] || 0)) bLess = true; }
  return aLess && bLess ? "CONCURRENT (conflict)" : aLess ? "a happened before b" : bLess ? "b happened before a" : "same";
}
let v0 = inc({}, "phone");               // phone edits the note
let laptop = inc(merge({}, v0), "laptop"); // laptop synced, then edited
let tablet = inc(v0, "tablet");            // tablet edited without seeing laptop's change
console.log("v0 vs laptop:", compare(v0, laptop));
console.log("laptop vs tablet:", compare(laptop, tablet));
console.log("merged clock after resolving:", JSON.stringify(inc(merge(laptop, tablet), "laptop")));` }, run: true },
{ after: 'building-blocks', id: 'probabilistic', t: 'Probabilistic Data Structures: Bloom Filters, HyperLogLog, Count-Min Sketch',
  b: `<p>At large scale, exact answers can cost gigabytes. <b>Probabilistic structures</b> give answers that are "almost right" in kilobytes. They appear in databases, CDNs, analytics and system design interviews.</p>
<div class="tw"><table><tr><th>Structure</th><th>Question it answers</th><th>Error</th><th>Real uses</th></tr>
<tr><td><b>Bloom filter</b></td><td>"Have I possibly seen X?"</td><td>False positives, never false negatives</td><td>Cassandra/RocksDB skip disk reads for missing keys; "username taken?" pre-check; crawler "URL seen?"</td></tr>
<tr><td><b>HyperLogLog</b></td><td>"How many distinct items?"</td><td>About 1% with 12 KB</td><td>Unique visitors (<code>PFADD</code>/<code>PFCOUNT</code> in Redis), distinct counts in BigQuery and Postgres extensions</td></tr>
<tr><td><b>Count-Min Sketch</b></td><td>"How often did X appear?"</td><td>Over-counts, never under-counts</td><td>Heavy hitters, trending hashtags, rate-limit hot keys</td></tr>
<tr><td><b>Cuckoo filter</b></td><td>Like Bloom, but supports delete</td><td>False positives</td><td>RedisBloom module</td></tr></table></div>
<h3>How a Bloom filter works</h3>
<ol class="flow"><li><span>Make a bit array of m bits, all 0, and choose k hash functions.</span></li><li><span><b>Add</b> X: compute k hashes and set those k bits to 1.</span></li><li><span><b>Check</b> X: if any of its k bits is 0, X was definitely never added. If all are 1, X was <i>probably</i> added (other items may have set those bits).</span></li></ol>
<p>Rule of thumb: about 10 bits per item with 7 hash functions gives roughly a 1% false-positive rate. You cannot remove items (bits are shared), and the error rises if you add more items than planned.</p>
<div class="life"><b>Real-life example</b><p>A guest list check at a door that says "definitely not on the list" or "maybe on the list, check the full book". Most strangers are turned away instantly; only "maybe" cases cost a slow lookup.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Using a Bloom filter where a false positive causes harm (e.g. refusing a legitimate payment). Use it only to skip work.</li><li>Not sizing it for the expected item count.</li></ul></div>`,
  ex: { l: 'js', c: `
class BloomFilter {
  constructor(bits, hashes) { this.m = bits; this.k = hashes; this.bits = new Uint8Array(bits); }
  hash(str, seed) {
    let h = 2166136261 ^ seed;
    for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) % this.m;
  }
  add(s) { for (let i = 0; i < this.k; i++) this.bits[this.hash(s, i * 0x9e3779b9)] = 1; }
  mightHave(s) { for (let i = 0; i < this.k; i++) if (!this.bits[this.hash(s, i * 0x9e3779b9)]) return false; return true; }
}
const bf = new BloomFilter(10000, 7);           // ~10 bits per item for 1,000 items
for (let i = 0; i < 1000; i++) bf.add("user" + i);
console.log("user5 ->", bf.mightHave("user5"), " (added, always true)");
let fp = 0;
for (let i = 0; i < 10000; i++) if (bf.mightHave("stranger" + i)) fp++;
console.log("false positives:", fp, "of 10000 =", (fp / 100).toFixed(2) + "%");
console.log("memory: 10,000 bits = " + (10000 / 8 / 1024).toFixed(2) + " KB (stored as bytes here for clarity)");` }, run: true },
{ after: 'probabilistic', id: 'geospatial', t: 'Geospatial Indexing: Geohash, Quadtrees and H3',
  b: `<p>"Find drivers within 2 km" or "restaurants near me" cannot use a normal index on latitude and longitude well, because nearness needs both at once. Geospatial indexes turn 2D positions into something easy to search.</p>
<h3>Geohash</h3>
<p>A <b>geohash</b> splits the world in half again and again (longitude, then latitude, alternating) and writes the result as a base-32 string. Each extra character makes the cell about 32 times smaller. Nearby places usually share a prefix, so "everything starting with <code>tdr1w</code>" is a simple string-prefix query any database or Redis can run.</p>
<div class="tw"><table><tr><th>Length</th><th>Cell size (approx.)</th></tr>
<tr><td>4</td><td>39 km × 20 km</td></tr><tr><td>5</td><td>4.9 km × 4.9 km</td></tr><tr><td>6</td><td>1.2 km × 0.6 km</td></tr><tr><td>7</td><td>153 m × 153 m</td></tr></table></div>
<p>Edge problem: two points 10 m apart can sit on either side of a cell border and share no prefix. So always search the cell <b>plus its 8 neighbours</b>, then filter by real distance.</p>
<h3>Other options</h3>
<ul><li><b>Quadtree</b>: a tree where each node splits into 4 squares when it holds too many points. Dense cities get small cells; oceans stay one big cell. Good in memory for moving objects.</li><li><b>H3</b> (from Uber): hexagonal cells at 16 resolutions. Hexagons have equal-distance neighbours, nice for surge pricing and heat maps.</li><li><b>S2</b> (Google): cells on a sphere along a space-filling curve.</li><li><b>R-tree / GiST</b>: what PostGIS uses. <code>ST_DWithin</code> queries with a GiST index are the easy answer if you are on Postgres.</li><li>Redis <code>GEOADD</code> / <code>GEOSEARCH</code> store geohash-like scores in a sorted set.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Forgetting neighbouring cells.</li><li>Computing distance with plain Pythagoras on degrees: use the haversine formula or the database's geography type.</li></ul></div>`,
  ex: { l: 'js', c: `
const BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";
function geohash(lat, lon, len) {
  let latR = [-90, 90], lonR = [-180, 180], hash = "", bits = 0, ch = 0, even = true;
  while (hash.length < len) {
    const r = even ? lonR : latR, v = even ? lon : lat, mid = (r[0] + r[1]) / 2;
    if (v >= mid) { ch = ch * 2 + 1; r[0] = mid; } else { ch = ch * 2; r[1] = mid; }
    even = !even;
    if (++bits === 5) { hash += BASE32[ch]; bits = 0; ch = 0; }
  }
  return hash;
}
function km(a, b) { // haversine distance
  const R = 6371, rad = Math.PI / 180, dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const me = [12.9716, 77.5946];   // Bengaluru centre
const places = { cafe: [12.9721, 77.5933], mall: [12.9352, 77.6245], airport: [13.1986, 77.7066] };
console.log("me:", geohash(...me, 7));
for (const [name, p] of Object.entries(places))
  console.log(name.padEnd(8), geohash(...p, 7), km(me, p).toFixed(2) + " km", "shares 5 chars:", geohash(...p, 5) === geohash(...me, 5));` }, run: true },
{ after: 'cap', id: 'availability', t: 'Availability in Numbers: Nines, Redundancy and Failover',
  b: `<p><b>Availability</b> is the share of time a system works: uptime ÷ (uptime + downtime). It is usually written in "nines".</p>
<div class="tw"><table><tr><th>Availability</th><th>Downtime per year</th><th>Per month</th></tr>
<tr><td>99% (two nines)</td><td>3.65 days</td><td>7.2 hours</td></tr>
<tr><td>99.9%</td><td>8.76 hours</td><td>43.8 minutes</td></tr>
<tr><td>99.95%</td><td>4.38 hours</td><td>21.9 minutes</td></tr>
<tr><td>99.99%</td><td>52.6 minutes</td><td>4.4 minutes</td></tr>
<tr><td>99.999%</td><td>5.26 minutes</td><td>26 seconds</td></tr></table></div>
<h3>Components in series and in parallel</h3>
<ul><li><b>In series</b> (a request needs A <i>and</i> B): multiply. 99.9% × 99.9% = 99.8%. Every extra hard dependency lowers your availability.</li><li><b>In parallel</b> (either copy can serve): 1 − (1 − A)². Two independent 99% copies give 99.99%. Redundancy is how you buy nines, if the failures really are independent (different zones, not the same rack).</li></ul>
<h3>Failover patterns</h3>
<div class="tw"><table><tr><th>Pattern</th><th>How</th><th>Trade-off</th></tr>
<tr><td><b>Active-passive</b></td><td>Standby waits; heartbeats detect failure; traffic moves to it</td><td>Simple; some downtime during switch; standby capacity sits idle</td></tr>
<tr><td><b>Active-active</b></td><td>All copies serve traffic behind a load balancer</td><td>No idle capacity, instant failover; data must sync between them</td></tr>
<tr><td><b>Cold / warm / hot standby</b></td><td>Restore from backup / scaled-down copy / full copy</td><td>Cost vs recovery time (RTO)</td></tr></table></div>
<h3>Reliability metrics</h3>
<ul><li><b>MTBF</b>: mean time between failures. <b>MTTR</b>: mean time to recover. Availability ≈ MTBF ÷ (MTBF + MTTR).</li><li>Cutting MTTR (fast detection, rollback, runbooks) is often cheaper than raising MTBF.</li><li><b>MTTD</b> (detect) and <b>MTTA</b> (acknowledge) are parts of MTTR worth tracking separately.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Promising 99.99% while depending on five services that each offer 99.9%.</li><li>Redundant copies that share a single point of failure (same database, same DNS, same region).</li><li>Never testing failover; see <a href="#sre-game-days">game days</a>.</li></ul></div>`,
  ex: { l: 'js', c: `
const downtime = a => { const m = (1 - a) * 365 * 24 * 60; return m > 120 ? (m / 60).toFixed(1) + " h/year" : m.toFixed(1) + " min/year"; };
const series = (...xs) => xs.reduce((p, x) => p * x, 1);
const parallel = (...xs) => 1 - xs.reduce((p, x) => p * (1 - x), 1);

const api = 0.999, db = 0.9995, payments = 0.999, cache = 0.99;
const checkout = series(api, db, payments);
console.log("checkout (api x db x payments):", (checkout * 100).toFixed(3) + "%", downtime(checkout));
console.log("two API copies in parallel:", (parallel(api, api) * 100).toFixed(5) + "%");
const better = series(parallel(api, api), db, payments);
console.log("checkout with redundant API:", (better * 100).toFixed(3) + "%", downtime(better));
console.log("cache as a hard dependency:", (series(better, cache) * 100).toFixed(3) + "% -> make it optional (fallback to DB)");
const mtbf = 30 * 24, mttr = 1;   // hours
console.log("MTBF 30 days, MTTR 1h ->", (mtbf / (mtbf + mttr) * 100).toFixed(3) + "%");` }, run: true },
{ after: 'building-blocks', id: 'cdn-deep', t: 'CDNs in Depth: Push vs Pull, Cache Keys, Invalidation',
  b: `<p>A <b>Content Delivery Network</b> is a set of servers (points of presence, PoPs) around the world that keep copies of your content close to users. A user in Sydney gets your logo from Sydney, not from Virginia: fewer milliseconds and less load on your origin.</p>
<h3>Pull vs push</h3>
<div class="tw"><table><tr><th>Type</th><th>How content gets there</th><th>Use when</th></tr>
<tr><td><b>Pull CDN</b></td><td>On the first request the edge fetches from your origin and caches it for the TTL</td><td>Almost always: websites, APIs, images. Zero upload step.</td></tr>
<tr><td><b>Push CDN</b></td><td>You upload files to the CDN storage yourself</td><td>Big files that rarely change (installers, video), or low traffic where first-request misses would hurt</td></tr></table></div>
<h3>What decides caching</h3>
<ul><li><b>Cache-Control</b> from your origin: <code>public, max-age=31536000, immutable</code> for hashed assets; <code>s-maxage</code> to give the CDN a different TTL than browsers; <code>stale-while-revalidate</code> to serve old content while refreshing.</li><li><b>Cache key</b>: by default the URL. Adding query strings, cookies or headers (<code>Vary</code>) to the key splits the cache; keep it minimal or your hit ratio drops.</li><li>Never cache responses with <code>Set-Cookie</code> or per-user data at a shared edge.</li></ul>
<h3>Invalidation</h3>
<ul><li><b>Versioned URLs</b> (<code>app.3f9a1c.js</code>) are the best invalidation: a new deploy means a new URL.</li><li><b>Purge</b> by URL, prefix or <b>surrogate key / cache tag</b> (tag all pages showing product 42, purge the tag when it changes).</li><li>Purges take seconds to propagate globally; do not rely on them for security fixes.</li></ul>
<h3>More than static files</h3>
<ul><li><b>Origin shield</b>: one middle cache layer so 300 PoPs do not all hit your origin on a miss.</li><li>TLS termination near users, HTTP/3, image resizing, compression.</li><li>DDoS absorption and WAF rules at the edge.</li><li><b>Edge compute</b> (Cloudflare Workers, CloudFront Functions, Fastly Compute) for redirects, A/B routing and auth checks.</li><li><b>Static content hosting</b>: serve a whole SPA from object storage (S3, Azure Blob) behind a CDN, with no web server at all.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Caching <code>index.html</code> for a year: users never see new deploys. Cache HTML briefly, hashed assets forever.</li><li>Leaving the origin open so attackers bypass the CDN; restrict origin to CDN IPs or a secret header.</li><li>Not watching the cache hit ratio.</li></ul></div>` },
{ after: 'cdn-deep', id: 'load-balancing-deep', t: 'Load Balancing in Depth: L4 vs L7, Algorithms, Service Discovery',
  b: `<p>A load balancer spreads requests over healthy servers. The <a href="#networking-lb">networking lesson</a> covers the basics; here are the choices that matter in design.</p>
<h3>Layer 4 vs layer 7</h3>
<div class="tw"><table><tr><th></th><th>Layer 4 (transport)</th><th>Layer 7 (application)</th></tr>
<tr><td>Sees</td><td>IP addresses and ports (TCP/UDP)</td><td>HTTP: path, host, headers, cookies</td></tr>
<tr><td>Can do</td><td>Forward connections very fast, any protocol</td><td>Route <code>/api</code> vs <code>/static</code>, TLS termination, retries, header rewrite, auth, gRPC per-request balancing</td></tr>
<tr><td>Examples</td><td>AWS NLB, Azure Load Balancer, IPVS, HAProxy in TCP mode</td><td>AWS ALB, Azure Application Gateway, Nginx, Envoy, HAProxy in HTTP mode</td></tr></table></div>
<p><b>Load balancer vs reverse proxy</b>: a reverse proxy sits in front of servers and forwards requests (even to one server) for TLS, caching, compression and routing. A load balancer is a reverse proxy whose main job is spreading load across many. Nginx and Envoy are both.</p>
<h3>Algorithms</h3>
<div class="tw"><table><tr><th>Algorithm</th><th>Idea</th><th>Best for</th></tr>
<tr><td>Round robin / weighted</td><td>Take turns (bigger servers get more turns)</td><td>Similar, short requests</td></tr>
<tr><td>Least connections</td><td>Pick the server with fewest open connections</td><td>Long or uneven requests, WebSockets</td></tr>
<tr><td>Least response time / EWMA</td><td>Pick the fastest recently</td><td>Mixed server speeds</td></tr>
<tr><td>Power of two choices</td><td>Pick 2 at random, use the less loaded</td><td>Large fleets; avoids herding (Envoy, Nginx <code>random two</code>)</td></tr>
<tr><td>IP hash / consistent hash</td><td>Same client or key → same server</td><td>Caches, sticky sessions</td></tr></table></div>
<h3>Health checks and service discovery</h3>
<ul><li><b>Active health checks</b> call <code>/healthz</code>; <b>passive</b> ones eject servers that return errors (outlier detection).</li><li><b>Service discovery</b> answers "where are the healthy copies of service X?". <b>Server-side</b>: clients call a stable name (Kubernetes Service, cloud LB) and the platform routes. <b>Client-side</b>: clients read a registry (Consul, Eureka, DNS SRV, xDS) and balance themselves.</li><li>Global traffic: DNS-based load balancing and anycast send users to the nearest healthy region.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>A single load balancer with no redundancy: use managed or paired LBs.</li><li>Using L4 for gRPC: one long HTTP/2 connection pins all requests to one pod. Use L7 or client-side balancing.</li><li>Health checks that test dependencies too deeply and take the whole fleet out when the database blips.</li></ul></div>`,
  ex: { l: 'js', c: `
// Compare max server load: random vs "power of two choices"
let s = 7; const rnd = n => { s = (s * 16807) % 2147483647; return s % n; };
function run(servers, requests, pick) {
  const load = Array(servers).fill(0);
  for (let i = 0; i < requests; i++) load[pick(load)]++;
  return Math.max(...load);
}
const N = 100, R = 100000;
console.log("average per server:", R / N);
console.log("random       max load:", run(N, R, l => rnd(l.length)));
console.log("two choices  max load:", run(N, R, l => { const a = rnd(l.length), b = rnd(l.length); return l[a] <= l[b] ? a : b; }));
console.log("least loaded max load:", run(N, R, l => l.indexOf(Math.min(...l))), "(needs global knowledge)");` }, run: true },
]);

/* ================================ ARCHITECTURE ================================ */
add('architecture', [
{ after: 'communication', id: 'integration-patterns', t: 'Cloud Design Patterns: Gateways, Sidecars, Ambassadors, Anti-Corruption Layers',
  b: `<p>Cloud design patterns are named solutions to common problems in distributed systems (the Microsoft Azure Architecture Center keeps the best-known catalogue). This lesson covers the ones about <b>how services are connected</b>.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Problem it solves</th><th>Example</th></tr>
<tr><td><b>Gateway Routing</b></td><td>Clients should not know every service's address</td><td>One host; <code>/orders</code> goes to orders-service, <code>/users</code> to users-service</td></tr>
<tr><td><b>Gateway Aggregation</b></td><td>A screen needs 5 calls; mobile networks are slow</td><td>Gateway calls 5 services in parallel and returns one response</td></tr>
<tr><td><b>Gateway Offloading</b></td><td>Every service re-implements TLS, auth, rate limits</td><td>Do them once at the gateway (see <a href="#api-gateway-patterns">gateway patterns</a>)</td></tr>
<tr><td><b>Backends for Frontends</b></td><td>Web and mobile need different shapes of data</td><td>One small backend per client type (see <a href="#api-gateway-bff">BFF</a>)</td></tr>
<tr><td><b>Sidecar</b></td><td>Cross-cutting features in many languages</td><td>A helper container next to each app container: log shipper, Envoy proxy, secrets agent</td></tr>
<tr><td><b>Ambassador</b></td><td>Calling a remote service needs retries, TLS, metrics, routing</td><td>A local proxy (often a sidecar) that the app calls as <code>localhost</code>; it handles the network concerns</td></tr>
<tr><td><b>Anti-Corruption Layer</b></td><td>A legacy or third-party model would leak its odd terms into your clean model</td><td>An adapter service that translates the ERP's <code>KUNNR</code>/<code>MATNR</code> into your <code>Customer</code>/<code>Product</code></td></tr>
<tr><td><b>Strangler Fig</b></td><td>Replace a legacy system without a big-bang rewrite</td><td>See <a href="#architecture-evolution">evolving architecture</a></td></tr></table></div>
<h3>Anti-corruption layer in practice</h3>
<pre><code>// orders code only knows its own model
interface CustomerDirectory { find(id: CustomerId): Promise&lt;Customer&gt;; }

// ACL: the only place that knows the legacy CRM's shape
class LegacyCrmCustomerDirectory implements CustomerDirectory {
  async find(id) {
    const raw = await crm.get('/KNA1/' + id.value);       // legacy names
    return new Customer(id, raw.NAME1, raw.LAND1 === 'IN' ? 'India' : raw.LAND1);
  }
}</code></pre>
<p>When the CRM is replaced, only the ACL changes. This is the <a href="#patterns-gof">Adapter</a> idea applied at system level, and a key tool of <a href="#patterns-ddd">bounded contexts</a>.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Business logic creeping into the gateway: it becomes a new monolith.</li><li>Sidecars everywhere without measuring their CPU, memory and latency cost.</li><li>Skipping the ACL "just this once" and letting legacy field names spread across services.</li></ul></div>` },
{ after: 'integration-patterns', id: 'messaging-patterns', t: 'Messaging Patterns: Competing Consumers, Load Leveling, Claim Check, Async Request-Reply',
  b: `<p>Queues and topics let services work at different speeds. These named patterns describe the common ways to use them. Most are built on RabbitMQ, Kafka, SQS, Azure Service Bus or a job library like BullMQ.</p>
<div class="tw"><table><tr><th>Pattern</th><th>What it is</th><th>When</th></tr>
<tr><td><b>Publisher-Subscriber</b></td><td>One event, many independent subscribers, each with its own queue</td><td>"OrderPlaced" triggers email, analytics and stock</td></tr>
<tr><td><b>Competing Consumers</b></td><td>Many workers read the same queue; each message goes to one worker</td><td>Scale processing by adding workers</td></tr>
<tr><td><b>Queue-Based Load Leveling</b></td><td>A queue absorbs a spike so the slow service works at a steady rate</td><td>Black Friday orders into a payment processor with a fixed limit</td></tr>
<tr><td><b>Priority Queue</b></td><td>Urgent messages jump ahead (separate queues or priority levels)</td><td>Password-reset emails before newsletters</td></tr>
<tr><td><b>Claim Check</b></td><td>Store the big payload in blob storage; send only a reference in the message</td><td>Messages over the broker limit (often 256 KB to 1 MB): videos, big reports</td></tr>
<tr><td><b>Async Request-Reply</b></td><td>Return <code>202 Accepted</code> with a status URL; client polls or gets a callback</td><td>Work that takes longer than an HTTP timeout (see <a href="#api-async-ops">async operations</a>)</td></tr>
<tr><td><b>Pipes and Filters</b></td><td>A pipeline of small independent steps connected by queues</td><td>Upload → virus scan → resize → thumbnail → index</td></tr>
<tr><td><b>Sequential Convoy</b></td><td>Process related messages in order without blocking unrelated ones</td><td>Partition by order id (Kafka key, Service Bus sessions)</td></tr>
<tr><td><b>Scheduler Agent Supervisor</b></td><td>A scheduler runs steps, agents call services, a supervisor retries or compensates stuck work</td><td>Multi-step provisioning; today usually a workflow engine (Temporal, Step Functions)</td></tr>
<tr><td><b>Choreography</b></td><td>Services react to each other's events; no central coordinator</td><td>Loose flows; see <a href="#architecture-event-driven-deep">event-driven</a></td></tr></table></div>
<div class="life"><b>Real-life example</b><p>A bakery takes 200 orders at 8 am (spike) but has 3 bakers (fixed capacity). The order spike goes on a ticket rail (queue); bakers pull the next ticket (competing consumers); wedding cakes go on a separate rail (priority); a big custom design is pinned on the wall and the ticket says "see wall #4" (claim check).</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Competing consumers on messages that must stay in order: use partitions or sessions.</li><li>Load leveling without watching queue age: the queue silently grows for hours.</li><li>Claim check without lifecycle rules: the blob store fills with orphaned payloads.</li></ul></div>`,
  ex: { l: 'js', c: `
// Queue-based load leveling: a spike of 1000 requests in 10 seconds, a worker pool that does 40/second
const arrivals = [300, 250, 200, 150, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
for (const workers of [2, 4]) {
  let queue = 0, maxQueue = 0, done = 0, t = 0;
  const perSecond = workers * 20;                 // each worker handles 20/s
  for (const a of arrivals) { queue += a; const n = Math.min(queue, perSecond); queue -= n; done += n; t++; maxQueue = Math.max(maxQueue, queue); if (!queue && done === 1000) break; }
  console.log(workers + " workers: peak queue " + maxQueue + ", all done after " + t + "s, downstream load never above " + perSecond + "/s");
}
console.log("without a queue: downstream would see 300/s and fall over");` }, run: true },
{ after: 'messaging-patterns', id: 'data-cloud-patterns', t: 'Cloud Design Patterns for Data, Security and Operations',
  b: `<p>The rest of the well-known cloud pattern catalogue, grouped by the problem they solve. Several are taught in depth elsewhere; follow the links.</p>
<h3>Data</h3>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th></tr>
<tr><td><b>Cache-Aside</b></td><td>App reads cache, loads from DB on a miss and fills the cache (see <a href="#performance-cache-patterns">cache patterns</a>)</td></tr>
<tr><td><b>Materialized View</b></td><td>Pre-compute a read-optimised copy (daily sales per store) instead of joining at query time</td></tr>
<tr><td><b>Index Table</b></td><td>A second table keyed by another field (email → userId) for stores that only index the primary key</td></tr>
<tr><td><b>Sharding</b></td><td>Split data across databases by a key (see <a href="#system-design-consistent-hashing">partitioning</a>)</td></tr>
<tr><td><b>CQRS / Event Sourcing</b></td><td>Separate read and write models; store events (see <a href="#architecture-cqrs">CQRS</a>)</td></tr>
<tr><td><b>Valet Key</b></td><td>Give the client a short-lived, scoped token to upload or download directly from storage (a pre-signed URL), so files never pass through your servers (see <a href="#storage-signed-urls">signed URLs</a>)</td></tr>
<tr><td><b>Static Content Hosting</b></td><td>Serve front-end files from object storage + CDN</td></tr></table></div>
<h3>Security and configuration</h3>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th></tr>
<tr><td><b>Gatekeeper</b></td><td>A hardened front service validates and sanitises requests before they reach trusted services that hold secrets; limits damage if the edge is compromised</td></tr>
<tr><td><b>Federated Identity</b></td><td>Let an identity provider (Entra ID, Okta, Google) authenticate users; your app trusts its tokens (see <a href="#security-identity-protocols">enterprise identity</a>)</td></tr>
<tr><td><b>External Configuration Store</b></td><td>Config lives in a central service (App Configuration, Parameter Store, Consul), not in each deploy package</td></tr></table></div>
<h3>Reliability and operations</h3>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th></tr>
<tr><td><b>Retry, Circuit Breaker, Bulkhead</b></td><td>See <a href="#architecture-resilience-patterns">resilience patterns</a></td></tr>
<tr><td><b>Compensating Transaction</b></td><td>Undo finished steps when a later step fails (see <a href="#architecture-sagas">sagas</a>)</td></tr>
<tr><td><b>Leader Election</b></td><td>One instance coordinates (see <a href="#system-design-consensus">consensus</a>)</td></tr>
<tr><td><b>Health Endpoint Monitoring</b></td><td>Expose <code>/health</code> endpoints that external checks call (see <a href="#k8s-probes">probes</a>)</td></tr>
<tr><td><b>Throttling / Rate Limiting</b></td><td>Limit use per tenant or reject excess work so the system survives (see <a href="#performance-protect">protection</a>)</td></tr>
<tr><td><b>Deployment Stamps</b></td><td>Deploy many identical copies ("stamps" or cells) of the whole stack, each serving a set of tenants; limits blast radius and scales by adding stamps</td></tr>
<tr><td><b>Geode</b></td><td>Full copies of the backend in many regions, all active, any one can serve any user</td></tr>
<tr><td><b>Compute Resource Consolidation</b></td><td>Pack small, related tasks into one compute unit to cut cost and overhead</td></tr></table></div>
<div class="step-box"><b>How to use the catalogue</b><p>Start from the problem ("uploads time out", "one tenant takes everyone down"), then find the pattern. Name the pattern in design documents so reviewers know the trade-offs instantly.</p></div>` },
{ after: 'evolution', id: 'architect-role', t: 'The Software Architect: Levels, Frameworks and Documentation',
  b: `<p><b>Software architecture</b> is the set of decisions that are expensive to change later: how the system is split, how parts talk, where data lives, and which qualities (performance, security, cost) win when they conflict. An architect's job is to make those decisions well, write them down, and help teams deliver them.</p>
<h3>Levels of architecture</h3>
<div class="tw"><table><tr><th>Level</th><th>Scope</th><th>Typical questions</th></tr>
<tr><td><b>Application</b></td><td>One system</td><td>Layers, modules, frameworks, data model</td></tr>
<tr><td><b>Solution</b></td><td>A business need spanning several systems</td><td>Which systems change, integrations, build vs buy</td></tr>
<tr><td><b>Enterprise</b></td><td>The whole organisation</td><td>Standards, platforms, capability maps, portfolio, retiring systems</td></tr></table></div>
<h3>Frameworks you will hear about</h3>
<ul><li><b>TOGAF</b>: an enterprise architecture method; its Architecture Development Method (ADM) is a cycle from vision to business, data, application and technology architecture, migration planning and governance.</li><li><b>Zachman</b>: a grid for classifying architecture documents (what, how, where, who, when, why).</li><li><b>ITIL</b>: practices for running IT services (incident, change, problem management).</li><li>Business analysis (BABOK) and process modelling (BPMN) appear in enterprise roles.</li></ul>
<h3>Documenting architecture</h3>
<ul><li><b>C4 model</b>: four zoom levels: Context (system and its users), Containers (apps, databases), Components (inside one container), Code. Most teams only need the first two.</li><li><b>UML</b>: sequence diagrams for "who calls whom in what order", state diagrams for lifecycles, class diagrams sparingly. Activity and use-case diagrams appear in enterprise settings.</li><li><b>arc42</b>: a template for architecture documents (goals, constraints, context, building blocks, runtime, deployment, decisions, risks).</li><li><b>ADRs</b> for decisions (see <a href="#lead-decisions">decisions</a>); diagrams as code (Mermaid, Structurizr, PlantUML) kept in the repo.</li></ul>
<h3>Skills that matter</h3>
<ul><li>Trade-off thinking: every option costs something; say what.</li><li>Quality attributes made measurable: "p95 under 300 ms at 2,000 rps", not "fast".</li><li>Communication with engineers, product and executives; coaching instead of dictating.</li><li>Staying hands-on enough to keep decisions realistic.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>"Ivory tower" diagrams that teams never follow.</li><li>Choosing technology before understanding requirements and constraints.</li><li>Documents that describe the system once and are never updated.</li></ul></div>` },
]);

/* ================================ PERFORMANCE ================================ */
add('performance', [
{ after: 'measure', id: 'perf-laws', t: 'Latency vs Throughput, Performance vs Scalability, and the Laws Behind Them',
  b: `<p>Four ideas explain most performance discussions.</p>
<h3>Latency vs throughput</h3>
<ul><li><b>Latency</b>: how long one request takes (ms).</li><li><b>Throughput</b>: how many requests finish per second.</li><li>They are linked but different: batching raises throughput and latency; a highway has high throughput even if each car takes an hour. Aim for the best throughput <i>within</i> an acceptable latency.</li></ul>
<h3>Performance vs scalability</h3>
<ul><li>A <b>performance</b> problem: the system is slow for one user.</li><li>A <b>scalability</b> problem: it is fast for one user but slow under load. Adding resources should add capacity roughly in proportion; if it does not, something is shared (a lock, a database, a single queue).</li></ul>
<h3>Little's law</h3>
<p><b>L = λ × W</b>: items in the system = arrival rate × time each spends there. 200 requests/s × 0.5 s each = 100 requests in flight, so you need about 100 concurrent workers or connections. Use it to size thread pools, connection pools and queues.</p>
<h3>Amdahl's law</h3>
<p>If a share <b>p</b> of the work can run in parallel, the best speed-up with n workers is <code>1 / ((1 − p) + p / n)</code>. With 90% parallel work, even infinite cores give only 10×. Find and shrink the serial part (a global lock, one database writer) before adding machines.</p>
<h3>Queueing: why latency explodes near 100%</h3>
<p>As utilisation approaches 100%, waiting time grows sharply (roughly proportional to <code>u / (1 − u)</code>). A server at 50% busy has short queues; at 90% the queue is 9 times longer; at 99% it is 99 times. This is why capacity planning targets 60–70% at peak.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Reporting only throughput in a load test while p99 latency is terrible.</li><li>Running at 95% CPU "to save money" and wondering why latency spikes.</li><li>Adding servers to fix a serial bottleneck.</li></ul></div>`,
  ex: { l: 'js', c: `
// Little's law: how many concurrent DB connections do we need?
const rps = 400, avgQuerySeconds = 0.025;
console.log("in-flight queries (L = lambda x W):", rps * avgQuerySeconds);

// Amdahl's law
const speedup = (p, n) => 1 / ((1 - p) + p / n);
for (const n of [2, 8, 32, 1000]) console.log("90% parallel, " + n + " workers -> " + speedup(0.9, n).toFixed(2) + "x");

// Queueing: relative wait time vs utilisation (M/M/1: wait ~ u / (1 - u))
for (const u of [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]) console.log("utilisation " + (u * 100) + "% -> queue wait factor " + (u / (1 - u)).toFixed(1));` }, run: true },
{ after: 'caching', id: 'cache-patterns', t: 'Cache Read and Write Patterns: Cache-Aside, Read/Write-Through, Write-Behind, Refresh-Ahead',
  b: `<p>Where you put a cache is one choice (browser, CDN, web server, application, database). <b>How</b> data flows between cache and database is another. There are five standard patterns.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Read path</th><th>Write path</th><th>Trade-off</th></tr>
<tr><td><b>Cache-aside</b> (lazy loading)</td><td>App checks cache; on miss reads DB and stores the result</td><td>App writes DB, then deletes the cache key</td><td>Most common. Only requested data is cached. First read is slow.</td></tr>
<tr><td><b>Read-through</b></td><td>App asks the cache; the cache loads from DB itself</td><td>-</td><td>Simpler app code; needs a cache layer that knows the DB</td></tr>
<tr><td><b>Write-through</b></td><td>-</td><td>Write goes to cache and DB together, synchronously</td><td>Cache always fresh; every write is slower; caches data nobody reads</td></tr>
<tr><td><b>Write-behind</b> (write-back)</td><td>-</td><td>Write to cache; flush to DB later in batches</td><td>Very fast writes; data loss if the cache dies before flushing</td></tr>
<tr><td><b>Refresh-ahead</b></td><td>Cache refreshes hot keys shortly before they expire</td><td>-</td><td>No miss spikes for hot keys; wasted work if predictions are wrong</td></tr></table></div>
<h3>Cache layers</h3>
<ul><li><b>Client caching</b>: browser HTTP cache, service worker, in-app memory.</li><li><b>CDN caching</b>: shared edge copies (see <a href="#system-design-cdn-deep">CDNs</a>).</li><li><b>Web server / reverse proxy caching</b>: Nginx <code>proxy_cache</code>, Varnish.</li><li><b>Application caching</b>: in-process maps or Redis/Memcached.</li><li><b>Database caching</b>: the DB's own buffer cache, query caches, materialised views.</li></ul>
<h3>Why "delete" instead of "update" in cache-aside</h3>
<p>If two writers update the cache in a different order than they wrote the database, the cache keeps the wrong value forever. Deleting the key means the next read loads the truth. Add a TTL anyway as a safety net.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Write-behind for money or orders: a crash loses confirmed writes.</li><li>No TTL "because we invalidate correctly": one missed invalidation becomes permanent.</li><li>Caching errors or empty results for a long time.</li></ul></div>`,
  ex: { l: 'js', c: `
const db = new Map([["user:1", { name: "Asha" }]]);
let dbReads = 0;
const cache = new Map();
function getUser(id) {                       // cache-aside read
  const key = "user:" + id;
  if (cache.has(key)) return { ...cache.get(key), from: "cache" };
  dbReads++;
  const row = db.get(key);
  cache.set(key, row);
  return { ...row, from: "db" };
}
function renameUser(id, name) {              // write DB, then delete cache key
  db.set("user:" + id, { name });
  cache.delete("user:" + id);
}
console.log(getUser(1), getUser(1), getUser(1));
renameUser(1, "Asha R");
console.log(getUser(1), getUser(1));
console.log("DB reads:", dbReads, "for 5 requests");

// write-behind: batch writes, flush later
const pending = [];
const writeBehind = (k, v) => { cache.set(k, v); pending.push([k, v]); };
writeBehind("views:home", 1); writeBehind("views:home", 2); writeBehind("views:home", 3);
console.log("write-behind: 3 writes buffered, flushing 1 latest value:", [...new Map(pending)].length, "DB write");` }, run: true },
{ after: 'db-perf', id: 'antipatterns', t: 'Performance Antipatterns: Chatty I/O, Extraneous Fetching, Retry Storms and More',
  b: `<p>Most slow systems repeat the same few mistakes. Learn their names so you can spot them in code reviews and incident reviews.</p>
<div class="tw"><table><tr><th>Antipattern</th><th>Symptom</th><th>Fix</th></tr>
<tr><td><b>Chatty I/O</b></td><td>Hundreds of small calls per request (N+1 queries, one HTTP call per item)</td><td>Batch, join, <code>IN (...)</code>, DataLoader, bulk endpoints</td></tr>
<tr><td><b>Extraneous fetching</b></td><td>Loading whole rows or all records and filtering in code</td><td>Select only needed columns, filter and paginate in the database</td></tr>
<tr><td><b>Busy database</b></td><td>Business logic in heavy stored procedures or reports on the primary</td><td>Move processing to the app tier, use read replicas or a warehouse</td></tr>
<tr><td><b>Busy front end</b></td><td>The web/API tier does heavy CPU work in the request path</td><td>Move it to background workers via a queue</td></tr>
<tr><td><b>Synchronous I/O</b></td><td>Threads block waiting for disk or network (or <code>readFileSync</code> in Node)</td><td>Async I/O; never block the event loop</td></tr>
<tr><td><b>Improper instantiation</b></td><td>Creating a new HTTP client, DB pool or SDK client per request</td><td>Create once, reuse (connection pooling, keep-alive)</td></tr>
<tr><td><b>Monolithic persistence</b></td><td>One database for transactions, logs, analytics and sessions</td><td>Put each kind of data in a store that fits it</td></tr>
<tr><td><b>No caching</b></td><td>Same expensive result computed on every request</td><td><a href="#performance-cache-patterns">Cache</a> with TTLs</td></tr>
<tr><td><b>Noisy neighbor</b></td><td>One tenant or job uses all shared resources</td><td>Per-tenant limits, bulkheads, separate pools (see <a href="#multitenancy-noisy">multitenancy</a>)</td></tr>
<tr><td><b>Retry storm</b></td><td>A struggling service gets 3–10× more traffic from clients retrying</td><td>Backoff with jitter, retry budgets, circuit breakers, honour <code>Retry-After</code></td></tr></table></div>
<h3>Retry storms multiply</h3>
<p>If each of 4 layers retries 3 times, one failing call at the bottom becomes 3⁴ = 81 calls. Retry at <b>one</b> layer only (usually the outermost or the one closest to the failure), and cap total retries.</p>
<div class="step-box"><b>How to find them</b><p>Traces show chatty I/O as a "staircase" of many short spans; database slow-query logs show extraneous fetching; per-tenant metrics show noisy neighbours; retry counters on clients show storms.</p></div>`,
  ex: { l: 'js', c: `
// Chatty I/O vs batching: simulate 1 ms per round-trip + 0.01 ms per row
const rt = 1, perRow = 0.01;
const orders = Array.from({ length: 200 }, (_, i) => ({ id: i, customerId: i % 50 }));
const chatty = orders.length * (rt + perRow);                 // one query per order
const batched = rt + new Set(orders.map(o => o.customerId)).size * perRow; // WHERE id IN (...)
console.log("N+1 queries:", chatty.toFixed(1) + " ms");
console.log("one IN query:", batched.toFixed(1) + " ms");

// Retry storm: calls reaching the bottom service when it fails
for (const layers of [1, 2, 3, 4]) console.log(layers + " layer(s), each making 3 attempts -> " + 3 ** layers + " calls reach the bottom service");` }, run: true },
]);

/* ================================ SRE ================================ */
add('sre', [
{ after: 'budgets', id: 'golden-signals', t: 'What to Monitor: Golden Signals, RED, USE and the Kinds of Monitoring',
  b: `<p>You cannot watch every metric. These three short lists tell you what matters, and the monitoring types tell you who it is for.</p>
<div class="tw"><table><tr><th>Method</th><th>Signals</th><th>Use for</th></tr>
<tr><td><b>Four golden signals</b> (Google SRE book)</td><td>Latency, Traffic, Errors, Saturation</td><td>Any user-facing service</td></tr>
<tr><td><b>RED</b></td><td>Rate, Errors, Duration</td><td>Request-driven services and APIs</td></tr>
<tr><td><b>USE</b> (Brendan Gregg)</td><td>Utilisation, Saturation, Errors</td><td>Resources: CPU, memory, disks, connection pools, queues</td></tr></table></div>
<p>Saturation is the one people forget: queue length, thread-pool wait, connection-pool wait, run-queue length. It warns you <i>before</i> latency breaks.</p>
<h3>Kinds of monitoring</h3>
<ul><li><b>Health monitoring</b>: is each component up? Health endpoints and probes.</li><li><b>Availability monitoring</b>: can users actually use it? <a href="#testing-synthetic">Synthetic checks</a> from outside, measured against SLOs.</li><li><b>Performance monitoring</b>: latency percentiles, throughput, resource use (APM, traces, profiles).</li><li><b>Security monitoring</b>: failed logins, privilege changes, unusual traffic (see <a href="#security-security-logging">security logging</a>).</li><li><b>Usage monitoring</b>: which features, tenants and endpoints are used; feeds capacity and cost decisions.</li><li><b>Business monitoring</b>: orders per minute, sign-ups. Often the fastest signal that something broke.</li></ul>
<h3>From signals to alerts</h3>
<ol class="flow"><li><span><b>Instrument</b>: emit metrics, logs and traces with OpenTelemetry.</span></li><li><span><b>Visualise</b>: one dashboard per service with the golden signals at the top.</span></li><li><span><b>Alert on symptoms</b> users feel (SLO burn rate), not on every cause (CPU 80%).</span></li><li><span><b>Link</b> each alert to a runbook.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Average latency instead of p95/p99.</li><li>Alerts on causes that page people at night but do not hurt users.</li><li>Only monitoring from inside: the service is "green" while DNS or the CDN is broken.</li></ul></div>`,
  ex: { l: 'js', c: `
// Compute RED + saturation from one minute of request records
const reqs = [];
let s = 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
for (let i = 0; i < 1200; i++) reqs.push({ ms: Math.round(20 + r() ** 4 * 900), ok: r() > 0.02 });
const sorted = reqs.map(x => x.ms).sort((a, b) => a - b);
const p = q => sorted[Math.floor(q * (sorted.length - 1))];
console.log("Rate:", reqs.length / 60, "req/s");
console.log("Errors:", (reqs.filter(x => !x.ok).length / reqs.length * 100).toFixed(1) + "%");
console.log("Duration p50/p95/p99:", p(0.5), p(0.95), p(0.99), "ms");
const poolSize = 10, inFlight = (reqs.length / 60) * (reqs.reduce((a, x) => a + x.ms, 0) / reqs.length / 1000);
console.log("Saturation: avg in-flight", inFlight.toFixed(1), "of", poolSize, "pool slots =", (inFlight / poolSize * 100).toFixed(0) + "%");` }, run: true },
]);

/* ================================ PATTERNS ================================ */
add('patterns', [
{ after: 'principles', id: 'oop-principles', t: 'OOP and Design Principles: Encapsulation, Polymorphism, Coupling, Cohesion, Demeter',
  b: `<p>Patterns are built from a few deeper ideas. If you understand these, you can judge any design.</p>
<h3>The four pillars of object-oriented programming</h3>
<div class="tw"><table><tr><th>Pillar</th><th>In simple words</th><th>Example</th></tr>
<tr><td><b>Encapsulation</b></td><td>An object hides its data and exposes behaviour; others cannot break its rules</td><td><code>account.withdraw(50)</code> checks the balance; nobody sets <code>balance</code> directly</td></tr>
<tr><td><b>Abstraction</b></td><td>Show what something does, hide how</td><td>A <code>Storage</code> interface with <code>put</code>/<code>get</code>, whatever the provider</td></tr>
<tr><td><b>Inheritance</b></td><td>A class reuses and extends a parent class</td><td><code>class AdminUser extends User</code></td></tr>
<tr><td><b>Polymorphism</b></td><td>Different objects answer the same message in their own way</td><td><code>shape.area()</code> works for circles and squares</td></tr></table></div>
<p><b>Abstract classes</b> give shared code plus methods children must implement; <b>interfaces</b> give only the contract. In TypeScript, prefer interfaces and composition; see <a href="#ts-oop">TypeScript OOP</a>.</p>
<h3>Principles that guide design</h3>
<ul><li><b>Composition over inheritance</b>: build objects from smaller parts instead of deep class trees. Inheritance couples a child to every detail of its parent.</li><li><b>Program to an interface, not an implementation</b>: depend on <code>PaymentGateway</code>, not <code>StripeClient</code>.</li><li><b>Encapsulate what varies</b>: put the part that changes (tax rules, providers) behind its own boundary.</li><li><b>High cohesion</b>: things inside a module belong together. <b>Low coupling</b>: modules know little about each other. Aim for both.</li><li><b>Law of Demeter</b> ("talk only to your friends"): avoid <code>order.getCustomer().getAddress().getCity()</code>. Ask <code>order.shippingCity()</code>.</li><li><b>Tell, don't ask</b>: tell an object to do something instead of pulling its data out and deciding for it.</li><li><b>Command-query separation</b>: a method either changes state (command) or returns data (query), not both. <code>stack.pop()</code> is the famous exception.</li><li><b>Hollywood principle</b>: "don't call us, we'll call you". Frameworks call your code (lifecycle hooks, DI); this is inversion of control.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Getters and setters for every field: that is not encapsulation, just public data with extra steps.</li><li>Inheritance for code reuse between unrelated things (<code>class Invoice extends EmailSender</code>).</li><li>Following Demeter by adding 30 tiny wrapper methods: use judgement.</li></ul></div>`,
  ex: { l: 'js', c: `
// Ask (bad): caller pulls data out and decides
const acc1 = { balance: 100 };
if (acc1.balance >= 150) acc1.balance -= 150; else console.log("ask style: rule lives in every caller");

// Tell (good): the object guards its own rule (encapsulation with a private field)
class Account {
  #balance;
  constructor(b) { this.#balance = b; }
  withdraw(amount) {                       // command: changes state
    if (amount > this.#balance) throw new Error("insufficient funds");
    this.#balance -= amount;
  }
  get balance() { return this.#balance; }  // query: no side effects
}
const acc = new Account(100);
try { acc.withdraw(150); } catch (e) { console.log("tell style:", e.message); }
acc.withdraw(30); console.log("balance:", acc.balance);

// Polymorphism: same message, different behaviour
const shapes = [{ area: () => Math.PI * 2 ** 2 }, { area: () => 3 * 3 }];
console.log("areas:", shapes.map(s => s.area().toFixed(1)).join(", "));` }, run: true },
{ after: 'oop-principles', id: 'paradigms', t: 'Programming Paradigms: Structured, Object-Oriented, Functional, Reactive',
  b: `<p>A <b>paradigm</b> is a style of organising code. Modern languages like TypeScript, Kotlin, C# and Python mix several; good engineers pick the right one per problem.</p>
<div class="tw"><table><tr><th>Paradigm</th><th>Core idea</th><th>Strong at</th><th>Where you see it</th></tr>
<tr><td><b>Structured / procedural</b></td><td>Sequence, if/else, loops and functions; no <code>goto</code></td><td>Scripts, simple flows</td><td>Bash, C, small Node scripts</td></tr>
<tr><td><b>Object-oriented</b></td><td>Objects bundle data and behaviour; polymorphism</td><td>Modelling things with rules and state</td><td>Java, C#, Angular services, Nest providers</td></tr>
<tr><td><b>Functional</b></td><td>Pure functions, immutable data, functions as values</td><td>Data transformations, concurrency, testing</td><td><code>map</code>/<code>filter</code>/<code>reduce</code>, React reducers, Elixir, Haskell</td></tr>
<tr><td><b>Reactive</b></td><td>Values are streams over time; you declare how they combine</td><td>UI events, live data, back-pressure</td><td>RxJS, signals, Kafka Streams</td></tr>
<tr><td><b>Declarative</b></td><td>Say <i>what</i> you want, not <i>how</i></td><td>Queries, config, UI</td><td>SQL, HTML, Terraform, JSX</td></tr></table></div>
<h3>Functional ideas worth using everywhere</h3>
<ul><li><b>Pure function</b>: same input, same output, no side effects. Trivial to test and cache.</li><li><b>Immutability</b>: create new values instead of changing old ones; no "who changed this?" bugs.</li><li><b>Higher-order functions</b>: functions that take or return functions (middleware, decorators).</li><li><b>Functional core, imperative shell</b>: keep business rules pure; push I/O (DB, HTTP) to the edges.</li></ul>
<p>See <a href="#js-patterns-fp">functional patterns in JavaScript</a> and <a href="#rxjs-observables">RxJS</a> for practice.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Treating paradigms as religions. A class with pure methods is fine.</li><li>Writing "functional" code that still mutates shared arrays inside <code>map</code>.</li></ul></div>`,
  ex: { l: 'js', c: `
const cart = [{ sku: "A", price: 120, qty: 2 }, { sku: "B", price: 40, qty: 1 }, { sku: "C", price: 15, qty: 4 }];

// Procedural
let total1 = 0;
for (let i = 0; i < cart.length; i++) total1 += cart[i].price * cart[i].qty;

// Functional: pure functions composed together
const lineTotal = l => l.price * l.qty;
const sum = xs => xs.reduce((a, b) => a + b, 0);
const discount = pct => amount => amount * (1 - pct / 100);   // returns a function
const total2 = discount(10)(sum(cart.map(lineTotal)));

console.log("procedural:", total1);
console.log("functional with 10% off:", total2);
console.log("cart unchanged (immutability):", JSON.stringify(cart[0]));` }, run: true },
{ after: 'gof', id: 'creational', t: 'Creational Patterns: Builder, Factory Method, Abstract Factory, Prototype, Singleton',
  b: `<p>The 23 "Gang of Four" (GoF) patterns are grouped as <b>creational</b> (how objects are made), <b>structural</b> (how they are composed) and <b>behavioural</b> (how they talk). This lesson covers creational ones.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Problem</th><th>Everyday example</th></tr>
<tr><td><b>Builder</b></td><td>An object has many optional parts; constructors with 9 arguments are unreadable</td><td>Query builders (<code>qb.where().orderBy().limit()</code>), <code>new URLSearchParams</code>, test data builders</td></tr>
<tr><td><b>Factory Method</b></td><td>Code needs an object but should not decide its concrete class</td><td><code>createLogger(config)</code> returns a console or JSON logger</td></tr>
<tr><td><b>Abstract Factory</b></td><td>Create a <i>family</i> of related objects that must match</td><td>A UI kit factory that makes light-theme or dark-theme button + input + dialog; a cloud factory that makes AWS or Azure storage + queue clients</td></tr>
<tr><td><b>Prototype</b></td><td>Make new objects by copying a configured one</td><td><code>structuredClone(template)</code>, JavaScript's own prototype chain, cloning a default document</td></tr>
<tr><td><b>Singleton</b></td><td>Exactly one instance shared</td><td>A DB pool. In practice let the DI container or the module system hold one instance; see <a href="#patterns-anti-patterns">anti-patterns</a></td></tr></table></div>
<h3>Builder in tests</h3>
<p>The most valuable everyday use is the <b>test data builder</b>: sensible defaults, override only what the test cares about. Tests become short and survive new required fields.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>A builder for an object with two fields: use an options object instead (<code>new Client({ timeout: 5000 })</code>).</li><li>Shallow-copy prototypes that share nested arrays by accident.</li><li>Global singletons that make tests share hidden state.</li></ul></div>`,
  ex: { l: 'js', c: `
// Builder: readable construction with defaults
class OrderBuilder {
  constructor() { this.o = { id: "ord-1", status: "draft", items: [], currency: "INR", coupon: null }; }
  withItem(sku, qty = 1) { this.o.items.push({ sku, qty }); return this; }
  paid() { this.o.status = "paid"; return this; }
  withCoupon(code) { this.o.coupon = code; return this; }
  build() { if (!this.o.items.length) throw new Error("order needs items"); return structuredClone(this.o); }
}
console.log(JSON.stringify(new OrderBuilder().withItem("BOOK", 2).paid().build()));

// Abstract factory: one family of matching objects per cloud
const factories = {
  aws:   { storage: () => ({ put: k => "s3://bucket/" + k }), queue: () => ({ send: m => "SQS <- " + m }) },
  azure: { storage: () => ({ put: k => "https://acct.blob.core.windows.net/c/" + k }), queue: () => ({ send: m => "Service Bus <- " + m }) },
};
for (const cloud of ["aws", "azure"]) {
  const f = factories[cloud];
  console.log(cloud + ":", f.storage().put("report.pdf"), "|", f.queue().send("ReportReady"));
}

// Prototype: clone a configured template, then tweak
const invoiceTemplate = { lines: [], footer: { bank: "HDFC", terms: "30 days" } };
const inv = structuredClone(invoiceTemplate); inv.footer.terms = "15 days";
console.log("template untouched:", invoiceTemplate.footer.terms);` }, run: true },
{ after: 'creational', id: 'structural', t: 'Structural Patterns: Facade, Proxy, Composite, Bridge, Flyweight',
  b: `<p>Structural patterns describe how to put objects together. <a href="#patterns-more-patterns">Adapter and Decorator</a> are taught already; here are the other five.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Everyday example</th></tr>
<tr><td><b>Facade</b></td><td>One simple entry point over a complicated subsystem</td><td><code>checkout.placeOrder()</code> hides stock, pricing, payment and email; jQuery over the DOM; an SDK over a REST API</td></tr>
<tr><td><b>Proxy</b></td><td>A stand-in with the same interface that controls access</td><td>Lazy loading (ORM relations), caching proxy, access-control proxy, remote proxy (gRPC stub), JavaScript's <code>Proxy</code> (Vue reactivity)</td></tr>
<tr><td><b>Composite</b></td><td>Treat a single item and a group of items the same way, as a tree</td><td>Files and folders (<code>size()</code>), UI component trees, permission groups containing users and groups, menu items</td></tr>
<tr><td><b>Bridge</b></td><td>Split two independent dimensions so they vary separately</td><td>Notification <i>type</i> (alert, digest) × <i>channel</i> (email, SMS, push): 2 + 3 classes instead of 6</td></tr>
<tr><td><b>Flyweight</b></td><td>Share the common, immutable part of many similar objects</td><td>Glyphs in a text editor, map tiles, game particles; string interning</td></tr></table></div>
<h3>Proxy vs Decorator vs Adapter</h3>
<ul><li><b>Adapter</b> changes the interface.</li><li><b>Decorator</b> keeps the interface and <i>adds</i> behaviour.</li><li><b>Proxy</b> keeps the interface and <i>controls access</i> (when, whether, from where).</li></ul>
<p>The code can look identical; the intent differs. Name it by intent in reviews.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>A facade that grows into a god object; keep it thin and delegating.</li><li>Lazy-loading proxies that cause N+1 queries without anyone noticing.</li></ul></div>`,
  ex: { l: 'js', c: `
// Composite: files and folders answer size() the same way
class File { constructor(n, kb) { this.n = n; this.kb = kb; } size() { return this.kb; } }
class Folder {
  constructor(n, children = []) { this.n = n; this.children = children; }
  size() { return this.children.reduce((s, c) => s + c.size(), 0); }
}
const root = new Folder("root", [new File("a.txt", 4), new Folder("img", [new File("x.png", 120), new File("y.png", 80)])]);
console.log("total KB:", root.size());

// Proxy: caching + access log without changing the caller
const rates = { get: cur => { console.log("  (slow API call for " + cur + ")"); return { USD: 83.2, EUR: 90.1 }[cur]; } };
const cache = new Map();
const cachedRates = new Proxy(rates, {
  get(target, prop) {
    if (prop !== "get") return target[prop];
    return cur => cache.has(cur) ? cache.get(cur) : (cache.set(cur, target.get(cur)), cache.get(cur));
  },
});
console.log("USD", cachedRates.get("USD")); console.log("USD", cachedRates.get("USD"));

// Bridge: message type x channel vary independently
const channels = { email: t => "EMAIL: " + t, sms: t => "SMS: " + t.slice(0, 30) };
const alert = ch => msg => ch("[ALERT] " + msg);
const digest = ch => items => ch("Your digest: " + items.join(", "));
console.log(alert(channels.sms)("Disk 95% full on db-1, act now please"));
console.log(digest(channels.email)(["3 comments", "1 mention"]));` }, run: true },
{ after: 'structural', id: 'behavioral', t: 'Behavioural Patterns I: Chain of Responsibility, Command, Iterator, Mediator, Memento',
  b: `<p>Behavioural patterns describe how objects share work and talk to each other.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Everyday example</th></tr>
<tr><td><b>Chain of Responsibility</b></td><td>Pass a request along a chain; each handler handles it, changes it or passes it on</td><td>Express/Nest middleware, HTTP interceptors, approval chains (team lead → manager → director by amount)</td></tr>
<tr><td><b>Command</b></td><td>Turn a request into an object with everything needed to run (and undo) it</td><td>Undo/redo in editors, job queue messages, CLI subcommands, Redux actions</td></tr>
<tr><td><b>Iterator</b></td><td>Walk a collection without knowing how it is stored</td><td>JavaScript <code>for...of</code> with <code>[Symbol.iterator]</code>, generators, database cursors, paginated API clients</td></tr>
<tr><td><b>Mediator</b></td><td>Objects talk through one coordinator instead of to each other</td><td>A form controller that enables "Submit" when fields change; chat room server; MediatR-style request dispatchers</td></tr>
<tr><td><b>Memento</b></td><td>Capture an object's state so it can be restored later, without exposing internals</td><td>Editor snapshots, "save game", form draft restore, rollback of a config change</td></tr></table></div>
<h3>Command + Memento: undo two ways</h3>
<ul><li><b>Command undo</b>: each command knows its inverse (<code>add</code> ↔ <code>remove</code>). Small memory, but every command needs a correct inverse.</li><li><b>Memento undo</b>: store snapshots before changes. Simple and always correct, but uses more memory; cap the history length.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>A chain where no handler handles the request and it silently disappears; add a final default handler.</li><li>A mediator that holds all business logic: it becomes a god object.</li><li>Mementos that share references with live state (copy them).</li></ul></div>`,
  ex: { l: 'js', c: `
// Command with undo
class Doc { constructor() { this.text = ""; } }
const insert = (doc, s) => ({ run: () => { doc.text += s; }, undo: () => { doc.text = doc.text.slice(0, -s.length); } });
const doc = new Doc(), history = [];
const exec = c => { c.run(); history.push(c); };
exec(insert(doc, "Hello")); exec(insert(doc, " world")); exec(insert(doc, "!!!"));
console.log(doc.text); history.pop().undo(); console.log("after undo:", doc.text);

// Chain of responsibility: expense approval
const chain = [
  { name: "team lead", limit: 10000 },
  { name: "manager", limit: 100000 },
  { name: "director", limit: Infinity },
];
const approve = amount => chain.find(h => amount <= h.limit).name;
for (const amt of [2500, 45000, 900000]) console.log("Rs " + amt + " approved by " + approve(amt));

// Iterator: a paginated API looks like one list
function* allUsers(fetchPage) { for (let p = 1; ; p++) { const page = fetchPage(p); if (!page.length) return; yield* page; } }
const fakeApi = p => [["ana", "bo"], ["cy", "di"], ["ed"], []][p - 1];
console.log("users:", [...allUsers(fakeApi)].join(", "));

// Memento: snapshot and restore
const form = { name: "Ravi", city: "Pune" };
const saved = structuredClone(form); form.city = "???";
Object.assign(form, saved); console.log("restored:", form.city);` }, run: true },
{ after: 'behavioral', id: 'behavioral-2', t: 'Behavioural Patterns II: State, Template Method, Visitor, Null Object, Specification',
  b: `<p>The remaining behavioural patterns you will meet in real code, plus two popular non-GoF patterns.</p>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Everyday example</th></tr>
<tr><td><b>State</b></td><td>An object changes behaviour when its state changes; each state is its own object</td><td>Order: <code>Draft.cancel()</code> works, <code>Shipped.cancel()</code> throws. A richer form of a <a href="#patterns-state-machines">state machine</a></td></tr>
<tr><td><b>Template Method</b></td><td>A base defines the steps of an algorithm; subclasses fill in some steps</td><td>A report exporter: <code>load → format → write</code>, with CSV and PDF formatting different. Test framework hooks (<code>beforeEach</code>)</td></tr>
<tr><td><b>Visitor</b></td><td>Add new operations to a set of node types without editing them</td><td>Compilers and linters walking an AST (ESLint rules, Babel plugins), pricing vs. tax over a cart tree</td></tr>
<tr><td><b>Observer</b> and <b>Strategy</b></td><td>See <a href="#patterns-more-patterns">more patterns</a></td><td>Events, signals; swappable algorithms</td></tr>
<tr><td><b>Interpreter</b></td><td>Represent a small language as objects and evaluate it</td><td>Rule engines, search query syntax, feature-flag targeting rules</td></tr>
<tr><td><b>Null Object</b> (non-GoF)</td><td>A do-nothing object instead of <code>null</code>, so callers need no checks</td><td><code>NoopLogger</code>, <code>GuestUser</code> with no permissions</td></tr>
<tr><td><b>Specification</b> (DDD)</td><td>A business rule as a combinable object (<code>and</code>, <code>or</code>, <code>not</code>)</td><td><code>isPremium.and(hasNoOverdueInvoices)</code> reused in validation and queries</td></tr></table></div>
<h3>State pattern vs a status field</h3>
<p>A simple transition table is enough for most lifecycles. Move to the State pattern when each state has a lot of different <i>behaviour</i> (pricing, allowed actions, UI) and the <code>switch (status)</code> statements are spreading through the code.</p>
<h3>Template method vs strategy</h3>
<p>Template method uses <b>inheritance</b> (subclass overrides steps); Strategy uses <b>composition</b> (pass in the varying part). Prefer strategy in new code; you meet template method in frameworks.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Visitor for a type list that changes often: every new node type means editing every visitor.</li><li>Null objects that hide real errors (a missing payment provider should fail loudly).</li></ul></div>`,
  ex: { l: 'js', c: `
// State pattern: behaviour depends on state object
const states = {
  draft:   { pay: o => (o.state = "paid", "paid"), cancel: o => (o.state = "cancelled", "cancelled") },
  paid:    { ship: o => (o.state = "shipped", "shipped"), cancel: o => (o.state = "cancelled", "refund + cancelled") },
  shipped: {}, cancelled: {},
};
function act(order, action) {
  const fn = states[order.state][action];
  return fn ? fn(order) : "cannot " + action + " when " + order.state;
}
const o = { state: "draft" };
console.log(act(o, "ship"), "|", act(o, "pay"), "|", act(o, "ship"), "|", act(o, "cancel"));

// Visitor over a tiny expression tree
const tree = { type: "add", l: { type: "num", v: 2 }, r: { type: "mul", l: { type: "num", v: 3 }, r: { type: "num", v: 4 } } };
const evaluate = { num: n => n.v, add: n => visit(n.l, evaluate) + visit(n.r, evaluate), mul: n => visit(n.l, evaluate) * visit(n.r, evaluate) };
const print = { num: n => String(n.v), add: n => "(" + visit(n.l, print) + " + " + visit(n.r, print) + ")", mul: n => visit(n.l, print) + " * " + visit(n.r, print) };
function visit(node, visitor) { return visitor[node.type](node); }
console.log(visit(tree, print), "=", visit(tree, evaluate));

// Specification: combinable rules
const spec = f => ({ ok: f, and: o => spec(x => f(x) && o.ok(x)), not: () => spec(x => !f(x)) });
const premium = spec(c => c.plan === "premium"), overdue = spec(c => c.overdue > 0);
const canGetLoan = premium.and(overdue.not());
console.log([{ plan: "premium", overdue: 0 }, { plan: "premium", overdue: 2 }].map(canGetLoan.ok));` }, run: true },
{ after: 'smells', id: 'clean-code', t: 'Clean Code Practices: Names, Small Functions, Flags, Nulls and Complexity',
  b: `<p>Clean code is code the next person can change safely. These practices come from Robert C. Martin's <i>Clean Code</i>, Kent Beck and years of code reviews.</p>
<h3>Practices</h3>
<ul><li><b>Meaningful names over comments</b>: <code>daysUntilExpiry</code> beats <code>d // days left</code>. Comments explain <i>why</i>, not <i>what</i>.</li><li><b>Small functions, classes and files</b>: one level of abstraction per function. If you need "and" to describe it, split it.</li><li><b>Avoid boolean flag arguments</b>: <code>render(user, true, false)</code> is unreadable. Use two functions or an options object.</li><li><b>Avoid passing and returning null</b>: return empty lists, use optional types, throw for real errors, or use a Null Object.</li><li><b>Minimise cyclomatic complexity</b>: the number of independent paths through a function. Over about 10, it is hard to test. Use guard clauses (early return), lookup tables and polymorphism.</li><li><b>Use the right constructs</b>: <code>for...of</code> instead of index loops when you do not need the index; <code>map</code> when you transform; a <code>Set</code> for membership.</li><li><b>Be consistent</b>: same names for the same ideas, same formatting. Let Prettier and a linter decide style.</li><li><b>Keep framework code distant</b>: business rules should not import Express, Angular or the ORM. Frameworks change; rules stay.</li><li><b>Organise code by feature or actor</b> (<code>billing/</code>, <code>admin/</code>), not by type (<code>controllers/</code>, <code>services/</code>) once the app grows.</li><li><b>Tests should be fast and independent</b>: no shared state, no order dependence, run in seconds (FIRST: Fast, Independent, Repeatable, Self-validating, Timely).</li><li><b>Keep it simple and refactor often</b>: small, continuous clean-ups beat big rewrites.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Splitting a 20-line function into 10 two-line functions that you must jump between to understand.</li><li>Renaming everything in a feature pull request: do clean-ups in separate commits.</li><li>Treating these rules as laws instead of defaults.</li></ul></div>`,
  ex: { l: 'js', c: `
// Before: flags, nesting, magic numbers
function price1(u, p, f) {
  if (u) { if (u.t === 2) { if (f) return p * 0.8; else return p * 0.9; } else { return p; } } else { return p; }
}
// After: guard clause, named constants, options object, lookup table
const DISCOUNT = { premium: 0.10, premiumSale: 0.20 };
function priceFor(customer, basePrice, { saleActive = false } = {}) {
  if (customer?.tier !== "premium") return basePrice;
  const rate = saleActive ? DISCOUNT.premiumSale : DISCOUNT.premium;
  return basePrice * (1 - rate);
}
console.log(price1({ t: 2 }, 1000, true), priceFor({ tier: "premium" }, 1000, { saleActive: true }));
console.log(price1(null, 1000), priceFor(null, 1000));

// Return an empty list, not null: callers need no null checks
const findOrders = (db, userId) => db[userId] ?? [];
console.log("orders:", findOrders({}, "u1").length);` }, run: true },
{ after: 'layers', id: 'arch-styles', t: 'Architectural Styles: Layered, Hexagonal, MVC/MVVM, Microkernel, Pipes, Event-Driven, SOA, Serverless',
  b: `<p>An <b>architectural style</b> is the overall shape of a system. Most real systems combine a few. Know each one's strength and the trap it sets.</p>
<div class="tw"><table><tr><th>Style</th><th>Shape</th><th>Good for</th><th>Trap</th></tr>
<tr><td><b>Layered (n-tier)</b></td><td>Presentation → application → domain → data</td><td>Typical business apps</td><td>"Sinkhole" layers that only pass calls through</td></tr>
<tr><td><b>Hexagonal / ports and adapters</b>, Onion, Clean</td><td>Domain in the centre; ports (interfaces) at the edge; adapters for HTTP, DB, queues</td><td>Long-lived business logic, testability</td><td>Too many interfaces for a CRUD app</td></tr>
<tr><td><b>Client-server</b></td><td>Clients request; a server responds</td><td>The web, databases</td><td>Server becomes the bottleneck</td></tr>
<tr><td><b>Peer-to-peer</b></td><td>Every node is both client and server</td><td>File sharing (BitTorrent), blockchains, WebRTC calls</td><td>Discovery, trust and NAT traversal</td></tr>
<tr><td><b>Microkernel (plug-in)</b></td><td>Small core + plug-ins that extend it</td><td>VS Code, browsers, Jenkins, ESLint</td><td>Plug-in API becomes impossible to change</td></tr>
<tr><td><b>Pipes and filters</b></td><td>Data flows through independent steps</td><td>Unix pipes, ETL, compilers, media processing</td><td>Hard for interactive flows</td></tr>
<tr><td><b>Event-driven</b></td><td>Components react to published events</td><td>Decoupled services, real-time</td><td>Hard to follow and debug; see <a href="#architecture-event-driven-deep">event-driven</a></td></tr>
<tr><td><b>Space-based</b></td><td>Processing units with replicated in-memory data grids</td><td>Extreme, spiky load (ticketing)</td><td>Complex and costly</td></tr>
<tr><td><b>Blackboard</b></td><td>Specialist modules read and write a shared knowledge store until a solution emerges</td><td>Speech recognition, some AI agent systems</td><td>Hard to control the order of work</td></tr>
<tr><td><b>SOA</b> (with an ESB)</td><td>Enterprise services talk via a central Enterprise Service Bus (often SOAP)</td><td>Large enterprises integrating many systems</td><td>The bus becomes a smart, central bottleneck. Microservices push logic to "smart endpoints, dumb pipes"</td></tr>
<tr><td><b>Microservices</b> and <b>modular monolith</b></td><td>See <a href="#architecture-styles">styles</a></td><td></td><td></td></tr>
<tr><td><b>Serverless</b></td><td>Functions (Lambda, Azure Functions, Cloud Run functions) run per event; you manage no servers</td><td>Spiky or low traffic, glue code, event handlers</td><td>Cold starts, time limits, vendor lock-in, hard local testing</td></tr></table></div>
<h3>MVC, MVP and MVVM (UI patterns)</h3>
<ul><li><b>MVC</b>: Model (data and rules), View (display), Controller (handles input, updates model). Server frameworks like Rails, Spring MVC and Nest controllers follow it.</li><li><b>MVP</b>: the Presenter holds all view logic and talks to a passive View through an interface (older Android, WinForms).</li><li><b>MVVM</b>: the ViewModel exposes state and commands; the View <b>binds</b> to it automatically. Angular components with signals, Vue, SwiftUI and WPF are MVVM-like.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Choosing microservices or serverless for prestige rather than a real need.</li><li>"Hexagonal" folder names without the dependency rule (the domain still imports the ORM).</li></ul></div>` },
{ after: 'ddd', id: 'ddd-tactical', t: 'DDD Tactical Patterns: Rich Models, Aggregates, Domain Services and Events',
  b: `<p><a href="#patterns-ddd">DDD essentials</a> introduced the vocabulary. This lesson shows how the tactical patterns look in code and when they pay off.</p>
<div class="tw"><table><tr><th>Building block</th><th>What it is</th><th>Code clue</th></tr>
<tr><td><b>Entity</b></td><td>Has an identity that lasts while its data changes</td><td><code>Order#42</code> stays the same order when items change</td></tr>
<tr><td><b>Value object</b></td><td>Defined only by its values; immutable; validates itself</td><td><code>Money(100, 'INR')</code>, <code>Email</code>, <code>DateRange</code></td></tr>
<tr><td><b>Aggregate</b> and <b>aggregate root</b></td><td>A consistency boundary; outside code changes it only through the root</td><td><code>order.addItem()</code>, never <code>order.items.push()</code></td></tr>
<tr><td><b>Domain service</b></td><td>A business operation that does not belong to one entity</td><td><code>TransferService.transfer(from, to, amount)</code></td></tr>
<tr><td><b>Domain event</b></td><td>A fact that happened, named in past tense</td><td><code>OrderPlaced</code>, published after the transaction (use the <a href="#architecture-outbox">outbox</a>)</td></tr>
<tr><td><b>Repository</b></td><td>Loads and saves whole aggregates</td><td><code>orders.byId(id)</code>, <code>orders.save(order)</code></td></tr>
<tr><td><b>Factory</b></td><td>Creates complex aggregates in a valid state</td><td><code>Order.create(customer, cart)</code></td></tr>
<tr><td><b>Application service</b> (use case)</td><td>Orchestrates: load, call domain, save, publish. No business rules.</td><td><code>PlaceOrderHandler</code></td></tr></table></div>
<h3>Rich vs anaemic models</h3>
<p>In an <b>anaemic model</b>, entities are bags of getters and setters and every rule lives in services. Rules get duplicated and invariants break. In a <b>rich model</b>, the entity protects its own rules (<i>tell, don't ask</i>). Anaemic is fine for simple CRUD; rich models pay off when rules are many and change often.</p>
<h3>Model-driven design</h3>
<p>The code model and the conversation with domain experts are the same model. If experts say "a claim is <i>escalated</i>", the code has <code>claim.escalate()</code>, not <code>updateStatus(3)</code>. Use cases (what an actor wants to achieve) are a good unit to organise application services around.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Huge aggregates (Customer with all orders) causing lock contention: keep them small, reference others by id.</li><li>Publishing domain events before the transaction commits.</li><li>Applying full tactical DDD to simple CRUD screens.</li></ul></div>`,
  ex: { l: 'js', c: `
class Money {
  constructor(amount, currency) { if (amount < 0) throw new Error("negative money"); this.amount = amount; this.currency = currency; Object.freeze(this); }
  add(o) { if (o.currency !== this.currency) throw new Error("currency mismatch"); return new Money(this.amount + o.amount, this.currency); }
  toString() { return this.currency + " " + this.amount; }
}
class Order {                                    // aggregate root
  #items = []; #status = "open"; events = [];
  constructor(id) { this.id = id; }
  addItem(sku, price, qty) {
    if (this.#status !== "open") throw new Error("order is " + this.#status);
    if (this.#items.length >= 3) throw new Error("max 3 lines per order");
    this.#items.push({ sku, price, qty });
  }
  total() { return this.#items.reduce((t, i) => t.add(new Money(i.price.amount * i.qty, i.price.currency)), new Money(0, "INR")); }
  place() { this.#status = "placed"; this.events.push({ type: "OrderPlaced", orderId: this.id, total: this.total().toString() }); }
}
const o = new Order("ord-42");
o.addItem("PEN", new Money(20, "INR"), 5);
o.addItem("BOOK", new Money(450, "INR"), 1);
o.place();
console.log("total:", o.total().toString());
console.log("events:", JSON.stringify(o.events));
try { o.addItem("MUG", new Money(300, "INR"), 1); } catch (e) { console.log("rule protected:", e.message); }` }, run: true },
{ after: 'ddd-tactical', id: 'enterprise-patterns', t: 'Enterprise Application Patterns: Transaction Script, Active Record, Data Mapper, Unit of Work, Identity Map, DTOs',
  b: `<p>Martin Fowler's <i>Patterns of Enterprise Application Architecture</i> named the patterns inside every ORM and backend framework. Knowing them explains why TypeORM, Prisma, Hibernate and Entity Framework behave as they do.</p>
<h3>Organising business logic</h3>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Use when</th></tr>
<tr><td><b>Transaction Script</b></td><td>One procedure per use case that does everything</td><td>Simple logic; fast to write</td></tr>
<tr><td><b>Table Module</b></td><td>One class per table handling all its rows</td><td>Record-set-centric tools (rare today)</td></tr>
<tr><td><b>Domain Model</b></td><td>Rich objects with behaviour (see <a href="#patterns-ddd-tactical">DDD tactical</a>)</td><td>Complex, changing rules</td></tr>
<tr><td><b>Service Layer</b></td><td>A boundary of use-case operations over the domain</td><td>Several clients (API, jobs, CLI) share logic</td></tr></table></div>
<h3>Talking to the database</h3>
<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Example</th></tr>
<tr><td><b>Active Record</b></td><td>The object knows how to save itself: <code>user.save()</code></td><td>Rails, Laravel Eloquent, TypeORM's <code>BaseEntity</code></td></tr>
<tr><td><b>Data Mapper</b></td><td>Separate mapper/repository moves data between objects and tables; objects know nothing about the DB</td><td>TypeORM repositories, Hibernate, Doctrine</td></tr>
<tr><td><b>Unit of Work</b></td><td>Tracks changed objects during a request and writes them all in one transaction at the end</td><td>EF Core <code>SaveChanges()</code>, Hibernate session flush, MikroORM <code>em.flush()</code></td></tr>
<tr><td><b>Identity Map</b></td><td>Each row is loaded once per unit of work; the same id gives the same object</td><td>Prevents two different copies of user 7 in one request</td></tr>
<tr><td><b>Lazy Load</b></td><td>Load related data only when accessed</td><td>ORM relations (watch for N+1)</td></tr>
<tr><td><b>Optimistic Offline Lock</b></td><td>A version column detects concurrent edits</td><td><code>@VersionColumn</code></td></tr></table></div>
<h3>DTOs and mappers</h3>
<p>A <b>Data Transfer Object</b> is a plain shape for crossing a boundary (API request/response, message). Mapping entity ↔ DTO in one place (a mapper) means renaming a DB column never breaks the public API, and internal fields (password hashes) never leak.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Returning ORM entities straight from controllers.</li><li>Transaction scripts that grow to 500 lines: time to move rules into a domain model.</li><li>Long-lived units of work that hold thousands of tracked objects in memory.</li></ul></div>`,
  ex: { l: 'js', c: `
// Identity map + unit of work in 25 lines
const table = { 7: { id: 7, name: "Meera", email: "m@x.io", passwordHash: "$argon2id$..." } };
let selects = 0;
class UnitOfWork {
  identity = new Map(); dirty = new Set();
  load(id) {
    if (!this.identity.has(id)) { selects++; this.identity.set(id, { ...table[id] }); }
    return this.identity.get(id);
  }
  markDirty(obj) { this.dirty.add(obj); }
  commit() { for (const o of this.dirty) table[o.id] = { ...o }; console.log("COMMIT: " + this.dirty.size + " UPDATE(s) in one transaction"); }
}
const uow = new UnitOfWork();
const a = uow.load(7), b = uow.load(7);
console.log("same object:", a === b, "| SELECTs:", selects);
a.name = "Meera K"; uow.markDirty(a); b.email = "meera@x.io"; uow.markDirty(b);
uow.commit();

// DTO mapper: never leak internal fields
const toUserDto = u => ({ id: u.id, displayName: u.name, email: u.email });
console.log(toUserDto(table[7]));` }, run: true },
]);

/* ================================ SECURITY ================================ */
add('security', [
{ after: 'encryption', id: 'crypto-practice', t: 'Cryptography in Practice: Symmetric, Asymmetric, Key Exchange, MACs and KDFs',
  b: `<p>You should never invent cryptography, but you must <b>choose and combine</b> it correctly. Here is the working knowledge a developer needs.</p>
<div class="tw"><table><tr><th>Tool</th><th>Use today</th><th>Avoid</th></tr>
<tr><td><b>Symmetric encryption</b> (one shared key)</td><td>AES-256-GCM or ChaCha20-Poly1305 (authenticated encryption: hides <i>and</i> detects tampering)</td><td>AES-ECB, AES-CBC without a MAC, DES/3DES, RC4</td></tr>
<tr><td><b>Asymmetric encryption / key exchange</b> (public + private key)</td><td>ECDHE with X25519 for key exchange; RSA-OAEP (3072-bit+) if you must encrypt with RSA</td><td>RSA with PKCS#1 v1.5 padding for encryption; keys under 2048 bits</td></tr>
<tr><td><b>Signatures</b></td><td>Ed25519, ECDSA P-256, RSA-PSS</td><td>DSA, SHA-1 signatures</td></tr>
<tr><td><b>Hashes</b></td><td>SHA-256/384/512, SHA-3, BLAKE2/3</td><td>MD5, SHA-1 for anything security-related</td></tr>
<tr><td><b>MAC</b> (message authentication code)</td><td>HMAC-SHA-256 for webhooks, signed cookies, API request signing</td><td>Plain <code>hash(secret + message)</code> (length-extension attacks)</td></tr>
<tr><td><b>Key derivation</b></td><td>HKDF to derive keys from a secret; Argon2id, scrypt or bcrypt for passwords (see <a href="#security-passwords">passwords</a>)</td><td>Using a password directly as a key</td></tr>
<tr><td><b>Randomness</b></td><td><code>crypto.getRandomValues</code>, <code>crypto.randomUUID</code>, Node <code>crypto.randomBytes</code></td><td><code>Math.random()</code> for tokens or ids</td></tr></table></div>
<h3>How the pieces combine (TLS 1.3 as the example)</h3>
<ol class="flow"><li><span>Client and server do an <b>ECDHE key exchange</b>: each sends a public value and both compute the same secret, which never crosses the network.</span></li><li><span>The server <b>signs</b> the handshake with its certificate's private key, proving its identity.</span></li><li><span><b>HKDF</b> derives session keys from the shared secret.</span></li><li><span>All data is encrypted with <b>AES-GCM or ChaCha20-Poly1305</b>.</span></li><li><span>New keys every connection give <b>forward secrecy</b>: stealing the server key later does not decrypt old traffic.</span></li></ol>
<h3>Rules that prevent real bugs</h3>
<ul><li>Never reuse a nonce/IV with the same key in GCM: it can reveal plaintext and the authentication key. Use random 96-bit nonces and rotate keys long before 2³² messages.</li><li>Compare MACs and tokens with a constant-time compare (<code>crypto.timingSafeEqual</code>).</li><li>Use a high-level library (libsodium, Web Crypto, Tink) rather than raw primitives.</li><li>Encrypt with <b>envelope encryption</b>: a data key encrypts the data; a master key in a KMS encrypts the data key (see <a href="#devsecops-cloud-security">cloud security</a>).</li></ul>
<h3>Post-quantum cryptography</h3>
<p>Large quantum computers would break RSA and elliptic-curve crypto. NIST standardised ML-KEM (FIPS 203) for key exchange and ML-DSA / SLH-DSA (FIPS 204/205) for signatures in 2024. Major browsers, Cloudflare and OpenSSL 3.5+ already use <b>hybrid</b> key exchange (X25519 + ML-KEM-768) in TLS. For your apps: keep libraries current, inventory where you use crypto ("crypto agility"), and check your platform's docs for PQC support.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Base64 or XOR called "encryption".</li><li>Hard-coded keys in source or images.</li><li>Encrypting without authenticating (CBC without MAC), allowing padding-oracle attacks.</li></ul></div>`,
  ex: { l: 'js', c: `
// Toy Diffie-Hellman with BigInt: both sides get the same secret without sending it.
// (Real systems use X25519 with 255-bit numbers; never use these tiny values.)
const modpow = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
const p = 4294967291n, g = 5n;               // public: prime and generator
const alicePrivate = 123456789n, bobPrivate = 987654321n;
const A = modpow(g, alicePrivate, p);         // Alice sends A
const B = modpow(g, bobPrivate, p);           // Bob sends B
console.log("on the wire:", String(A), String(B));
const aliceSecret = modpow(B, alicePrivate, p);
const bobSecret = modpow(A, bobPrivate, p);
console.log("Alice computes:", String(aliceSecret));
console.log("Bob computes:  ", String(bobSecret));
console.log("same shared secret:", aliceSecret === bobSecret, "- an eavesdropper only saw A and B");` }, run: true },
{ after: 'crypto-practice', id: 'pki', t: 'PKI and the Certificate Lifecycle',
  b: `<p>A <b>Public Key Infrastructure</b> is the system that lets you trust that a public key really belongs to <code>bank.example</code>. It is made of certificate authorities, certificates, policies and the tooling that issues, renews and revokes them.</p>
<h3>Chain of trust</h3>
<ol class="flow"><li><span><b>Root CA</b>: its certificate is pre-installed in operating systems and browsers (trust stores). Its key is kept offline in hardware (HSM).</span></li><li><span><b>Intermediate CA</b>: signed by the root; does the daily signing. If compromised, it can be revoked without replacing the root.</span></li><li><span><b>Leaf certificate</b>: your server's certificate, signed by the intermediate. Your server must send leaf + intermediate.</span></li></ol>
<h3>Lifecycle</h3>
<div class="tw"><table><tr><th>Step</th><th>What happens</th></tr>
<tr><td>Generate key + CSR</td><td>You create a private key (never leaves your server or KMS) and a Certificate Signing Request with the names (SAN)</td></tr>
<tr><td>Validation</td><td>The CA checks you control the domain: <b>DV</b> (HTTP or DNS challenge), <b>OV</b>/<b>EV</b> also check the organisation</td></tr>
<tr><td>Issue and log</td><td>The CA signs it and records it in public <b>Certificate Transparency</b> logs; browsers require this. You can monitor CT logs for certificates issued for your domains.</td></tr>
<tr><td>Deploy and monitor</td><td>Install; alert well before expiry</td></tr>
<tr><td>Renew</td><td>Automate with <b>ACME</b> (Let's Encrypt, cert-manager, Caddy, cloud managed certs)</td></tr>
<tr><td>Revoke</td><td>If the key leaks: revoke. Browsers check via CRLs (and some via OCSP); Let's Encrypt ended its OCSP service in 2025 and uses CRLs</td></tr></table></div>
<h3>Lifetimes are shrinking</h3>
<p>Public TLS certificates are limited to 398 days today, and the CA/Browser Forum has agreed to step this down: 200 days from March 2026, 100 days from March 2027 and 47 days from March 2029. Manual renewal will not survive this: automate everything.</p>
<h3>Private PKI</h3>
<ul><li>Internal services and <a href="#networking-mtls-certs">mTLS</a> use a private CA (cloud private CA, HashiCorp Vault PKI, step-ca, a service mesh's built-in CA).</li><li>Plan for failure: two intermediates, documented root rotation, short-lived leaf certs (hours or days) so revocation matters less.</li><li>Other PKI uses: code signing, S/MIME email, SSH certificates, device identity, document signing.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Missing intermediate certificate: works in Chrome (which fetches it), fails in curl and mobile apps.</li><li>Expired certificates causing outages: the most avoidable incident there is.</li><li>Certificate pinning in mobile apps that bricks the app at rotation time.</li><li>Private keys committed to repos or copied between servers by email.</li></ul></div>` },
{ after: 'oidc', id: 'identity-protocols', t: 'Enterprise Identity: SSO, SAML, LDAP, Kerberos and Federation',
  b: `<p>Companies want one login for all tools and one place to disable a leaver. These protocols make that work. You will meet them when selling B2B software ("Do you support SSO?") or integrating with corporate networks.</p>
<div class="tw"><table><tr><th>Protocol</th><th>What it does</th><th>Where you meet it</th></tr>
<tr><td><b>SSO</b> (single sign-on)</td><td>The idea: log in once at an identity provider (IdP), access many apps</td><td>Okta, Microsoft Entra ID, Google Workspace, Ping, Keycloak</td></tr>
<tr><td><b>OIDC</b></td><td>Modern SSO on top of OAuth 2 with JSON tokens (see <a href="#security-oidc">OIDC</a>)</td><td>New apps, mobile, SPAs</td></tr>
<tr><td><b>SAML 2.0</b></td><td>Older XML-based SSO: the IdP sends a signed XML assertion through the browser to your app</td><td>Most enterprise customers still require it</td></tr>
<tr><td><b>SCIM</b></td><td>Provisioning: the IdP creates, updates and deactivates users in your app automatically</td><td>Enterprise plans; vital for off-boarding</td></tr>
<tr><td><b>LDAP</b> / Active Directory</td><td>A directory of users and groups queried over the network (LDAPS = over TLS)</td><td>On-premises apps, VPNs, Linux login</td></tr>
<tr><td><b>Kerberos</b></td><td>Ticket-based authentication inside a Windows domain; users get tickets from a Key Distribution Center</td><td>Windows networks, "integrated" login to intranet apps</td></tr>
<tr><td><b>RADIUS</b></td><td>Central authentication for network access</td><td>Wi-Fi (WPA2/3-Enterprise), VPNs, network devices</td></tr></table></div>
<h3>Federation</h3>
<p><b>Federated identity</b> means your app trusts another organisation's IdP. A customer's employees log in with their own corporate account; you never store their passwords. Each customer tenant gets its own IdP connection (SAML metadata or OIDC issuer), and you map their groups to your roles.</p>
<h3>Implementing SAML safely</h3>
<ul><li>Use a maintained library or an identity broker (Auth0, WorkOS, Keycloak, Entra External ID); SAML XML signature handling is a classic source of critical bugs.</li><li>Validate signature, audience, recipient, expiry (<code>NotOnOrAfter</code>) and reject replays of the same assertion id.</li><li>Decide how SSO users are linked to existing accounts: by verified email domain, never by unverified email.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>SSO without SCIM: leavers keep access to your app for months.</li><li>Allowing password login to bypass enforced SSO.</li><li>Trusting the email in an assertion from any IdP for any tenant.</li></ul></div>` },
{ after: 'pki', id: 'network-security', t: 'Network Security: Firewalls, Segmentation, DMZ, VPN, IDS/IPS and WAF',
  b: `<p>Network controls limit who can reach what. They are not enough on their own (see <a href="#security-zero-trust">zero trust</a>), but they shrink the attack surface and slow attackers down.</p>
<div class="tw"><table><tr><th>Control</th><th>What it does</th><th>Cloud equivalent</th></tr>
<tr><td><b>Firewall</b> (stateful)</td><td>Allows or blocks traffic by IP, port and protocol; remembers connections so replies are allowed</td><td>Security groups, NSGs, VPC firewall rules</td></tr>
<tr><td><b>Next-generation firewall</b></td><td>Also inspects applications, users and threats (TLS inspection, URL filtering)</td><td>Azure Firewall Premium, AWS Network Firewall, Palo Alto</td></tr>
<tr><td><b>Host-based firewall</b></td><td>Rules on the machine itself</td><td><code>nftables</code>/<code>iptables</code>, Windows Defender Firewall</td></tr>
<tr><td><b>Segmentation</b> / VLANs / subnets</td><td>Split the network so a breach in one zone cannot reach the others</td><td>Separate subnets and VNets/VPCs per tier; K8s <a href="#k8s-advanced-netpol">network policies</a></td></tr>
<tr><td><b>DMZ</b> (perimeter network)</td><td>A zone for internet-facing systems, isolated from internal ones</td><td>Public subnet with only load balancers; apps and databases in private subnets</td></tr>
<tr><td><b>VPN</b></td><td>Encrypted tunnel into a private network (IPsec, WireGuard)</td><td>Site-to-site VPN, client VPN; often replaced by ZTNA</td></tr>
<tr><td><b>Bastion / jump host</b></td><td>The single, audited entry point for admin access</td><td>Azure Bastion, AWS SSM Session Manager (no open SSH port at all)</td></tr>
<tr><td><b>IDS / IPS</b></td><td>Detect (IDS) or block (IPS) known attack patterns in traffic; network (NIDS) or host (HIDS) based</td><td>Suricata, Zeek, cloud threat detection (GuardDuty, Defender)</td></tr>
<tr><td><b>WAF</b></td><td>Blocks common web attacks (SQLi, XSS patterns, bad bots) at layer 7</td><td>Cloudflare, AWS WAF, Azure Front Door WAF with OWASP rule sets</td></tr>
<tr><td><b>DDoS protection</b></td><td>Absorbs floods (volumetric, protocol, application layer)</td><td>CDN edge, AWS Shield, Azure DDoS Protection</td></tr></table></div>
<h3>Other network threats to know</h3>
<ul><li><b>DNS</b>: cache poisoning and spoofing (mitigated by DNSSEC and DNS over HTTPS/TLS); keep registrar accounts locked with MFA.</li><li><b>ARP spoofing</b> and rogue access points / evil twins on local networks: why TLS everywhere matters even inside the office.</li><li><b>Wi-Fi</b>: use WPA3 (or WPA2-Enterprise); WEP and WPS are broken.</li><li><b>NAC</b> (network access control) checks devices before they join the network.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li><code>0.0.0.0/0</code> allowed to SSH, RDP or the database "temporarily".</li><li>A flat network where every server can reach every other one.</li><li>Trusting traffic because it comes from inside the network.</li></ul></div>`,
  ex: { l: 'js', c: `
// A tiny stateless firewall: first matching rule wins, default deny
const rules = [
  { action: "allow", from: "0.0.0.0/0",   port: 443, note: "public HTTPS to load balancer" },
  { action: "allow", from: "10.0.1.0/24", port: 5432, note: "app subnet -> Postgres" },
  { action: "allow", from: "10.0.9.10/32", port: 22,  note: "bastion -> SSH" },
  { action: "deny",  from: "0.0.0.0/0",   port: "*", note: "default deny" },
];
const toInt = ip => ip.split(".").reduce((n, o) => n * 256 + Number(o), 0);
function inCidr(ip, cidr) {
  const [base, bits] = cidr.split("/"); const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
}
function check(ip, port) {
  const r = rules.find(r => inCidr(ip, r.from) && (r.port === "*" || r.port === port));
  return ip + ":" + port + " -> " + r.action.toUpperCase() + " (" + r.note + ")";
}
console.log(check("203.0.113.7", 443));
console.log(check("203.0.113.7", 5432));
console.log(check("10.0.1.25", 5432));
console.log(check("10.0.2.25", 22));
console.log(check("10.0.9.10", 22));` }, run: true },
{ after: 'network-security', id: 'zero-trust', t: 'Zero Trust, Defense in Depth and the CIA Triad',
  b: `<p>Three ideas frame almost every security decision.</p>
<h3>The CIA triad</h3>
<div class="tw"><table><tr><th>Goal</th><th>Meaning</th><th>Example controls</th></tr>
<tr><td><b>Confidentiality</b></td><td>Only the right people can read data</td><td>Encryption, access control, tenant isolation</td></tr>
<tr><td><b>Integrity</b></td><td>Data is not changed without authorisation, and changes are detectable</td><td>Hashes, signatures, MACs, audit logs, DB constraints</td></tr>
<tr><td><b>Availability</b></td><td>Systems and data are there when needed</td><td>Redundancy, backups, DDoS protection, rate limits</td></tr></table></div>
<p>Security <b>risk</b> = likelihood that a threat exploits a vulnerability × the impact on one of these three.</p>
<h3>Defense in depth</h3>
<p>Assume any single control will fail, and stack independent layers: identity (MFA) → device security → network segmentation → application checks (authz, validation) → data encryption → monitoring and response. An attacker must beat all of them; you need only one to stop or reveal them.</p>
<h3>Zero trust</h3>
<p>The old model trusted anything inside the corporate network ("castle and moat"). <b>Zero trust</b> (NIST SP 800-207) says: never trust based on network location; verify every request.</p>
<ul><li><b>Verify explicitly</b>: every request is authenticated and authorised using identity, device health, location and risk.</li><li><b>Least privilege</b>: just-in-time and just-enough access; short-lived credentials.</li><li><b>Assume breach</b>: segment everything (microsegmentation), encrypt internal traffic (mTLS), monitor continuously.</li></ul>
<p>In practice: SSO with MFA and conditional access for every app; <b>ZTNA</b> (identity-aware proxies such as Cloudflare Access, Google IAP, Entra Private Access) instead of a flat VPN; workload identity and mTLS between services; device posture checks. Google's BeyondCorp is the well-known early example.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Buying a "zero trust product" while internal services still accept any request from the VPC.</li><li>Long-lived admin accounts with standing access.</li><li>Ignoring availability as a security goal.</li></ul></div>`,
  ex: { l: 'js', c: `
// Zero-trust style policy decision: every request is evaluated, no "inside = trusted"
function decide(req) {
  const reasons = [];
  if (!req.user) return "DENY: no identity";
  if (!req.mfa) reasons.push("MFA missing");
  if (!req.device.managed || req.device.osOutdated) reasons.push("device not compliant");
  if (req.resource.sensitivity === "high" && !req.user.roles.includes(req.resource.role)) reasons.push("role " + req.resource.role + " required");
  if (req.risk === "high") reasons.push("risky sign-in (impossible travel)");
  return reasons.length ? "DENY: " + reasons.join(", ") : "ALLOW (token valid 15 min)";
}
const base = { user: { id: "u1", roles: ["dev"] }, mfa: true, device: { managed: true, osOutdated: false }, risk: "low" };
console.log("dev -> wiki:", decide({ ...base, resource: { sensitivity: "low" } }));
console.log("dev -> payroll:", decide({ ...base, resource: { sensitivity: "high", role: "hr" } }));
console.log("office network, old laptop:", decide({ ...base, network: "office", device: { managed: true, osOutdated: true }, resource: { sensitivity: "low" } }));` }, run: true },
{ after: 'owasp', id: 'attacks', t: 'Attack Catalogue: Social Engineering, Credential Attacks, MITM, Replay, DoS and Malware',
  b: `<p>Web attacks are covered in <a href="#security-owasp">OWASP</a>, <a href="#security-xss-deep">XSS</a> and <a href="#security-injection">injection</a>. These are the other attacks every engineer should recognise.</p>
<h3>People-focused</h3>
<ul><li><b>Phishing</b>: fake emails that steal credentials or install malware. Variants: <b>spear phishing</b> (targeted), <b>whaling</b> (executives), <b>smishing</b> (SMS), <b>vishing</b> (voice, now often AI-cloned voices), QR-code phishing.</li><li><b>Pretexting / impersonation</b>: "I'm from IT, read me the code". <b>Tailgating</b>: following someone through a secure door. <b>Shoulder surfing</b>, <b>dumpster diving</b>.</li><li><b>Business email compromise</b>: fake CEO asks finance for an urgent transfer.</li><li>Defences: phishing-resistant MFA (<a href="#security-mfa">passkeys</a>), verification over a second channel for payments, training, reporting buttons.</li></ul>
<h3>Credentials</h3>
<div class="tw"><table><tr><th>Attack</th><th>How</th><th>Defence</th></tr>
<tr><td>Brute force</td><td>Many passwords against one account</td><td>Lockouts with backoff, rate limits</td></tr>
<tr><td>Password spraying</td><td>One common password against many accounts (evades lockouts)</td><td>Ban common passwords, MFA, detect many-users-one-IP</td></tr>
<tr><td>Credential stuffing</td><td>Leaked username/password pairs from other sites</td><td>MFA, breached-password checks, bot detection</td></tr>
<tr><td>Pass-the-hash / token theft</td><td>Reuse a stolen hash, session cookie or token</td><td>Short-lived tokens, device binding, EDR</td></tr></table></div>
<h3>Network and protocol</h3>
<ul><li><b>Man-in-the-middle</b>: attacker relays and reads traffic (rogue Wi-Fi, ARP or DNS spoofing). Defence: TLS everywhere, HSTS.</li><li><b>Replay attack</b>: resend a captured valid message (a signed webhook, a payment request). Defence: timestamps + nonces + idempotency keys.</li><li><b>DoS / DDoS</b>: exhaust bandwidth, connections or CPU, from one source or a botnet. Defence: CDN/edge protection, rate limits, autoscaling, cheap rejection paths.</li></ul>
<h3>Software and malware</h3>
<ul><li><b>Buffer overflow</b>: writing past a buffer in C/C++ to run attacker code; why memory-safe languages are recommended. <b>Directory traversal</b>: <code>../../etc/passwd</code> in file paths. <b>Privilege escalation</b>: user → admin via a bug or misconfiguration.</li><li><b>Malware</b>: viruses, worms, trojans, <b>ransomware</b> (encrypts data, demands payment; defend with offline/immutable backups), spyware, rootkits, botnets.</li><li><b>Zero-day</b>: a vulnerability with no patch yet. <b>Supply chain</b>, <b>typosquatting</b> (<code>reqeusts</code> package) and <b>watering hole</b> (compromising a site the target visits).</li><li><b>APT</b>: a well-funded group that stays hidden in a network for months.</li></ul>`,
  ex: { l: 'js', c: `
// Replay protection for signed requests: reject old timestamps and reused nonces
const seen = new Map();                         // nonce -> expiry (use Redis with TTL in production)
const WINDOW = 5 * 60 * 1000;
function acceptRequest({ nonce, timestamp }, now) {
  if (Math.abs(now - timestamp) > WINDOW) return "REJECT: timestamp outside 5-minute window";
  if (seen.has(nonce)) return "REJECT: nonce already used (replay)";
  seen.set(nonce, now + WINDOW);
  return "ACCEPT";
}
const now = Date.UTC(2026, 11, 5, 10, 0, 0);
const req = { nonce: "a1b2c3", timestamp: now - 2000, body: "transfer 500" };
console.log("original:", acceptRequest(req, now));
console.log("replayed 10s later:", acceptRequest(req, now + 10000));
console.log("replayed next day with new nonce:", acceptRequest({ ...req, nonce: "zz9" }, now + 86400000));` }, run: true },
]);

/* ================================ DEVSECOPS ================================ */
add('devsecops', [
{ after: 'threat', id: 'threat-modeling-deep', t: 'Threat Modelling Workflows: Attack Surfaces, PASTA, Attack Trees and Risk Scoring',
  b: `<p><a href="#devsecops-threat">STRIDE</a> tells you <i>what kinds</i> of threats to look for. A threat-modelling <b>workflow</b> tells you how to run the session and decide what to fix first.</p>
<h3>The four questions (Threat Modeling Manifesto)</h3>
<ol class="flow"><li><span><b>What are we working on?</b> Draw a data-flow diagram: users, processes, data stores, external systems, and <b>trust boundaries</b> (internet → API, API → database, tenant → tenant).</span></li><li><span><b>What can go wrong?</b> Apply STRIDE per element and per boundary crossing.</span></li><li><span><b>What are we going to do about it?</b> Mitigate, accept, transfer or remove the feature. Create tickets.</span></li><li><span><b>Did we do a good job?</b> Review after release and after incidents.</span></li></ol>
<h3>Attack surface mapping</h3>
<p>List every way in: public endpoints, admin panels, webhooks, file uploads, message consumers, third-party scripts, CI/CD, cloud consoles, employees' laptops. Each entry point should have an owner, authentication and monitoring. Fewer entry points = less to defend.</p>
<h3>Other methods</h3>
<div class="tw"><table><tr><th>Method</th><th>Idea</th><th>Use when</th></tr>
<tr><td><b>Attack trees</b></td><td>Goal at the root ("steal card data"), ways to achieve it as branches</td><td>Thinking like an attacker about one high-value asset</td></tr>
<tr><td><b>PASTA</b></td><td>Seven-stage, risk-centric process from business objectives to attack simulation</td><td>Large, regulated systems</td></tr>
<tr><td><b>LINDDUN</b></td><td>Privacy threats (linkability, identifiability, ...)</td><td>Personal data features</td></tr>
<tr><td><b>DREAD</b></td><td>Score damage, reproducibility, exploitability, affected users, discoverability</td><td>Rough ranking (subjective; many teams prefer simple high/medium/low)</td></tr></table></div>
<h3>Risk quantification</h3>
<ul><li>Qualitative: likelihood (1–5) × impact (1–5) on a risk matrix.</li><li>Quantitative: <b>ALE</b> (annualised loss expectancy) = SLE (single loss expectancy, cost of one incident) × ARO (expected incidents per year). Compare ALE to the cost of a control. FAIR is a formal model for this.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>A once-a-year 3-hour workshop instead of 20 minutes per significant design change.</li><li>Threat models that produce a document but no tickets.</li></ul></div>`,
  ex: { l: 'js', c: `
// Rank threats by annualised loss and compare with the control's cost
const threats = [
  { name: "Credential stuffing on login", sle: 40000, aro: 2, control: "MFA + bot detection", cost: 15000, reduction: 0.9 },
  { name: "Cross-tenant data leak (IDOR)", sle: 500000, aro: 0.1, control: "Authz tests + RLS", cost: 20000, reduction: 0.8 },
  { name: "DDoS on marketing site", sle: 5000, aro: 1, control: "Premium DDoS plan", cost: 30000, reduction: 0.95 },
];
for (const t of threats) {
  const ale = t.sle * t.aro, saved = ale * t.reduction;
  console.log(t.name.padEnd(32), "ALE $" + ale, "| control saves $" + saved + "/yr for $" + t.cost, saved > t.cost ? "-> DO IT" : "-> accept / cheaper option");
}` }, run: true },
{ after: 'scanning', id: 'security-testing', t: 'Security Testing and Tools: Pen Tests, nmap, Burp/ZAP, Vulnerability Scanners',
  b: `<p>Automated scanning in CI (<a href="#devsecops-scanning">SAST, SCA, DAST</a>) catches known patterns. People and specialised tools find the rest. You should know what each tool does, even if a security team runs them.</p>
<div class="tw"><table><tr><th>Tool</th><th>Purpose</th></tr>
<tr><td><b>nmap</b></td><td>Discover hosts, open ports and service versions</td></tr>
<tr><td><b>Burp Suite</b>, <b>OWASP ZAP</b></td><td>Intercepting proxies for web testing: replay and modify requests, scan for XSS/SQLi, fuzz parameters</td></tr>
<tr><td><b>Nessus</b>, <b>OpenVAS</b>, <b>Qualys</b>, cloud scanners</td><td>Vulnerability scanners: compare installed software and configs against known CVEs</td></tr>
<tr><td><b>Wireshark</b>, <b>tcpdump</b></td><td>Packet capture and protocol analysis (see <a href="#networking-packet-capture">packet capture</a>)</td></tr>
<tr><td><b>Metasploit</b></td><td>Exploitation framework used by pen testers to prove impact</td></tr>
<tr><td><b>Kali Linux</b></td><td>A Linux distribution bundling these tools</td></tr>
<tr><td><b>Online helpers</b></td><td>VirusTotal (file/URL reputation), urlscan.io, Shodan (internet-exposed devices), whois/dig for recon</td></tr></table></div>
<h3>Typical commands</h3>
<pre><code># only against systems you are authorised to test
nmap -sV -Pn staging.example.com            # services and versions
nmap -p 1-65535 --open 10.0.1.0/24          # every open port in a subnet
nmap --script ssl-enum-ciphers -p 443 example.com   # weak TLS settings</code></pre>
<h3>Penetration tests</h3>
<ul><li><b>Rules of engagement</b> first: written permission, scope (which hosts, which attacks), time windows, contacts, how to handle found data. Testing without permission is illegal in most countries.</li><li>Phases: reconnaissance → scanning → exploitation → post-exploitation (privilege escalation, lateral movement) → reporting with severity and fixes.</li><li><b>Black box</b> (no knowledge), <b>grey box</b> (some credentials/docs), <b>white box</b> (full source): grey box gives the best value per day.</li></ul>
<h3>Teams</h3>
<p><b>Red team</b> attacks like a real adversary; <b>blue team</b> defends and detects; <b>purple team</b> works together so each attack improves a detection. Bug bounty programmes (HackerOne, Bugcrowd) add continuous outside testing. Practice legally on Hack The Box, TryHackMe, PortSwigger Web Security Academy and picoCTF.</p>` },
{ after: 'secrets-scanning', id: 'cloud-security', t: 'Cloud Security: Shared Responsibility, IAM, KMS and Posture Management',
  b: `<p>Most cloud breaches are not clever hacks; they are misconfigurations: a public bucket, an over-powered access key, an open database port. Cloud security is mostly about getting the defaults and the identities right, then watching for drift.</p>
<h3>Shared responsibility</h3>
<div class="tw"><table><tr><th>Model</th><th>Provider secures</th><th>You secure</th></tr>
<tr><td>IaaS (VMs)</td><td>Hardware, hypervisor, data centre</td><td>OS patches, network rules, apps, data, identities</td></tr>
<tr><td>PaaS / containers (AKS, App Service, Cloud Run)</td><td>Plus OS and runtime platform</td><td>App code, config, network exposure, data, identities</td></tr>
<tr><td>SaaS</td><td>Almost everything</td><td>Who has access, data you put in, configuration</td></tr></table></div>
<p>In every model, <b>identity, data and configuration are always yours</b>.</p>
<h3>Identity and access (IAM)</h3>
<ul><li>No long-lived access keys: use workload identity / managed identities and <a href="#cicd-oidc">OIDC from CI</a>.</li><li>Least privilege with scoped roles; review unused permissions (IAM Access Analyzer, Entra permissions management).</li><li>Separate accounts/subscriptions per environment; guardrails with organisation policies (SCPs, Azure Policy).</li><li>Break-glass accounts with MFA, stored securely, alerted on use.</li></ul>
<h3>Keys and encryption (KMS)</h3>
<p>A Key Management Service (AWS KMS, Azure Key Vault, Google Cloud KMS) keeps master keys in HSMs; keys never leave it. <b>Envelope encryption</b>: KMS generates a data key; you encrypt data locally with it, store the <i>encrypted</i> data key next to the data, and ask KMS to decrypt the data key when needed. Rotation means rotating the master key without re-encrypting all data. Use customer-managed keys when compliance requires control or crypto-shredding (delete the key = data unreadable).</p>
<h3>Posture and workload protection</h3>
<ul><li><b>CSPM</b> (cloud security posture management) continuously checks configuration against benchmarks (CIS, provider best practices): Microsoft Defender for Cloud, AWS Security Hub, Wiz, Prisma Cloud.</li><li><b>CWPP</b> protects running workloads (VMs, containers); <b>CNAPP</b> bundles posture, workload, identity (CIEM) and IaC scanning into one platform.</li><li>Turn on audit logs (CloudTrail, Azure Activity Log) for every account and ship them to a separate, locked-down account.</li><li>Multi-region: replicate keys and secrets deliberately; make sure policies and logging are identical in every region.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Public storage buckets for "temporary" sharing.</li><li>Developers with Owner/AdministratorAccess on production.</li><li>Fixing findings by hand in the console instead of in IaC, so they come back.</li></ul></div>` },
{ after: 'audit', id: 'frameworks', t: 'Security Frameworks and Compliance: NIST CSF, ISO 27001, SOC 2, PCI DSS, CIS, MITRE',
  b: `<p>Frameworks give a shared checklist of what "secure enough" means. Customers and auditors ask for them, and they are a good map of controls you might be missing.</p>
<div class="tw"><table><tr><th>Framework</th><th>What it is</th><th>Who asks for it</th></tr>
<tr><td><b>NIST Cybersecurity Framework 2.0</b></td><td>Six functions: Govern, Identify, Protect, Detect, Respond, Recover</td><td>Common baseline worldwide, US government suppliers</td></tr>
<tr><td><b>ISO/IEC 27001:2022</b></td><td>Certifiable information security management system (ISMS) with Annex A controls; audited by accredited bodies</td><td>Enterprise customers, especially in Europe and Asia</td></tr>
<tr><td><b>SOC 2</b></td><td>US audit report on Trust Services Criteria (security, availability, confidentiality, processing integrity, privacy). Type I = design at a point in time; Type II = controls working over 3–12 months</td><td>B2B SaaS customers in North America</td></tr>
<tr><td><b>PCI DSS 4.0.1</b></td><td>Rules for systems that store, process or transmit card data</td><td>Anyone handling cards; reduce scope by using a payment provider's hosted fields</td></tr>
<tr><td><b>CIS Controls and Benchmarks</b></td><td>Prioritised safeguards (IG1 basics first) and hardening guides per OS/cloud/Kubernetes</td><td>Engineers hardening systems; CSPM tools check them</td></tr>
<tr><td><b>OWASP ASVS, SAMM, Top 10</b></td><td>Application security verification levels, maturity model, top risks</td><td>App teams, security requirements</td></tr>
<tr><td><b>HIPAA, GDPR, NIS2, EU Cyber Resilience Act, EU DORA</b></td><td>Laws: health data (US), personal data (EU), critical sectors (EU), products with digital elements (EU), financial resilience (EU)</td><td>Depends on industry and region</td></tr></table></div>
<h3>Threat frameworks</h3>
<ul><li><b>MITRE ATT&amp;CK</b>: a catalogue of real attacker tactics and techniques (initial access, persistence, lateral movement, exfiltration...). Use it to check which techniques you can detect.</li><li><b>Cyber Kill Chain</b> (Lockheed Martin): reconnaissance → weaponisation → delivery → exploitation → installation → command and control → actions on objectives. Break any link to stop the attack.</li><li><b>Diamond Model</b>: analyse intrusions by adversary, capability, infrastructure and victim.</li></ul>
<h3>Compliance as code</h3>
<ul><li>Map each control to evidence that is collected automatically: CI logs show reviews and scans, IaC shows encryption settings, access reviews are tickets.</li><li>Compliance platforms (Vanta, Drata, Secureframe) pull this evidence from cloud and HR systems.</li><li>Auditors check that you do what your policies say; write policies you actually follow.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Treating a certificate as proof of security: compliance is a floor, not a ceiling.</li><li>Collecting evidence by screenshots a week before the audit.</li></ul></div>` },
{ after: 'runtime-security', id: 'secops', t: 'Security Operations: SIEM, SOAR, EDR, Detection and Threat Hunting',
  b: `<p>Prevention fails eventually. <b>Security operations</b> (often a SOC, security operations centre) detects attacks early and responds fast.</p>
<div class="tw"><table><tr><th>Tool</th><th>Job</th><th>Examples</th></tr>
<tr><td><b>SIEM</b></td><td>Collects and correlates logs from everything; runs detection rules; stores evidence</td><td>Microsoft Sentinel, Splunk, Elastic Security, Google SecOps</td></tr>
<tr><td><b>SOAR</b></td><td>Automates response playbooks: enrich an alert, disable a user, isolate a host, open a ticket</td><td>Sentinel playbooks (Logic Apps), Splunk SOAR, Tines</td></tr>
<tr><td><b>EDR / XDR</b></td><td>Agents on laptops and servers record process, file and network activity; can isolate a machine. XDR extends to email, identity and cloud</td><td>Microsoft Defender, CrowdStrike, SentinelOne</td></tr>
<tr><td><b>IDS/IPS, NDR</b></td><td>Network-based detection</td><td>Suricata, Zeek, cloud threat detection</td></tr>
<tr><td><b>Antivirus / anti-malware</b></td><td>Signature and behaviour-based malware blocking; now part of EDR</td><td>Defender Antivirus</td></tr>
<tr><td><b>DLP</b></td><td>Detects sensitive data leaving (email, uploads, USB)</td><td>Purview DLP</td></tr>
<tr><td><b>Honeypots / canary tokens</b></td><td>Fake systems or credentials that only an attacker would touch: near-zero false positives</td><td>Thinkst Canary, canarytokens.org</td></tr></table></div>
<h3>Alert quality</h3>
<div class="tw"><table><tr><th></th><th>Attack really happened</th><th>No attack</th></tr>
<tr><td><b>Alert fired</b></td><td>True positive</td><td>False positive (noise, alert fatigue)</td></tr>
<tr><td><b>No alert</b></td><td>False negative (the dangerous one)</td><td>True negative</td></tr></table></div>
<p>Tune rules to keep precision high, and test them (purple teaming, attack simulation) to find false negatives.</p>
<h3>Useful logs and practices</h3>
<ul><li>Sources: identity provider sign-ins, cloud audit logs, EDR, DNS, firewall/flow logs (NetFlow, VPC flow logs), app <a href="#security-security-logging">security events</a>, Windows Event Logs, syslog.</li><li><b>Threat hunting</b>: proactively search for attacker behaviour that rules missed, using a hypothesis ("is anyone using service accounts interactively?").</li><li><b>Threat intelligence</b>: indicators (bad IPs, domains, hashes) and reports on active groups; use OSINT carefully.</li></ul>`,
  ex: { l: 'js', c: `
// Detection rule: password spraying = many different users failing from one IP in 10 minutes
const events = [];
for (let i = 0; i < 40; i++) events.push({ ip: "198.51.100.9", user: "user" + i, ok: false, t: i * 10 });
for (let i = 0; i < 6; i++) events.push({ ip: "203.0.113.4", user: "priya", ok: false, t: i * 30 });   // forgot password
events.push({ ip: "203.0.113.4", user: "priya", ok: true, t: 200 });
const byIp = {};
for (const e of events) if (!e.ok && e.t < 600) (byIp[e.ip] ??= new Set()).add(e.user);
for (const [ip, users] of Object.entries(byIp))
  console.log(ip, "failed users:", users.size, users.size >= 10 ? "-> ALERT: password spray, block IP + notify SOC" : "-> no alert (one user mistyping)");

// Alert quality over a month of triage
const tp = 18, fp = 342, fn = 2;
console.log("precision:", (tp / (tp + fp) * 100).toFixed(1) + "% (tune the noisy rules)", "| recall:", (tp / (tp + fn) * 100).toFixed(0) + "%");` }, run: true },
{ after: 'secops', id: 'incident-response', t: 'Security Incident Response: Lifecycle, Containment and Recovery',
  b: `<p>A security incident (account takeover, leaked key, ransomware, data exposure) needs a different playbook from an outage: evidence matters, attackers may still be inside, and legal deadlines apply.</p>
<h3>The lifecycle</h3>
<p>NIST SP 800-61 (Revision 3, 2025, now aligned to CSF 2.0) and SANS describe the same flow:</p>
<ol class="flow"><li><span><b>Preparation</b>: contacts, on-call, playbooks per scenario, logging in place, retainer with an IR firm, practised tabletop exercises.</span></li><li><span><b>Identification / detection and analysis</b>: confirm it is real, scope it (which accounts, systems, data, since when), classify severity.</span></li><li><span><b>Containment</b>: stop the spread. Short-term: disable accounts, revoke tokens and keys, isolate hosts, block IPs. Long-term: patched replacements while you investigate.</span></li><li><span><b>Eradication</b>: remove the attacker's access: malware, backdoor accounts, persistence (scheduled tasks, new OAuth apps, SSH keys); fix the root vulnerability.</span></li><li><span><b>Recovery</b>: restore from known-good backups or rebuild from IaC, monitor closely for return.</span></li><li><span><b>Lessons learned</b>: blameless review, new detections, fixes tracked to done.</span></li></ol>
<h3>Response strategy decisions</h3>
<ul><li><b>Contain now or watch?</b> Usually contain fast; watching an attacker needs expert judgement.</li><li><b>Preserve evidence before wiping</b>: snapshot disks, dump memory, export logs (see <a href="#devsecops-forensics">forensics</a>).</li><li><b>Communicate on a separate channel</b> if email or chat may be compromised.</li><li><b>Notify</b>: legal and leadership early. Laws set deadlines (GDPR: the supervisory authority within 72 hours of becoming aware of a personal-data breach; other regimes and contracts have their own).</li></ul>
<h3>Leaked secret playbook (most common for developers)</h3>
<ol class="flow"><li><span>Revoke/rotate the secret immediately; do not just delete the commit.</span></li><li><span>Search provider logs for use of the secret since the leak.</span></li><li><span>Assess what it could access; escalate if used.</span></li><li><span>Add secret scanning / push protection so it cannot recur (see <a href="#devsecops-secrets-scanning">secret scanning</a>).</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Rebooting or reimaging a compromised server first, destroying evidence.</li><li>Resetting one password while the attacker's OAuth tokens and mailbox rules stay active.</li><li>No offline backups when ransomware hits.</li></ul></div>` },
{ after: 'incident-response', id: 'forensics', t: 'Digital Forensics Basics for Engineers',
  b: `<p><b>Digital forensics</b> collects and analyses evidence to answer: what happened, when, how, and what was taken? Engineers are often first on the scene, so the first hour decides whether evidence survives.</p>
<h3>Order of volatility: collect the most fleeting first</h3>
<ol class="flow"><li><span>CPU registers, cache, <b>memory</b> (running processes, network connections, decrypted keys).</span></li><li><span>Network state and temporary files.</span></li><li><span><b>Disk</b>.</span></li><li><span>Remote logs (SIEM, cloud audit logs) and backups.</span></li></ol>
<h3>Core practices</h3>
<ul><li><b>Chain of custody</b>: record who collected each item, when, how, and every hand-over. Without it, evidence may be useless in court or with insurers.</li><li><b>Work on copies</b>: create a bit-for-bit image (<code>dd</code>, FTK Imager, cloud disk snapshots) and verify it with a hash (SHA-256) before and after.</li><li><b>Write-blockers</b> for physical disks so analysis never changes the original.</li><li><b>Time sync</b>: note time zones and clock skew; build a single <b>timeline</b> in UTC.</li></ul>
<h3>Tools you will hear about</h3>
<ul><li>Memory: Volatility, memory dumps via EDR; disk: Autopsy / The Sleuth Kit, FTK Imager; hex editors (WinHex) for low-level views.</li><li>Logs: SIEM queries, <code>grep</code>/<code>jq</code>, cloud audit logs (CloudTrail, Azure Activity, Entra sign-ins), <code>journalctl</code>, Windows Event Logs.</li><li>Containers: snapshot the node disk, export the container filesystem (<code>docker export</code>), keep the pod (cordon the node instead of deleting it).</li><li>Malware triage in sandboxes (any.run, Joe Sandbox, VirusTotal), never on your laptop.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Logging into the compromised machine and running lots of commands, overwriting evidence.</li><li>Logs with 7-day retention: many intrusions are found after weeks. Keep security logs 90 days to a year or more.</li></ul></div>`,
  ex: { l: 'js', c: `
// Build one UTC timeline from logs with different time zones
const sources = {
  "vpn (UTC+5:30)":   [["2026-12-01T09:12:00+05:30", "login user=ravi from 185.220.101.4 (new country)"]],
  "cloud audit (UTC)": [["2026-12-01T03:45:10Z", "CreateAccessKey user=ravi"], ["2026-12-01T03:52:44Z", "GetObject x 4,812 bucket=invoices"]],
  "edr (UTC-5)":      [["2026-11-30T22:40:00-05:00", "powershell spawned by outlook.exe on LAPTOP-RAVI"]],
};
const timeline = [];
for (const [src, rows] of Object.entries(sources)) for (const [ts, msg] of rows) timeline.push([new Date(ts), src, msg]);
timeline.sort((a, b) => a[0] - b[0]);
for (const [d, src, msg] of timeline) console.log(d.toISOString().replace(".000", ""), src.padEnd(18), msg);
console.log("story: phishing -> laptop -> VPN -> new key -> bulk download");` }, run: true },
]);

/* ================================ LEAD / ENGINEERING MANAGEMENT ================================ */
add('lead', [
{ after: 'mentoring', id: 'one-on-ones', t: 'One-on-Ones and Giving Feedback',
  b: `<p>A <b>one-on-one</b> (1:1) is a regular private meeting between a lead and each person on the team. It is the single most useful management habit: problems surface weeks earlier, and trust grows.</p>
<h3>Running good 1:1s</h3>
<ul><li><b>Cadence</b>: 30 minutes weekly or every two weeks. Do not cancel; move it if you must.</li><li><b>Their meeting, their agenda</b>: a shared doc where they add topics first. Status updates belong in standups, not here.</li><li><b>Useful questions</b>: "What's slowing you down?", "What would you change about how we work?", "What do you want to be doing in a year?", "How are you, really?"</li><li><b>Rotate depth</b>: day-to-day blockers most weeks; career growth monthly; feedback on you quarterly ("What should I do differently?").</li><li><b>Write down</b> commitments and follow up next time; unkept promises destroy 1:1s.</li></ul>
<h3>Giving feedback: SBI</h3>
<p><b>Situation, Behaviour, Impact</b>: "In yesterday's design review (S), you interrupted Ana three times (B). She stopped contributing, and we missed her concern about the migration (I)." Then ask: "What was going on?" It is specific, factual and not about personality.</p>
<ul><li>Praise in public (specific), correct in private (soon).</li><li>Give feedback within days, not at the review six months later.</li><li>Aim for far more positive than corrective feedback, but never hide problems.</li><li>Radical Candor's summary: care personally <i>and</i> challenge directly.</li></ul>
<h3>Receiving feedback</h3>
<p>Say thank you, ask for an example, do not argue in the moment, and show later what you changed. People give more feedback to leads who visibly act on it.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Turning the 1:1 into a status report.</li><li>Feedback sandwich (praise, criticism, praise) that hides the message.</li><li>Only giving feedback when something goes wrong.</li></ul></div>` },
{ after: 'one-on-ones', id: 'performance-reviews', t: 'Performance Reviews, Career Ladders and Growth Plans',
  b: `<p>Performance reviews decide pay and promotions, so they must be fair, evidence-based and never a surprise.</p>
<h3>Career ladders</h3>
<p>A <b>career ladder</b> (or engineering levels framework) describes what each level does, usually across dimensions such as technical skill, scope and impact, collaboration, and leadership. Example progression: Engineer I → II → Senior → Staff → Principal, with a parallel manager track. Public examples (e.g. progression.fyi) help when writing your own.</p>
<h3>A fair review process</h3>
<ol class="flow"><li><span><b>Collect evidence all period</b>: shipped work, design docs, incident roles, reviews, mentoring. Ask people to keep a brag document.</span></li><li><span><b>Self-review</b> and <b>peer feedback</b> (3–5 peers, specific questions).</span></li><li><span><b>Write the review</b>: impact against level expectations with examples; one or two growth areas with concrete next steps.</span></li><li><span><b>Calibration</b>: managers compare ratings across teams to remove bias and inconsistent standards.</span></li><li><span><b>Deliver it</b> in a conversation; the written review should contain no surprises.</span></li></ol>
<h3>Promotions</h3>
<ul><li>Most companies promote people who are <b>already working at the next level</b> for a sustained period.</li><li>Build a growth plan together: which next-level behaviours are missing, which projects give a chance to show them, and check-ins every month.</li></ul>
<h3>Underperformance</h3>
<ul><li>Find the cause first: unclear expectations, skills gap, personal issues, wrong role, or motivation.</li><li>Give clear, written expectations and support; a formal <b>performance improvement plan</b> (PIP) comes only after feedback has been given and not acted on. Involve HR early.</li></ul>
<h3>Bias to watch</h3>
<p>Recency (only the last month counts), halo (one strength colours everything), similarity (rating people like you higher), and visibility (quiet glue work such as mentoring and on-call goes unseen). Structured evidence and calibration reduce them.</p>` },
{ after: 'performance-reviews', id: 'hiring', t: 'Hiring: Job Descriptions, Interview Loops and Decisions',
  b: `<p>Hiring is the most leveraged thing a lead does: one great hire raises the whole team; one bad hire costs months.</p>
<ol class="flow"><li><span><b>Define the role</b>: what this person will own in 6–12 months, the level, must-haves vs nice-to-haves. Write the job description from that, in plain words; drop requirements you would waive anyway (they put off good candidates).</span></li><li><span><b>Source</b>: referrals, your team's network, communities, inbound. Diverse pipelines need deliberate sourcing.</span></li><li><span><b>Design the loop</b>: each interview assesses specific competencies with a rubric. Typical loop: screen, coding or practical exercise, system design (senior+), past-project deep-dive, collaboration/behavioural.</span></li><li><span><b>Interview consistently</b>: same core questions per role, notes written immediately, independent scores <i>before</i> discussion.</span></li><li><span><b>Debrief and decide</b>: discuss evidence against the rubric; a hiring manager decides. "Not sure" is a no.</span></li><li><span><b>Close and onboard</b>: fast offers, honest answers, and a 30/60/90-day onboarding plan with a buddy.</span></li></ol>
<h3>Good interview practices</h3>
<ul><li>Work-like tasks (debugging a small repo, reviewing a pull request) predict job performance better than puzzles.</li><li>Behavioural questions about real past events: "Tell me about a time you disagreed with a design decision".</li><li>Respect candidate time: total loop 4–5 hours max; take-homes paid or capped at 2–3 hours.</li><li>Plan for AI assistants: decide and state whether they are allowed, and design tasks that test judgement and explanation.</li><li>Train interviewers and shadow before they interview alone.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>"Culture fit" as a vague veto: assess specific values instead.</li><li>Interviewers discussing a candidate before scoring (anchoring).</li><li>Hiring fast to fill a seat, then spending a year managing the mismatch.</li></ul></div>` },
{ after: 'hiring', id: 'team-health', t: 'Team Health: Psychological Safety, Burnout, Conflict and Motivation',
  b: `<p>Google's Project Aristotle found the strongest predictor of team effectiveness was <b>psychological safety</b>: people believe they will not be punished for asking questions, admitting mistakes or disagreeing.</p>
<h3>Building psychological safety</h3>
<ul><li>Admit your own mistakes and uncertainty first.</li><li>Run <a href="#sre-postmortem">blameless postmortems</a>; ask "what made this easy to get wrong?".</li><li>Invite quiet voices directly; respond to bad news with thanks, not blame.</li><li>Inclusion: rotate meeting times across time zones, write things down for non-native speakers, share high-visibility work fairly.</li></ul>
<h3>Burnout</h3>
<p>Warning signs: cynicism, missed details, withdrawal, working late as the norm, frequent sickness. Causes are usually <i>systemic</i>: unclear priorities, constant interruptions, on-call overload, no control over work. Fixes: cut scope, protect focus time, fix noisy alerts, make people take holidays, and model it yourself. During crises, rotate people and limit long-hours periods to days, not months.</p>
<h3>Conflict</h3>
<ul><li>Technical disagreement is healthy; personal conflict is not.</li><li>Talk to each person separately first, then together; focus on shared goals and facts.</li><li>For design disputes, write options with trade-offs and agree who decides (see <a href="#lead-decisions">decisions</a>).</li><li>Escalate behaviour issues (disrespect, harassment) to HR immediately.</li></ul>
<h3>Motivation</h3>
<p>Daniel Pink's model: <b>autonomy</b> (choose how), <b>mastery</b> (get better), <b>purpose</b> (know why it matters). Show the customer impact of work; give people problems, not tasks; recognise good work specifically and publicly. Team rituals (demos, learning sessions, celebrating launches) build connection, especially in remote teams.</p>
<h3>Measuring team health</h3>
<p>Short regular surveys (e.g. a quarterly health check on mission, speed, fun, learning, support), attrition, on-call load and sick days. Look at trends, not single numbers.</p>` },
{ after: 'team-health', id: 'leading-change', t: 'Leading Change: Reorganisations, Tool Migrations and Crisis Leadership',
  b: `<p>Change is constant: new tools, new processes, reorganisations, team mergers, legacy shutdowns. People resist change they do not understand or had no voice in. Leading it well is a learnable skill.</p>
<h3>A simple change playbook</h3>
<ol class="flow"><li><span><b>Explain why</b>: the problem with today, in data and stories. People accept change they can explain to someone else.</span></li><li><span><b>Involve early</b>: let affected people shape the how; a pilot team builds evidence and champions.</span></li><li><span><b>Plan the transition</b>: training, documentation, overlap period, rollback plan, and what stops (remove the old tool on a date).</span></li><li><span><b>Communicate repeatedly</b> through several channels; leaders usually under-communicate by a factor of ten.</span></li><li><span><b>Measure and reinforce</b>: track adoption, fix pain points, celebrate wins.</span></li></ol>
<p>Models you may hear about: <b>ADKAR</b> (Awareness, Desire, Knowledge, Ability, Reinforcement) and Kotter's 8 steps. Both say the same: why, who, how, then make it stick.</p>
<h3>Resistance</h3>
<p>Treat it as information: there may be a real problem you missed. Listen, address concerns specifically, and be honest about what is not negotiable.</p>
<h3>Reorganisations and team changes</h3>
<ul><li>Design teams around the architecture you want (see <a href="#lead-team-topologies">team topologies</a>).</li><li>Tell affected people individually before any announcement; never let them learn from a slide.</li><li>Clarify ownership of every service, on-call rota and backlog item during the move.</li></ul>
<h3>Leading in a crisis</h3>
<ul><li>Stay calm and visible; name an <b>incident commander</b> and a communications lead (see <a href="#operations-incident-roles">incident roles</a>).</li><li>War room rules: one channel, one decision-maker, regular timed updates, a scribe.</li><li>Shield the responders from stakeholders; protect their rest with shifts.</li><li>Afterwards: thank people specifically, run the postmortem, and pay back the shortcuts taken.</li></ul>` },
{ after: 'quality-systems', id: 'team-topologies', t: 'Team Structure: Team Topologies, Conway\'s Law and Ownership',
  b: `<p><b>Conway's law</b>: systems end up shaped like the communication structure of the organisation that builds them. So designing teams is designing architecture. The <b>Team Topologies</b> model (Skelton and Pais) gives a practical vocabulary.</p>
<h3>Four team types</h3>
<div class="tw"><table><tr><th>Type</th><th>Purpose</th><th>Example</th></tr>
<tr><td><b>Stream-aligned</b></td><td>Owns a flow of value end to end (most teams)</td><td>Checkout team, Mobile onboarding team</td></tr>
<tr><td><b>Platform</b></td><td>Provides internal services as a product so stream teams go faster</td><td>Internal developer platform: CI/CD, Kubernetes, observability</td></tr>
<tr><td><b>Enabling</b></td><td>Experts who coach other teams for a period, then move on</td><td>Security champions, test automation coaches</td></tr>
<tr><td><b>Complicated-subsystem</b></td><td>Owns something that needs deep specialist knowledge</td><td>Video encoding, pricing engine, ML ranking</td></tr></table></div>
<h3>Three interaction modes</h3>
<ul><li><b>Collaboration</b>: two teams work closely for a limited time (discovering something new).</li><li><b>X-as-a-Service</b>: one team consumes another's well-defined service with minimal talking.</li><li><b>Facilitating</b>: an enabling team helps another learn.</li></ul>
<h3>Design rules</h3>
<ul><li><b>Cognitive load</b>: a team can only own so much. If a team owns 14 services and three domains, split or simplify.</li><li><b>Team size</b>: 5–9 people ("two-pizza team"). A manager usually supports 5–8 direct reports.</li><li><b>Clear ownership</b>: every service, alert and repository has exactly one owning team (a service catalogue such as Backstage helps).</li><li><b>Inverse Conway manoeuvre</b>: change the team structure to get the architecture you want.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Component teams (frontend team, backend team, DBA team) so every feature needs three teams and hand-offs.</li><li>A platform team that builds what it finds interesting instead of treating developers as customers.</li><li>Copying "squads and tribes" vocabulary without changing ownership.</li></ul></div>` },
{ after: 'team-topologies', id: 'okrs-metrics', t: 'Goals and Metrics: OKRs, KPIs, DORA, SPACE and Goodhart\'s Law',
  b: `<p>Teams need goals that explain <i>why</i> and metrics that show whether things are improving, without turning numbers into targets that people game.</p>
<h3>OKRs</h3>
<p><b>Objectives and Key Results</b>: an inspiring qualitative <b>objective</b> plus 2–4 measurable <b>key results</b>, usually per quarter.</p>
<pre><code>Objective: Make checkout fast and reliable for mobile users
  KR1: p95 checkout API latency from 1.4 s to 600 ms
  KR2: Checkout error rate from 1.2% to 0.3%
  KR3: Mobile conversion from 2.1% to 2.6%</code></pre>
<ul><li>Key results are outcomes, not tasks ("ship the new cache" is a task).</li><li>Ambitious OKRs are expected to land around 70%; committed ones should hit 100%. Say which kind it is.</li><li>Few OKRs per team; tie them to company goals.</li></ul>
<h3>KPIs</h3>
<p><b>Key performance indicators</b> are health numbers you watch continuously (uptime, cost per tenant, support tickets per 1,000 users). OKRs change things; KPIs make sure nothing else breaks while you do.</p>
<h3>Engineering metrics</h3>
<ul><li><b>DORA</b>: deployment frequency, lead time for changes, change failure rate, time to restore (plus rework rate in recent reports). See <a href="#cicd-dora">DORA metrics</a>.</li><li><b>SPACE</b>: Satisfaction, Performance, Activity, Communication, Efficiency. Use several dimensions; never one number.</li><li><b>Flow</b>: cycle time, work in progress, throughput.</li><li><b>Quality</b>: escaped defects, incidents, flaky test rate. <b>Health</b>: survey results, attrition, on-call load.</li></ul>
<h3>Goodhart's law</h3>
<p>"When a measure becomes a target, it ceases to be a good measure." Measuring lines of code, story points or pull requests per person leads to padding. Measure teams, not individuals; use metrics to ask questions, not to rank people.</p>` },
{ after: 'estimates', id: 'agile', t: 'Agile in Practice: Scrum, Kanban, Sprints, Retrospectives and Forecasting',
  b: `<p>Agile means delivering in small increments, getting feedback, and adapting. Frameworks are tools; pick what fits the team's work.</p>
<div class="tw"><table><tr><th></th><th>Scrum</th><th>Kanban</th></tr>
<tr><td>Rhythm</td><td>Fixed sprints (1–4 weeks, usually 2)</td><td>Continuous flow</td></tr>
<tr><td>Roles</td><td>Product owner, Scrum master, developers</td><td>No required roles</td></tr>
<tr><td>Key control</td><td>Sprint goal and commitment</td><td><b>WIP limits</b> per column</td></tr>
<tr><td>Metrics</td><td>Velocity, sprint goal success</td><td>Cycle time, throughput</td></tr>
<tr><td>Best for</td><td>Product feature work with planning cadence</td><td>Ops, support, platform teams with unplanned work</td></tr></table></div>
<p>Other names you may meet: <b>XP</b> (Extreme Programming: pairing, TDD, continuous integration, small releases), <b>Scrumban</b>, <b>SAFe</b> (scaled agile for large organisations), and older plan-driven methods like waterfall, RUP, PRINCE2 and PMI/PMBOK.</p>
<h3>The ceremonies, done well</h3>
<ul><li><b>Sprint planning</b>: agree a goal, pull in refined work that fits capacity (holidays, on-call). Leave 15–20% slack for bugs and interrupts.</li><li><b>Daily standup</b>: 15 minutes about the goal and blockers, not individual status reports.</li><li><b>Backlog refinement</b>: split stories, add acceptance criteria before planning.</li><li><b>Review / demo</b>: show working software to stakeholders and get feedback.</li><li><b>Retrospective</b>: what helped, what hurt, 1–2 actions with owners. Check last retro's actions first.</li></ul>
<h3>Forecasting without estimates theatre</h3>
<p>Velocity varies; a single date is false precision. Use history: the number of items finished per week over the last weeks, and simulate many possible futures (<b>Monte Carlo</b>) to answer "how likely are we to finish 40 items in 6 weeks?".</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Comparing velocity between teams, or using it as a performance target.</li><li>Retros with no actions, or the same actions every time.</li><li>"Agile" with fixed scope, fixed date and no feedback loops.</li></ul></div>`,
  ex: { l: 'js', c: `
// Monte Carlo forecast: how many weeks to finish 40 items, based on past weekly throughput?
const history = [6, 4, 8, 5, 7, 3, 6, 9, 5, 6];           // items finished per week
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const backlog = 40, runs = 10000, results = [];
for (let r = 0; r < runs; r++) {
  let left = backlog, weeks = 0;
  while (left > 0) { left -= history[Math.floor(rnd() * history.length)]; weeks++; }
  results.push(weeks);
}
results.sort((a, b) => a - b);
const pct = p => results[Math.floor(p * runs) - 1];
console.log("average throughput:", history.reduce((a, b) => a + b) / history.length, "items/week");
console.log("50% chance done within", pct(0.5), "weeks");
console.log("85% chance done within", pct(0.85), "weeks  <- commit to this");
console.log("95% chance done within", pct(0.95), "weeks");` }, run: true },
{ after: 'delivery', id: 'project-management', t: 'Project Management: Milestones, Critical Path, Dependencies and Risks',
  b: `<p>Multi-team projects (a migration, a launch, a compliance deadline) fail on coordination more than on code. A lightweight project-management toolkit keeps them on track.</p>
<h3>Plan</h3>
<ul><li><b>Scope</b>: written goals, non-goals and success criteria. Every later change goes through an explicit trade-off ("adding X moves the date or drops Y").</li><li><b>Milestones</b>: a few dated, demonstrable checkpoints ("first tenant migrated in staging"), not "50% done".</li><li><b>Work breakdown</b>: split into tasks small enough to estimate (days, not months).</li><li><b>Dependencies</b>: which tasks need others first, and which need other teams or vendors. External dependencies get an owner on <i>their</i> side and a date.</li><li><b>Critical path</b>: the longest chain of dependent tasks. It sets the earliest finish date; any delay on it delays the project. Put your best people and your attention there.</li></ul>
<h3>Track</h3>
<ul><li>A simple board or tracker (Jira, Linear, GitHub Projects) with owners and dates; a <b>RAID log</b>: Risks, Assumptions, Issues, Dependencies.</li><li>Weekly status in a fixed format (see <a href="#lead-stakeholders">stakeholder communication</a>).</li><li>Re-plan when reality changes; a plan is a forecast, not a promise.</li></ul>
<h3>Risk management</h3>
<p>For each risk: likelihood, impact, owner, and response: <b>avoid</b> (change the plan), <b>reduce</b> (spike, prototype, test early), <b>transfer</b> (vendor, insurance) or <b>accept</b> (with a contingency). Tackle the riskiest unknowns first. Keep a contingency buffer (often 15–25%) visible rather than hidden in every estimate.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Gantt charts built once and never updated.</li><li>Ignoring the critical path and optimising tasks that have slack.</li><li>Learning about a dependency team's delay on the launch date.</li></ul></div>`,
  ex: { l: 'js', c: `
// Critical path: longest chain of dependent tasks (durations in days)
const tasks = {
  design:     { d: 5,  after: [] },
  schema:     { d: 3,  after: ["design"] },
  api:        { d: 10, after: ["schema"] },
  ui:         { d: 8,  after: ["design"] },
  vendorSdk:  { d: 15, after: [] },             // external team
  integrate:  { d: 4,  after: ["api", "ui", "vendorSdk"] },
  loadTest:   { d: 3,  after: ["integrate"] },
  launch:     { d: 1,  after: ["loadTest"] },
};
const finish = {}, via = {};
function ef(t) {
  if (finish[t] !== undefined) return finish[t];
  let start = 0;
  for (const p of tasks[t].after) if (ef(p) > start) { start = ef(p); via[t] = p; }
  return (finish[t] = start + tasks[t].d);
}
const total = ef("launch");
const path = []; for (let t = "launch"; t; t = via[t]) path.unshift(t);
console.log("earliest launch: day", total);
console.log("critical path:", path.join(" -> "));
console.log("ui finishes day", ef("ui"), "but integrate starts day", ef("integrate") - tasks.integrate.d, "-> ui has slack of", ef("integrate") - tasks.integrate.d - ef("ui"), "days");` }, run: true },
{ after: 'project-management', id: 'stakeholders', t: 'Stakeholder Management and Status Reporting',
  b: `<p>A <b>stakeholder</b> is anyone affected by or able to affect your work: product managers, other teams, support, sales, security, executives, customers. Projects with good engineering still fail when stakeholders are surprised.</p>
<h3>Map them</h3>
<p>List stakeholders on a <b>power/interest grid</b>: high power + high interest → manage closely (regular 1:1 updates); high power + low interest → keep satisfied (short summaries); low power + high interest → keep informed (newsletter, demo); low/low → monitor. Use <b>RACI</b> (Responsible, Accountable, Consulted, Informed) to make decision roles explicit.</p>
<h3>Status reports that get read</h3>
<pre><code>Project: Tenant data migration         Status: AMBER (was GREEN)
Summary: 34 of 120 tenants migrated. Date at risk by ~1 week.
Why: vendor API rate limit is 5x lower than documented.
Ask: approval to buy the higher API tier ($2k/month) by Friday.
Next: migrate the 20 largest tenants; finish load test of new tier.
Risks: holiday freeze from Dec 20.</code></pre>
<ul><li>Lead with status and the ask; details below. <b>Bottom line up front</b>.</li><li>Use RAG (red/amber/green) honestly; amber early is far better than red late.</li><li>Same format, same day, every week.</li></ul>
<h3>Communicating with executives</h3>
<ul><li>Talk in outcomes, risks and money, not technology.</li><li>One-page <b>executive summary</b>: problem, options, recommendation, cost, decision needed by when.</li><li>For board-level or budget requests, connect to business goals (revenue, risk, cost) and show the cost of not doing it.</li></ul>
<h3>Cross-team collaboration</h3>
<ul><li>Agree interfaces and dates in writing; name one contact per team.</li><li>Give before you ask: help other teams and they will help you.</li><li>Escalate early and openly ("we need a decision between A and B"), never as a surprise.</li></ul>` },
{ after: 'decisions', id: 'build-vs-buy', t: 'Build vs Buy, Vendors and Engineering Budgets',
  b: `<p>Every system needs auth, search, email, payments, monitoring, feature flags. Building costs your team's time forever; buying costs money and some control. Decide deliberately.</p>
<h3>Questions to ask</h3>
<ul><li><b>Is it core?</b> Build what differentiates your product; buy commodity capabilities.</li><li><b>Total cost of ownership (TCO)</b> over 3 years: for build, include maintenance (often 15–25% of the build effort per year), on-call, security and the opportunity cost of features not built. For buy: licences at future scale, integration, migration out.</li><li><b>Fit</b>: does it meet must-have requirements today, or need heavy customisation?</li><li><b>Risk</b>: vendor stability, lock-in, data residency, security posture (SOC 2/ISO reports), SLA, exit plan.</li><li><b>Time to value</b>: buying is usually weeks; building is months.</li></ul>
<h3>Vendor evaluation</h3>
<ol class="flow"><li><span>Write requirements and weightings before demos, so the slickest demo does not win.</span></li><li><span>Shortlist 2–3; run a time-boxed proof of concept with your real data and traffic.</span></li><li><span>Check references, security questionnaire, pricing at 3× growth, contract terms (termination, data export, price increases).</span></li><li><span>Record the decision as an ADR, including the exit strategy.</span></li></ol>
<h3>Managing vendors and budgets</h3>
<ul><li>Each vendor has an internal owner, a renewal date and usage review.</li><li>Wrap vendor SDKs behind your own interface (an <a href="#architecture-integration-patterns">anti-corruption layer</a>) to keep switching possible.</li><li>Engineering budgets: people, cloud, tools, training. Forecast cloud spend with <a href="#finops-unit-economics">unit economics</a>; justify requests with ROI ("this tool saves 2 engineers × 20% time").</li></ul>`,
  ex: { l: 'js', c: `
// 3-year TCO: build an in-house feature-flag service vs buy a SaaS
const engineerYear = 120000;
const build = { initial: 0.5 * engineerYear, yearlyMaint: 0.2 * engineerYear, infra: 3000 };
const buy = { integration: 0.05 * engineerYear, seatsPerYear: [12000, 18000, 26000] };  // grows with team
let b = build.initial, s = buy.integration;
for (let y = 0; y < 3; y++) { b += build.yearlyMaint + build.infra; s += buy.seatsPerYear[y]; }
console.log("build 3-yr TCO: $" + b.toLocaleString("en-US"));
console.log("buy   3-yr TCO: $" + s.toLocaleString("en-US"));
console.log(b > s ? "buy, unless flags are core to the product" : "build may pay off");` }, run: true },
]);

/* ================================ CAREER ================================ */
add('career', [
{ after: 'interviews', id: 'career-paths', t: 'Career Paths: Senior, Staff, Tech Lead, Engineering Manager',
  b: `<p>After senior level, careers split. Both tracks can lead to the same seniority and pay at good companies; choose by what energises you.</p>
<div class="tw"><table><tr><th>Role</th><th>Main job</th><th>Success looks like</th></tr>
<tr><td><b>Senior engineer</b></td><td>Owns features or services end to end; mentors</td><td>Reliable delivery of complex work without hand-holding</td></tr>
<tr><td><b>Tech lead</b> (often a role, not a level)</td><td>Technical direction and delivery for one team; still codes</td><td>The team ships well-designed work; decisions are clear</td></tr>
<tr><td><b>Staff / principal engineer</b></td><td>Technical leadership across teams: architecture, standards, hardest problems</td><td>Org-wide outcomes that would not happen without them</td></tr>
<tr><td><b>Engineering manager</b></td><td>People, hiring, team health, process, delivery</td><td>A healthy team that delivers and grows</td></tr>
<tr><td><b>Director and above</b></td><td>Managers of managers; strategy, budget, organisation design</td><td>Multiple teams aligned to business goals</td></tr></table></div>
<h3>Staff engineer archetypes</h3>
<p>Will Larson describes four: <b>tech lead</b> (guides one team's approach), <b>architect</b> (owns direction of a critical area), <b>solver</b> (dropped into the hardest problems), <b>right hand</b> (extends an executive's reach). Knowing which one you want helps you seek the right projects.</p>
<h3>Choosing the manager track?</h3>
<ul><li>Choose it if you enjoy growing people, resolving ambiguity, and measuring success through others.</li><li>Do not choose it only for status or because it is "the next step".</li><li>Your coding time drops sharply; most managers do not write production code on the critical path.</li><li>The "pendulum" is normal: many engineers move between IC and manager roles over a career.</li></ul>
<h3>Getting promoted</h3>
<ol class="flow"><li><span>Read your company's ladder and ask your manager what is missing for the next level.</span></li><li><span>Find projects with next-level scope, and say you want them.</span></li><li><span>Keep a brag document of impact with numbers.</span></li><li><span>Make work visible: design docs, demos, written updates.</span></li><li><span>Ask for feedback every quarter, not just at review time.</span></li></ol>` },
{ after: 'communication', id: 'influence', t: 'Influence Without Authority, Managing Up and Navigating Politics',
  b: `<p>As you grow, more of your impact depends on convincing people you do not manage: other teams, product, leadership. "Politics" is simply how decisions get made among people with different goals. You can engage with it honestly.</p>
<h3>Building influence</h3>
<ul><li><b>Credibility</b>: deliver what you promise; be right often, and admit when you are wrong.</li><li><b>Relationships before you need them</b>: coffee chats, helping other teams, showing up at their demos.</li><li><b>Understand their goals</b>: frame your proposal as solving <i>their</i> problem ("this cuts your on-call pages by half").</li><li><b>Write it down</b>: a clear one-page proposal travels further than a meeting.</li><li><b>Pre-wire</b>: talk to key people one-on-one before the big meeting, so objections surface early.</li></ul>
<h3>Managing up</h3>
<ul><li>Know your manager's priorities and pressures; align your updates to them.</li><li>Bring problems with options and a recommendation.</li><li>Agree how they want updates (written weekly, Slack, 1:1) and never let them be surprised.</li><li>Ask for what you need: scope, feedback, sponsorship for promotion.</li></ul>
<h3>Disagreeing well</h3>
<ul><li>Disagree in private first, with data; in public, disagree on ideas, never people.</li><li>Separate "I'd do it differently" from "this will cause harm". Escalate only the second.</li><li>Once decided, <b>disagree and commit</b>, and say so explicitly.</li></ul>
<h3>Ethical lines</h3>
<p>Never take credit for others' work, never trade in gossip, and give credit generously in public. Your reputation is your long-term influence.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Believing good work speaks for itself: it needs to be visible.</li><li>Going around people instead of talking to them first.</li><li>Arguing with technical purity when the audience cares about risk and cost.</li></ul></div>` },
]);

/* ================================ CS BASICS ================================ */
add('cs-basics', [
{ after: 'os', id: 'scheduling', t: 'CPU Scheduling, Context Switches, Interrupts and Process Creation',
  b: `<p>A laptop runs hundreds of processes on 8–16 cores. The kernel's <b>scheduler</b> decides which thread runs on which core and for how long, switching thousands of times per second.</p>
<h3>Scheduling algorithms</h3>
<div class="tw"><table><tr><th>Algorithm</th><th>Idea</th><th>Problem</th></tr>
<tr><td>First-come, first-served</td><td>Run in arrival order to completion</td><td>One long job blocks all short ones (convoy effect)</td></tr>
<tr><td>Shortest job first</td><td>Run the shortest job next; minimises average wait</td><td>Needs to know job length; long jobs can starve</td></tr>
<tr><td>Round robin</td><td>Each runnable thread gets a time slice (a few ms), then goes to the back</td><td>Too small a slice wastes time switching</td></tr>
<tr><td>Priority</td><td>Higher priority runs first</td><td>Starvation; fix with ageing</td></tr>
<tr><td>Multilevel feedback queue</td><td>Interactive threads that give up the CPU stay high priority; CPU hogs drop down</td><td>Tuning</td></tr>
<tr><td>Fair scheduling (Linux CFS, now EEVDF since kernel 6.6)</td><td>Give each thread a fair share of CPU time, weighted by <code>nice</code> value, with latency deadlines</td><td>-</td></tr></table></div>
<h3>Context switches</h3>
<p>Switching threads means saving registers and the program counter, loading another thread's, and often losing warm CPU caches. A switch costs microseconds; thousands of busy threads waste a lot of CPU. That is one reason Node and Nginx use a few threads with an event loop instead of a thread per connection.</p>
<h3>Interrupts and system calls</h3>
<ul><li>A <b>hardware interrupt</b> (network packet arrived, disk finished, timer tick) makes the CPU pause and run a kernel handler. Timer interrupts are how the scheduler takes the CPU back (preemption).</li><li>A <b>system call</b> is a program asking the kernel to do something (read a file, open a socket); it switches from user mode to kernel mode.</li></ul>
<h3>Creating processes</h3>
<ul><li>On Unix, <code>fork()</code> copies the current process (cheaply, with copy-on-write memory), then <code>exec()</code> replaces it with a new program. That is how your shell runs commands.</li><li>Processes talk through <b>IPC</b>: pipes, Unix sockets, shared memory, signals, message queues.</li><li>In containers, CPU <b>limits</b> are enforced by cgroups: a container over its quota is <b>throttled</b>, which shows up as latency spikes (see <a href="#k8s-resources">resources</a>).</li></ul>`,
  ex: { l: 'js', c: `
// Average waiting time: FCFS vs shortest job first vs round robin (time slice 2)
const jobs = [{ id: "backup", t: 12 }, { id: "api-1", t: 1 }, { id: "api-2", t: 2 }, { id: "report", t: 5 }];
function fcfs(js) { let clock = 0, wait = 0; for (const j of js) { wait += clock; clock += j.t; } return wait / js.length; }
const sjf = js => fcfs([...js].sort((a, b) => a.t - b.t));
function rr(js, slice) {
  const q = js.map(j => ({ ...j, left: j.t, done: 0 })); let clock = 0;
  while (q.some(j => j.left > 0)) for (const j of q) if (j.left > 0) { const run = Math.min(slice, j.left); clock += run; j.left -= run; if (!j.left) j.done = clock; }
  return q.reduce((s, j) => s + (j.done - j.t), 0) / q.length;   // waiting = finish - burst
}
console.log("FCFS avg wait:", fcfs(jobs), "(short API jobs stuck behind backup)");
console.log("SJF  avg wait:", sjf(jobs));
console.log("RR   avg wait:", rr(jobs, 2), "(fair, no need to know job length)");` }, run: true },
{ after: 'scheduling', id: 'virtual-memory', t: 'Virtual Memory, Paging, Page Faults and Cache Locality',
  b: `<p>Every process thinks it has a huge, private, continuous memory. That illusion is <b>virtual memory</b>, built by the CPU's memory management unit (MMU) and the kernel.</p>
<h3>Pages and page tables</h3>
<ul><li>Memory is split into <b>pages</b> (usually 4 KB; "huge pages" are 2 MB or 1 GB).</li><li>A <b>page table</b> maps each virtual page to a physical frame in RAM. The <b>TLB</b> is a small cache of recent translations; TLB misses are expensive, which is why databases like huge pages.</li><li>Isolation: process A cannot even name process B's memory. A bad pointer causes a <b>segmentation fault</b>, not corruption of another program.</li></ul>
<h3>Page faults</h3>
<ul><li><b>Minor fault</b>: the page is in RAM but not yet mapped (first touch, shared library). Cheap.</li><li><b>Major fault</b>: the page must be read from disk (swap or a memory-mapped file). Costs ~0.1 ms on SSD, 100,000× slower than RAM.</li><li>When RAM is full, the kernel evicts pages (an approximation of LRU). Heavy swapping ("thrashing") makes a server crawl. On Linux the <b>OOM killer</b> then kills a process; in Kubernetes a container over its memory limit is OOM-killed (exit code 137).</li></ul>
<h3>Memory management in programs</h3>
<p>The <b>stack</b> holds function frames (fast, automatic); the <b>heap</b> holds objects allocated at run time, freed manually (C), by ownership rules (Rust), or by a garbage collector (JS, Java, Go). See <a href="#cs-basics-memory-model">call stack and heap</a>.</p>
<h3>CPU caches and locality</h3>
<ul><li>The CPU loads memory in <b>cache lines</b> of 64 bytes. Reading neighbouring data is almost free (<b>spatial locality</b>); reusing recent data is fast (<b>temporal locality</b>).</li><li>Arrays of numbers beat linked lists for iteration because they are contiguous.</li><li><b>False sharing</b>: two threads writing different variables on the same cache line slow each other down.</li></ul>`,
  ex: { l: 'js', c: `
// Page replacement: count page faults with 3 frames, FIFO vs LRU
const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
function faults(policy, frames) {
  let mem = [], f = 0;
  for (const p of refs) {
    if (mem.includes(p)) { if (policy === "LRU") mem = [...mem.filter(x => x !== p), p]; continue; }
    f++;
    if (mem.length === frames) mem.shift();          // evict oldest (FIFO) or least recently used (LRU)
    mem.push(p);
  }
  return f;
}
console.log("FIFO page faults:", faults("FIFO", 3));
console.log("LRU  page faults:", faults("LRU", 3));
console.log("each major fault ~0.1 ms vs ~100 ns for a RAM hit: ~1000x slower");` }, run: true },
{ after: 'concurrency', id: 'deadlocks', t: 'Locks, Semaphores, Deadlocks, Livelock and Starvation',
  b: `<p>When threads or processes share resources, you need <b>synchronisation primitives</b>. They prevent races but bring their own failure modes.</p>
<div class="tw"><table><tr><th>Primitive</th><th>What it does</th><th>Example</th></tr>
<tr><td><b>Mutex</b> (lock)</td><td>Only one holder at a time</td><td>Protecting a shared counter or map</td></tr>
<tr><td><b>Read-write lock</b></td><td>Many readers or one writer</td><td>A config cache read often, written rarely</td></tr>
<tr><td><b>Semaphore</b></td><td>A counter of permits: at most N holders</td><td>Max 10 concurrent DB connections or outbound API calls</td></tr>
<tr><td><b>Condition variable / monitor</b></td><td>Wait until a condition is true, releasing the lock while waiting</td><td>Worker waits until the queue is not empty</td></tr>
<tr><td><b>Atomic operations</b></td><td>Indivisible read-modify-write (compare-and-swap)</td><td><code>Atomics.add</code>, <code>UPDATE ... SET n = n + 1</code></td></tr></table></div>
<h3>Deadlock</h3>
<p>Two or more threads each wait for a resource another holds, forever. It needs all four <b>Coffman conditions</b>: mutual exclusion, hold and wait, no preemption, circular wait. Break any one:</p>
<ul><li><b>Lock ordering</b>: always take locks in the same global order (e.g. by account id). The most practical fix.</li><li><b>Timeouts</b>: <code>tryLock</code> with a timeout, then back off and retry.</li><li><b>Take everything at once</b>, or use a single coarser lock.</li><li><b>Detection</b>: databases build a wait-for graph, find cycles and abort one transaction (Postgres error <code>40P01</code>); retry it.</li></ul>
<h3>Other liveness problems</h3>
<ul><li><b>Livelock</b>: threads keep reacting to each other and make no progress (two people stepping aside in a corridor forever). Add randomised backoff.</li><li><b>Starvation</b>: a thread never gets the resource because others always win. Use fair locks or ageing.</li><li><b>Priority inversion</b>: a high-priority task waits on a lock held by a low-priority task that never gets CPU. Fixed by priority inheritance.</li></ul>
<p>In JavaScript, single-threaded code still has these problems at the <i>async</i> level: two async functions awaiting each other's locks, or DB transactions that update rows in different orders.</p>`,
  ex: { l: 'js', c: `
// Deadlock detection: find a cycle in the wait-for graph (what Postgres does)
const waitsFor = { tx1: "tx2", tx2: "tx3", tx3: "tx1", tx4: "tx1" };
function findCycle(graph) {
  for (const start of Object.keys(graph)) {
    const seen = []; let node = start;
    while (node && !seen.includes(node)) { seen.push(node); node = graph[node]; }
    if (node === start) return seen;
  }
  return null;
}
const cycle = findCycle(waitsFor);
console.log("deadlock:", cycle.join(" -> ") + " -> " + cycle[0], "| abort", cycle[cycle.length - 1], "and let it retry");

// Prevention: lock ordering. Transfers lock accounts in id order, so no cycle can form.
const lockOrder = (a, b) => [a, b].sort();
console.log("transfer A->B locks", lockOrder("acct-B", "acct-A").join(", "), "| transfer B->A locks", lockOrder("acct-A", "acct-B").join(", "));` }, run: true },
{ after: 'number-systems', id: 'endianness', t: 'Integer Sizes, Overflow and Endianness',
  b: `<p>Computers store numbers in fixed-size boxes. Knowing the box sizes and byte order explains overflow bugs, binary file formats and network protocols.</p>
<h3>Integer sizes</h3>
<div class="tw"><table><tr><th>Type</th><th>Bits</th><th>Range (signed)</th><th>Where you meet it</th></tr>
<tr><td>int8 / byte</td><td>8</td><td>−128 … 127 (unsigned 0 … 255)</td><td>Raw bytes, <code>Uint8Array</code></td></tr>
<tr><td>int16</td><td>16</td><td>−32,768 … 32,767</td><td>Audio samples, ports (unsigned: 0 … 65,535)</td></tr>
<tr><td>int32</td><td>32</td><td>about ±2.1 billion</td><td>Postgres <code>integer</code>, JS bitwise operators</td></tr>
<tr><td>int64</td><td>64</td><td>about ±9.2 × 10¹⁸</td><td>Postgres <code>bigint</code>, Java <code>long</code>, JS <code>BigInt</code></td></tr></table></div>
<h3>Overflow</h3>
<ul><li>Fixed-size integers <b>wrap around</b>: int32 max + 1 becomes −2,147,483,648. Real outages: tables whose <code>serial</code> id ran out at 2.1 billion; YouTube's view counter; the Year 2038 problem for 32-bit Unix time.</li><li>JavaScript numbers are 64-bit floats: integers are exact only up to <code>Number.MAX_SAFE_INTEGER</code> (2⁵³ − 1). Larger ids from APIs (e.g. 64-bit tweet ids) must be strings or <code>BigInt</code>.</li><li>Use <code>bigint</code>/<code>bigserial</code> for ids in new tables.</li></ul>
<h3>Endianness</h3>
<p>A multi-byte number can be stored most significant byte first (<b>big-endian</b>) or least significant byte first (<b>little-endian</b>). x86 and ARM (as normally used) are little-endian. Network protocols use big-endian ("network byte order"). It matters whenever you read or write binary data: file formats, network packets, <code>DataView</code>, Node <code>Buffer.readUInt32BE</code> vs <code>LE</code>.</p>`,
  ex: { l: 'js', c: `
const view = new DataView(new ArrayBuffer(4));
view.setUint32(0, 0x12345678, false);              // big-endian
console.log("big-endian bytes:   ", [0, 1, 2, 3].map(i => view.getUint8(i).toString(16)).join(" "));
view.setUint32(0, 0x12345678, true);               // little-endian
console.log("little-endian bytes:", [0, 1, 2, 3].map(i => view.getUint8(i).toString(16)).join(" "));
console.log("read LE bytes as BE:", "0x" + view.getUint32(0, false).toString(16), "<- the classic bug");

console.log("int32 overflow:", (2147483647 + 1) | 0);
console.log("max safe integer:", Number.MAX_SAFE_INTEGER, "| 2^53 + 1 =", 2 ** 53 + 1, "(wrong!)");
console.log("BigInt is exact:", String(2n ** 53n + 1n));
console.log("Year 2038: int32 seconds end at", new Date(2147483647 * 1000).toISOString());` }, run: true },
{ after: 'floats', id: 'probability', t: 'Probability and Counting for Engineers',
  b: `<p>Probability shows up in everyday engineering: collision risk of ids, chance of failures with replicas, A/B tests, sampling, load estimates. A few rules cover most cases.</p>
<h3>Counting (combinatorics)</h3>
<ul><li><b>Product rule</b>: a 6-character code from 36 symbols has 36⁶ ≈ 2.2 billion values.</li><li><b>Permutations</b> (order matters): n! ways to order n items; 10 tasks have 3.6 million orders.</li><li><b>Combinations</b> (order does not matter): C(n, k) = n! / (k!(n − k)!). Choosing 3 replicas from 10 nodes: 120 ways.</li></ul>
<h3>Probability rules</h3>
<ul><li><b>Independent events</b>: P(A and B) = P(A) × P(B). Two independent disks failing on the same day: tiny. But failures are often <i>correlated</i> (same rack, same bad firmware), so be careful.</li><li><b>At least one</b>: 1 − P(none). With 100 servers each failing 1% of days, P(at least one fails today) = 1 − 0.99¹⁰⁰ ≈ 63%. At scale, something is always broken.</li><li><b>Expected value</b>: average outcome = Σ value × probability. A retry that succeeds 90% of the time needs on average 1/0.9 ≈ 1.11 attempts.</li><li><b>Birthday paradox</b>: with n random ids from a space of size N, collisions become likely around √N ids. 32-bit random ids collide after ~77,000; that is why UUIDs use 122 random bits.</li></ul>
<h3>Distributions you will see</h3>
<p>Latency is not a bell curve: it has a <b>long tail</b>, so use percentiles (see <a href="#performance-measure">percentiles</a>). Arrivals of independent requests are roughly <b>Poisson</b>. A/B test results need significance tests; small samples lie.</p>
<h3>Basic maths skills that pay off</h3>
<p>Logarithms (log₂ 1,000,000 ≈ 20: binary search steps, tree depth), powers of two (2¹⁰ ≈ 1,000), and percentages of percentages (99.9% of 99.9%).</p>`,
  ex: { l: 'js', c: `
const atLeastOne = (p, n) => 1 - (1 - p) ** n;
console.log("100 servers, 1%/day each: P(some failure today) =", (atLeastOne(0.01, 100) * 100).toFixed(0) + "%");

// Birthday paradox: probability of any collision among k random ids from N values
const collision = (k, N) => 1 - Math.exp(-k * (k - 1) / (2 * N));
console.log("10,000 ids from 32-bit space:", (collision(10000, 2 ** 32) * 100).toFixed(2) + "%");
console.log("100,000 ids from 32-bit space:", (collision(100000, 2 ** 32) * 100).toFixed(0) + "%");
console.log("1 billion UUIDv4s (122 bits): about", (1e9 * 1e9 / (2 * 2 ** 122)).toExponential(1));

const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
console.log("ways to choose 3 replicas from 10 nodes:", C(10, 3));
console.log("expected attempts when each succeeds 90%:", (1 / 0.9).toFixed(2));` }, run: true },
{ after: 'compilers', id: 'compiler-pipeline', t: 'How a Compiler Works: Lexer, Parser, AST, Optimiser, Code Generator',
  b: `<p>Compilers, interpreters, TypeScript, Babel, ESLint, Prettier, SQL engines and template languages all share the same pipeline. Knowing it helps you write tooling, read error messages and understand build performance.</p>
<ol class="flow"><li><span><b>Lexing</b> (tokenising): turn characters into tokens: <code>let x = 2 + 3</code> → <code>LET</code>, <code>IDENT(x)</code>, <code>EQUALS</code>, <code>NUM(2)</code>, <code>PLUS</code>, <code>NUM(3)</code>.</span></li><li><span><b>Parsing</b>: check the tokens follow the grammar and build an <b>abstract syntax tree</b> (AST). Operator precedence is decided here.</span></li><li><span><b>Semantic analysis</b>: resolve names and scopes, check types (this is what <code>tsc</code> spends most of its time on).</span></li><li><span><b>Intermediate representation</b> (IR): a simpler, language-neutral form (LLVM IR, V8 bytecode).</span></li><li><span><b>Optimisation</b>: constant folding (<code>2 + 3</code> → <code>5</code>), dead-code elimination, inlining, loop optimisations.</span></li><li><span><b>Code generation</b>: machine code, bytecode, or another language (TypeScript → JavaScript is <i>transpiling</i>).</span></li></ol>
<h3>Where you see it every day</h3>
<ul><li><b>ESLint</b> rules and <b>Babel</b>/SWC plugins are visitors over an AST (try astexplorer.net).</li><li><b>Prettier</b> parses to an AST and prints it again, which is why it ignores your formatting.</li><li><b>Tree shaking</b> in bundlers is dead-code elimination over module ASTs.</li><li><b>JIT compilers</b> (V8's Ignition interpreter → Sparkplug/Maglev → TurboFan) compile hot functions at run time and <i>deoptimise</i> when type assumptions break.</li><li>Parsers are often <b>recursive descent</b>: one function per grammar rule, as in the example.</li></ul>`,
  ex: { l: 'js', c: `
// A tiny compiler front end: tokenise -> parse (recursive descent) -> AST -> evaluate
function tokenize(src) {
  const re = /\\s*(\\d+\\.?\\d*|[-+*/()])/y, out = []; let m;
  while (re.lastIndex < src.length && (m = re.exec(src))) out.push(m[1]);
  return out;
}
function parse(tokens) {
  let i = 0;
  const peek = () => tokens[i], next = () => tokens[i++];
  function expr() { let n = term(); while (peek() === "+" || peek() === "-") n = { op: next(), l: n, r: term() }; return n; }
  function term() { let n = factor(); while (peek() === "*" || peek() === "/") n = { op: next(), l: n, r: factor() }; return n; }
  function factor() { const t = next(); if (t === "(") { const n = expr(); next(); return n; } return { num: Number(t) }; }
  return expr();
}
const run = n => n.num !== undefined ? n.num : { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[n.op](run(n.l), run(n.r));
const src = "2 + 3 * (10 - 4) / 2";
console.log("tokens:", tokenize(src).join(" "));
const ast = parse(tokenize(src));
console.log("AST:", JSON.stringify(ast));
console.log("result:", run(ast), "(precedence handled by the grammar)");` }, run: true },
{ after: 'compiler-pipeline', id: 'automata', t: 'Automata, Regular Expressions and Grammars',
  b: `<p>Theory of computation sounds abstract, but it explains why regex cannot parse HTML, why some regexes freeze servers, and how lexers and state machines work.</p>
<h3>The hierarchy of machines</h3>
<div class="tw"><table><tr><th>Machine</th><th>Memory</th><th>Recognises</th><th>Practical form</th></tr>
<tr><td><b>Finite automaton</b> (DFA / NFA)</td><td>Only its current state</td><td>Regular languages</td><td>Regular expressions, lexers, protocol and UI <a href="#patterns-state-machines">state machines</a></td></tr>
<tr><td><b>Pushdown automaton</b></td><td>A stack</td><td>Context-free languages (nested structure)</td><td>Parsers for JSON, HTML, programming languages; bracket matching</td></tr>
<tr><td><b>Turing machine</b></td><td>Unlimited tape</td><td>Anything computable</td><td>Every general-purpose language</td></tr></table></div>
<h3>What this means in practice</h3>
<ul><li>A finite automaton cannot count unlimited nesting, so a true regular expression cannot match balanced brackets or arbitrary HTML. Use a parser.</li><li>A <b>DFA</b> runs in linear time. Most regex engines (JS, Java, Python, PCRE) use <b>backtracking</b>, which can take exponential time on patterns like <code>(a+)+$</code>: a <b>ReDoS</b> attack. Engines like RE2 and Rust's <code>regex</code> guarantee linear time by avoiding backtracking features.</li><li>A <b>grammar</b> (often written in BNF/EBNF) defines a language's syntax; parser generators (ANTLR, tree-sitter) build parsers from it.</li><li><b>The halting problem</b>: no program can decide, for every program, whether it will finish. That is why linters and type checkers are conservative and some analysis is undecidable.</li></ul>`,
  ex: { l: 'js', c: `
// A DFA that accepts binary numbers divisible by 3 (state = remainder so far)
const dfa = { start: 0, accept: [0], delta: { 0: { 0: 0, 1: 1 }, 1: { 0: 2, 1: 0 }, 2: { 0: 1, 1: 2 } } };
const accepts = s => dfa.accept.includes([...s].reduce((st, ch) => dfa.delta[st][ch], dfa.start));
for (const n of [6, 7, 9, 10, 21]) console.log(n, n.toString(2).padStart(5), accepts(n.toString(2)) ? "divisible by 3" : "no");

// Balanced brackets need a stack (pushdown automaton): beyond a regular expression
const balanced = s => { const st = []; for (const c of s) { if (c === "(") st.push(c); else if (c === ")" && !st.pop()) return false; } return st.length === 0; };
console.log("(()(())):", balanced("(()(()))"), " (()", balanced("(()"));

// ReDoS: backtracking time grows exponentially with input length
for (const n of [18, 20, 22, 24]) { const t = Date.now(); /^(a+)+$/.test("a".repeat(n) + "!"); console.log("n=" + n, Date.now() - t, "ms"); }` }, run: true },
{ after: 'automata', id: 'complexity-classes', t: 'Complexity Classes: P, NP, NP-Complete and NP-Hard',
  b: `<p>Some problems have fast algorithms; for others, nobody knows one. Recognising the second kind saves you from searching for a perfect solution that does not exist and points you to heuristics instead.</p>
<div class="tw"><table><tr><th>Class</th><th>Meaning</th><th>Examples</th></tr>
<tr><td><b>P</b></td><td>Solvable in polynomial time (n, n², n³...)</td><td>Sorting, shortest path, matching, linear programming</td></tr>
<tr><td><b>NP</b></td><td>A proposed answer can be <i>checked</i> in polynomial time</td><td>Everything in P, plus sudoku, scheduling, route planning</td></tr>
<tr><td><b>NP-complete</b></td><td>The hardest problems in NP: a fast algorithm for one would solve all of NP</td><td>SAT, travelling salesman (decision form), graph colouring, knapsack (decision), Hamiltonian path, bin packing</td></tr>
<tr><td><b>NP-hard</b></td><td>At least as hard as NP-complete; may not even be in NP</td><td>Optimisation versions: shortest TSP tour, optimal job-shop schedule; the halting problem is undecidable and NP-hard</td></tr>
<tr><td><b>co-NP</b></td><td>"No" answers can be checked quickly</td><td>"This formula has no satisfying assignment"</td></tr></table></div>
<p><b>P vs NP</b> asks whether every quickly-checkable problem is also quickly solvable. It is unsolved; almost everyone believes P ≠ NP. Cryptography relies on some problems being hard in practice.</p>
<h3>What to do when your problem is NP-hard</h3>
<ul><li><b>Small inputs</b>: brute force or exact search with pruning (backtracking, branch and bound) is fine for n ≤ ~20.</li><li><b>Approximation</b> with guarantees (e.g. within 2× of optimal).</li><li><b>Heuristics</b>: greedy, local search, simulated annealing, genetic algorithms: good answers fast, no guarantee.</li><li><b>Solvers</b>: SAT/SMT solvers, integer linear programming, Google OR-Tools solve big real instances well.</li><li><b>Change the problem</b>: relax a constraint, or exploit special structure (e.g. trees, small numbers: knapsack with small capacities is solvable by DP).</li></ul>
<p>Classic hard puzzles used in teaching: N-queens, the knight's tour, maze solving with constraints, Hamiltonian paths, the longest simple path.</p>`,
  ex: { l: 'js', c: `
// Travelling salesman: brute force is exact but O(n!); nearest-neighbour is fast but approximate
const pts = { A: [0, 0], B: [2, 1], C: [-2, 1], D: [4, 2], E: [-4, 2], F: [0, 6], G: [6, 0] };
const d = (a, b) => Math.hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
const len = t => t.reduce((s, c, i) => s + d(c, t[(i + 1) % t.length]), 0);
let best = Infinity, tried = 0;
function perm(path, rest) {
  if (!rest.length) { tried++; best = Math.min(best, len(path)); return; }
  rest.forEach((c, i) => perm([...path, c], [...rest.slice(0, i), ...rest.slice(i + 1)]));
}
perm(["A"], Object.keys(pts).filter(k => k !== "A"));
const nn = ["A"]; const left = new Set(Object.keys(pts)); left.delete("A");
while (left.size) { const last = nn[nn.length - 1]; const next = [...left].sort((x, y) => d(last, x) - d(last, y))[0]; nn.push(next); left.delete(next); }
console.log("brute force: tried", tried, "tours, best length", best.toFixed(2));
console.log("nearest neighbour:", nn.join(""), "length", len(nn).toFixed(2), "(" + ((len(nn) / best - 1) * 100).toFixed(0) + "% worse)");
console.log("tours to try with 20 cities: 19!/2 =", (121645100408832000 / 2).toExponential(2));` }, run: true },
]);

/* ================================ DSA ================================ */
add('dsa', [
{ after: 'big-o', id: 'complexity-deep', t: 'Asymptotic Notation: Big-O, Omega, Theta, Amortised Cost and the Master Theorem',
  b: `<p><a href="#dsa-big-o">Big-O</a> is the everyday tool. Interviews and textbooks also use a few more precise ideas.</p>
<div class="tw"><table><tr><th>Notation</th><th>Meaning</th><th>Example</th></tr>
<tr><td><b>O(f)</b> (big-O)</td><td>Upper bound: grows no faster than f</td><td>Linear search is O(n)</td></tr>
<tr><td><b>Ω(f)</b> (big-Omega)</td><td>Lower bound: grows at least as fast as f</td><td>Any comparison sort is Ω(n log n) in the worst case</td></tr>
<tr><td><b>Θ(f)</b> (big-Theta)</td><td>Tight bound: both O and Ω</td><td>Merge sort is Θ(n log n)</td></tr>
<tr><td><b>o(f)</b>, <b>ω(f)</b> (little-o, little-omega)</td><td>Strictly slower / strictly faster than f</td><td>n is o(n²)</td></tr></table></div>
<p>In practice people say "O" when they mean "Θ". Also say which case: <b>best</b>, <b>average</b> or <b>worst</b> (quicksort: average Θ(n log n), worst Θ(n²)).</p>
<h3>How to calculate complexity</h3>
<ul><li>Sequential steps add: O(n) + O(n log n) = O(n log n) (keep the biggest term, drop constants).</li><li>Nested loops multiply: a loop over n inside a loop over m is O(n × m).</li><li>Halving each step gives log n; recursion that branches twice per level gives 2ⁿ.</li><li>Count <b>space</b> too: extra arrays, hash maps, and recursion depth (call stack).</li><li>Common runtimes from fast to slow: O(1), O(log n), O(√n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!).</li></ul>
<h3>Amortised analysis</h3>
<p>Some operations are usually cheap and occasionally expensive. A dynamic array (JS array, Java ArrayList) doubles its capacity when full: that push copies every element, but averaged over all pushes the cost is O(1) each. "Amortised O(1)" means the <i>total</i> for n operations is O(n).</p>
<h3>Master theorem (divide and conquer)</h3>
<p>For recurrences T(n) = a·T(n/b) + O(n<sup>d</sup>): if d &gt; log<sub>b</sub>a the top level dominates: O(n<sup>d</sup>); if equal: O(n<sup>d</sup> log n); if less: O(n<sup>log<sub>b</sub>a</sup>). Merge sort: a = 2, b = 2, d = 1 → equal → O(n log n). Binary search: a = 1, b = 2, d = 0 → O(log n).</p>`,
  ex: { l: 'js', c: `
// Amortised O(1): count element copies when a dynamic array doubles
function pushCost(n) {
  let capacity = 1, size = 0, copies = 0;
  for (let i = 0; i < n; i++) {
    if (size === capacity) { copies += size; capacity *= 2; }   // grow: copy everything
    size++;
  }
  return copies;
}
for (const n of [1000, 1000000]) console.log(n + " pushes -> " + pushCost(n) + " copies = " + (pushCost(n) / n).toFixed(2) + " per push (amortised O(1))");

// Growth of common runtimes
for (const n of [10, 100, 1000]) console.log("n=" + n, "log n=" + Math.log2(n).toFixed(1), "n log n=" + Math.round(n * Math.log2(n)), "n^2=" + n * n, "2^n=" + (2 ** n).toExponential(1));` }, run: true },
{ after: 'trees', id: 'tree-traversals', t: 'Binary Trees: Types and Traversals (Pre-, In-, Post-, Level-Order)',
  b: `<p>Trees are everywhere (DOM, file systems, ASTs, indexes), and most tree problems are a traversal plus a little logic.</p>
<h3>Types of binary trees</h3>
<div class="tw"><table><tr><th>Type</th><th>Rule</th></tr>
<tr><td><b>Full</b></td><td>Every node has 0 or 2 children</td></tr>
<tr><td><b>Complete</b></td><td>All levels full except maybe the last, filled left to right (heaps are stored this way in an array)</td></tr>
<tr><td><b>Perfect</b></td><td>All internal nodes have 2 children and all leaves are at the same depth: 2<sup>h+1</sup> − 1 nodes</td></tr>
<tr><td><b>Balanced</b></td><td>Height is O(log n) (see <a href="#dsa-balanced-trees">balanced trees</a>)</td></tr>
<tr><td><b>Unbalanced / degenerate</b></td><td>Like a linked list: height n, operations O(n). Inserting sorted keys into a plain BST does this</td></tr>
<tr><td><b>k-ary (m-ary)</b></td><td>Up to k children per node (B-trees, tries, quadtrees)</td></tr></table></div>
<h3>Four traversals</h3>
<ul><li><b>Pre-order</b> (node, left, right): copy or serialise a tree; print a folder structure.</li><li><b>In-order</b> (left, node, right): on a BST gives keys in <b>sorted</b> order; used to validate a BST.</li><li><b>Post-order</b> (left, right, node): children before parents: delete a tree, compute folder sizes, evaluate an expression tree.</li><li><b>Level-order</b> (BFS with a queue): level by level: shortest depth, "print each level", connect siblings.</li></ul>
<p>Depth-first traversals use recursion (O(h) stack space) or an explicit stack; very deep trees can overflow the call stack, so iterative versions matter in production code.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Using <code>queue.shift()</code> on huge trees in JS (O(n) per shift): use an index pointer.</li><li>Validating a BST by checking only each node against its direct children instead of a valid range.</li></ul></div>`,
  ex: { l: 'js', c: `
//        8
//      /   \\
//     3     10
//    / \\      \\
//   1   6      14
const T = (v, l = null, r = null) => ({ v, l, r });
const root = T(8, T(3, T(1), T(6)), T(10, null, T(14)));
const pre = n => n ? [n.v, ...pre(n.l), ...pre(n.r)] : [];
const ino = n => n ? [...ino(n.l), n.v, ...ino(n.r)] : [];
const post = n => n ? [...post(n.l), ...post(n.r), n.v] : [];
function levels(root) {
  const out = [], q = [root]; let head = 0;
  while (head < q.length) {
    const size = q.length - head, level = [];
    for (let i = 0; i < size; i++) { const n = q[head++]; level.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); }
    out.push(level);
  }
  return out;
}
// iterative in-order with an explicit stack (no recursion depth limit)
function inorderIter(n) { const st = [], out = []; while (n || st.length) { while (n) { st.push(n); n = n.l; } n = st.pop(); out.push(n.v); n = n.r; } return out; }
console.log("pre-order: ", pre(root).join(" "));
console.log("in-order:  ", ino(root).join(" "), "(sorted: it is a BST)");
console.log("post-order:", post(root).join(" "));
console.log("levels:    ", JSON.stringify(levels(root)));
console.log("iterative in-order:", inorderIter(root).join(" "));` }, run: true },
{ after: 'tree-traversals', id: 'balanced-trees', t: 'Balanced Search Trees: AVL, Red-Black, 2-3 and B-Trees',
  b: `<p>A plain binary search tree is O(log n) only if it stays balanced. Insert keys in sorted order and it becomes a linked list. <b>Self-balancing trees</b> fix the shape after every insert and delete.</p>
<div class="tw"><table><tr><th>Tree</th><th>Balance rule</th><th>Where it is used</th></tr>
<tr><td><b>AVL</b></td><td>Heights of the two subtrees of every node differ by at most 1; fixed with rotations</td><td>Read-heavy in-memory indexes; strictest balance, fastest lookups</td></tr>
<tr><td><b>Red-black</b></td><td>Nodes are red or black; no two reds in a row; every path has the same number of blacks. Height ≤ 2 log n</td><td>Java <code>TreeMap</code>, C++ <code>std::map</code>, Linux scheduler and memory maps. Fewer rotations on insert than AVL</td></tr>
<tr><td><b>2-3 / 2-3-4 trees</b></td><td>Nodes hold 1–2 (or 1–3) keys; all leaves at the same depth; nodes split when full</td><td>Teaching model; a red-black tree is a 2-3-4 tree in binary form</td></tr>
<tr><td><b>B-tree / B+ tree</b></td><td>Nodes hold hundreds of keys (one disk page); all leaves at the same depth. B+ trees keep values only in leaves, linked for range scans</td><td>Almost every database index (Postgres, MySQL InnoDB, SQLite) and file systems</td></tr></table></div>
<h3>Rotations</h3>
<p>A <b>rotation</b> rearranges three nodes to reduce height while keeping BST order. After inserting, walk up from the new node; if a node's balance factor (left height − right height) is +2 or −2, rotate. Four cases: left-left (rotate right), right-right (rotate left), left-right and right-left (two rotations).</p>
<h3>Why databases use B+ trees</h3>
<p>Reading from disk or SSD costs per page, not per key. A B+ tree with ~300 keys per 8 KB page holds a billion rows in about 4 levels, so a lookup reads ~4 pages (the top levels are always cached). Linked leaves make <code>WHERE created_at BETWEEN ...</code> a fast sequential scan. ISAM, an older indexing method, used static multi-level indexes that did not rebalance.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Assuming a hand-written BST is O(log n) without balancing.</li><li>Random UUIDv4 primary keys in a B-tree: inserts land on random pages, causing page splits and cache misses. Time-ordered ids (UUIDv7) insert at the right edge.</li></ul></div>`,
  ex: { l: 'js', c: `
// AVL tree insert with rotations vs a plain BST, inserting sorted keys 1..1000
const h = n => n ? n.h : 0;
const fix = n => (n.h = 1 + Math.max(h(n.l), h(n.r)), n);
const rotR = y => { const x = y.l; y.l = x.r; x.r = fix(y); return fix(x); };
const rotL = x => { const y = x.r; x.r = y.l; y.l = fix(x); return fix(y); };
function avlInsert(n, k) {
  if (!n) return { k, l: null, r: null, h: 1 };
  if (k < n.k) n.l = avlInsert(n.l, k); else n.r = avlInsert(n.r, k);
  fix(n);
  const bal = h(n.l) - h(n.r);
  if (bal > 1 && k < n.l.k) return rotR(n);                          // left-left
  if (bal < -1 && k > n.r.k) return rotL(n);                         // right-right
  if (bal > 1) { n.l = rotL(n.l); return rotR(n); }                  // left-right
  if (bal < -1) { n.r = rotR(n.r); return rotL(n); }                 // right-left
  return n;
}
function bstHeight(keys) {      // plain BST: count height without recursion
  let root = null, maxDepth = 0;
  for (const k of keys) {
    if (!root) { root = { k }; maxDepth = 1; continue; }
    let n = root, d = 1;
    while (true) { d++; const side = k < n.k ? "l" : "r"; if (!n[side]) { n[side] = { k }; break; } n = n[side]; }
    maxDepth = Math.max(maxDepth, d);
  }
  return maxDepth;
}
const keys = Array.from({ length: 1000 }, (_, i) => i + 1);
let avl = null; for (const k of keys) avl = avlInsert(avl, k);
console.log("plain BST height:", bstHeight(keys), "(a linked list)");
console.log("AVL height:", avl.h, "| log2(1000) =", Math.log2(1000).toFixed(1));
console.log("B+ tree with 300 keys per page, 1 billion rows: levels =", Math.ceil(Math.log(1e9) / Math.log(300)));` }, run: true },
{ after: 'sorting-searching', id: 'sorting-algorithms', t: 'Sorting Algorithms Compared: Bubble to Radix',
  b: `<p>You will almost always call the built-in sort (V8 uses TimSort: stable, O(n log n)). Knowing the classic algorithms still matters: they teach divide and conquer, explain stability and memory use, and some (counting, radix) beat O(n log n) on the right data.</p>
<div class="tw"><table><tr><th>Algorithm</th><th>Average</th><th>Worst</th><th>Extra space</th><th>Stable?</th><th>Notes</th></tr>
<tr><td>Bubble sort</td><td>n²</td><td>n²</td><td>1</td><td>Yes</td><td>Swap neighbours until no swaps; teaching only</td></tr>
<tr><td>Selection sort</td><td>n²</td><td>n²</td><td>1</td><td>No</td><td>Fewest swaps (n)</td></tr>
<tr><td>Insertion sort</td><td>n²</td><td>n²</td><td>1</td><td>Yes</td><td>Very fast on small or nearly sorted data; used inside TimSort</td></tr>
<tr><td>Merge sort</td><td>n log n</td><td>n log n</td><td>n</td><td>Yes</td><td>Divide and conquer; good for linked lists and external (on-disk) sorting</td></tr>
<tr><td>Quicksort</td><td>n log n</td><td>n²</td><td>log n</td><td>No</td><td>Fast in practice; random pivot avoids the worst case</td></tr>
<tr><td>Heap sort</td><td>n log n</td><td>n log n</td><td>1</td><td>No</td><td>Guaranteed n log n in place; poor cache behaviour</td></tr>
<tr><td>Counting sort</td><td>n + k</td><td>n + k</td><td>k</td><td>Yes</td><td>Small integer ranges (ages, ratings)</td></tr>
<tr><td>Radix sort</td><td>d·(n + b)</td><td>d·(n + b)</td><td>n + b</td><td>Yes</td><td>Fixed-length keys: ids, IPs, dates</td></tr>
<tr><td>Bucket sort</td><td>n + k</td><td>n²</td><td>n</td><td>Yes</td><td>Uniformly spread values</td></tr>
<tr><td>TimSort</td><td>n log n</td><td>n log n</td><td>n</td><td>Yes</td><td>Merge + insertion; exploits existing runs. JS, Python, Java objects</td></tr></table></div>
<h3>Stability</h3>
<p>A <b>stable</b> sort keeps equal items in their original order. Sort orders by date, then stable-sort by customer: each customer's orders stay in date order. <code>Array.prototype.sort</code> has been required to be stable since ES2019.</p>
<h3>Divide and conquer</h3>
<p>Merge sort and quicksort are the classic examples: split the problem, solve the parts recursively, combine. The same idea gives binary search, fast exponentiation and many tree algorithms.</p>`,
  ex: { l: 'js', c: `
const bubble = a => { a = [...a]; for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - i - 1; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; return a; };
const selection = a => { a = [...a]; for (let i = 0; i < a.length; i++) { let m = i; for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j; [a[i], a[m]] = [a[m], a[i]]; } return a; };
const insertion = a => { a = [...a]; for (let i = 1; i < a.length; i++) { const x = a[i]; let j = i - 1; while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; } a[j + 1] = x; } return a; };
const merge = a => { if (a.length < 2) return a; const m = a.length >> 1, l = merge(a.slice(0, m)), r = merge(a.slice(m)), out = []; let i = 0, j = 0; while (i < l.length && j < r.length) out.push(l[i] <= r[j] ? l[i++] : r[j++]); return out.concat(l.slice(i), r.slice(j)); };
const quick = a => { if (a.length < 2) return a; const p = a[a.length >> 1]; return [...quick(a.filter(x => x < p)), ...a.filter(x => x === p), ...quick(a.filter(x => x > p))]; };
const heap = a => { a = [...a]; const n = a.length; const down = (i, size) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < size && a[l] > a[m]) m = l; if (r < size && a[r] > a[m]) m = r; if (m === i) return; [a[i], a[m]] = [a[m], a[i]]; i = m; } };
  for (let i = (n >> 1) - 1; i >= 0; i--) down(i, n); for (let end = n - 1; end > 0; end--) { [a[0], a[end]] = [a[end], a[0]]; down(0, end); } return a; };
const counting = (a, max) => { const c = Array(max + 1).fill(0); a.forEach(x => c[x]++); return c.flatMap((k, v) => Array(k).fill(v)); };
const radix = a => { let out = [...a]; for (let exp = 1; Math.max(...a) / exp >= 1; exp *= 10) { const b = Array.from({ length: 10 }, () => []); out.forEach(x => b[Math.floor(x / exp) % 10].push(x)); out = b.flat(); } return out; };

const data = [29, 3, 72, 15, 3, 88, 41, 0, 56, 15];
const expected = JSON.stringify([...data].sort((x, y) => x - y));
for (const [name, fn] of Object.entries({ bubble, selection, insertion, merge, quick, heap, radix })) console.log(name.padEnd(10), JSON.stringify(fn(data)) === expected ? "ok" : "WRONG", fn(data).join(" "));
console.log("counting  ", counting(data, 100).join(" "));

// Stability: equal keys keep their original order with the built-in (stable) sort
const orders = [{ c: "bo", d: 1 }, { c: "al", d: 2 }, { c: "bo", d: 3 }, { c: "al", d: 4 }];
console.log("stable by customer:", orders.sort((x, y) => x.c.localeCompare(y.c)).map(o => o.c + o.d).join(" "));` }, run: true },
{ after: 'linked-lists', id: 'skip-lists', t: 'Skip Lists: A Sorted Linked List With Express Lanes',
  b: `<p>A sorted linked list has O(n) search because you must walk it node by node. A <b>skip list</b> adds "express lanes": extra levels of links that skip over many nodes, giving O(log n) expected search, insert and delete, with much simpler code than a balanced tree.</p>
<h3>How it works</h3>
<ol class="flow"><li><span>Level 0 is a normal sorted linked list of all items.</span></li><li><span>When you insert, flip a coin: heads, the node also joins level 1; heads again, level 2; and so on. About half the nodes are on level 1, a quarter on level 2...</span></li><li><span><b>Search</b>: start at the top level, move right while the next key is smaller than the target, then drop down a level. Repeat until level 0.</span></li></ol>
<h3>Why use one</h3>
<ul><li><b>Redis sorted sets</b> (<code>ZADD</code>, <code>ZRANGE</code>, leaderboards) use a skip list plus a hash map.</li><li>LevelDB/RocksDB memtables and Java's <code>ConcurrentSkipListMap</code> use them because they are easy to make concurrent (no global rebalancing).</li><li>Range queries are natural: find the start, then walk level 0.</li></ul>
<div class="tw"><table><tr><th>Operation</th><th>Expected</th><th>Worst (very unlucky coins)</th></tr>
<tr><td>Search / insert / delete</td><td>O(log n)</td><td>O(n)</td></tr>
<tr><td>Space</td><td>O(n) (about 2 pointers per node on average)</td><td>-</td></tr></table></div>
<p>This is a <b>randomised</b> data structure: performance depends on random choices, not on the input order, so no adversarial input can make it slow on purpose (unless the random generator is predictable).</p>`,
  ex: { l: 'js', c: `
let seed = 5; const coin = () => (seed = (seed * 16807) % 2147483647) % 2 === 0;
const MAX = 16;
const head = { key: -Infinity, next: Array(MAX).fill(null) };
let level = 1, steps = 0;
function insert(key) {
  const update = Array(MAX).fill(head); let x = head;
  for (let i = level - 1; i >= 0; i--) { while (x.next[i] && x.next[i].key < key) x = x.next[i]; update[i] = x; }
  let lvl = 1; while (lvl < MAX && coin()) lvl++;
  level = Math.max(level, lvl);
  const node = { key, next: Array(lvl).fill(null) };
  for (let i = 0; i < lvl; i++) { node.next[i] = update[i].next[i]; update[i].next[i] = node; }
}
function search(key) {
  let x = head; steps = 0;
  for (let i = level - 1; i >= 0; i--) while (x.next[i] && x.next[i].key < key) { x = x.next[i]; steps++; }
  x = x.next[0];
  return x && x.key === key;
}
for (let i = 0; i < 100000; i++) insert(i * 2);              // 100,000 even numbers
console.log("levels:", level);
console.log("find 123456:", search(123456), "in", steps, "steps (a plain list needs ~61,728)");
console.log("find 123457:", search(123457), "in", steps, "steps");` }, run: true },
{ after: 'trie', id: 'string-search', t: 'String Search: KMP, Rabin-Karp, Boyer-Moore and Suffix Arrays',
  b: `<p>Finding a pattern of length m in a text of length n naively costs O(n × m) in the worst case (text <code>aaaa...ab</code>, pattern <code>aaab</code>). These algorithms do better, and they power <code>grep</code>, editors, plagiarism checks and DNA search.</p>
<div class="tw"><table><tr><th>Algorithm</th><th>Idea</th><th>Time</th><th>Best for</th></tr>
<tr><td><b>KMP</b> (Knuth-Morris-Pratt)</td><td>Pre-compute, for each prefix of the pattern, the longest proper prefix that is also a suffix; on mismatch, jump instead of restarting</td><td>O(n + m)</td><td>Guaranteed linear; streaming text</td></tr>
<tr><td><b>Rabin-Karp</b></td><td>Compare a rolling hash of each window with the pattern's hash; check characters only on a hash match</td><td>O(n + m) average</td><td>Many patterns at once; plagiarism and duplicate detection</td></tr>
<tr><td><b>Boyer-Moore</b></td><td>Compare from the pattern's end; on mismatch skip ahead using bad-character and good-suffix rules</td><td>Often sub-linear in practice</td><td>Long patterns, large alphabets; the basis of fast <code>grep</code></td></tr>
<tr><td><b>Aho-Corasick</b></td><td>A trie of many patterns with failure links (KMP for many words)</td><td>O(n + m + matches)</td><td>Keyword filters, virus signatures</td></tr>
<tr><td><b>Suffix array / suffix tree</b></td><td>Index all suffixes of the text in sorted order once, then binary-search any pattern</td><td>Query O(m log n)</td><td>Many searches in one fixed text (genomes, full-text search tools)</td></tr></table></div>
<p>JavaScript's <code>indexOf</code> and <code>includes</code> use optimised algorithms already. Write your own when you need multiple patterns, rolling hashes (e.g. content-defined chunking in backup tools), or you are in an interview.</p>`,
  ex: { l: 'js', c: `
function kmp(text, pat) {
  const lps = [0];                                     // longest proper prefix that is also suffix
  for (let i = 1, len = 0; i < pat.length;) {
    if (pat[i] === pat[len]) lps[i++] = ++len; else if (len) len = lps[len - 1]; else lps[i++] = 0;
  }
  const hits = [];
  for (let i = 0, j = 0; i < text.length;) {
    if (text[i] === pat[j]) { i++; j++; if (j === pat.length) { hits.push(i - j); j = lps[j - 1]; } }
    else if (j) j = lps[j - 1]; else i++;
  }
  return { lps, hits };
}
function rabinKarp(text, pat, B = 256, M = 1000000007) {
  const m = pat.length; let hp = 0, ht = 0, pow = 1; const hits = [];
  for (let i = 0; i < m; i++) { hp = (hp * B + pat.charCodeAt(i)) % M; ht = (ht * B + text.charCodeAt(i)) % M; if (i) pow = pow * B % M; }
  for (let i = 0; ; i++) {
    if (hp === ht && text.substr(i, m) === pat) hits.push(i);
    if (i + m >= text.length) return hits;
    ht = ((ht - text.charCodeAt(i) * pow % M + M) * B + text.charCodeAt(i + m)) % M;   // roll the window
  }
}
const text = "abababcabababcababc", pat = "ababc";
const r = kmp(text, pat);
console.log("KMP lps table:", r.lps.join(","), "| matches at", r.hits.join(", "));
console.log("Rabin-Karp matches at", rabinKarp(text, pat).join(", "));
// suffix array: sorted suffix start positions of "banana"
const s = "banana", sa = [...s].map((_, i) => i).sort((a, b) => s.slice(a) < s.slice(b) ? -1 : 1);
console.log("suffix array of banana:", sa.join(" "), "->", sa.map(i => s.slice(i)).join(" < "));` }, run: true },
{ after: 'graphs', id: 'graph-basics', t: 'Graph Representations and Types: Lists, Matrices, Directed, Weighted, Islands',
  b: `<p>Before any graph algorithm you must choose how to <b>store</b> the graph, and recognise what <b>kind</b> of graph it is.</p>
<h3>Kinds of graphs</h3>
<ul><li><b>Undirected</b>: edges go both ways (friendships, road networks with two-way streets).</li><li><b>Directed</b>: edges have a direction (follows, service A calls B, task dependencies). A <b>DAG</b> (directed acyclic graph) has no cycles; it can be <a href="#dsa-topo-sort">topologically sorted</a>.</li><li><b>Weighted</b>: edges have costs (distance, latency, price).</li><li><b>Connected components</b>: groups of nodes reachable from each other. In directed graphs, <b>strongly connected components</b> (every node reaches every other) matter for cycle detection.</li><li><b>Bipartite</b>: nodes split into two groups with edges only between groups (users and products); check with BFS 2-colouring.</li><li><b>Implicit graphs</b>: a grid, a maze or word ladder where neighbours are computed, not stored.</li></ul>
<h3>Representations</h3>
<div class="tw"><table><tr><th></th><th>Adjacency list</th><th>Adjacency matrix</th><th>Edge list</th></tr>
<tr><td>Storage</td><td>Map node → neighbours</td><td>V × V grid of 0/1 or weights</td><td>Array of [from, to, weight]</td></tr>
<tr><td>Space</td><td>O(V + E)</td><td>O(V²)</td><td>O(E)</td></tr>
<tr><td>"Is there an edge u→v?"</td><td>O(degree)</td><td>O(1)</td><td>O(E)</td></tr>
<tr><td>Best for</td><td>Most real graphs (sparse)</td><td>Dense small graphs, Floyd-Warshall</td><td>Kruskal, Bellman-Ford</td></tr></table></div>
<h3>Island traversal (grids)</h3>
<p>Many interview problems are graphs in disguise: a 2D grid where each cell connects to its 4 neighbours. "Count islands", "flood fill", "rotting oranges" and "shortest path in a maze" are BFS/DFS over that implicit graph, marking cells as visited.</p>`,
  ex: { l: 'js', c: `
// Count islands in a grid (1 = land) with iterative DFS
const grid = [
  "11000",
  "11010",
  "00011",
  "10000",
].map(r => [...r].map(Number));
function islands(g) {
  const R = g.length, C = g[0].length, seen = g.map(r => r.map(() => false)), sizes = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (!g[r][c] || seen[r][c]) continue;
    let size = 0; const stack = [[r, c]]; seen[r][c] = true;
    while (stack.length) {
      const [y, x] = stack.pop(); size++;
      for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ny = y + dy, nx = x + dx;
        if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] && !seen[ny][nx]) { seen[ny][nx] = true; stack.push([ny, nx]); }
      }
    }
    sizes.push(size);
  }
  return sizes;
}
console.log("island sizes:", islands(grid));

// Same small graph as an adjacency list and a matrix
const edges = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"]];
const list = {}; for (const [u, v] of edges) { (list[u] ??= []).push(v); (list[v] ??= []).push(u); }
const ids = Object.keys(list).sort(), matrix = ids.map(u => ids.map(v => list[u].includes(v) ? 1 : 0));
console.log("adjacency list:", JSON.stringify(list));
console.log("matrix rows " + ids.join("") + ":", matrix.map(r => r.join("")).join(" "));
// bipartite check by 2-colouring
const color = { A: 0 }, q = ["A"]; let ok = true;
while (q.length) { const u = q.shift(); for (const v of list[u]) { if (color[v] === undefined) { color[v] = 1 - color[u]; q.push(v); } else if (color[v] === color[u]) ok = false; } }
console.log("bipartite:", ok, JSON.stringify(color));` }, run: true },
{ after: 'dijkstra', id: 'shortest-paths-more', t: 'More Shortest Paths: Bellman-Ford, Floyd-Warshall and A*',
  b: `<p><a href="#dsa-dijkstra">Dijkstra</a> is the default for one source and non-negative weights. Three other algorithms cover the remaining cases.</p>
<div class="tw"><table><tr><th>Algorithm</th><th>Solves</th><th>Time</th><th>Use when</th></tr>
<tr><td><b>BFS</b></td><td>Fewest edges, unweighted</td><td>O(V + E)</td><td>All edges cost the same</td></tr>
<tr><td><b>Dijkstra</b></td><td>One source, non-negative weights</td><td>O(E log V)</td><td>Road maps, network routing (OSPF)</td></tr>
<tr><td><b>Bellman-Ford</b></td><td>One source, <b>negative weights allowed</b>; detects negative cycles</td><td>O(V × E)</td><td>Currency arbitrage, distance-vector routing (RIP)</td></tr>
<tr><td><b>Floyd-Warshall</b></td><td><b>All pairs</b> shortest paths</td><td>O(V³)</td><td>Small dense graphs (≤ a few hundred nodes): distance tables between all offices</td></tr>
<tr><td><b>A*</b></td><td>One source to one target, using a heuristic</td><td>Much faster than Dijkstra in practice</td><td>Games, maps, robot path planning, puzzle solvers</td></tr></table></div>
<h3>Key ideas</h3>
<ul><li><b>Bellman-Ford</b> relaxes every edge V − 1 times. If an edge can still be relaxed after that, a <b>negative cycle</b> exists (in currency graphs, a profitable arbitrage loop).</li><li><b>Floyd-Warshall</b>: for each intermediate node k, for every pair (i, j), check whether going through k is shorter. Three nested loops; simple and exact.</li><li><b>A*</b> is Dijkstra ordered by <code>g + h</code>: cost so far plus a heuristic estimate to the goal. If h never overestimates (it is <b>admissible</b>, e.g. straight-line or Manhattan distance), A* still finds the shortest path, while exploring far fewer nodes.</li></ul>
<p>Related problems: <b>longest path</b> is easy in a DAG (negate weights or use topological order) but NP-hard in general graphs; <b>maximum flow</b> (Ford-Fulkerson / Edmonds-Karp) finds capacity limits in networks and is used for matching problems.</p>`,
  ex: { l: 'js', c: `
// Bellman-Ford: detect a currency arbitrage loop (weights = -log(rate))
const rates = { USD: { EUR: 0.92, INR: 83.5 }, EUR: { INR: 91.2 }, INR: { USD: 0.01205 } };
const nodes = Object.keys(rates), edges = [];
for (const u in rates) for (const v in rates[u]) edges.push([u, v, -Math.log(rates[u][v])]);
const dist = Object.fromEntries(nodes.map(n => [n, n === "USD" ? 0 : Infinity]));
for (let i = 0; i < nodes.length - 1; i++) for (const [u, v, w] of edges) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
const cycle = edges.some(([u, v, w]) => dist[u] + w < dist[v] - 1e-12);
console.log("arbitrage (negative cycle):", cycle, "| USD->EUR->INR->USD =", (0.92 * 91.2 * 0.01205).toFixed(4));

// Floyd-Warshall: all-pairs latency between offices (ms)
const names = ["BLR", "SIN", "FRA", "NYC"], I = Infinity;
const D = [[0, 35, 140, I], [35, 0, 160, 230], [140, 160, 0, 85], [I, 230, 85, 0]];
for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j];
console.log("BLR->NYC:", D[0][3], "ms | all pairs:", JSON.stringify(D));

// A* on a grid with walls (#), Manhattan heuristic
const map = ["S...#....", ".##.#.##.", "...#...#.", ".#...#..G"];
const find = ch => { for (let r = 0; r < map.length; r++) { const c = map[r].indexOf(ch); if (c >= 0) return [r, c]; } };
const [s, g] = [find("S"), find("G")], hman = ([r, c]) => Math.abs(r - g[0]) + Math.abs(c - g[1]);
const open = [[hman(s), 0, s]], best = { [s]: 0 }; let expanded = 0, found = -1;
while (open.length) {
  open.sort((a, b) => a[0] - b[0]); const [, cost, [r, c]] = open.shift(); expanded++;
  if (r === g[0] && c === g[1]) { found = cost; break; }
  for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = [r + dr, c + dc];
    if (!map[n[0]] || !map[n[0]][n[1]] || map[n[0]][n[1]] === "#") continue;
    if (cost + 1 < (best[n] ?? Infinity)) { best[n] = cost + 1; open.push([cost + 1 + hman(n), cost + 1, n]); }
  }
}
console.log("A*: shortest path", found, "steps, expanded", expanded, "cells");` }, run: true },
{ after: 'union-find', id: 'mst', t: 'Minimum Spanning Trees: Kruskal and Prim',
  b: `<p>A <b>spanning tree</b> connects all nodes of a connected, undirected graph with no cycles (exactly V − 1 edges). A <b>minimum spanning tree</b> (MST) does it with the smallest total edge weight.</p>
<h3>Where it is used</h3>
<ul><li>Laying cable, pipes or fibre between sites at the lowest cost.</li><li>Network design: Ethernet's Spanning Tree Protocol (STP) builds a loop-free tree over switches (by bridge priority, not cost alone, but the same idea).</li><li>Clustering: build an MST, then remove the k − 1 heaviest edges to get k clusters.</li><li>Approximation: an MST gives a 2-approximation for metric travelling-salesman tours.</li></ul>
<h3>Two greedy algorithms</h3>
<div class="tw"><table><tr><th></th><th>Kruskal</th><th>Prim</th></tr>
<tr><td>Idea</td><td>Sort all edges by weight; add each edge unless it would make a cycle (check with <a href="#dsa-union-find">union-find</a>)</td><td>Start from any node; repeatedly add the cheapest edge leaving the tree (priority queue)</td></tr>
<tr><td>Time</td><td>O(E log E)</td><td>O(E log V) with a heap</td></tr>
<tr><td>Best for</td><td>Sparse graphs, edge lists</td><td>Dense graphs, adjacency lists or matrices</td></tr></table></div>
<p>Both are <b>greedy</b> and both are provably optimal, thanks to the "cut property": the cheapest edge crossing any split of the nodes into two groups belongs to some MST. If all weights are distinct, the MST is unique.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Confusing MST with shortest paths: an MST minimises the total network cost, not the distance between two particular nodes.</li><li>Running it on a directed graph (that is a different problem: minimum arborescence).</li></ul></div>`,
  ex: { l: 'js', c: `
// Connect 7 offices with the least fibre (km)
const edges = [["A","B",7],["A","D",5],["B","C",8],["B","D",9],["B","E",7],["C","E",5],["D","E",15],["D","F",6],["E","F",8],["E","G",9],["F","G",11]];

// Kruskal with union-find
const parent = {}; const find = x => (parent[x] ??= x) === x ? x : (parent[x] = find(parent[x]));
const kruskal = [];
for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) if (find(u) !== find(v)) { parent[find(u)] = find(v); kruskal.push(u + v + ":" + w); }
console.log("Kruskal:", kruskal.join(" "), "| total", kruskal.reduce((s, e) => s + Number(e.split(":")[1]), 0), "km");

// Prim from A
const adj = {}; for (const [u, v, w] of edges) { (adj[u] ??= []).push([v, w]); (adj[v] ??= []).push([u, w]); }
const inTree = new Set(["A"]), prim = []; let total = 0;
while (inTree.size < Object.keys(adj).length) {
  let best = null;
  for (const u of inTree) for (const [v, w] of adj[u]) if (!inTree.has(v) && (!best || w < best[2])) best = [u, v, w];
  inTree.add(best[1]); prim.push(best[0] + best[1] + ":" + best[2]); total += best[2];
}
console.log("Prim:   ", prim.join(" "), "| total", total, "km (same total)");` }, run: true },
{ after: 'two-pointers', id: 'fast-slow-cyclic', t: 'Fast and Slow Pointers, Cyclic Sort and In-Place Tricks',
  b: `<p>Two pointer patterns that solve a surprising number of problems in O(n) time and O(1) extra space.</p>
<h3>Fast and slow pointers (Floyd's tortoise and hare)</h3>
<p>Move one pointer 1 step and another 2 steps at a time.</p>
<ul><li><b>Cycle detection</b>: if there is a cycle, the fast pointer eventually meets the slow one. Used for linked-list cycles, and for "does this sequence loop?" (happy numbers, a corrupted <code>next</code> chain).</li><li><b>Cycle start</b>: after they meet, reset one pointer to the head and move both 1 step; they meet at the cycle's start.</li><li><b>Middle of a list</b>: when fast reaches the end, slow is in the middle (used in merge sort on lists, palindrome checks).</li><li><b>Find the duplicate</b> in an array of n + 1 numbers from 1..n without extra memory: treat values as "next" pointers.</li></ul>
<h3>Cyclic sort</h3>
<p>When an array holds numbers in a known range 1..n (or 0..n−1), each number has a "home" index. Swap each number into its home position: O(n), in place. Afterwards, any index whose value does not match reveals a <b>missing</b> or <b>duplicate</b> number. Typical problems: find the missing number, all duplicates, the first missing positive.</p>
<h3>When to reach for them</h3>
<ul><li>"Linked list" + "cycle" or "middle" → fast and slow.</li><li>"Array of 1..n" + "missing" or "duplicate" + "O(1) space" → cyclic sort.</li><li>Otherwise a hash set is often simpler: O(n) space but clearer code. Say both in an interview.</li></ul>`,
  ex: { l: 'js', c: `
// Linked list with a cycle: 1 -> 2 -> 3 -> 4 -> 5 -> back to 3
const nodes = [1, 2, 3, 4, 5].map(v => ({ v, next: null }));
nodes.forEach((n, i) => n.next = nodes[i + 1] || nodes[2]);
function cycleStart(head) {
  let slow = head, fast = head;
  do { slow = slow.next; fast = fast.next?.next; if (!fast) return null; } while (slow !== fast);
  slow = head; while (slow !== fast) { slow = slow.next; fast = fast.next; }
  return slow.v;
}
console.log("cycle starts at node", cycleStart(nodes[0]));

// Find the duplicate in [1..n] values without extra memory (Floyd on indices)
const nums = [3, 1, 3, 4, 2];
let s = nums[0], f = nums[0];
do { s = nums[s]; f = nums[nums[f]]; } while (s !== f);
s = nums[0]; while (s !== f) { s = nums[s]; f = nums[f]; }
console.log("duplicate:", s);

// Cyclic sort: put each value v at index v-1, then scan for the gaps
function missingAndDupes(a) {
  a = [...a]; let i = 0;
  while (i < a.length) { const home = a[i] - 1; if (a[i] !== a[home]) [a[i], a[home]] = [a[home], a[i]]; else i++; }
  return { sorted: a.join(","), missing: a.flatMap((v, i) => v !== i + 1 ? [i + 1] : []), dupes: a.filter((v, i) => v !== i + 1) };
}
console.log(missingAndDupes([4, 3, 2, 7, 8, 2, 3, 1]));` }, run: true },
{ after: 'heap', id: 'selection-randomized', t: 'Kth Element, Quickselect, Two Heaps and Randomised Algorithms',
  b: `<p>"Find the kth largest", "running median" and "pick a fair random sample" are common in both interviews and real systems (percentiles, leaderboards, log sampling).</p>
<h3>Kth smallest / largest</h3>
<div class="tw"><table><tr><th>Approach</th><th>Time</th><th>Notes</th></tr>
<tr><td>Sort, then index</td><td>O(n log n)</td><td>Simplest; fine for small n</td></tr>
<tr><td>Heap of size k</td><td>O(n log k)</td><td>Streams and "top k" (keep a min-heap of the k largest)</td></tr>
<tr><td><b>Quickselect</b></td><td>O(n) average, O(n²) worst</td><td>Partition like quicksort but recurse into one side only; random pivot makes the worst case very unlikely</td></tr>
<tr><td>Median of medians</td><td>O(n) worst</td><td>Guaranteed but slower in practice</td></tr></table></div>
<h3>Two heaps: running median</h3>
<p>Keep the smaller half in a <b>max-heap</b> and the larger half in a <b>min-heap</b>, balanced so their sizes differ by at most one. The median is at the top of one or both heaps: O(log n) per insert, O(1) per query.</p>
<h3>Randomised algorithms</h3>
<ul><li><b>Las Vegas</b>: always correct, random running time (quickselect, quicksort with random pivot, <a href="#dsa-skip-lists">skip lists</a>).</li><li><b>Monte Carlo</b>: fixed time, probably correct (Miller-Rabin prime test, <a href="#system-design-probabilistic">Bloom filters</a>, estimating with simulation).</li><li><b>Reservoir sampling</b>: choose k items uniformly from a stream of unknown length in one pass with O(k) memory. Used for log and trace sampling.</li><li><b>Fisher-Yates shuffle</b>: the correct way to shuffle (<code>sort(() =&gt; Math.random() - 0.5)</code> is biased).</li></ul>`,
  ex: { l: 'js', c: `
let seed = 9; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rand = n => Math.floor(rnd() * n);   // seeded so the output is repeatable
function quickselect(a, k) {                  // k-th smallest, 0-based
  a = [...a];
  let lo = 0, hi = a.length - 1;
  while (true) {
    const p = a[lo + rand(hi - lo + 1)];
    const less = a.slice(lo, hi + 1).filter(x => x < p), eq = a.slice(lo, hi + 1).filter(x => x === p), more = a.slice(lo, hi + 1).filter(x => x > p);
    a.splice(lo, hi - lo + 1, ...less, ...eq, ...more);
    if (k < lo + less.length) hi = lo + less.length - 1;
    else if (k < lo + less.length + eq.length) return p;
    else lo = lo + less.length + eq.length;
  }
}
const latencies = [120, 45, 300, 87, 61, 950, 72, 66, 101, 58];
console.log("3rd largest latency:", quickselect(latencies, latencies.length - 3));
console.log("median (5th smallest):", quickselect(latencies, 4));

// Reservoir sampling: keep 3 uniformly random log lines from a stream of unknown length
function reservoir(stream, k) { const r = []; let i = 0; for (const x of stream) { if (i < k) r.push(x); else { const j = rand(i + 1); if (j < k) r[j] = x; } i++; } return r; }
function* logs() { for (let i = 1; i <= 100000; i++) yield "line-" + i; }
console.log("sample:", reservoir(logs(), 3).join(", "));

// Fisher-Yates shuffle
const deck = [1, 2, 3, 4, 5, 6];
for (let i = deck.length - 1; i > 0; i--) { const j = rand(i + 1); [deck[i], deck[j]] = [deck[j], deck[i]]; }
console.log("shuffled:", deck.join(" "));` }, run: true },
{ after: 'heap', id: 'range-queries', t: 'Range Queries: Prefix Sums, Fenwick Trees and Segment Trees',
  b: `<p>"Sum of sales between day 30 and day 90", "max latency in this time window", repeated thousands of times while the data also changes. Three structures, from simplest to most powerful:</p>
<div class="tw"><table><tr><th>Structure</th><th>Query</th><th>Update</th><th>Use when</th></tr>
<tr><td><b>Prefix sums</b></td><td>O(1)</td><td>O(n)</td><td>Data does not change</td></tr>
<tr><td><b>Fenwick tree</b> (binary indexed tree)</td><td>O(log n)</td><td>O(log n)</td><td>Sums or counts with point updates; tiny code, little memory</td></tr>
<tr><td><b>Segment tree</b></td><td>O(log n)</td><td>O(log n)</td><td>Any associative operation (sum, min, max, gcd), range updates with lazy propagation</td></tr>
<tr><td>Sparse table</td><td>O(1)</td><td>Rebuild</td><td>Static min/max queries</td></tr></table></div>
<h3>Fenwick tree in one idea</h3>
<p>Index i stores the sum of a block whose length is the lowest set bit of i (<code>i &amp; -i</code>). A prefix sum hops down through at most log n blocks; an update hops up through at most log n blocks.</p>
<h3>Segment tree in one idea</h3>
<p>A binary tree where each node stores the answer for a range; the root covers everything, leaves are single elements. A query combines O(log n) nodes that exactly cover the requested range.</p>
<h3>Real uses</h3>
<ul><li>Time-series dashboards and metrics stores (pre-aggregated windows).</li><li>Leaderboards: "how many players have a score below X?" with a Fenwick tree over score buckets.</li><li>Competitive programming and interview "range sum / range min with updates" problems.</li><li>Related: <b>k-d trees</b> answer range and nearest-neighbour queries in 2D/3D space.</li></ul>`,
  ex: { l: 'js', c: `
const sales = [5, 3, 7, 9, 6, 4, 1, 2];

// Fenwick tree (1-based)
class Fenwick {
  constructor(n) { this.t = Array(n + 1).fill(0); }
  add(i, d) { for (i++; i < this.t.length; i += i & -i) this.t[i] += d; }
  prefix(i) { let s = 0; for (i++; i > 0; i -= i & -i) s += this.t[i]; return s; }
  range(l, r) { return this.prefix(r) - (l ? this.prefix(l - 1) : 0); }
}
const fw = new Fenwick(sales.length); sales.forEach((v, i) => fw.add(i, v));
console.log("Fenwick sum days 2..5:", fw.range(2, 5));
fw.add(3, 10); console.log("after +10 on day 3:", fw.range(2, 5));

// Segment tree for range MAX
class SegTree {
  constructor(a) { this.n = a.length; this.t = Array(2 * this.n).fill(-Infinity); a.forEach((v, i) => this.t[this.n + i] = v); for (let i = this.n - 1; i > 0; i--) this.t[i] = Math.max(this.t[2 * i], this.t[2 * i + 1]); }
  set(i, v) { i += this.n; this.t[i] = v; for (i >>= 1; i; i >>= 1) this.t[i] = Math.max(this.t[2 * i], this.t[2 * i + 1]); }
  max(l, r) { let res = -Infinity; for (l += this.n, r += this.n + 1; l < r; l >>= 1, r >>= 1) { if (l & 1) res = Math.max(res, this.t[l++]); if (r & 1) res = Math.max(res, this.t[--r]); } return res; }
}
const st = new SegTree(sales);
console.log("max of days 4..7:", st.max(4, 7));
st.set(6, 20); console.log("after day 6 = 20:", st.max(4, 7));` }, run: true },
{ after: 'greedy-intervals', id: 'huffman', t: 'Huffman Coding: Greedy Compression',
  b: `<p><b>Huffman coding</b> gives frequent symbols short bit codes and rare symbols long ones, producing the shortest possible <b>prefix code</b> (no code is the start of another, so the bit stream decodes without separators). It is a classic greedy algorithm and still inside DEFLATE (gzip, PNG, zip), JPEG and HTTP/2 header compression (HPACK).</p>
<h3>The algorithm</h3>
<ol class="flow"><li><span>Count how often each symbol appears.</span></li><li><span>Put every symbol in a <b>min-priority queue</b> by frequency.</span></li><li><span>Take the two least frequent nodes, join them under a new parent whose frequency is their sum, and put it back.</span></li><li><span>Repeat until one tree remains. Walking left = 0, right = 1 gives each symbol's code.</span></li></ol>
<p>Time: O(n log n) for n distinct symbols. The greedy choice (always merge the two rarest) is provably optimal for symbol-by-symbol codes.</p>
<h3>Where it sits among compression ideas</h3>
<ul><li><b>Entropy coding</b> (Huffman, arithmetic coding, ANS used in Zstandard) squeezes symbol frequencies.</li><li><b>Dictionary coding</b> (LZ77/LZ78: gzip, Brotli, Zstandard) replaces repeated strings with back-references. Real compressors combine both.</li><li>Compression cannot shrink random or already-compressed data (images, video, encrypted data).</li></ul>`,
  ex: { l: 'js', c: `
function huffman(text) {
  const freq = {}; for (const ch of text) freq[ch] = (freq[ch] || 0) + 1;
  let pq = Object.entries(freq).map(([ch, f]) => ({ ch, f }));
  while (pq.length > 1) {
    pq.sort((a, b) => a.f - b.f || String(a.ch).localeCompare(String(b.ch)));   // a real heap is O(log n)
    const [a, b] = pq.splice(0, 2);
    pq.push({ f: a.f + b.f, l: a, r: b });
  }
  const codes = {};
  (function walk(n, code) { if (n.ch !== undefined) { codes[n.ch] = code || "0"; return; } walk(n.l, code + "0"); walk(n.r, code + "1"); })(pq[0], "");
  return { freq, codes };
}
const text = "abracadabra alakazam";
const { freq, codes } = huffman(text);
for (const ch of Object.keys(codes).sort((x, y) => freq[y] - freq[x])) console.log(JSON.stringify(ch), "x" + freq[ch], "->", codes[ch]);
const bits = [...text].map(c => codes[c]).join("");
console.log("encoded bits:", bits.length, "vs 8-bit ASCII:", text.length * 8, "(" + (100 - bits.length / (text.length * 8) * 100).toFixed(0) + "% smaller)");
const rev = Object.fromEntries(Object.entries(codes).map(([k, v]) => [v, k]));
let out = "", cur = ""; for (const b of bits) { cur += b; if (rev[cur] !== undefined) { out += rev[cur]; cur = ""; } }
console.log("decoded:", out);` }, run: true },
]);

})(window.SCHOOL_DEEP = window.SCHOOL_DEEP || {});
