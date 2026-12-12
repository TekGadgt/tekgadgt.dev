import assert from 'node:assert/strict';
import test from 'node:test';
import Markdoc from '@markdoc/markdoc';

import { renderRich } from '../src/lib/rich.ts';

const parse = (source) => Markdoc.parse(source);

test('renders paragraphs, bold, code and links', () => {
  const html = renderRich(parse('One **two** `three` [four](/projects/).\n\nFive.'));
  assert.equal(html, '<p>One <strong>two</strong> <code>three</code> <a href="/projects/">four</a>.</p><p>Five.</p>');
});

test('external links open in a new tab', () => {
  const html = renderRich(parse('[GitHub](https://github.com/TekGadgt)'));
  assert.match(html, /<a href="https:\/\/github.com\/TekGadgt" target="_blank" rel="noopener noreferrer">GitHub<\/a>/);
});

test('inline mode drops the wrapping paragraph only when there is one', () => {
  assert.equal(renderRich(parse('Me, on [HTML Day](/blog/)'), { inline: true }), 'Me, on <a href="/blog/">HTML Day</a>');
  assert.equal(renderRich(parse('One.\n\nTwo.'), { inline: true }), '<p>One.</p><p>Two.</p>');
});

test('placeholders are marked, including escaped brackets from the editor', () => {
  assert.equal(
    renderRich(parse('Intro \\[Ryan: your words\\] here.')),
    '<p>Intro <span class="placeholder">[Ryan: your words]</span> here.</p>'
  );
});

test('empty fields render nothing', () => {
  assert.equal(renderRich(undefined), '');
  assert.equal(renderRich(parse('')), '');
});
