import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE, linkTo, linkedGroup, readLink } from '../src/link.js';
const g = { id: '1a2b3c4d-1111-4222-8333-444455556666', code: 'RGK5TVXV' };
test('a link in a message leads back to the same group and screen', () => {
  const a = linkTo({ code: g.code, gid: g.id, join: true }), b = linkTo({ code: g.code, gid: g.id, view: 'history' });
  assert.equal(a, SITE + '#RGK5TVXV'); assert.equal(b, SITE + '#g-1a2b3c4d/history'); assert.ok(!b.includes(g.code));
  for (const u of [a, b]) { assert.equal(linkedGroup(readLink(u), [g]), g); assert.equal(linkedGroup(readLink('dailybadminton://open/' + u.split('#')[1]), [g]), g); }
  assert.equal(readLink(b).view, 'history'); assert.equal(linkedGroup(readLink(a), []), null);
});
test('other links are ignored', () => { for (const u of [null, '', SITE, 'dailybadminton://open', 'dailybadminton://open/abc', 'https://x.com/RGK5TVXV', 'dailybadminton://open/RGK5TVXV/../x']) assert.equal(readLink(u), null); assert.equal(readLink('dailybadminton://open/RGK5TVXV/evil').view, null); });
