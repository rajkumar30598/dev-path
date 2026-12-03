(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ RABBITMQ ================================ */
D.rabbitmq = (D.rabbitmq || []).concat([
{ after: 'exchanges', id: 'connections-channels', t: 'Connections, Channels and vhosts',
  b: `<ul><li>A <b>connection</b> is a TCP connection to the broker (expensive). A <b>channel</b> is a light virtual connection inside it; open one per thread/consumer, not one connection per message.</li><li>An error on a channel (e.g. declaring a queue with different arguments) closes only that channel.</li><li><b>Virtual hosts</b> (vhosts) isolate exchanges, queues and permissions, like separate brokers in one server.</li><li>Users get configure/write/read permissions per vhost (regex on names). Use TLS (port 5671) outside trusted networks.</li></ul>` },
{ after: 'publish-consume', id: 'properties', t: 'Message Properties and Headers',
  b: `<div class="tw"><table><tr><th>Property</th><th>Use</th></tr>
<tr><td><code>messageId</code></td><td>Unique id for de-duplication</td></tr>
<tr><td><code>correlationId</code></td><td>Tie messages to a request or trace</td></tr>
<tr><td><code>contentType</code></td><td><code>application/json</code></td></tr>
<tr><td><code>deliveryMode: 2</code> / <code>persistent</code></td><td>Survive broker restart (with a durable queue)</td></tr>
<tr><td><code>expiration</code></td><td>Per-message TTL in ms</td></tr>
<tr><td><code>priority</code></td><td>Only with a priority queue (<code>x-max-priority</code>)</td></tr>
<tr><td><code>replyTo</code></td><td>Queue for an RPC response</td></tr>
<tr><td><code>headers</code></td><td>Your metadata: tenant, schema version, retry count, <code>traceparent</code></td></tr></table></div>`,
  ex: { l: 'ts', c: `
channel.publish('tasks', 'task.created', Buffer.from(JSON.stringify(event)), {
  persistent: true,
  contentType: 'application/json',
  messageId: event.eventId,
  correlationId: requestId,
  headers: { 'x-tenant': tenantId, 'x-schema-version': 2, traceparent },
});` } },
{ id: 'confirms', t: 'Publisher Confirms and Returned Messages',
  b: `<ul><li><code>persistent</code> isn't enough: the publish can be lost if the broker crashes before writing. <b>Publisher confirms</b> make the broker acknowledge each message once it is safely stored.</li><li><code>mandatory: true</code> asks the broker to <b>return</b> messages that match no queue (instead of silently dropping them).</li><li>Confirms add latency; batch or publish asynchronously and track outstanding confirms.</li></ul>`,
  ex: { l: 'ts', c: `
const ch = await conn.createConfirmChannel();
ch.on('return', (msg) => log.error('Unroutable message', msg.fields.routingKey));
ch.publish('tasks', 'task.created', body, { persistent: true, mandatory: true });
await ch.waitForConfirms();             // throws if the broker nacked` } },
{ after: 'queues-deep', id: 'streams', t: 'Classic, Quorum and Stream Queues',
  b: `<div class="tw"><table><tr><th>Type</th><th>Good for</th><th>Notes</th></tr>
<tr><td>Classic</td><td>Simple, temporary or non-critical queues</td><td>Single node unless mirrored (deprecated)</td></tr>
<tr><td>Quorum</td><td>Important work queues</td><td>Replicated with Raft; delivery-limit for poison messages</td></tr>
<tr><td>Stream</td><td>Large fan-out, replay, long retention</td><td>Append-only log like Kafka; consumers read from an offset</td></tr></table></div>
<p>Quorum queues support <code>x-delivery-limit</code>: after N redeliveries a message is dead-lettered automatically.</p>` },
{ after: 'retry-delay', id: 'rpc', t: 'Request/Reply (RPC) over RabbitMQ',
  b: `<p>Send a request with <code>replyTo</code> (a reply queue) and a <code>correlationId</code>; the server publishes the answer to that queue with the same id. Direct reply-to (<code>amq.rabbitmq.reply-to</code>) avoids creating queues.</p>
<p>Use sparingly: if you need an answer now, HTTP/gRPC is usually simpler. Always set a timeout.</p>` },
{ after: 'concurrency', id: 'reconnect', t: 'Reconnects, Consumer Cancellation and Flow Control',
  b: `<ul><li>Connections drop (broker restart, network blips): reconnect with backoff and re-declare topology and consumers.</li><li>Unacked messages return to the queue when a consumer's channel closes: that's why handlers must be idempotent.</li><li>The broker can <b>cancel</b> consumers (queue deleted, node failure); listen for it and resubscribe.</li><li><b>Memory and disk alarms</b> block publishers when the broker is overloaded; watch for blocked connections.</li><li>Libraries like <code>amqp-connection-manager</code> or <code>@golevelup/nestjs-rabbitmq</code> handle reconnects.</li></ul>` },
{ after: 'monitoring', id: 'policies-ha', t: 'Policies, Clustering, Shovel and Federation',
  b: `<ul><li><b>Policies</b> apply settings (TTL, max-length, dead-lettering, queue type) to queues by name pattern without code changes: <code>rabbitmqctl set_policy</code>.</li><li><b>Clusters</b> of 3+ nodes with quorum queues survive a node failure.</li><li><b>Shovel</b> moves messages from one queue/broker to another (migrations, DR).</li><li><b>Federation</b> links brokers across sites or regions loosely.</li><li><code>rabbitmq-diagnostics</code> and the management HTTP API automate health checks.</li></ul>`,
  ex: { l: 'bash', c: `
rabbitmqctl set_policy dlx "^work\\." '{"dead-letter-exchange":"app.dlx","max-length":100000}' --apply-to queues
rabbitmq-diagnostics -q check_running && rabbitmq-diagnostics -q check_local_alarms
curl -s -u admin:password http://localhost:15672/api/queues | jq '.[] | {name, messages, consumers}'` } },
{ after: 'outbox', id: 'schema-evolution', t: 'Message Schemas and Evolution',
  b: `<ul><li>Treat message shapes as public contracts, shared as types (one package) or schemas.</li><li><b>Safe</b>: add optional fields. <b>Breaking</b>: remove/rename fields, change types or meaning, rename routing keys.</li><li>Carry a schema version header; consumers accept old and new versions during rollout.</li><li>During a rolling deploy, old consumers may receive new messages and vice versa.</li><li>Changing queue arguments requires a new queue and a migration plan.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'RabbitMQ Concept Checklist',
  b: checklist('rabbitmq', [
    ['Basics', [['Why queues', 'why', 'Why Queues'], ['Exchanges, queues, routing keys', 'exchanges', 'Exchanges'], ['Connections, channels, vhosts', 'connections-channels', 'Connections'], ['Routing keys and wildcards', 'routing-deep', 'Routing'], ['Publish and consume', 'publish-consume', 'Publish & Consume'], ['Message properties and headers', 'properties', 'Properties']]],
    ['Intermediate', [['Queue types and arguments', 'queues-deep', 'Queue Arguments'], ['Classic vs quorum vs stream', 'streams', 'Queue Types'], ['Ack, nack, dead letters', 'ack-dlq', 'Ack & DLQ'], ['Retry with delay queues', 'retry-delay', 'Retry'], ['Publisher confirms and returns', 'confirms', 'Confirms'], ['Prefetch, concurrency, ordering', 'concurrency', 'Concurrency'], ['Idempotent consumers', 'idempotent', 'Idempotency']]],
    ['Advanced', [['Request/reply', 'rpc', 'RPC'], ['Reconnects and flow control', 'reconnect', 'Reconnects'], ['Outbox pattern', 'outbox', 'Outbox'], ['Schema evolution', 'schema-evolution', 'Schemas'], ['Monitoring', 'monitoring', 'Monitoring'], ['Policies, clustering, shovel, federation', 'policies-ha', 'Policies & HA'], ['Scheduled jobs and leases', 'cron', 'Cron Leases'], ['RabbitMQ vs Kafka', 'kafka', 'vs Kafka']]]
  ]) }
]);

/* ================================ KAFKA ================================ */
D.kafka = (D.kafka || []).concat([
{ after: 'what', id: 'brokers', t: 'Brokers, Replication, ISR and KRaft',
  b: `<ul><li>A cluster has several <b>brokers</b>; each partition has a <b>leader</b> and <b>followers</b> (replication factor, typically 3).</li><li><b>ISR</b> (in-sync replicas): followers caught up with the leader. <code>min.insync.replicas=2</code> + producer <code>acks=all</code> means a write is safe on at least two brokers.</li><li>If the leader dies, an in-sync follower takes over.</li><li>Modern Kafka uses <b>KRaft</b> for cluster metadata instead of ZooKeeper.</li><li>Managed options: Confluent Cloud, Amazon MSK, Azure Event Hubs (Kafka-compatible endpoint).</li></ul>` },
{ after: 'partitions', id: 'producer', t: 'Producer Settings That Matter',
  b: `<div class="tw"><table><tr><th>Setting</th><th>Effect</th></tr>
<tr><td><code>acks=all</code></td><td>Wait for all in-sync replicas (durable)</td></tr>
<tr><td><code>enable.idempotence=true</code></td><td>No duplicates from producer retries; keeps order per partition</td></tr>
<tr><td><code>linger.ms</code> + <code>batch.size</code></td><td>Wait a few ms to batch messages (throughput vs latency)</td></tr>
<tr><td><code>compression.type=zstd|lz4</code></td><td>Smaller network and disk use</td></tr>
<tr><td>Key choice</td><td>Same key → same partition → ordered; skewed keys create hot partitions</td></tr></table></div>` },
{ after: 'groups', id: 'consumer-deep', t: 'Rebalancing, Lag and Replay',
  b: `<ul><li>When consumers join or leave, the group <b>rebalances</b> partitions; cooperative-sticky assignment avoids stopping everyone.</li><li>Slow processing beyond <code>max.poll.interval.ms</code> kicks a consumer out (and causes rebalances): keep handlers fast or pause partitions.</li><li><b>Consumer lag</b> = latest offset − committed offset; the key health metric.</li><li><b>Replay</b>: reset a group's offsets to a time or the beginning (<code>kafka-consumer-groups --reset-offsets --to-datetime …</code>) to reprocess after a bug fix.</li><li>Parallelism is capped by partition count.</li></ul>`,
  ex: { l: 'bash', c: `
kafka-consumer-groups --bootstrap-server kafka:9092 --describe --group search-indexer     # see LAG per partition
kafka-consumer-groups --bootstrap-server kafka:9092 --group search-indexer \\
  --topic task-events --reset-offsets --to-datetime 2026-12-01T00:00:00.000 --execute` } },
{ id: 'eos', t: 'Delivery Semantics and Transactions',
  b: `<ul><li><b>At most once</b>: commit offsets before processing (can lose messages).</li><li><b>At least once</b>: process, then commit (can duplicate). The usual choice, with idempotent consumers.</li><li><b>Exactly once</b> within Kafka: idempotent producer + transactions (<code>sendOffsetsToTransaction</code>) for read-process-write pipelines. Side effects outside Kafka (emails, DB writes) still need idempotency.</li></ul>` },
{ id: 'error-topics', t: 'Retry Topics and Dead-Letter Topics',
  b: `<p>Kafka has no built-in dead-lettering. Common pattern: on failure, publish to <code>task-events.retry.1m</code>, <code>.retry.10m</code>, and finally <code>task-events.dlt</code>, with headers recording the error and attempt. A separate consumer handles each retry topic after its delay. Keep failures from blocking the partition.</p>` },
{ after: 'patterns', id: 'schemas', t: 'Schema Registry and Compatibility',
  b: `<ul><li>A <b>schema registry</b> stores Avro/Protobuf/JSON schemas per topic; producers register, consumers fetch by id.</li><li>Compatibility modes: <b>backward</b> (new consumers read old data), <b>forward</b> (old consumers read new data), <b>full</b> (both).</li><li>Add fields with defaults; never reuse field names/numbers with new meaning.</li></ul>` },
{ id: 'connect-streams', t: 'Kafka Connect, Debezium and Stream Processing',
  b: `<ul><li><b>Kafka Connect</b>: configuration-only connectors that move data in (sources) and out (sinks): databases, S3/Blob, Elasticsearch, warehouses.</li><li><b>Debezium</b>: a source connector that streams every row change from Postgres's write-ahead log (CDC).</li><li><b>Stream processing</b>: Kafka Streams, ksqlDB, Flink: filter, join and aggregate streams continuously (running totals per tenant, enrichment).</li></ul>` },
{ id: 'retention', t: 'Retention, Compaction and Topic Sizing',
  b: `<ul><li><code>retention.ms</code> / <code>retention.bytes</code>: how long data stays.</li><li><code>cleanup.policy=compact</code>: keep only the latest message per key (current state of each entity); a null value (tombstone) deletes a key.</li><li>Partition count: plan for future consumer parallelism; increasing later changes key → partition mapping (ordering breaks for existing keys).</li><li>Topic naming conventions: <code>domain.entity.event</code>.</li></ul>` },
{ after: 'vs', id: 'ops', t: 'Operating Kafka',
  b: `<ul><li>Watch: consumer lag, under-replicated partitions, request latency, disk usage, controller health.</li><li>Rolling broker restarts one at a time; check ISR before the next.</li><li>Quotas per client to stop one service flooding the cluster.</li><li>ACLs per topic and consumer group; TLS and SASL authentication.</li><li>Tools: kafka-ui, AKHQ, Cruise Control (rebalancing partitions).</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Kafka Concept Checklist',
  b: checklist('kafka', [
    ['Basics', [['Event log vs queue', 'what', 'What Kafka Is'], ['Brokers, replication, ISR, KRaft', 'brokers', 'Brokers'], ['Partitions, keys, ordering', 'partitions', 'Partitions'], ['Consumer groups and offsets', 'groups', 'Groups']]],
    ['Intermediate', [['Producer settings: acks, idempotence, batching', 'producer', 'Producer'], ['Rebalancing, lag, replay', 'consumer-deep', 'Consumers'], ['Delivery semantics and transactions', 'eos', 'Semantics'], ['Retry and dead-letter topics', 'error-topics', 'Error Topics'], ['Streaming patterns', 'patterns', 'Patterns'], ['Schema registry and compatibility', 'schemas', 'Schemas']]],
    ['Advanced', [['Connect, Debezium, stream processing', 'connect-streams', 'Connect & Streams'], ['Retention, compaction, sizing', 'retention', 'Retention'], ['Operating Kafka', 'ops', 'Operations'], ['Kafka vs RabbitMQ', 'vs', 'Comparison']]]
  ]) }
]);

/* ================================ REDIS ================================ */
D.redis = (D.redis || []).concat([
{ after: 'types', id: 'structures-deep', t: 'Data Structures in Practice',
  b: `<div class="tw"><table><tr><th>Structure</th><th>Commands</th><th>Use</th></tr>
<tr><td>Hash</td><td>HSET, HGET, HINCRBY</td><td>An object's fields (session, counters per field)</td></tr>
<tr><td>List</td><td>LPUSH, RPOP, BLMOVE</td><td>Simple queues, recent items (LTRIM to cap)</td></tr>
<tr><td>Set</td><td>SADD, SISMEMBER, SINTER</td><td>Unique members, tags, "who has seen this"</td></tr>
<tr><td>Sorted set</td><td>ZADD, ZRANGE, ZRANGEBYSCORE</td><td>Leaderboards, timers, sliding windows</td></tr>
<tr><td>Bitmap</td><td>SETBIT, BITCOUNT</td><td>Daily active flags per user id</td></tr>
<tr><td>HyperLogLog</td><td>PFADD, PFCOUNT</td><td>Approximate unique counts in 12 KB</td></tr>
<tr><td>Geo</td><td>GEOADD, GEOSEARCH</td><td>Nearby locations</td></tr></table></div>`,
  ex: { l: 'bash', c: `
HSET task:7 title "Review claim" status open
HINCRBY task:7 views 1
HGETALL task:7
LPUSH recent:org-a task:7 task:8 task:9
LTRIM recent:org-a 0 99
LRANGE recent:org-a 0 -1
ZADD leaderboard 12 asha 30 ravi 25 meera
ZREVRANGE leaderboard 0 1 WITHSCORES
PFADD visitors:2026-12-03 u1 u2 u3 u2
PFCOUNT visitors:2026-12-03` } },
{ id: 'keys-scan', t: 'Key Design, Expiry and SCAN',
  b: `<ul><li>Name keys with colons: <code>tenant:42:task:7</code>; always include the tenant.</li><li>Set an expiry on everything temporary (<code>SET … EX 300</code>, <code>EXPIRE</code>, <code>TTL</code>).</li><li><b>Never run <code>KEYS *</code></b> in production: it blocks Redis while scanning everything. Use <code>SCAN</code> with a cursor and <code>MATCH</code>.</li><li><code>UNLINK</code> deletes big keys in the background (DEL blocks).</li><li>Add jitter to TTLs so many keys don't expire at the same second.</li></ul>`,
  ex: { l: 'bash', c: `
SET tenant:42:list:7 '{"name":"VIP"}' EX 300
TTL tenant:42:list:7
SCAN 0 MATCH tenant:42:* COUNT 100` } },
{ after: 'cache', id: 'pipelining-lua', t: 'Pipelining, MULTI/EXEC and Lua',
  b: `<ul><li><b>Pipelining</b> sends many commands without waiting for each reply: far fewer round trips.</li><li><code>MULTI</code>/<code>EXEC</code> runs a batch atomically (no other client's commands in between); <code>WATCH</code> adds optimistic locking.</li><li><b>Lua scripts</b> (<code>EVAL</code>, or Redis Functions) run read-decide-write logic atomically on the server.</li><li>Keep scripts short: Redis is single-threaded, a slow script blocks everyone.</li></ul><p>The example below stores four timers scored by due time, then a Lua script atomically claims (reads and removes) up to 2 timers due by time 250. It returns <code>job-a</code> and <code>job-b</code>; <code>job-c</code> and <code>job-d</code> stay.</p>`,
  ex: { l: 'bash', c: `
ZADD timers 100 job-a 200 job-b 300 job-c 900 job-d
EVAL "local due = redis.call('ZRANGEBYSCORE', KEYS[1], '-inf', ARGV[1], 'LIMIT', 0, ARGV[2]) for _, m in ipairs(due) do redis.call('ZREM', KEYS[1], m) end return due" 1 timers 250 2
ZRANGE timers 0 -1` } },
{ after: 'locks', id: 'rate-limits', t: 'Rate-Limiting Algorithms',
  b: `<div class="tw"><table><tr><th>Algorithm</th><th>How</th><th>Trade-off</th></tr>
<tr><td>Fixed window</td><td>INCR a counter per minute key with EXPIRE</td><td>Simple; bursts at window edges</td></tr>
<tr><td>Sliding window log</td><td>Sorted set of timestamps; trim old, count</td><td>Exact; more memory</td></tr>
<tr><td>Token bucket</td><td>Tokens refill at a rate; each request takes one</td><td>Allows controlled bursts</td></tr></table></div><p>Fixed window, max 3 requests per user per minute: each call returns the count so far (1, 2, 3, 4). The app rejects any request whose count is above 3 with HTTP 429. The key expires after 60 seconds, which starts a fresh window.</p>`,
  ex: { l: 'bash', c: `
EVAL "local c = redis.call('INCR', KEYS[1]) if c == 1 then redis.call('EXPIRE', KEYS[1], 60) end return c" 1 rl:user1:202612031030
EVAL "local c = redis.call('INCR', KEYS[1]) if c == 1 then redis.call('EXPIRE', KEYS[1], 60) end return c" 1 rl:user1:202612031030
EVAL "local c = redis.call('INCR', KEYS[1]) if c == 1 then redis.call('EXPIRE', KEYS[1], 60) end return c" 1 rl:user1:202612031030
EVAL "local c = redis.call('INCR', KEYS[1]) if c == 1 then redis.call('EXPIRE', KEYS[1], 60) end return c" 1 rl:user1:202612031030
TTL rl:user1:202612031030` } },
{ id: 'redlock', t: 'Distributed Lock Caveats',
  b: `<ul><li><code>SET key token NX PX 30000</code> gives a lease-style lock; release only if the value still matches your token (Lua check-and-delete).</li><li>A process can pause (GC, network) longer than the lease and keep working after the lock expired: protect the real resource with a <b>fencing token</b> (an increasing number the database checks).</li><li>Redlock (multi-node) is debated; for correctness-critical work prefer database locks or a coordination service.</li></ul>`,
  ex: { l: 'bash', c: `
SET lock:report token-abc NX PX 30000
EVAL "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end" 1 lock:report token-abc` } },
{ after: 'pubsub-streams', id: 'streams-groups', t: 'Streams with Consumer Groups',
  b: `<ul><li><code>XADD</code> appends entries; <code>XREADGROUP</code> lets a group of workers share them, each entry delivered to one worker.</li><li>Entries stay pending until <code>XACK</code>; <code>XPENDING</code> + <code>XCLAIM</code>/<code>XAUTOCLAIM</code> recover messages from crashed workers.</li><li><code>MAXLEN ~</code> caps stream length.</li></ul>`,
  ex: { l: 'bash', c: `
XADD events MAXLEN ~ 10000 * type task.created id 7
XADD events * type task.created id 8
XGROUP CREATE events indexers 0
XREADGROUP GROUP indexers worker-1 COUNT 10 STREAMS events >
XPENDING events indexers` } },
{ after: 'persistence', id: 'memory', t: 'Memory, Big Keys and Hot Keys',
  b: `<ul><li><code>INFO memory</code>, <code>MEMORY USAGE key</code>, <code>redis-cli --bigkeys</code> / <code>--memkeys</code> find what uses space.</li><li>Big keys (a hash with millions of fields) make operations slow and failovers painful: split them.</li><li>Hot keys (one key read by everyone) can overload one node in a cluster: replicate or cache locally.</li><li><code>SLOWLOG GET</code> shows slow commands.</li></ul>` },
{ after: 'ha', id: 'security-clients', t: 'Security and Client Connections',
  b: `<ul><li>Never expose Redis to the internet. Require auth: <b>ACL</b> users with limited commands and key patterns; TLS in the cloud.</li><li>Disable or rename dangerous commands (<code>FLUSHALL</code>, <code>CONFIG</code>) for app users.</li><li>Clients (ioredis, node-redis) keep a connection pool, reconnect automatically, and need cluster mode enabled for Redis Cluster.</li><li>Set command timeouts; a stuck Redis should fail fast, not hang requests.</li><li>Valkey is an open-source fork of Redis with the same protocol.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Redis Concept Checklist',
  b: checklist('redis', [
    ['Basics', [['What Redis is', 'intro', 'Introduction'], ['Data types', 'types', 'Types'], ['Hashes, lists, sets, sorted sets, bitmaps, HLL, geo', 'structures-deep', 'Structures'], ['Key design, expiry, SCAN not KEYS', 'keys-scan', 'Keys & SCAN']]],
    ['Intermediate', [['Persistence and eviction', 'persistence', 'Persistence'], ['Memory, big keys, hot keys, slowlog', 'memory', 'Memory'], ['Caching and TTL', 'cache', 'Caching'], ['Pipelining, MULTI/EXEC, Lua', 'pipelining-lua', 'Pipelining & Lua'], ['Cache stampede', 'stampede', 'Stampede'], ['Sorted-set scheduler', 'scheduler', 'Scheduler']]],
    ['Advanced', [['Pub/Sub and streams', 'pubsub-streams', 'Pub/Sub'], ['Streams with consumer groups', 'streams-groups', 'Consumer Groups'], ['Locks', 'locks', 'Locks'], ['Fencing tokens and Redlock caveats', 'redlock', 'Lock Caveats'], ['Rate-limiting algorithms', 'rate-limits', 'Rate Limits'], ['Sentinel and cluster', 'ha', 'HA'], ['ACLs, TLS, clients', 'security-clients', 'Security & Clients']]]
  ]) }
]);

/* ================================ BACKGROUND JOBS ================================ */
D.jobs = (D.jobs || []).concat([
{ after: 'bullmq', id: 'flows', t: 'Flows: Parent and Child Jobs, Fan-Out and Fan-In',
  b: `<p>Split a big job into many children and run a final step when all are done (fan-out/fan-in): import a 100,000-row file as 100 chunk jobs, then a "summarise" parent.</p>`,
  ex: { l: 'ts', c: `
const flow = new FlowProducer({ connection });
await flow.add({
  name: 'import-summary', queueName: 'imports', data: { importId },
  children: chunks.map((rows, i) => ({ name: 'import-chunk', queueName: 'imports', data: { importId, i, rows } })),
});
// the parent runs only after every child succeeds; job.getChildrenValues() collects their results` } },
{ id: 'priorities-limits', t: 'Priorities, Rate Limits and Concurrency',
  b: `<ul><li><b>Priorities</b>: urgent jobs first (lower number = higher priority in BullMQ).</li><li><b>Rate limiter</b> on a queue: e.g. at most 10 calls/second to a partner API.</li><li><b>Concurrency</b> per worker and number of workers decide throughput.</li><li>Separate queues for fast and slow work, so a big export doesn't delay password-reset emails.</li><li>Per-tenant fairness: limit each tenant's share (group keys / separate queues).</li></ul>`,
  ex: { l: 'ts', c: `
new Worker('partner-sync', processor, { connection, concurrency: 5, limiter: { max: 10, duration: 1000 } });
await queue.add('send-reset-email', data, { priority: 1 });
await queue.add('nightly-export', data, { priority: 10 });` } },
{ after: 'design', id: 'stalled', t: 'Stalled Jobs, Timeouts and Retries',
  b: `<ul><li>A job is <b>stalled</b> when its worker stops renewing its lock (crash, blocked event loop); the queue re-runs it.</li><li>CPU-heavy processors should run in <b>sandboxed</b> child processes so they don't block lock renewal.</li><li>Backoff strategies: fixed, exponential, custom; cap attempts.</li><li>Distinguish retryable errors (timeouts, 503) from permanent ones (validation): fail permanent ones immediately (<code>UnrecoverableError</code>).</li></ul>` },
{ id: 'dedupe', t: 'Unique and Debounced Jobs',
  b: `<ul><li>Give jobs a deterministic <code>jobId</code> (<code>reindex:tenant-42</code>) so duplicates are ignored while one is waiting.</li><li><b>Debounce</b>: replace a pending job with the newest request (rebuild a dashboard once after many edits).</li><li>Combine with idempotent processing for safety.</li></ul>` },
{ after: 'scheduling', id: 'observability-jobs', t: 'Monitoring Jobs',
  b: `<ul><li>Dashboards (Bull Board, Taskforce) show waiting, active, delayed, completed and failed jobs.</li><li>Metrics: queue depth, job duration, failure rate, age of the oldest waiting job.</li><li>Alert when the oldest job is older than its SLA, or failures spike.</li><li>Keep a limited history (<code>removeOnComplete</code>/<code>removeOnFail</code>) so Redis doesn't fill up.</li></ul>` },
{ id: 'workflow-engines', t: 'Durable Workflow Engines',
  b: `<p>For long, multi-step business processes (days, human approvals, compensation), engines like <b>Temporal</b> persist each step so a workflow resumes exactly where it left off after crashes or deploys. You write steps as code; the engine handles retries, timers and state.</p>` },
{ after: '$end', id: 'checklist', t: 'Background Jobs Concept Checklist',
  b: checklist('jobs', [
    ['Basics', [['Why background jobs', 'what', 'Why Jobs'], ['BullMQ basics', 'bullmq', 'BullMQ'], ['Designing good jobs', 'design', 'Design']]],
    ['Intermediate', [['Priorities, rate limits, concurrency', 'priorities-limits', 'Priorities & Limits'], ['Stalled jobs, timeouts, retries', 'stalled', 'Stalled & Retries'], ['Unique and debounced jobs', 'dedupe', 'Dedupe'], ['Scheduled and recurring jobs', 'scheduling', 'Scheduling']]],
    ['Advanced', [['Flows, fan-out, fan-in', 'flows', 'Flows'], ['Monitoring jobs', 'observability-jobs', 'Monitoring'], ['Durable workflow engines', 'workflow-engines', 'Workflow Engines']]]
  ]) }
]);

/* ================================ SEARCH ================================ */
D.search = (D.search || []).concat([
{ after: 'why', id: 'inverted-index', t: 'How Search Engines Work: The Inverted Index',
  b: `<p>An <b>inverted index</b> maps each word to the documents containing it, like a book index. A query looks up each word and combines the lists, so search is fast no matter how many documents exist.</p>
<p>Results are <b>ranked</b> by relevance: classic engines use BM25 (words rare across all documents but frequent in this one score higher, adjusted for length).</p>`,
  ex: { l: 'js', c: `
const docs = { 1: "Review motor claim", 2: "Approve claim payment", 3: "Motor insurance renewal" };
const index = {};
for (const [id, text] of Object.entries(docs))
  for (const word of text.toLowerCase().split(/\\W+/)) (index[word] ??= new Set()).add(id);
console.log(Object.fromEntries(Object.entries(index).map(([w, ids]) => [w, [...ids]])));   // word -> document ids
const query = ["motor", "claim"];
const hits = [...index[query[0]]].filter(id => query.every(w => index[w]?.has(id)));
console.log("motor AND claim:", hits.map(id => docs[id]));` }, run: true },
{ after: 'inverted-index', id: 'analysis', t: 'Text Analysis: Tokens, Stemming, Stop Words',
  b: `<ul><li><b>Tokenisation</b> splits text into words (languages differ: Chinese/Japanese need special tokenisers).</li><li><b>Normalisation</b>: lowercase, remove accents.</li><li><b>Stemming/lemmatisation</b>: "claims", "claimed" → "claim".</li><li><b>Stop words</b>: very common words ignored.</li><li><b>Typo tolerance</b> via edit distance; <b>synonyms</b> map related terms.</li><li>The same analysis must apply to documents and queries.</li></ul>` },
{ after: 'relevance', id: 'ux', t: 'Search UX: Autocomplete, Highlighting, Facets, Paging',
  b: `<ul><li><b>Search-as-you-type</b> with prefix matching and a 150–300 ms debounce.</li><li><b>Highlighting</b> shows matched words in results.</li><li><b>Facets</b> with counts (status, owner) and filters.</li><li>Paging: engines limit deep paging; use filters instead of page 500.</li><li>Empty states that suggest spelling fixes or removing filters.</li></ul>` },
{ id: 'elasticsearch', t: 'Elasticsearch and OpenSearch',
  b: `<p>The most widely used search engines for large-scale text and log search. Indices have <b>mappings</b> (field types and analysers) and are split into <b>shards</b> with replicas. Queries use a JSON <b>query DSL</b>.</p>`,
  ex: { l: 'json', c: `
POST /tasks/_search
{
  "query": {
    "bool": {
      "must":   [{ "multi_match": { "query": "motor claim", "fields": ["title^3", "description"], "fuzziness": "AUTO" } }],
      "filter": [{ "term": { "tenantId": "org-a" } }, { "term": { "status": "open" } }]
    }
  },
  "aggs": { "by_owner": { "terms": { "field": "ownerId" } } },
  "highlight": { "fields": { "title": {} } }
}` } },
{ after: 'sync', id: 'reindex', t: 'Zero-Downtime Reindexing',
  b: `<ol class="flow"><li><span>Create a new index (<code>tasks_v2</code>) with the new settings.</span></li><li><span>Backfill it from the database while live events also write to it.</span></li><li><span>Compare counts and spot-check results.</span></li><li><span>Switch an <b>alias</b> (<code>tasks</code> → <code>tasks_v2</code>) atomically; apps always query the alias.</span></li><li><span>Delete the old index later.</span></li></ol>` },
{ id: 'vector', t: 'Semantic and Hybrid Search',
  b: `<ul><li><b>Embeddings</b> turn text into vectors; similar meaning = nearby vectors.</li><li><b>Vector search</b> finds documents by meaning ("car crash" finds "motor accident claim").</li><li>Stores: pgvector in Postgres, Elasticsearch/OpenSearch, Meilisearch, dedicated vector DBs.</li><li><b>Hybrid search</b> combines keyword (exact terms, ids) and vector (meaning) scores; usually best overall.</li><li>Always apply tenant and permission filters, including in AI retrieval (RAG).</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Search Concept Checklist',
  b: checklist('search', [
    ['Basics', [['Why a search engine', 'why', 'Why Search'], ['Inverted index and ranking', 'inverted-index', 'Inverted Index'], ['Tokens, stemming, stop words, typos', 'analysis', 'Analysis'], ['Indexes and documents', 'index', 'Indexes']]],
    ['Intermediate', [['Relevance, facets, synonyms', 'relevance', 'Relevance'], ['Autocomplete, highlighting, paging', 'ux', 'Search UX'], ['Keeping the index in sync', 'sync', 'Sync'], ['Tenant-safe search', 'tenant', 'Tenancy']]],
    ['Advanced', [['Elasticsearch/OpenSearch', 'elasticsearch', 'Elasticsearch'], ['Zero-downtime reindexing with aliases', 'reindex', 'Reindexing'], ['Semantic and hybrid search', 'vector', 'Vector Search']]]
  ]) }
]);

/* ================================ SECURITY ================================ */
D.security = (D.security || []).concat([
{ after: 'oidc', id: 'oauth-flows', t: 'OAuth 2 Flows: Which One When',
  b: `<div class="tw"><table><tr><th>Flow</th><th>For</th></tr>
<tr><td>Authorization Code + <b>PKCE</b></td><td>Web apps, SPAs and mobile apps signing users in (the default)</td></tr>
<tr><td>Client Credentials</td><td>Service-to-service with no user</td></tr>
<tr><td>Device Code</td><td>TVs, CLIs: sign in on another device</td></tr>
<tr><td>Refresh token</td><td>Get new access tokens without a new login</td></tr>
<tr><td>Implicit / Password</td><td>Legacy: don't use</td></tr></table></div>
<p>PKCE stops a stolen authorization code from being exchanged by someone else. <b>Scopes</b> limit what a token may do; <b>audience</b> limits which API accepts it.</p>` },
{ id: 'tokens', t: 'Access Tokens, Refresh Tokens and Revocation',
  b: `<ul><li>Short-lived <b>access tokens</b> (minutes) + longer <b>refresh tokens</b> (hours/days).</li><li><b>Refresh token rotation</b>: each use returns a new refresh token; reuse of an old one signals theft and revokes the family.</li><li>JWTs can't be revoked individually before expiry: keep them short, or check a deny-list/session store for sensitive actions.</li><li>Validate <code>iss</code>, <code>aud</code>, <code>exp</code>, <code>nbf</code> and the algorithm (never accept <code>alg: none</code>); fetch signing keys from the provider's JWKS.</li><li>Browser apps: keep tokens out of JavaScript (BFF pattern with HttpOnly cookies).</li></ul>` },
{ after: 'sessions', id: 'session-mgmt', t: 'Session Management',
  b: `<ul><li>Rotate the session id at login (prevents <b>session fixation</b>).</li><li>Idle and absolute timeouts; re-authenticate for sensitive actions.</li><li>Logout must destroy the server session, not just delete the cookie.</li><li>Let users see and end their active sessions; end all sessions on password change.</li><li>Store sessions in a shared store (Redis/DB) when running several pods.</li></ul>` },
{ after: 'passwords', id: 'mfa', t: 'MFA and Passkeys',
  b: `<ul><li><b>MFA</b> adds a second factor: authenticator app codes (TOTP), push approval, hardware keys. SMS is the weakest option.</li><li><b>Passkeys</b> (WebAuthn/FIDO2): public-key sign-in bound to the website, so they can't be phished or reused; the private key never leaves the device.</li><li>Require MFA for admins and production access first.</li></ul>` },
{ after: 'rbac', id: 'abac-rebac', t: 'Fine-Grained Authorisation: ABAC and ReBAC',
  b: `<ul><li><b>RBAC</b>: permissions via roles ("project admin").</li><li><b>ABAC</b>: rules on attributes ("owner may edit while status = draft"; "region must match").</li><li><b>ReBAC</b>: permissions from relationships ("can view a document if member of a team that owns the folder"), as in Google's Zanzibar; tools: OpenFGA, SpiceDB.</li><li>Policy engines (OPA/Cedar) keep rules outside code and testable.</li><li>Whatever the model: check on the server, per object, and test the "other tenant" and "lower role" cases.</li></ul>` },
{ after: 'owasp', id: 'xss-deep', t: 'XSS in Depth',
  b: `<ul><li><b>Stored</b>: malicious script saved (a comment) and shown to others. <b>Reflected</b>: in a URL parameter echoed back. <b>DOM-based</b>: client code writes untrusted data into the DOM.</li><li>Sinks to avoid with untrusted data: <code>innerHTML</code>, <code>outerHTML</code>, <code>document.write</code>, <code>eval</code>, <code>javascript:</code> URLs, inline event handlers.</li><li>Defences: framework escaping, sanitising rich text with a vetted library (DOMPurify), a strict <b>CSP</b> with nonces, HttpOnly cookies, Trusted Types.</li><li>Markdown and rich-text editors are common XSS sources.</li></ul>` },
{ id: 'injection', t: 'Injection Beyond SQL',
  b: `<div class="tw"><table><tr><th>Injection</th><th>Example</th><th>Defence</th></tr>
<tr><td>SQL</td><td>String-built queries</td><td>Parameters</td></tr>
<tr><td>NoSQL</td><td><code>{ "$ne": null }</code> as a password</td><td>Validate types; reject objects where strings are expected</td></tr>
<tr><td>Command</td><td><code>exec("convert " + filename)</code></td><td><code>execFile</code> with argument arrays, allow-lists</td></tr>
<tr><td>Template</td><td>User text rendered as a template</td><td>Never compile user input as templates</td></tr>
<tr><td>Header / log</td><td>Newlines injected into headers or logs</td><td>Strip control characters; structured logging</td></tr>
<tr><td>Path traversal</td><td><code>../../etc/passwd</code></td><td>Resolve and check paths stay inside the base folder</td></tr></table></div>` },
{ id: 'js-risks', t: 'JavaScript-Specific Risks',
  b: `<ul><li><b>Prototype pollution</b>: merging untrusted JSON with keys like <code>__proto__</code> changes every object; use safe merges, <code>Object.create(null)</code>, schema validation.</li><li><b>ReDoS</b>: badly written regexes take exponential time on crafted input; avoid nested quantifiers, set input limits.</li><li><code>eval</code>/<code>new Function</code>/<code>vm</code> with user input: sandboxes like <code>vm</code> are not security boundaries.</li><li>Dependency risks: typosquatting, malicious postinstall scripts, abandoned packages.</li></ul>`,
  ex: { l: 'js', c: `
const payload = JSON.parse('{"__proto__": {"isAdmin": true}}');
function naiveMerge(target, src) { for (const k in src) { if (typeof src[k] === "object") { target[k] ??= {}; naiveMerge(target[k], src[k]); } else target[k] = src[k]; } }
naiveMerge({}, payload);
console.log("every object is now admin?", ({}).isAdmin);   // true: polluted
delete Object.prototype.isAdmin;` }, run: true },
{ after: 'privacy', id: 'security-logging', t: 'Security Logging and Detection',
  b: `<ul><li>Log security events: logins (success/failure), permission denials, role changes, token creation, data exports, admin actions.</li><li>Include who, what, when, from where (IP, user agent), tenant and result; never secrets.</li><li>Ship to a central place with retention and tamper resistance; alert on patterns (many failures, impossible travel, mass export).</li><li>Have an incident playbook for suspected breaches: contain, preserve evidence, notify as required by law and contracts.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Security Concept Checklist',
  b: checklist('security', [
    ['Basics', [['Authentication vs authorisation vs tenancy', 'authn-authz', 'AuthN vs AuthZ'], ['Sessions and cookies', 'sessions', 'Sessions'], ['Session management, fixation, logout', 'session-mgmt', 'Session Management'], ['Storing passwords', 'passwords', 'Passwords'], ['MFA and passkeys', 'mfa', 'MFA'], ['CSRF and CORS', 'csrf-cors', 'CSRF & CORS']]],
    ['Intermediate', [['JWT', 'jwt', 'JWT'], ['OAuth 2 and OIDC', 'oidc', 'OIDC'], ['OAuth flows: PKCE, client credentials, device', 'oauth-flows', 'OAuth Flows'], ['Access/refresh tokens, rotation, validation', 'tokens', 'Tokens'], ['RBAC', 'rbac', 'RBAC'], ['ABAC and ReBAC', 'abac-rebac', 'Fine-Grained AuthZ'], ['Multi-tenancy', 'tenancy', 'Tenancy'], ['Validate input, encode output', 'validation', 'Validation']]],
    ['Advanced', [['OWASP risks', 'owasp', 'OWASP'], ['XSS in depth', 'xss-deep', 'XSS'], ['Injection beyond SQL', 'injection', 'Injection'], ['Prototype pollution, ReDoS, eval', 'js-risks', 'JS Risks'], ['Security headers', 'headers', 'Headers'], ['SSRF', 'ssrf', 'SSRF'], ['Encryption', 'encryption', 'Encryption'], ['Brute force and account safety', 'abuse', 'Abuse'], ['Personal data and privacy', 'privacy', 'Privacy'], ['Security logging and detection', 'security-logging', 'Security Logging']]]
  ]) }
]);

/* ================================ TESTING ================================ */
D.testing = (D.testing || []).concat([
{ after: 'doubles', id: 'async-time', t: 'Testing Async Code and Time',
  b: `<ul><li>Always <code>await</code> (or return) promises in tests, or failures are missed.</li><li><b>Fake timers</b> (<code>vi.useFakeTimers()</code>, <code>vi.advanceTimersByTime()</code>) test debounce, retries and timeouts instantly.</li><li>Freeze "now" (<code>vi.setSystemTime</code>) for date logic.</li><li>Wait for conditions (<code>expect.poll</code>, Playwright auto-waiting), never fixed sleeps.</li></ul>`,
  ex: { l: 'ts', c: `
it('retries after the backoff delay', async () => {
  vi.useFakeTimers();
  const call = vi.fn().mockRejectedValueOnce(new Error('503')).mockResolvedValueOnce('ok');
  const result = retryWithBackoff(call, { baseMs: 1000 });
  await vi.advanceTimersByTimeAsync(1000);
  await expect(result).resolves.toBe('ok');
  expect(call).toHaveBeenCalledTimes(2);
  vi.useRealTimers();
});` } },
{ after: 'tdd', id: 'property-based', t: 'Property-Based Testing',
  b: `<p>Instead of a few hand-picked examples, describe a <b>property</b> that must always hold and let the library (fast-check) generate hundreds of random inputs, shrinking any failure to the smallest case.</p>`,
  ex: { l: 'ts', c: `
import fc from 'fast-check';

it('pagination never loses or repeats items', () => {
  fc.assert(fc.property(fc.array(fc.integer()), fc.integer({ min: 1, max: 50 }), (items, size) => {
    const pages = paginate(items, size);
    expect(pages.flat()).toEqual(items);
    expect(pages.every(p => p.length <= size)).toBe(true);
  }));
});` } },
{ id: 'mutation', t: 'Mutation Testing',
  b: `<p>A mutation tool (Stryker) makes small changes to your code (<code>&gt;</code> to <code>&gt;=</code>, removes a line) and reruns tests. If tests still pass, that "mutant survived": your tests don't really check that behaviour. It measures test quality better than coverage.</p>` },
{ after: 'e2e', id: 'snapshot-visual', t: 'Snapshot and Visual Tests',
  b: `<ul><li><b>Snapshot tests</b> save output and fail when it changes. Cheap, but easy to blindly update; keep snapshots small and reviewed.</li><li><b>Visual regression</b> compares screenshots (Playwright <code>toHaveScreenshot</code>); stabilise fonts, data and animations first.</li></ul>` },
{ id: 'a11y-tests', t: 'Accessibility Testing',
  b: `<ul><li>Automated checks (axe-core, Playwright + <code>@axe-core/playwright</code>) catch missing labels, contrast and ARIA errors: roughly a third of issues.</li><li>Keyboard-only walkthroughs and a screen reader check (VoiceOver, NVDA) catch the rest.</li><li>Run axe in the UI test layer for key pages.</li></ul>`,
  ex: { l: 'ts', c: `
import AxeBuilder from '@axe-core/playwright';

test('lists page has no detectable a11y violations', async ({ page }) => {
  await page.goto('/lists');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations).toEqual([]);
});` } },
{ after: 'flaky', id: 'coverage-deep', t: 'Coverage Types and What They Mean',
  b: `<ul><li><b>Line/statement</b> coverage: which lines ran.</li><li><b>Branch</b> coverage: did both sides of every <code>if</code> run? More meaningful.</li><li><b>Patch coverage</b>: coverage of the lines changed in a PR (what many PR pipelines check).</li><li>Coverage says what ran, not whether it was checked. Pair with good assertions and mutation testing.</li></ul>` },
{ id: 'synthetic', t: 'Testing in Production: Synthetic Checks and Smoke Tests',
  b: `<ul><li><b>Smoke tests</b> right after each deploy: log in, open key pages, create and delete a test item.</li><li><b>Synthetic monitoring</b>: scripted journeys run every few minutes from outside, alerting before users notice.</li><li>Use dedicated test tenants and clean up test data.</li><li><b>Canary analysis</b> compares new vs old version metrics automatically.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Testing Concept Checklist',
  b: checklist('testing', [
    ['Basics', [['The test pyramid', 'pyramid', 'Pyramid'], ['Unit tests and mocks', 'unit', 'Unit Tests'], ['Stubs, spies, mocks, fakes', 'doubles', 'Test Doubles'], ['Async code and fake timers', 'async-time', 'Async & Time'], ['Test data builders', 'test-data', 'Test Data']]],
    ['Intermediate', [['TDD', 'tdd', 'TDD'], ['Integration tests with real services', 'integration', 'Integration'], ['API tests', 'api-tests', 'API Tests'], ['Contract tests', 'contract', 'Contracts'], ['End-to-end with Playwright', 'e2e', 'E2E'], ['Flaky tests, coverage, data', 'flaky', 'Flaky Tests'], ['Coverage types', 'coverage-deep', 'Coverage']]],
    ['Advanced', [['Property-based testing', 'property-based', 'Property-Based'], ['Mutation testing', 'mutation', 'Mutation'], ['Snapshot and visual tests', 'snapshot-visual', 'Snapshots'], ['Accessibility testing', 'a11y-tests', 'Accessibility'], ['Synthetic checks and smoke tests', 'synthetic', 'In Production']]]
  ]) }
]);

/* ================================ OBSERVABILITY ================================ */
D.observability = (D.observability || []).concat([
{ after: 'otel', id: 'manual-spans', t: 'Manual Instrumentation: Spans, Attributes, Events',
  b: `<p>Auto-instrumentation covers HTTP, SQL and queues. Add your own spans around important business steps, with attributes you can search by.</p>`,
  ex: { l: 'ts', c: `
import { trace, SpanStatusCode } from '@opentelemetry/api';
const tracer = trace.getTracer('process-engine');

export async function executeNode(node: NodeDef, tenantId: string) {
  return tracer.startActiveSpan('process.node.execute', async (span) => {
    span.setAttributes({ 'app.node.type': node.type, 'app.tenant': tenantId });
    try {
      const result = await run(node);
      span.addEvent('node.completed', { 'app.outputs': Object.keys(result).length });
      return result;
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally {
      span.end();
    }
  });
}` } },
{ after: 'propagation', id: 'sampling', t: 'Sampling Strategies',
  b: `<ul><li><b>Head sampling</b>: decide at the start (keep 10% of traces). Cheap, but may drop the interesting ones.</li><li><b>Tail sampling</b> (in the collector): decide after the trace finishes; keep all errors and slow traces, a sample of the rest.</li><li>Keep sampling consistent across services (parent-based) so traces aren't broken.</li><li>Metrics are not sampled: use them for rates and totals, traces for examples.</li></ul>` },
{ after: 'metrics-types', id: 'cardinality', t: 'Cardinality and Observability Cost',
  b: `<ul><li>Each unique combination of metric labels is a separate time series. A <code>userId</code> label can create millions: slow and expensive.</li><li>Good labels: route template, status class, service, tenant tier. Put ids in traces and logs, not metric labels.</li><li>Log volume is often the biggest cost: drop debug logs in production, sample noisy info logs, set retention.</li><li>Use semantic conventions (<code>http.route</code>, <code>db.system</code>) so tools understand your data.</li></ul>` },
{ after: 'signoz', id: 'frontend-obs', t: 'Frontend Observability and Error Tracking',
  b: `<ul><li><b>Real user monitoring</b>: Core Web Vitals, page load and API timings from real browsers.</li><li><b>Error tracking</b> (Sentry and similar): JavaScript errors with stack traces mapped through source maps, browser, release and user steps (breadcrumbs).</li><li>Propagate trace context from browser to backend to see one trace from click to database.</li><li>Upload source maps privately; don't serve them publicly if code is sensitive.</li><li>Group errors by release to spot regressions right after deploys.</li></ul>` },
{ id: 'profiling', t: 'Continuous Profiling',
  b: `<p>Always-on, low-overhead profilers (Pyroscope, Parca, cloud profilers) record which functions use CPU and memory in production over time. Compare before/after a release to find the code that made it slower. Profiles are the fourth signal alongside logs, metrics and traces.</p>` },
{ after: 'slo', id: 'burn-rate', t: 'SLO Burn-Rate Alerts',
  b: `<p><b>Burn rate</b> = how fast you're spending the error budget compared to plan. A burn rate of 1 uses the whole budget exactly over the SLO window; 14.4 would use a 30-day budget in about 2 days.</p>
<ul><li>Page when the burn rate is high over both a short and a long window (e.g. 14.4× over 1 h and 5 min): fast, real problems.</li><li>Open a ticket for slow burns (e.g. 1× over 3 days).</li><li>This replaces many noisy threshold alerts with a few meaningful ones.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Observability Concept Checklist',
  b: checklist('observability', [
    ['Basics', [['Logs, metrics, traces', 'intro', 'Three Signals'], ['Metric types, RED/USE', 'metrics-types', 'Metric Types'], ['Cardinality and cost', 'cardinality', 'Cardinality'], ['Structured logging', 'logging', 'Logging']]],
    ['Intermediate', [['OpenTelemetry', 'otel', 'OpenTelemetry'], ['Manual spans, attributes, events', 'manual-spans', 'Manual Spans'], ['Context propagation across services and queues', 'propagation', 'Propagation'], ['Sampling', 'sampling', 'Sampling'], ['SigNoz', 'signoz', 'SigNoz'], ['Frontend observability and error tracking', 'frontend-obs', 'Frontend'], ['Prometheus and Grafana', 'prometheus', 'Prometheus']]],
    ['Advanced', [['SLIs, SLOs, error budgets', 'slo', 'SLOs'], ['Burn-rate alerts', 'burn-rate', 'Burn Rate'], ['Alert design', 'alerting', 'Alerting'], ['Log aggregation and retention', 'retention', 'Retention'], ['Continuous profiling', 'profiling', 'Profiling'], ['Incident response', 'incidents', 'Incidents']]]
  ]) }
]);

/* ================================ AZURE ================================ */
D.azure = (D.azure || []).concat([
{ after: 'basics', id: 'governance', t: 'Subscriptions, Management Groups, RBAC and Policy',
  b: `<ul><li>Hierarchy: <b>management groups</b> → <b>subscriptions</b> (billing and limits) → <b>resource groups</b> → resources.</li><li><b>Azure RBAC</b> roles (Reader, Contributor, Owner, and specific ones like AcrPush, AKS RBAC Admin) are assigned at any level and inherited downward.</li><li><b>Azure Policy</b> enforces rules (allowed regions, required tags, no public IPs on databases).</li><li>Separate subscriptions for production and non-production.</li></ul>` },
{ after: 'cli', id: 'bicep', t: 'Infrastructure as Code on Azure: Bicep',
  b: `<p><b>Bicep</b> is Azure's own IaC language (compiles to ARM templates). Terraform is the cross-cloud alternative.</p>`,
  ex: { l: 'bicep', c: `
param location string = resourceGroup().location
param env string

resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: 'tasks\${env}acr'
  location: location
  sku: { name: 'Basic' }
  properties: { adminUserEnabled: false }
}

output loginServer string = acr.properties.loginServer` } },
{ after: 'aks', id: 'compute', t: 'Choosing Compute: AKS, Container Apps, App Service, Functions',
  b: `<div class="tw"><table><tr><th>Service</th><th>Good for</th></tr>
<tr><td>AKS</td><td>Many services, full Kubernetes control</td></tr>
<tr><td>Container Apps</td><td>Containers with autoscaling (incl. to zero) without managing Kubernetes</td></tr>
<tr><td>App Service</td><td>Simple web apps and APIs</td></tr>
<tr><td>Functions</td><td>Event-driven snippets, pay per execution</td></tr>
<tr><td>Virtual Machines</td><td>Legacy or special software</td></tr></table></div>` },
{ id: 'aks-deep', t: 'AKS in Depth',
  b: `<ul><li><b>Node pools</b>: system pool for cluster add-ons, user pools for apps; spot pools for cheap interruptible work.</li><li><b>Networking</b>: Azure CNI (pods get VNet IPs) or overlay modes.</li><li><b>Workload identity</b>: pods authenticate to Key Vault, Storage and databases without secrets.</li><li><b>Ingress</b> options: NGINX ingress controller, Application Gateway for Containers.</li><li>Upgrades: auto-upgrade channels and planned maintenance windows.</li><li>Cluster autoscaler and Azure Monitor container insights.</li></ul>` },
{ after: 'network', id: 'edge', t: 'Front Door, Application Gateway and WAF',
  b: `<ul><li><b>Azure Front Door</b>: global entry point with CDN, TLS and routing to the nearest healthy region.</li><li><b>Application Gateway</b>: regional layer-7 load balancer.</li><li><b>Web Application Firewall</b> (WAF) on either: blocks common attacks (SQL injection, bots) before they reach your app.</li><li><b>Private Link</b>: reach PaaS services over private IPs.</li></ul>` },
{ after: 'data', id: 'messaging', t: 'Azure Messaging: Service Bus, Event Grid, Event Hubs',
  b: `<div class="tw"><table><tr><th>Service</th><th>Like</th><th>For</th></tr>
<tr><td>Service Bus</td><td>RabbitMQ</td><td>Business messages, queues, topics, sessions, dead-lettering</td></tr>
<tr><td>Event Grid</td><td>Webhook router</td><td>Reacting to events (blob created, resource changed)</td></tr>
<tr><td>Event Hubs</td><td>Kafka</td><td>High-volume event streams, telemetry (Kafka-compatible)</td></tr></table></div>` },
{ after: 'identity', id: 'entra', t: 'Microsoft Entra ID (formerly Azure AD)',
  b: `<ul><li>The identity provider for users, groups and apps in Azure and Microsoft 365.</li><li><b>App registrations</b> define an application (client id, redirect URIs, secrets/certificates, API permissions) for OIDC/OAuth sign-in.</li><li><b>Enterprise applications</b>: SSO for SaaS apps; assign users and groups.</li><li><b>Conditional Access</b>: require MFA, compliant devices or locations.</li><li><b>Managed identities</b> and <b>workload identity federation</b> remove secrets for apps and CI.</li></ul>` },
{ after: 'monitor', id: 'resilience', t: 'Resilience: Zones, Regions and Backups',
  b: `<ul><li><b>Availability zones</b>: separate datacentres in a region; spread nodes and zone-redundant databases across them.</li><li><b>Paired regions</b> and geo-replication for disaster recovery.</li><li><b>Azure Backup</b> and point-in-time restore for databases; test restores.</li><li>Check each service's SLA and what it requires (e.g. multiple instances).</li><li>Document RPO/RTO per system and rehearse failover.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Cloud & Azure Concept Checklist',
  b: checklist('azure', [
    ['Basics', [['Cloud basics, regions, resource groups', 'basics', 'Basics'], ['Subscriptions, management groups, RBAC, Policy', 'governance', 'Governance'], ['az CLI', 'cli', 'CLI'], ['ACR', 'acr', 'ACR']]],
    ['Intermediate', [['AKS', 'aks', 'AKS'], ['AKS in depth', 'aks-deep', 'AKS Deep'], ['Compute choices', 'compute', 'Compute'], ['VNets and private access', 'network', 'Networking'], ['Front Door, App Gateway, WAF', 'edge', 'Edge'], ['Managed databases and storage', 'data', 'Data'], ['Service Bus, Event Grid, Event Hubs', 'messaging', 'Messaging']]],
    ['Advanced', [['Identities and least privilege', 'identity', 'Identity'], ['Entra ID', 'entra', 'Entra ID'], ['Key Vault and managed identities', 'keyvault', 'Key Vault'], ['Bicep', 'bicep', 'Bicep'], ['Azure Monitor', 'monitor', 'Monitor'], ['Zones, regions, backups', 'resilience', 'Resilience'], ['Cost', 'cost', 'Cost']]]
  ]) }
]);

/* ================================ OPERATIONS ================================ */
D.operations = (D.operations || []).concat([
{ after: 'runbooks', id: 'incident-roles', t: 'Incident Roles and Severity Levels',
  b: `<div class="tw"><table><tr><th>Role</th><th>Does</th></tr><tr><td>Incident commander</td><td>Coordinates, decides, keeps focus; doesn't debug</td></tr><tr><td>Operations lead</td><td>Investigates and applies fixes</td></tr><tr><td>Communications lead</td><td>Updates stakeholders and status page on a schedule</td></tr><tr><td>Scribe</td><td>Keeps the timeline for the postmortem</td></tr></table></div>
<div class="tw"><table><tr><th>Severity</th><th>Example</th></tr><tr><td>SEV1</td><td>Production down or data exposure for many customers</td></tr><tr><td>SEV2</td><td>Major feature broken, workaround hard</td></tr><tr><td>SEV3</td><td>Minor feature degraded</td></tr></table></div>` },
{ id: 'status-comms', t: 'Status Pages and Customer Communication',
  b: `<ul><li>A public or customer status page with components and incident history.</li><li>First update quickly (within ~15 minutes of a SEV1), even if it only says "investigating".</li><li>Regular updates with what's known, impact, and next update time; no blame, no guessing.</li><li>A final summary and, for big incidents, a customer-facing postmortem.</li></ul>` },
{ after: 'envs', id: 'sla', t: 'SLA vs SLO vs SLI',
  b: `<ul><li><b>SLI</b>: the measurement (successful requests / all requests).</li><li><b>SLO</b>: the internal target (99.9% over 30 days).</li><li><b>SLA</b>: the contractual promise to customers, with penalties (credits). Usually looser than the SLO, so you're warned before breaching it.</li><li>Define what counts as "down" and how planned maintenance is treated.</li></ul>` },
{ after: 'change', id: 'maintenance', t: 'Maintenance Windows and Change Freezes',
  b: `<ul><li>Schedule risky changes in agreed windows with customers informed in advance.</li><li><b>Change freezes</b> around critical business periods (month-end, peak seasons) allow only emergency fixes.</li><li>Prefer zero-downtime techniques so maintenance needs no outage.</li><li>Have a go/no-go checklist and a rollback deadline.</li></ul>` },
{ id: 'dependencies', t: 'Third-Party Dependencies and Vendor Risk',
  b: `<ul><li>List external services you depend on (identity provider, email, payments, cloud services) and their SLAs.</li><li>Monitor them; design graceful degradation (queue emails if the provider is down).</li><li>Keep contacts and escalation paths; subscribe to their status pages.</li><li>Review security and data-processing terms for any vendor touching customer data.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Production Operations Concept Checklist',
  b: checklist('operations', [
    ['Basics', [['Environments', 'envs', 'Environments'], ['SLA vs SLO vs SLI', 'sla', 'SLA'], ['Change management', 'change', 'Change'], ['Maintenance windows and freezes', 'maintenance', 'Maintenance'], ['Secrets management', 'secrets', 'Secrets']]],
    ['Intermediate', [['Backups and restore', 'backups', 'Backups'], ['Data migrations and backfills', 'data-ops', 'Data Ops'], ['RPO and RTO', 'dr', 'DR'], ['Feature flags', 'flags', 'Flags'], ['Multi-tenant operations', 'tenants', 'Tenants']]],
    ['Advanced', [['Runbooks and on-call', 'runbooks', 'Runbooks'], ['Incident roles and severities', 'incident-roles', 'Incident Roles'], ['Status pages and communication', 'status-comms', 'Communication'], ['Vendor and dependency risk', 'dependencies', 'Dependencies'], ['Compliance, audit, cost', 'compliance', 'Compliance']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
