/* iqcat-ops1.js: interview question categories for linux, git, networking, linux-net, ansible, docker, nginx, cicd, desktop, systems. */
(function (C) {
C.linux = {
  cats: [
    ['Shell Basics and Text Tools', ['basics', 'pipes', 'env', 'shell-config', 'text-tools', 'power-tools', 'vim']],
    ['Bash Scripting', ['scripts', 'scripting-deep']],
    ['Files, Users and Permissions', ['files', 'fhs', 'users', 'permissions-advanced']],
    ['Processes and Services', ['processes', 'job-control', 'services', 'packages']],
    ['Resources and Performance', ['resources', 'cgroups-namespaces']],
    ['SSH and Remote Access', ['ssh']],
  ],
  q: {},
  sc: {
    'It is 3 a.m. and you are paged: the root disk': 'incident',
    'You run systemctl stop worker, but the process': 'incident',
    'A database server shows load average 25 on 8 cores': 'performance',
    'A Java service dies every night around 2 a.m.': 'incident',
    'A backup script works when you run it by hand': 'incident',
    'A new teammate cannot SSH into a server': 'incident',
    'Monitoring shows a server at 100% CPU from a process': 'security',
  },
};

C.git = {
  cats: [
    ['Basics, Branches and Remotes', ['basics', 'branches', 'remotes', 'tags-ignore']],
    ['Merging, Rebasing and Conflicts', ['merge-rebase', 'conflicts', 'interactive-rebase']],
    ['Undoing Changes and History', ['undo', 'stash', 'history', 'rewrite-history']],
    ['Team Workflows and Code Review', ['prs', 'hooks', 'branching-models', 'signing']],
    ['Internals, Config and Large Repos', ['internals', 'attributes-config', 'worktrees', 'submodules-subtrees']],
  ],
  q: {},
  sc: {
    'Someone ran git push --force to main by mistake': 'incident',
    'You made three commits on your local main': 'incident',
    'Your repository has grown to 3 GB because': 'performance',
    'A feature branch has lived for three months': 'team',
    'A pull request from a Windows developer shows': 'incident',
    'Version 2.4.0 is in production and has a critical bug': 'incident',
  },
};

C.networking = {
  cats: [
    ['IP, TCP and Subnets', ['ip-ports', 'osi-tcp', 'cidr', 'cidr-calc', 'ipv6']],
    ['DNS', ['dns', 'dns-deep']],
    ['HTTP, TLS and Certificates', ['tls', 'mtls-certs', 'http-versions', 'curl']],
    ['Load Balancers, Firewalls and NAT', ['lb', 'firewall', 'cdn-nat']],
    ['Troubleshooting Networks', ['debug-net', 'packet-capture']],
  ],
  q: {
    'What is TIME_WAIT and why might a server have': 'IP, TCP and Subnets',
  },
  sc: {
    'You moved api.example.com to a new load balancer': 'incident',
    'Service A calls service B. About 1 in 200': 'incident',
    'After you added an AAAA (IPv6) record': 'incident',
    'At 9 a.m. customers report "Your connection is not private"': 'incident',
    'Over a site-to-site VPN, small API calls work': 'incident',
    'You launched a new server in a private subnet': 'incident',
  },
};

C['linux-net'] = {
  cats: [
    ['Interfaces, Routing and ARP', ['interfaces', 'routing']],
    ['iptables, nftables and conntrack', ['iptables', 'nftables-conntrack']],
    ['Namespaces and Container Networking', ['namespaces', 'veth-bridge']],
    ['Debugging and Kernel Tuning', ['debug', 'sockets-tuning']],
  ],
  q: {},
  sc: {
    'A server has two network interfaces': 'incident',
    'After a new VM was added, two existing servers': 'incident',
    'You added an iptables rule over SSH and your session froze': 'incident',
    'An app server makes thousands of short HTTP calls': 'performance',
    'You built containers by hand with network namespaces': 'incident',
  },
};

C.ansible = {
  cats: [
    ['Ansible Basics and Playbooks', ['what', 'playbook']],
    ['Inventory and Variables', ['inventory-vars']],
    ['Roles and Secrets', ['roles-vault']],
    ['Idempotency and Handlers', ['handlers-idempotency']],
    ['Testing and Scaling', ['ansible-scale']],
  ],
  q: {},
  sc: {
    'Your team\'s playbook reports 40 tasks "changed"': 'incident',
    'A rolling update playbook for 200 web servers failed': 'incident',
    'You find that engineers have been changing config files': 'team',
    'A playbook works for staging but in production': 'incident',
    'The Ansible Vault password and a database password': 'security',
  },
};

C.docker = {
  cats: [
    ['Images and Containers', ['intro', 'images', 'registries', 'inspect', 'alternatives']],
    ['Writing Dockerfiles', ['dockerfile', 'dockerfile-deep', 'runtime-config']],
    ['Image Size and Build Speed', ['layers', 'multistage', 'buildkit', 'size', 'ci-builds']],
    ['Volumes and Networking', ['volumes', 'storage-deep', 'networking', 'network-modes']],
    ['Docker Compose', ['compose', 'compose-deep']],
    ['Running and Debugging Containers', ['signals', 'runtime-limits', 'debug']],
    ['Security', ['hardening']],
  ],
  q: {
    'How do you scan images for vulnerabilities': 'Security',
  },
  sc: {
    'You start a container with docker run -d myapp': 'incident',
    'Your service image has grown from 300 MB to 2 GB': 'performance',
    'You changed your Dockerfile to run as a non-root user': 'incident',
    'Your app runs in a container. It connects to Postgres': 'incident',
    'With Docker Compose, the API container crashes': 'incident',
    'A Docker host\'s disk is 95% full': 'incident',
    'Docker image builds in CI take 15 minutes': 'performance',
  },
};

C.nginx = {
  cats: [
    ['Nginx Basics and Config', ['what', 'config-model', 'spa']],
    ['Reverse Proxying', ['proxy', 'proxy-headers', 'ingress']],
    ['Load Balancing and TLS', ['upstreams']],
    ['Caching, Rate Limiting and Logs', ['perf', 'rate-limit-nginx']],
    ['Debugging Errors', ['nginx-debug']],
  ],
  q: {},
  sc: {
    'Right after a deploy, every request through Nginx': 'incident',
    'Users report that "Export report" fails with 504': 'incident',
    'Users can upload small images, but anything larger': 'incident',
    'You moved TLS to Nginx in front of your app': 'incident',
    'Nginx sits behind a cloud load balancer': 'incident',
    'A colleague edited the Nginx config and ran': 'incident',
  },
};

C.cicd = {
  cats: [
    ['CI/CD Fundamentals and Tools', ['intro', 'pipelines', 'gha', 'jenkins-deep', 'reusable']],
    ['Artifacts, Environments and Releases', ['artifacts', 'promotion', 'releases', 'preview-envs']],
    ['Fast and Reliable Pipelines', ['pipeline-design', 'gates', 'monorepo']],
    ['Pipeline Security and Secrets', ['caching-secrets', 'oidc', 'pipeline-security']],
    ['Deployment Strategies and Delivery', ['strategies', 'progressive', 'db-in-pipeline', 'dora']],
  ],
  q: {},
  sc: {
    'Your CI pipeline takes 40 minutes from push to green': 'performance',
    'A rolling deploy to 20 pods is 40% done': 'incident',
    'Your company has 50 services, each with its own': 'migration',
    'A security scanner flags a GitHub Actions workflow': 'security',
    'A popular third-party GitHub Action used in many': 'security',
    'A release passed every test in staging, but failed': 'design',
    'Your team releases every two months': 'team',
    'You added preview environments for every pull request': 'performance',
  },
};

C.desktop = {
  cats: [
    ['Electron, Tauri and App Architecture', ['what', 'electron', 'tauri']],
    ['Packaging, Signing and Updates', ['packaging']],
    ['Security', ['electron-security']],
  ],
  q: {},
  sc: {
    'After your first Windows release, users report': 'incident',
    'Version 3.2 of your Electron app was auto-updated': 'incident',
    'A security review of your Electron app finds': 'security',
    'macOS users download your app and see': 'incident',
    'When a user imports a 500 MB CSV file': 'performance',
  },
};

C.systems = {
  cats: [
    ['Low-Level Languages and the OS', ['why', 'os-basics']],
    ['Memory, Pointers and Memory Bugs', ['memory', 'memory-bugs']],
    ['Rust Ownership and Borrowing', ['rust']],
    ['Threads and Concurrency', ['concurrency-low']],
    ['WebAssembly', ['wasm']],
  ],
  q: {},
  sc: {
    'Your Python service crashes a few times a day': 'incident',
    'A long-running C++ service grows from 500 MB': 'incident',
    'A C program uses 8 threads to count processed': 'incident',
    'A teammate new to Rust wrapped most structs': 'team',
    'Your team moved an image filter from JavaScript': 'performance',
  },
};
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
