/* iqcat-backend.js: interview question categories for node, nestjs, api, graphql, api-gateway, sql, postgres, typeorm, nosql, storage, testing, other-langs. */
(function (C) {
C.node = {
  cats: [
    ['Runtime, Modules and Packages', ['intro', 'packages', 'config', 'modules', 'package-json']],
    ['Event Loop and Concurrency', ['event-loop', 'loop-phases', 'events', 'threads', 'async-context']],
    ['HTTP and Error Handling', ['http-server', 'shutdown', 'http-client']],
    ['Files, Streams and Crypto', ['fs-path', 'streams', 'crypto']],
    ['Debugging, Diagnostics and Testing', ['debugging', 'diagnostics', 'node-test']],
  ],
  q: {},
  sc: {
    'After a release, p99 latency jumps from 80 ms': 'performance',
    'Your Node pods are OOMKilled about every 6 hours': 'incident',
    'Behind an AWS Application Load Balancer, about': 'incident',
    'A security scanner flags a critical vulnerability': 'security',
    'You added webhook signature checks.': 'incident',
    'A customer exports 2 million rows as CSV': 'incident',
    'Your tests pass on your laptop but fail in CI': 'incident',
  },
};
C.nestjs = {
  cats: [
    ['Modules, Providers and DI', ['intro', 'controllers', 'providers', 'modules-deep', 'config', 'custom-providers', 'module-ref', 'scopes']],
    ['Validation and Serialization', ['dto', 'pipes', 'custom-validators', 'serialization']],
    ['Guards, Interceptors and Middleware', ['guards', 'middleware', 'decorators', 'interceptors', 'enhancer-order']],
    ['Exceptions and Filters', ['errors', 'filters']],
    ['Testing NestJS', ['testing', 'e2e']],
    ['Production Features', ['lifecycle', 'scheduling-events', 'uploads', 'swagger', 'versioning', 'health-cache-throttle', 'standalone']],
    ['Microservices, Realtime and CQRS', ['microservices', 'realtime', 'cqrs']],
  ],
  q: {},
  sc: {
    'After a release, every endpoint is about 30%': 'performance',
    'A pentester reports that sending': 'security',
    'After scaling the API from 1 to 3 replicas': 'incident',
    'All e2e tests are green, but in production': 'incident',
    'Real-time notifications worked with one pod': 'incident',
    'A security scan shows that when the payments': 'security',
    'You add UsersService to the constructor of': 'incident',
  },
};
C.api = {
  cats: [
    ['REST Fundamentals and API Styles', ['resources', 'methods-deep', 'conventions', 'patch-formats', 'graphql-grpc']],
    ['Pagination, Filtering and Bulk', ['paging', 'filtering', 'bulk']],
    ['Errors and Status Codes', ['errors', 'problem-details']],
    ['Idempotency, Caching and Async Work', ['idempotency', 'caching', 'async-ops', 'webhooks']],
    ['Security and Rate Limiting', ['auth-apis', 'rate-limits', 'cors', 'api-security']],
    ['Versioning, Docs and Developer Experience', ['versioning', 'openapi', 'deprecation', 'sdks']],
  ],
  q: {},
  sc: {
    'Support reports that 40 customers were charged': 'incident',
    'Your biggest partner asks you to change amount': 'migration',
    'Users of a mobile feed report that while they': 'incident',
    'You moved login to an HttpOnly cookie.': 'incident',
    'One customer polls GET /orders/{id}/status': 'performance',
    'A pentest finds that a logged-in user can read': 'security',
  },
};
C.graphql = {
  cats: [
    ['GraphQL Fundamentals', ['gql-basics', 'resolvers', 'gql-schema']],
    ['GraphQL in Production', ['gql-ops', 'gql-security', 'gql-client']],
    ['gRPC and Protocol Buffers', ['grpc', 'grpc-use', 'grpc-deep']],
  ],
  q: {},
  sc: {
    'A new mobile screen calls one GraphQL query': 'performance',
    'Your public GraphQL API goes down.': 'security',
    'You must rename the field User.fullname': 'migration',
    'A gRPC call from the orders service to the': 'incident',
    'Monitoring shows a 100% success rate for the': 'incident',
    'Your manager asks: "Should we move our REST': 'design',
  },
};
C['api-gateway'] = {
  cats: [
    ['Gateway Basics and BFF', ['what', 'bff', 'products']],
    ['Gateway Patterns', ['patterns']],
    ['Auth and Traffic Control', ['gateway-auth', 'traffic']],
  ],
  q: {
    'What should NOT go into an API gateway?': 'Gateway Patterns',
  },
  sc: {
    'A security review finds that internal services': 'security',
    'One slow downstream service (search) starts': 'performance',
    'You scaled the gateway from 1 to 4 instances': 'incident',
    'You need to release a rewritten orders service': 'migration',
    'The mobile team says the home screen makes 6': 'design',
  },
};
C.sql = {
  cats: [
    ['Query Basics', ['intro', 'select', 'write', 'types-null', 'set-ops', 'functions-dates']],
    ['Joins and Subqueries', ['joins', 'subqueries', 'joins-advanced', 'recursive']],
    ['Aggregation and Window Functions', ['group', 'window', 'aggregates-advanced']],
    ['Indexes and Performance', ['indexes', 'keyset']],
    ['Transactions and Locking', ['transactions', 'isolation']],
    ['Schema Design and Normalisation', ['design', 'views', 'normalisation', 'procedures']],
  ],
  q: {},
  sc: {
    'A monthly report query took 200 ms last year': 'performance',
    'Finance says the revenue on your dashboard': 'incident',
    'Two users bought the last concert ticket': 'incident',
    'Your manager asks you to delete 50 million rows': 'migration',
    'A teammate ran UPDATE users SET email': 'incident',
    'Login is slow. The query is SELECT * FROM users': 'performance',
  },
};
C.postgres = {
  cats: [
    ['Basics, Types and Constraints', ['intro', 'types', 'constraints', 'jsonb', 'types-advanced', 'upsert-deep', 'fts-extensions']],
    ['Query Plans, Indexes and Tuning', ['explain', 'index-types', 'monitoring', 'tuning']],
    ['MVCC, Transactions and Locking', ['mvcc', 'advisory-notify']],
    ['Migrations and Roles', ['migrations', 'roles', 'safe-migrations']],
    ['Scaling, Pooling and Replication', ['scale', 'pooling', 'partitioning', 'backups-replication', 'logical-replication']],
  ],
  q: {
    'Which isolation levels does PostgreSQL support': 'MVCC, Transactions and Locking',
    'What is a deadlock, and how do you avoid it?': 'MVCC, Transactions and Locking',
  },
  sc: {
    'You scaled the API from 4 to 20 pods for a sale': 'incident',
    'Production logs show ERROR: deadlock detected': 'incident',
    'A migration ran ALTER TABLE orders ADD COLUMN': 'incident',
    'A 20 GB table is now 180 GB on disk': 'performance',
    "The primary's disk alert fires": 'incident',
    'Product search uses WHERE name ILIKE': 'performance',
    'You moved read queries to a read replica.': 'incident',
    'After moving the database to a new server': 'incident',
  },
};
C.typeorm = {
  cats: [
    ['ORM Basics, Entities and Relations', ['entities', 'relations', 'columns', 'cascades-inheritance', 'alternatives']],
    ['Querying and Performance', ['repository', 'querybuilder', 'performance', 'find-options', 'raw-results', 'upsert-bulk']],
    ['Transactions and Locking', ['transactions', 'locking', 'query-runner']],
    ['Migrations and Configuration', ['migrations', 'datasource']],
    ['Soft Deletes and Listeners', ['soft-delete', 'listeners']],
  ],
  q: {},
  sc: {
    'An endpoint that lists 50 orders with their': 'performance',
    'You renamed the entity property name to fullName': 'migration',
    'An invoice shows a total of "10.502.00"': 'incident',
    'Inside dataSource.transaction() the code saves': 'incident',
    'Under load, requests hang and then fail with': 'incident',
    'Password hashing is done in a @BeforeUpdate': 'security',
    'Users who deleted their account (soft delete)': 'incident',
  },
};
C.nosql = {
  cats: [
    ['NoSQL Basics and Choosing a Store', ['kinds', 'choose', 'other-stores']],
    ['MongoDB Data Modelling and Queries', ['mongo-crud', 'modelling', 'mongo-queries']],
    ['Indexes, Aggregation and Transactions', ['mongo-indexes', 'aggregation']],
    ['Replication, Sharding and Consistency', ['consistency']],
  ],
  q: {},
  sc: {
    'A MongoDB query on the orders collection used': 'performance',
    'Writes to some popular blog posts start failing': 'incident',
    'A product goes viral. The DynamoDB table': 'performance',
    'Your MongoDB shop sometimes sells more items': 'incident',
    'A team wants to move a working PostgreSQL app': 'design',
    'Users update their settings and the next page': 'incident',
  },
};
C.storage = {
  cats: [
    ['Object Storage Basics', ['what', 'storage-tiers']],
    ['Uploads and Processing', ['signed-urls', 'multipart', 'processing']],
    ['Downloads and Delivery', ['downloads']],
    ['Security and Multi-Tenancy', ['safety', 'storage-tenancy']],
  ],
  q: {},
  sc: {
    'Users upload videos up to 5 GB through your API': 'design',
    'A security researcher emails you: one of your S3': 'security',
    'Your object storage bill doubled in three months': 'performance',
    'A user uploads an "image" that is really an HTML': 'security',
    'Product images load in 3 to 4 seconds for users': 'performance',
    'Thumbnails are created by a function triggered': 'incident',
  },
};
C.testing = {
  cats: [
    ['Testing Strategy and Coverage', ['pyramid', 'tdd', 'coverage-deep', 'mutation', 'property-based']],
    ['Unit Tests and Test Doubles', ['unit', 'doubles', 'test-data', 'async-time']],
    ['Integration, API and Contract Tests', ['integration', 'api-tests', 'contract']],
    ['End-to-End and UI Tests', ['e2e', 'snapshot-visual', 'a11y-tests']],
    ['Flaky Tests and Testing in Production', ['flaky', 'synthetic']],
  ],
  q: {},
  sc: {
    'About 15% of builds on main fail': 'team',
    'The test suite takes 45 minutes': 'performance',
    'A pricing bug reached production, although': 'incident',
    'You inherit a 6-year-old billing service': 'migration',
    'A test passes on your laptop but fails in CI': 'incident',
    'The payments team changed a field in their API': 'incident',
  },
};
C['other-langs'] = {
  cats: [
    ['Comparing and Choosing Languages', ['map', 'choosing-lang']],
    ['Language Ecosystems', ['spring', 'python', 'go', 'dotnet', 'rust']],
    ['Concurrency and Runtimes', ['concurrency-models']],
  ],
  q: {},
  sc: {
    'Your team of 6 TypeScript developers must build': 'design',
    "A Go service's memory and goroutine count grow": 'incident',
    'A Java Spring Boot service shows latency spikes': 'performance',
    'In a FastAPI service, one endpoint calls a slow': 'performance',
    'Your company has 40 services in 6 languages': 'design',
    'Your Node.js backend must use a machine learning': 'design',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
