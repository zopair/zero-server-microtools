import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '10-eu-ai-act-scorecard', 'index.html'));
const refs = (r) => r.obligations.filter((o) => o.applies).map((o) => o.ref);

test('a prohibited practice stops the system', () => {
  const r = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: ['social_scoring'] });
  assert.equal(r.tier, 'prohibited');
  assert.match(r.headline, /cannot be placed on the EU market/);
  assert.ok(refs(r).includes('Article 5'));
});

test('a high-risk domain pulls in the core obligations', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE));
  assert.equal(r.tier, 'high-risk');
  for (const want of ['Article 9', 'Article 10', 'Article 11', 'Article 12', 'Article 13', 'Article 14', 'Article 15', 'Article 43', 'Article 72']) {
    assert.ok(refs(r).includes(want), 'missing ' + want);
  }
});

test('a safety component is high-risk even without an Annex III domain', () => {
  const r = CORE.score({ role: 'provider', high_risk_domain: 'none', safety_component: true });
  assert.equal(r.tier, 'high-risk');
});

test('a chatbot is limited-risk with transparency duties', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE_CHAT));
  assert.equal(r.tier, 'limited-risk');
  assert.ok(refs(r).includes('Article 50(1)'));
  assert.ok(refs(r).includes('Article 50(2)'));
  assert.ok(refs(r).includes('Article 53'));
});

test('a minimal-risk system still owes AI literacy', () => {
  const r = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: [], ai_literacy: true });
  assert.equal(r.tier, 'minimal-risk');
  assert.deepEqual(refs(r), ['Article 4']);
  assert.equal(r.readiness, 100);
});

test('readiness is evidence in place over applicable obligations', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE));
  assert.equal(r.readiness, Math.round((r.met / r.applicable) * 100));
  assert.equal(r.met + r.gaps.length, r.applicable);
  assert.equal(r.readiness, 46);
});

test('gaps produce next actions naming the artefact', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE));
  assert.equal(r.nextActions.length, r.gaps.length);
  assert.ok(r.nextActions.every((n) => n.action.startsWith('Produce or link:')));
});

test('a deployer carries Article 26 duties', () => {
  const r = CORE.score({ role: 'deployer', high_risk_domain: 'none', deployer_duties: false });
  assert.ok(refs(r).includes('Article 26'));
  assert.ok(r.gaps.some((g) => g.ref === 'Article 26'));
});

test('the fundamental rights assessment needs a public body', () => {
  const pub = CORE.score({ role: 'deployer', high_risk_domain: 'essential_services', public_body: true });
  assert.ok(refs(pub).includes('Article 27'));
  const priv = CORE.score({ role: 'deployer', high_risk_domain: 'essential_services', public_body: false });
  assert.ok(!refs(priv).includes('Article 27'));
});

test('the disclaimer travels with the result', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE));
  assert.match(r.disclaimer, /not legal advice/);
  assert.throws(() => CORE.score(null), /JSON object/);
});
