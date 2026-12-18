import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '16-security-questionnaire-helper', 'index.html'));
const topic = (q) => CORE.classify(q).topic && CORE.classify(q).topic.id;

test('canonical questionnaire questions land on the right topic', () => {
  assert.equal(topic('Do you enforce multi-factor authentication for administrators?'), 'mfa');
  assert.equal(topic('Is data encrypted at rest?'), 'encryption_at_rest');
  assert.equal(topic('Is all traffic encrypted in transit with TLS?'), 'encryption_in_transit');
  assert.equal(topic('How long do you retain security logs?'), 'logging');
  assert.equal(topic('Do you run independent penetration tests?'), 'vulnerability');
  assert.equal(topic('Do you use subprocessors and is there a published list?'), 'vendor_management');
  assert.equal(topic('What is your uptime commitment and are service credits offered?'), 'availability');
  assert.equal(topic('Do you hold SOC 2 Type II and ISO 27001?'), 'governance');
  assert.equal(topic('Where is our data stored and what transfer mechanism applies?'), 'residency');
  assert.equal(topic('How is access reviewed for staff who leave?'), 'access_control');
});

test('an unrelated question is unclassified and needs a person, not a guess', () => {
  const c = CORE.classify('Please describe the colour scheme of your marketing site.');
  assert.equal(c.topic, null);
  assert.equal(c.status, 'needs_human');
  assert.equal(c.confidence, 0);
});

test('a single weak keyword asks for a check instead of claiming an answer', () => {
  const c = CORE.classify('Do you have a training budget?');
  assert.equal(c.status, 'review');
  assert.ok(c.confidence < 1);
});

test('numbering, bullets and checkboxes are stripped before matching', () => {
  const r = CORE.analyse(['1. Do you enforce MFA?', '- Is data encrypted at rest?', '[ ] Do you run pen tests?', 'Q4) Is there a backup policy?'].join('\n'));
  assert.deepEqual(r.rows.map((x) => x.question), [
    'Do you enforce MFA?',
    'Is data encrypted at rest?',
    'Do you run pen tests?',
    'Is there a backup policy?',
  ]);
  assert.equal(r.rows[0].topic, 'mfa');
});

test('the shipped example answers most lines, spots the duplicate and the gap', () => {
  const r = CORE.analyse(CORE.SAMPLE);
  assert.equal(r.rows.length, 12, 'the title line must not count as a question');
  assert.equal(r.counts.duplicate, 1);
  assert.equal(r.gaps.length, 1);
  assert.match(r.gaps[0].question, /colour scheme/);
  assert.ok(r.coverage >= 80, 'coverage was ' + r.coverage);
  assert.match(r.verdict, /Coverage \d+%/);
});

test('coverage is computed on unique questions only', () => {
  const r = CORE.analyse(['Do you enforce MFA?', 'Do you enforce MFA?', 'Describe your office plants.'].join('\n'));
  assert.equal(r.rows.length, 3);
  assert.equal(r.counts.duplicate, 1);
  assert.equal(r.counts.needs_human, 1);
  assert.equal(r.coverage, 50);
});

test('every library entry carries an answer, an evidence pointer and control mappings', () => {
  assert.ok(CORE.LIB.length >= 18);
  for (const t of CORE.LIB) {
    assert.ok(t.id && t.label, 'topic without id/label');
    assert.ok(t.answer && t.answer.length > 40, t.id + ' has no usable answer');
    assert.ok(t.evidence && t.evidence.length > 5, t.id + ' has no evidence pointer');
    assert.ok(t.soc2.length >= 1 && t.iso.length >= 1, t.id + ' is not mapped to both frameworks');
    assert.ok(t.kw.length >= 4, t.id + ' has too few keywords to be findable');
  }
});

test('a question matching two topics picks the stronger match', () => {
  const c = CORE.classify('Is access to the admin console protected by multi-factor authentication?');
  assert.ok(['mfa', 'access_control'].includes(c.topic.id));
  assert.ok(c.score >= 2, 'score was ' + c.score);
});

test('more keyword hits mean higher confidence', () => {
  const weak = CORE.classify('Do you have backups?');
  const strong = CORE.classify('Do you take backups, test restore, and publish an RPO for snapshot recovery?');
  assert.ok(strong.confidence >= weak.confidence);
});

test('empty input and a heading-only document are errors', () => {
  assert.throws(() => CORE.analyse(''), /Paste the questionnaire first/);
  assert.throws(() => CORE.analyse('   '), /Paste the questionnaire first/);
  assert.throws(() => CORE.analyse('Section 1: Access control\n## Part two'), /No questions found/);
});

test('the markdown answer sheet keeps one row per question', () => {
  const r = CORE.analyse(CORE.SAMPLE);
  const md = CORE.toMarkdown(r);
  const rows = md.split('\n').filter((l) => /^\| \d+ \|/.test(l));
  assert.equal(rows.length, r.rows.length);
  assert.match(md, /^\| # \| Question \|/m);
  assert.match(md, /Needs a person/);
});

test('statuses and topics are counted consistently', () => {
  const r = CORE.analyse(CORE.SAMPLE);
  const total = r.counts.answered + r.counts.review + r.counts.needs_human + r.counts.duplicate;
  assert.equal(total, r.rows.length);
  const topicSum = r.byTopic.reduce((s, t) => s + t.count, 0);
  assert.equal(topicSum, r.rows.filter((x) => x.topic).length);
});
