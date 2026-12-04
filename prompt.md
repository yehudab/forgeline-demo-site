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

## What if I don't have a GitHub, Vercel or GA4 account?

Before step 2, check which of these accounts I already have. If any are missing, tell me in one message which ones to create, in this order, and what to pick on each sign-up page. I'll create them myself (passwords, verification codes and terms are mine to handle), then say "done":

1. **GitHub** (github.com/signup): the free plan is enough. Create it first, because Vercel signs in with it.
2. **Vercel** (vercel.com/signup): choose the free **Hobby** plan and **Continue with GitHub**, so the repo link in step 3 needs no extra setup.
3. **Google account** (accounts.google.com/signup): one account covers both GA4 and Search Console. If I already use Gmail, that account works.
4. **GA4** (analytics.google.com): no separate sign-up. If I have no Analytics account yet, step 4 starts with "Create an account". Name it and let me accept Google's terms, then continue with the property and data stream.

Don't create accounts for me, and don't stop the whole task over a missing account: build and commit the site (step 1) while I'm signing up.
