window.SCHOOL_SCENARIOS = {

/* ============ START HERE ============ */
workflow: [
  { t: 'Pre-push hook rejects your push',
    s: 'You push a fix and git refuses: "commit message must contain a ticket key".',
    h: ['Read the hook output; it names the rule.', 'Amend the last commit message: <code>git commit --amend -m "[APP-1234] fix(web): …"</code>.', 'Push again.'],
    p: 'Start every commit message with the ticket key.' },
  { t: 'QA reopens your ticket',
    s: 'Your fix works on your laptop, but QA says the bug still happens on dev.',
    h: ['Check that your change is actually deployed: compare the image tag on dev with your merge commit.', 'Reproduce on dev with QA\'s exact steps and user role.', 'Often the difference is data or permissions: QA uses a non-admin user.', 'Fix the real cause on a new branch with the same ticket key and add a test for that case.'],
    p: 'Test with the same role and data as the ticket\'s steps, not only as an admin.' }
],

/* ============ FRONTEND ============ */
html: [
  { t: 'A blind user can\'t submit the form',
    s: 'Accessibility review finds a "Save" control that screen-reader users can\'t reach with the keyboard.',
    n: 'Pressing Tab skips it; the screen reader says nothing.',
    h: ['Inspect the element: it is a <code>&lt;div (click)="save()"&gt;</code>.', 'Replace it with <code>&lt;button type="button"&gt;</code>.', 'Make sure every input has a <code>&lt;label for&gt;</code>.', 'Test again with keyboard only: Tab, Enter, Space.'],
    p: 'Use semantic elements; run an accessibility check before PR.' },
  { t: 'A form submits twice',
    s: 'Users create duplicate lists by pressing Enter and clicking Save quickly.',
    h: ['Disable the submit button while the request is in flight.', 'On the server, add a unique constraint so a duplicate gets 409 instead of a second row.'],
    p: 'Never rely only on the UI to prevent duplicates.' }
],
css: [
  { t: 'Layout breaks on a laptop screen',
    s: 'A table looks fine on a big monitor but pushes the whole page sideways on a 13-inch laptop.',
    n: 'A horizontal scrollbar appears on the page body.',
    h: ['In DevTools, toggle device mode and shrink the width until it breaks.', 'Find the element wider than the screen (a fixed <code>width: 1200px</code>).', 'Use flexible widths and wrap the table in a container with <code>overflow-x: auto</code>.'],
    p: 'Check every screen at narrow widths before PR.' },
  { t: 'Dark mode shows black text on black',
    s: 'A new component looks fine in light mode but is unreadable in dark mode.',
    h: ['Find the hard-coded colour (<code>color: #000</code>).', 'Replace it with the matching design token.', 'Check both themes.'],
    p: 'Use design tokens only; no raw colours in components.' }
],
js: [
  { t: 'The page shows "[object Promise]"',
    s: 'A label prints <code>[object Promise]</code> instead of a user name.',
    h: ['The code called an async function without <code>await</code>.', 'Add <code>await</code> (and make the caller async), or use the value inside <code>.then()</code>.', 'Add a try/catch for the failure case.'],
    p: 'Turn on the lint rule against floating promises.' },
  { t: 'Data changes in two places at once',
    s: 'Editing a copy of a list also changes the original shown elsewhere.',
    h: ['Both variables point at the same object.', 'Create a real copy: <code>{ ...list, items: [...list.items] }</code> or <code>structuredClone(list)</code>.'],
    p: 'Treat state as immutable: create new objects instead of changing old ones.' }
],
web: [
  { t: 'Saving fails only in production',
    s: 'A save works locally but returns 413 Payload Too Large on dev.',
    n: 'Network tab shows 413 from the ingress, not from the app.',
    h: ['The request body (an uploaded config) is bigger than the proxy\'s limit.', 'Decide: is the payload reasonable? If so, raise the ingress body-size limit for that path.', 'If not, reduce the payload or upload in parts.'],
    p: 'Know the size limits of every layer: browser, ingress, app.' },
  { t: 'CORS error in the console',
    s: 'A developer points the local frontend straight at a remote API and gets "blocked by CORS policy".',
    h: ['The browser blocks reading responses from another origin unless the server allows it.', 'Use the dev proxy so the browser only talks to localhost:4200.', 'Never "fix" it by allowing every origin with credentials on the server.'],
    p: 'Always go through the dev proxy locally.' }
],
ts: [
  { t: 'Cannot read properties of undefined in production',
    s: 'A screen crashes when a project has no description.',
    h: ['The type said <code>description: string</code>, but the API sometimes returns null.', 'Fix the type: <code>description: string | null</code>.', 'Now the compiler shows every place that must handle null; handle each.'],
    p: 'Keep strict mode on and model optional data honestly.' },
  { t: 'A cast hid a real bug',
    s: '<code>const user = data as User</code> compiled, but <code>data</code> was an error object.',
    h: ['Remove the cast.', 'Check the shape at runtime (a type guard or validation) before using it.'],
    p: 'Avoid <code>as</code> and <code>any</code>; validate data that comes from outside.' }
],
angular: [
  { t: 'The same request fires twice',
    s: 'DevTools shows two identical GET calls every time a page opens.',
    h: ['Two subscribers each subscribed to the same HTTP Observable (one in the template via async pipe, one in code).', 'Keep one: convert to a signal with <code>toSignal</code> and read it in both places.'],
    p: 'One source of truth per piece of data.' },
  { t: 'Save fails silently',
    s: 'Users click Save, the spinner stops, nothing changes, and no message appears.',
    n: 'Network shows a 500; the console shows an unhandled error.',
    h: ['The subscribe had only a <code>next</code> handler.', 'Add an <code>error</code> handler that shows the existing error toast with a clear message.', 'Re-enable the form so the user can retry.', 'Raise the 500 with the backend owner.'],
    p: 'Every save path has a success and an error branch.' },
  { t: 'Unsaved changes lost',
    s: 'A user edits a long form, clicks another tab and loses everything.',
    h: ['Add a can-deactivate check that asks before leaving with unsaved changes.', 'Track "dirty" state from the form.'],
    p: 'Treat long forms as valuable: warn before discarding.' }
],
rxjs: [
  { t: 'Search results flicker and show old data',
    s: 'Typing fast in a search box sometimes shows results for an earlier query.',
    h: ['Each keystroke started a request; a slow old one finished last.', 'Use <code>debounceTime(300)</code> and <code>switchMap</code>, which cancels the previous request.'],
    p: 'Use switchMap for "latest wins" searches.' },
  { t: 'Memory keeps growing',
    s: 'After opening and closing a page many times, the browser gets slow.',
    h: ['A subscription to a long-lived stream was never closed.', 'Add <code>takeUntilDestroyed()</code> or use <code>toSignal</code>.'],
    p: 'Every manual subscribe needs a clean-up.' }
],
'fe-tooling': [
  { t: 'The app takes 8 seconds to open',
    s: 'After adding a chart library, first load becomes very slow.',
    n: 'The build warns that the initial bundle exceeds its budget.',
    h: ['Open the build stats and find the biggest piece: the chart library in the main bundle.', 'Load it only in the page that needs it (lazy route or <code>@defer</code>).', 'Rebuild and compare sizes.'],
    p: 'Keep bundle budgets in angular.json and treat warnings as bugs.' },
  { t: 'Refreshing a page shows 404',
    s: 'Opening <code>/tasks/lists/7</code> directly returns nginx\'s 404 page.',
    h: ['nginx looked for a file called lists/7.', 'Add <code>try_files $uri $uri/ /index.html</code> so Angular handles the route.'],
    p: 'Every SPA server needs the index.html fallback.' }
],

/* ============ BACKEND ============ */
node: [
  { t: 'The whole API freezes for a few seconds',
    s: 'Every user sees slow responses whenever one report is exported.',
    h: ['Profiling shows a huge synchronous loop building a file on the main thread.', 'Stream the export in chunks, or move it to a background job.', 'Return "export started" and notify when ready.'],
    p: 'Never do heavy synchronous work on a request path.' },
  { t: 'Service crashes with an unhandled rejection',
    s: 'A pod restarts every few hours. The last log line is "UnhandledPromiseRejection".',
    h: ['Find the promise that is not awaited or caught (often fire-and-forget).', 'Await it inside try/catch, or add <code>.catch(log)</code> if fire-and-forget is intended.'],
    p: 'Lint for floating promises; log every caught error with its stack.' }
],
nestjs: [
  { t: 'Users of another org can read a record',
    s: 'A security test shows <code>GET /reports/:id</code> returns data across organisations.',
    n: 'API test expecting 403 gets 200.',
    h: ['The route has no permission decorator, so the tenant guard skips it.', 'Add the right permission decorator with the project source.', 'Also filter the query by tenant in the service.', 'Add an API test that a user from another org gets 403.'],
    p: 'Every user-facing route has a permission decorator and a cross-tenant test.' },
  { t: 'A duplicate shows a 500 error',
    s: 'Creating a list with an existing name returns "Internal server error".',
    h: ['The database raised a unique violation (23505) that nobody mapped.', 'Catch it and throw <code>ConflictException({ code: \'LIST_EXISTS\', message: … })</code>.', 'Show the message in the UI.'],
    p: 'Map known database errors to proper 4xx responses.' },
  { t: 'New field is never saved',
    s: 'A developer adds <code>description</code> to the UI and entity, but it is always empty in the database.',
    h: ['The DTO doesn\'t declare the field, so <code>whitelist: true</code> strips it.', 'Add it to the DTO with validation decorators.'],
    p: 'When adding a field: migration, entity, DTO, service, UI, test.' }
],
api: [
  { t: 'Mobile app breaks after a backend release',
    s: 'A field was renamed from <code>name</code> to <code>title</code>; the older mobile app shows blanks.',
    h: ['Roll back or add <code>name</code> back immediately.', 'Return both fields for a transition period.', 'Remove the old field only after every client has moved.'],
    p: 'Treat any rename or removal as a breaking change.' },
  { t: 'An export endpoint times out',
    s: 'Listing tasks for a big tenant takes 40 seconds and the gateway returns 504.',
    h: ['The endpoint returns every row with no limit.', 'Add pagination (limit + cursor) and an index for the sort.', 'For full exports, make a background job.'],
    p: 'Every list endpoint is paginated from day one.' }
],
sql: [
  { t: 'An UPDATE changed every row',
    s: 'A support script set every task to "done" instead of one.',
    h: ['Stop and tell the team immediately.', 'Restore affected rows from backup or point-in-time recovery.', 'Re-run the intended change with a WHERE clause, inside a transaction, checking the row count before COMMIT.'],
    p: 'Run manual data fixes inside BEGIN … check count … COMMIT, and have a second person review.' },
  { t: 'A page got slow as data grew',
    s: 'The task list took 50 ms at launch and 6 seconds a year later.',
    h: ['Run <code>EXPLAIN ANALYZE</code>: a Seq Scan on millions of rows.', 'Add an index matching the WHERE and ORDER BY columns.', 'Run it again and confirm an Index Scan.'],
    p: 'Index the columns you filter and sort by; review plans for new queries.' }
],
postgres: [
  { t: 'Deploy fails during a migration',
    s: 'The db-migrate job fails halfway: "column already exists".',
    h: ['A previous partial run added the column.', 'Make the migration idempotent with <code>IF NOT EXISTS</code>.', 'Re-run the job; it now succeeds.'],
    p: 'Every migration must be safe to run twice.' },
  { t: '"Too many connections"',
    s: 'After scaling the api from 3 to 8 pods, requests fail with "sorry, too many clients already".',
    h: ['Count: 8 pods × pool of 20 = 160 connections, above the database limit.', 'Scale back or lower the pool size per pod.', 'Long term: a connection pooler, or a bigger database.'],
    p: 'Check pods × pool size before scaling.' },
  { t: 'Column rename breaks old pods',
    s: 'A release renamed a column; during the rollout half the requests failed.',
    h: ['Old pods still used the old name.', 'Hotfix: add the old column back (or a view).', 'Redo it as expand/contract over two releases.'],
    p: 'Never rename or drop in the same release as the code change.' }
],
typeorm: [
  { t: 'Half-saved data after an error',
    s: 'A list was created but its items were missing after a failure.',
    h: ['The two saves used the normal repository, not the transaction manager.', 'Move both writes into one <code>dataSource.transaction</code> and use its <code>manager</code>.'],
    p: 'Multi-step writes go in one transaction.' },
  { t: 'Page makes 500 queries',
    s: 'Logs show one query per row while loading a list.',
    h: ['Code loops over lists and loads items for each (N+1).', 'Load all items in one query with <code>IN (...)</code> or a join, then group in memory.'],
    p: 'Watch query counts in logs or traces for new screens.' }
],
testing: [
  { t: 'A test fails only in CI',
    s: 'A date test passes locally and fails on the build server.',
    h: ['The build server runs in UTC; your laptop doesn\'t.', 'Fix the time zone in the test, or use fixed dates and a fake clock.'],
    p: 'Never depend on the real clock or local time zone in tests.' },
  { t: 'Tests pass, but production breaks',
    s: 'A service had 100% coverage, but a real query had a typo.',
    h: ['The repository was mocked, so the SQL never ran.', 'Add an integration test with a real Postgres (Testcontainers) for that query.'],
    p: 'Test data-access code against a real database.' }
],
rabbitmq: [
  { t: 'Processes stuck after a bad deploy',
    s: 'A bug made a consumer throw on every message. Hundreds of messages end up in the dead-letter queue.',
    n: 'The DLQ count rises on the RabbitMQ screen; users report processes not moving.',
    h: ['Roll back or fix the consumer and deploy.', 'Dry-run the replay to see what would move: <code>bun run rabbitmq:replay-dead-letters</code>.', 'Replay with <code>-- --apply</code> in small batches (<code>--limit</code>).', 'Watch the processes move again.'],
    p: 'Alert on DLQ size; consumers must be idempotent so replays are safe.' },
  { t: 'Customer gets two emails',
    s: 'A notification consumer crashed after sending an email but before acking; the message was redelivered.',
    h: ['Record the message id in a "processed" table before acting, using an insert that ignores duplicates.', 'Skip messages already processed.'],
    p: 'Assume at-least-once delivery for every consumer.' },
  { t: 'Event about a record that doesn\'t exist',
    s: 'A consumer reads a list id from an event but can\'t find it in the database.',
    h: ['The producer published before its transaction committed, and the transaction then rolled back.', 'Move the publish after the commit (or use an outbox table).'],
    p: 'Publish only after commit.' }
],
redis: [
  { t: 'Users see stale data',
    s: 'After renaming a project, the old name shows for an hour.',
    h: ['The value is cached for an hour and nothing clears it on update.', 'Delete the cache key when the project changes.', 'Shorten the TTL for data that changes often.'],
    p: 'Every cache needs a TTL and an invalidation rule.' },
  { t: 'One tenant sees another\'s cached data',
    s: 'Cache keys used only the record id; two tenants had the same id format.',
    h: ['Flush the affected keys immediately.', 'Include the tenant in every key: <code>tenant:&lt;id&gt;:…</code>.', 'Review all cache key builders.'],
    p: 'Tenant id in every cache key.' }
],
search: [
  { t: 'New record not found in search',
    s: 'A user creates a task and searches for it at once; it isn\'t there.',
    h: ['Search is updated by an event a few seconds after the save.', 'Show the new item from the save response immediately, and explain search can take a moment.', 'If it never appears, check the search projection queue and its dead letters.'],
    p: 'Design the UI for eventual consistency.' }
],
security: [
  { t: 'A token was pasted in a public channel',
    s: 'A developer pasted a log containing an internal token into a shared chat.',
    h: ['Treat it as leaked: rotate the secret now.', 'Delete the message (it may still be cached).', 'Check logs for misuse.', 'Remove the token from logs in code.'],
    p: 'Never log tokens; scan logs and repos for secrets.' },
  { t: 'Tenant id taken from the request body',
    s: 'A new endpoint used <code>body.tenantId</code>. A user changed it and wrote into another organisation.',
    h: ['Hotfix: read the tenant from the session only.', 'Find and fix all data written to the wrong tenant.', 'Add a cross-tenant API test.'],
    p: 'Identity always comes from the verified session or token.' }
],

/* ============ DEVOPS ============ */
linux: [
  { t: 'Disk full on a build agent',
    s: 'CI jobs fail with "No space left on device".',
    h: ['Check usage: <code>df -h</code>, then <code>du -sh * | sort -h</code> to find what\'s big.', 'Usually old Docker images: <code>docker system prune</code> (carefully).', 'Add an automatic clean-up job.'],
    p: 'Monitor disk usage on long-lived machines.' },
  { t: 'Script deleted the wrong folder',
    s: '<code>rm -rf "$DIR/"*</code> ran with <code>DIR</code> empty.',
    h: ['Restore from backup or git.', 'Add <code>set -u</code> so unset variables stop the script.', 'Check the variable before destructive commands.'],
    p: 'Start scripts with <code>set -euo pipefail</code>.' }
],
git: [
  { t: 'Committed a password',
    s: 'A developer committed an <code>.env</code> file and pushed it.',
    h: ['Rotate every secret in that file immediately: history keeps it forever.', 'Remove the file and add it to <code>.gitignore</code>.', 'Ask an admin about cleaning history if required.'],
    p: 'Keep secrets out of the repo; review <code>git status</code> before committing.' },
  { t: 'Rebase made a mess',
    s: 'A rebase with many conflicts went wrong and code disappeared.',
    h: ['Abort if still in progress: <code>git rebase --abort</code>.', 'If finished, find the old commit with <code>git reflog</code> and reset to it.', 'Redo it carefully, or merge instead.'],
    p: 'git reflog is your undo history.' }
],
networking: [
  { t: 'Service works locally, not in the container',
    s: 'Inside Docker, the api can\'t be reached even though it says "listening on 3000".',
    h: ['It listens on 127.0.0.1, which inside a container means "only this container".', 'Listen on <code>0.0.0.0</code>.'],
    p: 'Containers must bind to 0.0.0.0.' },
  { t: 'Site down: certificate expired',
    s: 'Browsers block the site with a security warning on Monday morning.',
    h: ['Confirm with <code>curl -v https://…</code>: certificate expired.', 'Renew and install the certificate.', 'Set up automatic renewal and expiry alerts.'],
    p: 'Automate certificate renewal and alert 30 days before expiry.' }
],
docker: [
  { t: 'Image works on Mac, fails in the cluster',
    s: 'Pods crash with "exec format error".',
    h: ['The image was built for ARM (Apple Silicon) but nodes are x86.', 'Build for the right platform: <code>docker buildx build --platform linux/amd64</code>.'],
    p: 'Build production images in CI on the target platform.' },
  { t: 'Builds take 15 minutes',
    s: 'Every code change reinstalls all packages.',
    h: ['The Dockerfile copies all source before installing.', 'Copy the lockfile first, install, then copy the source.'],
    p: 'Order Dockerfile steps from least to most frequently changed.' },
  { t: 'Password found in an image',
    s: 'A security scan finds a registry token inside an image layer.',
    h: ['Rotate the token.', 'Use a build secret mount instead of COPY.', 'Rebuild, push and delete the old image tags.'],
    p: 'Never COPY secrets into images.' }
],
nginx: [
  { t: '504 on a slow report',
    s: 'Generating a report takes 90 seconds and the browser gets 504.',
    h: ['The proxy times out at 60 seconds.', 'Short term: raise the timeout for that path.', 'Better: make it a background job and poll or push when done.'],
    p: 'Keep request paths fast; long work goes to the background.' }
],
k8s: [
  { t: 'CrashLoopBackOff after a release',
    s: 'New pods keep restarting; old pods still serve.',
    n: 'Deploy pipeline waits; <code>kubectl get pods</code> shows CrashLoopBackOff.',
    h: ['<code>kubectl logs &lt;pod&gt; --previous</code>: "DB_HOST is required".', 'A new required setting was not added to the Helm values.', 'Roll back with <code>helm rollback</code> (or <code>kubectl rollout undo</code>).', 'Add the setting to every values file and redeploy.'],
    p: 'Run the settings check (for example <code>bun run check:settings</code>) in CI.' },
  { t: 'Pods OOMKilled at month end',
    s: 'The runtime pods restart under heavy load with reason OOMKilled.',
    h: ['<code>kubectl describe pod</code> confirms OOMKilled.', 'Check memory graphs: is it steady growth (leak) or a spike (big batch)?', 'Short term: raise the memory limit.', 'Long term: fix the leak or process in smaller batches.'],
    p: 'Alert on memory near the limit; load-test big batches.' },
  { t: 'Traffic sent to a pod that isn\'t ready',
    s: 'Users get errors for 30 seconds during every deploy.',
    h: ['Pods have no readiness probe, so they get traffic while still starting.', 'Add a readiness probe on <code>/health/ready</code> that checks the database.', 'Make the app finish in-flight requests on SIGTERM.'],
    p: 'Every service has readiness, liveness and graceful shutdown.' }
],
helm: [
  { t: 'A flag turned on by itself',
    s: 'Setting <code>enabled: false</code> in values had no effect.',
    h: ['The template used <code>default true</code>, and default treats false as empty.', 'Use <code>hasKey</code> or <code>ternary</code> to respect an explicit false.'],
    p: 'Test templates with false and 0 values.' },
  { t: 'Upgrade half-applied',
    s: 'A helm upgrade failed midway and left a mix of old and new.',
    h: ['<code>helm history</code> shows the failed revision.', '<code>helm rollback</code> to the last good one.', 'Use <code>--atomic</code> next time so failures roll back automatically.'],
    p: 'Use --atomic and a timeout for upgrades.' }
],
cicd: [
  { t: 'Main is red and nobody notices',
    s: 'A merge broke the build; three more merges landed on top.',
    h: ['Stop merging.', 'Find the first red commit and revert or fix it.', 'Re-run the pipeline until green.'],
    p: 'A red main stops the line; alert the team channel on failure.' },
  { t: 'A flaky test blocks every PR',
    s: 'One UI test fails randomly 1 in 5 runs.',
    h: ['Look at failure screenshots and traces: a timing race.', 'Replace sleeps with waiting for a condition.', 'If it can\'t be fixed now, quarantine it with a ticket, never silently delete it.'],
    p: 'Track flaky tests and fix them quickly.' },
  { t: 'Bad release reached dev',
    s: 'After a deploy, a core screen fails for everyone.',
    h: ['Roll back to the previous image tag (helm rollback).', 'Confirm the screen works again.', 'Find the cause, add a test that would have caught it, redeploy.'],
    p: 'Keep rollbacks one command away; never overwrite image tags.' }
],
azure: [
  { t: 'Pods stuck in ImagePullBackOff',
    s: 'A new environment can\'t pull images from the registry.',
    h: ['<code>kubectl describe pod</code>: unauthorized pulling from the registry.', 'The image pull secret is missing in that namespace.', 'Create it (or link the cluster to the registry) and restart the pods.'],
    p: 'Include registry access in environment set-up checklists.' },
  { t: 'Monthly bill doubled',
    s: 'A test environment was left running at full size.',
    h: ['Find the resource group with the highest cost.', 'Scale down or delete unused resources.', 'Tag resources by owner and add budget alerts.'],
    p: 'Budget alerts and owner tags on every resource.' }
],
observability: [
  { t: '"The app is slow" with no error',
    s: 'Users complain; nothing is failing.',
    h: ['Metrics: p95 latency rose on one endpoint after yesterday\'s release.', 'Traces of slow requests: one SQL query is 4 s for large tenants.', 'Logs and the query plan: a missing index on a new filter.', 'Add the index; latency returns to normal.'],
    p: 'Alert on latency, not only on errors.' },
  { t: 'Error with no context',
    s: 'A log says only "Something went wrong".',
    h: ['Find the catch block that logs it.', 'Log the error object (message and stack) plus ids: tenant, request, process.', 'Redeploy; next time the cause is visible.'],
    p: 'Structured logs with error and context on every catch.' }
],
operations: [
  { t: 'Database corrupted by a bad script',
    s: 'A manual script deleted rows in production at 10:05.',
    h: ['Stop further writes to the affected area if possible.', 'Restore a copy of the database to 10:04 using point-in-time recovery, in a separate place.', 'Copy back only the lost rows.', 'Write a post-incident review.'],
    p: 'Practise restores; review production scripts in pairs.' },
  { t: 'Feature misbehaves for one customer',
    s: 'A new feature breaks a big customer\'s workflow right after release.',
    h: ['Turn the feature flag off for that tenant: seconds, no deploy.', 'Investigate with their data in a safe environment.', 'Fix, then turn it back on gradually.'],
    p: 'Release risky features behind flags.' }
]
};
