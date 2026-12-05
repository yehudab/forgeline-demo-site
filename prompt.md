# Prompt

Migrate a live marketing site to a site I fully own.

**Source site (the only input you may use):** `<SOURCE_SITE_URL>`

Rules:

- Rebuild the site only from what the live URL serves: its rendered pages and the HTML, CSS, JS and images it loads. Do NOT clone, fork or read the GitHub repo behind it (`<SOURCE_REPO>`) or any other copy of its source.
- Make a pixel-faithful copy of the design and behavior: layout, fonts, colors, spacing, all text, images, header anchor links, interactive components (e.g. carousels, forms, sticky footers), copyright line. Check it in a browser at desktop and mobile widths against the original and fix differences.
- Make it Google-indexable: a proper `<title>` and meta description, Open Graph tags, a canonical URL, `robots.txt` and `sitemap.xml`.
- Serve only what visitors need. Build the site into an output folder from an explicit list of public files, and deploy that folder, never the repo root. Migrations, scripts, config and source files must not be reachable by URL.
- Keep every third-party integration working on the new site (e.g. Wix Bookings, forms, chat, newsletter sign-up, payments, embedded maps or video). See "Third-party integrations" below.

Steps:

0. Inspect the source site first: its pages, forms, scripts, integrations and any backend it talks to. Then ask me whether the new GitHub repo should be public or private, with your recommendation based on what you found (see "Public or private repo?" below). Start step 1 while I decide, but don't create the repo before I answer.
1. Build the copy in this folder and commit it to git.
2. Create a new GitHub repo for it in my account, public or private as I chose in step 0, and push.
3. Deploy it to Vercel, connected to that GitHub repo so every push redeploys.
4. Add Google Analytics (GA4): create a property and data stream for the new site and install the tag.
5. Add the site to Google Search Console, verify ownership, and submit the sitemap.
6. Connect my domain `<DOMAIN>` (registrar: `<REGISTRAR>`): add it in Vercel and set the DNS records at the registrar.
7. Run the security check below against the live site, fix what it finds, and set up the update monitoring in "Keeping it secure after launch". Don't call the migration done before this step passes.
8. Add the legal and compliance layer in "Legal & compliance" below, then re-run the checks from the earlier steps on the live site.

Whenever a step needs me to sign in, approve access or click something in a dashboard, stop and tell me exactly what to do, then continue when I say "done". Don't wait on anything you can do yourself.

## Public or private repo?

Decide before the first push. Making a repo private later doesn't take back what was public: anyone could already have cloned or forked it, and secret scrapers read new public commits within minutes. Making a private repo public later publishes its whole history.

Present both options with what you found on the source site, and say which one you recommend and why.

**Public** fits a brochure site: static pages, a contact form that goes to a third-party service, no backend code of its own. Everything in the repo is already visible to any visitor through "view source".

- GitHub's security features are free on public repos: Secret Protection, push protection, CodeQL, private vulnerability reporting. GitHub Actions minutes are unlimited.
- Everything committed is public forever, history included. A secret committed by mistake must be rotated at once, not just deleted.
- Commit author names and emails are public. Use a GitHub `noreply` address if I don't want mine shown.
- Check that the images, fonts and copy may be republished as source. Some licenses allow use on a website but not redistribution.

**Private** fits when the repo holds more than what visitors already see:

- Backend code with business logic: pricing, eligibility, quotes, anything a competitor could copy or a visitor could game.
- Integrations with proprietary or internal backends (CRM, ERP, booking or payment systems, internal APIs). The code reveals their endpoints, data shapes and how the site authenticates to them.
- Personal or customer data handling: database schemas, validation and rate-limit rules, admin tools. Showing these makes abuse easier to plan.
- Client work under an NDA, unreleased content, or assets licensed only for use on the site.

Costs of private, which you should spell out for my account:

- On a free GitHub plan, Secret Protection and CodeQL aren't available for private repos. Dependabot alerts and security updates still are. Make up for it in the CI check: run a secret scanner over the history and `npm audit` on every pull request.
- GitHub Actions minutes are limited on the free plan (2,000 a month for private repos), which is plenty for a small site.
- Vercel's free Hobby plan deploys from a private repo in my personal account, but not from a private repo owned by a GitHub organization. That needs Vercel Pro.

Either way, secrets go in Vercel env vars only, and the deployed site serves only the build folder. A private repo hides the code, not a mistake in what the site serves.

## Third-party integrations

Many features of the source site are run by another service, not by the page itself. Examples: Wix Bookings or Calendly for appointments, Wix Forms, HubSpot or Typeform for forms, Mailchimp for a newsletter, Intercom or Tidio for chat, Stripe or Wix Stores for payments. Copying the HTML doesn't move these. A Wix app only works on a Wix site, and an embed may be tied to the source site's account or domain.

