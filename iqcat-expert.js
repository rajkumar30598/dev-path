/* iqcat-expert.js: interview question categories for patterns, system-design, architecture, performance, iac, k8s-advanced, sre, devsecops, lead, career. */
(function (C) {
C.patterns = {
  cats: [
    ['Principles and SOLID', ['principles', 'solid']],
    ['Design Patterns', ['gof', 'more-patterns', 'state-machines']],
    ['Clean Architecture and DDD', ['layers', 'ddd']],
    ['Refactoring and Anti-Patterns', ['smells', 'anti-patterns']],
  ],
  q: {},
  sc: {
    'You inherit a 4,000-line OrderService class': 'migration',
    'Checkout supports 3 payment providers': 'design',
    'Support keeps finding orders that are both isCancelled': 'incident',
    'A previous architect left behind 9 layers': 'migration',
    'In your order code, placeOrder() saves the order': 'design',
    'The unit tests for the billing module take 12 minutes': 'design',
  },
};

C['system-design'] = {
  cats: [
    ['Approach and Estimates', ['approach', 'estimates', 'estimate-try']],
    ['Scaling and Building Blocks', ['scaling', 'building-blocks']],
    ['Databases and Partitioning', ['data-scaling', 'consistent-hashing']],
    ['Consistency and CAP', ['cap', 'consistency-models']],
    ['Design Walkthroughs', ['walkthrough', 'walkthrough-2']],
  ],
  q: {
    'What is cache invalidation and what can go wrong': 'Scaling and Building Blocks',
    'Explain the main rate limiting algorithms': 'Scaling and Building Blocks',
    'How do you design for high availability across zones': 'Scaling and Building Blocks',
    'Explain backpressure and how a system should behave': 'Scaling and Building Blocks',
  },
  sc: {
    'Marketing tells you a TV campaign next month': 'performance',
    'Customers see old prices for up to an hour': 'incident',
    'A flash sale sells 1,000 units of a product': 'design',
    'Your single Postgres database is 1.8 TB': 'performance',
    'Users in Asia and Australia complain your app is slow': 'performance',
    'A teammate stores user profile pictures as BLOBs': 'design',
  },
};

C.architecture = {
  cats: [
    ['Architecture Styles and Boundaries', ['styles', 'boundaries']],
    ['Service Communication and Resilience', ['communication', 'resilience-patterns']],
    ['Sagas and the Outbox', ['sagas', 'outbox', 'saga-try']],
    ['Events, CQRS and Event Sourcing', ['cqrs', 'event-driven-deep']],
    ['Evolving Architecture', ['evolution']],
  ],
  q: {
    'What is a bounded context in Domain-Driven Design': 'Architecture Styles and Boundaries',
    'How does distributed tracing work': 'Service Communication and Resilience',
  },
  sc: {
    'Your company has a 5-year-old monolith': 'migration',
    'Placing an order touches three services': 'incident',
    'Every few days a downstream system misses': 'incident',
    'After splitting into microservices, the product page': 'performance',
    'The Payments team changed the PaymentCompleted event': 'incident',
    'Your 5 services all read and write the same shared': 'migration',
  },
};

C.performance = {
  cats: [
    ['Measuring, Profiling and Load Testing', ['measure', 'profiling', 'load', 'percentile-try']],
    ['Caching and Load Protection', ['caching', 'protect']],
    ['Node.js and Database Tuning', ['node-perf', 'db-perf']],
    ['Scaling and Capacity', ['autoscaling']],
  ],
  q: {},
  sc: {
    'Right after a deploy, p99 latency of the orders API': 'performance',
    'A Node.js service\'s memory grows from 200 MB': 'incident',
    'At 9 a.m. every Monday the API starts returning errors': 'incident',
    'Your home page data is cached in Redis with a 5-minute': 'performance',
    'Real-user monitoring says your marketing site': 'performance',
    'Your Node.js API runs on an 8-core VM': 'performance',
  },
};

C.iac = {
  cats: [
    ['IaC Fundamentals and Tools', ['why', 'terraform', 'iac-alternatives']],
    ['Plan, Apply and State', ['workflow', 'state-deep']],
    ['Writing Terraform Code', ['variables', 'modules', 'tf-advanced']],
    ['CI/CD, GitOps and Testing', ['gitops', 'tf-ci', 'tf-testing']],
  ],
  q: {},
  sc: {
    'During an incident you need to apply an urgent Terraform': 'incident',
    'During an outage last night, an engineer opened port': 'incident',
    'Your whole platform is one Terraform root module': 'migration',
    'A security review finds that the Terraform state file': 'security',
    'A teammate refactored a module and renamed': 'migration',
    'Your company has 30 virtual machines and a load balancer': 'migration',
  },
};

C['k8s-advanced'] = {
  cats: [
    ['RBAC and Admission Control', ['rbac', 'admission']],
    ['Resources, Quotas and Network Policies', ['netpol']],
    ['Upgrades and Cluster Operations', ['pdb']],
    ['Workloads and Operators', ['workloads', 'operators']],
    ['Scheduling and Autoscaling', ['scheduling', 'autoscaling-k8s']],
    ['Troubleshooting', ['k8s-troubleshoot']],
  ],
  q: {
    'When would you run multiple clusters': 'Upgrades and Cluster Operations',
  },
  sc: {
    'You must upgrade a production cluster from Kubernetes': 'migration',
    'During every rolling deploy, about 0.5% of requests': 'incident',
    'One team\'s batch job filled the shared cluster': 'incident',
    'A Java service moved to Kubernetes with a 1 GiB': 'incident',
    'The HPA is set to scale an API at 70% CPU': 'incident',
    'After the platform team added default-deny NetworkPolicies': 'incident',
  },
};

C.sre = {
  cats: [
    ['SLOs and Error Budgets', ['budgets', 'error-budget-try']],
    ['Toil and Capacity', ['toil', 'capacity']],
    ['Resilience, Chaos and DR', ['chaos', 'game-days', 'reliability-review']],
    ['Incidents, On-Call and Postmortems', ['postmortem', 'oncall']],
  ],
  q: {
    'Why do you need timeouts on every network call': 'Resilience, Chaos and DR',
    'How should retries be done? Why add jitter': 'Resilience, Chaos and DR',
    'Explain the circuit breaker pattern': 'Resilience, Chaos and DR',
    'What is the bulkhead pattern': 'Resilience, Chaos and DR',
  },
  sc: {
    'Your service\'s 30-day error budget': 'team',
    'Your on-call engineers get about 60 pages a week': 'team',
    'A customer emails that half of their file uploads': 'incident',
    'In a disaster recovery drill, the team tries to restore': 'incident',
    'Your team\'s postmortems keep listing the same action': 'team',
    'You are on call. Error rate jumped from 0.1% to 30%': 'incident',
  },
};

C.devsecops = {
  cats: [
    ['Shift Left and Threat Modelling', ['shift-left', 'threat']],
    ['Scanning and Vulnerability Management', ['scanning', 'vuln-mgmt']],
    ['Supply Chain, SBOMs and Signing', ['supply-chain', 'sbom-signing']],
    ['Secrets, Least Privilege and Runtime', ['audit', 'secrets-scanning', 'runtime-security']],
  ],
  q: {},
  sc: {
    'A scanner reports a critical CVE (CVSS 9.8)': 'security',
    'A third-party GitHub Action you use in 50 repositories': 'security',
    'A developer pushed an AWS access key to a public': 'security',
    'A penetration test shows that your image-preview': 'security',
    'Developers complain the new security scanner in CI': 'team',
    'A zero-day like Log4Shell is announced': 'security',
    'A runtime security tool alerts that a shell': 'security',
  },
};

C.lead = {
  cats: [
    ['Technical Decisions and Design Docs', ['design-docs', 'decisions']],
    ['Code Review and Quality', ['reviews', 'quality-systems']],
    ['Estimates, Delivery and Tech Debt', ['estimates', 'delivery', 'debt']],
    ['Mentoring and Leading People', ['mentoring']],
  ],
  q: {
    'How do you lead during a production incident': 'Mentoring and Leading People',
  },
  sc: {
    'Two senior engineers on your team strongly disagree': 'team',
    'Your director asks: "How long will it take': 'team',
    'A junior engineer who joined 2 months ago': 'team',
    'Product has promised a key customer a feature': 'team',
    'You are the tech lead and every pull request waits': 'team',
    'You take over a team whose service has 3': 'team',
    'A technically excellent senior engineer leaves harsh': 'team',
  },
};

C.career = {
  cats: [
    ['Communication and Writing', ['communication', 'writing']],
    ['Estimating and Learning', ['estimation', 'learning']],
    ['Interviews and Offers', ['interviews']],
    ['Portfolio and Career Growth', ['portfolio', 'growth-path']],
  ],
  q: {},
  sc: {
    'After the final interview you get an offer': 'team',
    'In your first month at a new job, your change caused': 'team',
    'An interviewer asks: "Tell me about a project you led': 'team',
    'You resign, and your current employer makes a counter': 'team',
    'In a technical interview you are asked about a technology': 'team',
    'Your manager asks you to write a one-page update': 'team',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
