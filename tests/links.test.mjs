import assert from 'node:assert/strict';
import test from 'node:test';

import { externalLinkProps } from '../src/lib/links.ts';

test('opens http(s) links in a new tab', () => {
  assert.deepEqual(externalLinkProps('https://cssdaily.dev'), { target: '_blank', rel: 'noopener noreferrer' });
});

test('keeps site, anchor and mailto links in place', () => {
  for (const url of ['/projects/css-daily/', '#rooms', 'mailto:ryan@tekgadgt.com', '', null, undefined]) {
    assert.deepEqual(externalLinkProps(url), {});
  }
});
