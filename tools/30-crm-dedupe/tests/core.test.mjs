import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '30-crm-dedupe', 'index.html'));
const clusterOf = (r, row) => r.clusters.find((c) => c.members.some((m) => m.row === row));

test('the shipped example produces five clusters over sixteen records', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  assert.equal(r.records.length, 16);
  assert.equal(r.clusters.length, 5);
  assert.equal(r.duplicates, 5);
  assert.match(r.verdict, /5 duplicate clusters covering 10 of 16 records/);
  assert.equal(r.weakMatches.length, 1);
  assert.equal(r.band, 'attention');
});

test('an identical email in different case clusters and is high confidence', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  const c = clusterOf(r, 2);
  assert.deepEqual(c.members.map((m) => m.row), [2, 3]);
  assert.equal(c.reason, 'email');
  assert.equal(c.confidence, 'high');
});

test('one line written in two formats no longer collapses to a single key', () => {
  // Deliberate consequence of the new policy: with no country context the tool cannot
  // prove that a national and an international form are the same line, so it does not
  // pretend to. The sample's third Sara row matched only on phone and is now a weak match.
  assert.equal(CORE.normalisePhone('+20 100 123 4567'), '201001234567');
  assert.equal(CORE.normalisePhone('0020-100-123-4567'), '201001234567');
  assert.equal(CORE.normalisePhone('0100 123 4567'), '1001234567');
  assert.notEqual(CORE.normalisePhone('0100 123 4567'), CORE.normalisePhone('+20 100 123 4567'));
});

test('a consumer email normalises dots and plus-addressing, a work email does not', () => {
  assert.equal(CORE.normaliseEmail('Sara.Nabil@Acme.test'), 'sara.nabil@acme.test');
  assert.equal(CORE.normaliseEmail('mona.kamal+crm@gmail.com'), 'monakamal@gmail.com');
  assert.equal(CORE.normaliseEmail('not-an-email'), '');
  assert.equal(CORE.normaliseEmail('a@nodot'), '');
});

test('company suffixes are stripped so the same firm matches', () => {
  assert.equal(CORE.normaliseCompany('Nile Logistics Inc'), 'nile logistics');
  assert.equal(CORE.normaliseCompany('NILE LOGISTICS'), 'nile logistics');
  assert.equal(CORE.normaliseCompany('Acme Corporation'), 'acme');
  assert.equal(CORE.normaliseCompany('Acme Corp.'), 'acme');
});

test('name and company similarity clusters two spellings of one contact', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  const c = clusterOf(r, 5);
  assert.deepEqual(c.members.map((m) => m.row), [5, 6]);
  assert.equal(c.reason, 'company_name');
  assert.equal(c.confidence, 'medium');
});

test('the survivor is the member with the fewest real issues', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  for (const c of r.clusters) {
    const survivor = c.members.find((m) => m.row === c.survivorRow);
    assert.ok(survivor, 'survivor row is not a member');
    const fewest = Math.min(...c.members.map((m) => m.issues));
    assert.equal(survivor.issues, fewest);
  }
});

test('the merged record takes the most common value and never proposes an invalid email', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  const karim = clusterOf(r, 12);
  assert.equal(karim.merged.email, 'karim@cairoretail.test');
  const sara = clusterOf(r, 2);
  assert.equal(sara.merged.email, 'sara.nabil@acme.test');
  assert.equal(sara.merged.company, 'ACME Corporation');
  assert.equal(sara.merged.phone, '0100 123 4567');
});

test('hygiene issues are counted per record and invalid email is high severity', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  assert.equal(r.issueCounts.invalid_email, 1);
  assert.equal(r.issueCounts.missing_email, 2);
  assert.equal(r.issueCounts.missing_company, 1);
  assert.equal(r.issueCounts.duplicate, 10);
  const karim = r.records.find((x) => x.row === 12);
  assert.equal(karim.issues.find((i) => i.code === 'invalid_email').severity, 'high');
});

test('the score is the share of records with no high or medium issue', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  assert.equal(r.score, 25);
  const clean = CORE.analyse('Name,Company,Email,Phone\nA One,Acme,a@acme.test,100200300\nB Two,Beta,b@beta.test,200300400');
  assert.equal(clean.score, 100);
  assert.equal(clean.clusters.length, 0);
  assert.equal(clean.band, 'clean');
});

test('a CSV with no recognisable columns is refused', () => {
  assert.throws(() => CORE.analyse('a,b\n1,2'), /No name, company, email or phone column/);
  assert.throws(() => CORE.analyse('Name'), /header row and at least one record/);
  assert.throws(() => CORE.analyse(''), /header row and at least one record/);
});

