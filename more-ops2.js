(function () {
  var OR = window.SCHOOL_OR, S = window.SCHOOL_SCENARIOS, add = window.SCHOOL_ADD_TOPICS, D = window.SCHOOL_DEEP;
  function T(after, topic) { add.push({ track: 'ops', after: after, topic: topic }); }

  /* =================== TERRAFORM (deep, in IaC) =================== */
  D.iac = [
  { after: 'workflow', id: 'variables', t: 'Variables, Outputs and Locals',
    b: `<ul><li><b>Variables</b> are inputs (<code>variable "env" {}</code>), set per environment in <code>.tfvars</code> files.</li><li><b>Locals</b> are named expressions inside a module.</li><li><b>Outputs</b> expose values (a cluster name, a registry URL) to other modules or pipelines.</li><li>Mark secrets <code>sensitive = true</code> so they aren't printed.</li></ul>`,
    ex: { l: 'hcl', c: `
variable "env" {
  type = string
}

variable "location" {
  type    = string
  default = "westeurope"
}

locals {
  prefix = format("tasks-%s", var.env)
}

output "acr_login_server" {
  value = azurerm_container_registry.acr.login_server
}` } },
  { id: 'modules', t: 'Modules',
    b: `<p>A <b>module</b> is a reusable folder of Terraform: "an AKS cluster with our standard settings". Environments call the same module with different variables.</p>`,
    ex: { l: 'hcl', c: `
module "aks_dev" {
  source     = "./modules/aks"
  name       = "aks-tasks-dev"
  node_count = 2
}

module "aks_prod" {
  source     = "./modules/aks"
  name       = "aks-tasks-prod"
  node_count = 5
}` } },
  { id: 'state-deep', t: 'Remote State, Locking and Drift',
    b: `<ul><li>Keep state in a remote backend (Azure Storage, S3) with <b>locking</b>, so two people can't apply at once.</li><li><b>Drift</b>: someone changed a resource by hand. <code>terraform plan</code> shows it; decide to import the change into code or revert it.</li><li><code>terraform import</code> brings existing resources under management.</li><li><code>moved</code> blocks rename resources without destroying them.</li><li><code>prevent_destroy</code> protects critical resources like databases.</li></ul>`,
    ex: { l: 'hcl', c: `
terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate"
    storage_account_name = "tfstatetasks"
    container_name       = "state"
    key                  = "dev.tfstate"
  }
}

resource "azurerm_postgresql_flexible_server" "db" {
  # ...
  lifecycle { prevent_destroy = true }
}` } },
  { id: 'tf-ci', t: 'Terraform in CI/CD',
    b: `<ol class="flow"><li><span>On a pull request: <code>terraform fmt -check</code>, <code>validate</code>, and <code>plan</code>; post the plan as a PR comment.</span></li><li><span>Reviewers read the plan, especially anything marked "destroy".</span></li><li><span>After merge: <code>terraform apply</code> of the reviewed plan, with an approval for production.</span></li><li><span>Scan for misconfigurations (tfsec, Checkov).</span></li></ol>` }
  ];

  /* =================== LINUX NETWORKING =================== */
  T('networking', { id: 'linux-net', name: 'Linux Networking Internals', level: 'adv', blurb: 'Interfaces, routing, iptables/nftables, conntrack, namespaces and how container networking works.', lessons: [
  { id: 'interfaces', t: 'Interfaces, Addresses and Routes',
    b: `<ul><li><code>ip addr</code>: network interfaces and their IPs (eth0, lo, docker0).</li><li><code>ip route</code>: where packets go; the <b>default route</b> leads to the gateway.</li><li><code>ss -tulpn</code>: which processes listen on which ports.</li><li><code>/etc/resolv.conf</code>: which DNS servers are used.</li></ul>`,
    ex: { l: 'bash', c: `
ip -brief addr
ip route
ss -tulpn | grep 3000
cat /etc/resolv.conf` } },
  { id: 'iptables', t: 'iptables, nftables and conntrack',
    b: `<ul><li>The Linux kernel filters and rewrites packets with <b>netfilter</b>; <b>iptables</b> (older) and <b>nftables</b> (newer) configure it.</li><li>Chains: INPUT (to this machine), OUTPUT (from it), FORWARD (through it); tables for filtering and NAT.</li><li><b>conntrack</b> remembers connections so replies are allowed back.</li><li>Docker and Kubernetes (kube-proxy) write many of these rules for you; that's how a Service IP reaches pods.</li></ul>`,
    ex: { l: 'bash', c: `
sudo iptables -L -n -v | head -30         # list filter rules
sudo iptables -t nat -L -n | head -30     # NAT rules (Docker port mappings live here)
sudo conntrack -L | head                   # tracked connections` } },
  { id: 'namespaces', t: 'Network Namespaces: How Containers Get a Network',
    b: `<ol class="flow"><li><span>Each container gets its own <b>network namespace</b>: its own interfaces, routes and ports.</span></li><li><span>A <b>veth pair</b> (virtual cable) connects it to a <b>bridge</b> on the host (docker0).</span></li><li><span>NAT rules let containers reach the internet and map published ports in.</span></li><li><span>In Kubernetes, a <b>CNI plugin</b> (Azure CNI, Calico, Cilium) gives every pod a routable IP and enforces NetworkPolicies.</span></li></ol>` },
  { id: 'debug', t: 'Low-Level Network Debugging',
    b: `<ul><li><code>ping</code> / <code>traceroute</code> / <code>mtr</code>: reachability and the path.</li><li><code>dig</code>: DNS answers.</li><li><code>nc -zv host port</code>: is the port open?</li><li><code>tcpdump -i any port 5432</code>: see packets (careful with sensitive data).</li><li>In Kubernetes, run a temporary debug pod with these tools in the same namespace.</li></ul>`,
    ex: { l: 'bash', c: `
kubectl run netdebug -n tasks --rm -it --image=nicolaka/netshoot -- bash
# inside: dig tasks-api ; nc -zv tasks-api 3000 ; curl -s tasks-api:3000/api/health/ready` } }
  ]});

  /* =================== ANSIBLE =================== */
  T('linux-net', { id: 'ansible', name: 'Configuration Management (Ansible)', level: 'int', blurb: 'Configure many servers repeatably with playbooks, roles, inventories and vault.', lessons: [
  { id: 'what', t: 'What Ansible Does',
    b: `<p><b>Ansible</b> configures servers over SSH from YAML <b>playbooks</b>: install packages, write config files, start services. No agent needed on the servers.</p>
<ul><li>Terraform <b>creates</b> infrastructure; Ansible <b>configures</b> what runs on it.</li><li>With containers and Kubernetes, you need it less, but it's common for VMs, databases and on-premise setups.</li></ul>` },
  { id: 'playbook', t: 'Inventories and Playbooks',
    ex: { l: 'yaml', c: `
# inventory.ini
[web]
web1.example.com
web2.example.com

# site.yml
- hosts: web
  become: true
  tasks:
    - name: Install nginx
      ansible.builtin.apt: { name: nginx, state: present, update_cache: true }
    - name: Deploy config
      ansible.builtin.template: { src: nginx.conf.j2, dest: /etc/nginx/nginx.conf }
      notify: reload nginx
  handlers:
    - name: reload nginx
      ansible.builtin.service: { name: nginx, state: reloaded }` },
    b: `<p>Run with <code>ansible-playbook -i inventory.ini site.yml</code>. Tasks are <b>idempotent</b>: running twice changes nothing the second time.</p>` },
  { id: 'roles-vault', t: 'Roles and Vault',
    b: `<ul><li><b>Roles</b> package tasks, templates and defaults for reuse ("postgres", "nginx").</li><li><b>Variables</b> per group and host.</li><li><b>Ansible Vault</b> encrypts secrets inside the repo.</li><li><code>--check --diff</code> previews changes, like terraform plan.</li></ul>` }
  ]});

  /* =================== SERVICE MESH =================== */
  T('helm', { id: 'service-mesh', name: 'Service Mesh', level: 'adv', blurb: 'Istio/Linkerd sidecars: mTLS, retries, timeouts, traffic shifting and observability.', lessons: [
  { id: 'what', t: 'What a Service Mesh Is',
    b: `<p>A <b>service mesh</b> adds a proxy next to every service (a sidecar, or a node-level proxy). All service-to-service traffic goes through these proxies, which add features without code changes.</p>
<ul><li>Examples: Istio, Linkerd, Cilium service mesh.</li><li>Worth it with many services and strict security needs; overkill for a few.</li></ul>` },
  { id: 'features', t: 'What You Get',
    b: `<ul><li><b>mTLS</b>: every call between services is encrypted and both sides prove their identity.</li><li><b>Authorisation policies</b>: "only the gateway may call the payments service".</li><li><b>Retries, timeouts, circuit breaking</b> configured centrally.</li><li><b>Traffic shifting</b>: send 5% to v2 for a canary.</li><li><b>Golden metrics and traces</b> for every call automatically.</li></ul>`,
    ex: { l: 'yaml', c: `
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: api }
spec:
  hosts: [api]
  http:
    - route:
        - destination: { host: api, subset: v1 }
          weight: 95
        - destination: { host: api, subset: v2 }
          weight: 5
      timeout: 10s
      retries: { attempts: 2, perTryTimeout: 3s }` } },
  { id: 'costs', t: 'Costs and Alternatives',
    b: `<ul><li>Extra latency per hop and extra CPU/memory for proxies.</li><li>More moving parts to upgrade and debug.</li><li>Alternatives: NetworkPolicies for isolation, app-level retries and timeouts, OpenTelemetry for traces, Gateway API for traffic splitting.</li></ul>` }
  ]});

  /* =================== ARGO CD =================== */
  T('service-mesh', { id: 'argocd', name: 'GitOps with Argo CD', level: 'adv', blurb: 'Declarative deploys from git: Applications, sync, drift detection, rollbacks and promotion.', lessons: [
  { id: 'how', t: 'How Argo CD Works',
    b: `<ol class="flow"><li><span>Desired state (Helm charts, Kustomize, YAML) lives in a git repository.</span></li><li><span>Argo CD runs inside the cluster and watches that repo.</span></li><li><span>It compares git with what's running and shows <b>Synced</b> or <b>OutOfSync</b>.</span></li><li><span>It applies changes automatically or on a click; manual edits in the cluster are detected as <b>drift</b> and can be reverted.</span></li></ol>` },
  { id: 'application', t: 'The Application Resource',
    ex: { l: 'yaml', c: `
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata: { name: tasks-dev, namespace: argocd }
spec:
  project: default
  source:
    repoURL: https://git.example.com/platform/deploy.git
    path: charts/tasks
    targetRevision: main
    helm: { valueFiles: [values-dev.yaml] }
  destination: { server: https://kubernetes.default.svc, namespace: tasks }
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions: [CreateNamespace=true]` },
    b: `<p><code>selfHeal</code> reverts manual changes; <code>prune</code> deletes resources removed from git.</p>` },
  { id: 'promotion', t: 'Promotion and Rollback with Git',
    b: `<ul><li>CI builds an image and opens a PR that bumps the image tag in the deploy repo.</li><li>Merging the PR deploys it to dev; promotion to QA and production is another PR to their values.</li><li>Rollback = revert the commit.</li><li>Sync waves and hooks order things (migrations before apps).</li><li>Image Updater or CI bots can automate tag bumps.</li></ul>` }
  ]});

  /* =================== AWS & GCP =================== */
  T('azure', { id: 'aws-gcp', name: 'AWS & Google Cloud', level: 'int', blurb: 'The same building blocks on the other big clouds, with a service-by-service map to Azure.', lessons: [
  { id: 'map', t: 'Cloud Service Map',
    b: `<div class="tw"><table><tr><th>Need</th><th>Azure</th><th>AWS</th><th>Google Cloud</th></tr>
<tr><td>Kubernetes</td><td>AKS</td><td>EKS</td><td>GKE</td></tr>
<tr><td>Container registry</td><td>ACR</td><td>ECR</td><td>Artifact Registry</td></tr>
<tr><td>Virtual machines</td><td>Virtual Machines</td><td>EC2</td><td>Compute Engine</td></tr>
<tr><td>Object storage</td><td>Blob Storage</td><td>S3</td><td>Cloud Storage</td></tr>
<tr><td>Managed Postgres</td><td>Database for PostgreSQL</td><td>RDS / Aurora</td><td>Cloud SQL / AlloyDB</td></tr>
<tr><td>Managed Redis</td><td>Cache for Redis</td><td>ElastiCache</td><td>Memorystore</td></tr>
<tr><td>Secrets</td><td>Key Vault</td><td>Secrets Manager / KMS</td><td>Secret Manager / KMS</td></tr>
<tr><td>Serverless functions</td><td>Functions</td><td>Lambda</td><td>Cloud Functions / Cloud Run</td></tr>
<tr><td>Identity for workloads</td><td>Managed identity</td><td>IAM roles</td><td>Service accounts</td></tr>
<tr><td>Monitoring</td><td>Azure Monitor</td><td>CloudWatch</td><td>Cloud Monitoring</td></tr>
<tr><td>Network</td><td>VNet</td><td>VPC</td><td>VPC</td></tr></table></div>` },
  { id: 'aws', t: 'AWS Essentials',
    b: `<ul><li><b>IAM</b>: users, roles and policies in JSON; workloads assume roles instead of storing keys.</li><li><b>Regions</b> and <b>availability zones</b>.</li><li><b>VPC</b> with public and private subnets, security groups.</li><li>Common stack: EKS or ECS for containers, RDS for Postgres, S3 for files, CloudFront CDN, Route 53 DNS.</li></ul>`,
    ex: { l: 'bash', c: `
aws sts get-caller-identity
aws eks update-kubeconfig --name my-cluster --region eu-west-1
aws s3 cp export.csv s3://my-bucket/exports/` } },
  { id: 'gcp', t: 'Google Cloud Essentials',
    b: `<ul><li>Resources live in <b>projects</b> inside folders and an organisation.</li><li><b>IAM</b> roles granted to users and service accounts.</li><li><b>Cloud Run</b> runs containers without managing Kubernetes; <b>GKE</b> for full Kubernetes.</li><li>BigQuery for analytics, Pub/Sub for messaging.</li></ul>`,
    ex: { l: 'bash', c: `
gcloud config set project my-project
gcloud container clusters get-credentials my-cluster --region europe-west1
gcloud run deploy tasks-api --image europe-docker.pkg.dev/my-project/apps/tasks-api:1 --region europe-west1` } },
  { id: 'portable', t: 'Staying Portable',
    b: `<ul><li>Containers and Kubernetes run the same on every cloud.</li><li>Use open standards: Postgres, Redis, OpenTelemetry, Helm, Terraform.</li><li>Wrap cloud-specific SDKs (storage, secrets) behind small interfaces in your code.</li><li>Accept some lock-in where a managed service saves real effort.</li></ul>` }
  ]});

  /* =================== FINOPS =================== */
  T('operations', { id: 'finops', name: 'Cloud Cost Management (FinOps)', level: 'adv', blurb: 'Seeing, allocating and reducing cloud spend without hurting reliability.', lessons: [
  { id: 'what', t: 'What FinOps Is',
    b: `<p><b>FinOps</b> brings engineering, finance and product together to make cloud spending visible, owned and efficient.</p>
<ol class="flow"><li><span><b>Inform</b>: who spends what, on what.</span></li><li><span><b>Optimise</b>: right-size, remove waste, buy smarter.</span></li><li><span><b>Operate</b>: budgets, alerts, reviews, cost in design decisions.</span></li></ol>` },
  { id: 'allocate', t: 'Visibility and Allocation',
    b: `<ul><li>Tag every resource: team, environment, product, cost centre.</li><li>Split shared Kubernetes cost by namespace or label (OpenCost, Kubecost).</li><li>Unit economics: cost per tenant, per 1,000 tasks, per active user.</li><li>Budgets and anomaly alerts per subscription or project.</li></ul>` },
  { id: 'optimise', t: 'Reducing Cost',
    b: `<ul><li><b>Right-size</b>: set requests from real usage; oversized requests reserve nodes you pay for.</li><li><b>Autoscale</b> pods and nodes; scale dev/QA down at night and weekends.</li><li><b>Commit</b>: reserved instances or savings plans for steady load.</li><li><b>Spot/preemptible</b> nodes for interruptible work (CI agents, batch).</li><li><b>Storage</b>: lifecycle rules, delete old snapshots and unattached disks.</li><li><b>Data transfer</b>: keep chatty services in the same region; use CDNs.</li><li><b>Logs</b>: retention limits and sampling; observability can be a top cost.</li></ul>` },
  { id: 'culture', t: 'Cost as an Engineering Habit',
    b: `<ul><li>Show cost on team dashboards next to performance.</li><li>Estimate cost in design docs.</li><li>Review the top 10 cost items monthly.</li><li>Never cut cost by removing backups, redundancy or security without an explicit decision.</li></ul>` }
  ]});

  /* ---------- overviews / recaps ---------- */
  OR('linux-net', 'Linux Networking Internals', { what: `<p>How Linux moves, filters and rewrites packets, and how containers get their own networks.</p>`, why: `<p>When "connection refused" or "timeout" has no obvious cause, the answer is usually here.</p>`, life: `<p>The building's internal mail room: which corridor each letter takes, which doors are locked, and which letters get relabelled.</p>`, terms: [['Interface', 'A network card, real or virtual.'], ['Route', 'Where packets for an address go.'], ['netfilter / iptables', 'Kernel packet filtering and NAT.'], ['Network namespace', 'A container\'s private network stack.'], ['CNI', 'Kubernetes pod networking plugin.']], fits: `<p>Docker port mappings and Kubernetes Services are iptables/nftables rules under the hood.</p>`, know: ['Reading interfaces, routes and listeners.', 'iptables/nftables and conntrack basics.', 'How container networking works.', 'Low-level debugging tools.'], mistakes: ['Debugging from your laptop instead of from inside the cluster.', 'Capturing packets with sensitive data carelessly.'], next: `<p><a href="#ansible-overview">Ansible</a>.</p>` });
  OR('ansible', 'Ansible', { what: `<p>A tool that configures servers repeatably from YAML playbooks over SSH.</p>`, why: `<p>Hand-configured servers drift apart and can't be rebuilt reliably.</p>`, life: `<p>A checklist a robot follows on every machine, skipping steps already done.</p>`, terms: [['Inventory', 'List of hosts.'], ['Playbook', 'Ordered tasks for hosts.'], ['Role', 'Reusable bundle of tasks.'], ['Handler', 'Runs when notified (reload a service).'], ['Vault', 'Encrypted secrets.']], know: ['Inventories and playbooks.', 'Idempotent tasks and handlers.', 'Roles and vault.'], mistakes: ['Shell commands that aren\'t idempotent.', 'Plain-text secrets in playbooks.'], next: `<p><a href="#docker-overview">Docker</a>.</p>` });
  OR('service-mesh', 'Service Mesh', { what: `<p>An infrastructure layer of proxies that secures and controls service-to-service traffic.</p>`, why: `<p>With many services, mTLS, retries and traffic policies are easier to manage centrally than in every codebase.</p>`, life: `<p>A courier in front of every office who checks IDs, retries failed deliveries and logs every package.</p>`, terms: [['Sidecar', 'Proxy container next to the app.'], ['mTLS', 'Mutual TLS between services.'], ['VirtualService', 'Istio routing rules.'], ['Traffic shifting', 'Splitting traffic between versions.']], know: ['What a mesh adds.', 'mTLS, policies, retries and traffic shifting.', 'Costs and alternatives.'], mistakes: ['Adopting a mesh for a handful of services.', 'Retries in both app and mesh, multiplying load.'], next: `<p><a href="#argocd-overview">GitOps with Argo CD</a>.</p>` });
  OR('argocd', 'GitOps with Argo CD', { what: `<p>A controller that keeps the cluster in sync with what git says should run.</p>`, why: `<p>Git becomes the audit log and the deploy button: every change reviewed, every rollback a revert.</p>`, life: `<p>A house kept exactly like its blueprint: if someone moves a wall, it gets moved back unless the blueprint changes.</p>`, terms: [['Application', 'Argo CD object pointing at a repo path.'], ['Sync', 'Apply git state to the cluster.'], ['Drift', 'Cluster differs from git.'], ['Self-heal / prune', 'Revert drift / remove deleted resources.']], know: ['How Argo CD reconciles.', 'Application resources and sync policy.', 'Promotion and rollback through PRs.'], mistakes: ['Hot-fixing in the cluster, then self-heal reverts it.', 'Secrets committed in plain text to the deploy repo.'], next: `<p><a href="#cicd-overview">CI/CD</a>.</p>` });
  OR('aws-gcp', 'AWS & Google Cloud', { what: `<p>The other two major clouds and how their services map to Azure's.</p>`, why: `<p>Customers, partners and future jobs may use them; the concepts carry over.</p>`, life: `<p>Different supermarket chains: same aisles, different brand names.</p>`, terms: [['EKS / GKE', 'Managed Kubernetes.'], ['S3 / Cloud Storage', 'Object storage.'], ['IAM role / service account', 'Workload identity.'], ['Cloud Run', 'Serverless containers on GCP.']], know: ['The cross-cloud service map.', 'AWS and GCP basics and CLIs.', 'Staying portable.'], mistakes: ['Long-lived access keys instead of roles.', 'Assuming services behave identically across clouds.'], next: `<p><a href="#observability-overview">Observability</a>.</p>` });
  OR('finops', 'FinOps', { what: `<p>The practice of managing cloud cost as an engineering responsibility.</p>`, why: `<p>Cloud bills grow quietly; a few habits save a large share without hurting users.</p>`, life: `<p>A household budget: know where money goes, cut what you don't use, plan big purchases.</p>`, terms: [['Tagging', 'Labels for cost allocation.'], ['Right-sizing', 'Matching resources to real use.'], ['Reserved / savings plan', 'Discount for committed use.'], ['Spot', 'Cheap, interruptible capacity.']], know: ['Inform, optimise, operate.', 'Allocation with tags and Kubernetes cost tools.', 'The main cost levers.', 'Cost as a design input.'], mistakes: ['Cutting backups or redundancy to save money.', 'Untagged resources nobody owns.'], next: `<p>Go up a level: <a href="#patterns-overview">Expert Level</a>.</p>` });

  S.argocd = [{ t: 'Manual fix keeps disappearing', s: 'An engineer raises a memory limit with kubectl during an incident; ten minutes later it is back to the old value.', h: ['Argo CD self-heal reverted the drift to match git.', 'Make the change in the deploy repo through a PR (fast-tracked for incidents).', 'Optionally pause auto-sync for that app during an incident, and resume afterwards.'] }];
  S.finops = [{ t: 'Bill jumps 40% in a month', s: 'Monthly cloud spend rises sharply with no new customers.', h: ['Cost explorer by tag: the QA cluster and log storage doubled.', 'A load test left 20 extra nodes running; log retention was set to unlimited.', 'Scale down, set retention to 14 days, add budget alerts.'] }];
  S['linux-net'] = [{ t: 'Pod can\'t reach the database', s: 'A new service times out connecting to Postgres; other services work.', h: ['From a debug pod in the same namespace: DNS resolves, but <code>nc -zv</code> to 5432 times out.', 'A NetworkPolicy only allows labelled apps to reach the database.', 'Add the right label (or policy rule) to the new service.'] }];
})();
