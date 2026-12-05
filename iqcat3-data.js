/* iqcat3-data.js: interview categories for the round-4 data lessons. */
(function (C) {
(C.__add = C.__add || []).push(
  { topic: 'sql', cats: [
    ['Query Basics', ['ddl', 'scalar-functions', 'collations', 'merge']],
    ['Joins and Subqueries', ['correlated-subqueries']],
    ['Aggregation and Window Functions', ['window-deep', 'pivot-cube']],
    ['Indexes and Performance', ['query-optimization']],
    ['Transactions and Locking', ['savepoints']],
    ['Schema Design and Normalisation', ['views-manage']],
    ['Security and Permissions', ['dcl-security']],
  ] },
  { topic: 'postgres', cats: [
    ['Architecture and Internals', ['architecture', 'system-catalog', 'oltp-olap', 'wal-checkpoints']],
    ['Basics, Types and Constraints', ['plpgsql', 'copy-bulk', 'extensions-ecosystem', 'anti-patterns']],
    ['Query Plans, Indexes and Tuning', ['query-processing', 'configuration', 'logging-stats']],
    ['MVCC, Transactions and Locking', ['locks-deep', 'autovacuum']],
    ['Migrations and Roles', ['security', 'upgrades']],
    ['Scaling, Pooling and Replication', ['pitr', 'high-availability']],
  ] },
  { topic: 'nosql', cats: [
    ['MongoDB Data Modelling and Queries', ['bson-types', 'crud-deep', 'schema-validation']],
    ['Indexes, Aggregation and Transactions', ['index-types', 'aggregation-deep', 'transactions-concerns']],
    ['Replication, Sharding and Consistency', ['change-streams', 'sharding-deep']],
    ['Security, Operations and Search', ['mongo-security', 'mongo-ops', 'atlas-search']],
  ] },
  { topic: 'redis', cats: [
  ['Basics and Data Types', ['counters-leaderboards', 'bitmaps-hll', 'geo', 'json-query-engine', 'timeseries-probabilistic', 'editions']],
  ['Locks, Rate Limits and Scripting', ['scripts-functions']],
  ['Persistence, Scaling and Operations', ['persistence-deep', 'eviction-expiry', 'replication-cluster-deep', 'operations']],
] },
{ topic: 'search', cats: [
  ['Search Engine Fundamentals', ['es-mappings', 'es-analyzers', 'es-query-dsl', 'elastic-stack']],
  ['Indexing, Sync and Tenancy', ['es-indexing', 'es-cluster', 'es-lifecycle']],
  ['Relevance and Search UX', ['bm25', 'es-aggregations', 'es-vector']],
] },
);
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
