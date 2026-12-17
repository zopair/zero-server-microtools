import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '20-sop-action-formatter', 'index.html'));
const MEETING = '2026-12-17';   // a Thursday
const run = (notes, extra = {}) => CORE.format(notes, { meetingDate: MEETING, ...extra });

test('a named speaker with an imperative becomes an action with owner and next Friday', () => {
  const r = run('Maya: Sam, can you draft the new onboarding checklist by Friday?');
  assert.equal(r.actions.length, 1);
  assert.equal(r.actions[0].owner, 'Sam', 'the person addressed owns the request');
  assert.equal(r.actions[0].due, '2026-12-18');
  assert.match(r.actions[0].dueBasis, /next friday/);
  assert.match(r.actions[0].text, /draft the new onboarding checklist/);
});

test('an explicit ISO date wins over every relative reading', () => {
  const r = run('Sam: TODO confirm the wording with legal by 2026-12-22.');
  assert.equal(r.actions[0].due, '2026-12-22');
  assert.equal(r.actions[0].dueBasis, 'explicit date');
});

test('checkbox, ACTION marker and bare imperative lines are all actions', () => {
  const r = run(['- [ ] Priya to book the customer call next week.', 'Priya: ACTION: rotate the staging keys in 3 days.', 'Sam: Update the runbook.'].join('\n'));
  assert.equal(r.actions.length, 3);
  assert.equal(r.actions[0].due, '2026-12-24');
  assert.equal(r.actions[1].due, '2026-12-20');
  assert.equal(r.actions[2].owner, 'Sam');
  assert.equal(r.actions[2].due, null);
  assert.deepEqual(r.actions[2].flagged, ['no due date']);
});

test('relative dates resolve against the meeting date', () => {
  const cases = [
    ['by tomorrow', '2026-12-18'],
    ['today', '2026-12-17'],
    ['in 2 weeks', '2026-12-31'],
    ['next month', '2027-01-17'],
    ['end of month', '2026-12-31'],
    ['by the 20th', '2026-12-20'],
    ['by the 5th', '2027-01-05'],
  ];
  for (const [phrase, expected] of cases) {
    const r = run('Sam: Send the summary ' + phrase + '.');
    assert.equal(r.actions[0].due, expected, phrase + ' resolved to ' + r.actions[0].due);
  }
});

test('decisions and open questions are separated from actions', () => {
  const r = run(['Maya: We decided to move onboarding to self-serve.', 'Priya: Do we need a second reviewer?', 'Sam: Send the deck.'].join('\n'));
  assert.equal(r.actions.length, 1);
  assert.equal(r.decisions.length, 1);
  assert.equal(r.questions.length, 1);
  assert.match(r.decisions[0].text, /move onboarding/);
});

test('an unowned action is flagged rather than assigned to whoever spoke', () => {
  const r = run('- [ ] Rotate the staging keys.');
  assert.equal(r.actions.length, 1);
  assert.equal(r.actions[0].owner, null);
  assert.ok(r.actions[0].flagged.includes('no owner'));
  assert.match(r.verdict, /need a person/);
});

test('an @mention names the owner', () => {
  const r = run('Sam: send the report to @Priya by Friday.');
  assert.equal(r.actions[0].owner, 'Priya');
});

test('the shipped example extracts the actions, flags what is vague and keeps the decisions', () => {
  const r = CORE.format(CORE.SAMPLE, { meetingDate: MEETING, title: 'Client onboarding' });
  assert.ok(r.counts.actions >= 5, 'only ' + r.counts.actions + ' actions found');
  assert.equal(r.counts.decisions, 2);
  assert.ok(r.counts.questions >= 1);
  assert.ok(r.counts.flagged >= 1, 'a vague line should stay flagged');
  assert.ok(r.actions.some((a) => a.due === '2026-12-18'));
  assert.ok(r.actions.some((a) => a.due === '2026-12-22'));
  assert.match(r.markdown, /## Actions/);
  assert.match(r.markdown, /## Draft SOP/);
});

test('duplicate actions collapse to one', () => {
  const r = run(['Sam: Send the deck by Friday.', 'Sam: Send the deck by Friday.'].join('\n'));
  assert.equal(r.actions.length, 1);
});

test('the SOP skeleton numbers the steps in the order they were said', () => {
  const r = run(['Sam: Draft the checklist.', 'Priya: Review the checklist by Friday.', 'Maya: Publish it next week.'].join('\n'), { title: 'Checklist SOP' });
  assert.equal(r.sopSteps.length, 3);
  assert.deepEqual(r.sopSteps.map((s) => s.step), [1, 2, 3]);
  assert.match(r.markdown, /^# Checklist SOP/m);
  assert.match(r.markdown, /1\. Draft the checklist — owner: Sam/);
});

test('notes with no action say so instead of inventing one', () => {
  const r = run('The migration window is still unclear.\nWe will talk again.');
  assert.equal(r.actions.length, 0);
  assert.match(r.verdict, /No action item found/);
  assert.match(r.markdown, /No steps were extractable/);
});

test('empty notes and a malformed meeting date are errors', () => {
  assert.throws(() => CORE.format('', { meetingDate: MEETING }), /Paste the meeting notes first/);
  assert.throws(() => CORE.format('Sam: send it.', { meetingDate: '17/12/2026' }), /meeting date must be written as YYYY-MM-DD/);
});

test('the due phrase is stripped from the action text but kept as evidence', () => {
  const r = run('Sam: circulate the notes by Friday.');
  assert.equal(r.actions[0].text, 'circulate the notes');
  assert.equal(r.actions[0].duePhrase, 'by Friday');
  assert.equal(r.actions[0].source, 'Sam: circulate the notes by Friday.');
});
