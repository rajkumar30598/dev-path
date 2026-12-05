/* gap-cloud.js: lessons that complete docker, k8s, k8s-advanced, helm, argocd, cicd, aws-gcp, iac, observability, operations and finops (round 4 audit, Dec 2026). */
(function (D) {
function add(topic, lessons) { D[topic] = (D[topic] || []).concat(lessons); }
function C(s) { return '<pre><code>' + s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code></pre>'; }
/* ================================ DOCKER ================================ */
add('docker', [
{ after: 'intro', id: 'container-internals', t: 'How Containers Work: Namespaces, cgroups and Union Filesystems',
  b: `<p>A container is not a small virtual machine. It is a <b>normal Linux process</b> that the kernel isolates with three features: <b>namespaces</b> (what the process can see), <b>cgroups</b> (how much it can use) and a <b>layered filesystem</b> (what files it starts with). Knowing this explains most container behaviour: fast start, shared kernel, and files that vanish when the container is removed.</p>
<h3>Why containers at all</h3>
<ul><li>"Works on my machine" goes away: the image carries the exact OS packages, runtime and libraries.</li><li>Two apps that need different versions of Node or OpenSSL run side by side on one host.</li><li>They start in about a second and use far less memory than a VM, so you can run many per server.</li></ul>
<div class="tw"><table><tr><th></th><th>Bare metal</th><th>Virtual machine</th><th>Container</th></tr>
<tr><td>Isolation</td><td>Whole physical server</td><td>Own kernel on a hypervisor</td><td>Shared host kernel, isolated process</td></tr>
<tr><td>Start time</td><td>Minutes</td><td>Tens of seconds</td><td>About a second</td></tr>
<tr><td>Overhead</td><td>None</td><td>A full OS per VM</td><td>Very small</td></tr>
<tr><td>Security boundary</td><td>Strongest</td><td>Strong</td><td>Weaker (one kernel bug affects all)</td></tr></table></div>
<h3>Namespaces: what a process can see</h3>
<div class="tw"><table><tr><th>Namespace</th><th>Gives the container its own...</th></tr>
<tr><td>pid</td><td>Process list. Your app is PID 1 inside.</td></tr>
<tr><td>net</td><td>Network interfaces, IP address, ports, routing table.</td></tr>
<tr><td>mnt</td><td>Mount table, so it sees its own root filesystem.</td></tr>
<tr><td>uts</td><td>Hostname.</td></tr>
<tr><td>ipc</td><td>Shared memory and message queues.</td></tr>
<tr><td>user</td><td>User IDs: root inside can map to an unprivileged user outside (rootless mode).</td></tr>
<tr><td>cgroup</td><td>View of its own cgroup tree.</td></tr></table></div>
<h3>cgroups: how much it can use</h3>
<p>Control groups (cgroup v2 on modern distros) limit and count CPU, memory, disk I/O and the number of processes. <code>--memory</code>, <code>--cpus</code> and <code>--pids-limit</code> simply write cgroup files. When a container goes over its memory limit, the kernel OOM killer stops it (exit code 137).</p>
${C(`docker run --rm --memory 256m --cpus 0.5 alpine cat /sys/fs/cgroup/memory.max
# 268435456   (256 MiB, written by Docker into the container's cgroup)
docker run --rm alpine ps      # only the container's own processes, ps is PID 1`)}
<h3>Union filesystem and the ephemeral container layer</h3>
<p>An image is a stack of read-only layers. When a container starts, a storage driver (overlayfs on Linux) stacks a thin <b>writable layer</b> on top. Reading a file looks down through the layers; changing one copies it up into the writable layer first (<b>copy-on-write</b>). Many containers share the same image layers on disk.</p>
<p>The writable layer is deleted with the container. That is why data must live in a <a href="#docker-volumes">volume</a>. <code>docker diff &lt;container&gt;</code> lists what a container changed. Docker Engine 29 uses the containerd image store by default on new installs; <code>docker info</code> shows which storage driver you have.</p>
<h3>Docker on Mac and Windows</h3>
<p>Containers need a Linux kernel. Docker Desktop on macOS and Windows runs a small Linux VM (on Windows usually through WSL 2) and your containers run inside it. On a Linux server you install Docker Engine directly and there is no VM.</p>
<div class="life"><b>Real-life example</b><p>A flat in an apartment block: each flat has its own door, rooms and meters (namespaces and cgroups), but all share the same foundations and water pipes (the kernel). A VM is a separate house with its own foundations.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Treating containers as a strong security boundary for untrusted code. Use VMs, gVisor or Kata Containers for that.</li><li>Writing uploads or a database into the container filesystem, then losing them on the next deploy.</li><li>Not setting memory limits, so one leaky container starves the whole host.</li></ul></div>` },

{ after: 'registries', id: 'registries-deep', t: 'Container Registries and Using Third-Party Images',
  b: `<p>A <b>registry</b> stores and serves images. Every image name includes its registry: <code>ghcr.io/acme/api:1.4.0</code>. If you leave it out, Docker assumes Docker Hub (<code>docker.io/library/</code> for official images).</p>
<div class="tw"><table><tr><th>Registry</th><th>Image name looks like</th><th>Log in with</th></tr>
<tr><td>Docker Hub</td><td><code>docker.io/acme/api</code></td><td><code>docker login</code></td></tr>
<tr><td>GitHub (GHCR)</td><td><code>ghcr.io/acme/api</code></td><td>A token with <code>packages</code> scope, or <code>GITHUB_TOKEN</code> in Actions</td></tr>
<tr><td>Amazon ECR</td><td><code>123456789012.dkr.ecr.eu-west-1.amazonaws.com/api</code></td><td><code>aws ecr get-login-password</code></td></tr>
<tr><td>Google Artifact Registry</td><td><code>europe-west1-docker.pkg.dev/proj/repo/api</code></td><td><code>gcloud auth configure-docker</code></td></tr>
<tr><td>Azure ACR</td><td><code>acme.azurecr.io/api</code></td><td><code>az acr login --name acme</code></td></tr>
<tr><td>Self-hosted</td><td>Harbor, Quay, GitLab, Nexus, Artifactory</td><td>Depends on the product</td></tr></table></div>
${C(`# ECR: the password is a short-lived token from IAM
aws ecr get-login-password --region eu-west-1 \\
  | docker login --username AWS --password-stdin 123456789012.dkr.ecr.eu-west-1.amazonaws.com

# GHCR from a script: never put the token on the command line
echo "$GHCR_TOKEN" | docker login ghcr.io -u my-user --password-stdin`)}
<p>Google's old Container Registry (<code>gcr.io</code>) was retired in 2025; use Artifact Registry. Credential helpers (<code>credHelpers</code> in <code>~/.docker/config.json</code>) fetch fresh cloud tokens for you, so passwords are not stored in plain text.</p>
<h3>Features worth turning on</h3>
<ul><li><b>Immutable tags</b>: a pushed tag like <code>1.4.0</code> can never be overwritten (ECR, ACR, Harbor and Artifact Registry support this).</li><li><b>Lifecycle / cleanup policies</b>: delete untagged images and keep only the last N builds, or storage grows forever.</li><li><b>Vulnerability scanning</b> on push, and replication to other regions for faster pulls.</li><li><b>Pull-through cache / mirror</b>: your registry caches public images (ECR pull-through cache, ACR cache rules, Harbor proxy projects). This avoids Docker Hub pull rate limits (anonymous pulls are limited most) and keeps builds working when the public registry is down.</li></ul>
<h3>Using third-party images safely</h3>
<ol class="flow"><li><span>Prefer <b>Docker Official Images</b> or Verified Publisher images, and check they are still updated.</span></li><li><span>Pin a version tag, and for production a digest: <code>FROM node:24-alpine@sha256:…</code>. Let Renovate or Dependabot bump it.</span></li><li><span>Scan it (Trivy, Docker Scout, Grype) and check signatures when the publisher signs (<code>cosign verify</code>).</span></li><li><span>Copy approved images into your own registry and pull only from there (enforce with admission policy in Kubernetes).</span></li></ol>
${C(`# A private registry for a lab or air-gapped network
docker run -d -p 5000:5000 --name registry -v registry-data:/var/lib/registry registry:3
docker tag api:dev localhost:5000/api:dev
docker push localhost:5000/api:dev`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Anonymous pulls from Docker Hub on shared CI runners, then random "toomanyrequests" failures.</li><li>Re-pushing the same tag with different content, so two servers run different code under one name.</li><li>Pulling <code>someuser/postgres-fast</code> from an unknown account: it may contain a crypto miner.</li></ul></div>` },

{ after: 'registries-deep', id: 'buildx-platforms', t: 'buildx Builders and Multi-Platform Images',
  b: `<p><code>docker build</code> is really <b>buildx</b>, the client for the BuildKit build engine. buildx adds <b>builders</b> (where builds run) and <b>multi-platform</b> output, which matters now that ARM servers (AWS Graviton, Azure Cobalt, Google Axion) and Apple Silicon laptops are everywhere.</p>
<h3>Builders and drivers</h3>
<div class="tw"><table><tr><th>Driver</th><th>Use</th></tr>
<tr><td><code>docker</code></td><td>The default builder inside the Docker daemon. Simple, images land directly in <code>docker images</code>.</td></tr>
<tr><td><code>docker-container</code></td><td>BuildKit in its own container: all cache exporters, newest features, multi-node builds.</td></tr>
<tr><td><code>kubernetes</code></td><td>BuildKit pods in a cluster: shared builders for a team or CI.</td></tr>
<tr><td><code>remote</code></td><td>Connect to a BuildKit daemon you run yourself (or a cloud build service).</td></tr></table></div>
${C(`docker buildx create --name multi --driver docker-container --use --bootstrap
docker buildx ls                           # builders, nodes and supported platforms
docker buildx build --platform linux/amd64,linux/arm64 \\
  -t ghcr.io/acme/api:1.4.0 --push .
docker buildx imagetools inspect ghcr.io/acme/api:1.4.0   # shows one manifest per platform`)}
<p>A multi-platform image is an <b>image index</b> (manifest list): one tag that points to an amd64 image and an arm64 image. Each machine pulls the one that matches it. With the containerd image store (default on new Docker 29 installs) you can also <code>--load</code> multi-platform images locally; with older setups you had to <code>--push</code>.</p>
<h3>Three ways to build for another CPU</h3>
<ul><li><b>Emulation (QEMU)</b>: easiest, nothing changes in the Dockerfile, but compiling under emulation can be 5 to 20 times slower. Docker Desktop has it built in; on Linux run <code>docker run --privileged --rm tonistiigi/binfmt --install all</code>.</li><li><b>Cross-compilation</b>: run the compiler natively on the build machine and ask it to produce code for the target. Fast, best for Go, Rust, .NET and Java.</li><li><b>Native nodes</b>: add an ARM machine to the builder (<code>docker buildx create --append --name multi ssh://user@arm-host</code>) or use ARM CI runners.</li></ul>
${C(`# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:1.25 AS build
ARG TARGETOS TARGETARCH
WORKDIR /src
COPY . .
RUN --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/api /api
ENTRYPOINT ["/api"]`)}
<p><code>BUILDPLATFORM</code> is the machine doing the build; <code>TARGETPLATFORM</code>, <code>TARGETOS</code> and <code>TARGETARCH</code> describe the image being produced. BuildKit sets them for you.</p>
<h3>Outputs and attestations</h3>
<ul><li><code>--push</code> to a registry, <code>--load</code> into the local image store, <code>--output type=local,dest=./out</code> to get files (for example a compiled binary) without making an image.</li><li><code>--sbom=true --provenance=mode=max</code> attach an SBOM and build provenance to the image, which supply-chain tools and policies can verify.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Building on an M-series Mac and pushing an arm64-only image; the amd64 server fails with <code>exec format error</code>.</li><li>Native npm or Python modules compiled for the wrong CPU because <code>node_modules</code> was copied from the host.</li><li>Emulating a full C++ build in CI and wondering why it takes an hour. Cross-compile or use native runners.</li></ul></div>` },

{ after: 'compose-deep', id: 'dev-workflow', t: 'Developer Experience: Compose Watch, Profiles, Debugging and Tests',
  b: `<p>Containers are not only for production. A good local setup lets a new teammate run <code>docker compose up</code> and get the whole stack, with code changes showing up in seconds, a debugger attached and tests that use real services.</p>
<h3>Hot reload with Compose Watch</h3>
<p>The <code>develop.watch</code> section tells Compose what to do when files change. It works on macOS and Windows without slow bind mounts, because it copies only the changed files into the container.</p>
${C(`services:
  api:
    build: ./api
    command: ["node", "--watch", "--inspect=0.0.0.0:9229", "src/server.js"]
    ports: ["3000:3000", "127.0.0.1:9229:9229"]
    develop:
      watch:
        - action: sync            # copy changed files in; node --watch restarts
          path: ./api/src
          target: /app/src
        - action: rebuild         # dependencies changed: rebuild the image
          path: ./api/package-lock.json
        - action: sync+restart    # config file: copy it and restart the container
          path: ./api/config
          target: /app/config
  db:
    image: postgres:17
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  adminer:
    image: adminer
    profiles: [tools]             # only starts when the tools profile is on
    ports: ["8081:8080"]`)}
${C(`docker compose up --watch                 # start and watch in one terminal
docker compose --profile tools up -d      # also start adminer
COMPOSE_PROFILES=tools docker compose up -d
docker compose up -d --wait               # return only when services are healthy (good for CI)`)}
<h3>Splitting big projects</h3>
<p>A top-level <code>include:</code> pulls in other Compose files (for example a shared <code>observability.yaml</code>) with their own relative paths, so each team owns its part. Override files (<code>compose.override.yaml</code>) stay useful for personal tweaks.</p>
<h3>Debugging inside a container</h3>
<ul><li>Expose the debugger port only on localhost (<code>127.0.0.1:9229:9229</code>) and attach from your editor. Java uses JDWP on 5005, Python <code>debugpy</code> on 5678.</li><li><b>Dev Containers</b> (<code>.devcontainer/devcontainer.json</code>) run your whole editor toolchain in a container, so everyone has the same tools.</li></ul>
<h3>Tests with real dependencies</h3>
<ul><li>Run tests in the same image as production: <code>docker compose run --rm api npm test</code>.</li><li><b>Testcontainers</b> (Java, Node, Go, .NET, Python) starts a throwaway Postgres, Kafka or Redis from inside the test code and removes it afterwards, so integration tests do not depend on a shared server.</li><li>In CI: <code>docker compose up -d --wait</code>, run end-to-end tests, then <code>docker compose down -v</code> to delete volumes.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Bind-mounting the whole project, including <code>node_modules</code> built for macOS, into a Linux container. Use watch sync, or keep <code>node_modules</code> in the image.</li><li>Publishing the debug port on all interfaces, or leaving <code>--inspect</code> in the production command.</li><li>Tests that pass only because a teammate's local database already had the right data.</li></ul></div>` },

{ after: 'hardening', id: 'engine-contexts-rootless', t: 'Docker Engine, Contexts and Rootless Mode',
  b: `<h3>What runs when you type a docker command</h3>
<ol class="flow"><li><span>The <code>docker</code> CLI sends a REST call to the daemon over a socket (<code>/var/run/docker.sock</code>).</span></li><li><span><code>dockerd</code> handles images, networks and volumes.</span></li><li><span><b>containerd</b> manages the container lifecycle and image storage.</span></li><li><span><b>runc</b> creates the actual process with namespaces and cgroups.</span></li></ol>
<p>Anyone who can talk to that socket controls the daemon, and the daemon runs as root. Adding a user to the <code>docker</code> group is therefore the same as giving them root on the machine.</p>
<h3>Docker Desktop vs Docker Engine</h3>
<ul><li><b>Docker Engine</b>: the open-source daemon you install on Linux servers from Docker's apt/dnf repository. The <code>get.docker.com</code> script is fine for a lab, not for production servers you need to manage.</li><li><b>Docker Desktop</b>: a Linux VM plus GUI, Compose, Kubernetes and extras for macOS, Windows and Linux desktops. It needs a paid subscription in larger companies (more than 250 employees or more than 10 million USD revenue). Alternatives: Rancher Desktop, Podman Desktop, OrbStack, Colima.</li></ul>
<h3>Contexts: one CLI, many engines</h3>
<p>A <b>context</b> stores where the CLI should send commands. Switch between your laptop, a remote server over SSH and a CI builder without exporting variables.</p>
${C(`docker context create staging --docker "host=ssh://deploy@staging.example.com"
docker context ls
docker context use staging          # every command now runs on the staging server
docker ps
docker --context default ps         # one command against your local engine
docker context use default
DOCKER_CONTEXT=staging docker compose up -d   # handy in scripts`)}
<p>The SSH context uses your normal SSH keys and needs Docker installed on the remote host. <code>DOCKER_HOST</code> still works and overrides the context.</p>
<h3>Rootless mode</h3>
<p>In rootless mode the daemon <b>and</b> the containers run as a normal user, using user namespaces. A container escape then lands in an unprivileged account instead of root.</p>
${C(`# Ubuntu/Debian: package docker-ce-rootless-extras, plus uidmap
dockerd-rootless-setuptool.sh install
systemctl --user enable --now docker
export DOCKER_HOST=unix://$XDG_RUNTIME_DIR/docker.sock
docker context use rootless          # the setup tool creates this context`)}
<ul><li>Needs ranges in <code>/etc/subuid</code> and <code>/etc/subgid</code> for the user.</li><li>Ports below 1024 need <code>net.ipv4.ip_unprivileged_port_start</code> lowered, or publish on 8080 and put a proxy in front.</li><li>Resource limits need cgroup v2 with systemd delegation; some storage drivers and AppArmor features are limited. Check the docs for your distro.</li></ul>
<p>A middle ground is <code>"userns-remap": "default"</code> in <code>/etc/docker/daemon.json</code>: the daemon still runs as root, but root inside containers maps to an unprivileged user on the host. Podman is rootless by default.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Running <code>docker</code> commands on the wrong server because a context was left switched. Show the context in your shell prompt.</li><li>Exposing the daemon on TCP port 2375 without TLS: anyone on the network becomes root.</li><li>Expecting rootless mode to fix an image that needs root; fix the image to run as a normal user instead.</li></ul></div>` },

{ after: 'alternatives', id: 'orchestrators', t: 'Deploying Containers: Compose, Swarm, Nomad, Kubernetes and PaaS',
  b: `<p>Building an image is half the job; something must run it, restart it when it crashes, roll out new versions and route traffic. Choose the simplest option that meets your needs.</p>
<div class="tw"><table><tr><th>Option</th><th>Good for</th><th>Trade-off</th></tr>
<tr><td>Compose on one VM</td><td>Small internal tools, prototypes</td><td>One machine: no failover; you patch the VM</td></tr>
<tr><td>Docker Swarm mode</td><td>Small clusters, teams who know Compose</td><td>Built into Docker and simple, but a small ecosystem</td></tr>
<tr><td>HashiCorp Nomad</td><td>Mixed workloads: containers, plain binaries, Java</td><td>Simpler than Kubernetes; smaller community, BSL licence</td></tr>
<tr><td>Kubernetes (EKS, AKS, GKE)</td><td>Many services, many teams, need for portability</td><td>Most powerful and most to learn and operate</td></tr>
<tr><td>Serverless containers (Cloud Run, Azure Container Apps, ECS on Fargate)</td><td>Web apps and APIs without managing nodes</td><td>Less control; limits on long tasks and networking</td></tr>
<tr><td>PaaS (Heroku, Render, Fly.io, Railway)</td><td>Startups, side projects</td><td>Fastest start; cost and lock-in grow with scale</td></tr></table></div>
<h3>Docker Swarm in five commands</h3>
${C(`docker swarm init                              # this node becomes a manager
docker swarm join-token worker                 # prints the join command for other nodes
docker stack deploy -c compose.yaml shop       # deploy a Compose file as a stack
docker service ls
docker service scale shop_api=4
docker service update --image ghcr.io/acme/api:1.5.0 shop_api   # rolling update`)}
<p>Swarm reads the <code>deploy:</code> section of Compose files (replicas, update_config, resources). Secrets are encrypted in the Raft log and mounted as files. It is still maintained but sees little new development, so most teams that outgrow one host choose Kubernetes or a managed service.</p>
<h3>How to choose</h3>
<ol class="flow"><li><span>One or two services, small team: a PaaS or serverless containers.</span></li><li><span>Many services, platform team, need for policies and GitOps: managed Kubernetes.</span></li><li><span>Already on AWS and want less to learn: ECS on Fargate.</span></li><li><span>On-premises or edge with few people: k3s, Nomad or Swarm.</span></li></ol>
<p>Whatever you pick, keep images standard (OCI), configuration in environment variables, and logs on stdout. Then moving between platforms is a deployment change, not a rewrite.</p>
<div class="life"><b>Real-life example</b><p>A three-person startup ran 4 services on Cloud Run for two years. When they reached 40 services and a platform team, they moved to GKE in a few weeks, because the same images and environment variables worked unchanged.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Starting with self-managed Kubernetes for a single web app.</li><li>Running production on <code>docker compose up</code> on one VM with no restart policy, backups or monitoring.</li></ul></div>` },
]);
/* ================================ KUBERNETES ================================ */
add('k8s', [
{ after: 'intro', id: 'setup-clusters', t: 'Setting Up Kubernetes: Local Clusters, Managed or Self-Managed',
  b: `<p>Before you can deploy anything you need a cluster. There are three choices: a <b>local cluster</b> on your laptop for learning and testing, a <b>managed cluster</b> from a cloud provider for production, or a <b>self-managed</b> cluster that you install and upgrade yourself.</p>
<h3>Local clusters</h3>
<div class="tw"><table><tr><th>Tool</th><th>How it works</th><th>Best for</th></tr>
<tr><td>kind</td><td>Each node is a Docker container</td><td>CI and multi-node tests; very fast to create and delete</td></tr>
<tr><td>minikube</td><td>A VM or container with add-ons (ingress, dashboard)</td><td>Learning, trying add-ons</td></tr>
<tr><td>k3d / k3s</td><td>Lightweight k3s distribution, in Docker or on a small VM</td><td>Laptops, Raspberry Pi, edge</td></tr>
<tr><td>Docker Desktop, Rancher Desktop, OrbStack</td><td>One-click single-node cluster</td><td>Quick local runs</td></tr></table></div>
${C(`# kind-3nodes.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker`)}
${C(`kind create cluster --name dev --config kind-3nodes.yaml
kind load docker-image shop-api:dev --name dev       # use a local image without a registry
kubectl create deployment hello --image=nginx:1.29 --replicas=2
kubectl expose deployment hello --port=80
kubectl port-forward svc/hello 8080:80                # open http://localhost:8080
kind delete cluster --name dev`)}
<h3>Managed clusters (EKS, AKS, GKE)</h3>
<p>The provider runs the <b>control plane</b> (API server, etcd, scheduler) for you: high availability, backups of etcd and version upgrades with one command. You still choose and pay for worker nodes (node groups / node pools), install add-ons, and upgrade at least once a year because each Kubernetes minor version gets about 14 months of support. EKS and GKE charge a small fee per cluster hour; AKS has a free control-plane tier and a paid tier with an uptime SLA. Fully managed modes (GKE Autopilot, EKS Auto Mode, AKS Automatic) also manage the nodes.</p>
<h3>Self-managed with kubeadm</h3>
${C(`# on the first control-plane node
sudo kubeadm init --pod-network-cidr=10.244.0.0/16
mkdir -p $HOME/.kube && sudo cp /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl apply -f <your-cni-manifest.yaml>        # Calico, Cilium or Flannel: nodes stay NotReady until a CNI runs
kubeadm token create --print-join-command        # run the printed command on each worker`)}
<p>You now own etcd backups, certificates (they expire after a year unless renewed by upgrades), OS patching and every upgrade. Distributions such as k3s, RKE2, Talos Linux and OpenShift package these pieces for you.</p>
<h3>Adding and removing worker nodes safely</h3>
${C(`kubectl cordon node-7                     # no new pods here
kubectl drain node-7 --ignore-daemonsets --delete-emptydir-data   # move pods away, respecting PDBs
# patch, replace or delete the machine, then:
kubectl uncordon node-7`)}
<div class="life"><b>Real-life example</b><p>Most companies use kind in CI to test Helm charts, a managed service in production, and self-managed k3s only in factories or shops where the hardware sits on site without a cloud connection.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Self-managing production clusters with one person who knows how; when they leave, nobody can upgrade.</li><li>Staying on an unsupported version until the provider forces an upgrade (or charges extended-support fees).</li><li>Deleting a node VM without draining it first.</li></ul></div>` },

{ after: 'deployments', id: 'workload-objects', t: 'ReplicaSets, DaemonSets and How Controllers Own Pods',
  b: `<p>Kubernetes is built from <b>controllers</b>: small loops that watch the desired state you wrote and keep changing the real state until they match. Workload objects are layered, and each layer is owned by the one above it.</p>
<h3>Deployment → ReplicaSet → Pod</h3>
<p>A <b>ReplicaSet</b> keeps exactly N copies of one Pod template running. A Deployment does not create Pods itself: it creates a ReplicaSet for each version of the template. During a rollout it scales the new ReplicaSet up and the old one down. Old ReplicaSets stay at 0 replicas so <code>kubectl rollout undo</code> can scale them back up (<code>revisionHistoryLimit</code>, default 10).</p>
${C(`kubectl get rs -l app=api
# NAME             DESIRED   CURRENT   READY
# api-6d4f9c7b8    3         3         3     <- current version
# api-5b8c6d9f4    0         0         0     <- previous version, kept for rollback
kubectl get pod api-6d4f9c7b8-x2kq9 -o jsonpath='{.metadata.ownerReferences[0].kind}'
# ReplicaSet`)}
<p>The random part of the name is the <code>pod-template-hash</code> label. Never create ReplicaSets yourself; use a Deployment.</p>
<h3>Owner references and garbage collection</h3>
<p>Each child has an <code>ownerReferences</code> entry. Delete a Deployment and the garbage collector deletes its ReplicaSets and Pods. <code>kubectl delete deploy api --cascade=orphan</code> leaves the children running (useful when moving objects under another tool).</p>
<h3>The workload family</h3>
<div class="tw"><table><tr><th>Kind</th><th>Use it for</th></tr>
<tr><td>Deployment</td><td>Stateless apps: APIs, web front ends, workers</td></tr>
<tr><td>ReplicaSet</td><td>Created by Deployments; not used directly</td></tr>
<tr><td>StatefulSet</td><td>Stable names and own disk per replica: databases, Kafka</td></tr>
<tr><td>DaemonSet</td><td>One Pod on every (or selected) node: log agents, node exporters, CNI and CSI plugins</td></tr>
<tr><td>Job / CronJob</td><td>Run to completion, once or on a schedule</td></tr>
<tr><td>Bare Pod</td><td>Quick tests only: nothing recreates it if the node dies</td></tr></table></div>
${C(`apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-logs
  namespace: logging
spec:
  selector:
    matchLabels: { app: node-logs }
  updateStrategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 1 }
  template:
    metadata:
      labels: { app: node-logs }
    spec:
      tolerations:                       # also run on control-plane nodes
        - key: node-role.kubernetes.io/control-plane
          operator: Exists
          effect: NoSchedule
      containers:
        - name: fluent-bit
          image: fluent/fluent-bit:4.0
          volumeMounts:
            - { name: varlog, mountPath: /var/log, readOnly: true }
      volumes:
        - name: varlog
          hostPath: { path: /var/log }`)}
<p>A DaemonSet adds a Pod automatically when a node joins and removes it when the node leaves. Use <code>nodeSelector</code> to limit it to some nodes (for example only GPU nodes for a GPU driver).</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Editing a ReplicaSet created by a Deployment; the Deployment overwrites your change.</li><li>Changing a Deployment's <code>selector</code>: it is immutable after creation.</li><li>Running a log agent as a Deployment with 3 replicas instead of a DaemonSet, so most nodes have none.</li></ul></div>` },

{ after: 'service-types', id: 'endpointslices', t: 'How Services Really Work: EndpointSlices, kube-proxy and Traffic Policies',
  b: `<p>A Service is just a stable name and virtual IP. Three pieces make traffic actually reach Pods.</p>
<ol class="flow"><li><span>The <b>EndpointSlice controller</b> watches Pods that match the Service selector and writes their IPs and readiness into <b>EndpointSlice</b> objects (up to 100 endpoints each, so huge Services are split into many slices).</span></li><li><span><b>kube-proxy</b> on every node watches EndpointSlices and programs packet rules (iptables or nftables) that rewrite the Service IP to one Pod IP.</span></li><li><span><b>CoreDNS</b> answers the Service name with the Service IP (or with Pod IPs for a headless Service).</span></li></ol>
${C(`kubectl get endpointslices -l kubernetes.io/service-name=api -o wide
# NAME        ADDRESSTYPE   PORTS   ENDPOINTS                     AGE
# api-7xk2p   IPv4          8080    10.244.1.12,10.244.2.31 + 1   3d
kubectl describe endpointslice api-7xk2p   # shows ready / serving / terminating per Pod`)}
<p>The old <code>Endpoints</code> object is deprecated since Kubernetes 1.33; tools and scripts should read EndpointSlices. A Pod appears as <b>ready</b> only after its readiness probe passes, and becomes <b>terminating</b> when it is shutting down, which is why readiness probes and graceful shutdown matter for zero-downtime deploys.</p>
<h3>kube-proxy modes</h3>
<ul><li><b>iptables</b>: the long-time default on Linux.</li><li><b>nftables</b>: the modern replacement, stable since 1.33, scales better with many Services.</li><li><b>ipvs</b>: older high-scale mode, now deprecated in favour of nftables.</li><li>Some CNIs (Cilium, Calico eBPF) replace kube-proxy completely with eBPF programs.</li></ul>
<h3>Traffic policies you will meet</h3>
<div class="tw"><table><tr><th>Field</th><th>Effect</th></tr>
<tr><td><code>externalTrafficPolicy: Local</code></td><td>LoadBalancer/NodePort traffic only goes to Pods on the node that received it. Keeps the real client IP; nodes without Pods fail the load balancer health check.</td></tr>
<tr><td><code>internalTrafficPolicy: Local</code></td><td>In-cluster callers only reach Pods on their own node (for node-local agents).</td></tr>
<tr><td><code>trafficDistribution: PreferClose</code></td><td>Prefer endpoints in the caller's zone: lower latency and lower cross-zone data costs.</td></tr>
<tr><td><code>sessionAffinity: ClientIP</code></td><td>Same client IP goes to the same Pod (simple stickiness).</td></tr></table></div>
<h3>Services without a selector</h3>
<p>To give an outside database a cluster name, create a Service without a selector and write an EndpointSlice yourself (label <code>kubernetes.io/service-name</code>), or use <code>type: ExternalName</code> to return a DNS CNAME.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>"Service has no endpoints": the selector does not match the Pod labels, or every Pod is failing readiness. Check the EndpointSlice first.</li><li>Expecting a ClusterIP to answer <code>ping</code>; it is a virtual IP that only exists in packet rules for its ports.</li><li>Long-lived connections (gRPC, HTTP/2) stick to one Pod, so new Pods get no load. Balance per request on the client side or with a mesh.</li></ul></div>` },

{ after: 'storage', id: 'storage-deep', t: 'PersistentVolumes, StorageClasses, CSI and Snapshots',
  b: `<p>Pods are temporary; data must outlive them. Kubernetes separates <b>asking for storage</b> (a PersistentVolumeClaim, written by app teams) from <b>providing storage</b> (a PersistentVolume, created by a driver).</p>
<div class="tw"><table><tr><th>Object</th><th>What it is</th></tr>
<tr><td>PersistentVolumeClaim (PVC)</td><td>"I need 20 GiB of fast disk, mounted by one node." Namespaced.</td></tr>
<tr><td>PersistentVolume (PV)</td><td>A real disk or file share. Cluster-wide. Usually created automatically.</td></tr>
<tr><td>StorageClass</td><td>A recipe for creating PVs: which driver, disk type, reclaim policy.</td></tr>
<tr><td>CSI driver</td><td>The plugin that talks to the storage system (EBS, Azure Disk, GCE PD, EFS, Azure Files, Ceph, NetApp...).</td></tr>
<tr><td>VolumeSnapshot</td><td>A point-in-time copy of a PVC, made by the CSI driver.</td></tr></table></div>
${C(`apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-ssd
provisioner: ebs.csi.aws.com          # disk.csi.azure.com, pd.csi.storage.gke.io ...
parameters:
  type: gp3
reclaimPolicy: Retain                 # keep the disk if the PVC is deleted
volumeBindingMode: WaitForFirstConsumer
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: orders-db
spec:
  accessModes: ["ReadWriteOnce"]
  storageClassName: fast-ssd
  resources:
    requests:
      storage: 20Gi`)}
<h3>Settings that matter</h3>
<ul><li><b>Dynamic provisioning</b>: a PVC that names a StorageClass makes the driver create a disk and a PV. The class marked <code>storageclass.kubernetes.io/is-default-class: "true"</code> is used when none is named.</li><li><b>WaitForFirstConsumer</b>: create the disk only after the Pod is scheduled, in the same zone as the node. With <code>Immediate</code>, a disk can end up in a zone where the Pod cannot run.</li><li><b>Access modes</b>: <code>ReadWriteOnce</code> (one node), <code>ReadWriteOncePod</code> (exactly one Pod), <code>ReadOnlyMany</code>, <code>ReadWriteMany</code> (needs a file system such as EFS, Azure Files or NFS; block disks cannot do it).</li><li><b>Reclaim policy</b>: <code>Delete</code> removes the disk with the PVC; <code>Retain</code> keeps it for manual recovery. Use Retain for anything precious.</li><li><b>Expansion</b>: raise <code>spec.resources.requests.storage</code> on the PVC; shrinking is not possible.</li></ul>
<h3>Snapshots and restore</h3>
${C(`apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: orders-db-before-upgrade
spec:
  volumeSnapshotClassName: csi-snapclass
  source:
    persistentVolumeClaimName: orders-db
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: orders-db-restored
spec:
  storageClassName: fast-ssd
  accessModes: ["ReadWriteOnce"]
  resources: { requests: { storage: 20Gi } }
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: orders-db-before-upgrade`)}
<p>Snapshots need the snapshot CRDs and controller installed (managed clusters often include them). A disk snapshot of a running database is crash-consistent only; for real backups also use the database's own tools or an operator, and tools like Velero for whole namespaces.</p>
<p>StatefulSets use <code>volumeClaimTemplates</code> to give each replica its own PVC (<code>data-db-0</code>, <code>data-db-1</code>), and <code>persistentVolumeClaimRetentionPolicy</code> decides whether those PVCs are deleted when the StatefulSet shrinks or is deleted.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>A Deployment with a ReadWriteOnce PVC and a rolling update: the new Pod lands on another node and hangs with a "Multi-Attach error". Use <code>strategy: Recreate</code> or a StatefulSet.</li><li>Default reclaim policy <code>Delete</code> on a production database volume, then deleting the namespace.</li><li>Treating snapshots stored in the same account and region as your only backup.</li></ul></div>` },

{ after: 'init-sidecar', id: 'native-sidecars', t: 'Native Sidecar Containers and Init Containers in Depth',
  b: `<p>For years a "sidecar" was just a second container in the Pod, with no guaranteed start or stop order. That caused real bugs: the app started before the proxy was ready, logs from the last seconds were lost, and Jobs never finished because the sidecar kept running. <b>Native sidecars</b>, stable since Kubernetes 1.33, fix this.</p>
<h3>How to declare one</h3>
<p>A native sidecar is an entry in <code>initContainers</code> with <code>restartPolicy: Always</code>. Kubernetes starts it in order with the other init containers, but does not wait for it to exit; it keeps running for the whole life of the Pod.</p>
${C(`apiVersion: v1
kind: Pod
metadata:
  name: api
spec:
  initContainers:
    - name: wait-for-db                 # classic init container: must exit 0
      image: busybox:1.37
      command: ["sh", "-c", "until nc -z postgres 5432; do sleep 2; done"]
    - name: otel-agent                  # native sidecar
      image: otel/opentelemetry-collector-contrib:0.120.0
      restartPolicy: Always
      startupProbe:                     # app containers wait until this passes
        httpGet: { path: /, port: 13133 }
  containers:
    - name: api
      image: ghcr.io/acme/api:1.4.0`)}
<h3>The order of events</h3>
<ol class="flow"><li><span>Init containers run one by one. A classic one must finish successfully before the next starts.</span></li><li><span>A sidecar (restartPolicy Always) starts, and the next step waits only until it is started (or its startup probe passes).</span></li><li><span>App containers start.</span></li><li><span>On shutdown, app containers stop first; sidecars stop afterwards, in reverse order. The log shipper sees the app's last lines.</span></li><li><span>In a Job, the Pod completes when the app containers exit, even though the sidecar was still running.</span></li></ol>
<h3>Good uses</h3>
<ul><li>Init containers: wait for a dependency, render a config file, fix volume permissions, download a model or data file.</li><li>Sidecars: service mesh proxies, log and telemetry agents, secret-refresh agents (Vault Agent), Cloud SQL / database auth proxies.</li></ul>
<p>Sidecars restart on their own if they crash, take part in probes, and their resource requests are added to the Pod's total, so the scheduler reserves room for them.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Running database migrations in an init container of every replica at the same time without a lock; run one migration Job instead.</li><li>Putting a long-running proxy in <code>containers</code> of a Job and wondering why the Job never completes.</li><li>Forgetting that a failing classic init container blocks the Pod forever (<code>Init:CrashLoopBackOff</code>); read its logs with <code>kubectl logs pod/api -c wait-for-db</code>.</li></ul></div>` },

{ after: 'rollouts', id: 'deploy-patterns', t: 'Blue-Green and Canary Deployments on Kubernetes',
  b: `<p>A Deployment's rolling update is good enough for most releases. When a bad version would be expensive, use <b>blue-green</b> (switch all traffic at once, switch back instantly) or <b>canary</b> (send a small share of traffic first and watch the numbers). The ideas are explained in <a href="#cicd-strategies">Deployment Strategies</a>; this lesson shows the Kubernetes mechanics.</p>
<h3>Tune the rolling update first</h3>
${C(`spec:
  minReadySeconds: 10          # a Pod must stay ready 10 s before it counts
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 25%            # extra Pods allowed during the rollout
      maxUnavailable: 0        # never go below the desired count`)}
<h3>Blue-green with two Deployments and one Service</h3>
<p>Run <code>api-blue</code> (current) and <code>api-green</code> (new), labelled <code>version: blue</code> and <code>version: green</code>. The Service selector decides who gets traffic.</p>
${C(`kubectl apply -f api-green.yaml
kubectl rollout status deploy/api-green
# smoke-test green through its own test Service, then switch:
kubectl patch service api -p '{"spec":{"selector":{"app":"api","version":"green"}}}'
# problem? switch back in one second:
kubectl patch service api -p '{"spec":{"selector":{"app":"api","version":"blue"}}}'`)}
<p>Cost: double the Pods during the switch. Database changes must work with both versions (expand first, contract later).</p>
<h3>Canary options</h3>
<ul><li><b>Replica ratio</b>: 9 stable Pods and 1 canary Pod behind one Service gives about 10%. Crude: you cannot send 1%, and the ratio changes with autoscaling.</li><li><b>Gateway API weights</b>: an HTTPRoute with two <code>backendRefs</code> and weights 95/5 gives exact percentages (see <a href="#k8s-gateway-api">Gateway API</a>). A service mesh can do the same and also split by header.</li><li><b>Argo Rollouts or Flagger</b>: controllers that change the weights step by step and roll back automatically when metrics break.</li></ul>
${C(`apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
spec:
  replicas: 10
  selector:
    matchLabels: { app: api }
  template:            # same Pod template as a Deployment
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/acme/api:1.5.0
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: { duration: 10m }
        - analysis:
            templates:
              - templateName: error-rate-below-1pct
        - setWeight: 50
        - pause: {}     # wait for a human to promote`)}
<div class="mistake"><b>Common mistakes</b><ul><li>A canary with no metrics to judge it. Decide in advance: error rate, p95 latency, business numbers.</li><li>Sticky sessions or caches that keep a user bouncing between versions.</li><li>Blue-green with a schema change only the new version understands, so switching back breaks.</li></ul></div>` },

{ after: 'ingress-tls', id: 'cert-dns', t: 'cert-manager and ExternalDNS in Practice',
  b: `<p>Two add-ons remove most manual work from exposing a service: <b>cert-manager</b> gets and renews TLS certificates, and <b>ExternalDNS</b> creates DNS records. Together, adding one hostname to an Ingress or HTTPRoute gives you a working HTTPS URL in a few minutes.</p>
<h3>cert-manager: Issuer, Certificate, Secret</h3>
<ul><li>An <b>Issuer</b> (one namespace) or <b>ClusterIssuer</b> (whole cluster) describes where certificates come from: Let's Encrypt or another ACME CA, an internal CA, Vault, or a cloud private CA.</li><li>A <b>Certificate</b> says which names you want and which Secret to store the key and certificate in.</li><li>cert-manager renews automatically before expiry (by default when two thirds of the lifetime has passed).</li></ul>
${C(`apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: platform@example.com
    privateKeySecretRef:
      name: letsencrypt-prod-account
    solvers:
      - http01:
          ingress:
            ingressClassName: nginx`)}
<p>The simplest use is an annotation: cert-manager sees it and creates the Certificate for every host in the <code>tls</code> section.</p>
${C(`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  ingressClassName: nginx
  tls:
    - hosts: [shop.example.com]
      secretName: shop-tls
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service: { name: web, port: { number: 80 } }`)}
<h3>HTTP-01 or DNS-01</h3>
<div class="tw"><table><tr><th>Challenge</th><th>How it proves you own the name</th><th>Use when</th></tr>
<tr><td>HTTP-01</td><td>Serves a token on <code>http://host/.well-known/acme-challenge/</code></td><td>Public sites reachable on port 80</td></tr>
<tr><td>DNS-01</td><td>Creates a TXT record through your DNS provider's API</td><td>Wildcards (<code>*.example.com</code>), internal-only services</td></tr></table></div>
<p>Debug with <code>kubectl get certificate,certificaterequest,order,challenge -A</code> and <code>kubectl describe</code> on the one that is not Ready. Test against the Let's Encrypt <b>staging</b> server first: production has rate limits. Certificate lifetimes are getting shorter across the industry, so automatic renewal is required, not optional.</p>
<h3>ExternalDNS</h3>
<p>ExternalDNS watches Ingresses, Services and Gateway API routes and writes matching records to Route 53, Azure DNS, Cloud DNS, Cloudflare and others.</p>
${C(`# important container args
--source=ingress
--source=service
--source=gateway-httproute
--provider=aws
--domain-filter=example.com        # never touch other zones
--policy=upsert-only               # create and update, never delete
--registry=txt
--txt-owner-id=prod-eu-1           # marks records this cluster owns`)}
${C(`apiVersion: v1
kind: Service
metadata:
  name: mqtt
  annotations:
    external-dns.alpha.kubernetes.io/hostname: mqtt.example.com
spec:
  type: LoadBalancer
  ports: [{ port: 8883 }]
  selector: { app: mqtt }`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Two clusters with the same <code>txt-owner-id</code> and <code>--policy=sync</code>: each deletes the other's records.</li><li>Giving ExternalDNS write access to every DNS zone in the account.</li><li>HTTP-01 behind a load balancer that redirects all HTTP to HTTPS before the challenge path, so validation fails.</li></ul></div>` },

{ after: 'cert-dns', id: 'gateway-api', t: 'Gateway API in Depth: GatewayClass, Gateway and Routes',
  b: `<p><b>Gateway API</b> is the newer, official way to bring traffic into a cluster. Ingress has one object and a pile of controller-specific annotations; Gateway API splits the job by role and puts features like header matching and traffic weights into the standard itself.</p>
<div class="tw"><table><tr><th>Object</th><th>Owned by</th><th>Says</th></tr>
<tr><td>GatewayClass</td><td>Infrastructure provider</td><td>Which controller implements gateways (Envoy Gateway, Istio, Cilium, NGINX Gateway Fabric, Traefik, Kong, cloud load balancers)</td></tr>
<tr><td>Gateway</td><td>Platform / cluster operator</td><td>Listeners: ports, protocols, hostnames, TLS certificates, which namespaces may attach routes</td></tr>
<tr><td>HTTPRoute, GRPCRoute (and TLSRoute, TCPRoute)</td><td>App team</td><td>Match rules and backends for their service</td></tr>
<tr><td>ReferenceGrant</td><td>Owner of the target namespace</td><td>Allows a route or gateway to reference a Service or Secret in another namespace</td></tr></table></div>
${C(`apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: public
  namespace: infra
spec:
  gatewayClassName: eg                 # the class your controller installed
  listeners:
    - name: https
      protocol: HTTPS
      port: 443
      hostname: "*.example.com"
      tls:
        mode: Terminate
        certificateRefs:
          - name: wildcard-example-com   # Secret, e.g. made by cert-manager
      allowedRoutes:
        namespaces:
          from: Selector
          selector:
            matchLabels: { gateway-access: public }
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: shop-api
  namespace: shop
spec:
  parentRefs:
    - name: public
      namespace: infra
  hostnames: ["shop.example.com"]
  rules:
    - matches:
        - path: { type: PathPrefix, value: /api }
          headers:
            - name: x-beta-user
              value: "true"
      backendRefs:
        - { name: api-v2, port: 80 }
    - matches:
        - path: { type: PathPrefix, value: /api }
      backendRefs:                       # 90/10 canary split
        - { name: api-v1, port: 80, weight: 90 }
        - { name: api-v2, port: 80, weight: 10 }`)}
<h3>Installing and checking</h3>
<ul><li>The Gateway API CRDs are not built into Kubernetes; install the <b>standard channel</b> release (or let your controller or cloud install it). Experimental-channel features may change.</li><li><code>kubectl get gateway -A</code> shows the address; <code>kubectl describe httproute shop-api</code> shows <code>Accepted</code> and <code>ResolvedRefs</code> conditions per parent, which explain why a route is ignored.</li><li>Routes can also add, remove or rewrite headers, redirect HTTP to HTTPS, mirror traffic and set timeouts.</li></ul>
<h3>Moving off ingress-nginx</h3>
<p>The community <b>ingress-nginx</b> controller was retired: maintenance ended in March 2026, so it no longer receives releases or security fixes. The Ingress API itself is still supported but frozen. New clusters should use a Gateway API implementation; existing ones can convert manifests with the <code>ingress2gateway</code> tool, then review controller-specific annotations by hand.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>A route in another namespace that the Gateway's <code>allowedRoutes</code> does not permit: it is silently not attached. Check the route status.</li><li>Pointing a route at a Service in another namespace without a ReferenceGrant.</li><li>Mixing Ingress and Gateway resources for the same hostname during a migration and getting two different load balancers.</li></ul></div>` },

{ after: 'debug', id: 'cluster-monitoring', t: 'Monitoring a Cluster: metrics-server, kube-state-metrics, Logs and Events',
  b: `<p>Kubernetes produces several kinds of data, each from a different component. Knowing which tool gives which data saves hours when something breaks.</p>
<div class="tw"><table><tr><th>Source</th><th>Gives you</th><th>Example</th></tr>
<tr><td>metrics-server</td><td>Current CPU and memory per Pod and node, in memory only</td><td><code>kubectl top pods</code>, HPA</td></tr>
<tr><td>kubelet / cAdvisor</td><td>Container usage over time (scraped by Prometheus)</td><td><code>container_cpu_usage_seconds_total</code></td></tr>
<tr><td>kube-state-metrics</td><td>The state of objects</td><td><code>kube_deployment_status_replicas_available</code>, <code>kube_pod_container_status_restarts_total</code></td></tr>
<tr><td>node-exporter</td><td>Node OS: disk, network, file systems</td><td><code>node_filesystem_avail_bytes</code></td></tr>
<tr><td>Events</td><td>What controllers did: scheduling failures, image pull errors, OOM kills</td><td><code>kubectl events</code></td></tr>
<tr><td>Container logs</td><td>stdout/stderr, rotated on each node</td><td><code>/var/log/containers/*.log</code></td></tr></table></div>
<h3>The usual stack</h3>
${C(`helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm install monitoring prometheus-community/kube-prometheus-stack \\
  --namespace monitoring --create-namespace
# Prometheus Operator, Prometheus, Alertmanager, Grafana,
# kube-state-metrics, node-exporter and ready-made dashboards and alerts`)}
<p>With the Prometheus Operator, you do not edit a scrape config; you add a <b>ServiceMonitor</b> next to your app:</p>
${C(`apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: api
  namespace: shop
  labels:
    release: monitoring         # must match the Prometheus selector of the chart
spec:
  selector:
    matchLabels: { app: api }   # selects the Service, not the Pods
  endpoints:
    - port: http-metrics        # the named port on the Service
      path: /metrics
      interval: 30s`)}
<h3>Logs and traces</h3>
<ul><li>Run one agent per node as a DaemonSet (Fluent Bit, Grafana Alloy, Vector or the OpenTelemetry Collector) that reads <code>/var/log/containers</code>, adds Pod labels and ships to Loki, Elasticsearch/OpenSearch or a SaaS.</li><li><code>kubectl logs</code> only shows what is still on the node; after a Pod is deleted or rotated, only your central store has it.</li><li>Traces come from the apps (OpenTelemetry SDKs) through a Collector; see <a href="#observability-otel">OpenTelemetry</a>.</li></ul>
<h3>Events and health</h3>
${C(`kubectl events -n shop --types=Warning          # newest warnings
kubectl events --for pod/api-6d4f9c7b8-x2kq9
kubectl get --raw='/readyz?verbose'              # API server health checks
kubectl get nodes -o wide                        # Ready, version, kernel`)}
<p>Events are kept for about an hour by default. Export them (for example with the OpenTelemetry Collector's k8s events receiver) if you want them in postmortems.</p>
<h3>Watching resource waste</h3>
${C(`# requested CPU that is not used, per namespace (cores)
sum by (namespace) (kube_pod_container_resource_requests{resource="cpu"})
  - sum by (namespace) (rate(container_cpu_usage_seconds_total{container!=""}[5m]))`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Using <code>kubectl top</code> as monitoring; it has no history and no alerts.</li><li>A ServiceMonitor without the label the Prometheus instance selects, so nothing is scraped and nobody notices.</li><li>Labels like user ID or request path with IDs on metrics, which explode Prometheus memory (see <a href="#observability-cardinality">cardinality</a>).</li></ul></div>` },

{ after: 'debug-advanced', id: 'ephemeral-debug', t: 'Ephemeral Containers and kubectl debug in Depth',
  b: `<p>Good production images are small: distroless or scratch images have no shell, no <code>curl</code> and no <code>ps</code>. <code>kubectl exec</code> into them fails. <b>Ephemeral containers</b> solve this: you add a temporary debugging container to a running Pod without restarting it.</p>
<h3>Three ways to use kubectl debug</h3>
${C(`# 1. Add an ephemeral container to the running Pod, sharing the app's process namespace
kubectl debug -it pod/api-6d4f9c7b8-x2kq9 --image=busybox:1.37 --target=api
#   ps aux            -> you see the app's processes
#   ls /proc/1/root/  -> the app container's filesystem

# 2. Copy the Pod with changes (the original keeps serving traffic)
kubectl debug pod/api-6d4f9c7b8-x2kq9 -it --copy-to=api-debug \\
  --container=api --image=ghcr.io/acme/api:1.4.0-debug -- sh
kubectl debug pod/api-6d4f9c7b8-x2kq9 -it --copy-to=api-debug --share-processes \\
  --image=nicolaka/netshoot

# 3. Debug a node: a Pod on that node with the host filesystem at /host
kubectl debug node/worker-3 -it --image=ubuntu:24.04 --profile=sysadmin
#   chroot /host      -> run host tools such as journalctl or crictl`)}
<h3>What ephemeral containers can and cannot do</h3>
<ul><li>They cannot be removed or restarted once added; they disappear when the Pod is deleted.</li><li>They have no ports, probes or resource guarantees.</li><li><code>--target</code> joins the process namespace of one container, so you can see and signal its processes (needs runtime support, which containerd and CRI-O have).</li><li><code>--profile</code> picks a security preset: <code>general</code>, <code>baseline</code>, <code>restricted</code>, <code>netadmin</code> (adds NET_ADMIN for tcpdump) or <code>sysadmin</code> (privileged). <code>--custom</code> takes a partial container spec file for anything else.</li></ul>
<h3>Handy debug images</h3>
<div class="tw"><table><tr><th>Image</th><th>Has</th></tr>
<tr><td><code>busybox</code></td><td>Tiny: sh, ps, wget, nc, nslookup</td></tr>
<tr><td><code>nicolaka/netshoot</code></td><td>curl, dig, tcpdump, iperf, ss, mtr</td></tr>
<tr><td>Your app image with a <code>-debug</code> tag</td><td>Same libraries as production plus a shell</td></tr></table></div>
<h3>Permissions and policy</h3>
<p>Adding an ephemeral container needs <code>update</code> on the <code>pods/ephemeralcontainers</code> subresource; give it only to on-call engineers. Namespaces enforcing the <i>restricted</i> Pod Security level reject privileged profiles, so use <code>--profile=restricted</code> there. Everything is recorded in the API audit log.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Forgetting to delete <code>--copy-to</code> Pods and node debug Pods afterwards; they keep running.</li><li>Adding <code>--keep-labels</code> to a copy: it then matches the Service selector and receives real customer traffic. By default kubectl drops labels from copies for this reason.</li><li>Installing debugging tools into the production image "just in case", which grows the attack surface.</li></ul></div>` },
]);
/* ============================ ADVANCED KUBERNETES ============================ */
add('k8s-advanced', [
{ after: 'rbac', id: 'rbac-deep', t: 'RBAC Objects and ServiceAccounts in Depth',
  b: `<p>Every request to the Kubernetes API is <b>authenticated</b> (who are you?) and then <b>authorized</b> (may you do this?). RBAC answers the second question with four object kinds.</p>
<div class="tw"><table><tr><th>Object</th><th>Scope</th><th>Meaning</th></tr>
<tr><td>Role</td><td>One namespace</td><td>A list of allowed verbs on resources</td></tr>
<tr><td>ClusterRole</td><td>Cluster</td><td>Same, for cluster-wide resources (nodes, namespaces) or for reuse in many namespaces</td></tr>
<tr><td>RoleBinding</td><td>One namespace</td><td>Gives a Role or a ClusterRole to subjects, only inside this namespace</td></tr>
<tr><td>ClusterRoleBinding</td><td>Cluster</td><td>Gives a ClusterRole to subjects everywhere</td></tr></table></div>
<p>RBAC only <b>adds</b> permissions; there are no deny rules. Subjects are users, groups or ServiceAccounts.</p>
${C(`apiVersion: v1
kind: ServiceAccount
metadata:
  name: deployer
  namespace: shop
automountServiceAccountToken: false     # Pods using it get no token unless they ask
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: deploy-apps
  namespace: shop
rules:
  - apiGroups: ["apps"]
    resources: ["deployments"]
    verbs: ["get", "list", "watch", "patch", "update"]
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: deployer-deploy-apps
  namespace: shop
subjects:
  - kind: ServiceAccount
    name: deployer
    namespace: shop
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: deploy-apps`)}
<h3>Useful patterns</h3>
<ul><li><b>ClusterRole + RoleBinding</b>: define <code>read-only</code> once as a ClusterRole, bind it per namespace. Built-in ones: <code>view</code>, <code>edit</code>, <code>admin</code>, <code>cluster-admin</code>.</li><li><b>Aggregated ClusterRoles</b>: a ClusterRole labelled <code>rbac.authorization.k8s.io/aggregate-to-view: "true"</code> adds its rules to <code>view</code>, so your CRDs become readable to viewers.</li><li><b>Subresources</b> are separate: <code>pods/exec</code>, <code>pods/log</code>, <code>pods/portforward</code>, <code>deployments/scale</code>.</li></ul>
<h3>ServiceAccount tokens</h3>
<p>Pods get a <b>bound, projected token</b>: it expires (about an hour, refreshed automatically by the kubelet), is tied to that Pod and has an audience. Long-lived token Secrets are no longer created automatically, and unused legacy ones are cleaned up. For a CI job outside the cluster, prefer OIDC federation; if you must, mint a short token:</p>
${C(`kubectl create token deployer -n shop --duration=1h
kubectl auth can-i --list --as=system:serviceaccount:shop:deployer -n shop
kubectl auth can-i delete pods --as=jane@example.com -n shop
kubectl auth whoami`)}
<h3>Where users come from</h3>
<p>Kubernetes has no User object. People are identified by the authenticator: client certificates, an OIDC provider (Entra ID, Okta, Google, Dex), or the cloud's IAM (EKS access entries, AKS with Entra ID, GKE with Google IAM). Bind RBAC to <b>groups</b> from the identity provider, not to individual names.</p>
<h3>Permissions that are secretly admin</h3>
<ul><li><code>create pods</code> in a namespace: the Pod can mount any ServiceAccount and Secret there.</li><li><code>get/list secrets</code>; <code>escalate</code>, <code>bind</code>, <code>impersonate</code> verbs; <code>nodes/proxy</code>.</li><li>Wildcards (<code>"*"</code>) in verbs or resources: they also grant future resources.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Binding <code>cluster-admin</code> to a CI ServiceAccount "to make it work".</li><li>Leaving the default ServiceAccount token mounted in every Pod, even though apps never call the API.</li><li>Using a ClusterRoleBinding when a RoleBinding in one namespace was enough.</li></ul></div>` },

{ after: 'netpol', id: 'quotas-limits', t: 'ResourceQuota and LimitRange in Depth',
  b: `<p>In a shared cluster, one team's runaway deployment must not eat everyone's capacity. Two namespaced objects set the limits: <b>ResourceQuota</b> caps the <i>total</i> a namespace may request, and <b>LimitRange</b> sets <i>defaults and bounds per container</i>.</p>
${C(`apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-payments
  namespace: payments
spec:
  hard:
    requests.cpu: "20"
    requests.memory: 64Gi
    limits.memory: 96Gi
    pods: "200"
    persistentvolumeclaims: "20"
    requests.storage: 2Ti
    services.loadbalancers: "2"
    count/deployments.apps: "50"
---
apiVersion: v1
kind: LimitRange
metadata:
  name: container-defaults
  namespace: payments
spec:
  limits:
    - type: Container
      defaultRequest:          # used when a container sets no request
        cpu: 100m
        memory: 256Mi
      default:                 # used when a container sets no limit
        cpu: "1"
        memory: 512Mi
      max:
        cpu: "4"
        memory: 8Gi
    - type: PersistentVolumeClaim
      max:
        storage: 500Gi`)}
<h3>How they work</h3>
<ul><li>Both are checked by admission controllers <b>when an object is created</b>. They count what is requested, not what is actually used.</li><li>If a quota sets <code>requests.cpu</code>, every new Pod must declare a CPU request or be rejected (<code>must specify requests.cpu</code>). A LimitRange with <code>defaultRequest</code> fills it in, so set both together.</li><li>A rejected Pod from a Deployment does not show up as a Pending Pod: the ReplicaSet simply fails to create it. Look at <code>kubectl describe rs</code> or <code>kubectl events</code> for <code>exceeded quota</code>.</li><li>Object-count quotas (<code>count/&lt;resource&gt;.&lt;group&gt;</code>) stop someone from creating 10,000 ConfigMaps and slowing etcd.</li><li><b>Scopes</b> limit a quota to some Pods, for example only those with a given PriorityClass, so "business-critical" capacity can be capped separately.</li></ul>
${C(`kubectl describe resourcequota team-payments -n payments
# Resource          Used   Hard
# requests.cpu      14     20
# requests.memory   40Gi   64Gi
# pods              61     200`)}
<p>Kubernetes has no built-in hierarchy of quotas (team → sub-teams). Multi-tenant platforms add tools such as Capsule, or give each team its own cluster. Combine quotas with <a href="#k8s-advanced-netpol">NetworkPolicies</a> and RBAC for a real tenant sandbox.</p>
<div class="life"><b>Real-life example</b><p>A data team ran a load test with 400 Pods in a shared staging cluster, and every other team's deploys stayed Pending for an hour. After adding per-namespace quotas, the same mistake only blocked the data team's own namespace.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>A quota on CPU requests without a LimitRange: half the team's charts suddenly fail to deploy.</li><li>Setting quotas far above node capacity, so they never protect anything.</li><li>Raising the quota during an incident without asking why usage grew.</li></ul></div>` },

{ after: 'scheduling', id: 'scheduling-deep', t: 'Scheduling in Depth: Taints, Affinity, Spread, Priority and Custom Schedulers',
  b: `<p>The scheduler places each new Pod in two phases: <b>filter</b> (which nodes can run it at all: enough free requests, matching selectors, tolerated taints, free ports, volume zone) and <b>score</b> (which of those is best: spreading, affinity preferences, image already present). When no node passes the filter, the Pod stays Pending with a message like <code>0/6 nodes are available: 3 Insufficient cpu, 3 node(s) had untolerated taint</code>.</p>
<h3>A complete example</h3>
${C(`apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: business-critical
value: 100000
preemptionPolicy: PreemptLowerPriority
description: "Checkout and payments"
---
# in the Pod template of the checkout Deployment
spec:
  priorityClassName: business-critical
  tolerations:
    - key: dedicated
      operator: Equal
      value: payments
      effect: NoSchedule
  affinity:
    nodeAffinity:
      requiredDuringSchedulingIgnoredDuringExecution:
        nodeSelectorTerms:
          - matchExpressions:
              - key: dedicated
                operator: In
                values: ["payments"]
    podAntiAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 100
          podAffinityTerm:
            topologyKey: kubernetes.io/hostname
            labelSelector:
              matchLabels: { app: checkout }
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: DoNotSchedule
      labelSelector:
        matchLabels: { app: checkout }`)}
${C(`kubectl taint nodes pay-1 dedicated=payments:NoSchedule
kubectl taint nodes pay-1 dedicated=payments:NoSchedule-     # remove it (note the dash)
kubectl label nodes pay-1 dedicated=payments`)}
<h3>Taints and tolerations</h3>
<ul><li><code>NoSchedule</code>: new Pods without a toleration stay away. <code>PreferNoSchedule</code>: avoid if possible. <code>NoExecute</code>: also evicts running Pods, after <code>tolerationSeconds</code> if set.</li><li>Kubernetes taints unhealthy nodes itself (<code>node.kubernetes.io/not-ready</code>, <code>unreachable</code>); Pods tolerate them for 300 seconds by default, which is why Pods on a dead node move after about five minutes.</li><li>A toleration only <i>allows</i> a Pod onto a tainted node. To <i>keep</i> it there, add node affinity too, as in the example.</li></ul>
<h3>Affinity and spread</h3>
<ul><li><b>required...</b> rules are hard filters; <b>preferred...</b> rules only add score. "IgnoredDuringExecution" means running Pods are not moved if labels change later.</li><li><b>Pod affinity</b> puts Pods near others (cache next to app); <b>anti-affinity</b> keeps them apart. Hard anti-affinity on hostname means you can never have more replicas than nodes.</li><li><b>topologySpreadConstraints</b> are the simpler, more precise way to spread across zones: <code>maxSkew: 1</code> means zone counts may differ by at most one.</li></ul>
<h3>Priority and preemption</h3>
<p>When a high-priority Pod cannot fit, the scheduler evicts lower-priority Pods to make room (respecting PodDisruptionBudgets on a best-effort basis). <code>system-cluster-critical</code> and <code>system-node-critical</code> exist for cluster add-ons. Give most workloads a default low class and very few a high one.</p>
<h3>Custom scheduling</h3>
<ul><li><b>Scheduler profiles</b> (a <code>KubeSchedulerConfiguration</code>) turn plugins on or off and change weights; Pods pick a profile with <code>schedulerName</code>.</li><li>A completely <b>custom scheduler</b> runs as its own Deployment and handles Pods whose <code>schedulerName</code> matches it (used for batch systems such as Volcano or Kueue-based setups).</li><li>The old <b>extender</b> webhooks still work, but new work uses scheduling-framework plugins.</li><li>GPUs and other devices are increasingly requested through <b>Dynamic Resource Allocation</b> (ResourceClaims, stable since 1.34) instead of simple counts.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Tainting GPU nodes but not adding affinity, so GPU jobs still land on CPU nodes.</li><li><code>whenUnsatisfiable: DoNotSchedule</code> across 3 zones when one zone has no capacity: rollouts stall.</li><li>Giving every team a "high" PriorityClass, which makes priority meaningless.</li></ul></div>` },

{ after: 'operators', id: 'crds-controllers', t: 'Custom Resource Definitions and Writing Controllers',
  b: `<p>Kubernetes can be extended with your own object kinds. A <b>CustomResourceDefinition (CRD)</b> teaches the API server a new type; a <b>controller</b> watches objects of that type and makes the world match them. Together they are an <b>operator</b>.</p>
<h3>Defining a CRD</h3>
${C(`apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: backups.ops.example.com          # <plural>.<group>
spec:
  group: ops.example.com
  scope: Namespaced
  names:
    kind: Backup
    plural: backups
    singular: backup
    shortNames: [bk]
  versions:
    - name: v1
      served: true
      storage: true
      subresources:
        status: {}                       # status is updated separately from spec
      additionalPrinterColumns:
        - { name: Database, type: string, jsonPath: .spec.database }
        - { name: Last run, type: date, jsonPath: .status.lastRun }
      schema:
        openAPIV3Schema:
          type: object
          properties:
            spec:
              type: object
              required: [database, schedule]
              properties:
                database: { type: string }
                schedule: { type: string }
                keepDays: { type: integer, minimum: 1, maximum: 365, default: 14 }
              x-kubernetes-validations:  # CEL rule, checked by the API server
                - rule: "self.database != 'scratch' || self.keepDays <= 7"
                  message: "scratch databases keep at most 7 days"
            status:
              type: object
              properties:
                lastRun: { type: string, format: date-time }`)}
${C(`apiVersion: ops.example.com/v1
kind: Backup
metadata:
  name: orders-nightly
  namespace: shop
spec:
  database: orders
  schedule: "0 2 * * *"`)}
<p>Now <code>kubectl get bk -n shop</code> works, RBAC can grant access to <code>backups</code>, and Argo CD can sync them like any other object. The schema and CEL rules reject bad input before it is stored.</p>
<h3>The reconcile loop</h3>
<ol class="flow"><li><span>Watch: the controller gets an event when a Backup (or something it owns) changes.</span></li><li><span>Read the desired state (spec) and the real state (here: does the CronJob exist and match?).</span></li><li><span>Act: create, update or delete child objects so they match.</span></li><li><span>Write <code>status</code> with conditions such as <code>Ready</code>, then requeue later if needed.</span></li></ol>
<p>Reconcile must be <b>idempotent</b>: running it twice does no harm. It is <b>level-based</b>: it looks at the whole current state, not at "what changed", so missed events do not matter.</p>
${C(`func (r *BackupReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var b opsv1.Backup
    if err := r.Get(ctx, req.NamespacedName, &b); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err) // deleted: nothing to do
    }
    cj := desiredCronJob(&b)                              // build the child object
    if err := ctrl.SetControllerReference(&b, cj, r.Scheme); err != nil {
        return ctrl.Result{}, err
    }
    if err := r.createOrUpdate(ctx, cj); err != nil {
        return ctrl.Result{}, err                         // returned errors are retried
    }
    b.Status.LastRun = lastRunFrom(cj)
    return ctrl.Result{}, r.Status().Update(ctx, &b)
}`)}
<h3>Tools</h3>
<ul><li><b>kubebuilder</b> / <b>Operator SDK</b> (Go, controller-runtime): <code>kubebuilder init --domain example.com</code>, <code>kubebuilder create api --group ops --version v1 --kind Backup</code> generates types, CRD YAML and the controller skeleton.</li><li>Kopf (Python), Java Operator SDK, KubeOps (.NET) for other languages.</li><li><b>Finalizers</b> let the controller clean up outside resources (a cloud bucket) before the object is really deleted.</li><li><b>Owner references</b> make children get deleted with the parent.</li></ul>
<h3>Other extension points</h3>
<p>Admission webhooks and policies (validate or change objects), aggregated API servers (metrics-server), CNI, CSI and CRI plugins, scheduler plugins, and kubectl plugins (installed with krew).</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Deleting a CRD: it deletes <b>every</b> object of that kind in the cluster.</li><li>Writing a controller that only reacts to "create" events and breaks after a restart.</li><li>A finalizer whose controller was uninstalled: objects hang in <code>Terminating</code> forever.</li><li>Building an operator for something a Helm chart or a CronJob already does well.</li></ul></div>` },

{ after: 'admission', id: 'admission-deep', t: 'Pod Security Admission and ValidatingAdmissionPolicy in Practice',
  b: `<p>Admission control runs after authentication and RBAC and before an object is saved. Two built-in features cover most needs without installing anything: <b>Pod Security Admission</b> for container security basics, and <b>ValidatingAdmissionPolicy</b> for your own rules written in CEL.</p>
<h3>Pod Security Admission</h3>
<p>Enforces the three Pod Security Standards per namespace with labels. It replaced PodSecurityPolicy, which was removed in 1.25.</p>
<div class="tw"><table><tr><th>Level</th><th>Allows</th></tr>
<tr><td>privileged</td><td>Everything (system add-ons such as CNI and storage drivers)</td></tr>
<tr><td>baseline</td><td>Blocks known escalations: privileged containers, host network/PID, hostPath, dangerous capabilities</td></tr>
<tr><td>restricted</td><td>Also requires non-root, <code>allowPrivilegeEscalation: false</code>, dropping ALL capabilities and a seccomp profile</td></tr></table></div>
${C(`apiVersion: v1
kind: Namespace
metadata:
  name: shop
  labels:
    pod-security.kubernetes.io/enforce: restricted    # reject violating Pods
    pod-security.kubernetes.io/enforce-version: latest
    pod-security.kubernetes.io/warn: restricted       # warn kubectl users
    pod-security.kubernetes.io/audit: restricted      # record in the audit log`)}
${C(`# What would break if I enforce restricted here? (changes nothing)
kubectl label --dry-run=server --overwrite ns shop \\
  pod-security.kubernetes.io/enforce=restricted`)}
<p>Roll out in steps: <code>warn</code> and <code>audit</code> first, fix the charts, then <code>enforce</code>. Note that it checks Pods, so a Deployment is accepted but its Pods are rejected; look at ReplicaSet events.</p>
<h3>ValidatingAdmissionPolicy (CEL rules, no webhook)</h3>
${C(`apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: require-team-label-and-limits
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules:
      - apiGroups: ["apps"]
        apiVersions: ["v1"]
        operations: ["CREATE", "UPDATE"]
        resources: ["deployments"]
  validations:
    - expression: "has(object.metadata.labels) && 'team' in object.metadata.labels"
      message: "Deployments need a team label"
    - expression: >-
        object.spec.template.spec.containers.all(c,
          has(c.resources) && has(c.resources.limits) && 'memory' in c.resources.limits)
      message: "Every container needs a memory limit"
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: require-team-label-and-limits
spec:
  policyName: require-team-label-and-limits
  validationActions: [Deny]          # or [Warn, Audit] while testing
  matchResources:
    namespaceSelector:
      matchLabels: { env: prod }`)}
<p>The API server evaluates the CEL directly, so there is no webhook service that can go down. Policies can take parameters from a ConfigMap or custom resource (<code>paramKind</code>). A matching <b>MutatingAdmissionPolicy</b> for CEL-based changes is newer; check that your version has it enabled.</p>
<h3>When to still use Kyverno or Gatekeeper</h3>
<p>For mutation and generation (add default labels, create a NetworkPolicy for every new namespace), image signature verification, rich reports and a library of ready-made policies, a policy engine is still easier.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Webhooks with <code>failurePolicy: Fail</code> that also match <code>kube-system</code>: when the webhook is down, nothing can start, including the webhook itself.</li><li>Enforcing <i>restricted</i> on a namespace that runs a CNI or monitoring agent needing host access.</li><li>Turning on Deny without a Warn period, breaking every team's next deploy.</li></ul></div>` },

{ after: 'autoscaling-k8s', id: 'autoscaling-deep', t: 'Autoscaling in Depth: HPA v2, VPA, In-Place Resize, KEDA and Karpenter',
  b: `<p>Autoscaling works at two levels: <b>Pods</b> (how many, how big) and <b>nodes</b> (enough machines for those Pods). Each tool answers a different question.</p>
<div class="tw"><table><tr><th>Tool</th><th>Changes</th><th>Based on</th></tr>
<tr><td>HPA</td><td>Number of Pods</td><td>CPU/memory vs requests, custom or external metrics</td></tr>
<tr><td>VPA</td><td>Requests and limits of Pods</td><td>Historical usage</td></tr>
<tr><td>KEDA</td><td>Number of Pods, including to and from zero</td><td>Events: queue length, Kafka lag, cron, Prometheus queries</td></tr>
<tr><td>Cluster Autoscaler</td><td>Size of existing node groups</td><td>Pending Pods and empty nodes</td></tr>
<tr><td>Karpenter / node auto-provisioning</td><td>Creates right-sized nodes directly</td><td>Pending Pods' exact needs</td></tr></table></div>
<h3>HPA (autoscaling/v2)</h3>
${C(`apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  minReplicas: 3
  maxReplicas: 30
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70        # percent of the CPU *request*
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300   # avoid flapping
      policies:
        - { type: Percent, value: 50, periodSeconds: 60 }`)}
<p>The formula is <code>desired = ceil(current × currentValue / target)</code>. CPU metrics come from metrics-server; custom metrics need an adapter (Prometheus Adapter) or KEDA. Without CPU requests the HPA cannot compute utilization and does nothing.</p>
<h3>VPA and in-place resize</h3>
${C(`apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: api
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api
  updatePolicy:
    updateMode: "Off"     # only recommend; read them with kubectl describe vpa api`)}
<p>VPA is installed separately. Modes: <code>Off</code> (recommend only, the safe start), <code>Initial</code> (set at Pod creation), <code>Recreate</code> (evict Pods to apply), and <code>InPlaceOrRecreate</code> in newer VPA releases, which uses <b>in-place Pod resize</b> (stable since Kubernetes 1.35) to change CPU and memory without restarting the Pod when possible:</p>
${C(`kubectl patch pod api-6d4f9c7b8-x2kq9 --subresource resize --patch \\
  '{"spec":{"containers":[{"name":"api","resources":{"requests":{"cpu":"800m"},"limits":{"cpu":"1"}}}]}}'`)}
<p>Do not let HPA (on CPU) and VPA (in an updating mode) act on the same workload: they fight.</p>
<h3>KEDA for event-driven work</h3>
${C(`apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: order-worker
spec:
  scaleTargetRef:
    name: order-worker
  minReplicaCount: 0          # no messages, no Pods
  maxReplicaCount: 50
  cooldownPeriod: 300
  triggers:
    - type: rabbitmq
      metadata:
        queueName: orders
        mode: QueueLength
        value: "20"           # about 20 messages per Pod
      authenticationRef:
        name: rabbitmq-auth   # a TriggerAuthentication with the connection string`)}
<p>KEDA creates and manages an HPA for you; it handles the 0 ↔ 1 step itself.</p>
<h3>Nodes: Cluster Autoscaler vs Karpenter</h3>
<p>The Cluster Autoscaler grows and shrinks predefined node groups. <b>Karpenter</b> (AWS, and AKS node auto-provisioning) picks instance types per batch of Pending Pods and consolidates under-used nodes.</p>
${C(`apiVersion: karpenter.sh/v1
kind: NodePool
metadata:
  name: general
spec:
  template:
    spec:
      requirements:
        - key: karpenter.sh/capacity-type
          operator: In
          values: ["spot", "on-demand"]
        - key: kubernetes.io/arch
          operator: In
          values: ["amd64", "arm64"]
      nodeClassRef:
        group: karpenter.k8s.aws
        kind: EC2NodeClass
        name: default
  limits:
    cpu: "1000"               # never more than 1000 vCPU in this pool
  disruption:
    consolidationPolicy: WhenEmptyOrUnderutilized
    consolidateAfter: 1m`)}
<div class="mistake"><b>Common mistakes</b><ul><li>HPA <code>minReplicas: 1</code> for a critical API: one node failure is an outage.</li><li>Node scale-down blocked forever by Pods with local storage, strict PDBs or <code>safe-to-evict: "false"</code>.</li><li>Scaling on CPU for a queue worker whose real bottleneck is the queue; use KEDA on queue length.</li><li>No <code>limits</code> on a Karpenter NodePool, so a bug creating 5,000 Pods also creates a huge bill.</li></ul></div>`,
  ex: { l: 'js', c: `// How the HPA decides: desired = ceil(current * currentValue / target)
function desired(current, currentPct, targetPct, min, max) {
  const ratio = currentPct / targetPct;
  if (Math.abs(ratio - 1) <= 0.1) return current;      // default 10% tolerance: no change
  return Math.min(max, Math.max(min, Math.ceil(current * ratio)));
}
console.log("4 pods at 90%, target 70% ->", desired(4, 90, 70, 3, 30));
console.log("10 pods at 20%, target 70% ->", desired(10, 20, 70, 3, 30));
console.log("6 pods at 74%, target 70% ->", desired(6, 74, 70, 3, 30), "(inside tolerance)");
console.log("25 pods at 200%, target 70% ->", desired(25, 200, 70, 3, 30), "(capped by maxReplicas)");` }, run: true },

{ after: 'k8s-troubleshoot', id: 'multi-cluster', t: 'Multi-Cluster Management and Cluster API',
  b: `<p>Most organisations end up with many clusters: per environment, per region, per team or per customer. Running 30 clusters by hand does not work; you need fleet tools.</p>
<h3>Why more than one cluster</h3>
<ul><li><b>Blast radius</b>: a bad upgrade, a broken CRD or a misconfigured policy hits one cluster, not everything.</li><li><b>Regions and latency</b>: users in Europe and the US; data that must stay in a country.</li><li><b>Isolation</b>: production separate from dev; strong separation for regulated or large customers.</li><li><b>Scale limits</b>: very large clusters are harder to upgrade and debug.</li></ul>
<h3>Managing the fleet</h3>
<div class="tw"><table><tr><th>Need</th><th>Tools</th></tr>
<tr><td>Create and upgrade clusters declaratively</td><td>Cluster API, Terraform/OpenTofu, Crossplane, cloud fleet services (GKE Fleet, Azure Kubernetes Fleet Manager)</td></tr>
<tr><td>Same add-ons and apps everywhere</td><td>Argo CD ApplicationSets with the cluster generator, Flux, Rancher Fleet</td></tr>
<tr><td>One view and access control</td><td>Rancher, OpenShift ACM, Open Cluster Management, a central Grafana with a <code>cluster</code> label on all metrics</td></tr>
<tr><td>Traffic between clusters</td><td>Global load balancer or DNS (Route 53, Front Door, Cloud Load Balancing), mesh multi-cluster, Cilium Cluster Mesh, the Multi-Cluster Services API</td></tr></table></div>
<h3>Cluster API in short</h3>
<p>Cluster API (CAPI) manages clusters with Kubernetes objects. A <b>management cluster</b> runs controllers; you create <code>Cluster</code>, <code>MachineDeployment</code> and provider objects (AWS, Azure, vSphere, bare metal), and the controllers build and upgrade <b>workload clusters</b>. A <code>ClusterClass</code> is a template so all clusters share one shape.</p>
${C(`clusterctl init --infrastructure aws
clusterctl generate cluster shop-eu-1 --kubernetes-version v1.36.0 \\
  --control-plane-machine-count 3 --worker-machine-count 5 > shop-eu-1.yaml
kubectl apply -f shop-eu-1.yaml
clusterctl describe cluster shop-eu-1
clusterctl get kubeconfig shop-eu-1 > shop-eu-1.kubeconfig`)}
<h3>Working with many kubeconfigs</h3>
${C(`kubectl config get-contexts
kubectl config use-context prod-eu-1
kubectl --context staging-us-1 get pods -n shop
KUBECONFIG=~/.kube/a.yaml:~/.kube/b.yaml kubectl config view --flatten > ~/.kube/config`)}
<div class="life"><b>Real-life example</b><p>A SaaS company runs one cluster per region and two "cell" clusters per large region. A new cluster is a pull request that adds one line to an ApplicationSet list; Argo CD installs the 25 standard add-ons and the apps in about 20 minutes.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>"Snowflake" clusters configured by hand: nobody knows why staging behaves differently from production.</li><li>Running kubectl against production because the wrong context was active. Show the context in your prompt and use separate kubeconfig files.</li><li>Stretching one cluster across distant regions instead of running one per region.</li></ul></div>` },
]);

/* ================================ HELM ================================ */
add('helm', [
{ after: 'lifecycle', id: 'helm4', t: 'Helm 4: What Changed and How to Upgrade',
  b: `<p><b>Helm 4</b> was released in November 2025, the first major version since Helm 3 in 2019. Helm 3 received bug fixes until mid-2026 and security fixes until November 2026, so in December 2026 you should be on Helm 4. Charts with <code>apiVersion: v2</code> keep working; most of the change is in how Helm talks to the cluster and in plugins.</p>
<h3>The main changes</h3>
<div class="tw"><table><tr><th>Area</th><th>Helm 3</th><th>Helm 4</th></tr>
<tr><td>Applying resources</td><td>Client-side three-way merge</td><td><b>Server-side apply</b> for new releases; existing releases keep their method unless you switch</td></tr>
<tr><td>Waiting</td><td>Custom readiness checks</td><td><code>--wait</code> uses kstatus, the same status logic as other Kubernetes tools, so custom resources report readiness better</td></tr>
<tr><td>Rollback on failure</td><td><code>--atomic</code></td><td><code>--rollback-on-failure</code> (old name deprecated)</td></tr>
<tr><td>Force replace</td><td><code>--force</code></td><td><code>--force-replace</code> (old name deprecated)</td></tr>
<tr><td>Plugins</td><td>Shell-based</td><td>New plugin system with optional WebAssembly plugins; post-renderers are plugins</td></tr>
<tr><td>Registry login</td><td>Accepted full URLs</td><td>Expects just the host, e.g. <code>helm registry login ghcr.io</code></td></tr></table></div>
${C(`helm upgrade --install shop oci://ghcr.io/acme/charts/shop --version 2.3.1 \\
  -n shop --create-namespace \\
  -f values-prod.yaml \\
  --wait --timeout 10m \\
  --rollback-on-failure`)}
<h3>Why server-side apply matters</h3>
<p>With server-side apply the API server tracks which tool owns each field (<code>managedFields</code>). If someone changed a field with <code>kubectl edit</code> or another controller owns it (an HPA owning <code>replicas</code>), Helm reports a <b>conflict</b> instead of silently overwriting. That is safer, but your first Helm 4 upgrades may surface conflicts that Helm 3 hid. Fix them by removing the field from the chart, or by deciding who should own it.</p>
<h3>Upgrade checklist</h3>
<ol class="flow"><li><span>Install Helm 4 in CI next to Helm 3 and run <code>helm lint</code>, <code>helm template</code> and your chart tests with both.</span></li><li><span>Replace deprecated flags in scripts and pipelines (<code>--atomic</code>, <code>--force</code>).</span></li><li><span>Check every plugin you use (helm-diff, helm-secrets, helm-unittest) has a Helm 4 compatible release; rewrite post-renderer scripts as plugins.</span></li><li><span>Upgrade a staging release and watch for field-manager conflicts.</span></li><li><span>Update tools that embed Helm (Argo CD, Flux, helmfile, Terraform's Helm provider) to versions built with Helm 4 where available.</span></li></ol>
<p>Release history, <code>helm rollback</code>, values files and OCI chart storage work the same way. Details of new flags change between minor versions, so check <code>helm upgrade --help</code> for your version.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Upgrading the Helm binary on CI runners overnight without testing, then every deploy fails on a removed plugin.</li><li>Fixing a server-side apply conflict with a force flag every time, instead of finding who else manages that field.</li></ul></div>` },
]);

/* ================================ ARGO CD ================================ */
add('argocd', [
{ after: 'appsets', id: 'flux', t: 'Flux CD: The Other GitOps Engine',
  b: `<p><b>Flux</b> is the second major GitOps tool, a graduated CNCF project like Argo CD. Both keep a cluster in sync with Git; they differ in shape. Argo CD is one application with a strong web UI and its own Application objects. Flux is a set of small controllers configured entirely with Kubernetes custom resources, with no required UI.</p>
<h3>Flux building blocks</h3>
<div class="tw"><table><tr><th>Controller</th><th>Custom resources</th><th>Job</th></tr>
<tr><td>source-controller</td><td>GitRepository, OCIRepository, HelmRepository, Bucket</td><td>Fetch and cache sources</td></tr>
<tr><td>kustomize-controller</td><td>Kustomization</td><td>Apply plain YAML or Kustomize overlays from a source, prune deleted objects, run health checks</td></tr>
<tr><td>helm-controller</td><td>HelmRelease</td><td>Install and upgrade Helm charts declaratively</td></tr>
<tr><td>notification-controller</td><td>Provider, Alert, Receiver</td><td>Slack/Teams alerts; webhooks from Git to sync at once</td></tr>
<tr><td>image automation</td><td>ImageRepository, ImagePolicy, ImageUpdateAutomation</td><td>Detect new image tags and commit them back to Git</td></tr></table></div>
${C(`flux bootstrap github --owner=acme --repository=fleet \\
  --branch=main --path=clusters/prod-eu-1`)}
<p>Bootstrap installs Flux, commits its own manifests to the repo and makes Flux manage itself from then on.</p>
${C(`apiVersion: source.toolkit.fluxcd.io/v1
kind: GitRepository
metadata:
  name: apps
  namespace: flux-system
spec:
  interval: 1m
  url: https://github.com/acme/apps
  ref: { branch: main }
---
apiVersion: kustomize.toolkit.fluxcd.io/v1
kind: Kustomization
metadata:
  name: shop
  namespace: flux-system
spec:
  interval: 10m
  sourceRef: { kind: GitRepository, name: apps }
  path: ./shop/overlays/prod
  prune: true                 # delete objects removed from Git
  wait: true                  # healthy before marking Ready
  dependsOn:
    - name: infra-controllers # e.g. cert-manager first
---
apiVersion: helm.toolkit.fluxcd.io/v2
kind: HelmRelease
metadata:
  name: podinfo
  namespace: shop
spec:
  interval: 30m
  chart:
    spec:
      chart: podinfo
      version: "6.x"          # pin exactly in production
      sourceRef: { kind: HelmRepository, name: podinfo, namespace: flux-system }
  values:
    replicaCount: 2`)}
${C(`flux get kustomizations -A
flux reconcile kustomization shop --with-source   # sync now
flux suspend helmrelease podinfo -n shop            # pause during an incident
flux logs --level=error`)}
<h3>Argo CD or Flux?</h3>
<div class="tw"><table><tr><th></th><th>Argo CD</th><th>Flux</th></tr>
<tr><td>UI</td><td>Rich built-in UI, popular with developers</td><td>CLI first; optional third-party UIs</td></tr>
<tr><td>Multi-cluster</td><td>One Argo CD can manage many clusters</td><td>Usually one Flux per cluster (pull from Git)</td></tr>
<tr><td>Helm</td><td>Renders charts to manifests (no Helm release history)</td><td>Real Helm releases, so <code>helm list</code> works</td></tr>
<tr><td>Access control</td><td>Own RBAC and SSO</td><td>Kubernetes RBAC only</td></tr></table></div>
<p>Both are good. Teams that want a UI and central management pick Argo CD; teams that want everything as plain Kubernetes objects, or many autonomous clusters, often pick Flux.</p>
<div class="mistake"><b>Common mistakes</b><ul><li><code>prune: false</code> everywhere, so deleted manifests leave old objects running.</li><li>A HelmRelease with a floating chart version in production, so an upstream release changes prod without a Git commit.</li><li>Running Flux and Argo CD on the same objects: they fight over every field.</li></ul></div>` },
]);
/* ================================ CI/CD ================================ */
add('cicd', [
{ after: 'artifacts', id: 'artifact-repos', t: 'Artifact Repositories: Nexus, Artifactory and Package Registries',
  b: `<p>An <b>artifact repository</b> stores what your builds produce (images, npm packages, JARs, Helm charts, zip files) and caches what your builds download from the internet. It is the warehouse between CI and deployment.</p>
<h3>Three kinds of repository</h3>
<div class="tw"><table><tr><th>Kind</th><th>Also called</th><th>What it does</th></tr>
<tr><td>Hosted</td><td>Local</td><td>Stores your own artifacts: <code>acme-npm-releases</code></td></tr>
<tr><td>Proxy</td><td>Remote</td><td>Caches a public registry (npmjs, Maven Central, PyPI, Docker Hub)</td></tr>
<tr><td>Group</td><td>Virtual</td><td>One URL that searches several repositories in order</td></tr></table></div>
<p>Formats supported by most products: Docker/OCI, npm, Maven/Gradle, PyPI, NuGet, Go, Helm, apt/yum and "raw/generic" files.</p>
<h3>Products</h3>
<ul><li>Self-hosted or SaaS: <b>Sonatype Nexus Repository</b>, <b>JFrog Artifactory</b>, Cloudsmith, Harbor (containers and Helm).</li><li>Built into your platform: GitHub Packages, GitLab Package Registry, Azure Artifacts, AWS CodeArtifact, Google Artifact Registry.</li></ul>
${C(`# .npmrc: everything goes through the company group repository
registry=https://nexus.example.com/repository/npm-group/
//nexus.example.com/repository/npm-group/:_authToken=\${NPM_TOKEN}
@acme:registry=https://nexus.example.com/repository/npm-acme/`)}
${C(`<!-- Maven settings.xml mirror: all downloads via Artifactory -->
<mirror>
  <id>company</id>
  <mirrorOf>*</mirrorOf>
  <url>https://acme.jfrog.io/artifactory/maven-virtual</url>
</mirror>`)}
<h3>Why teams use one</h3>
<ul><li><b>Speed and reliability</b>: CI downloads from a nearby cache; an outage of npmjs or Docker Hub does not stop your builds.</li><li><b>Build once, promote</b>: the exact artifact tested in staging is copied or re-tagged into a release repository, never rebuilt.</li><li><b>Control</b>: block packages with known vulnerabilities or bad licences, keep an audit trail of what was downloaded.</li><li><b>Retention</b>: cleanup policies delete old snapshots and untagged images, while releases stay immutable.</li></ul>
<h3>Dependency confusion</h3>
<p>If your private package is called <code>billing-utils</code> and an attacker publishes a public <code>billing-utils</code> with a higher version, a badly configured group repository may pick the public one. Use <b>scoped names</b> (<code>@acme/billing-utils</code>), route each scope to one repository only, and enable the "block public versions of internal names" feature if your product has it.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Overwriting a released version (<code>1.4.0</code>) with a new build. Make release repositories immutable.</li><li>No cleanup policy: a terabyte of nightly snapshots and a storage bill to match.</li><li>Tokens with publish rights stored in every developer's <code>.npmrc</code>; only CI should publish.</li></ul></div>` },

{ after: 'gha', id: 'ci-tools', t: 'The CI/CD Tool Landscape: GitLab CI, CircleCI, Buildkite and More',
  b: `<p>The concepts are the same everywhere: a pipeline defined as code in the repository, jobs running on runners or agents, caches, secrets, artifacts and environments. Once you know one tool well, learning another takes days, not months.</p>
<div class="tw"><table><tr><th>Tool</th><th>Config</th><th>Notes</th></tr>
<tr><td>GitHub Actions</td><td><code>.github/workflows/*.yml</code></td><td>Huge marketplace of actions; best when code is on GitHub</td></tr>
<tr><td>GitLab CI/CD</td><td><code>.gitlab-ci.yml</code></td><td>Built into GitLab with registry, environments and security scans</td></tr>
<tr><td>Jenkins</td><td><code>Jenkinsfile</code> (Groovy)</td><td>Self-hosted, endless plugins, more maintenance</td></tr>
<tr><td>Azure Pipelines</td><td><code>azure-pipelines.yml</code></td><td>Strong for Microsoft stacks, templates and approvals</td></tr>
<tr><td>CircleCI</td><td><code>.circleci/config.yml</code></td><td>SaaS, "orbs" for reuse, fast Docker builds</td></tr>
<tr><td>Buildkite</td><td><code>pipeline.yml</code></td><td>SaaS control plane, agents on your own machines; popular for large monorepos</td></tr>
<tr><td>TeamCity, Bitbucket Pipelines</td><td>Kotlin DSL / <code>bitbucket-pipelines.yml</code></td><td>JetBrains server; Atlassian-hosted</td></tr>
<tr><td>Tekton, Argo Workflows</td><td>Kubernetes custom resources</td><td>Pipelines as Pods inside your cluster</td></tr></table></div>
<h3>GitLab CI example</h3>
${C(`stages: [test, build, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA

test:
  stage: test
  image: node:24
  cache:
    key:
      files: [package-lock.json]
    paths: [.npm/]
  script:
    - npm ci --cache .npm --prefer-offline
    - npm test

build-image:
  stage: build
  image: docker:29
  services: [docker:29-dind]
  script:
    - echo "$CI_REGISTRY_PASSWORD" | docker login -u "$CI_REGISTRY_USER" --password-stdin "$CI_REGISTRY"
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

deploy-prod:
  stage: deploy
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual            # a person clicks to deploy
  script:
    - ./deploy.sh "$IMAGE"`)}
<p>Key GitLab ideas: <b>stages</b> run in order and jobs in a stage run in parallel (or use <code>needs:</code> for a graph); <b>rules</b> decide when a job runs; <b>environments</b> track what is deployed where; <code>include:</code> pulls shared templates from another project.</p>
<h3>Deployment-focused tools</h3>
<p>Some tools specialise in the CD half: Argo CD and Flux (GitOps), Spinnaker, Octopus Deploy and Harness (release orchestration with approvals and multi-environment promotion).</p>
<h3>How to choose</h3>
<ul><li>Start with what your code host includes (Actions on GitHub, GitLab CI on GitLab, Pipelines on Azure DevOps or Bitbucket).</li><li>Need your own hardware, GPUs or very large monorepos: self-hosted runners, Buildkite or Jenkins.</li><li>Check: secret handling and OIDC to clouds, caching, concurrency pricing, audit logs.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Putting all logic in CI YAML. Keep steps in scripts or a Makefile so they also run locally and moving CI tools is easy.</li><li>Privileged Docker-in-Docker on shared runners; prefer rootless BuildKit or a remote builder.</li></ul></div>` },
]);

/* ========================== INFRASTRUCTURE AS CODE ========================== */
add('iac', [
{ after: 'why', id: 'iac-concepts', t: 'IaC Concepts: Provisioning, Configuration Management and Immutable Servers',
  b: `<p>"Infrastructure as code" covers several jobs that different tools do well. Mixing them up leads to Terraform scripts that SSH into servers, or Ansible playbooks that try to manage cloud networks.</p>
<div class="tw"><table><tr><th>Job</th><th>Question</th><th>Typical tools</th></tr>
<tr><td>Provisioning</td><td>Which cloud resources exist? (networks, VMs, databases, DNS)</td><td>Terraform, OpenTofu, CloudFormation/CDK, Bicep, Pulumi, Crossplane</td></tr>
<tr><td>Configuration management</td><td>What is installed and configured inside a server?</td><td>Ansible, Chef, Puppet, Salt</td></tr>
<tr><td>Image building</td><td>What is baked into the machine or container image?</td><td>Packer, Dockerfiles, EC2 Image Builder</td></tr>
<tr><td>Application deployment</td><td>Which version of the app runs?</td><td>Helm, Argo CD, Flux, CI pipelines</td></tr></table></div>
<h3>Declarative vs imperative</h3>
<p><b>Declarative</b> tools take the end state ("3 subnets, one database") and work out the steps; running them twice changes nothing. <b>Imperative</b> scripts list steps ("create subnet, then...") and running them twice may create duplicates. Ansible is mostly declarative per task but runs tasks in order; Terraform and Kubernetes are fully declarative.</p>
<h3>Mutable vs immutable infrastructure</h3>
<ul><li><b>Mutable</b>: long-lived servers that are patched in place (Ansible, Chef, Puppet). Over time each server drifts a little: "configuration drift".</li><li><b>Immutable</b>: never change a running server; build a new image (Packer or a container image), deploy it, and throw the old one away. Rollback means going back to the previous image.</li></ul>
<p>Modern cloud setups prefer immutable images plus a small amount of boot-time configuration (<b>cloud-init</b> user data). Configuration management is still common for on-premises servers, network devices and VMs that cannot be replaced easily. See the <a href="#ansible">Ansible</a> topic.</p>
<h3>Push vs pull</h3>
<p>Ansible <b>pushes</b> from a control machine over SSH (no agent). Puppet and Chef agents <b>pull</b> their configuration from a server on a schedule. Salt supports both. GitOps tools pull too.</p>
<h3>Configuration as code vs infrastructure as code</h3>
<p>CaC usually means the settings of software (an nginx config, Jenkins jobs, feature flags) kept in Git and applied automatically; IaC means the resources themselves. Both share the same benefits:</p>
<ul><li>Every change is reviewed in a pull request and recorded in history.</li><li>Environments are reproducible: staging really matches production.</li><li>Disaster recovery is "run it again in another region", not "remember what we clicked".</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Using Terraform provisioners to install software on VMs instead of an image or cloud-init.</li><li>Changing production by hand "just once" and forgetting to update the code.</li></ul></div>` },

{ after: 'terraform', id: 'hcl-providers', t: 'HCL Syntax, Providers and Data Sources',
  b: `<p>Terraform (and OpenTofu) code is written in <b>HCL</b>, the HashiCorp Configuration Language. It is made of <b>blocks</b> with a type and labels, containing <b>arguments</b> (<code>name = value</code>) and nested blocks. All <code>.tf</code> files in a folder are read together, so file names are only for humans.</p>
${C(`terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"            # any 6.x, never 7.0
    }
  }
}

provider "aws" {
  region = "eu-west-1"
  default_tags {
    tags = { team = "shop", managed_by = "terraform" }
  }
}

provider "aws" {                    # a second configuration of the same provider
  alias  = "us_east_1"
  region = "us-east-1"
}

# data source: READ something that already exists
data "aws_caller_identity" "me" {}
data "aws_vpc" "main" {
  tags = { Name = "main" }
}

# resource: CREATE and manage something
resource "aws_s3_bucket" "assets" {
  bucket = "shop-assets-\${data.aws_caller_identity.me.account_id}"
}

resource "aws_acm_certificate" "cdn" {
  provider          = aws.us_east_1   # CloudFront certificates must be in us-east-1
  domain_name       = "cdn.example.com"
  validation_method = "DNS"
}`)}
<h3>The parts</h3>
<ul><li><b>Providers</b> are plugins that talk to an API (AWS, Azure, Google, Kubernetes, GitHub, Cloudflare, Datadog...). <code>terraform init</code> downloads them from the registry.</li><li><b>Resources</b> are things Terraform creates and owns. Address: <code>aws_s3_bucket.assets</code>.</li><li><b>Data sources</b> look up things owned elsewhere (another team's VPC, the latest AMI, the current account). Address: <code>data.aws_vpc.main</code>.</li><li>References create dependencies automatically: Terraform builds a graph and creates things in the right order, in parallel where it can. <code>terraform graph</code> prints it.</li></ul>
<h3>Versions and the lock file</h3>
<p>Version constraints: <code>= 1.2.0</code> exact, <code>&gt;= 1.2</code>, <code>~&gt; 6.0</code> (6.x). After <code>init</code>, <code>.terraform.lock.hcl</code> records the exact provider versions and checksums. <b>Commit it</b>, so CI and your laptop use the same build. <code>terraform init -upgrade</code> moves to newer allowed versions; <code>terraform providers lock -platform=linux_amd64 -platform=darwin_arm64</code> adds checksums for other machines.</p>
<p>Pin the Terraform CLI version too (a <code>.terraform-version</code> file read by tfenv or mise), because state written by a newer version may not be readable by an older one.</p>
<h3>Authentication</h3>
<p>Never write keys in <code>.tf</code> files. Providers read standard credentials: <code>AWS_PROFILE</code> or SSO on a laptop, OIDC federation in CI (<a href="#cicd-oidc">keyless access</a>), managed identities when running in the cloud.</p>
${C(`terraform fmt -recursive      # format
terraform validate            # check syntax and types
terraform console             # try expressions interactively
terraform providers           # which providers each module needs`)}
<div class="mistake"><b>Common mistakes</b><ul><li>No version constraint on providers; a new major version changes behaviour on the next <code>init</code>.</li><li>Adding <code>.terraform.lock.hcl</code> to <code>.gitignore</code>.</li><li>Using a data source to look up something the same configuration creates; reference the resource instead.</li></ul></div>` },

{ after: 'variables', id: 'types-validation', t: 'Types, Validation, Sensitive and Ephemeral Values',
  b: `<p>Input variables are the API of your configuration or module. Good types and validation catch mistakes at <code>plan</code> time, before anything changes in the cloud.</p>
<h3>Types</h3>
<p>Primitive: <code>string</code>, <code>number</code>, <code>bool</code>. Collections: <code>list(type)</code>, <code>set(type)</code>, <code>map(type)</code>. Structural: <code>object({...})</code> and <code>tuple([...])</code>. <code>any</code> skips checking (avoid it in modules).</p>
${C(`variable "env" {
  type        = string
  description = "Environment name"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging or prod."
  }
}

variable "db" {
  type = object({
    instance_class = string
    storage_gb     = optional(number, 20)   # default when omitted
    multi_az       = optional(bool, false)
  })
  validation {
    condition     = var.db.storage_gb >= 20 && var.db.storage_gb <= 2000
    error_message = "storage_gb must be between 20 and 2000."
  }
}

variable "db_password" {
  type      = string
  sensitive = true      # hidden in plan output
  ephemeral = true      # never written to state or plan files
}`)}
<h3>Where values come from (lowest to highest priority)</h3>
<ol class="flow"><li><span>Environment variables <code>TF_VAR_env=prod</code></span></li><li><span><code>terraform.tfvars</code>, then <code>terraform.tfvars.json</code></span></li><li><span><code>*.auto.tfvars</code> files, in alphabetical order</span></li><li><span><code>-var</code> and <code>-var-file</code> on the command line, in the order given</span></li></ol>
<p>A common layout: <code>envs/prod.tfvars</code>, <code>envs/staging.tfvars</code>, and CI runs <code>terraform plan -var-file=envs/prod.tfvars</code>.</p>
<h3>Sensitive is not secret</h3>
<p><code>sensitive = true</code> only hides values in CLI output. The value is still stored in plain text in the state file. <b>Ephemeral</b> values (Terraform 1.10+) are never stored. Use them with <b>write-only arguments</b> (1.11+), which providers mark with a <code>_wo</code> suffix:</p>
${C(`resource "aws_db_instance" "orders" {
  # ...
  password_wo         = var.db_password   # sent to AWS, never stored in state
  password_wo_version = 2                 # bump to rotate
}`)}
<p>Even simpler: let the service manage the secret (<code>manage_master_user_password = true</code> on RDS stores it in Secrets Manager).</p>
<h3>Outputs</h3>
${C(`output "db_endpoint" {
  value       = aws_db_instance.orders.endpoint
  description = "Hostname for the app config"
}
output "admin_token" {
  value     = random_password.admin.result
  sensitive = true
}
# terraform output -raw db_endpoint      (plain value for scripts)
# terraform output -json                 (everything, including sensitive)`)}
<h3>Preconditions, postconditions and checks</h3>
${C(`resource "aws_instance" "api" {
  ami           = data.aws_ami.app.id
  instance_type = var.instance_type
  lifecycle {
    precondition {
      condition     = data.aws_ami.app.architecture == "arm64"
      error_message = "The app image must be an arm64 AMI."
    }
  }
}

check "api_health" {        # runs after apply; failure is a warning, not an error
  data "http" "health" {
    url = "https://api.example.com/healthz"
  }
  assert {
    condition     = data.http.health.status_code == 200
    error_message = "API health check is failing."
  }
}`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Thinking <code>sensitive</code> protects the state file. Encrypt and restrict the state backend anyway.</li><li>Committing <code>prod.tfvars</code> with passwords in it.</li><li>Huge <code>any</code>-typed variables that accept anything and fail deep inside a resource.</li></ul></div>` },

{ after: 'modules', id: 'modules-registry', t: 'Module Structure, Sources, Versions and the Registry',
  b: `<p>Every Terraform folder is a module. The folder where you run <code>terraform plan</code> is the <b>root module</b>; folders it calls are <b>child modules</b>. Good modules are small, focused and versioned, like a library.</p>
<h3>Standard layout</h3>
${C(`modules/network/
  main.tf          # resources
  variables.tf     # inputs, with types, descriptions and validation
  outputs.tf       # what callers can use
  versions.tf      # required_version and required_providers (minimum versions)
  README.md        # generated with terraform-docs
  examples/basic/  # a small working root module
envs/prod/
  main.tf          # calls the modules
  backend.tf
  prod.tfvars`)}
<h3>Module sources</h3>
${C(`module "network" {                       # local folder
  source = "../../modules/network"
  cidr   = "10.20.0.0/16"
}

module "vpc" {                           # public registry
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 6.0"                     # pin; check the registry for the latest
  name    = "shop"
  cidr    = "10.30.0.0/16"
  azs             = ["eu-west-1a", "eu-west-1b", "eu-west-1c"]
  private_subnets = ["10.30.1.0/24", "10.30.2.0/24", "10.30.3.0/24"]
  public_subnets  = ["10.30.101.0/24", "10.30.102.0/24", "10.30.103.0/24"]
  enable_nat_gateway = true
}

module "queue" {                         # Git tag
  source = "git::https://github.com/acme/tf-modules.git//sqs-queue?ref=v1.4.0"
  name   = "orders"
}

module "bucket" {                        # one module call per map entry
  source   = "./modules/bucket"
  for_each = toset(["invoices", "exports", "uploads"])
  name     = "shop-\${each.key}"
}
# use outputs: module.vpc.private_subnets, module.bucket["invoices"].arn`)}
<p>After adding or changing a module source, run <code>terraform init</code> again. The <code>version</code> argument works only for registry sources; for Git use <code>?ref=</code> with a tag.</p>
<h3>The Terraform Registry</h3>
<ul><li><code>registry.terraform.io</code> lists providers and modules; <b>verified</b> and official ones are maintained by HashiCorp or partners. The community <code>terraform-aws-modules</code> set is widely used.</li><li>To publish a public module: a GitHub repository named <code>terraform-&lt;PROVIDER&gt;-&lt;NAME&gt;</code> with semantic-version tags.</li><li>HCP Terraform and other platforms offer a <b>private registry</b> for company modules. OpenTofu has its own registry with the same addresses.</li></ul>
<h3>Best practices</h3>
<ul><li>Child modules do not contain <code>provider</code> blocks; the root passes providers in (<code>providers = { aws = aws.us_east_1 }</code>).</li><li>Expose a few meaningful inputs with safe defaults rather than every argument of every resource.</li><li>Version company modules with semver tags and a changelog; breaking input changes mean a major version.</li><li>Do not nest modules many levels deep; flat is easier to understand and refactor.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li><code>?ref=main</code> on a Git module: a colleague's merge changes your production plan.</li><li>A "god module" that builds a whole environment with 80 variables.</li><li>Renaming a resource inside a published module without a <code>moved</code> block, so every user's plan wants to destroy and recreate it.</li></ul></div>` },

{ after: 'state-deep', id: 'state-ops', t: 'State Backends, Workspaces and State Commands',
  b: `<p>State maps your code to real cloud objects. It must be shared, locked, encrypted, backed up and rarely touched by hand.</p>
<h3>Backends</h3>
${C(`terraform {
  backend "s3" {
    bucket       = "acme-tfstate-prod"
    key          = "shop/network/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true     # S3-native locking (1.11+); DynamoDB locking is deprecated
  }
}`)}
<div class="tw"><table><tr><th>Backend</th><th>Locking</th></tr>
<tr><td><code>s3</code></td><td>Lock file in the bucket (<code>use_lockfile</code>)</td></tr>
<tr><td><code>azurerm</code></td><td>Blob lease</td></tr>
<tr><td><code>gcs</code></td><td>Lock object</td></tr>
<tr><td>HCP Terraform (<code>cloud</code> block)</td><td>Built in, plus remote runs and history</td></tr></table></div>
<p>Turn on bucket versioning (to recover a corrupted state), encryption and tight access. Backend blocks cannot use variables; pass per-environment values with <b>partial configuration</b>: <code>terraform init -backend-config=prod.s3.tfbackend</code>. Moving to a new backend: change the block and run <code>terraform init -migrate-state</code>.</p>
<h3>Workspaces</h3>
${C(`terraform workspace new staging
terraform workspace list
terraform workspace select staging
# inside code: terraform.workspace == "staging"`)}
<p>CLI workspaces keep several states for the <b>same</b> code in one backend. Good for short-lived copies (a test environment per branch). For dev/staging/prod most teams prefer <b>separate folders or state keys per environment</b>, because workspaces share backend credentials and make it easy to apply to the wrong one. (HCP Terraform "workspaces" are a different, bigger idea: one workspace per state with its own variables and permissions.)</p>
<h3>State commands</h3>
<div class="tw"><table><tr><th>Command</th><th>Use</th></tr>
<tr><td><code>terraform state list</code> / <code>state show ADDR</code></td><td>Inspect what is managed</td></tr>
<tr><td><code>terraform state mv A B</code></td><td>Rename an address (prefer a <code>moved</code> block, which is reviewed in a PR)</td></tr>
<tr><td><code>terraform state rm ADDR</code></td><td>Forget a resource without destroying it (prefer a <code>removed</code> block)</td></tr>
<tr><td><code>terraform state pull</code> / <code>push</code></td><td>Download or upload raw state (emergency only)</td></tr>
<tr><td><code>terraform force-unlock LOCK_ID</code></td><td>Remove a stuck lock after a crashed run; make sure nobody is applying</td></tr>
<tr><td><code>terraform state replace-provider</code></td><td>Switch provider source, e.g. after a fork or registry move</td></tr>
<tr><td><code>terraform apply -replace=ADDR</code></td><td>Force recreation of one resource (replaces the old <code>taint</code>)</td></tr>
<tr><td><code>terraform plan -refresh-only</code></td><td>See drift and update state without changing infrastructure</td></tr></table></div>
<h3>Splitting large state</h3>
<p>One state for everything means slow plans (every resource is refreshed), big blast radius and lock contention. Split by <b>layer</b> (network, data, platform, apps) and by <b>environment</b>. Pass values between them with outputs read through <code>terraform_remote_state</code>, or better, with data sources or a parameter store, so consumers do not need read access to the whole state. <code>-parallelism=N</code> (default 10) controls how many operations run at once.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Editing the JSON state by hand.</li><li><code>force-unlock</code> while a colleague's apply is still running.</li><li>A single state with 3,000 resources that takes 15 minutes to plan.</li></ul></div>` },

{ after: 'state-ops', id: 'refactoring', t: 'Refactoring Safely: import, moved and removed Blocks',
  b: `<p>Real infrastructure changes shape: resources created by hand must be adopted, names change, modules are split, things move to another state. Three blocks let you do all of this <b>in code</b>, reviewed in a pull request and shown in <code>plan</code>, instead of running risky state commands.</p>
<h3>import: adopt existing resources</h3>
${C(`import {
  to = aws_s3_bucket.logs
  id = "acme-legacy-logs"          # the provider's ID format, see the resource docs
}

# Many at once (1.7+)
import {
  for_each = { invoices = "acme-invoices", exports = "acme-exports" }
  to       = aws_s3_bucket.legacy[each.key]
  id       = each.value
}`)}
${C(`terraform plan -generate-config-out=generated.tf   # writes resource blocks for you
# review and tidy generated.tf, then:
terraform apply                                    # the plan says "1 to import"`)}
<p>The old <code>terraform import ADDR ID</code> command changes state immediately with no plan; the block is safer. Remove import blocks after they are applied (or keep them; they do nothing once imported).</p>
<h3>moved: rename without destroying</h3>
${C(`moved {
  from = aws_instance.web
  to   = aws_instance.api
}

moved {                             # moving into a module
  from = aws_security_group.api
  to   = module.api.aws_security_group.this
}

moved {                             # count -> for_each
  from = aws_subnet.private[0]
  to   = aws_subnet.private["eu-west-1a"]
}`)}
<p>Without the block, the plan would destroy the old address and create the new one: for a database, that is data loss. Keep <code>moved</code> blocks in shared modules for at least one major version, so every caller passes through them.</p>
<h3>removed: stop managing without destroying</h3>
${C(`removed {
  from = aws_s3_bucket.old_reports
  lifecycle {
    destroy = false                 # forget it; the bucket stays in AWS
  }
}`)}
<p>Use it when handing a resource to another team's state, or when retiring Terraform management of something that must live on. Then that team adds an <code>import</code> block on their side.</p>
<h3>Forcing a replacement</h3>
<p><code>terraform apply -replace=aws_instance.api</code> recreates one resource even though the code did not change (a broken VM). For automatic replacement when something else changes, use <code>lifecycle { replace_triggered_by = [...] }</code>.</p>
<div class="step-box"><b>Moving a resource between two states</b><p>1. In the old configuration, add a <code>removed</code> block with <code>destroy = false</code> and apply. 2. In the new configuration, add the resource and an <code>import</code> block and apply. The plan on both sides must show no destroy.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Renaming a resource and approving a plan that says "1 to destroy, 1 to add" without reading it.</li><li>Deleting the resource block to "stop managing" it: that destroys it. Use <code>removed</code>.</li><li>Importing with a different configuration than reality, so the next apply "fixes" production settings nobody meant to change.</li></ul></div>` },

{ after: 'tf-advanced', id: 'functions-expressions', t: 'Expressions, Built-in Functions and Meta-Arguments',
  b: `<p>HCL is not a full programming language, but its expressions and built-in functions cover almost everything a configuration needs. Try any of them in <code>terraform console</code>.</p>
<h3>Expressions</h3>
${C(`locals {
  # conditional
  instance_type = var.env == "prod" ? "m7g.large" : "t4g.small"

  # for expression -> list, with a filter
  public_cidrs = [for s in var.subnets : s.cidr if s.public]

  # for expression -> map
  role_by_user = { for u in var.users : u.name => u.role }

  # splat: one attribute from every instance
  instance_ids = aws_instance.web[*].id

  # string template with a directive
  hosts = <<-EOT
    %{ for h in var.hosts ~}
    server \${h}:8080;
    %{ endfor ~}
  EOT
}`)}
<h3>Functions you will use most</h3>
<div class="tw"><table><tr><th>Function</th><th>Example → result</th></tr>
<tr><td><code>merge</code></td><td><code>merge(local.default_tags, { app = "api" })</code></td></tr>
<tr><td><code>lookup</code> / <code>try</code></td><td><code>try(var.cfg.timeout, 30)</code> → 30 if missing</td></tr>
<tr><td><code>coalesce</code></td><td><code>coalesce(var.name, "default")</code> → first non-empty</td></tr>
<tr><td><code>length</code>, <code>contains</code>, <code>keys</code>, <code>values</code></td><td><code>contains(["a","b"], "a")</code> → true</td></tr>
<tr><td><code>flatten</code>, <code>distinct</code>, <code>toset</code></td><td>Turn nested lists into one list for <code>for_each</code></td></tr>
<tr><td><code>format</code>, <code>join</code>, <code>split</code>, <code>replace</code>, <code>lower</code></td><td><code>join(",", ["a","b"])</code> → "a,b"</td></tr>
<tr><td><code>jsonencode</code>, <code>yamlencode</code></td><td>Build IAM policies and config files from HCL objects</td></tr>
<tr><td><code>file</code>, <code>templatefile</code></td><td>Read a file; render a template with variables</td></tr>
<tr><td><code>cidrsubnet</code></td><td><code>cidrsubnet("10.0.0.0/16", 8, 2)</code> → "10.0.2.0/24"</td></tr>
<tr><td><code>can</code> (in validation)</td><td><code>can(regex("^[a-z]+$", var.name))</code></td></tr></table></div>
${C(`resource "aws_instance" "api" {
  # ...
  user_data = templatefile("\${path.module}/init.sh.tftpl", {
    app_port = 8080
    env      = var.env
  })
}

resource "aws_iam_policy" "read_assets" {
  name = "read-assets"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["s3:GetObject"]
      Resource = "\${aws_s3_bucket.assets.arn}/*"
    }]
  })
}`)}
<p>Providers can also ship their own functions (Terraform 1.8+), called as <code>provider::aws::arn_parse(arn)</code>.</p>
<h3>Meta-arguments (work on every resource)</h3>
<ul><li><code>count</code> / <code>for_each</code>: many copies (see <a href="#iac-tf-advanced">count and for_each</a>).</li><li><code>provider</code>: pick an aliased provider configuration.</li><li><code>depends_on</code>: an extra dependency Terraform cannot see from references, for example an IAM policy that must exist before a Lambda runs. Use rarely; it makes plans more conservative.</li><li><code>lifecycle</code>: <code>create_before_destroy</code>, <code>prevent_destroy</code>, <code>ignore_changes</code>, <code>replace_triggered_by</code>, <code>precondition</code>/<code>postcondition</code>.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li><code>timestamp()</code> or <code>uuid()</code> in a resource argument: the value changes on every plan.</li><li>Building JSON with string templates instead of <code>jsonencode</code>, and breaking it with one quote.</li><li><code>for_each</code> over values only known after apply (an ID of a resource being created): plan fails. Use keys you know in advance.</li></ul></div>` },

{ after: 'functions-expressions', id: 'provisioners', t: 'Provisioners and terraform_data: the Last Resort',
  b: `<p><b>Provisioners</b> run commands during resource creation or destruction. HashiCorp's own docs call them a last resort: Terraform cannot plan what a script will do, cannot detect drift in it, and a failed provisioner leaves the resource marked "tainted".</p>
<div class="tw"><table><tr><th>Provisioner</th><th>Runs</th></tr>
<tr><td><code>local-exec</code></td><td>A command on the machine running Terraform</td></tr>
<tr><td><code>remote-exec</code></td><td>Commands on the new server over SSH or WinRM</td></tr>
<tr><td><code>file</code></td><td>Copies a file to the new server</td></tr></table></div>
${C(`resource "aws_instance" "bastion" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t4g.micro"

  connection {
    type        = "ssh"
    host        = self.public_ip
    user        = "ubuntu"
    private_key = file("~/.ssh/bastion")
  }

  provisioner "remote-exec" {           # creation-time (default)
    inline = ["sudo apt-get update", "sudo apt-get install -y fail2ban"]
  }

  provisioner "local-exec" {            # destroy-time
    when       = destroy
    command    = "echo 'bastion \${self.id} removed' >> audit.log"
    on_failure = continue
  }
}`)}
<ul><li>Creation-time provisioners run only once, when the resource is created; changing the script later does nothing to existing servers.</li><li>Destroy-time provisioners can only use <code>self</code>, not other resources or variables.</li><li><code>on_failure = continue</code> ignores errors; the default <code>fail</code> taints the resource.</li></ul>
<h3>terraform_data instead of null_resource</h3>
<p>When you need to run something on a trigger (for example re-run a database seed script when its file changes), use the built-in <code>terraform_data</code> resource. It replaces the old <code>null_resource</code> from the null provider.</p>
${C(`resource "terraform_data" "seed" {
  triggers_replace = [filesha256("\${path.module}/seed.sql")]
  provisioner "local-exec" {
    command = "psql \\"$DATABASE_URL\\" -f \${path.module}/seed.sql"
  }
}`)}
<h3>Better alternatives</h3>
<ol class="flow"><li><span><b>User data / cloud-init</b>: the VM configures itself at boot, no SSH from Terraform needed.</span></li><li><span><b>Pre-built images</b> with Packer or containers: nothing to install at boot at all.</span></li><li><span><b>A provider resource</b> for the thing you want (a database user, a DNS record, a Kubernetes object).</span></li><li><span><b>Configuration management</b> (Ansible) or a CI step after <code>terraform apply</code>.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>SSH provisioners that need the CI runner to reach private servers, and keys stored in CI just for that.</li><li>Expecting a changed provisioner script to update servers that already exist.</li></ul></div>` },

{ after: 'tf-ci', id: 'scaling-terraform', t: 'Terraform at Scale: HCP Terraform, OpenTofu, Terragrunt, Atlantis and Infracost',
  b: `<p>One engineer running <code>terraform apply</code> from a laptop does not scale to 30 engineers and 200 states. Teams add a platform that runs plans in pull requests, stores state, enforces policy and shows cost.</p>
<h3>HCP Terraform and Terraform Enterprise</h3>
<p><b>HCP Terraform</b> (formerly Terraform Cloud) is HashiCorp's SaaS; <b>Terraform Enterprise</b> is the self-hosted version. HashiCorp is now part of IBM. Features:</p>
<ul><li>Remote state and remote runs: plans run on their workers, not on laptops.</li><li><b>VCS integration</b>: a pull request triggers a speculative plan; merging triggers apply (with optional approval).</li><li><b>Private registry</b> for modules and providers.</li><li><b>Policy as code</b> with Sentinel or OPA, and <b>run tasks</b> that call outside tools (security scanners, cost checks) between plan and apply.</li><li>Variable sets, team permissions, drift detection, audit logs.</li></ul>
<h3>Terraform licence and OpenTofu</h3>
<p>Since 1.6 (2023), Terraform is under the Business Source License, which restricts competing commercial use. <b>OpenTofu</b> is the open-source (MPL) fork under the Linux Foundation, using the same language and providers. It has added its own features, for example <b>state and plan encryption</b>, <code>-exclude</code> to skip resources, <code>for_each</code> on provider blocks, and variables allowed in backend and module source settings. Most code works in both; check feature differences if you switch.</p>
<h3>Other tools around Terraform</h3>
<div class="tw"><table><tr><th>Tool</th><th>Solves</th></tr>
<tr><td><b>Terragrunt</b></td><td>Keeps backend and provider settings DRY across many small stacks; runs stacks in dependency order (<code>terragrunt run --all plan</code>)</td></tr>
<tr><td><b>Atlantis</b></td><td>Self-hosted bot: comment <code>atlantis plan</code> / <code>atlantis apply</code> on a PR, with locking per project</td></tr>
<tr><td>Spacelift, env0, Scalr, Terramate</td><td>Commercial or open platforms similar to HCP Terraform, supporting OpenTofu too</td></tr>
<tr><td><b>Infracost</b></td><td>Posts the monthly cost difference of a plan in the PR</td></tr>
<tr><td>Checkov, Trivy, KICS, tflint</td><td>Static security and best-practice checks on code or plans</td></tr>
<tr><td>terraform test, Terratest</td><td>Unit-style tests with mocks; real deploy-and-check tests in Go</td></tr></table></div>
${C(`infracost breakdown --path .                       # monthly cost of the whole config
infracost diff --path . --compare-to base.json     # what this PR adds or saves`)}
<h3>A mature setup</h3>
<ol class="flow"><li><span>Small states per layer and environment, created from shared, versioned modules.</span></li><li><span>Every PR: fmt, validate, tflint, security scan, plan, cost diff posted as a comment.</span></li><li><span>Policy checks block forbidden changes (public buckets, missing tags, huge instance types).</span></li><li><span>Apply only from the pipeline, with approval for production; nobody has write credentials on their laptop.</span></li><li><span>Scheduled drift detection opens an issue when reality changes.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Running applies from laptops "just this once", so state and Git disagree.</li><li>Adopting Terragrunt, Atlantis and a SaaS platform all at once; start with the problem you have.</li></ul></div>` },
]);
/* ============================== AWS & CLOUD ============================== */
add('aws-gcp', [
{ after: 'map', id: 'cloud-computing', t: 'What Cloud Computing Is: Service Models, Deployment Models and Shared Responsibility',
  b: `<p><b>Cloud computing</b> means renting computing resources (servers, storage, databases, networks, software) over the internet, created on demand through an API and paid for by use. The standard NIST definition lists five traits: <b>on-demand self-service</b>, <b>broad network access</b>, <b>resource pooling</b> (many customers share the hardware), <b>rapid elasticity</b> and <b>measured service</b> (you pay for what you use).</p>
<h3>Service models</h3>
<div class="tw"><table><tr><th>Model</th><th>You manage</th><th>Examples</th></tr>
<tr><td>IaaS (infrastructure)</td><td>OS, runtime, app, data</td><td>EC2, Azure VMs, Compute Engine</td></tr>
<tr><td>CaaS (containers)</td><td>Containers and their config</td><td>EKS, ECS on Fargate, Cloud Run</td></tr>
<tr><td>PaaS (platform)</td><td>App code and data</td><td>Elastic Beanstalk, App Service, managed databases</td></tr>
<tr><td>FaaS (functions / serverless)</td><td>Single functions</td><td>Lambda, Azure Functions, Cloud Run functions</td></tr>
<tr><td>SaaS (software)</td><td>Only your users and data</td><td>Microsoft 365, Salesforce, GitHub</td></tr></table></div>
<p>Moving down the table, you control less and the provider does more. There is also DaaS (desktop as a service, e.g. Amazon WorkSpaces, Windows 365).</p>
<h3>Deployment models</h3>
<ul><li><b>Public cloud</b>: shared provider infrastructure (AWS, Azure, Google Cloud).</li><li><b>Private cloud</b>: cloud-style self-service on hardware used by one organisation (OpenStack, VMware, or a provider's dedicated region).</li><li><b>Hybrid cloud</b>: on-premises and public cloud connected and used together (VPN or Direct Connect / ExpressRoute; Azure Arc, AWS Outposts, Google Distributed Cloud).</li><li><b>Multi-cloud</b>: more than one public provider (see <a href="#aws-gcp-multi-cloud">Multi-Cloud</a>).</li><li><b>Sovereign / regional clouds</b>: regions run under local law and staff for government or regulated data.</li></ul>
<h3>The shared responsibility model</h3>
<p>The provider is responsible for security <b>of</b> the cloud (buildings, hardware, hypervisor, the managed service itself). You are responsible for security <b>in</b> the cloud: your data, identities and permissions, network rules, encryption settings and, for IaaS, the operating system and patches. The line moves with the service model: on EC2 you patch the OS; on Lambda AWS does.</p>
<div class="tw"><table><tr><th>Who patches...</th><th>EC2</th><th>RDS</th><th>Lambda</th><th>S3</th></tr>
<tr><td>Hardware, hypervisor</td><td>AWS</td><td>AWS</td><td>AWS</td><td>AWS</td></tr>
<tr><td>Operating system</td><td>You</td><td>AWS</td><td>AWS</td><td>AWS</td></tr>
<tr><td>Database engine version</td><td>You</td><td>AWS (you choose when)</td><td>-</td><td>-</td></tr>
<tr><td>IAM, data, public access settings</td><td>You</td><td>You</td><td>You</td><td>You</td></tr></table></div>
<h3>Why companies move to the cloud</h3>
<ul><li><b>CapEx to OpEx</b>: no buying servers years in advance; pay monthly.</li><li><b>Elasticity</b>: add capacity in minutes for a sale and remove it afterwards. <b>Scalability</b> is the ability to grow at all: <i>vertically</i> (bigger machine) or <i>horizontally</i> (more machines).</li><li>Managed services remove undifferentiated work (backups, failover, patching).</li><li>Global reach: deploy near users in many regions.</li></ul>
<h3>Pricing models</h3>
<p>Pay-as-you-go (per second or hour), <b>commitments</b> (Savings Plans, Reserved Instances, committed-use discounts) for steady load, <b>spot/preemptible</b> capacity at large discounts that can be taken back, and free tiers. Watch <b>data transfer out</b> (egress) and cross-zone traffic; they surprise many teams. See <a href="#finops-commitments">Commitments</a>.</p>
<h3>Trade-offs</h3>
<ul><li><b>Lock-in</b>: proprietary services (DynamoDB, Lambda) are productive but hard to move.</li><li>Costs can exceed on-premises for large, steady workloads; some companies "repatriate" those.</li><li>Outages of a whole region happen; design for them.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Believing "the cloud is secure, so we are secure": most cloud breaches are customer misconfigurations, like a public bucket.</li><li>Lifting and shifting VMs unchanged and expecting lower cost.</li></ul></div>` },

{ after: 'cloud-computing', id: 'cloud-infra', t: 'Inside the Cloud: Data Centers, Virtualization, Storage and Networking',
  b: `<p>Under the API, the cloud is physical: buildings full of servers, disks and switches. Knowing the layers helps you understand regions, instance types, storage choices and failure modes.</p>
<h3>Data centers, regions and zones</h3>
<ul><li>A <b>data center</b> holds rows of <b>racks</b>; each rack has servers, a top-of-rack switch and power units. Racks face each other in <b>hot and cold aisles</b> so cooling air flows one way. Power and cooling are the biggest running costs (measured by PUE, power usage effectiveness).</li><li>An <b>availability zone</b> is one or more data centers with independent power, cooling and network, a few kilometres from the others.</li><li>A <b>region</b> is a group of zones (usually 3+) in one metro area, connected by fast private links. Data stays in a region unless you copy it.</li><li><b>Edge locations</b> (hundreds of small sites) run CDN caches, DNS and edge functions close to users. <b>Local Zones</b> and similar put a few services in extra cities for low latency.</li></ul>
<h3>Virtualization</h3>
<ul><li>A <b>hypervisor</b> runs many virtual machines on one physical server. <b>Type 1</b> runs directly on hardware (KVM, Xen, Hyper-V, VMware ESXi; AWS Nitro is KVM-based with networking and storage moved to dedicated cards). <b>Type 2</b> runs on top of a desktop OS (VirtualBox, VMware Workstation).</li><li><b>Live migration</b>: some providers move a running VM to another host for maintenance without stopping it (Google Cloud does this routinely; on AWS you often get a "scheduled maintenance" event to stop and start).</li><li><b>Bare-metal instances</b> give you the whole server without a hypervisor layer: for your own hypervisor, licensing or special hardware access.</li><li><b>Containers</b> share one OS kernel on a VM and are lighter still (see <a href="#docker-container-internals">How Containers Work</a>).</li></ul>
<h3>Three kinds of storage</h3>
<div class="tw"><table><tr><th>Type</th><th>Accessed as</th><th>Examples</th><th>Use for</th></tr>
<tr><td>Block</td><td>A raw disk attached to one machine</td><td>EBS, Azure Managed Disks, Persistent Disk</td><td>Databases, boot disks</td></tr>
<tr><td>File</td><td>A shared network file system (NFS/SMB)</td><td>EFS, FSx, Azure Files, Filestore</td><td>Shared content, legacy apps</td></tr>
<tr><td>Object</td><td>HTTP API, whole objects by key</td><td>S3, Blob Storage, Cloud Storage</td><td>Files, backups, data lakes, static sites</td></tr></table></div>
<p>On-premises equivalents: a <b>SAN</b> (storage area network) gives servers block storage over a dedicated network; a <b>NAS</b> (network attached storage) serves files. Storage classes and <b>tiering</b> move rarely used data to cheaper, slower tiers (hot, cool, archive).</p>
<h3>Networking basics</h3>
<ul><li><b>Software-defined networking (SDN)</b>: networks are configured by API, not by plugging cables. Your <b>VPC</b> is a private network carved out of shared hardware using overlays (VXLAN-style encapsulation), much like <b>VLANs</b> split one physical switch into separate networks.</li><li><b>Latency</b> is how long one round trip takes (same zone: under a millisecond; across an ocean: 70 to 150 ms). <b>Throughput</b> is how much data per second. Chatty services must sit close together.</li><li>Connecting to on-premises: site-to-site <b>VPN</b> over the internet, or a private dedicated link (<b>AWS Direct Connect</b>, <b>Azure ExpressRoute</b>, <b>Google Cloud Interconnect</b>) for stable bandwidth.</li></ul>
<h3>Security foundations</h3>
<ul><li><b>Encryption at rest</b> with keys in a KMS, and <b>in transit</b> with TLS everywhere, including inside the VPC.</li><li><b>Zero trust</b>: no network is trusted by default; every request is authenticated and authorized by identity, wherever it comes from.</li><li><b>Firewalls / security groups</b> limit which ports and sources can reach each resource.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Putting all instances in one zone because it is the default, then losing everything when that zone fails.</li><li>Using a shared file system as a database disk; use block storage.</li></ul></div>` },

{ after: 'aws-iam', id: 'aws-iam-deep', t: 'AWS IAM in Depth: Policies, Roles and AssumeRole',
  b: `<p><b>IAM</b> (Identity and Access Management) decides who can do what on which AWS resource. Every API call is checked against it, so IAM is the most important security control in AWS.</p>
<h3>Identities</h3>
<ul><li><b>Root user</b>: the account owner. Enable MFA, delete its access keys, and never use it day to day.</li><li><b>IAM users and groups</b>: long-lived identities with passwords or access keys. Avoid them for people; use <b>IAM Identity Center</b> (SSO) so humans get short-lived role sessions.</li><li><b>Roles</b>: identities with no permanent credentials. Someone or something <i>assumes</i> a role and gets temporary keys from STS. EC2 instances, Lambda functions, ECS tasks, EKS pods, CI pipelines and other accounts all use roles.</li></ul>
<h3>A policy</h3>
${C(`{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ReadInvoices",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": [
        "arn:aws:s3:::acme-invoices",
        "arn:aws:s3:::acme-invoices/*"
      ],
      "Condition": {
        "StringEquals": { "aws:PrincipalTag/team": "billing" }
      }
    }
  ]
}`)}
<h3>Identity-based vs resource-based policies</h3>
<ul><li><b>Identity-based</b> policies attach to a user, group or role: "this role may read that bucket".</li><li><b>Resource-based</b> policies attach to the resource and name who may use it: S3 bucket policies, KMS key policies, SQS queue policies, Lambda permissions. They are how you grant access to another account.</li><li>A role's <b>trust policy</b> is a special resource-based policy: it says who may assume the role.</li></ul>
${C(`{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "ec2.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}`)}
${C(`aws sts get-caller-identity                     # who am I right now?
aws sts assume-role --role-arn arn:aws:iam::222233334444:role/deployer \\
  --role-session-name ci-run-812                # returns temporary keys
aws configure sso                               # human login through Identity Center`)}
<p>An <b>instance profile</b> is the wrapper that attaches a role to an EC2 instance; the app gets rotating credentials from the instance metadata service (require IMDSv2). EKS pods use EKS Pod Identity or IRSA; CI uses OIDC federation.</p>
<h3>How AWS decides</h3>
<ol class="flow"><li><span>Everything starts as <b>denied</b>.</span></li><li><span>An explicit <b>Deny</b> anywhere wins over any Allow.</span></li><li><span>Organization guardrails (SCPs, RCPs), permission boundaries and session policies must also allow it: they set the maximum, they never grant.</span></li><li><span>Then an identity-based or resource-based <b>Allow</b> is needed.</span></li></ol>
<h3>Least privilege in practice</h3>
<ul><li>Start from AWS managed policies only for experiments; write narrow customer-managed policies for production.</li><li><b>IAM Access Analyzer</b> finds resources shared outside your account and can generate policies from CloudTrail activity.</li><li>Use tags and conditions (ABAC) to scale: "may manage resources tagged with my team".</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Access keys for a person committed to Git; bots find them within minutes.</li><li><code>"Action": "*"</code>, <code>"Resource": "*"</code> on an app role.</li><li>Forgetting that <code>s3:ListBucket</code> applies to the bucket ARN and <code>s3:GetObject</code> to <code>bucket/*</code>.</li></ul></div>` },

{ after: 'aws-iam-deep', id: 'aws-vpc', t: 'AWS VPC in Depth: CIDR, Subnets, Route Tables and Gateways',
  b: `<p>A <b>VPC</b> (Virtual Private Cloud) is your private network in one AWS region. Everything with an IP address (EC2, RDS, load balancers, Lambda in a VPC, EKS pods) lives in one of its <b>subnets</b>.</p>
<h3>Address plan</h3>
<p>Pick a <b>CIDR block</b> between /16 (65,536 addresses) and /28 that does not overlap your offices or other VPCs you may connect later, for example <code>10.30.0.0/16</code>. Each subnet sits in <b>one availability zone</b> and gets a slice, like <code>10.30.1.0/24</code>. AWS reserves 5 addresses in every subnet. Plan big: EKS pods each take a VPC IP by default.</p>
<h3>What makes a subnet public or private</h3>
<p>Only its <b>route table</b>. A public subnet has a route <code>0.0.0.0/0 → internet gateway</code>. A private subnet has no such route; it reaches the internet (for updates, external APIs) through a <b>NAT gateway</b> placed in a public subnet.</p>
${C(`Public route table             Private route table (zone a)
10.30.0.0/16  -> local         10.30.0.0/16  -> local
0.0.0.0/0     -> igw-0abc      0.0.0.0/0     -> nat-0zonea
                               pl-s3 (prefix list) -> vpce-s3 (gateway endpoint)`)}
<div class="tw"><table><tr><th>Piece</th><th>Job</th></tr>
<tr><td>Internet gateway</td><td>Two-way internet access for resources with public IPs</td></tr>
<tr><td>NAT gateway</td><td>Outbound-only internet for private subnets; one per zone for resilience; charged per hour and per GB</td></tr>
<tr><td>Elastic IP</td><td>A fixed public IPv4 address you own until released (all public IPv4 addresses are charged per hour)</td></tr>
<tr><td>Gateway endpoint</td><td>Free private route to S3 and DynamoDB, avoiding NAT charges</td></tr>
<tr><td>Interface endpoint (PrivateLink)</td><td>A private IP in your subnet for an AWS service (ECR, Secrets Manager, STS) or a partner service</td></tr></table></div>
<h3>Security groups vs network ACLs</h3>
<div class="tw"><table><tr><th></th><th>Security group</th><th>Network ACL</th></tr>
<tr><td>Attached to</td><td>A network interface (instance, RDS, load balancer)</td><td>A subnet</td></tr>
<tr><td>State</td><td>Stateful: replies are allowed automatically</td><td>Stateless: allow both directions, including ephemeral ports</td></tr>
<tr><td>Rules</td><td>Allow only</td><td>Allow and deny, numbered, first match wins</td></tr>
<tr><td>Trick</td><td>Reference another group: "allow 5432 from sg-app"</td><td>Block a bad IP range for a whole subnet</td></tr></table></div>
<h3>Connecting networks</h3>
<ul><li><b>VPC peering</b>: direct link between two VPCs; not transitive (A–B and B–C does not give A–C).</li><li><b>Transit Gateway</b>: a hub that connects many VPCs and VPNs.</li><li><b>Site-to-Site VPN</b> or <b>Direct Connect</b> to on-premises.</li><li><b>VPC Flow Logs</b> record accepted and rejected connections for debugging and security.</li></ul>
<div class="step-box"><b>A standard layout</b><p>Three zones; in each, one public subnet (load balancers, NAT gateway) and one or two private subnets (apps, then databases). Only the load balancer is reachable from the internet; databases accept connections only from the app security group.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>A /24 VPC that runs out of IPs once EKS is added.</li><li>One NAT gateway for all zones: if its zone fails, every private subnet loses internet access (and you pay cross-zone traffic).</li><li>Pulling container images through NAT at high volume instead of using VPC endpoints.</li><li>Opening port 22 to <code>0.0.0.0/0</code>; use Systems Manager Session Manager instead of SSH.</li></ul></div>` },

{ after: 'aws-vpc', id: 'aws-ec2', t: 'EC2: Instance Types, AMIs, Launch Templates, Auto Scaling and Load Balancers',
  b: `<p><b>EC2</b> gives you virtual machines (instances). Even if you use containers or Lambda, EC2 concepts show up everywhere: node groups, instance types, load balancers.</p>
<h3>Reading an instance type</h3>
<p><code>m8g.xlarge</code> = family <b>m</b> (general purpose), generation <b>8</b>, attribute <b>g</b> (Graviton ARM CPU), size <b>xlarge</b> (4 vCPU, 16 GiB). Families: <b>t</b> burstable, <b>m</b> general, <b>c</b> compute, <b>r/x</b> memory, <b>i/d</b> local storage, <b>p/g</b> GPU. Other letters: <b>i</b> Intel, <b>a</b> AMD, <b>d</b> local NVMe, <b>n</b> faster network.</p>
<p><b>Burstable (t) instances</b> earn <b>CPU credits</b> while idle and spend them when busy. When credits run out, a <i>standard</i> instance is throttled to its baseline; <i>unlimited</i> mode keeps going and bills extra. Good for dev boxes, bad for steady load.</p>
<h3>Purchasing options</h3>
<div class="tw"><table><tr><th>Option</th><th>Discount</th><th>Use for</th></tr>
<tr><td>On-Demand</td><td>None</td><td>Spiky or short-lived work</td></tr>
<tr><td>Savings Plans / Reserved Instances</td><td>Large, for 1 or 3 year commitment</td><td>Steady baseline</td></tr>
<tr><td>Spot</td><td>Up to about 90%</td><td>Interruptible work: CI, batch, stateless nodes. Two-minute warning before reclaim</td></tr>
<tr><td>Dedicated Hosts / Instances</td><td>None (premium)</td><td>Licensing or compliance needing your own hardware</td></tr>
<tr><td>Capacity Reservations</td><td>None by itself</td><td>Guarantee capacity in a zone for an event</td></tr></table></div>
<h3>Launching instances</h3>
<ul><li><b>AMI</b> (Amazon Machine Image): the disk image to boot. Build your own "golden" AMIs with Packer or EC2 Image Builder.</li><li><b>Key pairs</b> for SSH exist, but prefer <b>Systems Manager Session Manager</b>: no open port 22, access through IAM and logged.</li><li><b>User data</b>: a script or cloud-init config that runs on first boot.</li><li><b>Storage</b>: EBS volumes (network disks that survive stop/start): <code>gp3</code> general SSD with configurable IOPS, <code>io2</code> for high IOPS databases, <code>st1</code>/<code>sc1</code> HDD for throughput or cold data. <b>Instance store</b> disks are fast but wiped when the instance stops.</li><li><b>Launch templates</b> hold all of this (AMI, type, security groups, user data, IMDSv2 required). Old launch configurations are legacy.</li></ul>
${C(`#!/bin/bash
# user data: runs once at first boot as root
dnf install -y amazon-cloudwatch-agent
aws s3 cp s3://acme-config/api.env /etc/api.env
systemctl enable --now api`)}
<h3>Auto Scaling groups</h3>
<p>An <b>Auto Scaling group</b> (ASG) keeps between min and max instances from a launch template across several zones, replaces unhealthy ones and scales with policies:</p>
<ul><li><b>Target tracking</b>: keep average CPU at 50% (the usual choice).</li><li><b>Step</b> and <b>simple</b> scaling: react to CloudWatch alarms.</li><li><b>Scheduled</b>: scale up at 08:00, down at 20:00. <b>Predictive</b>: learns daily patterns.</li><li>Health checks: EC2 status, or the load balancer's health check (better: catches a hung app).</li><li><b>Instance refresh</b> rolls out a new launch template version gradually.</li></ul>
<h3>Elastic Load Balancing</h3>
<div class="tw"><table><tr><th>Type</th><th>Layer</th><th>Use</th></tr>
<tr><td>Application (ALB)</td><td>7 (HTTP)</td><td>Path/host routing, HTTPS, WebSockets, gRPC, OIDC auth</td></tr>
<tr><td>Network (NLB)</td><td>4 (TCP/UDP)</td><td>Very high throughput, static IPs, non-HTTP protocols</td></tr>
<tr><td>Gateway (GWLB)</td><td>3</td><td>Insert firewall appliances</td></tr></table></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Running production on <code>t</code> instances, then a slow day when credits run out.</li><li>Storing data on instance store or on the root volume of an ASG instance that may be replaced any time.</li><li>Allowing IMDSv1, which made SSRF attacks able to steal instance credentials.</li></ul></div>` },

{ after: 'aws-ec2', id: 'aws-containers', t: 'Containers on AWS: ECS, Fargate and EKS',
  b: `<p>AWS offers two container orchestrators, each able to run on EC2 instances you manage or on <b>Fargate</b>, where AWS runs the servers and you pay per task's CPU and memory.</p>
<h3>ECS (Elastic Container Service)</h3>
<div class="tw"><table><tr><th>Concept</th><th>Meaning</th></tr>
<tr><td>Cluster</td><td>A logical group of capacity</td></tr>
<tr><td>Task definition</td><td>A versioned JSON spec: images, CPU/memory, ports, environment, secrets, IAM roles, logging</td></tr>
<tr><td>Task</td><td>A running copy of a task definition (like a Pod)</td></tr>
<tr><td>Service</td><td>Keeps N tasks running, does rolling or blue-green deploys, registers tasks with a load balancer</td></tr>
<tr><td>Capacity provider</td><td>Where tasks run: Fargate, Fargate Spot, or an Auto Scaling group of EC2 instances running the <b>ECS container agent</b></td></tr></table></div>
${C(`{
  "family": "orders-api",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "512",
  "memory": "1024",
  "runtimePlatform": { "cpuArchitecture": "ARM64", "operatingSystemFamily": "LINUX" },
  "executionRoleArn": "arn:aws:iam::123456789012:role/ecsTaskExecution",
  "taskRoleArn": "arn:aws:iam::123456789012:role/orders-api",
  "containerDefinitions": [{
    "name": "api",
    "image": "123456789012.dkr.ecr.eu-west-1.amazonaws.com/orders-api:1.4.0",
    "portMappings": [{ "containerPort": 8080 }],
    "secrets": [{ "name": "DB_PASSWORD",
                  "valueFrom": "arn:aws:secretsmanager:eu-west-1:123456789012:secret:orders-db" }],
    "logConfiguration": { "logDriver": "awslogs",
      "options": { "awslogs-group": "/ecs/orders-api", "awslogs-region": "eu-west-1",
                   "awslogs-stream-prefix": "api" } }
  }]
}`)}
<p>Two roles matter: the <b>execution role</b> lets ECS pull the image and read secrets; the <b>task role</b> is what your code uses to call AWS.</p>
<h3>EKS (Elastic Kubernetes Service)</h3>
<ul><li>AWS runs the Kubernetes control plane; you choose node options: <b>managed node groups</b> (ASGs AWS helps upgrade), <b>Karpenter</b>, <b>Fargate profiles</b> (one Pod per micro-VM), or <b>EKS Auto Mode</b>, where AWS also manages nodes, load balancer and storage add-ons.</li><li>Pods get VPC IP addresses (VPC CNI), AWS permissions through <b>EKS Pod Identity</b> (or IRSA), and people get cluster access through <b>access entries</b> mapped to IAM.</li><li>The AWS Load Balancer Controller turns Services and Ingress/Gateway objects into NLBs and ALBs.</li></ul>
<h3>ECS or EKS?</h3>
<div class="tw"><table><tr><th></th><th>ECS</th><th>EKS</th></tr>
<tr><td>Learning curve</td><td>Small; AWS-native concepts</td><td>Kubernetes: large, but a portable skill</td></tr>
<tr><td>Ecosystem</td><td>AWS integrations</td><td>Helm, operators, Argo CD, service meshes, any CNCF tool</td></tr>
<tr><td>Cost</td><td>No control-plane fee</td><td>Fee per cluster hour</td></tr>
<tr><td>Portability</td><td>AWS only</td><td>Runs the same on other clouds</td></tr></table></div>
<p>Small teams fully on AWS are often happiest with ECS on Fargate. Organisations with many teams, platform engineers or a multi-cloud need choose EKS.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Giving the task role the permissions meant for the execution role, or the reverse.</li><li>Fargate tasks in private subnets with no NAT or VPC endpoints: they cannot pull images and fail with a vague error.</li><li>Choosing EKS for two services because "everyone uses Kubernetes".</li></ul></div>` },

{ after: 'aws-containers', id: 'aws-lambda', t: 'AWS Lambda, API Gateway and the Trade-offs of Serverless',
  b: `<p><b>Lambda</b> runs your function when an event arrives and bills per request and per millisecond of run time (by memory size). There are no servers to patch and it scales from zero to thousands of parallel copies by itself. This is <b>Function as a Service</b> (FaaS); Azure Functions and Cloud Run functions are the equivalents.</p>
${C(`// index.mjs  (runtime nodejs22.x, handler index.handler)
export const handler = async (event) => {
  const orderId = event.pathParameters?.id;
  return {
    statusCode: 200,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ orderId, status: "shipped" }),
  };
};`)}
<h3>Triggers (event sources)</h3>
<ul><li><b>Synchronous</b>: API Gateway, Function URLs, Application Load Balancer. The caller waits for the answer.</li><li><b>Asynchronous</b>: S3 uploads, SNS, EventBridge rules and schedules. Lambda queues the event and retries on failure; send failures to a dead-letter destination.</li><li><b>Polling</b>: SQS, Kinesis, DynamoDB Streams, Kafka. Lambda reads batches for you.</li></ul>
<h3>Limits to remember</h3>
<ul><li>Maximum run time <b>15 minutes</b>; memory 128 MB to 10 GB (CPU grows with memory); <code>/tmp</code> up to 10 GB.</li><li>Synchronous request and response payloads up to 6 MB.</li><li>Concurrency is limited per account and region (a quota you can raise); <b>reserved concurrency</b> caps or guarantees it per function.</li><li>Code as a zip (up to 250 MB unzipped, including layers) or a container image up to 10 GB.</li></ul>
<h3>Cold starts</h3>
<p>The first request to a new copy must start a runtime and run your init code: from under 100 ms (small Node/Python) to seconds (big Java apps in a VPC). Reduce it with smaller packages, lazy imports, ARM (Graviton) functions, <b>SnapStart</b> (Java, Python, .NET: restores a snapshot of the initialised function) or <b>provisioned concurrency</b> (pre-warmed copies you pay for).</p>
<h3>Versions, aliases, layers, runtimes</h3>
<ul><li>Publishing creates an immutable <b>version</b> (1, 2, 3). An <b>alias</b> such as <code>live</code> points to a version and can split traffic (90% v7, 10% v8) for canary releases.</li><li><b>Layers</b> share libraries between functions. <b>Custom runtimes</b> (<code>provided.al2023</code>) run any language, for example Rust or Go binaries.</li></ul>
<h3>API Gateway</h3>
<p><b>HTTP APIs</b> are cheaper and simpler (JWT auth, CORS, Lambda and HTTP backends); <b>REST APIs</b> add API keys, usage plans, request validation and WAF; <b>WebSocket APIs</b> for two-way connections. Integrations time out after about 29 seconds by default, so long work belongs in a queue. Lambda <b>Function URLs</b> give a function its own HTTPS endpoint with no gateway at all.</p>
<h3>Edge functions</h3>
<p><b>CloudFront Functions</b> (tiny JavaScript, sub-millisecond, header rewrites and redirects) and <b>Lambda@Edge</b> (full Lambda at regional edge caches, can call the network) run code close to users.</p>
<h3>When serverless fits and when it does not</h3>
<div class="tw"><table><tr><th>Good fit</th><th>Poor fit</th></tr>
<tr><td>Spiky or low traffic; glue between services; file processing; scheduled jobs; webhooks</td><td>Steady high traffic (containers are cheaper); jobs over 15 minutes; very low latency at p99; heavy connection pools to relational databases (use RDS Proxy)</td></tr></table></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Lambda A calling Lambda B synchronously in a chain: you pay for both waiting. Use events or Step Functions.</li><li>No reserved concurrency, so a burst opens 1,000 database connections.</li><li>Non-idempotent handlers: asynchronous and SQS events can be delivered more than once.</li></ul></div>` },

{ after: 'aws-lambda', id: 'aws-storage', t: 'S3 in Depth: Buckets, Storage Classes, Lifecycle and Versioning',
  b: `<p><b>Amazon S3</b> is object storage: you store <b>objects</b> (any bytes up to 5 TB, with metadata) under <b>keys</b> in <b>buckets</b>. Bucket names are global. "Folders" are only key prefixes like <code>invoices/2026/12/</code>. S3 has strong read-after-write consistency and is designed for eleven nines of durability.</p>
<h3>Storage classes</h3>
<div class="tw"><table><tr><th>Class</th><th>For</th><th>Note</th></tr>
<tr><td>Standard</td><td>Hot data</td><td>Default</td></tr>
<tr><td>Intelligent-Tiering</td><td>Unknown or changing access</td><td>Moves objects between tiers automatically for a small monitoring fee</td></tr>
<tr><td>Standard-IA / One Zone-IA</td><td>Read rarely, needed fast</td><td>Retrieval fee and 30-day minimum; One Zone keeps data in one zone</td></tr>
<tr><td>Glacier Instant Retrieval</td><td>Archive read a few times a year</td><td>Milliseconds to read</td></tr>
<tr><td>Glacier Flexible Retrieval</td><td>Archive</td><td>Minutes to hours to restore</td></tr>
<tr><td>Glacier Deep Archive</td><td>Compliance archives kept for years</td><td>Cheapest; up to 12 or more hours to restore</td></tr>
<tr><td>Express One Zone</td><td>Very low latency for analytics and ML</td><td>Directory buckets in one zone</td></tr></table></div>
<h3>Lifecycle rules</h3>
${C(`{
  "Rules": [{
    "ID": "logs-tiering",
    "Status": "Enabled",
    "Filter": { "Prefix": "logs/" },
    "Transitions": [
      { "Days": 30,  "StorageClass": "STANDARD_IA" },
      { "Days": 180, "StorageClass": "GLACIER" }
    ],
    "Expiration": { "Days": 730 },
    "NoncurrentVersionExpiration": { "NoncurrentDays": 30 },
    "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 7 }
  }]
}`)}
<h3>Versioning and protection</h3>
<ul><li><b>Versioning</b> keeps every version of every object; a delete only adds a "delete marker". It protects against accidents and ransomware, but old versions cost money: expire them with lifecycle rules.</li><li><b>Object Lock</b> (WORM) makes versions undeletable for a retention period: for compliance and backup protection.</li><li><b>Replication</b> copies objects to another region or account.</li></ul>
<h3>Security defaults</h3>
<ul><li>New buckets have <b>Block Public Access</b> on and ACLs disabled; keep it that way and serve public files through CloudFront.</li><li>All new objects are encrypted (SSE-S3) by default; use SSE-KMS when you need key-level access control and audit.</li><li>Grant access with IAM and bucket policies. Share single objects temporarily with <b>presigned URLs</b>:</li></ul>
${C(`aws s3 cp report.pdf s3://acme-reports/2026/12/report.pdf
aws s3 presign s3://acme-reports/2026/12/report.pdf --expires-in 900   # 15 minutes
aws s3 sync ./site s3://acme-site --delete
aws s3api put-bucket-versioning --bucket acme-reports --versioning-configuration Status=Enabled`)}
<h3>Block and file storage next to S3</h3>
<p><b>EBS</b> is block storage for one EC2 instance (snapshots are stored in S3 behind the scenes). <b>EFS</b> is an NFS file system many instances and containers share; <b>FSx</b> offers Windows, Lustre, NetApp ONTAP and OpenZFS file systems. <b>AWS Backup</b> runs central backup plans (EBS, RDS, DynamoDB, EFS, S3) with retention rules and cross-account copies.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Turning off Block Public Access to host a website, then accidentally exposing other prefixes.</li><li>Versioning on, no lifecycle rule for old versions, and a bill that grows every month.</li><li>Millions of tiny objects moved to Glacier, where per-object fees cost more than the storage saves.</li></ul></div>` },

{ after: 'aws-storage', id: 'aws-databases', t: 'AWS Databases: RDS, Aurora and DynamoDB',
  b: `<h3>RDS: managed relational databases</h3>
<p><b>RDS</b> runs PostgreSQL, MySQL, MariaDB, SQL Server, Oracle and Db2 for you: provisioning, patching, automated backups with point-in-time restore, and monitoring. You choose a <b>DB instance class</b> (like <code>db.r8g.large</code>) and storage (gp3 or io2).</p>
<ul><li><b>Multi-AZ</b>: a synchronous standby in another zone; automatic failover in about a minute or two, same endpoint. It is for availability, not for reads (the Multi-AZ <i>cluster</i> option adds two readable standbys).</li><li><b>Read replicas</b>: asynchronous copies for read scaling or a cross-region copy; your app must send reads to them.</li><li><b>RDS Proxy</b>: pools connections, important with Lambda.</li><li>Store the master password in Secrets Manager (<code>manage_master_user_password</code>) and connect with TLS.</li></ul>
<h3>Aurora</h3>
<p><b>Aurora</b> is AWS's re-engineered MySQL- and PostgreSQL-compatible engine. Storage is a shared, self-healing volume with six copies across three zones; up to 15 low-lag read replicas share it, so failover is fast. <b>Aurora Serverless v2</b> scales capacity in small steps (and can pause at zero for idle dev databases). <b>Global Database</b> replicates to other regions in about a second. It costs more than plain RDS; choose it for high availability and read-heavy loads.</p>
<h3>DynamoDB: key-value and document NoSQL</h3>
<p><b>DynamoDB</b> is serverless: no instances, single-digit millisecond reads at any scale. Data is organised as <b>tables</b> of <b>items</b> (up to 400 KB) with <b>attributes</b>.</p>
<ul><li><b>Primary key</b>: a <i>partition key</i> alone, or partition key plus <i>sort key</i>. The partition key decides where data lives; pick one with many distinct values so load spreads evenly.</li><li><b>Global secondary indexes</b> (GSI): another key to query by, can be added any time, eventually consistent. <b>Local secondary indexes</b> (LSI): same partition key, different sort key, only at table creation.</li><li><b>Capacity</b>: on-demand (pay per request, the usual default) or provisioned with auto scaling for steady, predictable load.</li><li><b>Streams</b> deliver every change (for 24 hours) to Lambda or Kinesis: build event-driven flows. <b>TTL</b> deletes expired items for free. Transactions across items exist.</li></ul>
${C(`# Query = efficient, by key. Scan = reads the whole table (avoid).
aws dynamodb query --table-name Orders \\
  --key-condition-expression "customerId = :c AND begins_with(sk, :p)" \\
  --expression-attribute-values '{":c":{"S":"C#42"},":p":{"S":"ORDER#2026-12"}}'

# Develop offline with DynamoDB Local
docker run -p 8000:8000 amazon/dynamodb-local
aws dynamodb list-tables --endpoint-url http://localhost:8000`)}
<p><b>Data modelling</b> in DynamoDB starts from access patterns, not entities: list the queries first, then design keys (often several entity types in one table: "single-table design"). See <a href="#nosql">NoSQL</a> for the general ideas.</p>
<h3>Choosing</h3>
<div class="tw"><table><tr><th>Need</th><th>Choose</th></tr>
<tr><td>Relational data, joins, ad-hoc queries, existing SQL skills</td><td>RDS PostgreSQL (or Aurora when HA and scale justify it)</td></tr>
<tr><td>Known key-based access at huge scale, serverless apps</td><td>DynamoDB</td></tr>
<tr><td>Cache, sessions, rate limits</td><td>ElastiCache (Valkey/Redis OSS) or MemoryDB</td></tr></table></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Thinking Multi-AZ standbys serve reads, or that read replicas give automatic failover.</li><li>A DynamoDB partition key like <code>status</code> with three values: hot partitions and throttling.</li><li>Using <code>Scan</code> with a filter in a request path.</li><li>Public accessibility enabled on an RDS instance.</li></ul></div>` },

{ after: 'aws-databases', id: 'aws-edge-dns', t: 'CloudFront and Route 53: CDN, DNS and Routing Policies',
  b: `<h3>CloudFront: the AWS CDN</h3>
<p>A <b>distribution</b> serves your content from hundreds of edge locations. It has one or more <b>origins</b> (an S3 bucket, a load balancer, API Gateway, any HTTP server) and <b>cache behaviours</b> that match paths (<code>/static/*</code>, <code>/api/*</code>) to an origin, a cache policy and allowed methods.</p>
<ul><li>Cache keys and TTLs come from <b>cache policies</b>; what is forwarded to the origin (headers, cookies, query strings) from <b>origin request policies</b>. Forward as little as possible to get a high hit ratio.</li><li>Serve private S3 buckets through <b>Origin Access Control</b> (OAC): only CloudFront can read the bucket.</li><li>TLS certificates for CloudFront must be in ACM in <b>us-east-1</b>.</li><li>Add AWS WAF for bot and attack filtering; signed URLs or cookies for paid content.</li></ul>
${C(`# After deploying a new site version with fixed file names:
aws cloudfront create-invalidation --distribution-id E1ABCDEF2GHIJ --paths "/index.html" "/"
# Better: fingerprinted file names (app.3f9c1.js) cached for a year, so only index.html needs invalidating`)}
<p>Invalidations remove objects from edge caches; a limited number of paths per month are free, then they cost money and take a minute or more.</p>
<h3>Route 53: DNS</h3>
<ul><li>A <b>hosted zone</b> holds the records for a domain. <b>Public</b> zones answer the internet; <b>private</b> zones answer only inside chosen VPCs (split-horizon DNS).</li><li>Record types: A, AAAA, CNAME, MX, TXT, CAA, NS... plus <b>alias records</b>, a Route 53 feature that points a name (even the zone apex <code>example.com</code>) to an AWS resource like a CloudFront distribution or load balancer, follows its IP changes, and is free to query.</li><li>Route 53 also registers domains and offers the Resolver for hybrid DNS with on-premises.</li></ul>
<h3>Routing policies</h3>
<div class="tw"><table><tr><th>Policy</th><th>Answers with</th><th>Use</th></tr>
<tr><td>Simple</td><td>The record's values</td><td>Most records</td></tr>
<tr><td>Weighted</td><td>Records in proportion to weights</td><td>Gradual migration, A/B (90/10)</td></tr>
<tr><td>Latency</td><td>The region with lowest latency for the user</td><td>Multi-region apps</td></tr>
<tr><td>Failover</td><td>Primary while healthy, else secondary</td><td>Active-passive disaster recovery</td></tr>
<tr><td>Geolocation / Geoproximity</td><td>By user's country or distance (with bias)</td><td>Legal or language routing</td></tr>
<tr><td>Multivalue answer</td><td>Up to 8 healthy records</td><td>Simple client-side spreading</td></tr>
<tr><td>IP-based</td><td>By the user's network (CIDR)</td><td>Route known ISPs or offices</td></tr></table></div>
<p><b>Health checks</b> probe an endpoint (or watch a CloudWatch alarm) from many locations; unhealthy records are removed from answers. Keep TTLs low (60 s) on records you may fail over.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Forwarding all headers and cookies to the origin: the cache hit ratio drops to almost zero.</li><li>Invalidating <code>/*</code> on every deploy instead of using versioned file names.</li><li>Failover routing without health checks, so it never fails over.</li></ul></div>` },

{ after: 'aws-edge-dns', id: 'aws-messaging', t: 'AWS Messaging: SQS, SNS, EventBridge and SES',
  b: `<p>AWS has several messaging services. Picking the right one is a common interview topic.</p>
<div class="tw"><table><tr><th>Service</th><th>Pattern</th><th>Think of it as</th></tr>
<tr><td>SQS</td><td>Queue: one consumer group processes each message</td><td>A to-do list workers pull from</td></tr>
<tr><td>SNS</td><td>Pub/sub: push each message to every subscriber</td><td>A loudspeaker</td></tr>
<tr><td>EventBridge</td><td>Event bus with content-based routing rules, schedules</td><td>A post office sorting by address and content</td></tr>
<tr><td>Kinesis Data Streams / MSK</td><td>Ordered, replayable streams</td><td>A log you can re-read (Kafka-like)</td></tr></table></div>
<h3>SQS</h3>
<ul><li><b>Standard queues</b>: nearly unlimited throughput, at-least-once delivery, best-effort order. <b>FIFO queues</b>: strict order per message group and deduplication, lower throughput.</li><li>A consumer receives a message, which becomes invisible for the <b>visibility timeout</b> (set it longer than processing time). Delete it when done; otherwise it reappears and is retried.</li><li>After <code>maxReceiveCount</code> failures, a <b>redrive policy</b> moves it to a <b>dead-letter queue</b>. Alarm on DLQ depth and redrive after fixing the bug.</li><li>Use <b>long polling</b> (<code>WaitTimeSeconds</code> up to 20) to cut empty responses and cost.</li></ul>
${C(`aws sqs send-message --queue-url "$Q" --message-body '{"orderId":"o-981"}'
aws sqs receive-message --queue-url "$Q" --wait-time-seconds 20 --max-number-of-messages 10
aws sqs delete-message --queue-url "$Q" --receipt-handle "$HANDLE"`)}
<h3>SNS fan-out</h3>
<p>Publish once to a topic; SNS pushes to every subscription: SQS queues, Lambda, HTTPS, email, SMS, mobile push. The classic pattern is <b>SNS → several SQS queues</b>, so each service gets its own durable copy. <b>Filter policies</b> let a subscriber receive only matching messages.</p>
<h3>EventBridge</h3>
<ul><li>Events go to a <b>bus</b> (the default bus receives AWS service events; you create custom buses for your apps; partner buses receive SaaS events).</li><li><b>Rules</b> match JSON patterns and send to targets (Lambda, SQS, Step Functions, API destinations, another bus or account).</li><li><b>EventBridge Scheduler</b> runs one-time or cron/rate schedules at scale ("send a reminder at 09:00 in the user's time zone"). <b>Pipes</b> connect a source (SQS, DynamoDB Streams) to a target with filtering and enrichment. <b>Archive and replay</b> re-sends past events.</li></ul>
${C(`{
  "source": ["shop.orders"],
  "detail-type": ["OrderPlaced"],
  "detail": { "total": [{ "numeric": [">", 1000] }], "country": ["DE", "FR"] }
}`)}
<h3>SES: sending email</h3>
<ul><li>New accounts start in the <b>sandbox</b>: you can only send to verified addresses with low daily limits. Request production access with a description of your use.</li><li><b>Verify your domain</b> and publish <b>DKIM</b> CNAME records (Easy DKIM); add <b>SPF</b> (custom MAIL FROM domain) and a <b>DMARC</b> record so mail is trusted.</li><li><b>Configuration sets</b> publish delivery, bounce, complaint and open events to SNS, EventBridge or CloudWatch. Remove bounced and complaining addresses quickly: high bounce or complaint rates put your account under review and hurt <b>sender reputation</b>.</li><li>Dedicated IPs are an option for high, steady volume; shared IPs are fine for most.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>A visibility timeout shorter than processing time, so two workers handle the same order.</li><li>No dead-letter queue: one bad message is retried forever.</li><li>Using SNS email subscriptions for customer mail; use SES.</li></ul></div>` },

{ after: 'aws-messaging', id: 'aws-cloudwatch', t: 'CloudWatch and CloudTrail: Metrics, Logs, Alarms and Audit',
  b: `<p><b>CloudWatch</b> is AWS's built-in monitoring: metrics, logs, alarms and dashboards. <b>CloudTrail</b> records who called which AWS API. Every AWS service reports into them automatically.</p>
<h3>Metrics</h3>
<ul><li>A metric lives in a <b>namespace</b> (<code>AWS/EC2</code>, <code>AWS/Lambda</code>, <code>Shop/Orders</code>) and is identified by its name plus <b>dimensions</b> (<code>FunctionName=checkout</code>).</li><li>Many services send 1-minute data; EC2 basic monitoring is 5-minute unless you enable detailed monitoring. Memory and disk usage of EC2 need the <b>CloudWatch agent</b>.</li><li>Custom metrics come from <code>PutMetricData</code>, the agent, or the <b>Embedded Metric Format</b>: a structured log line that CloudWatch turns into metrics, with no extra API calls from Lambda.</li><li>Each unique combination of dimensions is a separately billed metric, so avoid user IDs as dimensions.</li></ul>
<h3>Logs</h3>
<p>Logs go into <b>log groups</b> (one per app or function) made of <b>log streams</b> (one per instance or container). New log groups keep data <b>forever</b> by default; set a retention period on every group. <b>Logs Insights</b> queries them:</p>
${C(`fields @timestamp, level, msg, orderId
| filter level = "ERROR" and service = "checkout"
| stats count() as errors by bin(5m)
| sort errors desc`)}
<p><b>Metric filters</b> turn matching log lines into metrics you can alarm on; <b>subscription filters</b> stream logs to Lambda, Kinesis or OpenSearch.</p>
<h3>Alarms</h3>
<ul><li>An alarm watches one metric or a metric math expression and moves between <code>OK</code>, <code>ALARM</code> and <code>INSUFFICIENT_DATA</code>. Actions: SNS notification, Auto Scaling, EC2 stop/reboot.</li><li>Use "M out of N datapoints" to avoid alerting on one spike, and decide how missing data is treated.</li><li><b>Composite alarms</b> combine alarms ("errors high AND traffic normal") to reduce noise. <b>Anomaly detection</b> learns normal bands.</li></ul>
${C(`aws cloudwatch put-metric-alarm --alarm-name checkout-5xx \\
  --namespace AWS/ApplicationELB --metric-name HTTPCode_Target_5XX_Count \\
  --dimensions Name=LoadBalancer,Value=app/shop-alb/50dc6c495c0c9188 \\
  --statistic Sum --period 60 --evaluation-periods 5 --datapoints-to-alarm 3 \\
  --threshold 25 --comparison-operator GreaterThanThreshold \\
  --treat-missing-data notBreaching \\
  --alarm-actions arn:aws:sns:eu-west-1:123456789012:oncall`)}
<h3>Traces and synthetic checks</h3>
<p>Application Signals and X-Ray show traces and service maps; AWS now recommends <b>OpenTelemetry</b> (the AWS Distro for OpenTelemetry) for new instrumentation. <b>Synthetics canaries</b> run scripted browser or API checks on a schedule.</p>
<h3>CloudTrail</h3>
<ul><li>Records management events (create, delete, change permissions) for every account; the last 90 days are viewable for free in Event history.</li><li>Create an organization <b>trail</b> to store all events long-term in a locked S3 bucket in a separate security account; add data events (S3 object reads, Lambda invokes) only where needed, as they cost more.</li><li>It answers "who opened this security group to the world, and when?"</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Log groups with no retention: years of debug logs on the bill.</li><li>Alarms on every metric with one-datapoint triggers, so on-call ignores them.</li><li>No CloudTrail in the security account: an attacker with admin rights deletes the trail in your account.</li></ul></div>` },

{ after: 'aws-cloudwatch', id: 'aws-well-architected', t: 'AWS Global Infrastructure, Accounts, Quotas and the Well-Architected Framework',
  b: `<h3>Global infrastructure</h3>
<ul><li><b>Regions</b> (more than 30) such as <code>eu-west-1</code>; each has at least three <b>availability zones</b> (<code>eu-west-1a</code>...). Zone names are mapped differently per account; use zone IDs (<code>euw1-az1</code>) to compare across accounts.</li><li>Most services are regional; IAM, Route 53, CloudFront and Organizations are global.</li><li><b>Edge locations</b> run CloudFront and Route 53; <b>Local Zones</b>, <b>Wavelength</b> (5G networks) and <b>Outposts</b> (racks in your data center) bring AWS closer to users or factories.</li><li>Choose a region by: where users and data laws are, which services and instance types exist there, and price (prices differ by region).</li></ul>
<h3>Many accounts, not one</h3>
<p>An AWS account is the strongest isolation boundary. Use <b>AWS Organizations</b> to run many: separate accounts for production, staging, security logs, shared networking and each team. <b>Service control policies</b> (SCPs) set guardrails ("no one may disable CloudTrail", "only these regions"). <b>Control Tower</b> sets up a standard <b>landing zone</b> with these accounts and guardrails, and Identity Center gives people access across them.</p>
<h3>Service quotas (limits)</h3>
<p>Every account has quotas: number of VPCs per region, On-Demand vCPUs per instance family, Lambda concurrency, Elastic IPs and so on. Many are soft and can be raised by request; some are hard. Check them before a launch or load test, not during it.</p>
${C(`aws service-quotas list-service-quotas --service-code ec2 \\
  --query "Quotas[?contains(QuotaName,'On-Demand')].[QuotaName,Value]" --output table
aws service-quotas request-service-quota-increase \\
  --service-code lambda --quota-code L-B99A9384 --desired-value 5000`)}
<h3>The Well-Architected Framework</h3>
<p>AWS's checklist of good design, organised into six <b>pillars</b> (Azure and Google have very similar frameworks):</p>
<div class="tw"><table><tr><th>Pillar</th><th>Key questions</th></tr>
<tr><td>Operational excellence</td><td>Is everything automated, observable, and improved after incidents?</td></tr>
<tr><td>Security</td><td>Least-privilege identities, encryption, detection, incident response?</td></tr>
<tr><td>Reliability</td><td>Multi-AZ, backups tested, quotas known, recovery automated?</td></tr>
<tr><td>Performance efficiency</td><td>Right services and instance types, measured and reviewed?</td></tr>
<tr><td>Cost optimization</td><td>Cost visible per team, right-sized, commitments used?</td></tr>
<tr><td>Sustainability</td><td>Minimal idle resources, efficient hardware (e.g. Graviton), data lifecycle?</td></tr></table></div>
<p>The free <b>Well-Architected Tool</b> walks you through questions per workload and records improvement plans. "Lenses" add questions for serverless, SaaS, machine learning and more.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Production, dev and experiments in one account, so one leaked key exposes everything.</li><li>Discovering the vCPU quota on launch day when the Auto Scaling group cannot grow.</li><li>Choosing a region only by price, then finding a needed service is not available there.</li></ul></div>` },

{ after: 'multi-cloud', id: 'paas-options', t: 'Beyond the Big Three: PaaS and Developer Clouds',
  b: `<p>AWS, Azure and Google Cloud (the <b>hyperscalers</b>) are not the only choices. For many products a smaller provider or a Platform-as-a-Service is faster to start with and cheaper to run, at the cost of fewer services and less control.</p>
<div class="tw"><table><tr><th>Provider</th><th>Strength</th><th>Typical use</th></tr>
<tr><td>Vercel, Netlify</td><td>Git push to deploy front ends, preview URLs per PR, edge functions</td><td>Next.js and static sites, marketing sites</td></tr>
<tr><td>Cloudflare (Workers, Pages, R2, D1)</td><td>Global edge runtime, CDN, cheap object storage without egress fees</td><td>Edge APIs, static sites, storage-heavy apps</td></tr>
<tr><td>Heroku, Render, Railway, Fly.io</td><td>Deploy a container or buildpack app with a managed database in minutes</td><td>Startups, internal tools, APIs</td></tr>
<tr><td>DigitalOcean, Linode (Akamai), Vultr</td><td>Simple VMs, managed Kubernetes and databases, clear pricing</td><td>Small and medium companies</td></tr>
<tr><td>Hetzner, OVHcloud, Contabo</td><td>Very low prices for VMs and bare metal, European data centers</td><td>Cost-sensitive workloads, self-managed stacks</td></tr>
<tr><td>Oracle Cloud, IBM Cloud, Alibaba Cloud</td><td>Enterprise and regional strengths (Alibaba in China)</td><td>Specific vendor or market needs</td></tr></table></div>
<h3>Self-hosted PaaS</h3>
<p>Tools like Coolify, Dokku and CapRover give a Heroku-like "git push" experience on your own cheap VMs. You save money but take on patching, backups and uptime.</p>
<h3>How to decide</h3>
<ol class="flow"><li><span>What does the app need? A web app plus Postgres and a queue fits almost anywhere; ML training, global multi-region databases or strict compliance push you to a hyperscaler.</span></li><li><span>What does the team know? A two-person team gains more from Render or Fly.io than from learning VPC design.</span></li><li><span>Total cost, including people's time, egress fees and the price at 10 times today's traffic.</span></li><li><span>Exit plan: standard containers, Postgres and S3-compatible storage keep a later move small.</span></li></ol>
<div class="life"><b>Real-life example</b><p>A SaaS startup ran its Next.js front end on Vercel and its API and Postgres on Render for its first two years. When a large customer required private networking and an audit report, it moved the API to AWS ECS and RDS in a month, because everything was already containerised.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Choosing a hyperscaler "because we might need it later" and spending months on infrastructure before having users.</li><li>Ignoring usage-based pricing (bandwidth, function invocations, build minutes) on PaaS until a traffic spike creates a surprise bill.</li><li>Putting production data with a small provider without checking backups, regions and compliance reports.</li></ul></div>` },
]);
/* ============================== OBSERVABILITY ============================== */
add('observability', [
{ after: 'otel', id: 'otel-collector', t: 'The OpenTelemetry Collector: Receivers, Processors and Exporters',
  b: `<p>The <b>OpenTelemetry Collector</b> is a vendor-neutral agent and gateway that receives telemetry, processes it and sends it to one or more backends. Apps send to the Collector over OTLP and never need to know whether data ends up in Prometheus, Jaeger, Loki, a SaaS, or all of them.</p>
<h3>The pipeline</h3>
<ol class="flow"><li><span><b>Receivers</b> take data in: <code>otlp</code> (from SDKs), <code>prometheus</code> (scrape), <code>filelog</code> (container log files), <code>hostmetrics</code>, <code>k8s_cluster</code>, <code>k8s_events</code>...</span></li><li><span><b>Processors</b> change it: <code>memory_limiter</code> (protect the Collector), <code>batch</code>, <code>k8sattributes</code> (add Pod and namespace), <code>resource</code>/<code>attributes</code> (add, rename, delete), <code>filter</code>, <code>transform</code>, <code>tail_sampling</code>, redaction.</span></li><li><span><b>Exporters</b> send it out: <code>otlp</code>/<code>otlphttp</code> to any OTLP backend, <code>prometheusremotewrite</code>, <code>debug</code>, vendor exporters.</span></li><li><span><b>Connectors</b> join pipelines, e.g. <code>spanmetrics</code> turns traces into RED metrics.</span></li></ol>
${C(`receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20
  k8sattributes: {}
  attributes/scrub:
    actions:
      - { key: http.request.header.authorization, action: delete }
      - { key: user.email, action: hash }
  batch: {}

exporters:
  otlp/tempo:
    endpoint: tempo.observability:4317
    tls: { insecure: true }        # inside the cluster only
  prometheusremotewrite:
    endpoint: http://mimir.observability/api/v1/push
  otlphttp/loki:
    endpoint: http://loki.observability:3100/otlp

service:
  pipelines:
    traces:  { receivers: [otlp], processors: [memory_limiter, k8sattributes, attributes/scrub, batch], exporters: [otlp/tempo] }
    metrics: { receivers: [otlp], processors: [memory_limiter, k8sattributes, batch], exporters: [prometheusremotewrite] }
    logs:    { receivers: [otlp], processors: [memory_limiter, k8sattributes, attributes/scrub, batch], exporters: [otlphttp/loki] }`)}
<h3>Agent and gateway</h3>
<ul><li><b>Agent</b>: one Collector per node (DaemonSet) or per Pod (sidecar). Close to apps, adds host and Pod metadata, reads log files.</li><li><b>Gateway</b>: a central, scaled Deployment. Holds credentials for the backend, does tail sampling (all spans of a trace must reach the same gateway instance, so use a load-balancing exporter in front), and lets you switch vendors in one place.</li></ul>
<h3>Distributions</h3>
<p><code>otelcol</code> (core components only), <code>otelcol-contrib</code> (almost everything), vendor distributions (AWS ADOT, Grafana Alloy, Splunk, Elastic), or your own minimal build with the OpenTelemetry Collector Builder. The Kubernetes <b>OpenTelemetry Operator</b> manages Collectors and can inject auto-instrumentation into Pods with an annotation.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>No <code>memory_limiter</code>: a telemetry spike gets the Collector OOM-killed and you lose data exactly during the incident.</li><li>Putting <code>batch</code> before <code>memory_limiter</code>; the limiter should come first.</li><li>Tail sampling on several gateway replicas without routing by trace ID, so decisions are made on half a trace.</li></ul></div>` },

{ after: 'prometheus', id: 'prometheus-deep', t: 'Prometheus in Depth: Scraping, PromQL, Alertmanager and Long-Term Storage',
  b: `<p>Prometheus <b>pulls</b> (scrapes) metrics over HTTP from <code>/metrics</code> endpoints every 15 to 60 seconds, stores them as time series on local disk, evaluates rules and sends alerts to <b>Alertmanager</b>. Prometheus 3 (late 2024) added a new UI, native OTLP ingestion, UTF-8 metric names and stable <b>native histograms</b>.</p>
<h3>Scrape configuration</h3>
${C(`global:
  scrape_interval: 30s
scrape_configs:
  - job_name: api
    static_configs:
      - targets: ["api-1:8080", "api-2:8080"]
  - job_name: kubernetes-pods          # discover targets from the Kubernetes API
    kubernetes_sd_configs:
      - role: pod
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        regex: "true"
        action: keep`)}
<p>On Kubernetes, the Prometheus Operator replaces this with ServiceMonitor and PodMonitor objects (see <a href="#k8s-cluster-monitoring">Monitoring a Cluster</a>). Short-lived batch jobs that cannot be scraped push to a Pushgateway, or better, send OTLP.</p>
<h3>PromQL you will use every day</h3>
${C(`# request rate per service (per second, averaged over 5 minutes)
sum by (service) (rate(http_requests_total[5m]))

# error ratio
sum(rate(http_requests_total{status=~"5.."}[5m]))
  / sum(rate(http_requests_total[5m]))

# p95 latency from a classic histogram
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))

# pods restarting in the last hour
increase(kube_pod_container_status_restarts_total[1h]) > 0`)}
<p>Always <code>rate()</code> a counter before summing it; never sum raw counters. <code>rate</code> is per second; <code>increase</code> is the total over the window.</p>
<h3>Recording and alerting rules</h3>
${C(`groups:
  - name: api
    rules:
      - record: service:http_requests:rate5m          # precompute expensive queries
        expr: sum by (service) (rate(http_requests_total[5m]))
      - alert: HighErrorRate
        expr: |
          sum by (service) (rate(http_requests_total{status=~"5.."}[5m]))
            / sum by (service) (rate(http_requests_total[5m])) > 0.05
        for: 10m                                        # must stay true for 10 minutes
        labels: { severity: page }
        annotations:
          summary: "{{ $labels.service }} error rate above 5%"
          runbook_url: https://runbooks.example.com/high-error-rate`)}
<h3>Alertmanager</h3>
<ul><li><b>Grouping</b>: 40 Pods failing becomes one notification per service, not 40.</li><li><b>Routing</b>: a tree that sends <code>severity=page</code> to PagerDuty/Opsgenie and <code>severity=ticket</code> to Slack, per team label.</li><li><b>Inhibition</b>: if "cluster down" fires, mute the hundreds of alerts it causes.</li><li><b>Silences</b>: mute matching alerts during planned maintenance, with an expiry.</li><li>Run 2 or 3 Alertmanager replicas clustered together so alerts survive a Pod loss.</li></ul>
<h3>Scaling and long-term storage</h3>
<p>One Prometheus keeps data locally (often 15 days) and is not clustered. For high availability run two identical replicas. For months of history, a global view across clusters and multi-tenancy, send data with <code>remote_write</code> to <b>Thanos</b>, <b>Grafana Mimir</b>, <b>VictoriaMetrics</b>, <b>Cortex</b> or a managed service (Amazon Managed Service for Prometheus, Azure Monitor managed Prometheus, Google Managed Prometheus, Grafana Cloud).</p>
<div class="mistake"><b>Common mistakes</b><ul><li><code>sum(rate(x[5m]))</code> vs <code>rate(sum(x)[5m])</code>: the second breaks on counter resets.</li><li>Rate windows shorter than about four scrape intervals, giving gaps and noise.</li><li>Alerts without <code>for:</code>, which page on every brief spike.</li><li>Labels with unbounded values (user ID, full URL) that create millions of series.</li></ul></div>` },

{ after: 'retention', id: 'log-stacks', t: 'Log Stacks: ELK/OpenSearch, Loki, Fluent Bit and Vector',
  b: `<p>Every log system has the same parts: <b>collectors</b> on each machine, optional <b>processing</b>, a <b>store</b> that can be searched, and a <b>UI</b>. The main design choice is how the store indexes data, because that decides cost and query speed.</p>
<h3>Elastic Stack (ELK) and OpenSearch</h3>
<ul><li><b>Elasticsearch</b> stores logs as JSON documents and builds a full-text index of every field. <b>Logstash</b> or Elastic Agent/Beats ship and transform; <b>Kibana</b> is the UI. <b>OpenSearch</b> (with OpenSearch Dashboards) is the open-source fork, also offered as Amazon OpenSearch Service.</li><li>Strength: fast full-text search and rich aggregations over any field.</li><li>Cost: indexes are large and need CPU, memory and fast disks. Use index lifecycle management (hot → warm → cold → delete) and data streams.</li></ul>
<h3>Grafana Loki</h3>
<ul><li>Loki indexes only a few <b>labels</b> (cluster, namespace, app, level) and stores log lines compressed in object storage (S3, GCS, Azure Blob). It is much cheaper to run at large volumes.</li><li>Queries first select streams by label, then filter text, so searching for a word across all logs is slower than in Elasticsearch.</li><li>Keep labels low-cardinality: never put user IDs or trace IDs in labels; filter on them in the query instead (or store them as structured metadata).</li></ul>
${C(`# LogQL: errors from checkout in prod, parsed as JSON, slower than 2 s
{namespace="shop", app="checkout"} |= "error" | json | duration_ms > 2000

# metric from logs: error lines per minute by app
sum by (app) (count_over_time({namespace="shop"} |= "level=error" [1m]))`)}
<h3>Collectors</h3>
<div class="tw"><table><tr><th>Collector</th><th>Notes</th></tr>
<tr><td>Fluent Bit</td><td>Small C agent, very common as a Kubernetes DaemonSet; outputs to almost anything</td></tr>
<tr><td>Fluentd</td><td>Older Ruby aggregator with many plugins; heavier</td></tr>
<tr><td>Vector</td><td>Fast Rust agent and aggregator with a transformation language (VRL)</td></tr>
<tr><td>OpenTelemetry Collector</td><td>Logs, metrics and traces in one agent with the <code>filelog</code> receiver</td></tr>
<tr><td>Grafana Alloy</td><td>Grafana's OpenTelemetry-based collector; replaces Promtail, which has reached end of life</td></tr>
<tr><td>Logstash, Elastic Agent</td><td>Elastic's own shippers</td></tr></table></div>
<h3>Commercial options</h3>
<p>Splunk (powerful search, expensive at volume), Datadog Logs, New Relic, Sumo Logic, Graylog (open core), Papertrail (simple hosted tail and search), and the cloud services (CloudWatch Logs, Azure Log Analytics, Google Cloud Logging). Many teams keep 7 to 30 days searchable and archive the rest to object storage.</p>
<h3>Choosing</h3>
<ul><li>Need ad-hoc full-text search and security analytics (SIEM)? Elasticsearch/OpenSearch or Splunk.</li><li>High volume, mostly "show me this service's logs around this time" and you already use Grafana? Loki.</li><li>Small team? A SaaS or your cloud's built-in logging, with strict retention.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Logging unstructured text, then writing fragile regular expressions to parse it. Log JSON (see <a href="#observability-logging">Structured Logging</a>).</li><li>High-cardinality labels in Loki, which explode the index and slow everything.</li><li>Shipping debug logs from production at full volume "just in case".</li></ul></div>` },

{ after: 'log-stacks', id: 'obs-tools', t: 'Choosing an Observability Stack: Open Source, Cloud or SaaS',
  b: `<p>Observability tools fall into three groups. Most companies mix them, tied together by OpenTelemetry so the apps do not change when the backend does.</p>
<h3>Open-source building blocks</h3>
<div class="tw"><table><tr><th>Signal</th><th>Popular tools</th></tr>
<tr><td>Metrics</td><td>Prometheus, Thanos, Grafana Mimir, VictoriaMetrics</td></tr>
<tr><td>Logs</td><td>Loki, Elasticsearch/OpenSearch, ClickHouse-based stores</td></tr>
<tr><td>Traces</td><td><b>Jaeger</b> (v2 is built on the OpenTelemetry Collector), <b>Grafana Tempo</b> (stores traces cheaply in object storage), Zipkin (older)</td></tr>
<tr><td>Profiles</td><td>Grafana Pyroscope, Parca</td></tr>
<tr><td>All-in-one</td><td>SigNoz, Grafana LGTM stack (Loki, Grafana, Tempo, Mimir), Elastic Observability</td></tr>
<tr><td>Infrastructure / network monitoring</td><td>Zabbix, Nagios, Icinga, Checkmk: host and device checks, SNMP, classic data centers</td></tr></table></div>
<h3>Cloud-native services</h3>
<p>CloudWatch and X-Ray/Application Signals (AWS), Azure Monitor with Application Insights and Log Analytics, Google Cloud Observability. Already on, deeply integrated, but weaker across clouds and their query languages differ.</p>
<h3>Commercial SaaS platforms</h3>
<p><b>Datadog</b>, <b>New Relic</b>, <b>Dynatrace</b>, <b>Splunk Observability</b>, <b>Honeycomb</b> (strong at high-cardinality trace analysis), Grafana Cloud, Elastic Cloud, Chronosphere. They offer APM (application performance monitoring), real-user monitoring, synthetic checks, dashboards and alerting in one place, with agents that auto-instrument many languages.</p>
<h3>Comparing the options</h3>
<div class="tw"><table><tr><th></th><th>Self-hosted open source</th><th>SaaS</th></tr>
<tr><td>Licence cost</td><td>None</td><td>Per host, per GB ingested, per span or per user: can grow fast</td></tr>
<tr><td>People cost</td><td>You run and scale storage, upgrades, HA</td><td>Low</td></tr>
<tr><td>Time to value</td><td>Weeks</td><td>Hours</td></tr>
<tr><td>Data location and control</td><td>Full</td><td>Vendor's regions and retention rules</td></tr></table></div>
<h3>A practical approach</h3>
<ol class="flow"><li><span>Instrument with OpenTelemetry SDKs and route everything through Collectors.</span></li><li><span>Pick one backend per signal that your team can afford to run or pay for; avoid three overlapping tools.</span></li><li><span>Control cost at the Collector: sampling, dropping noisy logs, limiting metric labels (see <a href="#observability-cardinality">Cardinality and Cost</a>).</span></li><li><span>Make dashboards and alerts code (Grafana dashboards in Git, alert rules in Terraform), so switching vendors later is a project, not a rewrite.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Installing a vendor's proprietary agent in every service, making a later switch very expensive.</li><li>Choosing self-hosting to save money with nobody assigned to run it.</li><li>Not watching the observability bill until it rivals the compute bill.</li></ul></div>` },
]);

/* ============================== OPERATIONS ============================== */
add('operations', [
{ after: 'secrets', id: 'vault', t: 'Secrets Managers in Practice: Vault, OpenBao and Cloud Secret Stores',
  b: `<p>A <b>secrets manager</b> stores credentials encrypted, controls who can read each one, logs every access, and can rotate or even generate them on demand. It replaces passwords in config files, environment files and CI variables scattered everywhere.</p>
<h3>Options</h3>
<div class="tw"><table><tr><th>Tool</th><th>Notes</th></tr>
<tr><td>HashiCorp Vault</td><td>Most features: dynamic secrets, PKI, encryption as a service, many auth methods. BSL licence; Enterprise for namespaces and replication; HCP Vault as SaaS</td></tr>
<tr><td>OpenBao</td><td>Open-source (MPL) fork of Vault under the Linux Foundation, API-compatible for most uses</td></tr>
<tr><td>AWS Secrets Manager / SSM Parameter Store</td><td>Managed, IAM-based, built-in rotation for RDS and others</td></tr>
<tr><td>Azure Key Vault, Google Secret Manager</td><td>Managed, integrated with managed identities</td></tr>
<tr><td>Infisical, Doppler, 1Password Secrets Automation</td><td>Developer-friendly SaaS or self-hosted options</td></tr></table></div>
<h3>Vault and OpenBao concepts</h3>
<ul><li><b>Secrets engines</b>: <code>kv</code> (static key-value, versioned), <code>database</code> (creates a fresh database user per app with a TTL), <code>aws</code>/<code>azure</code>/<code>gcp</code> (short-lived cloud credentials), <code>pki</code> (issue TLS certificates), <code>transit</code> (encrypt and decrypt data without giving apps the key).</li><li><b>Auth methods</b>: how a client proves who it is. Kubernetes service account tokens, cloud IAM, OIDC for humans, AppRole for machines elsewhere.</li><li><b>Policies</b>: which paths an identity may read or write.</li><li><b>Leases</b>: dynamic secrets expire and are revoked automatically; nothing long-lived to leak.</li></ul>
${C(`vault kv put secret/shop/api stripe_key=sk_live_xxx
vault kv get -field=stripe_key secret/shop/api

# dynamic database credentials: a new user valid for 1 hour
vault read database/creds/orders-readonly
# Key                Value
# lease_duration     1h
# username           v-k8s-orders-ro-8sd7f
# password           A1b2-...

# policy: the orders app may read only its own secrets
path "secret/data/shop/orders/*" { capabilities = ["read"] }
path "database/creds/orders-readonly" { capabilities = ["read"] }`)}
<h3>Getting secrets into apps</h3>
<ol class="flow"><li><span><b>External Secrets Operator</b>: syncs from Vault/OpenBao or a cloud store into Kubernetes Secrets (works with any app, and with GitOps since only a reference is in Git).</span></li><li><span><b>Secrets Store CSI driver</b>: mounts secrets as files, without storing them in etcd.</span></li><li><span><b>Vault Agent</b> or the Vault injector: a sidecar that logs in, renders templates and renews leases.</span></li><li><span><b>Direct SDK calls</b> from the app: most control, most code.</span></li></ol>
${C(`apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: orders-db
  namespace: shop
spec:
  refreshInterval: 1h
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault
  target:
    name: orders-db             # the Kubernetes Secret to create
  data:
    - secretKey: password
      remoteRef:
        key: shop/orders/db
        property: password`)}
<h3>Running Vault safely</h3>
<ul><li>Vault starts <b>sealed</b>; use <b>auto-unseal</b> with a cloud KMS instead of humans holding unseal keys day to day.</li><li>Run 3 or 5 nodes with integrated (Raft) storage, take snapshots, and test restores.</li><li>Ship the audit log to your SIEM; alert on unusual reads.</li><li>Revoke the initial root token after setup.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>One shared token for all apps, so the audit log cannot tell who read what.</li><li>Secrets synced into Kubernetes, then readable by every Pod through a broad RBAC role.</li><li>Rotating a secret in the store but never restarting or reloading the apps that cached it.</li></ul></div>` },
]);

/* ================================ FINOPS ================================ */
add('finops', [
{ after: 'allocate', id: 'cost-data', t: 'Cost Data and Tools: Billing Exports, FOCUS, Cost Explorers and OpenCost',
  b: `<p>FinOps decisions are only as good as the cost data behind them. Every cloud produces detailed billing data; the work is getting it into one place, adding ownership, and showing it to the right people.</p>
<h3>Where the data comes from</h3>
<div class="tw"><table><tr><th>Cloud</th><th>Interactive tool</th><th>Detailed export</th></tr>
<tr><td>AWS</td><td>Cost Explorer, Budgets, Cost Anomaly Detection</td><td>Data Exports (Cost and Usage Report 2.0, or FOCUS format) to S3, query with Athena</td></tr>
<tr><td>Azure</td><td>Cost Management + Billing</td><td>Scheduled exports (including FOCUS) to a storage account</td></tr>
<tr><td>Google Cloud</td><td>Billing reports</td><td>Billing export to BigQuery</td></tr></table></div>
<p>The exports contain one row per resource per hour or day with the price, discounts, tags/labels and account. They are the source of truth; dashboards are views over them.</p>
<h3>FOCUS: one format for every bill</h3>
<p>The <b>FinOps Open Cost and Usage Specification</b> (FOCUS), from the FinOps Foundation, defines common column names and meanings (<code>BilledCost</code>, <code>EffectiveCost</code>, <code>ServiceName</code>, <code>ResourceId</code>, <code>ChargeCategory</code>...). AWS, Azure, Google Cloud, Oracle and many SaaS vendors can export in FOCUS, so one query works across providers.</p>
${C(`-- monthly effective cost by team tag, all clouds, FOCUS columns
SELECT
  date_trunc('month', ChargePeriodStart) AS month,
  Tags['team']                          AS team,
  ProviderName,
  round(sum(EffectiveCost), 2)          AS cost
FROM focus_billing
WHERE ChargeCategory = 'Usage'
GROUP BY 1, 2, 3
ORDER BY month, cost DESC;`)}
<p><b>Billed cost</b> is what the invoice says; <b>effective cost</b> spreads commitment purchases (Savings Plans, reservations) over the usage they covered, which is what teams should see.</p>
<h3>Kubernetes cost</h3>
<p>Cloud bills show nodes, not namespaces. <b>OpenCost</b> (a CNCF project) and <b>Kubecost</b> combine node prices with Pod requests and usage to show cost per namespace, workload and label, including idle capacity. Cloud features exist too (AKS cost analysis, GKE cost allocation, EKS split cost allocation data in the AWS export).</p>
<h3>Other useful tools</h3>
<ul><li><b>Infracost</b>: cost of a Terraform change in the pull request, before it is applied.</li><li>Commercial platforms (Vantage, CloudZero, Apptio Cloudability, Finout) add allocation rules, unit costs and SaaS bills.</li><li>Cloud rightsizing advice: AWS Compute Optimizer, Azure Advisor, Google Recommender.</li></ul>
<h3>Making data useful</h3>
<ol class="flow"><li><span>Enforce tags (team, service, environment) with policy; report untagged spend as its own line so it shrinks.</span></li><li><span>Agree rules for shared costs (networking, platform clusters, support plans): split by usage or evenly.</span></li><li><span>Send each team a weekly view of its own cost and trend, not one big company dashboard.</span></li><li><span>Link cost to <a href="#finops-unit-economics">unit economics</a> so growth and waste can be told apart.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Reporting billed cost per team, so the team that "bought" the Savings Plan looks expensive and everyone else looks cheap.</li><li>Tags added only to new resources, leaving 40% of spend unallocated.</li><li>Dashboards nobody owns or looks at; send reports to the people who can act.</li></ul></div>` },
]);
})(window.SCHOOL_DEEP = window.SCHOOL_DEEP || {});
