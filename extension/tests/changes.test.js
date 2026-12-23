import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combinedChange, accessSummary } from '../src/lib/changes.js';

test('combinedChange names both days, the owners and what was added', () => {
  const noon = (d) => Date.UTC(2026, 11, d, 12);
  const c = combinedChange('Tab Tidy', 'Ann', 'Shady LLC', {
    ownerAt: noon(14),
    access: [{ at: noon(18), text: 'can now read and change every website' }],
  });
  assert.equal(c.type, 'owner_and_access');
  assert.equal(c.severity, 'high');
  assert.match(c.detail, /On 14 Dec 2026: the developer changed from "Ann" to "Shady LLC"\./);
  assert.match(c.detail, /On 18 Dec 2026: an update added: can now read and change every website\./);
});

test('combinedChange without dates or access details still reads as a sentence', () => {
  const c = combinedChange('Tab Tidy', 'Ann', 'Shady LLC');
  assert.match(c.detail, /^The developer changed from "Ann" to "Shady LLC"\. A recent update added access\./);
});

test('accessSummary says what new permissions and hosts allow', () => {
  assert.match(accessSummary({ type: 'new_hosts', severity: 'high', detail: 'x' }), /every website/);
  assert.match(accessSummary({ type: 'new_hosts', severity: 'medium', detail: 'google.com' }), /more websites \(google\.com\)/);
  assert.equal(accessSummary({ type: 'new_permissions', detail: 'Can read your browsing history' }), 'Can read your browsing history');
});
