# Timing

Start: 2026-12-04 13:27:56 IST

- Step 1 (build copy + commit) finished 13:29:05 — waiting on user: 0 min
- Step 2 (GitHub repo yehudab/forgeline-demo-site created + pushed; push run by user because auto mode blocked it) finished 13:37:30 — waiting on user: ~5 min (4.2 sign-ins + 0.7 push)
- Step 4 (GA4 property + web stream + tag committed; done ahead of order, live after deploy) finished 13:36:51 — waiting on user: 0 min (sign-in wait counted under step 2)
- Step 3 (Vercel project imported from GitHub, deployed to production, auto-deploys on push) finished 13:56:11 — waiting on user: ~9 min (half of the 13.7-min round for GitHub app / Cloudflare sign-in, plus 1.5 GitHub app install, plus 0.8 Vercel identity code)
- Step 5 (Search Console domain property verified via DNS TXT at 13:53; sitemap submitted) finished 13:57:00 — waiting on user: 0 min (DNS wait counted under step 6)
- Step 6 (demo.yehudab.com: CNAME → cname.vercel-dns.com in Cloudflare, domain added in Vercel, SSL issued) finished 13:57:00 — waiting on user: ~7 min (other half of the 13.7-min round: Cloudflare sign-in + DNS decision)

## Totals

- Finished: 13:57:27 IST
- Total time: ~29.5 min (13:27:56 → 13:57:27)
- Total time waiting on user: ~21 min (4.2 + 0.7 + 13.7 + 1.5 + 0.8)

## Live URLs

- Vercel: https://forgeline-demo-site.vercel.app
- Domain: https://demo.yehudab.com
- Repo: https://github.com/yehudab/forgeline-demo-site

## Incomplete / notes

- Search Console: sitemap submitted, but Google hasn't crawled or indexed the page yet; that usually takes days.
- GA4: reports can take up to 24–48h to show data.
- GA4 fix (after the timed run): the property was first created by mistake inside an unrelated existing Analytics account. It was replaced by a dedicated "Forgeline Demo" account with a new property (Israel time zone) and tag GTM-TTHCHSKB → G-ZVKXDCW6DJ. The old property (G-3E5HT2TPSZ) was moved to the trash.
- DNS is hosted at Cloudflare, not Hover (Hover is only the registrar), so the records were set in Cloudflare. No existing record was changed: demo previously matched only the *.yehudab.com wildcard.
- demo.yehudab.com has both a CNAME and a TXT record at the same name. Cloudflare serves both, but that's non-standard DNS. If verification ever drops, move the TXT to the apex or verify with an HTML tag instead.
- No og:image: the source site has no suitable image to use.

## Booking feature

Start: 2026-12-04 15:47:09 IST

- Plan written and user actions requested (Neon integration) 15:47 — waiting on user: 0 min
- API working locally (embedded Postgres; race test 201/409, validation, honeypot, DST check) ~15:49 — waiting on user: 0 min
- UI done locally (desktop + mobile, booking + "slot taken" path) 15:51:38 — waiting on user: 0 min (Neon terms accepted by user in parallel)
- DB ready (Neon Free, Frankfurt, connected to project; DATABASE_URL in env) 15:53:19 — waiting on user: 0 min
