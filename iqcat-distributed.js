/* iqcat-distributed.js: interview question categories for rabbitmq, kafka, jobs, redis, search, security,
   multitenancy, email-payments, zero2cloud, data-eng, ml-basics. */
(function (C) {
C.rabbitmq = {
  cats: [
    ['Core Concepts and Routing', ['why', 'exchanges', 'publish-consume', 'routing-deep', 'kafka', 'connections-channels', 'properties']],
    ['Reliability and Delivery', ['ack-dlq', 'idempotent', 'outbox', 'retry-delay', 'confirms', 'schema-evolution']],
    ['Queue Types and Patterns', ['cron', 'queues-deep', 'streams', 'rpc']],
    ['Prefetch, Concurrency and Ordering', ['concurrency']],
    ['Operations and High Availability', ['monitoring', 'reconnect', 'policies-ha']],
  ],
  q: {},
  sc: {
    'It is the first hour of a big sale': 'performance',
    'A deploy that adds x-dead-letter-exchange': 'incident',
    'After you scaled the API from 1 to 3 replicas': 'incident',
    'You rename the field userId to customerId': 'migration',
    'Your API suddenly hangs on every request that': 'incident',
    'One malformed message makes the consumer throw': 'incident',
  },
};

C.kafka = {
  cats: [
    ['Core Concepts', ['what', 'partitions', 'groups', 'patterns', 'vs']],
    ['Producers and Delivery Semantics', ['brokers', 'producer', 'eos']],
    ['Consumers and Error Handling', ['consumer-deep', 'error-topics']],
    ['Schemas and Integration', ['schemas', 'connect-streams']],
    ['Retention and Operations', ['retention', 'ops']],
  ],
  q: {},
  sc: {
    'Right after a deploy of the billing consumer': 'incident',
    'One partition of the payments topic has': 'incident',
    'A bug in the loyalty consumer gave customers': 'incident',
    'Your team needs more throughput on the orders': 'performance',
    'At 3 a.m. you get an alert: 40 under-replicated': 'incident',
    'A team wants to replace RabbitMQ with Kafka': 'design',
  },
};

C.jobs = {
  cats: [
    ['Job Basics and Design', ['what', 'bullmq', 'design', 'dedupe']],
    ['Scheduling and Workflows', ['scheduling', 'flows', 'workflow-engines']],
    ['Retries, Limits and Monitoring', ['priorities-limits', 'stalled', 'observability-jobs']],
  ],
  q: {
    'Your API saves an order and then adds a "send': 'Job Basics and Design',
  },
  sc: {
    'Customers complain they received the same': 'incident',
    'Every time you deploy the worker, about 20 jobs': 'incident',
    'Your "sync contacts to CRM" jobs start failing': 'incident',
    'After a Redis memory alert on your BullMQ server': 'incident',
    'A colleague adds a nightly job "send weekly': 'design',
  },
};

C.redis = {
  cats: [
    ['Basics and Data Types', ['intro', 'types', 'structures-deep', 'keys-scan']],
    ['Caching', ['cache', 'stampede']],
    ['Locks, Rate Limits and Scripting', ['scheduler', 'locks', 'pipelining-lua', 'rate-limits', 'redlock']],
    ['Pub/Sub and Streams', ['pubsub-streams', 'streams-groups']],
    ['Persistence, Scaling and Operations', ['persistence', 'ha', 'memory', 'security-clients']],
  ],
  q: {},
  sc: {
    'You restarted the Redis cache during maintenance': 'incident',
    'Redis memory is at 100% of maxmemory': 'incident',
    'Redis latency jumps from 0.3 ms to 400 ms': 'performance',
    'A monthly report job uses a Redis lock': 'incident',
    'A security scanner flags: "Redis on 10.0.4.12': 'security',
    'During a flash sale, one Redis Cluster node': 'performance',
  },
};

C.search = {
  cats: [
    ['Search Engine Fundamentals', ['why', 'index', 'inverted-index', 'analysis', 'elasticsearch']],
    ['Indexing, Sync and Tenancy', ['sync', 'tenant', 'reindex']],
    ['Relevance and Search UX', ['relevance', 'ux', 'vector']],
  ],
  q: {},
  sc: {
    'Support reports that products deleted or renamed': 'incident',
    'You need to change the ranking rules and add': 'migration',
    'A customer of your B2B app reports they saw': 'security',
    'Users complain that searching "iphone 15 case"': 'design',
    'Your team uses WHERE name ILIKE': 'performance',
  },
};

C.security = {
  cats: [
    ['Authentication and Sessions', ['authn-authz', 'sessions', 'jwt', 'passwords', 'abuse', 'session-mgmt', 'mfa']],
    ['OAuth, OIDC and Tokens', ['oidc', 'oauth-flows', 'tokens']],
    ['Authorization and Access Control', ['rbac', 'tenancy', 'abac-rebac']],
    ['Web Attacks and Defences', ['owasp', 'csrf-cors', 'headers', 'validation', 'ssrf', 'xss-deep', 'injection', 'js-risks']],
    ['Secrets, Privacy and Logging', ['encryption', 'privacy', 'security-logging']],
  ],
  q: {},
  sc: {
    'GitHub secret scanning emails you': 'security',
    'Your login endpoint normally sees 2,000 failed': 'security',
    'A bug bounty report says: changing /api/invoices': 'security',
    'While debugging, you notice application logs': 'security',
    'npm audit in CI starts failing with a critical': 'security',
    'You suspect the JWT signing secret of your API': 'security',
  },
};

C.multitenancy = {
  cats: [
    ['Tenancy Models', ['models']],
    ['Tenant Isolation and Context', ['rls', 'context', 'tenant-resolution', 'tenant-everywhere', 'tenant-testing']],
    ['Noisy Neighbours and Tenant Lifecycle', ['noisy', 'tenant-lifecycle']],
  ],
  q: {},
  sc: {
    'In your shared-database SaaS, every morning': 'performance',
    'A customer sends a screenshot showing an order': 'security',
    'You run schema-per-tenant with 800 tenants': 'migration',
    'Security review finds that your API reads the': 'security',
    'A large European customer will only sign if': 'migration',
  },
};

C['email-payments'] = {
  cats: [
    ['Email and Notifications', ['email', 'notifications', 'deliverability', 'notification-design']],
    ['Payments and Webhooks', ['payments', 'payment-flows']],
  ],
  q: {},
  sc: {
    "Customers report paying successfully on the provider": 'incident',
    'Your logs show the same payment.succeeded webhook': 'incident',
    'After moving email sending to a new provider': 'incident',
    'Finance says that last month the payment provider': 'incident',
    'Users complain about getting too many notifications': 'design',
  },
};

C.zero2cloud = {
  cats: [
    ['Architecture and Standards', ['plan', 'standards']],
    ['Frontend', ['html', 'css', 'js', 'react', 'react-features', 'react-more']],
    ['Database and API Design', ['dbdesign', 'localdb', 'skeleton', 'data', 'products', 'apidocs']],
    ['Auth, Accounts and Admin', ['auth', 'accounts', 'admin']],
    ['Orders, Jobs and Payments', ['orders', 'jobs', 'payments']],
    ['Testing', ['api-tests', 'fe-tests']],
    ['Performance and Observability', ['perf', 'observe', 'tracing']],
    ['Deployment and Infrastructure', ['docker', 'ci', 'cloud', 'iac', 'k8s', 'golive']],
  ],
  q: {},
  sc: {
    'Every time ShopLite deploys a new API version': 'incident',
    'An admin hides a product (sets it inactive)': 'incident',
    'On Monday morning you notice no order confirmation': 'incident',
    'A developer refactors checkout to first SELECT': 'incident',
    'The ShopLite worker runs 3 replicas': 'incident',
    'Customers pay, are sent back to ShopLite': 'incident',
    'Your manager says the ShopLite product list': 'performance',
  },
};

C['data-eng'] = {
  cats: [
    ['Pipelines and Processing', ['what', 'etl', 'batch-stream']],
    ['Warehouses, Lakes and Modelling', ['warehouse', 'lakehouse']],
    ['Quality, Orchestration and Governance', ['dbt-orchestration', 'governance']],
  ],
  q: {},
  sc: {
    'The nightly ETL job that loads yesterday': 'incident',
    'The finance team says the warehouse shows 12,410': 'incident',
    'At 9 a.m. the analytics team reports that the': 'incident',
    'A product manager runs a "customer lifetime value"': 'performance',
    'During an audit you find that the raw zone': 'security',
  },
};

C['ml-basics'] = {
  cats: [
    ['ML Fundamentals', ['what', 'workflow', 'gradient-descent']],
    ['Evaluation, Overfitting and Features', ['metrics', 'overfitting']],
    ['ML in Production', ['mlops', 'ml-in-product']],
  ],
  q: {},
  sc: {
    'Your fraud detection model had 92% recall': 'incident',
    'A churn model scores 0.97 AUC in your notebook': 'incident',
    'A teammate proudly reports that their new model': 'design',
    'Your recommendation model runs inside the product': 'performance',
    'Your manager wants to "use machine learning"': 'design',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
