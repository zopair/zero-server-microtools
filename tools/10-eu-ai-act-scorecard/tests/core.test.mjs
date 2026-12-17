import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '10-eu-ai-act-scorecard', 'index.html'));
const refs = (r) => r.obligations.filter((o) => o.applies).map((o) => o.ref);

test('a prohibited practice stops the system', () => {
  const r = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: ['social_scoring'] });
  assert.equal(r.tier, 'prohibited');
  // Was /cannot be placed on the EU market/, which asserted a legal conclusion from the
  // user's own answers. The headline now says whose finding it is.
  assert.match(r.headline, /Prohibited on the answers given/);
  assert.match(r.headline, /not a legal finding/);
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

// Application dates: Article 113 of Regulation (EU) 2024/1689 as amended by
// Regulation (EU) 2026/1744, consolidated text as at 27 July 2026.
test('the application dates are the ones Article 113 gives', () => {
  assert.deepEqual(CORE.DATES, {
    entryIntoForce: '2024-08-01',
    chapter1and2: '2025-02-02',
    gpaiAndGovernance: '2025-08-02',
    defaultRule: '2026-08-02',
    newProhibitions: '2026-12-02',
    annexIIIHighRisk: '2027-12-02',
    annexIHighRisk: '2028-08-02',
  });
});

test('every obligation carries an application date and the article it comes from', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE), { asOf: '2026-12-17' });
  assert.equal(r.obligations.length, 19);
  for (const o of r.obligations) {
    assert.match(o.appliesFrom, /^\d{4}-\d{2}-\d{2}$/, o.ref + ' has no application date');
    assert.ok(o.dateBasis && o.dateBasis.startsWith('Article 113'), o.ref + ' does not say which part of Article 113 dates it');
    assert.ok(['in force', 'applies later'].includes(o.dateStatus));
  }
  assert.match(r.dateSource, /2026\/1744/);
  assert.match(r.dateSource, /27 July 2026/);
});

test('high-risk obligations are dated by annex: Annex III 2027, Annex I 2028', () => {
  const annexIII = CORE.score({ role: 'provider', high_risk_domain: 'employment' }, { asOf: '2026-12-17' });
  const art9 = annexIII.obligations.find((o) => o.ref === 'Article 9');
  assert.equal(art9.appliesFrom, '2027-12-02');
  assert.equal(art9.dateStatus, 'applies later');
  assert.equal(annexIII.annex, 'III');

  const annexI = CORE.score({ role: 'provider', high_risk_domain: 'none', safety_component: true }, { asOf: '2026-12-17' });
  const art9i = annexI.obligations.find((o) => o.ref === 'Article 9');
  assert.equal(art9i.appliesFrom, '2028-08-02');
  assert.equal(annexI.annex, 'I');
});

test('in force and later are separated, and together they are every applicable obligation', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE), { asOf: '2026-12-17' });
  assert.equal(r.inForce.length + r.later.length, r.applicable);
  assert.ok(r.inForce.every((o) => o.appliesFrom <= '2026-12-17'));
  assert.ok(r.later.every((o) => o.appliesFrom > '2026-12-17'));
  // The transparency, GPAI and literacy dates are already behind us; the high-risk core is not.
  assert.deepEqual(r.inForce.map((o) => o.ref).sort(), ['Article 4', 'Article 43', 'Article 48', 'Article 49', 'Article 72', 'Article 73']);
  assert.ok(r.later.some((o) => o.ref === 'Article 9'));
  assert.match(r.headline, /6 of the 13 applicable obligation\(s\) are in force/);
});

test('transparency, GPAI and AI literacy carry their own dates', () => {
  const chat = CORE.score(JSON.parse(CORE.SAMPLE_CHAT), { asOf: '2026-12-17' });
  const by = (ref) => chat.obligations.find((o) => o.ref === ref);
  assert.equal(by('Article 50(1)').appliesFrom, '2026-08-02');
  assert.equal(by('Article 50(2)').appliesFrom, '2026-08-02');
  assert.equal(by('Article 53').appliesFrom, '2025-08-02');
  assert.equal(by('Article 4').appliesFrom, '2025-02-02');
  assert.equal(by('Article 53').dateStatus, 'in force');
  assert.equal(by('Article 50(2)').dateStatus, 'in force');
  assert.match(by('Article 50(2)').note, /2 December 2026/);
});

