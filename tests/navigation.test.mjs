import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isWorkspaceNavigation, normalizeOrigin } from '../src/navigation.ts';

test('normalizes a plain HTTPS address and keeps a custom port', () => {
  assert.equal(normalizeOrigin(' https://Paperclip.EXAMPLE.com:444/ '), 'https://paperclip.example.com:444');
});
test('requires HTTPS and rejects credentials, paths, fragments and queries', () => {
  for (const bad of ['http://example.com','file:///foo','https://x@example.com','https://example.com/private',
    'https://example.com/?token=x','https://example.com/#tag','https://example.com:0','https://example.com:123456']) {
    assert.throws(() => normalizeOrigin(bad), bad);
  }
});
test('allows paths and query strings within the configured origin', () => {
  assert.equal(isWorkspaceNavigation('https://board.example.com/PXX/issues?status=todo', 'https://board.example.com'), true);
  assert.equal(isWorkspaceNavigation('https://board.example.com:443/login', 'https://board.example.com'), true);
});
test('blocks other hosts, schemes and ports from in-app navigation', () => {
  for (const str of ['https://board.example.com.other.example','https://board.example.com:444',
    'http://board.example.com','https://user@board.example.com','mailto:contact@example.com','about:blank','']) {
    assert.equal(isWorkspaceNavigation(str, 'https://board.example.com'), false, str);
  }
});
