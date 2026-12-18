import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '15-k8s-yaml-linter', 'index.html'));
const rules = (r) => r.findings.map((f) => f.rule);
const find = (r, rule) => r.findings.find((f) => f.rule === rule);

const HARDENED = [
  'apiVersion: apps/v1',
  'kind: Deployment',
  'metadata:',
  '  name: clean',
  'spec:',
  '  template:',
  '    spec:',
  '      securityContext:',
  '        runAsNonRoot: true',
  '        runAsUser: 10001',
  '      containers:',
  '        - name: app',
  '          image: registry.test/app:1.2.3',
  '          securityContext:',
  '            allowPrivilegeEscalation: false',
  '            capabilities:',
  '              drop:',
  '                - ALL',
  '          resources:',
  '            limits:',
  '              cpu: 200m',
  '              memory: 256Mi',
  '            requests:',
  '              cpu: 100m',
  '              memory: 128Mi',
  '          readinessProbe:',
  '            httpGet:',
  '              path: /healthz',
  '              port: 8080',
].join('\n');

test('the YAML reader handles maps, lists, quotes, comments and several documents', () => {
  const docs = CORE.parseYaml([
    '# a leading comment',
    'kind: Deployment',
    'metadata:',
    '  name: "quoted name"   # trailing comment',
    'spec:',
    '  containers:',
    '  - name: app',
    '    args:',
    '      - "--flag=true"',
    '      - plain',
    '    ports: []',
    '---',
    'kind: Service',
    'metadata:',
    '  name: second',
  ].join('\n'));
  assert.equal(docs.length, 2);
  assert.equal(docs[0].metadata.name, 'quoted name');
  assert.equal(docs[0].spec.containers[0].name, 'app');
  assert.deepEqual(docs[0].spec.containers[0].args, ['--flag=true', 'plain']);
  assert.deepEqual(docs[0].spec.containers[0].ports, []);
  assert.equal(docs[1].metadata.name, 'second');
});

test('a list at the same indentation as its key is read as that key\'s list', () => {
  const docs = CORE.parseYaml('kind: Pod\nmetadata:\n  name: p\nspec:\n  containers:\n  - name: a\n    image: b:1\n');
  assert.equal(docs[0].spec.containers[0].image, 'b:1');
});

test('the shipped example finds the container and pod misconfigurations', () => {
  const r = CORE.lint(CORE.SAMPLE);
  for (const rule of ['privileged', 'image_tag', 'inline_secret', 'host_namespace', 'host_path', 'root_user', 'no_limits', 'exposed_service']) {
    assert.ok(rules(r).includes(rule), 'missing rule ' + rule + ' in ' + rules(r).join(','));
  }
  assert.equal(r.counts.critical, 1);
  assert.equal(r.band, 'critical');
  assert.equal(r.documents, 3);
});

test('the hardened deployment in the example produces no findings of its own', () => {
  const r = CORE.lint(CORE.SAMPLE);
  assert.deepEqual(r.findings.filter((f) => f.resource === 'Deployment/reporting-api'), []);
});

test('container securityContext overrides pod-level runAsNonRoot and runAsUser', () => {
  const safeOverride = HARDENED
    .replace('        runAsUser: 10001', '        runAsUser: 0')
    .replace('            allowPrivilegeEscalation: false', '            runAsNonRoot: true\n            runAsUser: 10001\n            allowPrivilegeEscalation: false');
  const safe = CORE.lint(safeOverride);
  assert.equal(rules(safe).includes('run_as_non_root'), false);
  assert.equal(rules(safe).includes('root_user'), false);

  const unsafeOverride = HARDENED.replace(
    '            allowPrivilegeEscalation: false',
    '            runAsNonRoot: false\n            runAsUser: 0\n            allowPrivilegeEscalation: false',
  );
  const unsafe = CORE.lint(unsafeOverride);
  assert.ok(rules(unsafe).includes('run_as_non_root'));
  assert.ok(rules(unsafe).includes('root_user'));
});

test('a fully hardened manifest is clean', () => {
  const r = CORE.lint(HARDENED);
  assert.deepEqual(r.findings, []);
  assert.equal(r.band, 'clean');
  assert.match(r.verdict, /No misconfiguration/);
});

test('an unpinned image is flagged and a digest or version is not', () => {
  const latest = CORE.lint(HARDENED.replace('registry.test/app:1.2.3', 'registry.test/app:latest'));
  assert.ok(rules(latest).includes('image_tag'));
  const untagged = CORE.lint(HARDENED.replace('registry.test/app:1.2.3', 'registry.test/app'));
  assert.ok(rules(untagged).includes('image_tag'));
  const digest = CORE.lint(HARDENED.replace('registry.test/app:1.2.3', 'registry.test/app@sha256:abc'));
  assert.equal(rules(digest).includes('image_tag'), false);
});

