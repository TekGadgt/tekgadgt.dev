# Site overhaul: plan

**Date:** 2026-11-11
**Status:** Draft, for Ryan's review. Track B code is on `t3/cloudflare-site-redesign` (2026-11-19).
**Builds on:** `for-ryans-review/site-rebuild-status.md` (as of 2026-10-27, untracked in the main checkout)

## Scope

This repo only. Two tracks:

- **A. Content rework of ryanmcgovern.dev.** This is the positioning, homepage, `/work`, CSS Daily case study and `/ai` work already settled in the status doc.
- **B. Move ryanmcgovern.dev from Netlify to Cloudflare Workers.** This is new. It has no fixed date, and it can land before or after A.

CSS Daily itself is out of scope. Its own changes (the Cloudflare Workers move, challenge data in D1 and images in R2, accounts, feedback, and generation on Workflows) are handled in its own repo. They show up here only as material for the case study.

---

## Track B: ryanmcgovern.dev, Netlify → Cloudflare Workers

This is a small, mechanical change on its own branch. Whichever order you pick, don't ship it in the same deploy as the content rework, so a hosting problem is never confused with a content one.

It follows the same steps as the CSS Daily move (DNS first, then hosting), so most of the decisions are already made.

### What Netlify does for the site today

| Netlify piece | Where | Cloudflare replacement |
|---|---|---|
| `@astrojs/netlify` adapter | `astro.config.mjs` | `@astrojs/cloudflare` with `output: 'static'` kept. Pages stay prerendered, and only Keystatic's routes run in the Worker. |
| On-demand Keystatic routes (`/keystatic`, `/api/keystatic/*`, GitHub mode) | `@keystatic/astro` | The same routes, run by the Worker script. Static requests never invoke it. |
| Build on push, Node pin | `netlify.toml` (`NODE_VERSION 24.22.1`, `PNPM_VERSION`) | GitHub Actions: test → build → lockfile-pinned `wrangler deploy`, as in cssdaily's `deploy.yml`. Node pin moves to `setup-node` / `.nvmrc`. |
| Deploy previews for PRs and Keystatic's `cms/*` branches | Netlify | `wrangler versions upload` on PRs, giving a preview URL per version. Keystatic commits come from the GitHub App, not `GITHUB_TOKEN`, so they trigger workflows normally. |
| Hosting `ryanmcgovern.dev`, `www` and **`tekgadgt.dev`** | Netlify custom domains | A Worker route on the apex, plus zone redirect rules for the other hosts. See the next section. |

The draft preview pages (`/preview/blog/[key]/...`) are prerendered with `getStaticPaths`, so they need no runtime.

### Secrets to move

`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` become Worker secrets, set with `wrangler secret put`, or build vars for the `PUBLIC_` one. The Keystatic GitHub App needs the new callback URL(s) added, including the `workers.dev` / preview host used for testing.

### DNS (checked 2026-11-11)

- `ryanmcgovern.dev` and `tekgadgt.dev` both use **DigitalOcean nameservers**. Both apexes point at Netlify's load balancer (`75.2.60.5`), and `www.ryanmcgovern.dev` is a CNAME to `tekgadgtdev.netlify.app`.
- `ryanmcgovern.dev` has only the Netlify records. **`tekgadgt.dev` also carries Fastmail and Bluesky records** (rechecked 2026-12-03, correcting the 2026-11-11 note that said there was no MX): MX `in1-smtp.messagingengine.com` (10) and `in2-smtp.messagingengine.com` (20), the SPF TXT `v=spf1 include:spf.messagingengine.com ?all`, DKIM CNAMEs `fm1`/`fm2`/`fm3._domainkey` → `fmN.tekgadgt.dev.dkim.fmhosted.com`, and `_atproto` TXT `did=did:plc:moci3yza2joqdbnwgjqxthlk` (the Bluesky handle). All of them must exist in Cloudflare, as DNS only, before the nameservers switch.
- **Both domains are registered at Porkbun** (confirmed 2026-11-11).
- `tekgadgt.dev` is meant to point people to `ryanmcgovern.dev`. In practice it's a Netlify domain alias: `tekgadgt.dev`, `www.tekgadgt.dev` and every path serve the full site with a 200, and the canonical tag points at `ryanmcgovern.dev`. The migration turns it into a real 301 to `https://ryanmcgovern.dev`, with the path kept.

