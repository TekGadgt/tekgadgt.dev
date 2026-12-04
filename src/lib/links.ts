// External links open in a new tab; site-relative, anchor and mailto links don't.
export function externalLinkProps(url: string | null | undefined): Record<string, string> {
  return url && /^https?:\/\//.test(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
}
