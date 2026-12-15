import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseExtensionRef, watchedAlertText } from '../src/lib/watchlist.js';

const ID = 'cjpalhdlnbpafiamejdnhcphjbkeiagm';

test('reads the id from store links and bare ids', () => {
  assert.equal(parseExtensionRef(ID), ID);
  assert.equal(parseExtensionRef(`  ${ID.toUpperCase()} `), ID);
  assert.equal(parseExtensionRef(`https://chromewebstore.google.com/detail/ublock-origin/${ID}`), ID);
  assert.equal(parseExtensionRef(`https://chromewebstore.google.com/detail/ublock-origin/${ID}?hl=en&utm_source=x`), ID);
  assert.equal(parseExtensionRef(`https://chrome.google.com/webstore/detail/${ID}/reviews`), ID);
  assert.equal(parseExtensionRef(`https://chromewebstore.google.com/detail/x?item=${ID}`), ID);
});

test('rejects things that are not an extension id', () => {
  for (const bad of ['', '   ', null, undefined, 'ublock origin', 'abc', `${ID}z`, `z${ID}`, `${ID}${ID}`, 'q'.repeat(32)]) {
    assert.equal(parseExtensionRef(bad), null, String(bad));
  }
});

test('on Firefox it reads add-on links and slugs', () => {
  const ff = { firefox: true };
  assert.equal(parseExtensionRef('https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/', ff), 'ublock-origin');
  assert.equal(parseExtensionRef('https://addons.mozilla.org/firefox/addon/extension-guardian/?src=x', ff), 'extension-guardian');
  assert.equal(parseExtensionRef('ublock-origin', ff), 'ublock-origin');
  assert.equal(parseExtensionRef('two words', ff), null);
  assert.equal(parseExtensionRef('', ff), null);
});

test('alerts about watched extensions say they are not installed', () => {
  const removed = watchedAlertText({ type: 'removed_from_store', title: 'X was removed', detail: 'old text' });
  assert.match(removed.title, /^Watching: X was removed/);
  assert.match(removed.detail, /before installing/);
  const owner = watchedAlertText({ type: 'ownership_changed', title: 'X may have a new owner', detail: 'from A to B' });
  assert.equal(owner.detail, 'from A to B');
});
