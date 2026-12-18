# 15 — Kubernetes YAML Security Linter

A single HTML file that reads Kubernetes manifests and reports the misconfigurations that show up in real incidents: privileged containers, the `latest` tag, no resource limits, host namespaces, hostPath mounts and secrets written straight into env.

## Problem

A manifest ships with `privileged: true`, an unpinned image and no limits, because it worked in the staging cluster and nobody read it again. The checks that catch this normally live in a cluster, a CI pipeline or a scanner that wants a service account. What a reviewer needs before a pull request merges is the same rule set run against the YAML text, offline, with the field name and the fix.

## Who it is for

- Platform and DevOps engineers reviewing manifests.
- Security reviewers doing a pre-merge pass.
- Anyone who has to explain to an auditor what a workload is allowed to do.

## What it does

1. Reads the YAML with a small purpose-built reader: nested maps, lists at the same or deeper indentation, quoted values, comments, empty `{}`/`[]` and multiple documents separated by `---`. Duplicate mapping keys, anchors, aliases, merge keys and block scalars are refused with the line number instead of being half-read.
2. Finds the pod spec wherever it lives: `Pod`, `CronJob` (through `jobTemplate`), and `Deployment`, `StatefulSet`, `DaemonSet`, `ReplicaSet`, `Job`, `ReplicationController` (through `spec.template`).
3. Checks pod level: `hostNetwork`, `hostPID`, `hostIPC`, hostPath volumes, `runAsNonRoot`, service-account token mounting, and exposed `Service` types.
4. Checks each container: privileged, `allowPrivilegeEscalation`, `runAsUser: 0`, dangerous added capabilities, a missing `drop: [ALL]`, missing cpu/memory limits, missing requests, missing probes, unpinned images, and literal secrets in `env`.
5. Reports every finding with severity, resource, the exact field path, the evidence, why it matters and the fix, ordered by severity.
6. Scores the batch 0-100 and bands it critical / high / medium / low / clean.
7. Exports the report as JSON.

## How to run it offline

1. Download `index.html` (or the zip and extract it).
2. Double-click it. It opens from `file://` with no network.
3. Paste the manifests, press **Lint**. No cluster, no kubectl, no service account, no policy engine.

## Inputs

- One or more YAML documents. Separate them with `---`. The built-in example is three documents: a deliberately bad deployment, an exposed service, and a hardened deployment that produces no findings, so the negative case is visible.

## Outputs

- **Verdict**: finding count by severity, the 0-100 score and its band.
- **Summary**: counts per severity and findings per resource.
- **Findings table**: severity, resource, field path, evidence, why it matters, fix.
- **JSON report**.

## Limits

- Not a Kubernetes schema validator, not an admission controller, and not a replacement for a real scanner. It checks a fixed rule set.
- It reads a subset of YAML. Duplicate mapping keys are rejected rather than silently resolved. A templated manifest (Helm output with anchors, merge keys or block scalars) is rejected with a line number rather than guessed at, so render the chart first.
- It says nothing about image contents, CVEs, RBAC, network policy, admission control, secrets stored outside the manifest, or whether the workload should exist at all.
- A clean result is not an approval to deploy. Severity is a static weight, not a judgement about your threat model.

## Tests

```bash
node --test tools/15-k8s-yaml-linter/tests/core.test.mjs
```

Sixteen tests: the reader on maps, lists, quotes, comments, multi-document input and same-indentation lists; the shipped example's rules and critical band; the hardened deployment producing nothing; a fully hardened manifest staying clean; unpinned versus digest images; privileged and root findings on the right field; literal versus referenced secrets; host namespaces and hostPath on a Pod; the CronJob path; missing limits and probes as separate findings; container-level securityContext overrides pod-level runAsNonRoot and runAsUser correctly; duplicate mapping keys are rejected rather than silently overwritten; tabs, anchors and block scalars refused; empty input and a non-mapping document rejected; and severity ordering with the score cap.

## Licence

Copyright (c) 2026 ALY HUSSEIN ZOPAIR — علي حسين زبير. All rights reserved.

Buying this tool licenses **you personally** to use one copy on one device you own or control, in your own personal and professional work — including work you do for an employer or a client. Your employer or client is not licensed by your purchase and may not be given the file.

You may not resell it, share it, sublicense it, install it for a team, put it on a shared device or a company network, let an organisation adopt it, provide it as a service, embed it in something you sell, or modify it. Team, institutional, multi-device, commercial-embedding and redistribution use need a written agreement.

The full terms are in `LICENSE.txt` next to this file, and that file is the operative text. This summary is not legal advice.
