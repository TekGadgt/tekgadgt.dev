# ryanmcgovern.dev

Personal portfolio and developer site for Ryan McGovern. Built with Astro and managed through Keystatic CMS.

## Stack

- [Astro 7](https://astro.build) — static site generator
- [Keystatic](https://keystatic.com) — content management (GitHub storage mode)
- [Markdoc](https://markdoc.dev) — content authoring format
- [React](https://react.dev) — interactive components
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) — hosting (static assets, plus a Worker for Keystatic's routes)

## Pages

| Route | Description |
| :--- | :--- |
| `/` | Homepage: receipts, the climb, what I'd bring, long reads |
| `/projects` | Projects, highlights first (`/work` redirects here) |
| `/projects/css-daily` | CSS Daily case study |
| `/blog` | Blog index and posts (page text in the Blog page singleton) |
| `/about` | About page, rooms I run, appearances |
| `/now` | What I'm up to right now |
| `/uses` | Tools and setup |
| `/ai` | AI usage transparency |
| `/keystatic` | CMS admin interface |

## Project Structure

```
src/
├── components/     # Astro and React components
├── content/        # Keystatic-managed content (JSON, Markdoc)
├── lib/            # Utilities (Keystatic reader, helpers)
├── pages/          # File-based routing
└── styles/         # Global styles and design tokens
keystatic.config.ts # CMS schema and configuration
```

Page copy lives in Keystatic, not in `.astro` files, so it can be edited from `/keystatic`. Long pages (`/ai`, the CSS Daily case study) use rich-text fields stored inside their data file (`fields.markdoc.inline`), rendered by `src/components/shared/Rich.astro`. Layout and drawing data stay in code, such as the reach map's grid on `/ai`.

## Draft previews

Draft posts stay out of `/blog`, normal post routes, and RSS. To create an unlisted preview, keep the post marked as a draft and use the `Generate key` button in Keystatic. Keys contain 24 URL-safe characters. Generating a replacement key invalidates the previous review URL after the next deployment.

After the site deploys, share:

```text
/preview/blog/<preview-key>/<post-slug>
```

Preview pages include `noindex, nofollow` and a visible unpublished banner. Clearing the draft checkbox removes the preview route and publishes the normal post route on the next build.

## Development

```sh
pnpm install       # Install dependencies
pnpm dev           # Start dev server at localhost:4321
pnpm build         # Production build to ./dist/ (client/ assets, server/ Worker)
pnpm preview       # Preview production build locally in workerd
```

## Deployment

`.github/workflows/deploy.yml` tests, builds and runs the lockfile-pinned `wrangler`:

- **`main`** → `wrangler deploy` (production).
- **Any other branch**, including Keystatic's `cms/*` branches → `wrangler versions upload` with a per-branch preview alias. The URL is in the run summary.

Every page is prerendered and served as a static asset. Only `/keystatic` and `/api/keystatic/*` invoke the Worker.

Repo settings: secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`, and variable `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`. Keystatic's server values are Worker secrets, set once with `pnpm exec wrangler secret put <NAME>`: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET` and `KEYSTATIC_SECRET`.
