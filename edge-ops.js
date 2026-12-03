(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ DOCKER ================================ */
D.docker = (D.docker || []).concat([
{ after: 'dockerfile', id: 'dockerfile-deep', t: 'Dockerfile Instructions in Depth',
  b: `<ul><li><code>COPY</code> vs <code>ADD</code>: use COPY; ADD also extracts tarballs and fetches URLs (surprising).</li><li><code>COPY --chown=node:node</code> sets ownership; <code>COPY --link</code> makes layers independent for better caching.</li><li><code>ARG</code> before <code>FROM</code> only parameterises the base image; re-declare it after <code>FROM</code> to use it inside the stage.</li><li><code>LABEL org.opencontainers.image.source=…</code> adds standard metadata (source repo, version, revision). Put labels in the <b>final</b> stage: labels from earlier stages are not kept.</li><li><code>SHELL ["/bin/bash", "-o", "pipefail", "-c"]</code> makes piped RUN commands fail properly.</li><li>Heredocs: <code>RUN &lt;&lt;EOF … EOF</code> for multi-line scripts.</li><li><code>WORKDIR</code> creates the folder; avoid <code>RUN cd</code>.</li></ul>`,
  ex: { l: 'dockerfile', c: `
# syntax=docker/dockerfile:1
ARG NODE_VERSION=22
FROM node:\${NODE_VERSION}-alpine AS build
SHELL ["/bin/sh", "-o", "pipefail", "-c"]
WORKDIR /app
COPY --link package*.json ./
RUN npm ci
COPY --link . .
RUN <<EOF
npm run build
npm prune --omit=dev
EOF

FROM node:\${NODE_VERSION}-alpine
ARG GIT_SHA=unknown
# labels belong in the FINAL stage: labels from earlier stages are not kept
LABEL org.opencontainers.image.source="https://bitbucket.org/acme/tasks" \\
      org.opencontainers.image.revision=$GIT_SHA
WORKDIR /app
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/node_modules ./node_modules
USER node
CMD ["node", "dist/main.js"]` } },
{ after: 'layers', id: 'buildkit', t: 'BuildKit: Cache Mounts, Secrets, SSH and Bake',
  b: `<ul><li><code>RUN --mount=type=cache,target=/root/.npm npm ci</code>: keep the package cache between builds (much faster CI).</li><li><code>--mount=type=secret,id=npmrc</code>: use a secret only during that RUN; it never lands in a layer.</li><li><code>--mount=type=ssh</code>: clone private repos with your SSH agent.</li><li><b>Remote cache</b>: <code>--cache-to type=registry,ref=…:buildcache --cache-from …</code> shares cache between CI runners.</li><li><code>docker buildx bake</code> builds many images from one file in parallel.</li></ul>`,
  ex: { l: 'bash', c: `
docker buildx build \\
  --secret id=npmrc,src=$HOME/.npmrc \\
  --cache-from type=registry,ref=registry.example.com/tasks-api:buildcache \\
  --cache-to   type=registry,ref=registry.example.com/tasks-api:buildcache,mode=max \\
  --platform linux/amd64 \\
  -t registry.example.com/tasks-api:1.4.2 --push .` } },
{ after: 'compose', id: 'compose-deep', t: 'Docker Compose in Depth',
  b: `<ul><li><b>Override files</b>: <code>docker-compose.override.yml</code> is merged automatically; <code>-f a.yml -f b.yml</code> merges explicitly.</li><li><b>Profiles</b>: services that start only with <code>--profile tools</code> (pgAdmin, SigNoz).</li><li><b>Variable interpolation</b> from <code>.env</code>: <code>\${DB_PORT:-5432}</code> with defaults.</li><li><code>depends_on</code> with <code>condition: service_healthy</code> or <code>service_completed_successfully</code> (migrations first).</li><li><code>develop.watch</code>: sync or rebuild on file changes (<code>docker compose watch</code>).</li><li><code>docker compose config</code> prints the final merged file: use it to debug.</li></ul>`,
  ex: { l: 'yaml', c: `
services:
  migrate:
    build: ./api
    command: ["node", "dist/migrate.js"]
    depends_on: { db: { condition: service_healthy } }
  api:
    build: ./api
    ports: ["\${API_PORT:-3000}:3000"]
    depends_on:
      migrate: { condition: service_completed_successfully }
  pgadmin:
    image: dpage/pgadmin4:8
    profiles: [tools]
    ports: ["5050:80"]` } },
{ after: 'volumes', id: 'storage-deep', t: 'Bind Mounts, Named Volumes, tmpfs and Permissions',
  b: `<ul><li><b>Bind mount</b> (<code>./src:/app/src</code>): a host folder; great for local development, risky in production.</li><li><b>Named volume</b> (<code>pgdata:/var/lib/postgresql/data</code>): managed by Docker; for databases.</li><li><b>tmpfs</b>: in-memory, wiped on stop; for secrets or scratch files.</li><li><b>UID problems</b>: files created by a container running as UID 1000 appear owned by UID 1000 on the host; match users or fix ownership in the image.</li><li><code>:ro</code> mounts read-only.</li></ul>` },
{ after: 'networking', id: 'network-modes', t: 'Network Modes and DNS',
  b: `<div class="tw"><table><tr><th>Mode</th><th>Behaviour</th></tr><tr><td>bridge (default)</td><td>Private network, NAT to outside, publish ports with -p</td></tr><tr><td>user-defined bridge</td><td>Like bridge plus DNS by container name (Compose uses this)</td></tr><tr><td>host</td><td>Shares the host's network (Linux only); no port mapping needed, no isolation</td></tr><tr><td>none</td><td>No network</td></tr></table></div>
<ul><li><code>--network-alias</code> gives extra DNS names.</li><li><code>-p 127.0.0.1:5432:5432</code> publishes only on localhost, not to the whole office network.</li></ul>` },
{ after: 'signals', id: 'runtime-limits', t: 'Resource Limits, Restart Policies and Logging',
  b: `<ul><li><code>--memory 512m --cpus 1.5</code>: limits (Compose: <code>deploy.resources.limits</code>).</li><li><code>--restart unless-stopped | on-failure | always</code> keeps services up on a single host.</li><li><b>Logging drivers</b>: <code>json-file</code> with <code>max-size</code>/<code>max-file</code> stops logs filling the disk.</li><li><code>docker stats</code> shows live usage; <code>docker events</code> shows lifecycle events.</li><li><code>ulimits</code> (open files) for databases and proxies.</li></ul>`,
  ex: { l: 'bash', c: `
docker run -d --name api \\
  --memory 512m --cpus 1 \\
  --restart unless-stopped \\
  --log-opt max-size=10m --log-opt max-file=3 \\
  tasks-api:1.4.2` } },
{ after: 'size', id: 'hardening', t: 'Security Hardening at Runtime',
  b: `<ul><li>Run as non-root (<code>USER</code>, <code>--user</code>).</li><li><code>--read-only</code> root filesystem plus a tmpfs for <code>/tmp</code>.</li><li><code>--cap-drop ALL</code> and add back only what's needed.</li><li><code>--security-opt no-new-privileges</code>; keep the default seccomp profile.</li><li>Never mount <code>/var/run/docker.sock</code> into an app container: it's root on the host.</li><li>Scan images (Trivy, Docker Scout) and rebuild regularly for OS patches.</li><li>Rootless Docker or Podman for extra isolation.</li></ul>`,
  ex: { l: 'bash', c: `
docker run -d --name api \\
  --user 1000:1000 --read-only --tmpfs /tmp \\
  --cap-drop ALL --security-opt no-new-privileges \\
  tasks-api:1.4.2` } },
{ after: 'registries', id: 'ci-builds', t: 'Building Images in CI',
  b: `<ul><li><b>Docker-in-Docker</b> (a privileged daemon in CI) vs mounting the host socket (fast, but full host access).</li><li>Daemonless builders: <b>BuildKit rootless</b>, <b>Kaniko</b>, <b>Buildah</b> build inside Kubernetes without privileges.</li><li>Push a traceable tag (version + commit) and record the digest.</li><li>Sign images (cosign) and generate an SBOM in the same pipeline.</li></ul>` },
{ after: 'debug', id: 'inspect', t: 'Inspecting Images',
  b: `<ul><li><code>docker image inspect</code>: entrypoint, env, user, labels, layers.</li><li><code>docker history --no-trunc</code>: which instruction created each layer and how big it is.</li><li><b>dive</b>: browse layer contents and find wasted space.</li><li><code>docker sbom</code> / <code>docker scout cves</code> / Trivy: packages and vulnerabilities.</li><li><code>docker run --rm -it --entrypoint sh image</code>: poke around inside.</li></ul>`,
  ex: { l: 'bash', c: `
docker image inspect tasks-api:1.4.2 --format '{{.Config.User}} {{json .Config.Cmd}}'
docker history tasks-api:1.4.2 --format '{{.Size}}\\t{{.CreatedBy}}' | head` } },
{ id: 'alternatives', t: 'OCI, containerd and Podman',
  b: `<ul><li><b>OCI</b> standards define image and runtime formats, so images built by Docker run anywhere.</li><li><b>containerd</b> is the runtime Kubernetes uses (via CRI); Docker itself sits on containerd.</li><li><b>Podman</b>: daemonless, rootless-friendly, mostly Docker-CLI compatible (<code>alias docker=podman</code>).</li><li><b>nerdctl</b>: Docker-style CLI for containerd.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Docker Concept Checklist',
  b: checklist('docker', [
    ['Basics', [['Containers vs VMs', 'intro', 'Introduction'], ['Images and containers', 'images', 'Images'], ['Writing a Dockerfile', 'dockerfile', 'Dockerfile'], ['COPY vs ADD, ARG scope, labels, SHELL, heredocs', 'dockerfile-deep', 'Dockerfile Deep'], ['ENV vs ARG, ENTRYPOINT vs CMD', 'runtime-config', 'Runtime Config'], ['Layers and cache', 'layers', 'Layers']]],
    ['Intermediate', [['BuildKit cache, secret and ssh mounts, bake', 'buildkit', 'BuildKit'], ['Multi-stage builds and secrets', 'multistage', 'Multi-stage'], ['Healthchecks, PID 1, signals', 'signals', 'Signals'], ['Limits, restart policies, logging', 'runtime-limits', 'Limits'], ['Volumes, ports, networks', 'volumes', 'Volumes'], ['Bind vs named vs tmpfs, UID permissions', 'storage-deep', 'Storage Deep'], ['Container networking', 'networking', 'Networking'], ['Network modes and DNS', 'network-modes', 'Network Modes'], ['Compose', 'compose', 'Compose'], ['Overrides, profiles, interpolation, watch', 'compose-deep', 'Compose Deep']]],
    ['Advanced', [['Smaller, safer images', 'size', 'Image Size'], ['Runtime hardening', 'hardening', 'Hardening'], ['Tags, registries, multi-arch', 'registries', 'Registries'], ['Building images in CI', 'ci-builds', 'CI Builds'], ['Debugging containers and exit codes', 'debug', 'Debugging'], ['Inspecting images, SBOMs, scanning', 'inspect', 'Inspecting'], ['OCI, containerd, Podman', 'alternatives', 'Alternatives']]]
  ]) }
]);

/* ================================ KUBERNETES ================================ */
D.k8s = (D.k8s || []).concat([
{ after: 'intro', id: 'architecture', t: 'Cluster Architecture in Depth',
  b: `<div class="tw"><table><tr><th>Component</th><th>Job</th></tr>
<tr><td>kube-apiserver</td><td>The front door; every change goes through it</td></tr>
<tr><td>etcd</td><td>Key-value store holding all cluster state</td></tr>
<tr><td>scheduler</td><td>Chooses a node for each new pod</td></tr>
<tr><td>controller-manager</td><td>Control loops that make reality match desired state</td></tr>
<tr><td>kubelet (each node)</td><td>Starts containers, runs probes, reports status</td></tr>
<tr><td>container runtime (CRI)</td><td>containerd actually runs containers</td></tr>
<tr><td>kube-proxy / CNI</td><td>Service routing and pod networking</td></tr>
<tr><td>CSI drivers</td><td>Attach storage volumes</td></tr>
<tr><td>CoreDNS</td><td>Cluster DNS</td></tr></table></div>
<p>Everything is a <b>declarative object</b> with a <code>spec</code> (desired) and <code>status</code> (observed); controllers close the gap.</p>` },
{ after: 'pods', id: 'pod-lifecycle', t: 'Pod Lifecycle, Termination and the Downward API',
  b: `<ul><li>Phases: Pending → Running → Succeeded/Failed; container states: Waiting, Running, Terminated.</li><li><b>Termination</b>: the pod is removed from Service endpoints, the <code>preStop</code> hook runs, SIGTERM is sent, then SIGKILL after <code>terminationGracePeriodSeconds</code> (default 30).</li><li>A short <code>preStop</code> sleep gives load balancers time to stop sending traffic.</li><li><code>restartPolicy</code>: Always (Deployments), OnFailure/Never (Jobs).</li><li><b>Downward API</b> exposes pod name, namespace, labels and resource limits as env vars or files.</li></ul>`,
  ex: { l: 'yaml', c: `
spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      image: tasks-api:1.4.2
      lifecycle:
        preStop: { exec: { command: ["sh", "-c", "sleep 5"] } }
      env:
        - name: POD_NAME
          valueFrom: { fieldRef: { fieldPath: metadata.name } }
        - name: MEMORY_LIMIT
          valueFrom: { resourceFieldRef: { resource: limits.memory } }` } },
{ id: 'security-context', t: 'securityContext and Pod Security Standards',
  b: `<ul><li><code>runAsNonRoot: true</code>, <code>runAsUser</code>, <code>readOnlyRootFilesystem: true</code>, <code>allowPrivilegeEscalation: false</code>, <code>capabilities: { drop: [ALL] }</code>, <code>seccompProfile: { type: RuntimeDefault }</code>.</li><li><b>Pod Security Standards</b> (privileged / baseline / restricted) are enforced per namespace with labels.</li><li><code>fsGroup</code> sets group ownership of mounted volumes.</li></ul>`,
  ex: { l: 'yaml', c: `
securityContext:
  runAsNonRoot: true
  runAsUser: 1000
  fsGroup: 1000
  seccompProfile: { type: RuntimeDefault }
containers:
  - name: api
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities: { drop: ["ALL"] }
    volumeMounts: [{ name: tmp, mountPath: /tmp }]
volumes: [{ name: tmp, emptyDir: {} }]
# namespace label: pod-security.kubernetes.io/enforce: restricted` } },
{ after: 'resources', id: 'qos-eviction', t: 'QoS Classes and Eviction',
  b: `<div class="tw"><table><tr><th>QoS class</th><th>When</th><th>Evicted</th></tr><tr><td>Guaranteed</td><td>requests = limits for CPU and memory in every container</td><td>Last</td></tr><tr><td>Burstable</td><td>Some requests set, lower than limits</td><td>Middle</td></tr><tr><td>BestEffort</td><td>No requests or limits</td><td>First</td></tr></table></div>
<ul><li>When a node runs low on memory or disk, the kubelet <b>evicts</b> pods in that order.</li><li>CPU over the limit is <b>throttled</b>; memory over the limit is <b>killed</b> (OOMKilled).</li><li>Many teams set memory request = limit, and a CPU request without a CPU limit to avoid throttling.</li></ul>` },
{ id: 'scheduling', t: 'Scheduling: Selectors, Affinity, Taints, Spread, Priority',
  b: `<ul><li><code>nodeSelector</code>: run only on nodes with a label (e.g. <code>pool: compute</code>).</li><li><b>Node affinity</b>: required or preferred rules on node labels.</li><li><b>Pod anti-affinity</b>: keep replicas on different nodes or zones.</li><li><code>topologySpreadConstraints</code>: spread evenly across zones/nodes (simpler than anti-affinity).</li><li><b>Taints</b> on nodes repel pods; <b>tolerations</b> on pods allow them (dedicated GPU or spot pools).</li><li><b>PriorityClass</b>: important pods can preempt less important ones when the cluster is full.</li></ul>`,
  ex: { l: 'yaml', c: `
spec:
  priorityClassName: business-critical
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: ScheduleAnyway
      labelSelector: { matchLabels: { app: tasks-api } }
  tolerations:
    - { key: "pool", operator: "Equal", value: "spot", effect: "NoSchedule" }
  affinity:
    nodeAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 50
          preference: { matchExpressions: [{ key: pool, operator: In, values: [spot] }] }` } },
{ after: 'hpa', id: 'autoscaling-more', t: 'VPA, KEDA and the Cluster Autoscaler',
  b: `<ul><li><b>HPA</b>: more pods (CPU, memory or custom metrics).</li><li><b>VPA</b>: recommends or sets better requests/limits per pod (often used in "recommend" mode to right-size).</li><li><b>KEDA</b>: scale on events such as RabbitMQ queue length or Kafka lag, including to zero.</li><li><b>Cluster autoscaler</b> / node auto-provisioning: more nodes when pods can't be scheduled.</li><li>Don't let HPA and VPA both act on CPU for the same workload.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: task-worker }
spec:
  scaleTargetRef: { name: task-worker }
  minReplicaCount: 1
  maxReplicaCount: 10
  triggers:
    - type: rabbitmq
      metadata: { queueName: task-notifications, mode: QueueLength, value: "100" }
      authenticationRef: { name: rabbitmq-auth }` } },
{ after: 'services', id: 'ingress-tls', t: 'Ingress TLS, cert-manager, ExternalDNS and Gateway API',
  b: `<ul><li><b>cert-manager</b> obtains and renews TLS certificates (Let's Encrypt or an internal CA) and stores them as Secrets referenced by Ingress.</li><li><b>ExternalDNS</b> creates DNS records from Ingress/Service hostnames.</li><li><b>Gateway API</b> (<code>Gateway</code>, <code>HTTPRoute</code>) is the successor to Ingress: role separation, header matching, traffic splitting.</li><li>Ingress annotations configure controller specifics (body size, timeouts, rewrites).</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata: { name: tasks }
spec:
  parentRefs: [{ name: public-gateway }]
  hostnames: ["tasks.example.com"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /api } }]
      backendRefs:
        - { name: tasks-api, port: 3000, weight: 90 }
        - { name: tasks-api-canary, port: 3000, weight: 10 }` } },
{ after: 'config', id: 'secrets-mgmt', t: 'Managing Secrets Properly',
  b: `<ul><li>Kubernetes Secrets are base64, not encrypted by default: enable encryption at rest and restrict RBAC.</li><li><b>External Secrets Operator</b> syncs from Azure Key Vault, AWS Secrets Manager, Vault.</li><li><b>Secrets Store CSI driver</b> mounts vault secrets as files.</li><li><b>Sealed Secrets</b> / SOPS: encrypted secrets safe to commit for GitOps.</li><li>Rotate: restart pods (or watch files) when a secret changes.</li></ul>` },
{ after: 'debug', id: 'debug-advanced', t: 'Advanced Debugging',
  b: `<ul><li><code>kubectl debug -it pod/x --image=busybox --target=api</code>: an ephemeral debug container in a running pod (for distroless images with no shell).</li><li><code>kubectl debug node/n -it --image=ubuntu</code>: a shell on a node.</li><li><code>kubectl get events -A --sort-by=.lastTimestamp</code>; <code>kubectl top pods/nodes</code>.</li><li><code>kubectl get pod x -o jsonpath='{.status.containerStatuses[0].lastState}'</code>: why it died last time.</li><li><code>kubectl auth can-i create deployments --as system:serviceaccount:ns:sa</code>: test RBAC.</li><li><code>kubectl diff -f</code> before <code>apply</code>.</li></ul>` },
{ id: 'policy', t: 'Admission Control and Policy as Code',
  b: `<ul><li><b>Admission controllers</b> check or modify objects before they're stored.</li><li><b>Kyverno</b> or <b>OPA Gatekeeper</b> enforce rules: "all pods must set resource limits", "images only from our registry", "no :latest tags".</li><li><b>ValidatingAdmissionPolicy</b> (built in, CEL expressions) for simpler rules without extra software.</li><li>Start in audit mode, then enforce.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: require-limits }
spec:
  validationFailureAction: Enforce
  rules:
    - name: memory-limit
      match: { any: [{ resources: { kinds: [Pod] } }] }
      validate:
        message: "Every container needs a memory limit."
        pattern: { spec: { containers: [{ resources: { limits: { memory: "?*" } } }] } }` } },
{ id: 'upgrades', t: 'Cluster Upgrades, API Deprecations and Backups',
  b: `<ul><li>Kubernetes releases about three minor versions a year; managed services (AKS, EKS, GKE) support a window of them.</li><li>Upgrade the control plane, then node pools, one minor version at a time; PDBs and spare capacity keep apps up.</li><li>Removed API versions break manifests: check with <code>kubectl convert</code>, Pluto or kubent before upgrading.</li><li>Back up etcd (self-managed) or cluster resources and volumes (Velero) for disaster recovery.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Kubernetes Concept Checklist',
  b: checklist('k8s', [
    ['Basics', [['Desired state, control plane, nodes', 'intro', 'Introduction'], ['Architecture: apiserver, etcd, scheduler, kubelet, CNI, CSI', 'architecture', 'Architecture'], ['kubectl, contexts, namespaces', 'kubectl', 'kubectl'], ['Labels, selectors, annotations', 'labels', 'Labels'], ['Pods', 'pods', 'Pods'], ['Pod lifecycle, termination, preStop, downward API', 'pod-lifecycle', 'Pod Lifecycle'], ['Deployments and rolling updates', 'deployments', 'Deployments'], ['Services and Ingress', 'services', 'Services']]],
    ['Intermediate', [['Service types and DNS', 'service-types', 'Service Types'], ['TLS, cert-manager, ExternalDNS, Gateway API', 'ingress-tls', 'Ingress & Gateway'], ['ConfigMaps and Secrets', 'config', 'Config'], ['Secret management', 'secrets-mgmt', 'Secrets'], ['Persistent storage', 'storage', 'Storage'], ['Probes', 'probes', 'Probes'], ['Init containers and sidecars', 'init-sidecar', 'Init & Sidecars'], ['Resources and OOMKilled', 'resources', 'Resources'], ['QoS classes and eviction', 'qos-eviction', 'QoS'], ['HPA', 'hpa', 'HPA'], ['VPA, KEDA, cluster autoscaler', 'autoscaling-more', 'Autoscaling'], ['Rollouts and rollbacks', 'rollouts', 'Rollouts']]],
    ['Advanced', [['securityContext and Pod Security Standards', 'security-context', 'Security Context'], ['Affinity, taints, spread, priority', 'scheduling', 'Scheduling'], ['Debugging basics', 'debug', 'Debugging'], ['Ephemeral containers, events, can-i', 'debug-advanced', 'Advanced Debugging'], ['Admission and policy as code', 'policy', 'Policy'], ['Upgrades, deprecations, backups', 'upgrades', 'Upgrades'], ['Kustomize vs Helm', 'kustomize', 'Kustomize']]]
  ]) + '<p>RBAC, NetworkPolicies, quotas, PodDisruptionBudgets, StatefulSets, Jobs and operators are in <a href="#k8s-advanced-overview">Advanced Kubernetes</a>.</p>' }
]);

/* ================================ HELM ================================ */
D.helm = (D.helm || []).concat([
{ after: 'templates', id: 'functions', t: 'Template Functions You Will Use',
  b: `<div class="tw"><table><tr><th>Function</th><th>Use</th></tr>
<tr><td><code>default "x" .Values.y</code></td><td>Fallback (careful: false/0/"" count as empty)</td></tr>
<tr><td><code>required "msg" .Values.y</code></td><td>Fail the render if missing</td></tr>
<tr><td><code>quote</code> / <code>squote</code></td><td>Always quote strings that look like numbers or booleans</td></tr>
<tr><td><code>toYaml . | nindent 8</code></td><td>Insert a block at the right indentation</td></tr>
<tr><td><code>include "name" . | nindent 4</code></td><td>Render a named template (pipeable, unlike <code>template</code>)</td></tr>
<tr><td><code>tpl .Values.x .</code></td><td>Render a value that itself contains template syntax</td></tr>
<tr><td><code>ternary "a" "b" cond</code>, <code>coalesce</code>, <code>dig</code></td><td>Conditionals and safe nested lookups (<code>dig</code> needs a plain map: pass <code>.Values.AsMap</code>, not <code>.Values</code>)</td></tr>
<tr><td><code>hasKey</code>, <code>empty</code>, <code>kindIs</code></td><td>Check values precisely</td></tr>
<tr><td><code>sha256sum</code>, <code>b64enc</code></td><td>Checksums, secret encoding</td></tr>
<tr><td><code>lookup</code></td><td>Read existing cluster objects (not during <code>helm template</code>)</td></tr></table></div>
<p>Whitespace control: <code>{{-</code> trims before, <code>-}}</code> trims after.</p>`,
  ex: { l: 'yaml', c: `
env:
  - name: FEATURE_X
    value: {{ ternary "true" "false" (hasKey .Values.features "x") | quote }}
  - name: REGION
    value: {{ dig "cloud" "region" "westeurope" .Values.AsMap | quote }}   # dig needs a plain map: use .Values.AsMap
  - name: API_URL
    value: {{ required "api.url is required" .Values.api.url | quote }}
{{- with .Values.extraEnv }}
{{ toYaml . | indent 2 }}
{{- end }}` } },
{ after: 'environments', id: 'values-precedence', t: 'Values Precedence and --set',
  b: `<ol class="flow"><li><span>The chart's <code>values.yaml</code> (lowest).</span></li><li><span>Parent chart values for subcharts.</span></li><li><span><code>-f</code> files, in order (later files win).</span></li><li><span><code>--set</code>, <code>--set-string</code>, <code>--set-file</code>, <code>--set-json</code> (highest).</span></li></ol>
<ul><li><code>--set</code> guesses types (<code>--set tag=1.10</code> becomes the number 1.1!); use <code>--set-string</code> for versions.</li><li>Arrays via <code>--set</code> replace the whole list.</li><li><code>global:</code> values are visible to all subcharts.</li><li><code>helm get values &lt;release&gt; --all</code> shows what was actually used.</li></ul>` },
{ id: 'checksum-restarts', t: 'Restarting Pods When Config Changes',
  b: `<p>Changing a ConfigMap doesn't restart the pods that use it. Add a checksum of the config to the pod template annotations: any config change changes the annotation, which triggers a rolling restart.</p>`,
  ex: { l: 'yaml', c: `
spec:
  template:
    metadata:
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}` } },
{ after: 'chart-deep', id: 'library-umbrella', t: 'Library Charts and Umbrella Charts',
  b: `<ul><li>A <b>library chart</b> (<code>type: library</code>) only contains named templates; other charts depend on it to share standard Deployments, labels and probes.</li><li>An <b>umbrella chart</b> bundles several service charts as dependencies with one values file, deployed as one release.</li><li>Trade-off: one release is simple to deploy but couples rollbacks of everything inside it.</li></ul>` },
{ id: 'registries-oci', t: 'Chart Repositories and OCI Registries',
  b: `<ul><li>Package: <code>helm package charts/tasks</code> creates <code>tasks-0.0.17.tgz</code>.</li><li>Charts can be stored in OCI registries (ACR, ECR, GHCR) next to images: <code>helm push tasks-0.0.17.tgz oci://registry.example.com/charts</code>.</li><li>Install straight from OCI: <code>helm upgrade --install tasks oci://registry.example.com/charts/tasks --version 0.0.17</code>.</li><li>Bump the chart <code>version</code> for every chart change; <code>appVersion</code> tracks the app.</li></ul>` },
{ after: 'hooks-tests', id: 'tooling', t: 'helmfile, helm-diff, unittest and chart-testing',
  b: `<ul><li><b>helm-diff</b> plugin: <code>helm diff upgrade</code> shows changes before applying.</li><li><b>helm-unittest</b>: assertions on rendered templates in YAML test files.</li><li><b>chart-testing (ct)</b>: lint and install-test changed charts in CI.</li><li><b>helmfile</b>: declare many releases and environments in one file.</li><li><b>Post-renderers</b> (e.g. Kustomize) patch rendered output without forking a chart.</li><li><code>kubeconform</code> validates rendered YAML against Kubernetes schemas.</li></ul>`,
  ex: { l: 'yaml', c: `
# tests/deployment_test.yaml  (helm unittest .)
suite: deployment
templates: [templates/deployment.yaml]
tests:
  - it: uses the configured replica count
    set: { replicas: 3 }
    asserts:
      - equal: { path: spec.replicas, value: 3 }
  - it: never runs as root
    asserts:
      - equal: { path: spec.template.spec.securityContext.runAsNonRoot, value: true }` } },
{ id: 'notes-crds', t: 'NOTES.txt, CRDs and Release Management',
  b: `<ul><li><code>templates/NOTES.txt</code> prints post-install instructions (URLs, next steps).</li><li>CRDs in the <code>crds/</code> folder are installed once and <b>never upgraded or deleted</b> by Helm; manage CRD upgrades separately.</li><li><code>helm upgrade --install --atomic --wait --timeout 10m</code> is the safe default in pipelines.</li><li><code>helm history</code>, <code>helm rollback</code>, <code>helm uninstall --keep-history</code>.</li><li>Release state is stored as Secrets in the namespace; don't delete them by hand.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Helm Concept Checklist',
  b: checklist('helm', [
    ['Basics', [['Charts, values, releases', 'intro', 'Introduction'], ['Chart.yaml, dependencies, subcharts', 'chart-deep', 'Chart.yaml'], ['Templates and values', 'templates', 'Templates'], ['Template functions', 'functions', 'Functions'], ['One chart, many environments', 'environments', 'Environments'], ['Values precedence and --set types', 'values-precedence', 'Precedence']]],
    ['Intermediate', [['Named templates, range, $ and schemas', 'helpers', 'Helpers'], ['Checksum annotations for restarts', 'checksum-restarts', 'Checksum Restarts'], ['Hooks, lint, diff, test', 'hooks-tests', 'Hooks & Tests'], ['Install, upgrade, rollback', 'lifecycle', 'Lifecycle'], ['Secrets with Helm', 'secrets', 'Secrets']]],
    ['Advanced', [['Library and umbrella charts', 'library-umbrella', 'Library & Umbrella'], ['Packaging and OCI registries', 'registries-oci', 'OCI'], ['helmfile, helm-diff, unittest, ct, post-renderers', 'tooling', 'Tooling'], ['NOTES.txt, CRDs, atomic releases', 'notes-crds', 'NOTES & CRDs']]]
  ]) }
]);

/* ================================ CI/CD ================================ */
D.cicd = (D.cicd || []).concat([
{ after: 'pipelines', id: 'pipeline-design', t: 'Designing Fast, Reliable Pipelines',
  b: `<ul><li><b>Fail fast</b>: lint and type-check first (seconds), unit tests next, slow e2e last.</li><li>Run independent jobs in <b>parallel</b>; use <b>matrix</b> builds for several versions or packages.</li><li>Cache dependencies and build outputs; build only affected projects.</li><li>Make pipelines <b>deterministic</b>: pinned tool versions, frozen lockfiles, no "latest".</li><li>Same commands locally and in CI (a <code>justfile</code> or npm scripts), so failures reproduce on laptops.</li><li>Time budget: aim for PR feedback in under 10–15 minutes.</li></ul>` },
{ after: 'gha', id: 'reusable', t: 'Reusable Workflows and Shared Libraries',
  b: `<ul><li><b>GitHub Actions</b>: reusable workflows (<code>workflow_call</code>) and composite actions share steps across repositories.</li><li><b>Jenkins</b>: shared libraries (<code>@Library('ci-lib')</code>) hold common pipeline functions.</li><li>Version shared pipeline code like any library; pin a tag.</li></ul>`,
  ex: { l: 'yaml', c: `
# .github/workflows/ci.yml
jobs:
  api:
    uses: acme/ci-templates/.github/workflows/node-service.yml@v3
    with: { working-directory: api, node-version: 22 }
    secrets: inherit` } },
{ after: 'caching-secrets', id: 'oidc', t: 'Keyless Cloud Access with OIDC',
  b: `<p>Instead of storing long-lived cloud keys in CI, the CI system issues a short-lived <b>OIDC token</b> per run; the cloud trusts that identity (federated credentials) and returns temporary credentials scoped to that repository and branch.</p>`,
  ex: { l: 'yaml', c: `
permissions: { id-token: write, contents: read }
steps:
  - uses: azure/login@v2
    with:
      client-id: \${{ vars.AZURE_CLIENT_ID }}
      tenant-id: \${{ vars.AZURE_TENANT_ID }}
      subscription-id: \${{ vars.AZURE_SUBSCRIPTION_ID }}` } },
{ id: 'pipeline-security', t: 'Securing the Pipeline',
  b: `<ul><li>Least-privilege tokens per job (<code>permissions:</code> in GitHub Actions).</li><li>Never run untrusted pull-request code with secrets (e.g. <code>pull_request_target</code> checking out PR code).</li><li><b>Script injection</b>: don't interpolate PR titles or branch names directly into shell commands; pass them as environment variables.</li><li>Pin third-party actions/plugins to a commit SHA.</li><li>Isolate self-hosted runners; clean them between jobs.</li><li>Protect the main branch: required reviews and checks, no force pushes.</li></ul>` },
{ after: 'promotion', id: 'preview-envs', t: 'Preview Environments',
  b: `<p>Each pull request gets its own short-lived environment (namespace + database + URL) for testing and review, destroyed when the PR closes.</p>
<ul><li>Seed with test data; never copy production personal data.</li><li>Clean up automatically to control cost.</li></ul>` },
{ id: 'db-in-pipeline', t: 'Database Migrations in the Pipeline',
  b: `<ol class="flow"><li><span>Lint migrations in PRs (squawk, idempotency checks).</span></li><li><span>Test them against a fresh database and a copy of the latest schema.</span></li><li><span>Run them as a separate step/Job <b>before</b> the new app version starts.</span></li><li><span>Keep them backward compatible so the old version keeps working during rollout.</span></li><li><span>Block the deploy if a migration fails; never auto-run destructive steps without review.</span></li></ol>` },
{ after: 'strategies', id: 'progressive', t: 'Progressive Delivery Tools',
  b: `<ul><li><b>Argo Rollouts</b> and <b>Flagger</b> automate canaries and blue-green on Kubernetes: shift 5% → 25% → 100% while checking metrics, and roll back automatically on errors.</li><li>Feature flag platforms (LaunchDarkly, Unleash, OpenFeature) release features per tenant or user without redeploying.</li><li>Combine: deploy dark, enable for internal users, then a few tenants, then everyone.</li></ul>` },
{ id: 'dora', t: 'Measuring Delivery: DORA Metrics',
  b: `<div class="tw"><table><tr><th>Metric</th><th>Question</th></tr><tr><td>Deployment frequency</td><td>How often do we ship to production?</td></tr><tr><td>Lead time for changes</td><td>Commit to production: how long?</td></tr><tr><td>Change failure rate</td><td>What share of deploys cause an incident or rollback?</td></tr><tr><td>Time to restore</td><td>How fast do we recover?</td></tr></table></div>
<p>Small batches, automation and good tests improve all four together.</p>` },
{ after: '$end', id: 'checklist', t: 'CI/CD Concept Checklist',
  b: checklist('cicd', [
    ['Basics', [['CI vs CD', 'intro', 'Introduction'], ['Pipelines, stages, steps', 'pipelines', 'Pipelines'], ['Fail-fast design, parallel, matrix, determinism', 'pipeline-design', 'Pipeline Design'], ['Quality gates and baselines', 'gates', 'Gates'], ['Artifacts and versioning', 'artifacts', 'Artifacts']]],
    ['Intermediate', [['Jenkins in depth', 'jenkins-deep', 'Jenkins'], ['GitHub Actions concepts', 'gha', 'GitHub Actions'], ['Reusable workflows, shared libraries', 'reusable', 'Reusable'], ['Caching and secrets', 'caching-secrets', 'Caching & Secrets'], ['OIDC keyless cloud access', 'oidc', 'OIDC'], ['Environments and promotion', 'promotion', 'Promotion'], ['Preview environments', 'preview-envs', 'Preview Envs'], ['Database migrations in pipelines', 'db-in-pipeline', 'DB Migrations']]],
    ['Advanced', [['Deployment strategies', 'strategies', 'Strategies'], ['Argo Rollouts, Flagger, feature flags', 'progressive', 'Progressive Delivery'], ['Pipeline security', 'pipeline-security', 'Pipeline Security'], ['Release management', 'releases', 'Releases'], ['Affected-only monorepo builds', 'monorepo', 'Monorepo'], ['DORA metrics', 'dora', 'DORA']]]
  ]) }
]);

