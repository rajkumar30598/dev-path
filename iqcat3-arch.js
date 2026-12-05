/* iqcat3-arch.js: interview categories for the round 4 architecture, security, leadership and CS lessons (gap-arch.js). */
(function (C) {
(C.__add = C.__add || []).push(
  { topic: 'system-design', cats: [
    ['Scaling and Building Blocks', ['cdn-deep', 'load-balancing-deep', 'probabilistic', 'geospatial']],
    ['Databases and Partitioning', ['replication']],
    ['Consistency and CAP', ['consensus', 'logical-clocks', 'availability']],
  ] },
  { topic: 'architecture', cats: [
    ['Cloud Design Patterns', ['integration-patterns', 'messaging-patterns', 'data-cloud-patterns']],
    ['Evolving Architecture', ['architect-role']],
  ] },
  { topic: 'performance', cats: [
    ['Measuring, Profiling and Load Testing', ['perf-laws']],
    ['Caching and Load Protection', ['cache-patterns', 'antipatterns']],
  ] },
  { topic: 'sre', cats: [
    ['SLOs and Error Budgets', ['golden-signals']],
  ] },
  { topic: 'patterns', cats: [
    ['Principles and SOLID', ['oop-principles', 'paradigms', 'clean-code']],
    ['Design Patterns', ['creational', 'structural', 'behavioral', 'behavioral-2']],
    ['Clean Architecture and DDD', ['arch-styles', 'ddd-tactical', 'enterprise-patterns']],
  ] },
  { topic: 'security', cats: [
    ['Cryptography and PKI', ['crypto-practice', 'pki']],
    ['Authentication and Sessions', ['identity-protocols']],
    ['Network Security and Zero Trust', ['network-security', 'zero-trust']],
    ['Web Attacks and Defences', ['attacks']],
  ] },
  { topic: 'devsecops', cats: [
    ['Shift Left and Threat Modelling', ['threat-modeling-deep']],
    ['Scanning and Vulnerability Management', ['security-testing']],
    ['Secrets, Least Privilege and Runtime', ['cloud-security']],
    ['Compliance and Frameworks', ['frameworks']],
    ['Detection, Incident Response and Forensics', ['secops', 'incident-response', 'forensics']],
  ] },
  { topic: 'lead', cats: [
    ['Mentoring and Leading People', ['one-on-ones', 'performance-reviews', 'hiring', 'team-health', 'leading-change']],
    ['Teams, Goals and Metrics', ['team-topologies', 'okrs-metrics']],
    ['Estimates, Delivery and Tech Debt', ['agile', 'project-management', 'stakeholders']],
    ['Technical Decisions and Design Docs', ['build-vs-buy']],
  ] },
  { topic: 'career', cats: [
    ['Portfolio and Career Growth', ['career-paths']],
    ['Communication and Writing', ['influence']],
  ] },
  { topic: 'cs-basics', cats: [
    ['Hardware and Operating Systems', ['scheduling', 'virtual-memory']],
    ['Concurrency and Race Conditions', ['deadlocks']],
    ['Bits, Bytes and Numbers', ['endianness', 'probability']],
    ['Compilers and Memory', ['compiler-pipeline']],
    ['Theory of Computation', ['automata', 'complexity-classes']],
  ] },
  { topic: 'dsa', cats: [
    ['Big-O and Problem Solving', ['complexity-deep']],
    ['Trees, Heaps and Tries', ['tree-traversals', 'balanced-trees', 'range-queries']],
    ['Stacks, Queues and Linked Lists', ['skip-lists', 'fast-slow-cyclic']],
    ['Sorting and Searching', ['sorting-algorithms', 'string-search', 'selection-randomized']],
    ['Graphs', ['graph-basics', 'shortest-paths-more', 'mst']],
    ['Recursion, DP and Greedy', ['huffman']],
  ] },
);
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
