/* iq3-zero2cloud.js: interview questions for the "your own app", domain, other-clouds and capstone lessons of Zero to Cloud (Dec 2026). */
(function (I) {
function add(id, list) { I[id] = (I[id] || []).concat(list); }
add('zero2cloud', [
  { q: 'Tell me about a project you built yourself. How did you decide what to build first?', lv: 'beg', top: true,
    a: 'I wrote a README before any code: who it is for, five user stories, and requirements with numbers, such as p95 under 300 ms and "no double bookings, ever". Then I split features into <b>must have</b>, <b>later</b> and <b>not doing</b>, and built the smallest useful version first: the main entity, users, one critical write, one background job and an admin area. Every later decision (tables, indexes, tests, hosting) was checked against that README.',
    pts: ['A written scope with numbers, not just a feature list.', 'Version 1 is deliberately small, and you can name what you cut.', 'One critical write that forced real transactions and concurrency work.', 'Finished and deployed beats big and half-done.'],
    fu: ['What did you cut, and would you cut it again?', 'Name one "later" feature, say why it waited (for example recurring bookings needed a calendar model), and whether users missed it.'],
    bad: 'Describing the tech stack only, with no users, scope or numbers.',
    see: 'zero2cloud-own-app' },
  { q: 'How do you put an app on its own domain with HTTPS?', lv: 'beg',
    a: 'Buy the domain, lower the TTL, and at the DNS host point a subdomain with a <b>CNAME</b> at the platform address (the apex needs an A record or an ALIAS, because a CNAME is not allowed there). Prove ownership with the TXT record the platform asks for, then bind the hostname with a <b>managed certificate</b> that renews itself. Finally update every setting that builds links (for ShopLite <code>APP_URL</code> on the API <i>and</i> the worker), check the redirect from HTTP and the certificate with <code>curl</code> and <code>openssl</code>, and only then add HSTS.',
    pts: ['CNAME for subdomains; A or ALIAS for the apex.', 'Ownership TXT record (Azure: <code>asuid.&lt;name&gt;</code>); keep it.', 'Managed or Let\'s Encrypt certificate with automatic renewal.', 'Update app URLs in every component that sends links.', 'SPF, DKIM and DMARC for email from the domain.'],
    fu: ['Receipts started landing in spam after the move. Why?', 'Mail from the new domain fails SPF or DKIM, or there is no DMARC record. Check the message headers and add the records your email provider gives you.'],
    bad: 'Setting a long HSTS max-age before HTTPS works on every subdomain.',
    see: 'zero2cloud-domain' },
  { q: 'Your app runs on Azure Container Apps. What would change to run it on AWS, Google Cloud or a simple platform?', lv: 'int',
    a: 'Almost nothing in the code: it is container images configured by environment variables, talking to standard PostgreSQL, SMTP and HTTP. What changes is the deployment: the container runtime (ECS on Fargate, Cloud Run, a Render service), managed Postgres (RDS, Cloud SQL, Render Postgres), secrets (Secrets Manager, Secret Manager), how migrations run once per release (ECS run-task, a Cloud Run job, a pre-deploy command), and how the <b>worker</b> runs, because some platforms expect every service to listen on a port.',
    pts: ['Twelve-factor style config makes the move cheap.', 'Map each part: runtime, database, secrets, registry, IaC, logs.', 'Workers with no HTTP port need a platform feature that supports them.', 'Set a budget alert before creating anything.'],
    fu: ['When would you pick a simple platform over a big cloud?', 'For a first deployment or a small team that values speed; move when you need private networking, special scaling or lower cost at large scale.'],
    bad: 'Calling cloud SDKs throughout the code, so changing provider means rewriting the app.',
    see: 'zero2cloud-other-clouds' },
  { q: 'How do you know a project is "done" and ready to show?', lv: 'int',
    a: 'Working on my machine is not done. Done means: a fresh clone runs with one command; CI tests every pull request; merging deploys to the cloud; it is on its own domain with HTTPS; it has request IDs, metrics and an alert I have seen fire; I have restored a backup and tried a rollback; and the README explains what it does, how to run it, and the key decisions with their alternatives.',
    pts: ['Reproducible locally and deployable by merging.', 'Observable: logs, metrics, alert, runbook.', 'Recoverable: backup restored, rollback tried.', 'Documented decisions, not only setup steps.'],
    fu: ['Which part makes the best interview story?', 'Usually the critical write: a real concurrency problem, a clear fix (constraint, transaction, idempotency key) and a measurable result.'],
    bad: '"It works and the tests pass" with no deployment, monitoring or recovery story.',
    see: 'zero2cloud-capstone' },
]);
})(window.SCHOOL_INTERVIEW = window.SCHOOL_INTERVIEW || {});
