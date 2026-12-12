// Renders Keystatic rich-text fields (fields.markdoc.inline) to HTML. External
// links open in a new tab, and "Ryan:" gaps show as placeholders, the same way
// the Copy component shows them in plain-text fields.
import Markdoc, { type Config, type Node } from '@markdoc/markdoc';
import { externalLinkProps } from './links.ts';
import { splitPlaceholders } from './placeholders.ts';

const config: Config = {
  nodes: {
    link: {
      ...Markdoc.nodes.link,
      transform(node, cfg) {
        const attributes = node.transformAttributes(cfg);
        return new Markdoc.Tag('a', { ...attributes, ...externalLinkProps(attributes.href) }, node.transformChildren(cfg));
      },
    },
  },
};

export function renderRich(node: Node | null | undefined, options: { inline?: boolean } = {}): string {
  if (!node) return '';
  let html = Markdoc.renderers.html(Markdoc.transform(node, config));
  // A one-paragraph field used inside a heading, cite or list item shouldn't bring its own <p>
  if (options.inline) {
    const single = html.match(/^<article>\s*<p>([\s\S]*)<\/p>\s*<\/article>$/) ?? html.match(/^<p>([\s\S]*)<\/p>$/);
    if (single && !single[1].includes('<p>')) html = single[1];
  }
  html = html.replace(/^<article>([\s\S]*)<\/article>$/, '$1');
  // The renderer has already escaped the text, so placeholders are wrapped as-is
  return splitPlaceholders(html)
    .map((segment) => (segment.placeholder ? `<span class="placeholder">${segment.text}</span>` : segment.text))
    .join('');
}
