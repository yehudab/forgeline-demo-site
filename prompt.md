# Prompt

Migrate a live marketing site to a site I fully own.

**Source site (the only input you may use):** `<SOURCE_SITE_URL>`

Rules:

- Rebuild the site only from what the live URL serves: its rendered pages and the HTML, CSS, JS and images it loads. Do NOT clone, fork or read the GitHub repo behind it (`<SOURCE_REPO>`) or any other copy of its source.
- Make a pixel-faithful copy of the design and behavior: layout, fonts, colors, spacing, all text, images, header anchor links, interactive components (e.g. carousels, forms, sticky footers), copyright line. Check it in a browser at desktop and mobile widths against the original and fix differences.
- Make it Google-indexable: a proper `<title>` and meta description, Open Graph tags, a canonical URL, `robots.txt` and `sitemap.xml`.

Steps:

1. Build the copy in this folder and commit it to git.
2. Create a new GitHub repo for it in my account and push.
3. Deploy it to Vercel, connected to that GitHub repo so every push redeploys.
4. Add Google Analytics (GA4): create a property and data stream for the new site and install the tag.
5. Add the site to Google Search Console, verify ownership, and submit the sitemap.
6. Connect my domain `<DOMAIN>` (registrar: `<REGISTRAR>`): add it in Vercel and set the DNS records at the registrar.

Whenever a step needs me to sign in, approve access or click something in a dashboard, stop and tell me exactly what to do, then continue when I say "done". Don't wait on anything you can do yourself.