1. **Inventory first.** While building, list every integration you find in the live pages: script and iframe sources, form actions, widget markup and network requests. For each one, give the service, what it does on the page, and whether it is platform-locked (like Wix Bookings) or an embed that can move (like a Calendly or YouTube embed).
2. **Show me the list and a plan before building any of them.** For each integration, propose one of:
   - **Re-embed** the same service on the new site, using my account (I'll give you the embed code or account access). Pick this when the service can run outside the source platform.
   - **Replace** it with a service that can, e.g. Wix Bookings → Calendly or Cal.com, Wix Forms → Formspree or a Vercel function that emails me.
   - **Rebuild** it as part of the new site, e.g. a booking section with a database and API routes on Vercel. Say what it needs (a database, email sending, env vars) and what it costs.
3. **Data stays with me.** Existing bookings, services and opening hours, form entries, subscribers and products live in the source service, not in the live pages. Tell me exactly where to export them in that service's dashboard. Import them only after I hand you the export.
4. Keep the rebuilt or re-embedded parts pixel-faithful too, as far as the service allows. Test each one end-to-end on the deployed site (submit a test booking or form), then delete the test data.
5. Keep secrets (API keys, database URLs) in Vercel env vars only, never in the repo.
6. Don't turn off anything on the source site. I'll switch the old integrations off myself once the new site is live.

## Security check (step 7)

Check the deployed site, not just the code, and give me a short report: each item passed, fixed, or accepted by me with a reason.

1. **Public files.** Request the paths that must not be served and expect 404: `/.git/config`, `/.env`, `/package.json`, `/vercel.json`, every migration, script and source file in the repo, and any page template. Then list what the output folder contains and confirm each file is meant to be public.
2. **Secrets.** Scan the whole git history, not only the latest commit, for keys, tokens, passwords and connection strings. Secrets live only in Vercel env vars. If one ever reached a commit, tell me, and I'll rotate it: removing it from history isn't enough.
3. **Dependencies.** `npm audit --omit=dev` reports no high or critical issues. Keep dependencies to what the site needs.
4. **Security headers** on every page: a Content-Security-Policy that allows only the scripts, styles, fonts, images and connections the site uses (including GA4 and any integrations), plus `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, frame protection (`frame-ancestors`) and HSTS. Confirm in a browser that nothing on the site breaks and the console shows no CSP errors.
5. **APIs and forms** (if the site has any): server-side validation of every field, a spam trap, rate limiting so one visitor can't flood the form or book every slot, error responses that don't reveal internals, and a database user that can do only what the app needs (e.g. read and add bookings, not drop tables or create users). Create that user's password in a way I control, and keep the full-access database user for migrations only.
6. **Third-party scripts.** List every outside domain the pages load code from, and keep it to what the integrations need.

## Keeping it secure after launch

Security fixes keep coming after launch, so set up who watches for them and who ships them:

- **Platform (Vercel's servers and Node.js runtime, the managed database):** patched by the providers. Nothing to set up, but use a Node.js version that is still supported, and tell me when Vercel announces the end of support for it.
- **The site's own dependencies:** add a Dependabot config to the repo (weekly version updates, security updates as soon as they're published) and a GitHub Actions check that runs the build and `npm audit` on every pull request. Then tell me which repo settings to turn on, under Settings → Advanced Security. Those are my clicks. Most are free only for public repos: for a private repo, tell me which ones need a paid plan, and don't make the repo public to get them.
  - **Dependabot alerts** and **Dependabot security updates**.
  - **Secret Protection** (GitHub's secret scanning) and its **Push protection**.
  - **CodeQL analysis → Set up → Default**: scans the site's own code on every push and pull request.
  - **Private vulnerability reporting**: lets people report a security hole to me privately.
  - **Malware alerts**: warns if a dependency turns out to be malicious.
- **Protect the main branch** once the site is live: Settings → Rules → Rulesets → New branch ruleset, target the default branch, Active, no bypass list. Turn on Restrict deletions, Block force pushes, Require a pull request before merging (0 approvals if I work alone, since GitHub doesn't let me approve my own pull requests) and Require status checks to pass (the CI check). From then on every change, yours, mine and Dependabot's, reaches production through a pull request that passed the check, and a leaked token or a mistaken command can't rewrite or delete `main`. Commit your changes to a branch and tell me to push it and merge the pull request. Rulesets are free on public repos; on a private repo they need a paid GitHub plan, so tell me if mine doesn't have one.
- **Who deploys:** Dependabot opens a pull request; the check runs and Vercel posts a preview link; I review and merge, and Vercel deploys. Don't turn on automatic merging unless I ask.
- **Zero-days:** a hole with no fix yet can't be patched by anyone. What limits the damage is a small attack surface: few dependencies, a static build, a limited database user and rate limits. When a fix ships, Dependabot opens the pull request.

## Legal & compliance

The new site needs the same legal documents and notices as the source site, written to match what the new site really does.

**Start from the source site.** Look for a privacy policy, cookie policy or banner, terms of use, accessibility statement and any notices on its forms.

- **If the source site has any of these:** migrate them as they are, word for word, and give them the same URLs where possible. Then list for me every statement that no longer matches the new site, for example a different host, analytics tool, form service or retention period. Don't rewrite legal text yourself.
- **If it has none:** write templates from the list below, and open every page with a visible notice that they are templates and not legal advice. Tell me clearly that a lawyer has to review them before the site goes live.

Ask me at the start for:

- the legal identity (company name, city and country, and a contact email for privacy and accessibility requests);
- the countries the visitors come from, so you know which laws apply (for example GDPR in the EU, or local privacy and accessibility laws).

Don't invent registration numbers, addresses or named people.

Write from the code, not from assumptions: list every service the site uses (hosting and its logs, database, analytics, fonts, embeds, forms, email) and every piece of personal data it collects. Don't claim anything the site doesn't do, or any certification or audit beyond the one you run.

1. **Cookie consent first** (if the site uses any cookies or trackers that aren't strictly necessary):
   - Nothing non-essential loads before the visitor chooses. For Google tags, use Consent Mode v2 with every type denied by default, and load the tag only after consent.
   - "Accept all" and "Reject all" are equally prominent. "Customize" offers per-category toggles with nothing pre-ticked. No cookie wall.
   - Store the choice for a limited time (for example 6 months). A "Cookie settings" link in the footer reopens the banner. Withdrawing consent deletes the cookies that were set.
   - Self-host third-party fonts so that a page view doesn't send visitor IPs elsewhere.
   - Verify in a real browser that no tracking request and no tracking cookie appears before consent or after "Reject all", and that tracking works after "Accept all".
2. **Privacy policy:**
   - who the controller is and how to contact them;
   - what is collected, why, and the legal basis for each purpose;
   - processors and where data is stored, and international transfers;
   - retention periods;
   - visitors' rights, including how to complain to the relevant authority;
   - how to make a request.
   Include a cookies section listing every cookie and storage key: name, provider, purpose, duration and category. Build that list from a real browser session after "Accept all", not from memory.
3. **Make retention true:** for each kind of stored data, pick a retention period and enforce it with a scheduled job, protected by a secret kept in an environment variable. Give the job the least database privilege it needs.
4. **Form notices:** under each form that collects personal data, add a short note on what the data is used for, with a link to the privacy policy. Add a consent checkbox only where the legal basis is consent.
5. **Terms of use:**
   - acceptable use and intellectual property;
   - terms for anything visitors can book or buy;
   - disclaimers and limitation of liability;
   - governing law and courts;
   - how changes are announced.
6. **Accessibility: fix first, then write the statement.** Target WCAG 2.2 AA unless local law names a different standard.
   - **Automated:** audit every page with axe-core at desktop and 320 px widths, and with dialogs and error states open.
   - **Keyboard and focus:** test keyboard-only use of every menu, control and form; focus must always be visible and never hidden behind sticky bars or banners.
   - **By hand:** color contrast, labels and error messages tied to their fields, 200% zoom, and `prefers-reduced-motion`.
   - **Screen reader:** ask me to test the live site with a screen reader: NVDA, JAWS or VoiceOver on a desktop, or VoiceOver or TalkBack on a mobile phone. Tell me what to try: the menu, every interactive component, each form with its error messages, and the cookie banner. Fix what I report, and name the screen readers tested in the statement.
   - **Decorative content drawn with text or HTML** (a code sample, an ASCII diagram, a mock screen): ask me whether screen readers should skip it or announce it as one image with a short description. Don't decide this yourself.
   - **Moving content:** anything on screen that moves, scrolls or changes by itself for more than 5 seconds (carousels, tickers, animations) needs a visible pause control.
   - **Skip link:** add a "Skip to content" link.
   - **Statement:** fix what you find, then publish one with the standard, conformance status, the date and method of the audit, known limitations, and a contact with a response commitment.

Every legal page uses the site's own header and footers, has its own title, meta description and canonical URL, and is in the sitemap. Link the pages, and "Cookie settings", in the footer. Nothing else on the site may change: re-run the earlier checks (design, forms, SEO files, security headers) on the live site afterwards.

## What if I don't have a GitHub, Vercel or GA4 account?

Before step 2, check which of these accounts I already have. If any are missing, tell me in one message which ones to create, in this order, and what to pick on each sign-up page. I'll create them myself (passwords, verification codes and terms are mine to handle), then say "done":

1. **GitHub** (github.com/signup): the free plan is enough. Create it first, because Vercel signs in with it.
2. **Vercel** (vercel.com/signup): choose the free **Hobby** plan and **Continue with GitHub**, so the repo link in step 3 needs no extra setup.
3. **Google account** (accounts.google.com/signup): one account covers both GA4 and Search Console. If I already use Gmail, that account works.
4. **GA4** (analytics.google.com): no separate sign-up. If I have no Analytics account yet, step 4 starts with "Create an account". Name it and let me accept Google's terms, then continue with the property and data stream.

Don't create accounts for me, and don't stop the whole task over a missing account: build and commit the site (step 1) while I'm signing up.
