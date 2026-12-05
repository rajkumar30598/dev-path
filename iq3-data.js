/* iq3-data.js: interview questions for the round-4 data lessons (sql, postgres, nosql, redis, search). */
(function (I) {
function add(id, list) { I[id] = (I[id] || []).concat(list); }
add('sql', [
  {"q":"What is the difference between <code>TRUNCATE</code>, <code>DROP</code> and <code>DROP … CASCADE</code>, and what can go wrong with CASCADE?","lv":"beg","a":"<code>TRUNCATE</code> removes all rows but keeps the table; <code>DROP TABLE</code> removes the table itself and fails if other objects depend on it. <code>DROP … CASCADE</code> also drops the dependent objects, for example a foreign-key constraint on another table or a view. The risk is silent: the child table keeps its rows but loses the constraint that protected them.","pts":["DDL changes structure; DML changes rows.","In PostgreSQL DDL is transactional and can be rolled back.","Read the \"drop cascades to\" notices before committing."],"code":{"l":"sql","c":"DROP TABLE customer;          -- ERROR: invoice_customer_id_fkey depends on it\nDROP TABLE customer CASCADE;  -- drops the FK on invoice, NOT the invoice table"},"see":"sql-ddl"},
  {"q":"What does <code>MERGE</code> do, and when would you use it instead of <code>INSERT … ON CONFLICT</code>?","lv":"int","a":"<code>MERGE</code> joins a source to a target table and, per row, runs an <code>UPDATE</code>, <code>DELETE</code> or <code>INSERT</code> depending on whether it matched. I use it for batch syncs from a staging table, especially when rows missing from the source must be deleted (<code>WHEN NOT MATCHED BY SOURCE</code>, PostgreSQL 17+). For concurrent single-row upserts from an API I use <code>ON CONFLICT</code>, because it is race-free thanks to the unique index; <code>MERGE</code> can still hit a unique violation under concurrency.","pts":["SQL standard; PostgreSQL 15+, SQL Server, Oracle.","WHEN clauses are checked in order.","Duplicate keys in the source cause an error."],"fu":["How do you see what MERGE did to each row?","In PostgreSQL 17+, <code>RETURNING merge_action(), *</code> returns INSERT, UPDATE or DELETE per row."],"see":"sql-merge"},
  {"q":"What is a savepoint, and why do ORMs use them?","lv":"int","a":"A savepoint is a named point inside a transaction you can roll back to without losing the whole transaction. In PostgreSQL any error aborts the transaction until you roll back, so savepoints are the way to recover from an expected error (like a duplicate key) and continue. ORMs implement \"nested transactions\" with savepoints.","pts":["<code>SAVEPOINT x</code>, <code>ROLLBACK TO SAVEPOINT x</code>, <code>RELEASE SAVEPOINT x</code>.","Nothing is permanent until the outer COMMIT.","Thousands of savepoints in one transaction are expensive (subtransactions)."],"bad":"Catching the database error in code and continuing with the same transaction: in PostgreSQL every following statement fails with \"current transaction is aborted\".","see":"sql-savepoints"},
  {"q":"What is the difference between a nested and a correlated subquery? How would you speed up a slow correlated subquery?","lv":"int","a":"A nested subquery does not reference the outer query, so it can run once. A correlated subquery references a column of the outer row, so it logically runs once per row. If a correlated scalar subquery in the SELECT list is slow, I rewrite it as a join to a grouped subquery, a window function, or a LATERAL join, and confirm with EXPLAIN ANALYZE.","pts":["Planners turn many IN/EXISTS subqueries into semi or anti joins automatically.","Scalar subqueries must return at most one row.","Measure: with a good index the correlated form can be fine."],"code":{"l":"sql","c":"-- employees paid above their department average, one pass\nSELECT name FROM (\n  SELECT e.*, avg(salary) OVER (PARTITION BY dept) AS dept_avg FROM emp e\n) x WHERE salary > dept_avg;"},"see":"sql-correlated-subqueries"},
  {"q":"How do LAG and LEAD work, and what is a window frame? Give an example where the default frame surprises people.","lv":"int","a":"<code>lag(x)</code> returns x from the previous row in the window order, <code>lead(x)</code> from the next row; both are great for \"change vs yesterday\". The frame decides which rows around the current one an aggregate sees. With an ORDER BY the default frame is RANGE from the start to the current row including peers, so a running total gives the same value to rows with equal order keys, and <code>last_value()</code> returns the current row instead of the last one in the group.","pts":["ROWS counts physical rows; RANGE uses the value of the ORDER BY column.","<code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> gives a 7-row moving average.","Use <code>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</code> for last_value."],"code":{"l":"sql","c":"SELECT day, revenue,\n  revenue - lag(revenue) OVER (ORDER BY day) AS change,\n  avg(revenue) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS avg_3_days\nFROM daily;"},"see":"sql-window-deep"},
  {"q":"Find each user's streaks of consecutive login days (the \"gaps and islands\" problem).","lv":"adv","a":"Number each user's login days with <code>row_number()</code> ordered by day, and subtract that number from the date. Inside a run of consecutive days the result is constant, so it identifies the island. Group by user and that value to get start, end and length.","pts":["The trick: date minus row_number is constant inside a streak.","Deduplicate days first if a user can log in twice a day.","Same idea finds gaps in ids or sequences."],"code":{"l":"sql","c":"SELECT user_id, min(day) AS start, max(day) AS finish, count(*) AS days\nFROM (\n  SELECT user_id, day,\n         day - (row_number() OVER (PARTITION BY user_id ORDER BY day))::int AS grp\n  FROM (SELECT DISTINCT user_id, day FROM login) d\n) x\nGROUP BY user_id, grp;"},"see":"sql-window-deep"},
  {"q":"How do you pivot rows into columns in PostgreSQL, and what do ROLLUP, CUBE and GROUPING SETS do?","lv":"int","a":"PostgreSQL has no PIVOT keyword, so I use conditional aggregation: <code>sum(amount) FILTER (WHERE product = 'Pro') AS pro</code>, one expression per output column. For subtotals, <code>ROLLUP(a, b)</code> gives (a, b), (a) and a grand total; <code>CUBE(a, b)</code> gives every combination; <code>GROUPING SETS</code> lets me list exactly the groupings I want, all in one scan.","pts":["Unpivot with <code>CROSS JOIN LATERAL (VALUES …)</code>.","Use <code>GROUPING()</code> to tell subtotal rows from real NULLs.","Dynamic column lists need dynamic SQL or client-side pivoting."],"fu":["Why not COALESCE(region, 'TOTAL')?","If region can itself be NULL you mix real NULL data with subtotal rows; <code>GROUPING(region) = 1</code> marks only the subtotals."],"see":"sql-pivot-cube"},
  {"q":"What does <code>SELECT 7 / 2</code> return, and how do NULLIF and COALESCE help with division?","lv":"beg","a":"It returns 3, because dividing two integers drops the fraction. Write <code>7 / 2.0</code> or cast to numeric to get 3.5. <code>NULLIF(x, 0)</code> turns a zero divisor into NULL, so <code>a / NULLIF(b, 0)</code> gives NULL instead of a division-by-zero error, and <code>COALESCE(…, 0)</code> can turn that NULL into a default.","pts":["Integer division truncates in PostgreSQL, SQL Server and SQLite (MySQL returns a decimal).","<code>NULLIF(a, b)</code> returns NULL when a = b.","Never use float for money."],"code":{"l":"sql","c":"SELECT 7 / 2,                 -- 3\n       7 / 2.0,               -- 3.5\n       100 / NULLIF(0, 0),    -- NULL, no error\n       COALESCE(100 / NULLIF(0, 0), 0);  -- 0"},"see":"sql-scalar-functions"},
  {"q":"What is a collation, and how would you make email addresses unique regardless of case?","lv":"int","a":"A collation is the rule set for comparing and sorting text, so it decides ORDER BY results, equality and unique constraints. For case-insensitive unique emails I either create a unique index on <code>lower(email)</code> and always query with <code>lower()</code>, or use a non-deterministic ICU collation (or citext) on the column so <code>=</code> itself ignores case.","pts":["libc collations depend on the OS and can change on upgrade; ICU and the builtin provider are more stable.","A collation change in the OS can corrupt text indexes: REINDEX afterwards.","Sort order can differ between macOS dev machines and Linux servers."],"code":{"l":"sql","c":"CREATE UNIQUE INDEX users_email_lower ON users (lower(email));\nSELECT * FROM users WHERE lower(email) = lower($1);"},"see":"sql-collations"},
  {"q":"What does \"sargable\" mean? Give examples of filters that cannot use an index and how you rewrite them.","lv":"int","a":"A sargable predicate can use an index because the indexed column stands alone on one side of the comparison. <code>WHERE date_trunc('day', created_at) = '2026-02-01'</code> hides the column inside a function, so the index on created_at is useless; the rewrite is a range: <code>created_at &gt;= '2026-02-01' AND created_at &lt; '2026-02-02'</code>. For <code>lower(email)</code> I add an expression index; for <code>LIKE '%x%'</code> a trigram index.","pts":["Cast the parameter, not the column.","Move arithmetic to the constant side.","Check with EXPLAIN that the index is really used."],"bad":"\"Just add an index on the column.\" It will not help while the query wraps the column in a function.","see":"sql-query-optimization"},
  {"q":"How do you give a reporting team read-only access to all current and future tables in a schema?","lv":"int","a":"Create a group role, grant it <code>USAGE</code> on the schema and <code>SELECT</code> on all existing tables, and set default privileges so tables created later are covered too. Then add people (or the BI tool's login role) to the group. Revoking access is then a single REVOKE of membership.","code":{"l":"sql","c":"CREATE ROLE reporting NOLOGIN;\nGRANT USAGE ON SCHEMA app TO reporting;\nGRANT SELECT ON ALL TABLES IN SCHEMA app TO reporting;\nALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA app\n  GRANT SELECT ON TABLES TO reporting;\nGRANT reporting TO dana;"},"pts":["<code>GRANT … ON ALL TABLES</code> only affects tables that exist now.","Default privileges apply to objects created by the named role.","Grant to roles, not individual people."],"fu":["How do you safely build SQL with a column name chosen by the user?","Values go in as bind parameters; identifiers are checked against an allow-list or quoted with <code>format('%I')</code>. Never concatenate user input."],"see":"sql-dcl-security"},
  {"q":"Can you insert or update through a view? What does <code>WITH CHECK OPTION</code> do?","lv":"int","a":"Yes, a simple view over one table without aggregates, DISTINCT or UNION is automatically updatable; complex views need INSTEAD OF triggers. <code>WITH CHECK OPTION</code> rejects inserts and updates whose resulting row would not be visible through the view, so a view of open tasks cannot be used to create a closed task.","pts":["<code>CREATE OR REPLACE VIEW</code> can only add columns at the end.","Removing or renaming view columns needs DROP and CREATE (and re-granting).","In PostgreSQL 15+, <code>security_invoker = true</code> makes RLS and permissions apply to the caller."],"see":"sql-views-manage"}
]);
add('postgres', [
  {"q":"Why does every PostgreSQL connection cost so much, and what does that mean for your app?","lv":"beg","a":"PostgreSQL forks one operating-system process per connection, each with its own memory for sorts, caches and catalog data. Thousands of connections waste RAM and CPU on context switches. So apps keep connection pools small and, at scale, put PgBouncer in front of the database.","pts":["Shared buffers are shared; work_mem is per operation per backend.","Background processes: checkpointer, background writer, WAL writer, autovacuum.","PostgreSQL is moving towards async I/O (PostgreSQL 18) but is still process-per-connection."],"see":"postgres-architecture"},
  {"q":"Where would you look to find every foreign key that points at a table, or the biggest tables in a database?","lv":"int","a":"In the system catalog. <code>pg_constraint</code> with <code>contype = 'f'</code> and <code>confrelid = 't'::regclass</code> lists foreign keys pointing at a table; <code>pg_class</code> with <code>pg_total_relation_size()</code> gives table sizes including indexes and TOAST. <code>information_schema</code> has portable views of the same data but is slower and less detailed.","pts":["<code>psql -E</code> shows the catalog queries behind backslash commands.","<code>::regclass</code> converts between names and oids.","Never write to catalog tables directly."],"see":"postgres-system-catalog"},
  {"q":"What is the difference between OLTP and OLAP, and is PostgreSQL good for analytics?","lv":"beg","a":"OLTP is many small transactions on a few rows each (orders, logins); OLAP is few big queries scanning and aggregating millions of rows (reports). PostgreSQL is a row store built for OLTP but handles moderate analytics with parallel queries, partitioning, BRIN indexes and materialized views. For heavy analytics I would use a replica, an extension like Citus or a columnar extension, or stream data to a column-store warehouse.","pts":["Row stores read whole rows; column stores read only the needed columns and compress well.","Heavy reports on the primary hurt OLTP latency.","HTAP systems try to do both."],"see":"postgres-oltp-olap"},
  {"q":"EXPLAIN ANALYZE shows the planner estimated 500 rows but got 5,000. Why does that matter and how do you fix it?","lv":"adv","a":"Row estimates drive every planner choice: join method, join order, index or sequential scan, memory for hashes. A 10× underestimate can pick a nested loop that runs thousands of times. Typical causes are stale statistics (run ANALYZE), skewed data (raise the column's statistics target), or correlated columns that the planner treats as independent (create extended statistics with <code>CREATE STATISTICS … (dependencies)</code>).","pts":["Look for the node where estimate and actual differ most.","Remember actual rows are per loop.","Join methods: nested loop, hash join, merge join."],"code":{"l":"sql","c":"CREATE STATISTICS customer_country_city (dependencies)\n  ON country, city FROM customer;\nANALYZE customer;"},"see":"postgres-query-processing"},
  {"q":"A migration only adds a column, which should take milliseconds, yet the whole API froze for two minutes. What happened?","lv":"adv","a":"The lock queue. <code>ALTER TABLE</code> needs an ACCESS EXCLUSIVE lock. A long-running query already held a weak ACCESS SHARE lock, so the ALTER had to wait, and every new SELECT on that table queued behind the waiting ALTER. Nothing could read the table until the long query finished. The fix is <code>SET lock_timeout = '3s'</code> in migrations with retries, and checking for long transactions before deploying.","pts":["Lock requests are granted in queue order.","ACCESS EXCLUSIVE conflicts even with plain SELECT.","Use <code>pg_blocking_pids()</code> to find the blocker."],"bad":"\"Adding a column locks the table for the whole rewrite.\" Adding a nullable column (or one with a constant default since PostgreSQL 11) is instant; the problem was waiting for the lock.","see":"postgres-locks-deep"},
  {"q":"What is the difference between <code>FOR UPDATE</code> and <code>FOR NO KEY UPDATE</code>?","lv":"adv","a":"<code>FOR UPDATE</code> is the strongest row lock: it also blocks foreign-key checks from child tables (<code>FOR KEY SHARE</code>). <code>FOR NO KEY UPDATE</code> is what a normal UPDATE takes: it blocks other updates but lets inserts into child tables that reference the row continue. If you will not delete the row or change its key, <code>FOR NO KEY UPDATE</code> causes less blocking.","pts":["Four row lock strengths: UPDATE, NO KEY UPDATE, SHARE, KEY SHARE.","<code>NOWAIT</code> fails immediately; <code>SKIP LOCKED</code> skips.","Lock rows in a consistent order to avoid deadlocks."],"see":"postgres-locks-deep"},
  {"q":"What is the write-ahead log, and what happens at a checkpoint?","lv":"int","a":"Every change is first written as a record to the WAL, and a commit returns only when that WAL is flushed to disk. Data pages are written to the table files later. After a crash, PostgreSQL replays the WAL from the last checkpoint. A checkpoint writes all dirty pages up to a WAL position so older WAL can be recycled. The same WAL feeds replicas, point-in-time recovery and logical decoding.","pts":["Sequential WAL writes are cheaper than random page writes.","Too-frequent checkpoints cause I/O spikes and extra full-page images: raise max_wal_size.","<code>synchronous_commit = off</code> risks losing the newest commits, not corruption."],"fu":["The disk is filling up with files in pg_wal. Can you delete them?","No. Find what retains WAL: an inactive replication slot, a failing archive_command, or a very high wal_keep_size. Fix that and PostgreSQL removes old segments itself."],"see":"postgres-wal-checkpoints"},
  {"q":"Autovacuum is enabled, yet a 200-million-row table is bloated. Why, and how do you tune it?","lv":"adv","a":"With the default scale factor of 20%, autovacuum waits for 40 million dead rows before it starts on that table, and the default cost limit makes it slow. I lower <code>autovacuum_vacuum_scale_factor</code> per table (for example to 0.01), raise the cost limit globally on fast disks, and check that nothing holds back cleanup: long transactions, idle-in-transaction sessions, stale replication slots or replicas with hot_standby_feedback.","pts":["Threshold = base threshold + scale factor × rows.","Vacuum also freezes tuples to prevent transaction id wraparound.","VACUUM FULL locks the table; pg_repack rebuilds online."],"code":{"l":"sql","c":"ALTER TABLE event SET (autovacuum_vacuum_scale_factor = 0.01,\n                       autovacuum_vacuum_threshold = 1000);"},"see":"postgres-autovacuum"},
  {"q":"You changed a setting with ALTER SYSTEM and reloaded, but nothing changed. Why?","lv":"int","a":"Some settings have the <code>postmaster</code> context and only apply after a full restart, for example shared_buffers, max_connections, wal_level and shared_preload_libraries. <code>pg_settings.pending_restart</code> shows that. It is also possible a later level overrides it: a per-database or per-role setting, or a SET in the session.","pts":["ALTER SYSTEM writes postgresql.auto.conf, which overrides postgresql.conf.","<code>pg_file_settings</code> shows typos and unapplied values.","Order: file, auto.conf, database, role, session."],"code":{"l":"sql","c":"SELECT name, setting, context, pending_restart\nFROM pg_settings WHERE name = 'shared_buffers';"},"see":"postgres-configuration"},
  {"q":"How do you find out which queries are slow in production, including their plans?","lv":"int","a":"I use <code>pg_stat_statements</code> to rank normalised queries by total time, calls and mean time. I set <code>log_min_duration_statement</code> to log individual slow statements, and <code>auto_explain</code> to log the actual plan of slow queries with production parameters. pgBadger turns the logs into a report, and Prometheus with postgres_exporter covers trends and alerts.","pts":["Total time finds what costs the most overall; mean time finds the slowest single queries.","log_lock_waits and log_temp_files explain many slowdowns.","pg_stat_io (PostgreSQL 16+) shows I/O by backend type."],"see":"postgres-logging-stats"},
  {"q":"Walk me through how a client is allowed to connect to PostgreSQL.","lv":"int","a":"PostgreSQL checks <code>pg_hba.conf</code> top to bottom and uses the first line that matches the connection type (local, host, hostssl), database, user and client address. That line names the authentication method, ideally scram-sha-256 or client certificates, never trust on a network. Then the role must have LOGIN and CONNECT on the database, and privileges decide what it can read or change. Row-level security can further limit rows.","pts":["First match wins, so order matters.","md5 is deprecated in PostgreSQL 18; use SCRAM.","Clients should use <code>sslmode=verify-full</code>."],"bad":"Adding <code>host all all 0.0.0.0/0 trust</code> to \"fix\" a connection error.","see":"postgres-security"},
  {"q":"In PL/pgSQL, how do you handle an expected error inside a function without aborting the whole transaction?","lv":"int","a":"Wrap the statements in an inner <code>BEGIN … EXCEPTION WHEN &lt;condition&gt; THEN … END</code> block. The block acts as a savepoint: if the error happens, its changes are rolled back and the handler runs, while the rest of the transaction continues. Catch specific conditions like <code>unique_violation</code> rather than <code>OTHERS</code>, and keep such blocks out of tight loops because each one is a subtransaction.","code":{"l":"sql","c":"BEGIN\n  INSERT INTO account_email VALUES (p_id, p_email);\nEXCEPTION WHEN unique_violation THEN\n  RAISE NOTICE 'email % already used', p_email;\nEND;"},"pts":["Functions run in the caller's transaction; procedures can COMMIT.","RAISE EXCEPTION aborts with a custom message and SQLSTATE.","Volatility labels (IMMUTABLE, STABLE, VOLATILE) must be honest."],"see":"postgres-plpgsql"},
  {"q":"How do you load 50 million rows from a CSV file into PostgreSQL quickly?","lv":"int","a":"Use COPY, not row-by-row INSERTs. Load into an unlogged staging table with <code>\\copy</code> or the driver's COPY stream (server-side COPY needs file access on the server, which managed services do not give). Then insert into the real table, create indexes and foreign keys after the load where possible, raise maintenance_work_mem and max_wal_size for the job, and run ANALYZE at the end.","pts":["PostgreSQL 17+ can skip bad rows with <code>ON_ERROR ignore</code>.","Parallel COPY streams into different partitions scale well.","Unlogged tables are not crash-safe or replicated."],"see":"postgres-copy-bulk"},
  {"q":"Someone ran <code>DELETE FROM orders</code> without a WHERE at 14:03. How do you get the data back?","lv":"adv","a":"With point-in-time recovery. Restore the latest base backup to a separate server, set <code>restore_command</code> to fetch archived WAL and <code>recovery_target_time</code> to just before 14:03, and start it. Then copy the deleted rows back into production (or fail over to it if the damage is wider). This needs continuous WAL archiving, usually via pgBackRest, Barman or WAL-G, or a managed service's PITR window.","pts":["Replicas are not backups: the DELETE replicated instantly.","pg_dump alone only restores to the dump time.","Test restores regularly and measure the recovery time."],"fu":["What does PostgreSQL 17 add for backups?","Incremental base backups with <code>pg_basebackup --incremental</code> (needs summarize_wal) and <code>pg_combinebackup</code> to merge them."],"see":"postgres-pitr"},
  {"q":"How does Patroni provide automatic failover, and how does it avoid split brain?","lv":"adv","a":"Patroni runs next to each PostgreSQL node and stores a leader key with a TTL in a consensus store such as etcd, Consul or the Kubernetes API. The primary keeps renewing the key; if it dies, the key expires and the healthiest replica takes it and promotes itself, and the others follow it. A primary that cannot renew the key demotes itself, so two nodes never both believe they are leader. Clients find the primary through HAProxy health checks, a virtual IP or DNS.","pts":["The consensus store needs an odd number of nodes (3 or 5).","Synchronous replication avoids losing committed transactions on failover.","pg_rewind turns the old primary into a replica."],"see":"postgres-high-availability"},
  {"q":"How would you upgrade a 2 TB PostgreSQL 16 database to 18 with as little downtime as possible?","lv":"adv","a":"Two good options. <code>pg_upgrade --link</code> takes minutes regardless of size: run it with <code>--check</code> first, take a backup, stop, upgrade, start, and refresh statistics. For near-zero downtime, build an 18 cluster, replicate into it with logical replication, wait until lag is zero, briefly stop writes, sync sequences and switch the apps. Either way, test the application and extensions on the new version in staging first.","pts":["Minor upgrades only need new binaries and a restart.","Logical replication does not copy DDL or sequences.","PostgreSQL 18 keeps planner statistics across pg_upgrade."],"see":"postgres-upgrades"},
  {"q":"Which PostgreSQL extensions have you used, and how would you add vector search to an existing app?","lv":"int","a":"Common ones are pg_stat_statements, pg_trgm, pgcrypto, PostGIS, pg_cron, postgres_fdw and pgvector. For vector search I would enable pgvector, add a <code>vector(n)</code> column for embeddings, build an HNSW index with the right distance operator class, and query with <code>ORDER BY embedding &lt;=&gt; $1 LIMIT k</code> plus the tenant filter. Keeping vectors next to the relational data avoids syncing a separate vector database.","pts":["Check that your managed service supports the extension.","Filtered approximate search can lose recall; pgvector 0.8+ has iterative scans.","PostGIS points take longitude first."],"see":"postgres-extensions-ecosystem"},
  {"q":"Name some PostgreSQL schema or query anti-patterns you would flag in a code review.","lv":"int","a":"Entity-attribute-value tables, <code>timestamp</code> without time zone for events, money stored as float, missing foreign keys or missing indexes on foreign-key columns, comma-separated lists in a column, NOT IN with a nullable subquery, BETWEEN on timestamps, and transactions held open across HTTP calls. Each one works in a demo and causes wrong data or slow queries at scale.","pts":["Prefer timestamptz, numeric or integer cents, identity or UUIDv7 keys.","Use NOT EXISTS instead of NOT IN.","Use jsonb for flexible extras, not for everything."],"see":"postgres-anti-patterns"}
]);
add('nosql', [
  { q: 'Which BSON type should you use for money and for dates in MongoDB, and why?', lv: 'beg',
    a: 'Use <b>Decimal128</b> for money and the BSON <b>Date</b> type for dates. The default number type is a double, so <code>0.1 + 0.2</code> is not exactly <code>0.3</code> and sums drift by cents. Dates stored as strings sort and compare as text, so range queries and sorting break.',
    pts: ['BSON has more types than JSON: Int32, Int64, Double, Decimal128, Date, Binary, ObjectId.', 'Keep one type per field; mixed types make equality queries miss documents.', 'Extended JSON (<code>$numberDecimal</code>, <code>$date</code>) keeps types when exporting.'],
    fu: ['What is inside an ObjectId?', 'A 4-byte timestamp in seconds, a 5-byte random value and a 3-byte counter, so ids are roughly time-ordered.'],
    bad: '"MongoDB is just JSON, so a number is a number." That ignores doubles vs decimals and leads to rounding bugs in invoices.',
    see: 'nosql-bson-types' },
  { q: 'How do you update one specific element inside an array in a MongoDB document?', lv: 'int',
    a: 'Use the filtered positional operator <code>$[name]</code> with <code>arrayFilters</code>. It updates only the elements that match the filter, in one atomic update. <code>$</code> updates only the first element that matched the query, and <code>$[]</code> updates every element.',
    pts: ['One atomic update, no read-modify-write race.', '<code>$push</code> with <code>$each</code> and <code>$slice</code> keeps arrays bounded.', 'Use <code>findOneAndUpdate</code> with <code>returnDocument: "after"</code> when you need the result.'],
    code: { l: 'js', noRun: true, c: 'db.orders.updateOne(\n  { _id: orderId },\n  { $inc: { "items.$[it].qty": 1 } },\n  { arrayFilters: [{ "it.sku": "B" }] }\n)' },
    bad: 'Reading the document, changing the array in the app and writing it back. A concurrent update in between is lost.',
    see: 'nosql-crud-deep' },
  { q: 'What is the difference between <code>insertMany</code> with ordered true and ordered false, and when do you use <code>bulkWrite</code>?', lv: 'int',
    a: 'Ordered (the default) stops at the first error, so later documents are not inserted. Unordered tries every document and reports all errors at the end, and the server can run them in parallel. <code>bulkWrite</code> sends a mix of inserts, updates, replaces and deletes in one round trip, which is how you do imports and syncs efficiently.',
    pts: ['Use unordered for independent documents (imports where duplicates may exist).', 'Use ordered when later operations depend on earlier ones.', 'A bulk write is not a transaction: some operations can succeed while others fail.'],
    fu: ['How do you count documents fast?', '<code>countDocuments(filter)</code> is exact but runs a query; <code>estimatedDocumentCount()</code> reads metadata, is instant, takes no filter and can be slightly off.'],
    see: 'nosql-crud-deep' },
  { q: 'MongoDB is "schemaless". How do you stop bad data getting into a collection?', lv: 'int',
    a: 'Add <b>schema validation</b> with <code>$jsonSchema</code> on the collection: required fields, BSON types, enums, ranges and array limits. The server then rejects invalid inserts and updates, even from scripts that skip your app. I validate in the app too, for good error messages.',
    pts: ['<code>validationAction: "warn"</code> to trial a rule, then <code>"error"</code>.', '<code>validationLevel: "moderate"</code> avoids breaking updates to old invalid documents.', 'Change rules with <code>collMod</code>.'],
    bad: '"We validate in the API, that is enough." Migrations, admin scripts and other services write directly to the database.',
    see: 'nosql-schema-validation' },
  { q: 'What is a covered query in MongoDB, and how do you check whether a query uses an index well?', lv: 'int',
    a: 'A covered query filters and returns only fields that are in one index (and excludes <code>_id</code> unless it is indexed), so MongoDB answers from the index without reading documents. I check with <code>explain("executionStats")</code>: I want an IXSCAN, no in-memory SORT stage, and <code>totalKeysExamined</code> and <code>totalDocsExamined</code> close to <code>nReturned</code>; 0 documents examined means covered.',
    pts: ['COLLSCAN means no usable index.', 'Order compound index fields by Equality, Sort, Range (ESR).', 'Hide an index before dropping it to test the impact.'],
    code: { l: 'js', noRun: true, c: 'db.orders.find(\n  { tenantId: "org-a", status: "open" },\n  { _id: 0, tenantId: 1, status: 1, createdAt: 1 }\n).sort({ createdAt: -1 }).explain("executionStats")' },
    see: 'nosql-index-types' },
  { q: 'How do you automatically delete expired sessions or tokens in MongoDB?', lv: 'beg',
    a: 'Create a <b>TTL index</b> on a Date field with <code>expireAfterSeconds</code>. A background task removes expired documents about once a minute, so deletion is not exact to the second; the app should still check the expiry time when it reads a token.',
    pts: ['The field must be a Date (or an array of Dates).', '<code>expireAfterSeconds: 0</code> with a per-document <code>expiresAt</code> gives custom expiry times.', 'Large expiry bursts add write load.'],
    code: { l: 'js', noRun: true, c: 'db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })' },
    see: 'nosql-index-types' },
  { q: 'How do you compute running totals or rankings in a MongoDB aggregation, and what memory limits should you know?', lv: 'adv',
    a: 'Use <code>$setWindowFields</code>, MongoDB\'s version of SQL window functions: partition, sort, and output fields like a running <code>$sum</code> or <code>$rank</code> without collapsing documents. Each stage may use about 100 MB of RAM before spilling to disk; since 6.0 spilling is allowed by default but slow, and every output document still has the 16 MB limit.',
    pts: ['<code>$match</code> and <code>$sort</code> early so indexes help.', '<code>$merge</code> stores results as a materialized view for dashboards.', 'Index the foreign field of a <code>$lookup</code>.'],
    code: { l: 'js', noRun: true, c: 'db.sales.aggregate([\n  { $setWindowFields: {\n      partitionBy: "$region", sortBy: { day: 1 },\n      output: { running: { $sum: "$amount",\n        window: { documents: ["unbounded", "current"] } } } } }\n])' },
    bad: 'Pulling all documents into Node and summing there. It moves lots of data over the network and does not scale.',
    see: 'nosql-aggregation-deep' },
  { q: 'What do write concern, read concern and read preference control in MongoDB?', lv: 'int',
    a: 'Write concern says when a write counts as done: <code>w: 1</code> means the primary has it, <code>w: "majority"</code> means most members have it, so it survives failover. Read concern says what data a read may return: <code>local</code>, <code>majority</code>, <code>linearizable</code> or <code>snapshot</code>. Read preference picks which node serves the read: primary, secondary, nearest and so on.',
    pts: ['<code>w: "majority"</code> is the default since 5.0 in most setups.', 'Secondary reads can be stale; causally consistent sessions give read-your-writes.', 'Retryable writes retry once after a failover without applying twice.'],
    fu: ['Can an acknowledged write be lost?', 'Yes with <code>w: 1</code>: if the primary fails before replicas copy the write, it is rolled back after failover.'],
    see: 'nosql-transactions-concerns' },
  { q: 'What is a MongoDB change stream, and how do you make a consumer survive restarts?', lv: 'int',
    a: 'A change stream is a subscription to inserts, updates, replaces and deletes on a collection, database or cluster, built on the oplog. Each event carries a resume token; I save it after processing and restart with <code>resumeAfter</code>, so nothing is missed. Handlers must be idempotent because an event can be processed again after a crash.',
    pts: ['Requires a replica set or sharded cluster.', 'You can resume only while the token is in the oplog window.', '<code>fullDocument: "updateLookup"</code> returns the current document, not the one at event time.'],
    bad: 'Polling the collection every second for <code>updatedAt &gt; lastCheck</code>. It misses deletes and same-millisecond writes and loads the database.',
    see: 'nosql-change-streams' },
  { q: 'Your MongoDB sharded cluster has one shard at 100% CPU while the others are idle. What could cause it?', lv: 'adv',
    a: 'Most likely a bad shard key. A monotonically increasing key like a timestamp or ObjectId sends every new insert to the shard owning the top range. A low-cardinality key or one hot tenant can also concentrate traffic. I would check <code>sh.status()</code> and <code>getShardDistribution()</code>, then move to a hashed or compound key with <code>reshardCollection</code>, or refine the key.',
    pts: ['Good keys: high cardinality, even writes, present in most queries.', 'Queries without the shard key scatter to all shards.', 'Zones pin key ranges to shards, e.g. for EU data residency.'],
    see: 'nosql-sharding-deep' },
  { q: 'How do you secure a production MongoDB deployment?', lv: 'int',
    a: 'Keep it on a private network, enable authentication, and give the app a least-privilege user (for example <code>readWrite</code> on one database, never <code>root</code>). Require TLS, encrypt at rest, and for very sensitive fields use client-side field-level encryption or Queryable Encryption so the server never sees plaintext. Turn on auditing where available.',
    pts: ['SCRAM-SHA-256 by default; x.509, LDAP, Kerberos, OIDC in Enterprise/Atlas.', 'Custom roles grant specific actions on specific collections.', 'Validate input types to stop NoSQL injection like <code>{ "$ne": null }</code>.'],
    bad: '"It is behind the VPN, so no password is needed." One compromised host then reads everything.',
    see: 'nosql-mongo-security' },
  { q: 'How do you back up a large production MongoDB, and why is mongodump not enough?', lv: 'adv',
    a: 'For large or sharded clusters I use storage snapshots, Ops Manager or Cloud Manager, or Atlas cloud backups with point-in-time restore. <code>mongodump</code> is logical: slow for big data, it rebuilds all indexes on restore, and it cannot give a consistent point across a sharded cluster. And I regularly test restores.',
    pts: ['<code>mongodump --oplog</code> gives a consistent point on a single replica set.', '<code>mongoexport</code> is for data exchange, not backups.', 'Watch the oplog window so secondaries and change streams do not fall off it.'],
    see: 'nosql-mongo-ops' },
  { q: 'How would you add typo-tolerant or semantic search to a MongoDB app?', lv: 'int',
    a: 'Use Atlas Search (Lucene-based) with a <code>$search</code> stage for full-text features like fuzzy matching, autocomplete and facets, and Atlas Vector Search with <code>$vectorSearch</code> for embeddings. The search process syncs from the collection automatically, so there is no separate sync job, and tenant filters go inside the same query.',
    pts: ['<code>$search</code> must be the first pipeline stage.', 'Search indexes are eventually consistent.', 'The built-in text index lacks fuzzy matching and good ranking.'],
    fu: ['Is it available outside Atlas?', 'It started Atlas-only; MongoDB began offering it for self-managed servers in 2025, first as a preview, so check your version.'],
    see: 'nosql-atlas-search' },
]);
add('redis', [
 {
  "q": "How would you build a real-time game leaderboard with Redis that shows the top 10 and each player's own rank?",
  "lv": "beg",
  "a": "Use one sorted set per board, with the player id as member and the points as score. <code>ZINCRBY</code> adds points atomically, <code>ZRANGE lb 0 9 REV WITHSCORES</code> gives the top 10, and <code>ZREVRANK</code> gives a player's position. All of these are O(log N), so it stays fast with millions of players.",
  "pts": [
   "Sorted set: member = player, score = points.",
   "<code>ZINCRBY</code> is atomic, no read-modify-write race.",
   "One key per period (week, season) with a TTL for old boards.",
   "Ties sort by member name; encode time in the score if \"first to reach\" must win."
  ],
  "code": {
   "l": "bash",
   "c": "ZINCRBY lb:week49 10 asha\nZINCRBY lb:week49 25 ravi\nZRANGE lb:week49 0 9 REV WITHSCORES\nZREVRANK lb:week49 asha   # 0-based rank"
  },
  "fu": [
   "How do you show \"players near me\"?",
   "Get my rank with <code>ZREVRANK</code>, then <code>ZRANGE lb (rank-5) (rank+5) REV</code>."
  ],
  "bad": "Storing scores in a hash and sorting them in the application on every request: O(N log N) work per page view.",
  "see": "redis-counters-leaderboards"
 },
 {
  "q": "You need daily active users and \"users active on both Monday and Tuesday\" for 20 million users. Which Redis structure do you use, and what is the catch?",
  "lv": "int",
  "a": "A bitmap per day, with the numeric user id as the bit offset: <code>SETBIT active:2026-12-01 &lt;id&gt; 1</code>, <code>BITCOUNT</code> for the daily total and <code>BITOP AND</code> to intersect days. 20 million users need about 2.5 MB per day. The catch is that ids must be dense integers; sparse or huge ids waste memory. If you only need an approximate distinct count of arbitrary strings, HyperLogLog uses 12 KB per key with about 0.81% error, but you cannot intersect it exactly.",
  "pts": [
   "Bitmap = one bit per numeric id.",
   "<code>BITOP AND/OR</code> combines days; <code>BITCOUNT</code> counts.",
   "HyperLogLog: approximate distinct counts, 12 KB, <code>PFMERGE</code> for unions.",
   "A set is exact but uses far more memory."
  ],
  "fu": [
   "Can you get the intersection of two HyperLogLogs?",
   "Not directly. You can estimate it with inclusion-exclusion (|A| + |B| - |A∪B|), but the error grows; use bitmaps or sets when you need it exact."
  ],
  "see": "redis-bitmaps-hll"
 },
 {
  "q": "How do you find the nearest delivery riders to a customer with Redis?",
  "lv": "int",
  "a": "Store rider positions with <code>GEOADD riders:city lon lat riderId</code>, updating every few seconds, and query with <code>GEOSEARCH riders:city FROMLONLAT lon lat BYRADIUS 3 km ASC COUNT 5 WITHDIST</code>. A geo key is a sorted set scored by geohash, so remove offline riders with <code>ZREM</code>. It measures straight-line distance only; road distance needs a routing service.",
  "pts": [
   "Longitude comes first in <code>GEOADD</code>.",
   "<code>GEOSEARCH</code> replaces the deprecated <code>GEORADIUS</code>.",
   "Shard keys by city/region so one key does not get too hot.",
   "Keep history in the real database."
  ],
  "see": "redis-geo"
 },
 {
  "q": "Redis 8 includes JSON and a query engine. When would you use them instead of Postgres or Elasticsearch?",
  "lv": "adv",
  "a": "When the data already lives in Redis, fits in memory and needs very fast lookups by secondary fields: product or session lookups, autocomplete, semantic caches and small vector stores. <code>FT.CREATE</code> indexes hashes or JSON documents by key prefix and stays in sync automatically. I would not use it as the source of truth (Postgres) or for terabytes of logs and heavy analytics (Elasticsearch/OpenSearch), and I would first check that my managed Redis or Valkey service actually supports these commands.",
  "pts": [
   "Built into Redis Open Source 8; earlier they were modules (Redis Stack).",
   "Index types: TEXT, TAG, NUMERIC, GEO, VECTOR.",
   "Everything must fit in RAM.",
   "Valkey and some cloud services differ; test support."
  ],
  "fu": [
   "How do you keep a tenant from seeing another tenant's documents in a shared index?",
   "Index the tenant as a TAG field and always add <code>@tenant:{id}</code> to the query on the server, never from user input."
  ],
  "see": "redis-json-query-engine"
 },
 {
  "q": "What is a Bloom filter, and where would you use one in a web application?",
  "lv": "int",
  "a": "A Bloom filter is a compact bit structure that answers \"have I seen this item?\" with \"definitely not\" or \"probably yes\". False positives happen at a rate you choose when sizing it; false negatives never happen. I use it to skip expensive lookups: \"is this username taken?\", \"has this user already seen this article?\", \"is this URL already crawled?\", always with the real store as the final check for a \"maybe\".",
  "pts": [
   "No false negatives, tunable false positives.",
   "Plain Bloom filters cannot delete; Cuckoo filters can.",
   "Size for expected capacity or the error rate climbs.",
   "Redis 8 has it built in (<code>BF.*</code>); also Count-Min, Top-K, t-digest."
  ],
  "code": {
   "l": "bash",
   "c": "BF.RESERVE seen-coupons 0.01 1000000\nBF.ADD seen-coupons C-1001\nBF.EXISTS seen-coupons C-1001   # 1\nBF.EXISTS seen-coupons C-9999   # 0 = definitely not seen"
  },
  "bad": "Using a Bloom filter as the only uniqueness check, so 1% of valid users are wrongly told their name is taken.",
  "see": "redis-timeseries-probabilistic"
 },
 {
  "q": "What is the difference between EVAL, EVALSHA and Redis Functions?",
  "lv": "int",
  "a": "<code>EVAL</code> sends the full Lua script every time. <code>EVALSHA</code> sends only the SHA1 of a script cached with <code>SCRIPT LOAD</code>; the cache is not persisted, so after a restart or failover you get <code>NOSCRIPT</code> and must fall back to <code>EVAL</code>. Redis Functions (7.0+) are named libraries loaded with <code>FUNCTION LOAD</code> and called with <code>FCALL</code>; they are persisted and replicated like data, so they behave like deployed server code. All three run atomically.",
  "pts": [
   "All are atomic and block the server while running: keep them short.",
   "Declare every key in KEYS so Cluster can route; keys must share a slot.",
   "Clients usually handle <code>NOSCRIPT</code> automatically.",
   "Functions should be deployed from version control like migrations."
  ],
  "fu": [
   "What happens if a script runs too long?",
   "After <code>busy-reply-threshold</code> (5 s) other clients get <code>BUSY</code>. <code>SCRIPT KILL</code> stops it only if it has not written; otherwise you need <code>SHUTDOWN NOSAVE</code>."
  ],
  "see": "redis-scripts-functions"
 },
 {
  "q": "Your Redis instance shows latency spikes every few minutes and memory briefly almost doubles. What is happening?",
  "lv": "adv",
  "a": "Most likely RDB snapshots. <code>BGSAVE</code> forks the process; the fork itself can pause a large instance, and while the child writes the snapshot, every page the parent modifies is copied (copy-on-write), so a write-heavy instance can need up to twice its memory. I would check <code>INFO persistence</code> (<code>current_cow_size</code>, last bgsave time) and <code>latest_fork_usec</code> in <code>INFO stats</code>.",
  "pts": [
   "Default save rules trigger snapshots after enough changes.",
   "Leave memory headroom; never set maxmemory close to RAM.",
   "Pure cache: disable persistence; otherwise snapshot from a replica.",
   "Transparent huge pages make copy-on-write worse; disable THP."
  ],
  "fu": [
   "How much data can you lose with AOF everysec?",
   "About one second of writes on a crash, plus anything not yet replicated if you fail over."
  ],
  "see": "redis-persistence-deep"
 },
 {
  "q": "Why can expired keys still take up memory in Redis, and how does Redis remove them?",
  "lv": "int",
  "a": "Redis deletes expired keys in two ways: lazily, when a client accesses the key, and actively, with a background cycle that samples keys with a TTL many times per second and deletes the expired ones. A key that expired but is never read waits for the active cycle to sample it, so memory is freed gradually, not at the exact second. This is separate from eviction, which removes keys when <code>maxmemory</code> is reached according to <code>maxmemory-policy</code>.",
  "pts": [
   "Lazy + active (sampled) expiry.",
   "Expiry is not eviction.",
   "Many keys expiring at once cause deletion bursts: add TTL jitter.",
   "Replicas wait for the primary's DEL."
  ],
  "fu": [
   "Is Redis LRU exact?",
   "No. It samples <code>maxmemory-samples</code> keys (default 5) and evicts the best candidate; LFU uses a decaying counter per key."
  ],
  "see": "redis-eviction-expiry"
 },
 {
  "q": "In Redis Cluster, what do MOVED and ASK replies mean?",
  "lv": "adv",
  "a": "<code>MOVED</code> means the slot for that key is owned by another node; the client updates its slot map and retries there, permanently. <code>ASK</code> appears while a slot is being migrated: this particular key has already moved, so the client sends <code>ASKING</code> plus the command to the target node once, but keeps its old map until migration finishes. Smart clients handle both automatically.",
  "pts": [
   "16,384 hash slots; CRC16 of the key or its {hash tag}.",
   "MOVED = permanent, ASK = one-off during resharding.",
   "Multi-key commands need all keys in one slot.",
   "At least 3 primaries for a majority."
  ],
  "fu": [
   "Does WAIT make Redis strongly consistent?",
   "No. It reduces the window of lost writes by waiting for replicas, but a failover can still promote a replica that missed writes."
  ],
  "see": "redis-replication-cluster-deep"
 },
 {
  "q": "Why is running MONITOR on a production Redis a bad idea, and what do you use instead to investigate?",
  "lv": "int",
  "a": "<code>MONITOR</code> streams every command to your client, which can cut throughput heavily and prints sensitive data in your terminal. Instead I use <code>SLOWLOG GET</code> for slow commands, <code>LATENCY DOCTOR</code> (with <code>latency-monitor-threshold</code> set), <code>INFO</code> sections for memory, clients and replication, <code>redis-cli --stat</code>, <code>--bigkeys</code>/<code>--memkeys</code> (SCAN-based, safe) and client-side latency metrics.",
  "pts": [
   "<code>MONITOR</code> only briefly, on non-production.",
   "SLOWLOG and LATENCY are cheap.",
   "<code>CONFIG SET</code> needs <code>CONFIG REWRITE</code> to survive restarts.",
   "Upgrade replicas first, then fail over."
  ],
  "see": "redis-operations"
 },
 {
  "q": "What is Valkey, and how did Redis licensing change?",
  "lv": "beg",
  "a": "Redis was BSD-licensed up to 7.2. With 7.4 in 2024 it moved to a source-available dual licence (RSALv2/SSPLv1), so the Linux Foundation and cloud providers forked 7.2.4 as Valkey, which stays BSD and protocol-compatible. Redis 8 (2025) added AGPLv3 as an open-source option. In practice clients work with both, but newer features such as Redis 8's built-in query engine or Valkey-specific changes differ, so you check what your provider runs.",
  "pts": [
   "Same protocol and clients.",
   "Feature sets are diverging.",
   "Licence matters mainly if you offer Redis as a service.",
   "Commercial editions add Active-Active (CRDT) geo-replication."
  ],
  "see": "redis-editions"
 }
]);
add('search', [
 {
  "q": "What is the difference between a <code>text</code> and a <code>keyword</code> field in Elasticsearch?",
  "lv": "beg",
  "a": "A <code>text</code> field is analysed: lowercased and split into tokens for full-text search, so it cannot be used for exact filters, sorting or aggregations. A <code>keyword</code> field stores the exact whole value with doc_values, so it is used for filters, sorting and aggregations: ids, statuses, tags, emails. Often you map both with a multi-field: <code>title</code> as text and <code>title.raw</code> as keyword.",
  "pts": [
   "text = search, keyword = exact match, sort, aggregate.",
   "Multi-fields index one value both ways.",
   "A <code>term</code> query on a text field usually finds nothing.",
   "Use explicit or strict mappings in production."
  ],
  "fu": [
   "What is a mapping explosion?",
   "Dynamic mapping creating thousands of fields from unpredictable keys; it bloats cluster state. Use <code>dynamic: strict</code> or the <code>flattened</code> type."
  ],
  "bad": "Saying keyword is \"just faster text\". They answer different kinds of queries.",
  "see": "search-es-mappings"
 },
 {
  "q": "When do you need the <code>nested</code> type instead of a normal object in Elasticsearch?",
  "lv": "int",
  "a": "When you have an array of objects and must match fields of the same object together. Normal objects are flattened, so <code>items.sku = A</code> and <code>items.qty = 9</code> can match across two different items. The <code>nested</code> type indexes each object as a hidden document, and a <code>nested</code> query keeps the pairs together. It costs more storage and query time, so use it only where the pairing matters.",
  "pts": [
   "Object arrays lose the link between fields.",
   "Nested = hidden sub-documents.",
   "Needs <code>nested</code> queries and aggregations.",
   "Limits on nested fields and objects per document."
  ],
  "see": "search-es-mappings"
 },
 {
  "q": "How do you build autocomplete in Elasticsearch, and why do you need a different search analyzer?",
  "lv": "int",
  "a": "Index the field with an edge n-gram analyzer, so \"laptop\" is stored as \"la\", \"lap\", \"lapt\"..., and search it with a plain analyzer (the <code>search_analyzer</code>). If the query were also split into n-grams, \"ship\" would produce \"sh\" and match \"shirt\". Alternatively use the <code>search_as_you_type</code> field type. I check the tokens with the <code>_analyze</code> API.",
  "pts": [
   "Analyzer = char filters, tokenizer, token filters.",
   "Index-time vs search-time analysis.",
   "Synonyms usually at search time with <code>synonym_graph</code>.",
   "Changing an index analyzer requires reindexing."
  ],
  "see": "search-es-analyzers"
 },
 {
  "q": "What is the difference between query context and filter context in Elasticsearch?",
  "lv": "int",
  "a": "Query context asks \"how well does this document match?\" and calculates a relevance score; <code>must</code> and <code>should</code> clauses run there. Filter context asks only \"does it match, yes or no?\", skips scoring and can be cached; <code>filter</code> and <code>must_not</code> run there. Exact conditions such as tenant, status, date ranges and permissions belong in <code>filter</code>; the user's search words go in <code>must</code>.",
  "pts": [
   "Filters are faster and cacheable.",
   "Filters do not change the ranking.",
   "<code>should</code> is optional unless <code>minimum_should_match</code> or no must/filter.",
   "Leading wildcards are slow."
  ],
  "code": {
   "l": "json",
   "c": "{ \"query\": { \"bool\": {\n  \"must\":   [{ \"match\": { \"title\": \"blue shirt\" } }],\n  \"filter\": [{ \"term\": { \"tenantId\": \"acme\" } }, { \"range\": { \"price\": { \"lte\": 2000 } } }]\n} } }"
  },
  "bad": "Putting the tenant check in <code>should</code>: it becomes optional and documents from other tenants can match.",
  "see": "search-es-query-dsl"
 },
 {
  "q": "Explain BM25. Why can the same document get a different score on two shards?",
  "lv": "adv",
  "a": "BM25 scores a term match from three things: term frequency in the field (with diminishing returns, parameter k1), inverse document frequency (rare terms count more), and field-length normalisation (matches in short fields count more, parameter b). IDF is computed per shard by default, so with little data the shards have different statistics and the same document scores differently. With real data volumes it evens out; for small indexes use one shard or <code>dfs_query_then_fetch</code>.",
  "pts": [
   "TF, IDF, field length; defaults k1 = 1.2, b = 0.75.",
   "Boosts multiply clause scores.",
   "<code>_explain</code> / <code>\"explain\": true</code> show the maths.",
   "Scores are only comparable within one query."
  ],
  "fu": [
   "How would you add popularity to ranking?",
   "With <code>function_score</code> (for example a log of sales count) or <code>rank_feature</code> fields, measured against a judged set of queries."
  ],
  "see": "search-bm25"
 },
 {
  "q": "Your dashboard uses a <code>terms</code> aggregation and a <code>cardinality</code> aggregation. Are their numbers exact?",
  "lv": "adv",
  "a": "Not always. <code>terms</code> takes the top N from each shard and merges them, so counts for the long tail can be slightly off; the response reports <code>doc_count_error_upper_bound</code> and you can raise <code>shard_size</code>. <code>cardinality</code> uses HyperLogLog++: exact below <code>precision_threshold</code> (default 3000) and approximate above. Percentiles are approximate too. For exact exports use a <code>composite</code> aggregation with paging, and reconcile money with the database.",
  "pts": [
   "Metric vs bucket vs pipeline aggregations.",
   "Aggregations run on doc_values; never on text fields.",
   "<code>size: 0</code> when you only need aggregations.",
   "<code>composite</code> pages through all buckets."
  ],
  "see": "search-es-aggregations"
 },
 {
  "q": "Why is a document not found by search right after you indexed it, although GET by id returns it?",
  "lv": "int",
  "a": "Elasticsearch is near real time. New documents go into a memory buffer and the translog; they become searchable only after a refresh writes them into a new segment, by default every second. <code>GET</code> by id reads in real time. If a user must see their own write, use <code>refresh=wait_for</code> on that request; do not force <code>refresh=true</code> on every write, because tiny segments hurt indexing and search.",
  "pts": [
   "Refresh interval 1 s by default; <code>-1</code> during bulk loads.",
   "Segments are immutable and merged in the background.",
   "Use the bulk API with a few MB per request and check per-item errors.",
   "Optimistic concurrency with <code>if_seq_no</code>/<code>if_primary_term</code> or external versions."
  ],
  "see": "search-es-indexing"
 },
 {
  "q": "What do green, yellow and red cluster health mean, and how does Elasticsearch avoid split brain?",
  "lv": "int",
  "a": "Green: all primary and replica shards are assigned. Yellow: all primaries are assigned but some replicas are not, so data is complete but not redundant (normal on a one-node dev cluster). Red: at least one primary is unassigned, so some data cannot be searched or written. Since 7.0 a master is elected only by a majority of the voting configuration of master-eligible nodes, so a partitioned minority cannot elect its own master; that is why you run three master-eligible nodes.",
  "pts": [
   "<code>_cluster/allocation/explain</code> tells why a shard is unassigned.",
   "Primary count fixed at creation; replicas can change.",
   "Aim for shards of roughly 10–50 GB; avoid thousands of tiny shards.",
   "Disk watermarks stop allocation and then block writes."
  ],
  "see": "search-es-cluster"
 },
 {
  "q": "How do you keep 30 days of application logs in Elasticsearch without manual cleanup?",
  "lv": "int",
  "a": "Write to a data stream backed by an index template, and attach an ILM policy: roll over in the hot phase when a shard reaches about 50 GB or a day old, optionally force-merge in warm, and delete after 30 days. Deleting whole backing indices is cheap, unlike <code>_delete_by_query</code>. Back it up with snapshots scheduled by SLM, and test restores.",
  "pts": [
   "Index templates apply mappings automatically.",
   "Data streams need <code>@timestamp</code> and are append-only.",
   "Phases: hot, warm, cold, frozen, delete.",
   "OpenSearch calls it ISM."
  ],
  "see": "search-es-lifecycle"
 },
 {
  "q": "What is the difference between KQL, the Query DSL and ES|QL?",
  "lv": "beg",
  "a": "The Query DSL is the JSON query API that applications send to Elasticsearch. KQL is the short syntax for the Kibana search bar (<code>service.name : \"checkout\" and http.status &gt;= 500</code>) and is translated into the DSL. ES|QL is a newer piped query language (<code>FROM ... | WHERE ... | STATS ... BY ...</code>) for exploring and aggregating data, generally available since 8.14.",
  "pts": [
   "Apps use the DSL (or ES|QL via API).",
   "KQL is for people in Kibana.",
   "EQL is for event sequences in security.",
   "OpenSearch has its own languages; check compatibility."
  ],
  "see": "search-elastic-stack"
 },
 {
  "q": "How do you implement hybrid (keyword + vector) search in Elasticsearch, and why not just add the two scores?",
  "lv": "adv",
  "a": "Store embeddings in a <code>dense_vector</code> field (or use <code>semantic_text</code>), run a BM25 query and a kNN query, and combine them with reciprocal rank fusion, for example an <code>rrf</code> retriever. BM25 scores are unbounded and vector similarities live on a different scale, so adding raw scores lets one side dominate; RRF uses ranks, which are comparable. Tenant and permission filters go inside the kNN <code>filter</code>, so they apply during the search.",
  "pts": [
   "HNSW approximate search; <code>num_candidates</code> trades accuracy for speed.",
   "Pre-filtering, not post-filtering.",
   "Never mix embeddings from different models.",
   "Check version and licence for RRF and semantic_text."
  ],
  "see": "search-es-vector"
 }
]);
})(window.SCHOOL_INTERVIEW = window.SCHOOL_INTERVIEW || {});
