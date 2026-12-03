(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ NETWORKING ================================ */
D.networking = (D.networking || []).concat([
{ after: 'ip-ports', id: 'osi-tcp', t: 'Layers, TCP and UDP',
  b: `<div class="tw"><table><tr><th>Layer</th><th>Examples</th></tr>
<tr><td>7 Application</td><td>HTTP, DNS, SMTP, gRPC</td></tr>
<tr><td>4 Transport</td><td>TCP (reliable, ordered), UDP (fast, no guarantees), QUIC (over UDP)</td></tr>
<tr><td>3 Network</td><td>IP addresses, routing</td></tr>
<tr><td>2 Link</td><td>Ethernet, Wi-Fi, MAC addresses, ARP</td></tr></table></div>
<ul><li>TCP starts with a <b>three-way handshake</b> (SYN, SYN-ACK, ACK), retransmits lost packets and controls congestion.</li><li>Connections end with FIN; <b>TIME_WAIT</b> keeps closed sockets around briefly (many short connections exhaust ports, so reuse connections with keep-alive).</li><li><b>Latency</b> (round-trip time) often matters more than bandwidth: each new HTTPS connection costs several round trips.</li><li>"Layer 4" load balancers route by IP/port; "layer 7" ones read HTTP.</li></ul>` },
{ after: 'cidr', id: 'cidr-calc', t: 'Try It: Calculate a Subnet',
  b: `<p>A CIDR block like <code>10.20.0.0/22</code> keeps the first 22 bits as the network; the rest are hosts. This calculator shows the range and size. Cloud providers reserve a few addresses in each subnet (Azure: 5).</p>`,
  ex: { l: 'js', c: `
function cidr(block) {
  const [ip, bits] = block.split("/");
  const n = ip.split(".").reduce((a, o) => (a << 8 >>> 0) + Number(o), 0) >>> 0;
  const mask = bits == 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  const net = (n & mask) >>> 0, last = (net | ~mask) >>> 0;
  const toIp = x => [24, 16, 8, 0].map(s => (x >>> s) & 255).join(".");
  return { network: toIp(net), lastAddress: toIp(last), addresses: 2 ** (32 - bits), mask: toIp(mask) };
}
console.log(cidr("10.20.0.0/22"));
console.log(cidr("10.20.4.0/24"));
console.log(cidr("192.168.1.77/28"));` }, run: true },
{ after: 'dns', id: 'dns-deep', t: 'DNS in Depth: Records, TTL, Resolution',
  b: `<div class="tw"><table><tr><th>Record</th><th>Purpose</th></tr>
<tr><td>A / AAAA</td><td>Name → IPv4 / IPv6</td></tr>
<tr><td>CNAME</td><td>Alias to another name (not allowed at the zone root)</td></tr>
<tr><td>MX</td><td>Mail servers</td></tr>
<tr><td>TXT</td><td>Verification, SPF, DKIM, DMARC</td></tr>
<tr><td>NS</td><td>Which servers are authoritative for the zone</td></tr>
<tr><td>SRV / CAA</td><td>Service locations / which CAs may issue certificates</td></tr></table></div>
<ul><li>Resolution: your resolver asks root → TLD (<code>.com</code>) → the domain's authoritative servers, caching each answer for its <b>TTL</b>.</li><li>Lower TTLs a day before a migration so changes spread quickly.</li><li><b>Split-horizon DNS</b>: different answers inside and outside a network (private endpoints).</li><li>Inside Kubernetes, CoreDNS resolves <code>service.namespace.svc.cluster.local</code>.</li></ul>`,
  ex: { l: 'bash', c: `
dig +short example.com A
dig example.com MX +noall +answer
dig +trace example.com            # follow the resolution from the root
dig @1.1.1.1 example.com          # ask a specific resolver` } },
{ after: 'tls', id: 'mtls-certs', t: 'Certificates in Practice and Mutual TLS',
  b: `<ul><li>A certificate chain: your cert → intermediate → trusted root. Servers must send the intermediate too.</li><li><b>SAN</b> lists the names a cert is valid for; wildcards cover one level (<code>*.example.com</code>).</li><li>Let's Encrypt + cert-manager automate 90-day certificates; monitor expiry anyway.</li><li><b>mTLS</b>: the client also presents a certificate, so both sides prove identity (service meshes do this automatically).</li><li>Debug with <code>openssl s_client</code>.</li></ul>`,
  ex: { l: 'bash', c: `
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName` } },
{ after: 'firewall', id: 'ipv6', t: 'IPv6 Basics',
  b: `<ul><li>128-bit addresses written in hex: <code>2001:db8::1</code> (<code>::</code> compresses zeros).</li><li>So many addresses that NAT is unnecessary; every device can have a global address (firewalls still decide what's reachable).</li><li><code>::1</code> is localhost; <code>fe80::/10</code> are link-local.</li><li>Dual-stack: run IPv4 and IPv6 side by side; DNS has AAAA records.</li><li>"Works on localhost but not in the container" bugs are sometimes <code>localhost</code> resolving to <code>::1</code> while the server listens only on IPv4.</li></ul>` },
{ after: 'curl', id: 'packet-capture', t: 'Packet Capture with tcpdump and Wireshark',
  b: `<p>When logs aren't enough, capture the actual packets: see whether a request left, whether the reply arrived, TLS handshake failures, resets.</p>`,
  ex: { l: 'bash', c: `
sudo tcpdump -i any -nn port 5432 -c 20            # first 20 packets to/from Postgres
sudo tcpdump -i any -nn 'tcp[tcpflags] & tcp-rst != 0'  # connection resets
sudo tcpdump -i any -w capture.pcap host 10.0.1.5     # save, open in Wireshark` } },
{ after: '$end', id: 'checklist', t: 'Networking Concept Checklist',
  b: checklist('networking', [
    ['Basics', [['IP addresses and ports', 'ip-ports', 'IP & Ports'], ['Layers, TCP, UDP, handshakes', 'osi-tcp', 'TCP/UDP'], ['Subnets and CIDR', 'cidr', 'CIDR'], ['Subnet calculator', 'cidr-calc', 'Calculator'], ['DNS', 'dns', 'DNS'], ['DNS records, TTL, resolution', 'dns-deep', 'DNS in Depth']]],
    ['Intermediate', [['HTTPS and TLS', 'tls', 'TLS'], ['Certificate chains, SAN, mTLS', 'mtls-certs', 'Certificates'], ['HTTP/1.1, 2, 3', 'http-versions', 'HTTP Versions'], ['Load balancers and reverse proxies', 'lb', 'Load Balancers'], ['CDN, NAT, VPN', 'cdn-nat', 'CDN & NAT'], ['Firewalls and private networks', 'firewall', 'Firewalls'], ['IPv6', 'ipv6', 'IPv6']]],
    ['Advanced', [['Debugging network problems', 'debug-net', 'Debugging'], ['curl like a pro', 'curl', 'curl'], ['Packet capture', 'packet-capture', 'tcpdump']]]
  ]) }
]);

/* ================================ NGINX ================================ */
D.nginx = (D.nginx || []).concat([
{ after: 'what', id: 'config-model', t: 'How Nginx Config Works: Blocks and location Matching',
  b: `<ul><li>Blocks nest: <code>http</code> → <code>server</code> (picked by <code>listen</code> + <code>server_name</code>) → <code>location</code>.</li><li><code>location</code> priority: exact <code>= /path</code> first, then the longest prefix; if that prefix has <code>^~</code> it wins, otherwise regex locations (<code>~</code>, <code>~*</code>) are checked in file order and the first match wins.</li><li><code>root</code> appends the URI to a folder; <code>alias</code> replaces the matched part.</li><li><code>proxy_pass http://api/;</code> (with a trailing slash) strips the matched location prefix; without it the full URI is passed.</li><li>Always run <code>nginx -t</code> before <code>nginx -s reload</code>.</li></ul>`,
  ex: { l: 'nginx', c: `
server {
  listen 80;
  server_name app.example.com;
  root /usr/share/nginx/html;

  location = /health { return 200 "ok\\n"; }
  location ^~ /api/ { proxy_pass http://127.0.0.1:3000/; }       # /api/tasks -> /tasks
  location ~* \\.(js|css|woff2)$ { expires 1y; add_header Cache-Control "public, immutable"; }
  location / { try_files $uri $uri/ /index.html; }
}` } },
{ after: 'proxy', id: 'proxy-headers', t: 'Proxy Headers, Timeouts, Uploads and WebSockets',
  b: `<ul><li>Forward the real client info: <code>X-Forwarded-For</code>, <code>X-Forwarded-Proto</code>, <code>Host</code>; the app must trust only its own proxy.</li><li>Timeouts: <code>proxy_read_timeout</code> (default 60 s) cuts long requests and idle SSE/WebSockets.</li><li><code>client_max_body_size</code> (default 1 MB) causes "413 Request Entity Too Large" on uploads.</li><li>WebSockets need the <code>Upgrade</code> and <code>Connection</code> headers passed; SSE needs <code>proxy_buffering off</code>.</li></ul>`,
  ex: { l: 'nginx', c: `
location /api/ {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  client_max_body_size 50m;
}
location /events/ {
  proxy_pass http://127.0.0.1:3000;
  proxy_buffering off;              # Server-Sent Events
  proxy_read_timeout 1h;
}
location /ws/ {
  proxy_pass http://127.0.0.1:3000;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
}` } },
{ after: 'upstreams', id: 'rate-limit-nginx', t: 'Rate Limiting, Access Control and Logs',
  b: `<ul><li><code>limit_req_zone</code> + <code>limit_req</code> limit requests per client; <code>burst</code> allows short spikes.</li><li><code>allow</code>/<code>deny</code> by IP; <code>auth_basic</code> for simple protection of internal tools.</li><li>Custom <code>log_format</code> with timings (<code>$request_time</code>, <code>$upstream_response_time</code>) and JSON output for log tools.</li><li>Return a maintenance page with <code>error_page 503</code>.</li></ul>`,
  ex: { l: 'nginx', c: `
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
log_format json escape=json '{"time":"$time_iso8601","status":$status,"uri":"$uri","rt":$request_time,"urt":"$upstream_response_time"}';

server {
  listen 80;
  access_log /var/log/nginx/access.json json;
  location /api/ {
    limit_req zone=api burst=20 nodelay;
    limit_req_status 429;
    proxy_pass http://127.0.0.1:3000;
  }
  location /admin/ { allow 10.0.0.0/8; deny all; proxy_pass http://127.0.0.1:3001; }
}` } },
{ id: 'nginx-debug', t: 'Debugging Nginx: 502, 504, 404',
  b: `<div class="tw"><table><tr><th>Error</th><th>Usually means</th><th>Check</th></tr>
<tr><td>502 Bad Gateway</td><td>Backend not reachable or crashed</td><td>Error log, backend running, right host/port</td></tr>
<tr><td>504 Gateway Timeout</td><td>Backend too slow</td><td>Slow queries, <code>proxy_read_timeout</code></td></tr>
<tr><td>404 on refresh</td><td>SPA without fallback</td><td><code>try_files … /index.html</code></td></tr>
<tr><td>413</td><td>Upload too big</td><td><code>client_max_body_size</code></td></tr>
<tr><td>Wrong page served</td><td>location/server matching</td><td><code>nginx -T</code> prints the full effective config</td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'Nginx Concept Checklist',
  b: checklist('nginx', [
    ['Basics', [['What Nginx does', 'what', 'What'], ['Blocks and location matching', 'config-model', 'Config Model'], ['Serving a SPA', 'spa', 'SPA']]],
    ['Intermediate', [['Proxying the API', 'proxy', 'Proxy'], ['Headers, timeouts, uploads, WebSockets, SSE', 'proxy-headers', 'Proxy Details'], ['Compression, caching, headers', 'perf', 'Performance']]],
    ['Advanced', [['Load balancing and TLS', 'upstreams', 'Upstreams'], ['Rate limits, access control, logs', 'rate-limit-nginx', 'Rate Limits'], ['Debugging 502/504/404', 'nginx-debug', 'Debugging'], ['Ingress controller', 'ingress', 'Ingress']]]
  ]) }
]);

/* ================================ LINUX NETWORKING ================================ */
D['linux-net'] = (D['linux-net'] || []).concat([
{ after: 'interfaces', id: 'routing', t: 'Routing Tables and ARP',
  b: `<ul><li><code>ip route</code> shows where packets go: a <b>default route</b> (gateway) plus routes for local networks.</li><li>The kernel picks the most specific matching route.</li><li><b>ARP</b> finds the MAC address for an IP on the local network (<code>ip neigh</code>).</li><li>Enabling IP forwarding (<code>net.ipv4.ip_forward=1</code>) turns a machine into a router, as Kubernetes nodes are.</li></ul>`,
  ex: { l: 'bash', c: `
ip route
ip route get 1.1.1.1          # which interface and gateway would be used
ip neigh` } },
{ after: 'namespaces', id: 'veth-bridge', t: 'Try It: Build a Mini Container Network',
  b: `<p>This is how Docker connects containers: a network namespace per container, a <b>veth pair</b> (virtual cable) and a bridge joining many cables. This example skips the bridge and cables two namespaces directly. Run it in a privileged throwaway container: <code>docker run --rm -it --privileged alpine sh</code>, then <code>apk add iproute2</code>.</p>`,
  ex: { l: 'bash', c: `
ip netns add red
ip netns add blue
ip link add veth-red type veth peer name veth-blue
ip link set veth-red netns red
ip link set veth-blue netns blue
ip -n red addr add 10.0.0.1/24 dev veth-red
ip -n blue addr add 10.0.0.2/24 dev veth-blue
ip -n red link set veth-red up
ip -n blue link set veth-blue up
ip netns exec red ping -c 2 10.0.0.2` } },
{ after: 'iptables', id: 'nftables-conntrack', t: 'nftables, conntrack and How Kubernetes Uses Them',
  b: `<ul><li><b>nftables</b> replaces iptables on modern Linux with one tool (<code>nft</code>) for all rules.</li><li><b>conntrack</b> tracks every connection so replies are allowed back and NAT is reversed; a full conntrack table drops new connections (<code>conntrack -S</code>, <code>nf_conntrack_max</code>).</li><li>kube-proxy turns Services into iptables/IPVS/nftables rules; Cilium uses <b>eBPF</b> programs instead, which scale better and enable deep observability.</li></ul>` },
{ after: 'debug', id: 'sockets-tuning', t: 'Sockets, Ports and Kernel Limits',
  b: `<ul><li><code>ss -tlnp</code> lists listening TCP ports and their processes; <code>ss -s</code> summarises states.</li><li>"Address already in use": another process (or a lingering TIME_WAIT socket) holds the port.</li><li>File descriptor limits (<code>ulimit -n</code>) cap open connections per process.</li><li>Kernel settings (<code>sysctl</code>): <code>somaxconn</code> (accept queue), <code>ip_local_port_range</code> (outgoing ports).</li><li>Binding to <code>127.0.0.1</code> is reachable only from the same machine/container; <code>0.0.0.0</code> from everywhere.</li></ul>`,
  ex: { l: 'bash', c: `
ss -tlnp
ss -tan state time-wait | wc -l
sysctl net.core.somaxconn net.ipv4.ip_local_port_range` } },
{ after: '$end', id: 'checklist', t: 'Linux Networking Concept Checklist',
  b: checklist('linux-net', [
    ['Basics', [['Interfaces and addresses', 'interfaces', 'Interfaces'], ['Routing tables and ARP', 'routing', 'Routing']]],
    ['Intermediate', [['iptables', 'iptables', 'iptables'], ['nftables, conntrack, eBPF', 'nftables-conntrack', 'nftables & conntrack'], ['Namespaces', 'namespaces', 'Namespaces'], ['veth pairs and bridges', 'veth-bridge', 'Mini Network']]],
    ['Advanced', [['Debugging', 'debug', 'Debugging'], ['Sockets, ports, kernel limits', 'sockets-tuning', 'Sockets']]]
  ]) }
]);

/* ================================ ANSIBLE ================================ */
D.ansible = (D.ansible || []).concat([
{ after: 'playbook', id: 'inventory-vars', t: 'Inventory, Variables and Precedence',
  b: `<ul><li><b>Inventory</b> lists hosts in groups (static INI/YAML, or dynamic from a cloud API).</li><li>Variables live in <code>group_vars/</code>, <code>host_vars/</code>, role defaults, playbooks and the command line (<code>-e</code>); command-line wins, role defaults lose.</li><li><b>Facts</b> (<code>ansible_facts</code>) are gathered about each host: OS, IPs, memory.</li><li><b>Jinja2 templates</b> render config files from variables.</li></ul>`,
  ex: { l: 'yaml', c: `
# inventory.yml
all:
  children:
    web:
      hosts:
        web1: { ansible_host: 10.0.1.10 }
        web2: { ansible_host: 10.0.1.11 }
      vars:
        nginx_port: 80` } },
{ id: 'handlers-idempotency', t: 'Handlers, Idempotency and Check Mode',
  b: `<ul><li>Modules are <b>idempotent</b>: running twice changes nothing the second time ("ok" not "changed").</li><li><b>Handlers</b> run once at the end, only if notified by a changed task (restart nginx only when its config changed).</li><li><code>--check --diff</code> shows what would change without changing it.</li><li>Avoid <code>shell</code>/<code>command</code> when a module exists; if you must, use <code>creates</code>/<code>changed_when</code>.</li></ul>`,
  ex: { l: 'yaml', c: `
- hosts: web
  become: true
  tasks:
    - name: Install nginx
      ansible.builtin.package:
        name: nginx
        state: present
    - name: Deploy site config
      ansible.builtin.template:
        src: site.conf.j2
        dest: /etc/nginx/conf.d/site.conf
      notify: Reload nginx
  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded` } },
{ after: 'roles-vault', id: 'ansible-scale', t: 'Collections, Testing and Ansible vs Terraform',
  b: `<ul><li><b>Collections</b> package modules and roles (<code>community.docker</code>, <code>azure.azcollection</code>); pin versions in <code>requirements.yml</code>.</li><li>Test roles with <b>Molecule</b> (spins up containers, runs the role twice to prove idempotency); lint with <code>ansible-lint</code>.</li><li><b>Terraform</b> creates infrastructure (VMs, networks); <b>Ansible</b> configures what runs inside machines. In container/Kubernetes setups, images and Helm replace most Ansible work.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Ansible Concept Checklist',
  b: checklist('ansible', [
    ['Basics', [['What configuration management is', 'what', 'What'], ['Playbooks', 'playbook', 'Playbooks'], ['Inventory, variables, facts, templates', 'inventory-vars', 'Inventory & Vars']]],
    ['Intermediate', [['Handlers, idempotency, check mode', 'handlers-idempotency', 'Handlers'], ['Roles and Vault', 'roles-vault', 'Roles & Vault']]],
    ['Advanced', [['Collections, Molecule, vs Terraform', 'ansible-scale', 'At Scale']]]
  ]) }
]);

/* ================================ SERVICE MESH ================================ */
D['service-mesh'] = (D['service-mesh'] || []).concat([
{ after: 'what', id: 'mesh-arch', t: 'Data Plane, Control Plane, Sidecar vs Ambient',
  b: `<ul><li><b>Data plane</b>: proxies (Envoy, or Linkerd's Rust proxy) that carry every request.</li><li><b>Control plane</b>: configures them and issues certificates.</li><li><b>Sidecar</b> mode puts a proxy in every pod (more resources, per-pod control).</li><li><b>Ambient/sidecar-less</b> (Istio ambient, Cilium): a per-node proxy for mTLS, and optional per-service proxies for HTTP features.</li></ul>` },
{ after: 'features', id: 'traffic-policy', t: 'Traffic Policies: Retries, Timeouts, Splits, Faults',
  b: `<p>The mesh applies these without code changes. Example: send 10% of traffic to v2, retry failed calls twice, and time out after 2 s.</p>`,
  ex: { l: 'yaml', c: `
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: tasks }
spec:
  hosts: [tasks]
  http:
    - route:
        - { destination: { host: tasks, subset: v1 }, weight: 90 }
        - { destination: { host: tasks, subset: v2 }, weight: 10 }
      retries: { attempts: 2, perTryTimeout: 1s, retryOn: "5xx,connect-failure" }
      timeout: 2s` } },
{ id: 'mesh-security', t: 'Zero-Trust Security with a Mesh',
  b: `<ul><li>Automatic <b>mTLS</b> between all services, with rotating certificates.</li><li><b>Authorization policies</b>: "only the gateway may call tasks-service; only tasks-service may call the database proxy".</li><li>Workload identity comes from the service account, not IP addresses.</li><li>Start in permissive mode, check all traffic is mTLS, then enforce strict mode.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Service Mesh Concept Checklist',
  b: checklist('service-mesh', [
    ['Basics', [['What a mesh is', 'what', 'What'], ['Data/control plane, sidecar vs ambient', 'mesh-arch', 'Architecture']]],
    ['Intermediate', [['Features', 'features', 'Features'], ['Retries, timeouts, splits', 'traffic-policy', 'Traffic Policy']]],
    ['Advanced', [['mTLS and authorization policies', 'mesh-security', 'Security'], ['Costs and when not to', 'costs', 'Costs']]]
  ]) }
]);

/* ================================ ARGO CD ================================ */
D.argocd = (D.argocd || []).concat([
{ after: 'application', id: 'sync-options', t: 'Sync Policies, Waves, Hooks and Drift',
  b: `<ul><li><b>Automated sync</b> with <code>prune</code> (delete removed resources) and <code>selfHeal</code> (undo manual changes).</li><li><b>Sync waves</b> (<code>argocd.argoproj.io/sync-wave</code>) order resources: namespaces and CRDs first, apps later.</li><li><b>Hooks</b> (PreSync, PostSync) run jobs such as database migrations.</li><li><b>Health</b> vs <b>sync</b> status: synced means matches Git; healthy means actually running.</li><li><code>ignoreDifferences</code> for fields changed by controllers (e.g. HPA replicas).</li></ul>` },
{ id: 'appsets', t: 'ApplicationSets and App-of-Apps',
  b: `<p>An <b>ApplicationSet</b> generates many Applications from a template, one per cluster, environment or folder. <b>App-of-apps</b>: one Application whose manifests are other Applications, bootstrapping a whole cluster from Git.</p>`,
  ex: { l: 'yaml', c: `
apiVersion: argoproj.io/v1alpha1
kind: ApplicationSet
metadata: { name: app-services, namespace: argocd }
spec:
  generators:
    - list:
        elements:
          - { env: dev,  cluster: https://dev-aks.example }
          - { env: prod, cluster: https://prod-aks.example }
  template:
    metadata: { name: 'tasks-{{env}}' }
    spec:
      project: default
      source: { repoURL: https://git.example/app-deploy.git, path: 'envs/{{env}}', targetRevision: main }
      destination: { server: '{{cluster}}', namespace: tasks }
      syncPolicy: { automated: { prune: true, selfHeal: true } }` } },
{ after: 'promotion', id: 'gitops-secrets', t: 'Secrets, Rollouts and Access in GitOps',
  b: `<ul><li>Never commit plain secrets: use Sealed Secrets, SOPS, or External Secrets Operator pulling from Key Vault.</li><li><b>Argo Rollouts</b> adds canary and blue-green deployments with automatic analysis of metrics.</li><li>Projects and RBAC limit which teams deploy where; SSO for the UI.</li><li>Image Updater or CI commits bump image tags in the deploy repo.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'GitOps & Argo CD Concept Checklist',
  b: checklist('argocd', [
    ['Basics', [['How GitOps works', 'how', 'How'], ['Applications', 'application', 'Application']]],
    ['Intermediate', [['Sync policies, waves, hooks, drift', 'sync-options', 'Sync'], ['ApplicationSets and app-of-apps', 'appsets', 'ApplicationSets']]],
    ['Advanced', [['Promotion between environments', 'promotion', 'Promotion'], ['Secrets, rollouts, access', 'gitops-secrets', 'Secrets & Rollouts']]]
  ]) }
]);

/* ================================ AWS & GCP ================================ */
D['aws-gcp'] = (D['aws-gcp'] || []).concat([
{ after: 'aws', id: 'aws-iam', t: 'AWS IAM and Networking Essentials',
  b: `<ul><li>IAM <b>policies</b> are JSON documents of allowed actions on resources; attach them to <b>roles</b>, which services and pods assume (no stored keys).</li><li>EKS pods get roles via IRSA or EKS Pod Identity.</li><li><b>VPC</b> with public and private subnets across availability zones; NAT gateways for outbound; security groups (stateful, per resource) and NACLs (stateless, per subnet).</li><li>Organizations and SCPs set guardrails across accounts.</li></ul>`,
  ex: { l: 'json', c: `
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::tasks-uploads-prod/tenants/*"
  }]
}` } },
{ after: 'gcp', id: 'gcp-iam', t: 'GCP IAM, Projects and Networking',
  b: `<ul><li>Resource hierarchy: organisation → folders → <b>projects</b> (the unit of billing and isolation).</li><li>IAM roles granted to principals (users, groups, <b>service accounts</b>); GKE <b>Workload Identity</b> maps Kubernetes service accounts to them.</li><li>VPCs are global with regional subnets; Shared VPC lets many projects use one network.</li><li>Cloud Run runs containers serverlessly, often simpler than GKE.</li></ul>` },
{ after: 'portable', id: 'multi-cloud', t: 'Multi-Cloud and Hybrid: When It Helps',
  b: `<ul><li>Reasons: customer requirements (data must stay in their cloud), regulations, acquisitions, avoiding lock-in for core pieces.</li><li>Costs: double the expertise, lowest-common-denominator services, cross-cloud data transfer fees.</li><li>Portable building blocks: containers, Kubernetes, Terraform, Postgres, OpenTelemetry, S3-compatible APIs.</li><li>Usually best: one primary cloud, with portable design so a move is possible.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'AWS & Google Cloud Concept Checklist',
  b: checklist('aws-gcp', [
    ['Basics', [['Service map across clouds', 'map', 'Service Map'], ['AWS', 'aws', 'AWS'], ['GCP', 'gcp', 'GCP']]],
    ['Intermediate', [['AWS IAM, VPC, security groups', 'aws-iam', 'AWS IAM'], ['GCP IAM, projects, Workload Identity', 'gcp-iam', 'GCP IAM']]],
    ['Advanced', [['Staying portable', 'portable', 'Portability'], ['Multi-cloud and hybrid', 'multi-cloud', 'Multi-Cloud']]]
  ]) }
]);

/* ================================ FINOPS ================================ */
D.finops = (D.finops || []).concat([
{ after: 'allocate', id: 'unit-economics', t: 'Unit Economics: Cost per Tenant, per Request',
  b: `<p>Total cloud cost alone doesn't tell you if you're efficient. Divide by business units: <b>cost per tenant</b>, per 1,000 API calls, per process run. If cost per tenant falls as you grow, you're scaling well.</p>`,
  ex: { l: 'js', c: `
const monthly = { aks: 4200, postgres: 1800, storage: 300, egress: 250, observability: 650 };
const total = Object.values(monthly).reduce((a, b) => a + b, 0);
const tenants = 120, apiCalls = 95_000_000;
console.log("total $", total);
console.log("per tenant $", (total / tenants).toFixed(2));
console.log("per 1k API calls $", (total / (apiCalls / 1000)).toFixed(4));
for (const [k, v] of Object.entries(monthly)) console.log(k.padEnd(14), (100 * v / total).toFixed(1) + "%");` }, run: true },
{ after: 'optimise', id: 'k8s-cost', t: 'Kubernetes Cost: Requests, Bin-Packing, Spot',
  b: `<ul><li>You pay for nodes; pods reserve capacity through <b>requests</b>. Oversized requests waste money even if usage is low.</li><li>Right-size from real usage (VPA recommendations, Prometheus); tools like OpenCost/Kubecost show cost per namespace and workload.</li><li>Cluster autoscaler or Karpenter to remove empty nodes; scale non-production to zero at night.</li><li><b>Spot</b> nodes for interruptible work (batch, CI runners) at large discounts.</li></ul>` },
{ id: 'commitments', t: 'Commitments: Reservations and Savings Plans',
  b: `<ul><li>Commit to 1 or 3 years of steady usage for big discounts (Azure Reservations/Savings Plans, AWS Savings Plans/RIs, GCP committed use).</li><li>Commit only the stable baseline; leave peaks on-demand or spot.</li><li>Track utilisation of commitments; unused commitments are pure waste.</li></ul>` },
{ after: 'culture', id: 'cost-guardrails', t: 'Budgets, Anomaly Alerts and Guardrails',
  b: `<ul><li>Budgets per subscription/team with alerts at 50/80/100%.</li><li>Anomaly detection catches sudden spikes (a debug log flood, a runaway job).</li><li>Policies: required cost tags, allowed VM sizes, auto-shutdown of dev resources.</li><li>Show cost in pull requests for infrastructure changes (Infracost).</li></ul>` },
{ after: '$end', id: 'checklist', t: 'FinOps Concept Checklist',
  b: checklist('finops', [
    ['Basics', [['What FinOps is', 'what', 'What'], ['Allocating costs with tags', 'allocate', 'Allocation'], ['Unit economics', 'unit-economics', 'Unit Economics']]],
    ['Intermediate', [['Optimising', 'optimise', 'Optimising'], ['Kubernetes cost, right-sizing, spot', 'k8s-cost', 'K8s Cost'], ['Reservations and savings plans', 'commitments', 'Commitments']]],
    ['Advanced', [['Culture and ownership', 'culture', 'Culture'], ['Budgets, anomalies, guardrails', 'cost-guardrails', 'Guardrails']]]
  ]) }
]);

})(window.SCHOOL_DEEP);
