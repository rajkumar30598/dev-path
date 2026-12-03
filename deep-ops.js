(function (D) {

/* ======================= LINUX ======================= */
D.linux = [
{ after: 'files', id: 'users', t: 'Users, Groups and sudo',
  b: `<ul><li>Every file and process belongs to a <b>user</b> and a <b>group</b>.</li><li><code>root</code> can do anything. <code>sudo command</code> runs one command as root (asks your password).</li><li><code>whoami</code>, <code>id</code> show who you are.</li><li>Services should run as their own non-root user, so a bug can't take over the machine.</li></ul>` },
{ id: 'packages', t: 'Installing Software',
  b: `<div class="tw"><table><tr><th>System</th><th>Install</th><th>Update all</th></tr>
<tr><td>Ubuntu / Debian</td><td><code>sudo apt install git</code></td><td><code>sudo apt update &amp;&amp; sudo apt upgrade</code></td></tr>
<tr><td>Alpine (containers)</td><td><code>apk add --no-cache curl</code></td><td><code>apk upgrade</code></td></tr>
<tr><td>Red Hat / Fedora</td><td><code>sudo dnf install git</code></td><td><code>sudo dnf upgrade</code></td></tr>
<tr><td>macOS</td><td><code>brew install git</code></td><td><code>brew upgrade</code></td></tr></table></div>` },
{ after: 'pipes', id: 'text-tools', t: 'Text Tools: sed, awk, jq, find',
  b: `<ul><li><code>find . -name "*.sql" -mtime -1</code>: files changed in the last day.</li><li><code>sed -n '10,20p' file</code>: print lines 10 to 20; <code>sed 's/old/new/g'</code> replace.</li><li><code>awk '{print $1}'</code>: print the first column.</li><li><code>jq</code>: slice JSON. <code>curl -s url | jq '.items[] | .name'</code>.</li><li><code>sort | uniq -c | sort -rn</code>: count and rank.</li></ul>`,
  ex: { l: 'bash', c: `
# top 5 error messages in a JSON log
cat app.log | jq -r 'select(.level >= 50) | .msg' | sort | uniq -c | sort -rn | head -5

# which migration files mention "tenantId"?
grep -l '"tenantId"' db/migrations/*.sql | wc -l` } },
{ after: 'processes', id: 'resources', t: 'Disk, Memory and CPU',
  b: `<ul><li><code>df -h</code>: free disk space per drive.</li><li><code>du -sh * | sort -h</code>: what is big in this folder.</li><li><code>free -h</code> (Linux) / Activity Monitor (Mac): memory.</li><li><code>top</code> or <code>htop</code>: CPU and memory per process, live.</li><li><code>uptime</code>: load average.</li></ul>` },
{ id: 'ssh', t: 'SSH and Copying Files',
  b: `<ul><li><code>ssh-keygen -t ed25519</code>: create a key pair. The <b>private</b> key never leaves your machine; the <b>public</b> key goes to servers and git hosts.</li><li><code>ssh user@host</code>: log in to a remote machine.</li><li><code>scp file user@host:/path</code> or <code>rsync -av</code>: copy files.</li><li><code>~/.ssh/config</code>: short names for hosts.</li></ul>` },
{ id: 'services', t: 'Services, Logs and Scheduled Tasks',
  b: `<ul><li><b>systemd</b> runs long-lived services on Linux servers: <code>systemctl status|start|stop|restart nginx</code>.</li><li><code>journalctl -u nginx -f</code>: follow a service's logs.</li><li><b>cron</b> schedules commands: <code>crontab -e</code>, then <code>0 2 * * * /opt/backup.sh</code>.</li><li>In containers and Kubernetes you rarely use these directly; the platform runs and restarts processes and collects logs.</li></ul>` }
];

/* ======================= GIT ======================= */
D.git = [
{ after: 'branches', id: 'undo', t: 'Undoing Things: restore, reset, revert',
  b: `<div class="tw"><table><tr><th>I want to…</th><th>Command</th></tr>
<tr><td>Throw away unsaved changes in a file</td><td><code>git restore file</code></td></tr>
<tr><td>Unstage a file</td><td><code>git restore --staged file</code></td></tr>
<tr><td>Change the last commit message or add a forgotten file</td><td><code>git commit --amend</code> (only if not pushed)</td></tr>
<tr><td>Undo local commits, keep the changes</td><td><code>git reset --soft HEAD~1</code></td></tr>
<tr><td>Undo a pushed commit safely</td><td><code>git revert &lt;sha&gt;</code> (makes a new "undo" commit)</td></tr>
<tr><td>Find a lost commit</td><td><code>git reflog</code></td></tr></table></div>
<p><code>git reset --hard</code> deletes uncommitted work forever. Think twice.</p>` },
{ id: 'stash', t: 'Stash and Cherry-pick',
  b: `<ul><li><code>git stash</code>: put unfinished changes aside; <code>git stash pop</code> brings them back.</li><li><code>git cherry-pick &lt;sha&gt;</code>: copy one commit onto your branch (e.g. a fix into a release branch).</li></ul>` },
{ after: 'conflicts', id: 'history', t: 'Reading History and Finding Bugs',
  b: `<ul><li><code>git log --oneline --graph -20</code>: recent history.</li><li><code>git log -p path/to/file</code>: how a file changed.</li><li><code>git blame file</code>: who last changed each line and in which commit (then read the commit and its ticket).</li><li><code>git bisect</code>: binary-search history to find the commit that introduced a bug.</li></ul>`,
  ex: { l: 'bash', c: `
git bisect start
git bisect bad                 # current version is broken
git bisect good v26.08.0       # this release was fine
# git checks out a middle commit: test it, then
git bisect good   # or: git bisect bad
# repeat until git names the first bad commit
git bisect reset` } },
{ id: 'tags-ignore', t: 'Tags, .gitignore and Submodules',
  b: `<ul><li><b>Tags</b> mark releases: <code>git tag v26.09.0 &amp;&amp; git push --tags</code>.</li><li><code>.gitignore</code> lists files git should never track: <code>node_modules</code>, <code>dist</code>, <code>.env</code>, logs.</li><li><b>Submodules</b> embed another repository at a fixed commit; update with <code>git submodule update --init --recursive</code>.</li></ul>` },
{ after: 'prs', id: 'branching-models', t: 'Branching Strategies',
  b: `<ul><li><b>Trunk-based</b>: short-lived branches merged into <code>main</code> daily; features hidden behind flags. Fast feedback; needs good CI.</li><li><b>GitFlow</b>: <code>develop</code>, <code>release/*</code>, <code>hotfix/*</code> branches. More ceremony, suits scheduled releases.</li><li>Whatever the model: small PRs, green main, protected main branch with required reviews and checks.</li></ul>` }
];

/* ======================= NETWORKING ======================= */
D.networking = [
{ after: 'ip-ports', id: 'cidr', t: 'Subnets and CIDR',
  b: `<p><b>CIDR</b> notation describes a range of addresses: <code>10.0.0.0/16</code> means the first 16 bits are fixed, giving 65,536 addresses. <code>/24</code> = 256 addresses, <code>/32</code> = exactly one.</p>
<p>Cloud networks (VNets) are split into <b>subnets</b> for different tiers: one for Kubernetes nodes, one for databases. Ranges must not overlap if networks are connected.</p>` },
{ after: 'tls', id: 'http-versions', t: 'HTTP/1.1, HTTP/2 and HTTP/3',
  b: `<ul><li><b>HTTP/1.1</b>: one request at a time per connection.</li><li><b>HTTP/2</b>: many requests in parallel over one connection; header compression.</li><li><b>HTTP/3</b>: runs over QUIC (UDP); faster on bad mobile networks.</li><li>Keep-alive connections avoid repeating the TLS handshake.</li></ul>` },
{ after: 'lb', id: 'cdn-nat', t: 'CDN, NAT and VPN',
  b: `<ul><li><b>CDN</b>: copies of static files on servers near users worldwide.</li><li><b>NAT</b>: many private machines share one public IP for outbound traffic. Useful when a partner must allow-list your IP.</li><li><b>VPN</b>: an encrypted tunnel into a private network.</li><li><b>Private endpoints</b>: reach cloud services (databases, registries) without going over the public internet.</li></ul>` },
{ after: 'debug-net', id: 'curl', t: 'curl Like a Pro',
  b: `<ul><li><code>-i</code> show headers, <code>-v</code> show the whole conversation, <code>-s</code> silent.</li><li><code>-X POST -H 'Content-Type: application/json' -d '{...}'</code>.</li><li><code>-b 'session=…'</code> send a cookie; <code>-H 'Authorization: Bearer …'</code>.</li><li><code>-w '%{http_code} %{time_total}\\n' -o /dev/null</code>: just status and time.</li><li><code>--resolve host:443:1.2.3.4</code>: test a server before DNS points at it.</li></ul>`,
  ex: { l: 'bash', c: `
curl -s -o /dev/null -w '%{http_code} %{time_total}s\\n' http://localhost:3000/api/health/ready
curl -s localhost:3000/api/tasks | jq '.[0]'` } }
];

/* ======================= DOCKER ======================= */
D.docker = [
{ after: 'dockerfile', id: 'runtime-config', t: 'Environment Variables, ARG and ENTRYPOINT',
  b: `<ul><li><code>ARG</code>: a value used only while building. <code>ENV</code>: a value set inside the running container.</li><li>Pass runtime config with <code>docker run -e KEY=value</code> or <code>--env-file</code>; never bake secrets into the image.</li><li><code>ENTRYPOINT</code> is the fixed program; <code>CMD</code> gives default arguments you can override.</li><li>Use the JSON form <code>["node", "main.js"]</code> so signals reach your process.</li></ul>` },
{ id: 'signals', t: 'Healthchecks, PID 1 and Signals',
  b: `<ul><li>The first process in a container is <b>PID 1</b>. It must handle SIGTERM and pass signals on, or the container waits 10–30 s and is force-killed.</li><li>Shell-form <code>CMD node main.js</code> wraps your app in a shell that swallows signals; use exec form.</li><li><code>HEALTHCHECK CMD …</code> lets Docker (and Compose) know the app is healthy.</li><li>Use <code>--init</code> or tini if your process spawns children.</li></ul>`,
  ex: { l: 'dockerfile', c: `
HEALTHCHECK --interval=10s --timeout=3s --retries=5 \\
  CMD wget -qO- http://localhost:3000/api/health || exit 1
CMD ["node", "dist/main.js"]` } },
{ after: 'multistage', id: 'size', t: 'Smaller, Safer Images',
  b: `<ul><li>Small base images: <code>-alpine</code>, <code>-slim</code> or distroless.</li><li>Alpine uses musl, not glibc: some native packages behave differently. Test before switching.</li><li>Install only production dependencies; clean package caches in the same <code>RUN</code> line.</li><li>Run as non-root, consider a read-only root filesystem.</li><li>Scan images for known vulnerabilities (Trivy) in CI.</li></ul>` },
{ id: 'registries', t: 'Tags, Registries and Multi-Arch Builds',
  b: `<ul><li>Tag with something traceable (version + commit), never only <code>latest</code>.</li><li><code>docker tag</code>, <code>docker push</code>, <code>docker login</code>.</li><li><b>Digests</b> (<code>@sha256:…</code>) identify an exact image forever.</li><li><code>docker buildx build --platform linux/amd64,linux/arm64</code> builds for Intel and ARM machines.</li></ul>` },
{ after: 'volumes', id: 'networking', t: 'Docker Networking',
  b: `<ul><li>Containers on the same user-defined network reach each other by <b>name</b> (Compose creates one network per project).</li><li><code>localhost</code> inside a container means the container itself, not your laptop. From a container, your laptop is <code>host.docker.internal</code> (Docker Desktop).</li><li>Only publish ports (<code>-p</code>) that you need to reach from outside.</li></ul>` },
{ after: 'compose', id: 'debug', t: 'Debugging Containers',
  b: `<ul><li><code>docker logs -f name</code>: output.</li><li><code>docker exec -it name sh</code>: a shell inside (if the image has one).</li><li><code>docker inspect name</code>: env, mounts, network, exit code.</li><li><code>docker stats</code>: live CPU and memory.</li><li>Exit code <b>137</b> = killed (often out of memory); <b>143</b> = stopped by SIGTERM; <b>1</b> = the app crashed.</li><li><code>docker system df</code> / <code>docker system prune</code>: disk used by Docker.</li></ul>` }
];

/* ======================= NGINX ======================= */
D.nginx = [
{ after: 'proxy', id: 'perf', t: 'Compression, Caching and Headers',
  b: `<ul><li><code>gzip on;</code> (or brotli) compresses text responses.</li><li>Long cache for hashed assets, no cache for <code>index.html</code> so new releases load.</li><li>Add security headers once at the proxy.</li><li><code>client_max_body_size</code> limits upload size (413 if exceeded).</li></ul>`,
  ex: { l: 'nginx', c: `
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;

location ~* \\.(js|css|woff2)$ {
  add_header Cache-Control "public, max-age=31536000, immutable";
}
location = /index.html {
  add_header Cache-Control "no-cache";
}
client_max_body_size 10m;` } },
{ id: 'upstreams', t: 'Load Balancing and TLS',
  b: `<ul><li>An <code>upstream</code> block lists several backends; nginx spreads requests (round robin, least connections).</li><li>TLS: <code>listen 443 ssl;</code> with certificate and key; redirect port 80 to 443.</li><li><code>limit_req</code> adds simple rate limiting.</li><li>For WebSockets and SSE, disable proxy buffering and raise read timeouts.</li></ul>`,
  ex: { l: 'nginx', c: `
upstream api_pool { least_conn; server api-1:3000; server api-2:3000; }
server {
  listen 443 ssl;
  ssl_certificate     /etc/tls/tls.crt;
  ssl_certificate_key /etc/tls/tls.key;
  location /api/ { proxy_pass http://api_pool; }
  location /api/events { proxy_pass http://api_pool; proxy_buffering off; proxy_read_timeout 1h; }
}` } }
];

/* ======================= KUBERNETES ======================= */
D.k8s = [
{ after: 'intro', id: 'kubectl', t: 'kubectl Essentials, Contexts and Namespaces',
  b: `<ul><li><b>Context</b> = which cluster and user you are talking to. <code>kubectl config get-contexts</code>, <code>use-context</code>. Always check before running commands against production.</li><li><b>Namespace</b> = a folder inside the cluster. <code>-n tasks</code>, or set a default.</li><li><code>kubectl get|describe|logs|exec|apply|delete</code>; <code>-o yaml</code> shows the full object; <code>-w</code> watches.</li><li><code>kubectl explain deployment.spec</code>: built-in docs.</li></ul>`,
  ex: { l: 'bash', c: `
kubectl config current-context
kubectl get all -n tasks
kubectl get pod tasks-api-xyz -n tasks -o yaml | less
kubectl exec -it deploy/tasks-api -n tasks -- sh
kubectl top pods -n tasks` } },
{ id: 'labels', t: 'Labels, Selectors and Annotations',
  b: `<ul><li><b>Labels</b> are key-value tags: <code>app: tasks-api</code>, <code>tier: backend</code>.</li><li><b>Selectors</b> use labels to connect things: a Service finds its pods, a Deployment manages its pods.</li><li><code>kubectl get pods -l app=tasks-api</code>.</li><li><b>Annotations</b> hold non-identifying info for tools (checksums, descriptions).</li><li>A Deployment's selector can't change after creation.</li></ul>` },
{ after: 'services', id: 'service-types', t: 'Service Types and Cluster DNS',
  b: `<div class="tw"><table><tr><th>Type</th><th>Reachable from</th></tr><tr><td>ClusterIP (default)</td><td>Inside the cluster only</td></tr><tr><td>NodePort</td><td>A port on every node</td></tr><tr><td>LoadBalancer</td><td>A cloud load balancer with a public or private IP</td></tr><tr><td>Headless</td><td>Direct pod addresses (StatefulSets)</td></tr></table></div>
<p>DNS name: <code>service.namespace.svc.cluster.local</code>; inside the same namespace just <code>service</code>.</p>` },
{ after: 'config', id: 'storage', t: 'Volumes and Persistent Storage',
  b: `<ul><li><code>emptyDir</code>: scratch space that dies with the pod.</li><li><b>PersistentVolumeClaim</b> (PVC): request durable storage; a <b>StorageClass</b> decides what kind (Azure disk, Azure file share).</li><li>Access modes: <code>ReadWriteOnce</code> (one node), <code>ReadWriteMany</code> (many pods).</li><li>ConfigMaps and Secrets can be mounted as files too.</li></ul>` },
{ after: 'probes', id: 'init-sidecar', t: 'Init Containers and Sidecars',
  b: `<ul><li><b>Init containers</b> run to completion before the app starts: wait for a dependency, run a setup step.</li><li><b>Sidecars</b> run beside the app in the same pod: log shippers, proxies, telemetry collectors.</li><li>Containers in one pod share network (<code>localhost</code>) and can share volumes.</li></ul>` },
{ after: 'resources', id: 'hpa', t: 'Autoscaling in Practice',
  b: `<ul><li>HPA needs <b>resource requests</b> set, because it scales on percentage of request.</li><li>Scale on CPU for request-heavy APIs; on queue depth or custom metrics for workers (KEDA).</li><li>Set sensible min and max; add a stabilisation window so it doesn't flap.</li><li>The <b>cluster autoscaler</b> adds nodes when pods can't be scheduled.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: tasks-api }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: tasks-api }
  minReplicas: 2
  maxReplicas: 6
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }` } },
{ id: 'rollouts', t: 'Rollouts, Restarts and Rollbacks',
  b: `<ul><li><code>kubectl rollout status deploy/x</code>: wait and watch.</li><li><code>kubectl rollout history deploy/x</code>, <code>rollout undo</code>.</li><li><code>kubectl rollout restart deploy/x</code>: restart pods gradually (e.g. after a secret change).</li><li>Changing a ConfigMap does not restart pods by itself; charts add a checksum annotation to trigger it.</li></ul>` },
{ after: 'debug', id: 'kustomize', t: 'Manifests, Kustomize and Helm',
  b: `<ul><li>Plain YAML + <code>kubectl apply -f</code> works for small setups.</li><li><b>Kustomize</b> (<code>kubectl apply -k</code>): a base plus per-environment patches, no templates.</li><li><b>Helm</b>: templates plus values, packaged and versioned (next topic).</li><li>Either way, keep manifests in git and apply them from CI or GitOps.</li></ul>` }
];

/* ======================= HELM ======================= */
D.helm = [
{ after: 'intro', id: 'chart-deep', t: 'Chart.yaml, Dependencies and Subcharts',
  b: `<ul><li><code>Chart.yaml</code>: name, chart <code>version</code> (the chart itself) and <code>appVersion</code> (the app inside).</li><li><code>dependencies</code>: other charts (subcharts) like postgresql or redis, switched on with <code>condition: postgresql.enabled</code>.</li><li><code>helm dependency update</code> downloads them into <code>charts/</code>.</li><li>Values for a subchart live under its name: <code>postgresql.auth.database</code>.</li></ul>` },
{ after: 'templates', id: 'helpers', t: 'Named Templates, Loops and Schemas',
  b: `<ul><li><code>_helpers.tpl</code> defines reusable snippets with <code>define</code>; use them with <code>include</code>.</li><li><code>range</code> loops over lists or maps, for example one Deployment per backend service.</li><li>Inside <code>range</code>, <code>.</code> changes; use <code>$</code> for the root.</li><li><code>values.schema.json</code> validates values before anything renders.</li></ul>`,
  ex: { l: 'yaml', c: `
{{- define "app.labels" -}}
app.kubernetes.io/name: {{ .name }}
app.kubernetes.io/part-of: tasks
{{- end }}

{{- range $name, $svc := .Values.services.backends }}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ $name }}
  labels: {{- include "app.labels" (dict "name" $name) | nindent 4 }}
spec:
  replicas: {{ $svc.replicas | default 1 }}
{{- end }}` } },
{ after: 'environments', id: 'hooks-tests', t: 'Hooks, Lint, Diff and Tests',
  b: `<ul><li><b>Hooks</b> run Jobs at points in a release: <code>helm.sh/hook: pre-upgrade</code> for migrations.</li><li><code>helm lint</code>: catch template mistakes.</li><li><code>helm diff upgrade</code> (plugin): see exactly what will change before applying.</li><li><code>helm test</code>: run a test pod after install.</li></ul>` },
{ id: 'secrets', t: 'Secrets with Helm',
  b: `<ul><li>Never commit real secrets in values files.</li><li>Options: create Kubernetes Secrets outside Helm and reference them; External Secrets Operator syncing from a key vault; or encrypted values (SOPS / helm-secrets).</li><li>Reference secrets by name in templates (<code>secretKeyRef</code>).</li><li>Generating random secrets inside templates changes them on every upgrade; avoid it.</li></ul>` }
];

/* ======================= CI/CD ======================= */
D.cicd = [
{ after: 'pipelines', id: 'jenkins-deep', t: 'Jenkins in Depth',
  b: `<ul><li><b>Agents</b> run the jobs (often in Kubernetes pods).</li><li><b>Credentials</b> are stored in Jenkins and injected with <code>withCredentials</code>; they are masked in logs.</li><li><code>parallel</code> runs stages at the same time.</li><li><code>when</code> conditions skip stages (only on main).</li><li><code>post { always / failure }</code> for clean-up and notifications.</li><li><code>triggers { cron('H 2 * * *') }</code> for nightly builds.</li></ul>`,
  ex: { l: 'groovy', c: `
pipeline {
  agent any
  triggers { cron('H 2 * * *') }
  stages {
    stage('Checks') {
      parallel {
        stage('Lint')  { steps { sh 'bun run lint' } }
        stage('Tests') { steps { sh 'just test-all off' } }
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'aks-sp-secret', variable: 'AZURE_SP_SECRET')]) {
          sh 'node scripts/authenticate-aks.mjs && helm upgrade --install tasks charts/tasks -f charts/tasks/values-dev.yaml'
        }
      }
    }
  }
  post { failure { echo 'Notify the team channel' } }
}` } },
{ id: 'gha', t: 'GitHub Actions Concepts',
  b: `<ul><li><b>Workflow</b> (YAML in <code>.github/workflows</code>) → <b>jobs</b> → <b>steps</b>.</li><li>Triggers: <code>push</code>, <code>pull_request</code>, <code>schedule</code>, <code>workflow_dispatch</code> (manual).</li><li><b>Actions</b> are reusable steps (<code>actions/checkout</code>).</li><li><b>Secrets</b> and <b>environments</b> with required approvals.</li><li><code>needs</code> orders jobs; <code>matrix</code> runs one job for many versions.</li></ul>` },
{ after: 'gates', id: 'caching-secrets', t: 'Caching and Secrets in CI',
  b: `<ul><li>Cache dependencies keyed by the lockfile hash, so installs take seconds when nothing changed.</li><li>Cache Docker layers (BuildKit cache) for faster image builds.</li><li>Secrets: stored in the CI system, scoped per environment, never echoed; use short-lived cloud credentials (OIDC federation) where possible.</li><li>Pull requests from forks must not get secrets.</li></ul>` },
{ after: 'artifacts', id: 'promotion', t: 'Environments, Approvals and Promotion',
  b: `<ol class="flow"><li><span>Build the image <b>once</b>.</span></li><li><span>Deploy it to dev automatically.</span></li><li><span>After tests pass, <b>promote the same image</b> to QA, then UAT.</span></li><li><span>Production needs an approval and runs at a chosen time.</span></li><li><span>Every step records which version is where.</span></li></ol>
<p>Rebuilding for each environment risks shipping something you didn't test.</p>` },
{ id: 'releases', t: 'Release Management',
  b: `<ul><li>Version numbers (semver for libraries; date or platform versions for products).</li><li>A changelog generated from commit messages (conventional commits make this automatic).</li><li>Release notes for users, written in their language.</li><li>A rollback plan for every release, especially when migrations are involved.</li></ul>` }
];

/* ======================= AZURE ======================= */
D.azure = [
{ after: 'basics', id: 'cli', t: 'The az CLI',
  b: `<ul><li><code>az login</code>, <code>az account show</code>, <code>az account set --subscription …</code>.</li><li><code>az group list -o table</code>, <code>az resource list -g rg-name -o table</code>.</li><li><code>-o table|json|tsv</code> and <code>--query</code> (JMESPath) to shape output.</li></ul>`,
  ex: { l: 'bash', c: `
az account show --query name -o tsv
az aks list -o table
az acr repository list --name myregistry -o table` } },
{ id: 'network', t: 'Virtual Networks and Private Access',
  b: `<ul><li>A <b>VNet</b> is your private network in Azure; split into subnets.</li><li><b>Network Security Groups</b> allow or deny traffic by port and source.</li><li><b>Private endpoints</b> put services like databases and registries on your private network.</li><li>AKS clusters live in a VNet; their pods reach databases privately.</li></ul>` },
{ after: 'aks', id: 'data', t: 'Managed Databases and Storage',
  b: `<ul><li><b>Azure Database for PostgreSQL – Flexible Server</b>: managed Postgres with backups, point-in-time restore and high availability.</li><li><b>Azure Cache for Redis</b>: managed Redis.</li><li><b>Storage accounts</b>: Blob storage for files, File shares for mounted volumes.</li><li>Managed services cost more per hour but remove patching, backups and failover work.</li></ul>` },
{ after: 'identity', id: 'keyvault', t: 'Key Vault and Managed Identities',
  b: `<ul><li><b>Key Vault</b> stores secrets, keys and certificates, with access policies and audit logs.</li><li><b>Managed identities</b> let Azure resources (and AKS workloads via workload identity) authenticate to other Azure services without any stored password.</li><li>Prefer managed identity over client secrets whenever possible.</li></ul>` },
{ id: 'monitor', t: 'Azure Monitor and Log Analytics',
  b: `<ul><li><b>Azure Monitor</b> collects platform metrics (node CPU, disk, database connections).</li><li><b>Log Analytics</b> stores logs you can query with KQL.</li><li>Alerts route to email, Teams or on-call tools.</li><li>Many teams send app traces and logs to a dedicated tool (SigNoz, Grafana) and keep Azure Monitor for infrastructure.</li></ul>` }
];

/* ======================= OBSERVABILITY ======================= */
D.observability = [
{ after: 'intro', id: 'metrics-types', t: 'Metric Types and the RED/USE Methods',
  b: `<ul><li><b>Counter</b>: only goes up (requests served). <b>Gauge</b>: goes up and down (queue depth). <b>Histogram</b>: distribution (request durations → p95).</li><li><b>RED</b> for services: <b>R</b>ate, <b>E</b>rrors, <b>D</b>uration.</li><li><b>USE</b> for resources: <b>U</b>tilisation, <b>S</b>aturation, <b>E</b>rrors.</li><li>Keep label values few (status, route); never put user ids in metric labels.</li></ul>` },
{ after: 'otel', id: 'propagation', t: 'Trace Context Across Services and Queues',
  b: `<ul><li>Every request gets a <b>trace id</b>; each step adds a <b>span</b> with a parent.</li><li>The trace id travels in the <code>traceparent</code> header for HTTP, and in message headers for queues.</li><li>Put the trace id in every log line, so you can jump from a log to its trace.</li><li>Sample wisely: keep all errors and slow requests, a percentage of the rest.</li></ul>` },
{ after: 'signoz', id: 'prometheus', t: 'Prometheus and Grafana',
  b: `<ul><li><b>Prometheus</b> scrapes metrics endpoints and stores time series; queries in PromQL.</li><li><b>Grafana</b> draws dashboards from Prometheus, Loki (logs), Tempo (traces) and more.</li><li>Good dashboards answer one question each: "Is the API healthy?" with RED panels and a deploy marker.</li></ul>`,
  ex: { l: 'promql', c: `
# requests per second by route
sum by (route) (rate(http_requests_total[5m]))
# p95 latency
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))` } },
{ after: 'slo', id: 'alerting', t: 'Designing Good Alerts',
  b: `<ul><li>Alert on user pain (error rate, latency, failed jobs), not on causes like CPU.</li><li>Every alert must be <b>actionable</b> and link to a runbook.</li><li><b>Burn-rate</b> alerts fire when the error budget is being spent too fast.</li><li>Too many alerts = ignored alerts. Delete noisy ones.</li></ul>` },
{ id: 'retention', t: 'Log Aggregation and Retention',
  b: `<ul><li>Pods are disposable; ship logs to a central store (SigNoz, Loki, Elasticsearch, Log Analytics).</li><li>Search by fields: tenant, request id, trace id, level.</li><li>Keep detailed logs for days or weeks, summaries longer; storage costs money.</li><li>Mask personal data before it is stored.</li></ul>` }
];

/* ======================= OPERATIONS ======================= */
D.operations = [
{ after: 'envs', id: 'change', t: 'Change Management and Release Checklists',
  b: `<ul><li>Every production change has: what, why, risk, rollback plan, owner, time.</li><li>Checklist: migrations backward compatible? feature flags ready? dashboards open? on-call aware? rollback tested?</li><li>Avoid big-bang releases; ship small and often.</li></ul>` },
{ after: 'backups', id: 'data-ops', t: 'Data Migrations and Backfills',
  b: `<ul><li>Backfill in batches (for example 1,000 rows), with a pause between, during low traffic.</li><li>Make backfills restartable: track progress, skip rows already done.</li><li>Run against a copy first and compare counts.</li><li>Have a way to stop it quickly.</li></ul>` },
{ after: 'flags', id: 'tenants', t: 'Operating a Multi-Tenant Platform',
  b: `<ul><li>Per-tenant configuration and feature flags.</li><li>Per-tenant limits and quotas so one customer can't overload others.</li><li>Dashboards filterable by tenant.</li><li>Tenant-safe support tools: support staff see only what they need, and access is audited.</li></ul>` },
{ after: 'runbooks', id: 'compliance', t: 'Compliance, Audit and Cost',
  b: `<ul><li><b>Compliance</b> (ISO 27001, SOC 2, GDPR): written policies plus evidence that you follow them: access reviews, change records, backups tested, audit logs.</li><li><b>Audit trails</b>: who changed what in the product and in the infrastructure.</li><li><b>Cost</b>: review spend monthly, right-size resources, shut down idle environments.</li></ul>` }
];

})(window.SCHOOL_DEEP);