test('quoted commas and doubled quotes survive the CSV reader', () => {
  assert.deepEqual(CORE.parseCsv('a,b\n"x, y","he said ""hi"""\n1,2'), [['a', 'b'], ['x, y', 'he said "hi"'], ['1', '2']]);
});

test('two different people on one switchboard number are listed, not merged', () => {
  const r = CORE.analyse('Name,Company,Email,Phone\nA Person,Acme,a@acme.test,100200300\nB Other,Beta,b@beta.test,100200300');
  assert.equal(r.clusters.length, 0);
  assert.equal(r.weakMatches.length, 1);
  assert.deepEqual(r.weakMatches[0].rows, [2, 3]);
  assert.equal(r.duplicates, 0);
});

test('a header with only a name column still runs and does not invent matches', () => {
  const r = CORE.analyse('Name\nSara Nabil\nSara Nabil\nOmar Fouad');
  assert.equal(r.records.length, 3);
  assert.equal(r.clusters.length, 1);
  assert.deepEqual(r.clusters[0].members.map((m) => m.row), [2, 3]);
  assert.equal(r.clusters[0].reason, 'name_only');
  assert.equal(r.clusters[0].confidence, 'low');
});

test('the merge queue CSV carries a keep flag on exactly one row per cluster', () => {
  const r = CORE.analyse(CORE.SAMPLE_CSV);
  const lines = CORE.toMergeCsv(r).split('\n');
  assert.equal(lines[0], 'cluster,reason,confidence,row,keep,name,company,email,phone');
  assert.equal(lines.length - 1, 10);
  assert.equal(lines.filter((l) => l.includes(',"yes",')).length, 5);
});

// --- Phone normalisation policy -------------------------------------------------
// Added before the fix, on purpose: these cases describe the collisions the old
// last-nine-digits rule produced, then the policy that replaces it.

test('two different numbers in different countries do not collapse to one key', () => {
  const uk = CORE.normalisePhone('+44 7911 123456');
  const ru = CORE.normalisePhone('+7 911 123 456');
  assert.notEqual(uk, ru, 'a UK mobile and a Russian number must not share a key');
  const us = CORE.normalisePhone('+1 (415) 555-0123');
  const inNumbers = CORE.normalisePhone('+91 15555 0123');
  assert.notEqual(us, inNumbers);
});

test('an international number keeps its country code', () => {
  assert.equal(CORE.normalisePhone('+44 7911 123456'), '447911123456');
  assert.equal(CORE.normalisePhone('0044 7911 123456'), '447911123456');
  assert.equal(CORE.normalisePhone('+20 100 123 4567'), '201001234567');
});

test('a national number loses only the trunk zero and keeps no country code', () => {
  assert.equal(CORE.normalisePhone('0100 123 4567'), '1001234567');
  assert.equal(CORE.normalisePhone('07911 123456'), '7911123456');
});

test('a national and an international form of one line are not treated as equal', () => {
  assert.notEqual(CORE.normalisePhone('0100 123 4567'), CORE.normalisePhone('+20 100 123 4567'));
});

test('junk and too-short numbers normalise to nothing', () => {
  assert.equal(CORE.normalisePhone('12'), '');
  assert.equal(CORE.normalisePhone(''), '');
  assert.equal(CORE.normalisePhone(null), '');
  assert.equal(CORE.normalisePhone('+1 234 567 8901 23456'), '');
});

test('a shared phone number alone never forms a duplicate cluster', () => {
  const r = CORE.analyse('Name,Company,Email,Phone\nA Person,Acme,a@acme.test,100200300\nB Other,Beta,b@beta.test,100200300');
  assert.equal(r.clusters.length, 0);
  assert.equal(r.weakMatches.length, 1);
  assert.equal(r.weakMatches[0].reason, 'phone_only');
  assert.match(r.verdict, /phone/i);
});

test('a phone match corroborates a name and company match instead of replacing it', () => {
  const r = CORE.analyse('Name,Company,Email,Phone\nSara Nabil,Acme Corp,,+20 100 123 4567\nSara Nabil,Acme Corporation,,+20 100 123 4567');
  assert.equal(r.clusters.length, 1);
  assert.equal(r.clusters[0].reason, 'company_name');
  assert.equal(r.clusters[0].confidence, 'high');
  assert.equal(r.clusters[0].corroborated, true);
});
