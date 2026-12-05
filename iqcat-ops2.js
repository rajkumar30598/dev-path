/* iqcat-ops2.js: interview question categories for k8s, helm, service-mesh, argocd, azure, aws-gcp, observability, operations, finops, gamedev, blockchain. */
(function (C) {
C.k8s = {
  cats: [
    ['Core Concepts and Architecture', ['intro', 'architecture', 'kubectl', 'labels']],
    ['Pods and Workloads', ['pods', 'init-sidecar', 'pod-lifecycle']],
    ['Deployments and Rollouts', ['deployments', 'rollouts', 'kustomize', 'upgrades']],
    ['Services and Networking', ['services', 'service-types', 'ingress-tls']],
    ['Config, Secrets and Storage', ['config', 'secrets-mgmt', 'storage']],
    ['Resources and Autoscaling', ['probes', 'resources', 'qos-eviction', 'hpa', 'autoscaling-more']],
    ['Scheduling', ['scheduling']],
    ['Security and Policy', ['security-context', 'policy']],
    ['Debugging', ['debug', 'debug-advanced']],
  ],
  q: {
    'What are DaemonSets, Jobs and CronJobs used for?': 'Pods and Workloads',
    'How do you get a truly zero-downtime rolling update?': 'Deployments and Rollouts',
    'When do you use a StatefulSet instead of a Deployment?': 'Pods and Workloads',
  },
  sc: {
    'You deploy version 2.3 of the orders API at 14:00': 'incident',
    'A marketing email goes out and traffic triples': 'performance',
    'Every afternoon at peak, the report service Pods': 'incident',
    'During Black Friday peak, one of five worker nodes': 'incident',
    'After a teammate "cleaned up the labels"': 'incident',
    'Your managed cluster runs Kubernetes 1.29': 'migration',
    'A security scanner flags that a Kubernetes Secret': 'security',
  },
};

C.helm = {
  cats: [
    ['Charts and Templates', ['intro', 'templates', 'chart-deep', 'helpers', 'functions', 'library-umbrella']],
    ['Values and Environments', ['environments', 'values-precedence', 'checksum-restarts']],
    ['Releases and Lifecycle', ['lifecycle', 'hooks-tests', 'notes-crds']],
    ['Secrets, Distribution and Tooling', ['secrets', 'registries-oci', 'tooling']],
  ],
  q: {
    'Helm vs Kustomize: how do you choose?': 'Charts and Templates',
  },
  sc: {
    'A helm upgrade of the payments release timed out': 'incident',
    'You set replicas: 0 in the values file': 'incident',
    'A production deploy accidentally used the dev values': 'incident',
    'You inherit 25 microservices, each with its own': 'migration',
    'helm upgrade fails with: "Deployment.apps': 'incident',
  },
};

C['service-mesh'] = {
  cats: [
    ['Mesh Basics and Architecture', ['what', 'features', 'costs', 'mesh-arch']],
    ['Traffic Management', ['traffic-policy']],
    ['Security and mTLS', ['mesh-security']],
  ],
  q: {
    'Requests fail only when they go through the mesh': 'Traffic Management',
  },
  sc: {
    'You enable Istio in the shop namespace': 'incident',
    'The inventory service has a short outage': 'incident',
    'After adding sidecars to all services, p99 latency': 'performance',
    'You send 5% of traffic to v2 of the checkout': 'incident',
    'After enabling sidecar injection, nightly Kubernetes': 'incident',
    'Your team runs 4 services and a single database': 'design',
  },
};

C.argocd = {
  cats: [
    ['GitOps Basics', ['how', 'application']],
    ['Sync, Drift and Hooks', ['sync-options']],
    ['Promotion and Rollback', ['promotion']],
    ['Scaling, Secrets and Access', ['appsets', 'gitops-secrets']],
  ],
  q: {
    'What are the downsides or pitfalls of GitOps?': 'GitOps Basics',
  },
  sc: {
    'During an incident at night, an engineer ran kubectl': 'incident',
    'An Application is always OutOfSync even right': 'incident',
    'A bad commit was merged and auto-synced to production': 'incident',
    'Someone deleted an Argo CD Application': 'incident',
    'Your company grows from 3 to 40 Kubernetes clusters': 'design',
    'After a sync, an Application is Synced but stays': 'incident',
  },
};

C.azure = {
  cats: [
    ['Cloud Basics and Compute', ['basics', 'compute', 'cli']],
    ['Containers and AKS', ['acr', 'aks', 'aks-deep']],
    ['Identity and Secrets', ['identity', 'keyvault', 'entra']],
    ['Networking and Edge', ['network', 'edge']],
    ['Data and Messaging', ['data', 'messaging']],
    ['Governance, IaC and Cost', ['governance', 'bicep', 'cost']],
    ['Monitoring and Resilience', ['monitor', 'resilience']],
  ],
  q: {
    'What are RPO and RTO?': 'Monitoring and Resilience',
  },
  sc: {
    'A security scan reports that a storage account': 'security',
    'A new AKS cluster was created by Terraform': 'incident',
    'The Log Analytics bill went from 800 to 6,000': 'performance',
    'The West Europe region has a major outage': 'incident',
    "The order processor's Service Bus dead-letter": 'incident',
    'An App Service has its database connection string': 'security',
  },
};

C['aws-gcp'] = {
  cats: [
    ['Service Map and Multi-Cloud', ['map', 'portable', 'multi-cloud']],
    ['Compute and Managed Services', ['aws', 'gcp']],
    ['IAM and Networking', ['aws-iam', 'gcp-iam']],
  ],
  q: {
    'How would you design a highly available web app on AWS?': 'Service Map and Multi-Cloud',
  },
  sc: {
    'A researcher emails you that an S3 bucket': 'security',
    'GitHub notifies you that an AWS access key': 'security',
    'Your AWS bill shows "NAT Gateway: data processing"': 'performance',
    'An AWS region you run in has a multi-hour outage': 'incident',
    'A Lambda function behind API Gateway returns 502/504': 'incident',
  },
};

C.observability = {
  cats: [
    ['Observability Basics', ['intro', 'signoz']],
    ['Logging', ['logging', 'retention']],
    ['Metrics and Cardinality', ['metrics-types', 'prometheus', 'cardinality']],
    ['Tracing and OpenTelemetry', ['otel', 'propagation', 'manual-spans', 'sampling']],
    ['SLOs and Alerting', ['slo', 'alerting', 'burn-rate']],
    ['Incidents and Debugging', ['incidents', 'frontend-obs', 'profiling']],
  ],
  q: {},
  sc: {
    'Your on-call team gets about 200 alerts a day': 'team',
    'The Prometheus server keeps running out of memory': 'performance',
    'Traces for an order look broken': 'incident',
    "After Tuesday's release, CPU usage of the search": 'performance',
    'A Pod crashed at 03:00 and was restarted': 'incident',
    'You are launching a new payments API next month': 'design',
  },
};

C.operations = {
  cats: [
    ['Environments, Secrets and Flags', ['envs', 'secrets', 'flags']],
    ['Change and Release Management', ['change', 'maintenance', 'data-ops']],
    ['Incidents and On-Call', ['incident-roles', 'runbooks', 'status-comms']],
    ['Backups and Disaster Recovery', ['backups', 'dr']],
    ['SLAs, Capacity and Vendors', ['sla', 'dependencies']],
    ['Multi-Tenancy and Compliance', ['tenants', 'compliance']],
  ],
  q: {
    'How would you do capacity planning for a service?': 'SLAs, Capacity and Vendors',
  },
  sc: {
    'Yesterday a bad config change took checkout down': 'team',
    'One enterprise tenant starts a bulk import': 'performance',
    'Your payment provider has a partial outage': 'incident',
    'A routine restore test finds that the last 3 weeks': 'incident',
    'It is Black Friday week and a change freeze': 'team',
    'A developer asks for read access to the production': 'security',
    'Your contract promises 99.9% monthly availability': 'team',
  },
};

C.finops = {
  cats: [
    ['FinOps Fundamentals', ['what', 'allocate', 'culture']],
    ['Reducing Cost', ['optimise', 'k8s-cost', 'commitments']],
    ['Unit Economics and Guardrails', ['unit-economics', 'cost-guardrails']],
  ],
  q: {},
  sc: {
    'The cloud bill this month is 2x last month': 'incident',
    'Your team has 6 non-production environments': 'performance',
    'A Kubernetes cluster of 40 nodes runs at 22%': 'performance',
    'Data transfer costs jumped by 7,000 dollars': 'performance',
    'Leadership asks engineering to cut the cloud bill': 'performance',
    'Your steady compute spend is about 30,000 dollars': 'design',
    'Unit economics show that one large customer': 'design',
  },
};

C.gamedev = {
  cats: [
    ['Game Loop and Timing', ['loop', 'concepts', 'canvas-try']],
    ['Engines and Architecture', ['engines']],
    ['Physics and Multiplayer', ['game-arch']],
  ],
  q: {
    'What is an Entity-Component-System (ECS)?': 'Engines and Architecture',
    'What is deterministic lockstep and when is it used?': 'Physics and Multiplayer',
  },
  sc: {
    'Players report the game "freezes for a split': 'performance',
    'After release, players with 144 Hz monitors': 'incident',
    'Fast bullets sometimes pass straight through': 'incident',
    'In your online shooter, players complain': 'performance',
    'Your mobile game drains battery fast': 'performance',
    'In your multiplayer game, a few players have impossible': 'security',
  },
};

C.blockchain = {
  cats: [
    ['Blockchain Fundamentals', ['what', 'hash-chain']],
    ['Wallets and Smart Contracts', ['contracts', 'contract-risks']],
    ['When to Use a Blockchain', ['when']],
  ],
  q: {
    'What is the oracle problem?': 'Wallets and Smart Contracts',
  },
  sc: {
    'A week after deploying a token-staking smart': 'security',
    "Your manager wants to put the company's internal": 'design',
    'A user says their Ethereum transaction has been': 'incident',
    'A lending protocol was drained': 'security',
    'The private key of the account that deployed': 'security',
    'Your small game lets players mint an item NFT': 'performance',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
