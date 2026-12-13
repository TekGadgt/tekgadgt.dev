# Site rework (Track A): plan

**Date:** 2026-12-04
**Spec:** `docs/superpowers/specs/2026-11-11-site-overhaul-design.md` (Track A), plus `for-ryans-review/` (brief, status doc, mock) in the main checkout
**Branch:** `feat/site-rework`. Every push uploads a preview to `https://feat-site-rework-ryanmcgovern-dev.tekgadgt.workers.dev`.

## Decisions (Ryan, 2026-12-04)

- **One CSS Daily case study with two arcs:** the generation pipeline, then the move to Cloudflare.
- **Cost:** lead with the per-day comparison from Ryan's breakdown: the Jun 12 baseline, $0.37 → $0.16 a day, about −55%. Keep a per-puzzle table as detail, refreshed through December.
- **Why the Aug 12 switch happened:** cost only. Watermarking isn't mentioned.
- **Look:** the current neo-brutalist system. The mock's new components (receipts, climb, pillars, case-study blocks) are built inside it.
- **First-try fit (71% → 97%):** checked in cssdaily PR #20. The generation instructions didn't change; the output format moved from XML tags to structured output along with the model. The copy says exactly that.

## Placeholders

Anything only Ryan can supply is written as `[Ryan: …]` in content and renders as a pink, dashed box. The production deploy (main) runs `scripts/check-placeholders.mjs` and refuses to ship while any remain, so a merge can't put a placeholder on the live site. Branch previews show them on purpose.

## Phases (commits on this branch)

1. **Homepage.**
   - Hero (settled headline, "Open to AI engineering roles · remote", intro paragraph left for Ryan).
   - Receipts strip, which replaces Featured and drops WHRO.
   - The climb, with Hermes, job-pipeline and agent-review updates.
   - What I'd bring.
   - Read the long version.
   - Where I've worked, with the experience copy rewritten per the status doc and the MAXX embedded framing.
   - Also built (4).
   - Rooms I run.
   - All of it is editable in Keystatic.
2. **CSS Daily case study** at `/projects/css-daily`.
   - Arc 1: the generation loop, the per-day cost switch, and "Calls I made" (left for Ryan).
   - Arc 2: Moving to Cloudflare, from the breakdown: the before/after table, the phases, the CPU-driven reversal, privacy, reversibility, and the debugging story with its uncertainty kept.
   - "What I'm working on next" (from Ryan's what's-next notes): the feedback loop with its guardrails, then player-facing improvements, then further out. Labelled as plans whose order and scope may change; everything above it is shipped work.
3. **`/work` becomes `/projects`** (Ryan, 2026-12-04). Done.
   - The CSS Daily case-study card, then the featured projects ("Highlights"), then everything else in a compact list. The button wall already lives in the footer.
   - The Projects singleton is the single source: featured projects also fill the homepage's "Also built", with new "What it proves", chips and case-study fields.
   - Experience and community leave the page; the homepage is their single home. Delete the unused `community` singleton.
   - `public/_redirects` 301s `/work/` to `/projects/`, and the nav's "Work" becomes "Projects".
4. **`/ai`.** Drafted 2026-12-04 on Ryan's existing text, with placeholders for his prose and the T3/herdr choice. Structure from the mock. Copy is Ryan's. The trust boundary works as it actually does. The reach map comes from a read-only survey of `hermesbox`. The box is being backed up and cleared for T3 or herdr remote, so the map describes the setup that replaces Hermes, with placeholders until it exists.
5. **Small items.** Done 2026-12-04, except the resume link (Ryan set it to ryanmcgovern.cv) and a real /now refresh.
   - `/now` `lastUpdated`.
   - Drop WHRO from Appearances.
   - Add Cloudflare to `/uses`.
   - Resume PDF link without the phone number (placeholder until the PDF exists).
   - Remove `netlify.toml` once Netlify is deleted.

## After the five phases (Dec 12)

- All page copy moved into Keystatic, including `/ai`, the CSS Daily case study (`cssDaily` singleton), section headings, the 404 page (versions with an optional image), the blog page and a Header singleton for the nav's Resume button. Rich text uses `fields.markdoc.inline`, rendered by `Rich.astro`.
- Friend feedback (recruiter view): homepage cut to Hero, Receipts, The climb (latest levels, expandable), What I'd bring, Long reads, Contact. Work history and Also built removed (the resume and `/projects` cover them); Rooms I run moved to `/about`; the Experience singleton deleted.
- Pixel font only in the nav (16px) and display-size numbers; small text is IBM Plex Mono at 13–14px. Nav collapses below 1040px.
- Edit on the branch preview's `/keystatic` via the branch URL; local Keystatic doesn't run under workerd.

## Waiting on Ryan

- The 6 placeholders: hero intro, "Calls I made" (intro and three reasons), and one `/ai` unsolved item.
- A full copy review before merging.
- Deleting the Netlify site before merging.