Steps (DNS move first, then hosting):

1. Export both zones from DigitalOcean. Add both to Cloudflare (Free). Fix any records the auto-import missed, and set the Netlify records to **DNS only** at first.
2. DNSSEC: nothing to do. Neither domain has DS records (checked 2026-11-11), so there's nothing to remove before switching. Turning it on with Cloudflare afterwards is optional.
3. Switch nameservers and wait for the zone to show **Active**. `.dev` is HTTPS-only (HSTS preload), so grey-clouded records keep Netlify's certificate serving throughout.
4. Deploy to `workers.dev` and smoke-test it, including the checks under "Verify in the spike" below.
5. Add the `ryanmcgovern.dev/*` route, plus redirect rules for `www.ryanmcgovern.dev`, `tekgadgt.dev` and `www.tekgadgt.dev` (all 301 to the apex, path kept).
6. After a few clean days, remove the custom domains from Netlify and delete the site, then delete the DigitalOcean zones.

### Verify in the spike (before the PR is final)

- Keystatic's GitHub-mode admin works on the Workers runtime: sign in, edit a singleton, the commit lands on a `cms/` branch, and the "Generate key" preview-key button renders. If it needs `nodejs_compat`, set it in `wrangler.jsonc`.
- `404.astro` is served with status 404, and trailing-slash behaviour matches today's (`html_handling`).
- RSS (`/rss.xml`) and the OG image/meta tags from `9d30aa3` are unchanged.
- Diffing the Netlify `dist/` against the Cloudflare build shows no page differences.

### Spike results (2026-11-19, local)

- **Adapter:** `@astrojs/cloudflare` 14 with `output: 'static'`, `session: false` (no KV provisioned) and `imageService: 'compile'` (no Images binding). The build emits `dist/client/` (assets) and `dist/server/` (Worker plus a generated `wrangler.json`). `wrangler deploy` finds that config through `.wrangler/deploy/config.json`.
- **Gotcha, fixed:** by default the adapter prerenders in workerd. There, Keystatic's `createReader` (`node:fs`) finds no content and *silently* builds an empty blog: no post pages, and an empty index and RSS. `prerenderEnvironment: 'node'` fixes it. With that set, every page in `dist/client` is byte-identical to the Netlify build, and so are the `_astro` file names.
- **`wrangler dev` against the build:** pages and `rss.xml` are 200 from assets. `/nope` returns 404 with `404.html`. `/keystatic` renders, and `/api/keystatic/github/login` builds the GitHub OAuth redirect from runtime secrets (`astro:env/server` `getSecret`), so no `nodejs_compat` problems showed up. HSTS is kept through `public/_headers`.
- **Gotcha, fixed on the first real deploy (2026-12-03):** with `not_found_handling` set, a browser navigation (`Sec-Fetch-Mode: navigate`) that matches no asset gets `404.html` and never reaches the Worker. `curl` doesn't send that header, so it looked fine. `/keystatic` and the OAuth callback 404'd in browsers until `assets.run_worker_first` listed `/keystatic`, `/keystatic/*` and `/api/keystatic/*`.
- **Difference from Netlify:** the trailing-slash redirect (`/about` → `/about/`) is a **307** on Workers assets, where Netlify used a 301. It isn't configurable. Canonical tags already point at the slash URLs, so this is acceptable.
- **Still to verify on a real deploy:** the Keystatic GitHub sign-in round trip, a commit to a `cms/` branch, and the "Generate key" button. These need the Worker secrets and the GitHub App callback URL.
- **Overlap:** `netlify.toml` now publishes `dist/client`. If `main` merges before DNS moves, Netlify keeps serving the static site, but `/keystatic` only works on the Worker host. Delete the file in step 6.

### One-time setup (Ryan)

1. Repo secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit; add Zone → Workers Routes: Edit once the zone is on Cloudflare) and `CLOUDFLARE_ACCOUNT_ID`. Repo variable `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
2. `pnpm exec wrangler secret put` for `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET`.
3. Add `https://ryanmcgovern-dev.<subdomain>.workers.dev/api/keystatic/github/oauth/callback` to the Keystatic GitHub App's callback URLs. The production one stays as it is.
4. After the zone is Active (step 3 above), uncomment `routes` in `wrangler.jsonc` and set `workers_dev` to taste.

