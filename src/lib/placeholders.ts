// Facts only Ryan can supply are written inline as `[Ryan: …]`. Previews
// render them as visible placeholders; production deploys refuse to ship them
// (scripts/check-placeholders.mjs).
const PLACEHOLDER = /\[Ryan:[^\]]*\]/g;

export interface TextSegment {
  text: string;
  placeholder: boolean;
}

export function splitPlaceholders(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(PLACEHOLDER)) {
    const index = match.index ?? 0;
    if (index > last) segments.push({ text: text.slice(last, index), placeholder: false });
    segments.push({ text: match[0], placeholder: true });
    last = index + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last), placeholder: false });
  return segments;
}

export function findPlaceholders(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map((match) => match[0]);
}
