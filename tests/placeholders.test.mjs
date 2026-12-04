import assert from 'node:assert/strict';
import test from 'node:test';

import { findPlaceholders, splitPlaceholders } from '../src/lib/placeholders.ts';

test('splits text around placeholders', () => {
  assert.deepEqual(splitPlaceholders('Shipped [Ryan: date] and [Ryan: number].'), [
    { text: 'Shipped ', placeholder: false },
    { text: '[Ryan: date]', placeholder: true },
    { text: ' and ', placeholder: false },
    { text: '[Ryan: number]', placeholder: true },
    { text: '.', placeholder: false },
  ]);
});

test('leaves text without placeholders whole', () => {
  assert.deepEqual(splitPlaceholders('No gaps here.'), [{ text: 'No gaps here.', placeholder: false }]);
  assert.deepEqual(splitPlaceholders(''), []);
});

test('ignores other bracketed text', () => {
  assert.deepEqual(findPlaceholders('[link] and [Ryan: confirm]'), ['[Ryan: confirm]']);
});