### Copy to update afterwards

`src/content/uses.json` lists Netlify. Swap it for Cloudflare (Workers, R2, D1).

---

## Track A: content rework (from the status doc)

This proceeds as the status doc lays it out (positioning, homepage, `/work`, community numbers, CSS Daily case study, `/ai`). Settled copy goes in directly, and anything still open stays a visible placeholder. Changes since 2026-10-27:

- **The CSS Daily case study** needs updating for the changes made in that project since the status doc. The status doc's draft predates the Cloudflare Workers move and the planned D1/R2, accounts, feedback and Workflows work. *Waiting on Ryan's breakdown of those changes.* Only shipped work goes in as fact; planned work is labeled as planned.
- The cost table runs to Oct 27. Refresh it from the provider portals when the case study gets written, and recheck the mid-January runway.
- If track B has landed, `/uses` gets the hosting swap.

### Status-doc decisions (Ryan, 2026-11-11)

1. **Job pipeline in the climb:** Hermes is being retired. Its replacement on the remote machine isn't chosen yet: **Sesh and T3 Code are both being tested** (as of 2026-11-19), and its job-discovery cron goes with it. The pipeline will be re-evaluated and probably simplified for regular use. *Until that's settled, the climb shows no job-automation item, or a placeholder.*
2. **Key copy:** Ryan hand-writes drafts of the hero, the CSS Daily "calls I made" section and `/ai`, then refines them with Claude. No voice memo.
3. **Resume:** link a PDF **without the phone number** from the site. Don't open-source the resume repo for this. The number isn't on LinkedIn either, so it stays off the site everywhere.
4. **WHRO:** drop it from Appearances. The HTML Day post already references it.
5. **`/now`:** refresh it once the move and the rest are sorted. The content was last edited 2026-10-14, but `lastUpdated` still says 2026-06-07, so at minimum fix the date.
6. **Repo creation:** Hermes is going away, so there's no Hermes repo-creation service. A GitHub App service for whichever replacement wins (Sesh or T3) is still worth building. That's separate work, not a blocker for the site.
7. **Lanes:** AI Engineer and FDE are both valid lanes, and neither is the only one. The site stays AI Engineer-first and doesn't pivot to FDE. Ryan is interviewing for a Cloudflare FDE role, which makes the Cloudflare work worth making visible. He's comfortable with Python, not expert.
   - **Customer-facing time:** Jun 2019 – Jun 2022, MAXX Potential (consultancy) and then TechArk. That's **3 years**, not the brief's "~1y3m", which counted only TechArk (Mar 2021 – Jun 2022). At MAXX, Ryan was **physically embedded on a team at one client's office**, which is the closest thing in his history to forward-deployed work. TechArk was fully remote across many clients, as primary technical contact for 500+ sites. Together they cover both FDE shapes: embedded with one customer, and remote across many. The experience copy and the DX/FDE resume should say this rather than calling MAXX only an apprenticeship. Web-host tech support (InMotion, 2017–2019) comes on top of that if a posting counts support work.

### `/ai` changes

- **Agent org:** the review-rule claim ("Nothing merges without my approval of the final commit") is replaced by the trust boundary as it actually works:
  - Anything in the agent org may be fully AI-generated.
  - Anything on Ryan's personal GitHub has been reviewed by him.
  - The agent account's key is narrowly scoped to its own user. It can publish to the org, not to its own account, and it can't push to Ryan's repos.

  So the agent-org ruleset fixes in the status doc (bypass mode, rolling it out to the other four repos) are no longer a prerequisite for going live.
- **Service isolation:** Hermes ran as its own service user with no sudo. The "check `hermes` has no sudo" item is closed. The Hermes description needs rewriting for its replacement. Sesh and T3 Code are both being tested, so *`/ai` keeps a placeholder until one is chosen*. The server-setup questions (services, user separation, what's reachable outside the tailnet) get answered for that setup, not Hermes.

---

## Sequence

- **A** can start now. Settled copy goes in directly, and the CSS Daily case study waits on the change breakdown.
- **B** happens whenever you want, before or after A, in its own deploy.

## Open items

- The CSS Daily change breakdown, for the case study. Ryan is still working on CSS Daily, so this comes later.
