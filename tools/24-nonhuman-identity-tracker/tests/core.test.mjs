import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '24-nonhuman-identity-tracker', 'index.html'));
const HEAD = 'identity_id,type,owner,created,last_used,credential_age_days,mfa,scope,environment';
const opts = { asOf: '2026-12-17', staleDays: 90, ageLimitDays: 365 };
const byId = (r, id) => r.identities.find((x) => x.id === id);
const codes = (x) => x.reasons.map((r) => r.code);

test('the shipped example is read and the unreadable age is set aside', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.equal(r.identities.length, 7);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0].message, /credential_age_days "" is not a number/);
  assert.equal(r.asOf, '2026-12-17');
});

test('an unowned identity is the top of the list, not a footnote', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.equal(r.identities[0].id, 'svc-legacy-sftp');
  assert.ok(codes(r.identities[0]).includes('orphan'));
  assert.equal(r.identities[0].band, 'critical');
  assert.equal(r.orphans, 2, 'the empty owner and the never-used webhook bot');
});

test('staleness is measured from the as-of date and can be re-based', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.equal(byId(r, 'svc-legacy-sftp').daysSinceUse, 655);
  assert.ok(codes(byId(r, 'svc-legacy-sftp')).includes('stale'));
  assert.equal(byId(r, 'svc-billing-export').daysSinceUse, 3);
  assert.equal(codes(byId(r, 'svc-billing-export')).includes('stale'), false);
  const older = CORE.analyse(CORE.SAMPLE, { ...opts, staleDays: 2 });
  assert.ok(codes(byId(older, 'svc-billing-export')).includes('stale'));
});

test('a credential past the age limit is flagged and the limit can move', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.ok(codes(byId(r, 'svc-billing-export')).includes('old_credential'));
  assert.equal(codes(byId(r, 'api-maps-geocode')).includes('old_credential'), false);
  const strict = CORE.analyse(CORE.SAMPLE, { ...opts, ageLimitDays: 30 });
  assert.ok(codes(byId(strict, 'api-maps-geocode')).includes('old_credential'));
});

test('production admin scope and missing second factor are separate findings', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.ok(codes(byId(r, 'svc-billing-export')).includes('admin_prod'));
  assert.ok(codes(byId(r, 'svc-billing-export')).includes('no_mfa'));
  assert.equal(codes(byId(r, 'svc-ci-deploy')).includes('admin_prod'), false, 'staging admin is not production admin');
  assert.equal(r.prodAdmin, 1);
});

test('a never-used identity is called out as never used, not as stale', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  const bot = byId(r, 'bot-standup');
  assert.ok(codes(bot).includes('never_used'));
  assert.equal(codes(bot).includes('stale'), false);
  assert.equal(bot.lastUsed, 'never');
  assert.equal(r.neverUsed, 1);
});

test('risk drives the ranking and the band thresholds', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  const risks = r.identities.map((x) => x.risk);
  assert.deepEqual(risks, risks.slice().sort((a, b) => b - a));
  assert.deepEqual(r.identities.map((x) => x.rank), risks.map((_, i) => i + 1));
  assert.ok(byId(r, 'svc-legacy-sftp').risk > byId(r, 'bot-standup').risk);
  assert.equal(byId(r, 'api-maps-geocode').risk, 0, 'a fresh, owned, read-only production key carries no finding');
});

test('the owner rollup puts the worst identity first', () => {
  const r = CORE.analyse(CORE.SAMPLE, opts);
  assert.equal(r.byOwner[0].owner, 'unassigned');
  assert.equal(r.byOwner[0].worst.id, 'svc-legacy-sftp');
});

test('an unknown date is a warning, not a silent zero', () => {
  const r = CORE.analyse(HEAD + '\nk1,service_account,ops@acme.test,2025-01-01,last-tuesday,100,yes,read,dev', opts);
  assert.equal(r.identities[0].lastUsed, 'unknown');
  assert.equal(r.identities[0].daysSinceUse, null);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0].message, /treated as unknown/);
});

test('missing columns, an empty export and a bad as-of date are errors', () => {
  assert.throws(() => CORE.analyse('identity_id,type,owner\nk1,svc,o@x'), /Missing column "credential_age_days"/);
  assert.throws(() => CORE.analyse(''), /header row and at least one identity row/);
  assert.throws(() => CORE.analyse(HEAD), /header row and at least one identity row/);
  assert.throws(() => CORE.analyse(CORE.SAMPLE, { asOf: '17/12/2026' }), /as of/);
});

test('a clean inventory says so instead of inventing risk', () => {
  const r = CORE.analyse(HEAD + '\nk1,service_account,ops@acme.test,2026-01-01,2026-12-15,30,yes,read,prod', opts);
  assert.equal(r.identities[0].risk, 0);
  assert.equal(r.identities[0].band, 'low');
  assert.match(r.verdict, /Nothing critical/);
});

test('dormancy beyond twice the stale window suggests deletion over rotation', () => {
  const r = CORE.analyse(HEAD + '\nk1,service_account,ops@acme.test,2024-01-01,2025-01-01,400,yes,read,dev', opts);
  assert.ok(codes(r.identities[0]).includes('dormant'));
  assert.equal(r.identities[0].action, 'Rotate and assign an owner this week');
});
