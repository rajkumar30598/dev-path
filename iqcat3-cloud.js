/* iqcat3-cloud.js: interview categories for the round 4 cloud lessons (gap-cloud.js). */
(function (C) {
(C.__add = C.__add || []).push(
  { topic: 'docker', cats: [
    ['Images and Containers', ['container-internals', 'registries-deep', 'orchestrators']],
    ['Image Size and Build Speed', ['buildx-platforms']],
    ['Docker Compose', ['dev-workflow']],
    ['Security', ['engine-contexts-rootless']],
  ] },
  { topic: 'k8s', cats: [
    ['Core Concepts and Architecture', ['setup-clusters']],
    ['Pods and Workloads', ['workload-objects', 'native-sidecars']],
    ['Deployments and Rollouts', ['deploy-patterns']],
    ['Services and Networking', ['endpointslices', 'cert-dns', 'gateway-api']],
    ['Config, Secrets and Storage', ['storage-deep']],
    ['Debugging', ['cluster-monitoring', 'ephemeral-debug']],
  ] },
  { topic: 'k8s-advanced', cats: [
    ['RBAC and Admission Control', ['rbac-deep', 'admission-deep']],
    ['Resources, Quotas and Network Policies', ['quotas-limits']],
    ['Scheduling and Autoscaling', ['scheduling-deep', 'autoscaling-deep']],
    ['Workloads and Operators', ['crds-controllers']],
    ['Upgrades and Cluster Operations', ['multi-cluster']],
  ] },
  { topic: 'helm', cats: [['Releases and Lifecycle', ['helm4']]] },
  { topic: 'argocd', cats: [['GitOps Basics', ['flux']]] },
  { topic: 'cicd', cats: [
    ['Artifacts, Environments and Releases', ['artifact-repos']],
    ['CI/CD Fundamentals and Tools', ['ci-tools']],
  ] },
  { topic: 'iac', cats: [
    ['IaC Fundamentals and Tools', ['iac-concepts', 'scaling-terraform']],
    ['Writing Terraform Code', ['hcl-providers', 'types-validation', 'modules-registry', 'functions-expressions', 'provisioners']],
    ['Plan, Apply and State', ['state-ops', 'refactoring']],
  ] },
  { topic: 'aws-gcp', cats: [
    ['Cloud Computing Concepts', ['cloud-computing', 'cloud-infra', 'aws-well-architected']],
    ['IAM and Networking', ['aws-iam-deep', 'aws-vpc', 'aws-edge-dns']],
    ['Compute and Managed Services', ['aws-ec2', 'aws-containers', 'aws-lambda', 'aws-storage', 'aws-databases', 'aws-messaging', 'aws-cloudwatch']],
    ['Service Map and Multi-Cloud', ['paas-options']],
  ] },
  { topic: 'observability', cats: [
    ['Tracing and OpenTelemetry', ['otel-collector']],
    ['Metrics and Cardinality', ['prometheus-deep']],
    ['Logging', ['log-stacks']],
    ['Observability Basics', ['obs-tools']],
  ] },
  { topic: 'operations', cats: [['Environments, Secrets and Flags', ['vault']]] },
  { topic: 'finops', cats: [['FinOps Fundamentals', ['cost-data']]] },
);
})(window.SCHOOL_IQ_CATS = window.SCHOOL_IQ_CATS || {});