/* ================================ LINUX ================================ */
D.linux = (D.linux || []).concat([
{ after: 'basics', id: 'fhs', t: 'The Linux File System Layout',
  b: `<div class="tw"><table><tr><th>Path</th><th>Holds</th></tr><tr><td><code>/etc</code></td><td>Configuration</td></tr><tr><td><code>/var/log</code></td><td>Logs</td></tr><tr><td><code>/var/lib</code></td><td>Program data (databases, Docker)</td></tr><tr><td><code>/home/&lt;user&gt;</code></td><td>User files</td></tr><tr><td><code>/tmp</code></td><td>Temporary files, cleared on reboot</td></tr><tr><td><code>/usr/bin</code>, <code>/usr/local/bin</code></td><td>Programs</td></tr><tr><td><code>/opt</code></td><td>Add-on software</td></tr><tr><td><code>/proc</code>, <code>/sys</code></td><td>Live kernel and process information</td></tr><tr><td><code>/dev</code></td><td>Devices</td></tr></table></div>
<p><code>cat /proc/cpuinfo</code>, <code>/proc/meminfo</code> and <code>/proc/&lt;pid&gt;/status</code> show live system details.</p>` },
{ after: 'files', id: 'permissions-advanced', t: 'Links, Archives and Special Permissions',
  b: `<ul><li><b>Symbolic link</b> (<code>ln -s target link</code>): a pointer to a path. <b>Hard link</b>: another name for the same file data.</li><li>Archives: <code>tar -czf backup.tgz folder/</code>, <code>tar -xzf backup.tgz</code>; <code>zip</code>/<code>unzip</code>.</li><li>Numeric modes: <code>chmod 640</code> = owner rw, group r, others none.</li><li><code>umask</code> sets default permissions for new files.</li><li>Special bits: <b>setuid</b> (run as file owner), <b>setgid</b> on folders (inherit group), <b>sticky</b> on <code>/tmp</code> (only owners delete).</li></ul>`,
  ex: { l: 'bash', c: `
mkdir -p demo/logs && echo hello > demo/logs/app.log
ln -s logs/app.log demo/current.log && ls -l demo
tar -czf demo.tgz demo && tar -tzf demo.tgz
chmod 640 demo/logs/app.log && stat -c '%A %a %n' demo/logs/app.log 2>/dev/null || ls -l demo/logs/app.log` } },
{ after: 'processes', id: 'job-control', t: 'Job Control and Signals',
  b: `<ul><li><code>command &amp;</code>: run in the background; <code>jobs</code>, <code>fg</code>, <code>bg</code>; Ctrl+Z pauses.</li><li><code>nohup cmd &amp;</code> or <code>tmux</code>/<code>screen</code>: keep running after you log out.</li><li>Signals: <code>SIGTERM</code> (15, polite stop), <code>SIGKILL</code> (9, forced), <code>SIGINT</code> (2, Ctrl+C), <code>SIGHUP</code> (1, reload config), <code>SIGUSR1/2</code> (app-defined).</li><li><code>pkill -f name</code> / <code>pgrep -f name</code> by command line.</li></ul>` },
{ after: 'scripts', id: 'scripting-deep', t: 'Bash Scripting in Depth',
  b: `<ul><li>Use <code>[[ … ]]</code> for tests: <code>-f file</code>, <code>-d dir</code>, <code>-z "$s"</code> (empty), string and regex comparison.</li><li>Functions, local variables, <code>case</code> statements, arrays.</li><li><code>"$@"</code> passes all arguments safely; <code>$#</code> counts them; <code>getopts</code> parses flags.</li><li><code>trap cleanup EXIT</code> runs clean-up even on errors.</li><li>Here-docs (<code>&lt;&lt;EOF</code>) for multi-line input; <code>$(command)</code> for output capture.</li><li>Check scripts with <b>shellcheck</b>.</li></ul>`,
  ex: { l: 'bash', c: `
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "usage: $0 -e <env> [-n]" >&2; exit 2; }
env="" dry_run=false
while getopts "e:n" opt; do
  case "$opt" in
    e) env="$OPTARG" ;;
    n) dry_run=true ;;
    *) usage ;;
  esac
done
[[ -z "$env" ]] && usage

workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT          # always clean up

services=(tasks-api tasks-worker reports-service)
for svc in "\${services[@]}"; do
  if [[ "$dry_run" == true ]]; then
    echo "[dry-run] would restart $svc in $env"
  else
    echo "restarting $svc in $env"
  fi
done` } },
{ after: 'env', id: 'shell-config', t: 'Shell Configuration, PATH and Dotfiles',
  b: `<ul><li>Login shells read <code>~/.profile</code> / <code>~/.bash_profile</code> / <code>~/.zprofile</code>; interactive shells read <code>~/.bashrc</code> / <code>~/.zshrc</code>.</li><li>Add tools to PATH: <code>export PATH="$HOME/.local/bin:$PATH"</code>.</li><li>Aliases and functions for common commands: <code>alias k=kubectl</code>.</li><li><code>which cmd</code> / <code>type cmd</code> shows what runs.</li><li>Reload with <code>source ~/.zshrc</code>.</li></ul>` },
{ after: 'text-tools', id: 'power-tools', t: 'Power Tools: xargs, tee, watch, time, strace',
  b: `<ul><li><code>xargs</code>: turn input lines into arguments (<code>-P 4</code> for parallel).</li><li><code>tee</code>: write to a file and the screen at once.</li><li><code>watch -n 2 'kubectl get pods'</code>: repeat a command.</li><li><code>time cmd</code>: how long it took.</li><li><code>strace -p PID</code> (Linux) / <code>dtruss</code> (Mac): see system calls of a stuck process.</li><li><code>lsof -p PID</code>: files and sockets a process has open.</li></ul>`,
  ex: { l: 'bash', c: `
printf 'tasks-api\\nreports-service\\nnotifications\\n' | xargs -I{} echo "checking {}"
seq 1 5 | tee numbers.txt | awk '{ s += $1 } END { print "sum", s }'
time sleep 1` } },
{ id: 'vim', t: 'Editing Files on a Server (vim and nano)',
  b: `<ul><li><b>nano</b>: easiest; shortcuts shown at the bottom (Ctrl+O save, Ctrl+X exit).</li><li><b>vim</b> basics: <code>i</code> insert, <code>Esc</code> back to normal mode, <code>:w</code> save, <code>:q</code> quit, <code>:wq</code> both, <code>:q!</code> quit without saving, <code>/text</code> search, <code>dd</code> delete line, <code>u</code> undo.</li><li>Prefer changing config through code and redeploys over editing live servers.</li></ul>` },
{ id: 'cgroups-namespaces', t: 'cgroups and Namespaces: What Containers Are',
  b: `<p>A container is an ordinary Linux process with two kernel features applied:</p>
<ul><li><b>Namespaces</b> give it its own view: process ids (pid), network, mounts, hostname (uts), users, IPC.</li><li><b>cgroups</b> limit and account its resources: CPU, memory, I/O, number of processes.</li><li>Kubernetes requests/limits become cgroup settings; OOMKilled is the cgroup memory limit firing.</li><li>See them: <code>cat /proc/&lt;pid&gt;/cgroup</code>, <code>lsns</code>, <code>systemd-cgls</code>.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Linux & Shell Concept Checklist',
  b: checklist('linux', [
    ['Basics', [['Shell basics', 'basics', 'Shell Basics'], ['File system layout', 'fhs', 'File System'], ['Files and permissions', 'files', 'Permissions'], ['Links, archives, special bits, umask', 'permissions-advanced', 'Links & Special Bits'], ['Users, groups, sudo', 'users', 'Users'], ['Installing software', 'packages', 'Packages'], ['Editing with nano and vim', 'vim', 'vim & nano']]],
    ['Intermediate', [['Pipes, grep, redirects', 'pipes', 'Pipes'], ['sed, awk, jq, find', 'text-tools', 'Text Tools'], ['xargs, tee, watch, time, strace', 'power-tools', 'Power Tools'], ['Processes and ports', 'processes', 'Processes'], ['Job control and signals', 'job-control', 'Job Control'], ['Disk, memory, CPU', 'resources', 'Resources'], ['Environment variables', 'env', 'Env Vars'], ['Shell config, PATH, dotfiles', 'shell-config', 'Shell Config']]],
    ['Advanced', [['Bash scripting', 'scripts', 'Scripts'], ['getopts, case, arrays, trap, [[ ]]', 'scripting-deep', 'Scripting Deep'], ['SSH and copying files', 'ssh', 'SSH'], ['systemd, journalctl, cron', 'services', 'Services'], ['cgroups and namespaces', 'cgroups-namespaces', 'cgroups']]]
  ]) }
]);

/* ================================ GIT ================================ */
D.git = (D.git || []).concat([
{ after: 'basics', id: 'internals', t: 'How Git Works Inside',
  b: `<ul><li>Git stores <b>objects</b>: <b>blobs</b> (file contents), <b>trees</b> (folders), <b>commits</b> (a tree + parents + message), named by their SHA hash.</li><li><b>Refs</b> are names pointing at commits: branches (<code>refs/heads/main</code>), tags, remote branches.</li><li><b>HEAD</b> points at the current branch (or a commit: "detached HEAD").</li><li>The <b>index</b> (staging area) is the next commit being prepared.</li><li>Because commits are immutable and content-addressed, "rewriting history" really creates new commits.</li></ul>`,
  ex: { l: 'bash', c: `
git init -q demo && cd demo && echo "hello" > a.txt && git add a.txt && git commit -qm "first"
git cat-file -t HEAD            # commit
git cat-file -p HEAD            # tree <sha>, author, message
git cat-file -p 'HEAD^{tree}'   # 100644 blob <sha>  a.txt
cat .git/HEAD                   # ref: refs/heads/main (or master)` } },
{ after: 'branches', id: 'remotes', t: 'Remotes, Fetch vs Pull, Forks',
  b: `<ul><li><code>git fetch</code> downloads new commits but changes nothing local; <code>git pull</code> = fetch + merge (or rebase).</li><li><b>Upstream</b> tracking: <code>git push -u origin branch</code> links your branch to the remote one.</li><li>Fork workflow: <code>origin</code> = your fork, <code>upstream</code> = the original; <code>git fetch upstream &amp;&amp; git rebase upstream/main</code>.</li><li><code>git push --force-with-lease</code>: safe force push that refuses if someone else pushed meanwhile.</li><li><code>git remote -v</code>, <code>git branch -vv</code> show remotes and tracking.</li></ul>` },
{ after: 'merge-rebase', id: 'interactive-rebase', t: 'Interactive Rebase, Squash and Fixup',
  b: `<ul><li><code>git rebase -i HEAD~5</code> opens a list: <code>pick</code>, <code>reword</code>, <code>squash</code>, <code>fixup</code>, <code>drop</code>, reorder lines.</li><li><code>git commit --fixup &lt;sha&gt;</code> then <code>git rebase -i --autosquash main</code> folds fixes into the right commit automatically.</li><li>Clean up your own branch before review; never rewrite commits others already built on.</li><li>Many teams simply "squash merge" PRs instead.</li></ul>` },
{ after: 'history', id: 'worktrees', t: 'Worktrees, Sparse Checkout and Big Repos',
  b: `<ul><li><code>git worktree add ../app-hotfix main</code>: a second working folder for another branch without stashing or cloning again.</li><li><b>Partial clone</b> (<code>--filter=blob:none</code>) downloads file contents on demand: much faster for huge repos.</li><li><b>Sparse checkout</b> checks out only some folders: <code>git sparse-checkout set apps/web libs/auth</code>.</li><li><b>Git LFS</b> stores big binary files (designs, videos) outside normal history.</li><li><code>git maintenance start</code> keeps large repos fast.</li></ul>`,
  ex: { l: 'bash', c: `
git clone --filter=blob:none --sparse https://bitbucket.org/acme/big-monorepo.git
cd big-monorepo && git sparse-checkout set apps/web libs/ui
git worktree add ../big-monorepo-hotfix origin/release/26.09` } },
{ after: 'tags-ignore', id: 'attributes-config', t: '.gitattributes, Line Endings, Aliases and rerere',
  b: `<ul><li><code>.gitattributes</code>: <code>* text=auto eol=lf</code> normalises line endings across Windows and Mac; mark binaries; set merge strategies (<code>CHANGELOG.md merge=union</code>); <code>linguist-generated</code> hides generated files in diffs.</li><li>Aliases: <code>git config --global alias.lg "log --oneline --graph --decorate -20"</code>.</li><li><code>rerere</code> ("reuse recorded resolution") remembers how you solved a conflict and reapplies it.</li><li><code>git config --global core.autocrlf input</code> on Windows/WSL.</li></ul>`,
  ex: { l: 'text', c: `
# .gitattributes
* text=auto eol=lf
*.png binary
*.lock -diff
CHANGELOG.md merge=union
dist/** linguist-generated=true` } },
{ id: 'signing', t: 'Signed Commits and Tags',
  b: `<ul><li>Signing proves a commit really came from you: <code>git config --global gpg.format ssh</code>, <code>user.signingkey ~/.ssh/id_ed25519.pub</code>, <code>commit.gpgsign true</code>.</li><li>Hosts show a "Verified" badge; branch protection can require signed commits.</li><li>Sign release tags: <code>git tag -s v26.09.0 -m "Release"</code>.</li></ul>` },
{ after: 'undo', id: 'rewrite-history', t: 'Removing Secrets and Big Files From History',
  b: `<ol class="flow"><li><span>Treat a pushed secret as leaked: <b>rotate it first</b>.</span></li><li><span>Rewrite history with <code>git filter-repo --path secrets.env --invert-paths</code> (or BFG).</span></li><li><span>Force-push all branches and tags; ask everyone to re-clone.</span></li><li><span>Ask the hosting provider to purge cached views if needed.</span></li></ol>
<p>Prevent it: <code>.gitignore</code>, pre-commit secret scanners (gitleaks), and review <code>git status</code> before committing.</p>` },
{ id: 'submodules-subtrees', t: 'Submodules vs Subtrees',
  b: `<ul><li><b>Submodule</b>: a pointer to a specific commit of another repo. Clone with <code>--recurse-submodules</code>; update with <code>git submodule update --init --recursive</code>. Easy to forget to update.</li><li><b>Subtree</b>: copies the other repo's files into a folder, with history merged in. Simpler for consumers, harder to push changes back.</li><li>Monorepos avoid both by keeping code together.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Git Concept Checklist',
  b: checklist('git', [
    ['Basics', [['add, commit, push', 'basics', 'Basics'], ['Objects, refs, HEAD, index', 'internals', 'Internals'], ['Branches', 'branches', 'Branches'], ['Remotes, fetch vs pull, forks, force-with-lease', 'remotes', 'Remotes'], ['Undo: restore, reset, revert, reflog', 'undo', 'Undo'], ['Stash and cherry-pick', 'stash', 'Stash']]],
    ['Intermediate', [['Merge vs rebase', 'merge-rebase', 'Merge vs Rebase'], ['Interactive rebase, squash, fixup, autosquash', 'interactive-rebase', 'Interactive Rebase'], ['Resolving conflicts', 'conflicts', 'Conflicts'], ['log, blame, bisect', 'history', 'History'], ['Tags, .gitignore, submodules', 'tags-ignore', 'Tags & Ignore'], ['Hooks and conventional commits', 'hooks', 'Hooks'], ['Pull requests and review', 'prs', 'PRs']]],
    ['Advanced', [['Worktrees, partial clone, sparse checkout, LFS', 'worktrees', 'Big Repos'], ['.gitattributes, line endings, aliases, rerere', 'attributes-config', 'Attributes'], ['Signed commits and tags', 'signing', 'Signing'], ['Removing secrets from history', 'rewrite-history', 'Rewrite History'], ['Submodules vs subtrees', 'submodules-subtrees', 'Submodules'], ['Branching strategies', 'branching-models', 'Branching']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
