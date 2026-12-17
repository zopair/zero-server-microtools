import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadCore, TOOLS_DIR } from '../../../scripts/core-harness.mjs';

const CORE = loadCore(join(TOOLS_DIR, '02-offline-pii-redactor', 'index.html'));

test('Luhn accepts a valid card and rejects a wrong check digit', () => {
  assert.equal(CORE.luhn('4111111111111111'), true);
  assert.equal(CORE.luhn('4111111111111112'), false);
  assert.equal(CORE.luhn('1234'), false);
});

test('IBAN mod-97 check', () => {
  assert.equal(CORE.ibanOk('DE89370400440532013000'), true);
  assert.equal(CORE.ibanOk('DE89 3704 0044 0532 0130 00'), true);
  assert.equal(CORE.ibanOk('DE89370400440532013001'), false);
});

test('Egyptian national ID needs a real date', () => {
  assert.equal(CORE.egyptIdOk('29001011234567'), true);
  assert.equal(CORE.egyptIdOk('29013011234567'), false);
  assert.equal(CORE.egyptIdOk('19001011234567'), false);
});

test('SSN invalid ranges are refused', () => {
  assert.equal(CORE.ssnOk('123-45-6789'), true);
  assert.equal(CORE.ssnOk('000-45-6789'), false);
  assert.equal(CORE.ssnOk('666-45-6789'), false);
  assert.equal(CORE.ssnOk('912-45-6789'), false);
});

test('the sample loses every identifier it contains', () => {
  const r = CORE.redact(CORE.SAMPLE);
  assert.ok(r.hits >= 8);
  assert.equal(r.residual.length, 0);
  assert.ok(!r.output.includes('a.zaki@nilefreight.example'));
  assert.ok(!r.output.includes('4111 1111 1111 1111'));
  assert.ok(!r.output.includes('DE89370400440532013000'));
  assert.ok(!r.output.includes('10.24.8.11'));
  assert.ok(!r.output.includes('eyJhbGciOiJIUzI1NiJ9'));
  assert.equal(r.counts.email, 1);
  assert.equal(r.counts.card, 1);
  assert.equal(r.counts.iban, 1);
});

test('the same value always gets the same token and is counted twice', () => {
  const r = CORE.redact('write to sam@example.com, or copy sam@example.com');
  assert.equal(r.hits, 2);
  assert.equal(r.counts.email, 2);
  assert.equal((r.output.match(/\[EMAIL_1\]/g) || []).length, 2);
  assert.equal(r.mapping.length, 1);
  assert.equal(r.mapping[0].count, 2);
});

test('mask mode keeps a hint, not the value', () => {
  const r = CORE.redact('a.zaki@nilefreight.example', { style: 'mask' });
  assert.equal(r.output, 'a***@nilefreight.example');
  const c = CORE.redact('card 4111 1111 1111 1111', { style: 'mask' });
  assert.match(c.output, /\*{4} \*{4} \*{4} 1111/);
});

test('clean prose produces no hits', () => {
  const r = CORE.redact('The quarterly review is on Tuesday. Bring the printed agenda.');
  assert.equal(r.hits, 0);
  assert.equal(r.output, 'The quarterly review is on Tuesday. Bring the printed agenda.');
});

test('an impossible IPv4 address is not redacted', () => {
  assert.equal(CORE.ipv4Ok('999.1.1.1'), false);
  assert.equal(CORE.collect('version 999.1.1.1 of the build').length, 0);
});

test('a private key block is removed whole', () => {
  const key = '-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA1234567890abcdefghij\n-----END RSA PRIVATE KEY-----';
  const r = CORE.redact('here it is: ' + key);
  assert.equal(r.counts.private_key, 1);
  assert.ok(!r.output.includes('MIIEowIBAAKCAQEA'));
});
