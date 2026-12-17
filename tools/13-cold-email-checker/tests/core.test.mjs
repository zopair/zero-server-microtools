import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '13-cold-email-checker', 'index.html'));
const codes = (r) => r.findings.map((f) => f.code);
const CLEAN = {
  subject: 'Question about your Q3 warehouse migration',
  body: 'Hi Nadia,\n\nI saw the warehouse migration you posted about in October. We help logistics teams cut the reconciliation work after a move like that, usually by about a week per quarter.\n\nWorth a 15 minute call next week? If not, no problem, and you can opt out of these notes here.\n\nThanks,\nSam',
};

test('the shipped example is flagged as high risk with the expected reasons', () => {
  const r = CORE.check(CORE.SAMPLE);
  assert.equal(r.band, 'high');
  for (const c of ['trigger_word', 'shouting', 'punctuation', 'link_shortener', 'no_opt_out', 'generic_greeting']) {
    assert.ok(codes(r).includes(c), 'missing ' + c + ' in ' + codes(r).join(','));
  }
  assert.ok(r.score > 50, 'score should clear the high band, got ' + r.score);
});

test('a clean cold email scores low and keeps its positives', () => {
  const r = CORE.check(CLEAN);
  assert.equal(r.band, 'low');
  assert.ok(r.positives.some((p) => /opt out/.test(p)), 'opt-out should be listed as a positive');
  assert.ok(r.findings.every((f) => f.severity !== 'high'), 'a clean draft should carry no high finding');
});

test('shouting in the subject is caught, normal acronyms are not', () => {
  assert.ok(codes(CORE.check({ subject: 'FREE AUDIT', body: CLEAN.body })).includes('shouting'));
  const r = CORE.check({ subject: 'SOC2 evidence for your API', body: CLEAN.body });
  assert.equal(codes(r).includes('shouting'), false);
});

test('exclamation marks in the subject weigh more than in the body', () => {
  const subject = CORE.check({ subject: 'Quick question!', body: CLEAN.body }).findings.find((f) => f.where === 'subject' && f.code === 'punctuation');
  assert.ok(subject, 'subject exclamation not reported');
  const quiet = CORE.check({ subject: 'Quick question', body: CLEAN.body });
  assert.equal(codes(quiet).includes('punctuation'), false);
});

test('link load and shortened links are reported separately', () => {
  const many = CORE.check({ subject: 'Hello', body: CLEAN.body + '\n\nSee https://a.test/1 and https://a.test/2 and https://a.test/3 and https://a.test/4' });
  assert.ok(codes(many).includes('link_load'));
  const short = CORE.check({ subject: 'Hello', body: CLEAN.body + '\n\nBook here: https://bit.ly/abcd123' });
  assert.ok(codes(short).includes('link_shortener'));
  assert.deepEqual(short.stats.hosts, ['bit.ly']);
});

test('a missing opt-out is a high finding and its presence clears it', () => {
  const missing = CORE.check({ subject: 'Hello', body: 'Hi Sam,\n\nQuick note about your data pipeline. Worth a call?\n\nThanks,\nAda' });
  assert.ok(missing.findings.some((f) => f.code === 'no_opt_out' && f.severity === 'high'));
  assert.equal(CORE.check(CLEAN).stats.optOut, true);
});

test('a fake reply prefix is called out', () => {
  const r = CORE.check({ subject: 'Re: our conversation', body: CLEAN.body });
  assert.ok(codes(r).includes('fake_reply'));
});

test('subject length is checked in both directions', () => {
  const long = CORE.check({ subject: 'A'.repeat(30) + ' ' + 'x'.repeat(60), body: CLEAN.body });
  assert.ok(long.findings.some((f) => f.code === 'subject_length' && f.severity === 'medium'));
  const tiny = CORE.check({ subject: 'Hi', body: CLEAN.body });
  assert.ok(tiny.findings.some((f) => f.code === 'subject_length' && f.severity === 'low'));
});

test('pasted HTML is caught before it ships as visible tags', () => {
  const r = CORE.check({ subject: 'Hello', body: '<div>Hi Sam,</div><p>Worth a call?</p>' + ' word'.repeat(60) + ' You can opt out any time.' });
  assert.ok(codes(r).includes('html_pasted'));
});

test('nothing to check is an error, and one empty field is fine', () => {
  assert.throws(() => CORE.check({ subject: '', body: '' }), /Nothing to check/);
  assert.throws(() => CORE.check({}), /Nothing to check/);
  const onlyBody = CORE.check({ body: CLEAN.body });
  assert.equal(onlyBody.findings.some((f) => f.where === 'subject'), false);
});

test('the score is capped at 100 however many rules fire', () => {
  const r = CORE.check(CORE.SAMPLE);
  assert.ok(r.score <= 100);
  assert.equal(r.band, 'high');
});

test('findings are ordered by severity, and the top three fixes are offered', () => {
  const r = CORE.check(CORE.SAMPLE);
  const order = { high: 0, medium: 1, low: 2 };
  for (let i = 1; i < r.findings.length; i++) assert.ok(order[r.findings[i - 1].severity] <= order[r.findings[i].severity]);
  assert.equal(r.topFixes.length, 3);
  assert.ok(r.topFixes.every((f) => typeof f === 'string' && f.length > 10));
});

test('word and link statistics match the draft', () => {
  const r = CORE.check(CLEAN);
  assert.equal(r.stats.links, 0);
  assert.ok(r.stats.words > 40 && r.stats.words < 100, 'word count was ' + r.stats.words);
  assert.equal(r.stats.subjectLength, CLEAN.subject.length);
});