test('privileged and root run are reported on the container field they belong to', () => {
  const r = CORE.lint(CORE.SAMPLE);
  const p = find(r, 'privileged');
  assert.equal(p.severity, 'critical');
  assert.match(p.field, /containers\[api\]\.securityContext\.privileged$/);
  assert.equal(find(r, 'root_user').severity, 'high');
});

test('a literal secret in env is flagged, a reference is not', () => {
  const literal = CORE.lint(HARDENED.replace('          readinessProbe:', '          env:\n            - name: DB_PASSWORD\n              value: hunter2\n          readinessProbe:'));
  assert.ok(rules(literal).includes('inline_secret'));
  const referenced = CORE.lint(HARDENED.replace('          readinessProbe:', '          env:\n            - name: DB_PASSWORD\n              valueFrom:\n                secretKeyRef:\n                  name: db\n                  key: password\n          readinessProbe:'));
  assert.equal(rules(referenced).includes('inline_secret'), false);
});

test('host namespaces and hostPath volumes are found on a Pod', () => {
  const pod = [
    'kind: Pod',
    'metadata:',
    '  name: sneaky',
    'spec:',
    '  hostPID: true',
    '  hostIPC: true',
    '  securityContext:',
    '    runAsNonRoot: true',
    '  volumes:',
    '    - name: host',
    '      hostPath:',
    '        path: /etc',
    '  containers:',
    '    - name: c',
    '      image: busybox:1.36',
    '      securityContext:',
    '        allowPrivilegeEscalation: false',
    '        capabilities:',
    '          drop: [ALL]',
    '      resources:',
    '        limits:',
    '          cpu: 100m',
    '          memory: 64Mi',
    '        requests:',
    '          cpu: 50m',
    '          memory: 32Mi',
    '      readinessProbe:',
    '        httpGet:',
    '          path: /',
    '          port: 80',
  ].join('\n');
  const r = CORE.lint(pod);
  assert.ok(rules(r).includes('host_namespace'));
  assert.equal(r.findings.filter((f) => f.rule === 'host_namespace').length, 2, 'hostPID and hostIPC are separate findings');
  assert.ok(rules(r).includes('host_path'));
  assert.match(find(r, 'host_path').evidence, /\/etc/);
});

test('a CronJob is read through jobTemplate', () => {
  const cron = [
    'kind: CronJob',
    'metadata:',
    '  name: nightly',
    'spec:',
    '  jobTemplate:',
    '    spec:',
    '      template:',
    '        spec:',
    '          containers:',
    '            - name: job',
    '              image: registry.test/job:latest',
  ].join('\n');
  const r = CORE.lint(cron);
  assert.ok(rules(r).includes('image_tag'));
  assert.equal(find(r, 'image_tag').resource, 'CronJob/nightly');
});

test('missing limits and missing probes are separate findings', () => {
  const bare = CORE.lint('kind: Pod\nmetadata:\n  name: bare\nspec:\n  containers:\n    - name: c\n      image: busybox:1.36\n');
  assert.ok(rules(bare).includes('no_limits'));
  assert.ok(rules(bare).includes('no_probes'));
});

test('tabs, anchors and block scalars are refused rather than half-read', () => {
  assert.throws(() => CORE.lint('kind: Pod\n\tname: x'), /tabs are not valid YAML/);
  assert.throws(() => CORE.lint('kind: Pod\nmetadata: &anchor\n  name: x'), /anchors, aliases and merge keys/);
  assert.throws(() => CORE.lint('kind: ConfigMap\ndata:\n  key: |\n    line'), /block scalars/);
});

test('duplicate YAML mapping keys are rejected rather than silently overwritten', () => {
  const duplicate = [
    'kind: Pod',
    'metadata:',
    '  name: duplicate',
    'spec:',
    '  hostNetwork: true',
    '  hostNetwork: false',
    '  containers:',
    '    - name: app',
    '      image: app:1.0',
  ].join('\n');
  assert.throws(() => CORE.lint(duplicate), /duplicate YAML key "hostNetwork"/);
});

test('empty input and a non-mapping document are errors', () => {
  assert.throws(() => CORE.lint(''), /Paste at least one manifest/);
  assert.throws(() => CORE.lint('   \n  '), /Paste at least one manifest/);
  assert.throws(() => CORE.lint('- just\n- a list'), /is not a mapping/);
});

test('findings are ordered by severity and the score is capped', () => {
  const r = CORE.lint(CORE.SAMPLE);
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  for (let i = 1; i < r.findings.length; i++) assert.ok(order[r.findings[i - 1].severity] <= order[r.findings[i].severity]);
  assert.ok(r.score <= 100);
  assert.ok(r.resources.every((x) => typeof x.findings === 'number'));
});
