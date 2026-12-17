The manifest that gets you breached is usually not clever. It is a privileged container, an image on `latest`, no limits, and a hostPath mount to the docker socket, merged on a Friday.

Tool 15 of the 100 zero-server micro-tools: the Kubernetes YAML Security Linter.

Paste one or more manifests. It reads the YAML itself (a small purpose-built reader, no parser library, no cluster) and finds the pod spec wherever it lives: Pod, CronJob through jobTemplate, and the workload kinds through spec.template.

Then it checks:

- pod level: hostNetwork, hostPID, hostIPC, hostPath volumes, runAsNonRoot, service-account token mounting, LoadBalancer and NodePort services
- every container: privileged, allowPrivilegeEscalation, runAsUser 0, dangerous added capabilities, a missing drop ALL, missing cpu/memory limits, missing requests, missing probes, unpinned images, and literal secrets written into env

Each finding carries severity, the resource, the exact field path, the evidence, why it matters and the fix. The batch gets a 0-100 score and a band, and the whole thing exports as JSON.

No cluster, no kubectl, no service account, no policy engine download: one HTML file, offline, network off.

What it does not do: it is not a schema validator or an admission controller, it says nothing about CVEs, RBAC or network policy, and it refuses YAML it cannot read honestly (anchors, merge keys, block scalars) with a line number instead of guessing. Render your Helm chart first.

Code, tests and the full list of limits: https://github.com/zopair/zero-server-microtools

#Kubernetes #DevSecOps #CloudNative #PlatformEngineering #ZeroServer
