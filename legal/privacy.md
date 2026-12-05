# Privacy policy

Last updated: 5 December 2026

This policy explains what personal data this website (demo.yehudab.com) collects, why, how long we keep it and what rights you have. It is written for visitors in the European Union and the European Economic Area (GDPR) and in Israel (the Protection of Privacy Law, 5741-1981, as amended, including Amendment 13).

## Who we are {#controller}

The controller of your personal data is **Forgeline Software Ltd.**, Tel Aviv, Israel.

For anything about privacy, including the requests described below, email [privacy@example.com](mailto:privacy@example.com).

## What we collect and why {#what}

### When you book a demo call

The booking form asks for:

- your name and email address (required);
- your company and a note (optional);
- the date and time you pick.

We also record when the booking was made.

- **Purpose:** to arrange and hold the call you asked for, and to contact you about it.
- **Legal basis (GDPR):** taking steps at your request before entering into a contract (Article 6(1)(b)).
- **Do you have to give it?** No law requires you to. Without a name and email address, we can't book the call.
- **Retention:** 90 days after the meeting time. An automated job runs every day and deletes older bookings. See [How long we keep data](#retention).

### Abuse protection for the booking form

To stop one visitor from flooding the form or booking every free slot, each booking attempt is recorded with a one-way hash (SHA-256) of your IP address. We store the hash, not the IP address itself.

- **Legal basis (GDPR):** our legitimate interest in keeping the service available and secure (Article 6(1)(f)).
- **Retention:** 1 day.

### Analytics, only with your consent

If you choose "Accept all", or turn on Analytics under "Customize", we use **Google Analytics 4**, loaded through Google Tag Manager. It counts visits and shows which pages are used. To do this it sets cookies that identify your browser with a random ID. It also collects:

- the pages you view and the referring page;
- your device and browser type;
- your approximate location, derived from your IP address.

Google states that Google Analytics 4 does not log or store IP addresses.

- **Before you choose, and if you reject analytics:** the Google tag is not loaded. No data is sent to Google, and no analytics cookies are set.
- **Ad features:** we don't use Google signals, advertising features or user-provided data collection.
- **Legal basis:** your consent (GDPR Article 6(1)(a); under Israeli law, consent). You can withdraw it at any time under **Cookie settings** at the bottom of every page. We then stop analytics and delete the analytics cookies.
- **Retention:** event-level data is kept in Google Analytics for 2 months, and user-level data for 14 months. Aggregated reports contain no personal data.

### Server logs

Our hosting provider, Vercel, processes technical data for every request to deliver the site and keep it secure: IP address, browser user agent, requested URL, time and response status. Our booking functions log errors without the content of your booking.

- **Legal basis (GDPR):** legitimate interests in running and securing the site (Article 6(1)(f)).
- **Retention:** these logs are kept only for the limited period that Vercel retains logs for our plan.

### What we don't collect

- **The contact form:** on this demo site it doesn't send or store anything you type. Nothing leaves your browser.
- **Fonts:** fonts are served from our own domain, so loading a page doesn't contact Google Fonts.
- **Selling and ads:** we don't sell personal data, show ads or make automated decisions about you.

## Cookies {#cookies}

This section lists every cookie and browser storage key this website sets, who sets it and why. We checked the list in a real browser session after choosing "Accept all" on 5 December 2026. How Google uses data from sites that use its services: https://policies.google.com/technologies/partner-sites

### Your choice {#cookie-choice}

When you first visit, a banner asks whether you accept analytics cookies. "Accept all" and "Reject all" are equally available, and "Customize" lets you choose by category:

- **Necessary**, always on: storage the site needs to work. Today that is only your cookie choice itself.
- **Analytics**, off unless you turn it on: Google Analytics 4. Until you accept, the Google tag isn't loaded at all, no request goes to Google and no analytics cookies are set.

You can change or withdraw your choice at any time with **Cookie settings** at the bottom of every page. If you withdraw consent, we tell Google's tag that analytics storage is denied, stop analytics on the page and delete the `_ga` cookies. Your choice is kept for 6 months, then we ask again.

We use Google Consent Mode v2: every consent type (analytics, ads, ad user data, ad personalization and others) is set to "denied" before anything from Google loads. Only analytics can be granted on this site. Ad storage, ad user data and ad personalization always stay denied.

### Cookies and storage we use {#cookie-list}

| Name | Provider | Purpose | Duration | Category |
|---|---|---|---|---|
| `forgeline-consent` (local storage) | This site | Remembers whether you accepted or rejected analytics, and when. | 6 months, then we ask again | Necessary |
| `_ga` | Google Analytics (set on this site's domain) | Distinguishes visitors with a random ID, so visits can be counted. | Up to 400 days, the longest a cookie can last in current browsers. Google requests 2 years. | Analytics |
| `_ga_ZVKXDCW6DJ` | Google Analytics (set on this site's domain) | Keeps the session state for this site's Google Analytics 4 property. | Up to 400 days, the longest a cookie can last in current browsers. Google requests 2 years. | Analytics |

#### What's not on the list

- **No other cookies:** the site sets no other cookies, and no other local or session storage keys.
- **Fonts:** they are served from our own domain, so Google Fonts sets nothing.
- **Booking form:** it uses no cookies.

Google Analytics may change the cookies it uses. If it does, we'll update this page.

### Managing cookies in your browser {#cookie-browser}

You can also delete cookies, or block them, in your browser settings. If you block local storage, the site can't remember your choice and will ask again on each visit. Blocking Google Analytics cookies doesn't affect how the site works.

## Who processes your data {#processors}

We use these service providers (processors) under data processing terms:

| Provider | What it does | Where the data is |
|---|---|---|
| Vercel Inc. | Hosting, content delivery network, server functions, request logs | Server functions run in Frankfurt, Germany. Pages are delivered from Vercel's global network. Vercel is a US company. |
| Neon (Postgres database) | Stores bookings and the hashed rate-limit records | AWS Europe (Frankfurt), Germany |
| Google (Google Ireland Limited / Google LLC) | Google Analytics 4 and Google Tag Manager, only with your consent | Google's data centers, including in the United States |

### International transfers

Some providers are based in, or may access data from, the United States. These transfers rely on the safeguards the providers offer: the EU–US Data Privacy Framework where the provider is certified, and the European Commission's Standard Contractual Clauses.

For data transferred from Israel, we rely on the Privacy Protection (Transfer of Data to Databases Abroad) Regulations, 5761-2001. The European Commission recognizes Israel as providing an adequate level of protection.

## How long we keep data {#retention}

| Data | Retention |
|---|---|
| Bookings (name, email, company, note, slot time) | 90 days after the meeting time, then deleted by a daily automated job. The database's point-in-time restore history keeps changes for 6 hours, so deleted data is gone from it within 6 hours. |
| Hashed IP addresses for rate limiting | 1 day |
| Google Analytics event data | 2 months (user-level data: 14 months) |
| Your cookie choice (stored in your browser) | 6 months, then we ask again |
| Server logs at Vercel | The limited log retention of Vercel's plan |

## Your rights {#rights}

Depending on where you live, you have the right to:

- **access** the personal data we hold about you and get a copy;
- **correct** data that is wrong or incomplete;
- **delete** your data (for example, cancel a booking and remove your details);
- **object** to processing based on our legitimate interests;
- **restrict** processing, and receive your data in a portable format (GDPR);
- **withdraw consent** for analytics at any time, under **Cookie settings**. Withdrawing doesn't affect processing that happened before.

Under Israeli law you have the right to review the information about you held in a database and to ask for it to be corrected or deleted (sections 13 and 14 of the Protection of Privacy Law).

### Complaints

You can complain to a data protection supervisory authority:

- **In the EU/EEA:** the authority in the country where you live or work, or where you think the problem happened.
- **In Israel:** the **Privacy Protection Authority** at the Ministry of Justice.

We'd appreciate the chance to fix the problem first. Please email us.

## How to make a request {#requests}

Email [privacy@example.com](mailto:privacy@example.com) and say what you'd like us to do.

- **Identity check:** we may ask you to confirm you own the email address used for a booking before we act.
- **Response time:** within 30 days. If a request is complex we may extend this as the law allows, and we'll tell you why.
- **Cost:** requests are free.

## Security {#security}

- **Encryption:** the site is served only over HTTPS.
- **Least privilege:** the booking database is reached through a database user that can only read and add bookings and delete expired ones.
- **Spam and abuse:** the booking form is protected against spam and abuse.
- **Secrets:** access keys are kept out of our code.

No system is perfectly secure. If you find a vulnerability, please tell us at the address above.

## Children {#children}

This site is for businesses and isn't directed at children under 16. We don't knowingly collect their data.

## Changes to this policy {#changes}

If we change this policy, we'll update this page and the "Last updated" date at the top. If a change affects how we use data you have already given us, we'll ask for your consent again where the law requires it.
