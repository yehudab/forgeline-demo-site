# Accessibility statement

Last updated: 5 December 2026

Forgeline Software Ltd. wants everyone to be able to use this website (demo.yehudab.com), including people who use a keyboard only, a screen reader, magnification or other assistive technology.

## Standard we target {#standard}

We target the **Web Content Accessibility Guidelines (WCAG) 2.2, Level AA**.

This also covers Israel's requirements: the Equal Rights for Persons with Disabilities (Service Accessibility Adjustments) Regulations, 5773-2013, refer to Israeli Standard **IS 5568**. That standard is based on WCAG 2.0 Level AA, and WCAG 2.2 AA includes all of its requirements.

## Conformance status {#status}

**Partially conformant.** In our own audit, described below, every page met WCAG 2.2 AA, including a check with VoiceOver on macOS. We haven't tested with other screen readers, so we don't claim full conformance (see [Known limitations](#limitations)). We have no external certification or third-party audit.

## How we tested {#audit}

We ran our own audit on **5 December 2026** on every page: the home page, the privacy policy (including its cookies section), the terms, this statement and the two pages about this site's migration.

- **Automated:** axe-core 4.14 in Chromium (Playwright), against the WCAG 2.0, 2.1 and 2.2 A and AA rules plus axe best practices. We tested at 1280, 640 and 320 pixels wide. 640 pixels is how a 1280-pixel window behaves at 200% zoom. We also tested these states:
  - the cookie banner open, on its first and second ("Customize") layer;
  - the booking form open with error messages showing.
- **Keyboard only:**
  - **Navigation:** the skip link; the main navigation and the mobile menu, including Escape to close.
  - **Carousel:** the previous, next, pause/play and slide buttons.
  - **Booking:** day and time pickers, form fields and submission.
  - **Cookie banner:** "Accept all", "Reject all", "Customize" and "Cookie settings".
  - **Focus:** that it is always visible and never hidden behind the sticky header, footer or cookie banner.
- **Screen reader:** we checked the site with VoiceOver on macOS. The check found that the code illustration at the top of the home page was skipped. It is now announced as one image with a short description, rather than read line by line.
- **By hand:**
  - color contrast of text and focus indicators;
  - that form labels and error messages are tied to their fields;
  - reflow at 320 pixels with no sideways scrolling;
  - behavior with the "reduce motion" setting on.

### What we fixed

- **Carousel:** the testimonials carousel advanced by itself with no way to stop it. It now has a visible pause/play button. It stops while you hover over it or focus inside it, and it starts paused if your system asks for reduced motion.
- **Skip link:** we added a "Skip to content" link.
- **Contrast:**
  - darkened the orange used for small text and for white-on-orange buttons;
  - darkened the link color on the migration pages;
  - made focus outlines at least 3:1 against every background.
- **Day buttons:** the booking day buttons now have accessible names that start with their visible text. They also act as toggle buttons that report which day is selected.
- **Form errors:** error messages are linked to their fields, and focus moves to the first field with an error.
- **Carousel dots:** they now have a touch target of at least 24 by 24 pixels.
- **Landmarks:** we fixed page landmarks and the names of scrollable tables.
- **Reflow:** removed sideways scrolling at 320 pixels.
- **Code illustration:** the code sample at the top of the home page is announced as one image with a short description.
- **Obscured focus:** focused elements are scrolled clear of the sticky footer and the open cookie banner.

## Known limitations {#limitations}

- **Screen readers:** we checked with VoiceOver on macOS only. We haven't tested with NVDA or JAWS on Windows, or with VoiceOver or TalkBack on mobile phones.
- **Contact form:** on this demo site it doesn't send messages.
- **Time zones:** booking times are shown in the time zone your browser reports. If that is wrong, the times shown will be wrong too.
- **Third-party content:** Google Analytics (only with your consent) adds no visible content. We don't control the accessibility of external sites we link to.

## Feedback and contact {#contact}

If anything on this site is hard to use, or you need information in another format, email us at [privacy@example.com](mailto:privacy@example.com). Please tell us:

- the page;
- what you were trying to do;
- what assistive technology you use, if any.

**We will respond within 5 business days.**

If you're in Israel and aren't satisfied with our response, you can contact the Commission for Equal Rights of Persons with Disabilities at the Ministry of Justice.
