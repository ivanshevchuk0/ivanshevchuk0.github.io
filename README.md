# Ivan Shevchuk

[Personal website](https://ivanshevchuk0.github.io/) · Computer Science at AGH University of Krakow · Kraków, Poland

Static Astro site. Case studies and articles live in `src/content/`. The profile links live in `src/identity.ts`. Preserve existing slugs and the person identifier when updating the site.

## Local checks and releases

Use the Node version in .nvmrc. Run `npm ci`, `npm run dev` for editing, then `npm run check`, `npm run build`, `npx playwright install chromium --only-shell` and `npm test`. Browser tests use Python 3 to serve dist on loopback. The build verifies local links, the sitemap, canonical URLs and identity markup. The CSS parser override pins the patched release until transitive dependencies catch up.

GitHub Actions tests pull requests and site branches and uploads a seven-day preview with screenshots. To review, download and extract it, then run `python3 -m http.server --directory dist --bind 127.0.0.1`. Only main deploys to Pages. Revert a bad change on main and let the checks redeploy. For the pre-Astro site, restore revision 61d221b on a recovery branch and select its root in Pages settings. Run `python3 scripts/live.py` after deployment. GitHub Pages controls HTTP response headers and cache lifetimes. The _headers file is for a compatible static host.

## Reporting examples

The earlier reporting portfolio remains at [/services.html](https://ivanshevchuk0.github.io/services.html) with the original [interactive example](https://ivanshevchuk0.github.io/work/). The contact form prepares a local mail draft.

## Personal reporting automation

[Runnable Python source](examples/reporting/) uses fictional JSON records to generate Excel reports, preserve manual fields by stable record ID and reject invalid refreshes. The repository includes regression tests and sanitized demonstration data. This is a personal internal project, not a paid client case.

Owner-identifying business concepts, screenshots, third-party project names and external project links are excluded pending showcase permission. No third-party source is redistributed here.

## Work enquiries

Start with an expected result and a public URL or redacted failing example. Please omit credentials and private customer data. Communication is asynchronous and in written English; scope, price and timing require confirmation before starting. AI-assisted development is used with verification.

## Export reconciliation preflight

[Runnable personal demonstration](examples/reconciliation/) checks unique-key overlap across two fictional CSV exports, rejects ambiguous joins and has 10 passing tests. It does not connect to private systems or claim financial attribution.