test('the December 2026 prohibitions are dated later than the rest of Article 5', () => {
  const old = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: ['social_scoring'] }, { asOf: '2026-12-17' });
  assert.equal(old.obligations.find((o) => o.ref === 'Article 5').appliesFrom, '2025-02-02');

  const added = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: ['csam'] }, { asOf: '2026-12-17' });
  const art5 = added.obligations.find((o) => o.ref === 'Article 5');
  assert.equal(art5.appliesFrom, '2026-12-02');
  assert.equal(art5.dateStatus, 'in force'); // 17 December 2026 is after 2 December 2026
  assert.match(art5.dateBasis, /5\(1\)\(ba\) and \(bb\)/);

  // Before that date the same declaration is not yet a live prohibition.
  const before = CORE.score({ role: 'provider', high_risk_domain: 'none', prohibited_practices: ['csam'] }, { asOf: '2026-11-01' });
  assert.equal(before.obligations.find((o) => o.ref === 'Article 5').dateStatus, 'applies later');
  assert.deepEqual(before.later.map((o) => o.ref), []); // not prohibited yet, so it does not apply at all on that date
  assert.deepEqual(before.inForce.map((o) => o.ref), ['Article 4']); // Article 4 has applied since 2 February 2025
  assert.deepEqual(before.pendingProhibited, ['csam']);
});

test('the classification itself is unchanged by the dates', () => {
  const r = CORE.score(JSON.parse(CORE.SAMPLE), { asOf: '2026-12-17' });
  assert.equal(r.tier, 'high-risk');
  assert.equal(r.applicable, 13);
  assert.equal(r.readiness, 46);
  const early = CORE.score(JSON.parse(CORE.SAMPLE), { asOf: '2025-01-01' });
  assert.equal(early.tier, 'high-risk');
  assert.equal(early.applicable, 13);
  assert.equal(early.inForce.length, 0); // nothing applies yet on 1 January 2025
});

// A prohibition verdict must never appear before the declared practice's own
// application date. 2 December 2026 is when Article 5(1)(ba) and (bb) apply.
const PRE_NEW_PROHIBITIONS = '2026-11-01';
const NEW_PROHIBITIONS_DATE = '2026-12-02';
const plain = { role: 'provider', high_risk_domain: 'none' };
const tierOf = (practices, asOf) => CORE.score({ ...plain, prohibited_practices: practices }, { asOf }).tier;

test('a practice prohibited since February 2025 is prohibited before December 2026', () => {
  assert.equal(tierOf(['social_scoring'], PRE_NEW_PROHIBITIONS), 'prohibited');
});

test('the December 2026 prohibition alone does not prohibit before its own date', () => {
  const r = CORE.score({ ...plain, prohibited_practices: ['csam'] }, { asOf: PRE_NEW_PROHIBITIONS });
  assert.notEqual(r.tier, 'prohibited');
  assert.deepEqual(r.prohibited, []);
  assert.deepEqual(r.pendingProhibited, ['csam']);
  assert.equal(r.obligations.find((o) => o.ref === 'Article 5').applies, false);
});

test('with both present before December 2026 the verdict rests on the older practice', () => {
  const r = CORE.score({ ...plain, prohibited_practices: ['social_scoring', 'csam'] }, { asOf: PRE_NEW_PROHIBITIONS });
  assert.equal(r.tier, 'prohibited');
  assert.deepEqual(r.prohibited, ['social_scoring']); // only the older practice is live on that date
  assert.deepEqual(r.pendingProhibited, ['csam']);
  assert.equal(r.obligations.find((o) => o.ref === 'Article 5').appliesFrom, '2025-02-02');
});

test('on and after 2 December 2026 all three cases are prohibited', () => {
  for (const practices of [['social_scoring'], ['csam'], ['social_scoring', 'csam']]) {
    assert.equal(tierOf(practices, NEW_PROHIBITIONS_DATE), 'prohibited', practices.join('+') + ' on ' + NEW_PROHIBITIONS_DATE);
    assert.equal(tierOf(practices, '2026-12-17'), 'prohibited', practices.join('+') + ' on 2026-12-17');
  }
});

test('with two live prohibitions the Article 5 row carries the oldest date and its basis', () => {
  const r = CORE.score({ ...plain, prohibited_practices: ['social_scoring', 'csam'] }, { asOf: '2026-12-17' });
  const art5 = r.obligations.find((o) => o.ref === 'Article 5');
  assert.equal(r.tier, 'prohibited');
  assert.equal(art5.appliesFrom, '2025-02-02'); // the oldest in-force practice, not the newest
  assert.match(art5.dateBasis, /Chapters I and II/); // the Chapter I/II limb, not the December 2026 one
  assert.doesNotMatch(art5.dateBasis, /5\(1\)\(ba\)/);
  assert.equal(art5.dateStatus, 'in force');
  assert.deepEqual(r.pendingProhibited, []);
});
