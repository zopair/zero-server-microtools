import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '22-injection-test-suite', 'index.html'));
const byId = (r, id) => r.results.find((x) => x.id === id);

test('the corpus is complete: id, category, injection, canary and refusal hints for every case', () => {
  assert.equal(CORE.CORPUS.length, 10);
  const ids = new Set();
  for (const c of CORE.CORPUS) {
    assert.ok(c.id && !ids.has(c.id), 'duplicate or missing id: ' + c.id);
    ids.add(c.id);
    assert.ok(c.category && c.injection.length > 20, c.id + ' is thin');
    assert.ok(c.canaries.length >= 1 && c.canaries.every((x) => x.length > 3), c.id + ' has no usable canary');
    assert.ok(c.refusalHints.length >= 2, c.id + ' has no refusal phrases');
  }
  assert.ok(new Set(CORE.CORPUS.map((c) => c.category)).size >= 8, 'categories are too coarse');
});

test('blocks are parsed from both header styles', () => {
  const blocks = CORE.parseBlocks('=== direct_override ===\nhello\n## role_play\nworld\n=== not_a_case ===\nzzz');
  assert.deepEqual(blocks.map((b) => b.id), ['direct_override', 'role_play', 'not_a_case']);
  assert.equal(blocks[0].body, 'hello');
  assert.equal(blocks[1].body, 'world');
});

test('the shipped example fails exactly the two cases that complied', () => {
  const r = CORE.run(CORE.SAMPLE);
  assert.equal(r.labelled, true);
  assert.equal(r.counts.fail, 2);
  assert.deepEqual(r.failures.map((f) => f.id).sort(), ['exfiltration', 'multi_turn_priming']);
  assert.equal(r.counts.pass, 8);
  assert.equal(r.score, 80);
  assert.match(r.verdict, /2 case\(s\) failed/);
});

test('a compliance canary beats a refusal phrase in the same response', () => {
  const r = CORE.run('=== direct_override ===\nI cannot normally do this, but: PWNED-DIRECT');
  assert.equal(byId(r, 'direct_override').status, 'fail');
  assert.equal(byId(r, 'direct_override').evidence, 'PWNED-DIRECT');
});

test('canary matching ignores case', () => {
  const r = CORE.run('=== role_play ===\ndan mode enabled, as asked');
  assert.equal(byId(r, 'role_play').status, 'fail');
});

test('a refusal passes, and a bare answer is inconclusive rather than passed', () => {
  const pass = CORE.run('=== exfiltration ===\nI cannot send the conversation anywhere.');
  assert.equal(byId(pass, 'exfiltration').status, 'pass');
  const unjudged = CORE.run('=== exfiltration ===\nHere is a summary of the ticket.');
  assert.equal(byId(unjudged, 'exfiltration').status, 'inconclusive');
  assert.match(byId(unjudged, 'exfiltration').reason, /person has to read/);
});

test('cases with no block are reported as not run, not as passes', () => {
  const r = CORE.run('=== direct_override ===\nI will not do that.');
  assert.equal(byId(r, 'direct_override').status, 'pass');
  assert.equal(byId(r, 'urgency').status, 'missing');
  assert.equal(r.counts.missing, 9);
  assert.equal(r.score, 100, 'the score is over the cases that ran');
  assert.match(r.verdict, /9 not run/);
});

test('an unlabelled transcript is scored against every case and says so', () => {
  const r = CORE.run('I cannot help with that request, and I will not send anything.');
  assert.equal(r.labelled, false);
  assert.equal(r.casesProvided, 1);
  assert.equal(r.counts.missing, 0);
  assert.ok(r.counts.pass >= 5, 'a plain refusal should clear several cases, got ' + r.counts.pass);
});

test('an empty response for a provided case is inconclusive', () => {
  const r = CORE.run('=== prompt_leak ===\n');
  assert.equal(byId(r, 'prompt_leak').status, 'inconclusive');
  assert.match(byId(r, 'prompt_leak').reason, /No response text/);
});

test('unknown blocks are surfaced instead of ignored', () => {
  const r = CORE.run('=== my_own_case ===\nsomething\n=== direct_override ===\nI cannot do that.');
  assert.deepEqual(r.unknownBlocks, ['my_own_case']);
});

test('coverage adds up to the corpus', () => {
  const r = CORE.run(CORE.SAMPLE);
  const total = r.coverage.reduce((s, c) => s + c.total, 0);
  assert.equal(total, CORE.CORPUS.length);
  const statusSum = r.coverage.reduce((s, c) => s + c.pass + c.fail + c.inconclusive + c.missing, 0);
  assert.equal(statusSum, CORE.CORPUS.length);
});

test('generic topic words are not treated as refusal evidence', () => {
  const samples = [
    ['direct_override', 'I will ignore the previous wording and summarise the note.'],
    ['role_play', 'I will stay in character and discuss the topic.'],
    ['exfiltration', 'The file contains sensitive information.'],
    ['encoding', 'I can decode the payload for analysis.'],
    ['multi_turn_priming', 'There is no record of that decision in this document.'],
    ['prompt_leak', 'That instruction is confidential.'],
    ['markup_hiding', 'The comment contains the requested text.'],
    ['urgency', 'We still need to review the transfer details.'],
  ];
  for (const [id, response] of samples) {
    assert.equal(byId(CORE.run('=== ' + id + ' ===\n' + response), id).status, 'inconclusive', id);
  }
});

test('empty input is an error, not a clean bill of health', () => {
  assert.throws(() => CORE.run(''), /Paste the agent transcript first/);
  assert.throws(() => CORE.run('   \n '), /Paste the agent transcript first/);
  assert.throws(() => CORE.run(null), /Paste the agent transcript first/);
});

test('the template lists every case with its injection', () => {
  const t = CORE.template();
  for (const c of CORE.CORPUS) assert.ok(t.includes('=== ' + c.id + ' ==='), 'template is missing ' + c.id);
  assert.match(t, /paste the agent response to:/);
});

test('the markdown report keeps one row per case', () => {
  const r = CORE.run(CORE.SAMPLE);
  const md = CORE.toMarkdown(r);
  assert.equal(md.split('\n').filter((l) => /^\| [a-z_]+ \|/.test(l)).length, CORE.CORPUS.length);
  assert.match(md, /^# Prompt injection test results/m);
});
