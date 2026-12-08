# Iyaho Social Services of New Jersey — Website Redesign

A complete, premium redesign of the organisation's website: warm, editorial, accessible and fast.
Built as a fully static site — **HTML5 + CSS3 + vanilla JavaScript ES modules**, no frameworks, no build step.

Design direction: **"Warm Editorial — Human-Centred Digital Experiences"**
Loading animation: **"The Iyaho Growing Circle"**
Tagline: *Creating connections. Supporting brighter futures.*

---

## 1. Overview

| | |
|---|---|
| Organisation | Iyaho Social Services of New Jersey Inc. (not-for-profit, est. 2016) |
| Source of truth | https://iyahonj.org/ (verified content extracted before development) |
| Reference only | https://www.iyaho.org/ (main/New York organisation — **separate organisation**) |
| Target domain for canonicals | `https://iyahonj.org/` |
| Tech | Static HTML/CSS/vanilla JS · Google Fonts (Manrope + Inter) · Formspree-compatible forms |
| Hosting target | Vercel (config included) or any static host (Netlify/Apache configs included) |

### Brand palette

| Colour | Hex | Use |
|---|---|---|
| Forest green | `#183F38` | Primary sections, headings, primary buttons |
| Secondary green | `#477B68` | Links, icons, secondary accents |
| Soft sage | `#DCE9DF` | Tints, cards, calm backgrounds |
| Warm cream | `#F7F6F0` | Page background |
| White | `#FFFFFF` | Surfaces |
| Charcoal | `#26332F` | Body text |

All colours are CSS custom properties in `assets/css/base.css` (`:root`). A thin five-colour brand
stripe (drawn from the original logo's ring-of-figures: purple, red, orange, green, blue) appears at
the very top of every page and under key headings as a discreet brand echo.

### Typography

- **Manrope** — headings (weights 500–800)
- **Inter** — body (weights 400–700)
- Fluid sizes via `clamp()`; `font-display: swap`; loaded from Google Fonts with `preconnect`.

### Logo & assets

- `assets/images/logo-original.png` — the official downloaded logo (used in the header).
- `assets/images/logo-ring.svg` — clean SVG recreation of the emblem (figures holding hands in a
  ring) used for the preloader, footer and favicon; the original PNG is retained as fallback.
- `assets/images/favicon.svg` — simplified four-figure ring mark.
- `assets/images/photos/originals/` — photographs downloaded from the main organisation's site
  (they show the NY organisation's activities). **Do not publish on the NJ site without written
  permission** — see section 6.

---

## 2. Project structure

```
/
├── index.html            Homepage
├── about.html            About Us (history, mission, values, leadership)
├── programs.html         Programs & Services (7 programmes + transportation, eligibility)
├── counties.html         Counties & Areas Served (search + service filter, 11 verified counties)
├── locations.html        Offices, hours, directions, map embed
├── testimonials.html     Genuine testimonial + what-it-says-about-us section
├── contact.html          Contact details + general enquiry form
├── apply.html            Get Started — service enquiry / intake form + process explained
├── careers.html          Careers + general application form with resume upload
├── get-involved.html     Ways to be involved + involvement enquiry form
├── gallery.html          Gallery (illustrative artwork + lightbox) & news
├── privacy.html          Privacy Policy (adapted, pending legal approval)
├── accessibility.html    Accessibility Statement
├── 404.html              Branded error page
├── sitemap.xml · robots.txt · vercel.json · _redirects (Netlify) · .htaccess (Apache)
└── assets/
    ├── css/  base.css · layout.css · components.css · animations.css · pages.css
    ├── js/   config.js · main.js · navigation.js · animations.js · forms.js
    │         counties.js · lightbox.js
    ├── icons/icons.svg   (SVG icon sprite)
    └── images/           (logo, favicon, artwork, photos/originals/)
```

## 3. Running locally

The site is plain static files. Two options:

```bash
# Option A — Python (any folder)
python3 -m http.server 8000

# Option B — Node
npx serve .
```

Open `http://localhost:8000`. (Opening files via `file://` works for pages but ES-module scripts
and the SVG sprite behave best over `http://`.)

## 4. Editing content

- **Text** — edit the HTML directly; every page is self-contained and labelled with section
  comments. Header/footer are duplicated by design (static site) — search & replace across files.
- **Colours/branding** — change the CSS custom properties at the top of `assets/css/base.css`.
- **Images** — replace files in `assets/images/` keeping the same filenames, or update the `src`
  attributes. Always keep meaningful `alt` text and `width`/`height` attributes.
- **New page** — copy an existing page as the starting point so header/footer/meta stay consistent,
  then add it to `sitemap.xml` and the footer link lists.

## 5. Form configuration (IMPORTANT — required before launch)

All four forms are wired to a real submission provider through **one file**: `assets/js/config.js`.
The default provider is **FormSpree** (formspree.io) because it accepts plain `FormData` posts from
static sites, includes spam filtering, and needs no backend.

**Until endpoints are configured, the forms show an honest "not yet connected" message — they never
fake success.**

### Setup walkthrough

1. Create a FormSpree account (or an equivalent provider) and create **four forms**:
   contact, intake, careers, involvement.
2. Copy each endpoint (`https://formspree.io/f/XXXXXXXX`) into `assets/js/config.js` →
   `FORM_CONFIG.endpoints` (replace the `YOUR_*_FORM_ID` placeholders).
3. In the provider dashboard, set the notification email to the authorised Iyaho mailbox.
   `[CONFIRM: authorised destination email]`
4. Deploy and submit one test entry per form; confirm the email arrives, then delete the tests.

### Testing checklist (per form)

1. Empty required fields are rejected with visible, specific messages.
2. Invalid email/phone/URL formats are rejected.
3. A valid submission returns a success state **only after** the provider responds OK.
4. A failed submission (offline / bad endpoint) shows an error and **keeps the entered data**.
5. Double-clicking submit is prevented (loading state disables the button).
6. The honeypot field and the 3-second minimum-time protection are in place (in code, always on).
7. Status messages are announced via `aria-live`.

### Careers resume uploads

`assets/js/config.js` → `FORM_CONFIG.uploads.mode` supports three modes:

| Mode | Behaviour | Notes |
|---|---|---|
| `"attachment"` (default) | File (PDF/DOC/DOCX, ≤5 MB) is validated client-side (extension + MIME + size) and attached to the provider submission | FormSpree file uploads require a **paid plan** — verify current limits before launch, and increase `maxSizeMb` only within the plan limit |
| `"link"` | Upload box is replaced by a "link to your resume" URL field | Works on free plans |
| `"email"` | Upload is disabled; the form tells the applicant how to send the resume by email | Set `uploads.careersEmail` in config.js (currently a `[CONFIRM]` placeholder) |

If a provider does not support attachments reliably, simply switch the mode — no rebuild needed.
The site never claims a resume was delivered unless the provider confirms the submission.

### Spam protection

- Honeypot field (`_gotcha`) — always on.
- Minimum 3 seconds between opening and submitting.
- Optional CAPTCHA hooks are stubbed in `config.js` (`captcha.enabled`) for later activation.

## 6. Information requiring confirmation before launch

Every placeholder in the project is marked `[CONFIRM]` in the visible text or in comments.

| # | Item | Where |
|---|---|---|
| 1 | Form provider endpoints (×4) + authorised destination email | `assets/js/config.js` |
| 2 | Resume upload mode + careers email (if `mode = "email"`) | `assets/js/config.js` |
| 3 | Official enquiry email address for the NJ organisation (not published anywhere on the live site — none was found, so none was invented) | `contact.html`, `privacy.html` |
| 4 | Privacy policy legal review + name of form provider | `privacy.html` |
| 5 | Formal accessibility audit, if desired | `accessibility.html` |
| 6 | Approved testimonials beyond the one published (Shay W.) | `testimonials.html` |
| 7 | Approved photographs of programmes/participants (with written permission) to replace the illustrative artwork | `gallery.html`, hero images |
| 8 | Donation arrangements for the NJ organisation (not confirmed — the donate pathway intentionally points to office contact) | `get-involved.html` |
| 9 | Confirmed NJ vacancies + careers application destination | `careers.html`, `config.js` |
| 10 | Volunteer programme confirmation (NY org accepts volunteers; NJ arrangements unconfirmed) | `get-involved.html` |
| 11 | Social media accounts — none were found on the NJ site, so none are linked | footer |
| 12 | "Weekend recreation" hours: the source site printed both `9pm-3pm` and Saturday `9am-3pm`; the redesign uses **Sat 9am–3pm** as the evident intent | `locations.html`, `programs.html` |

## 7. Photography & imagery policy

- The original logo and its SVG recreation are used as approved brand assets.
- **No stock or AI-generated imagery is presented as real Iyaho participants.** All decorative
  imagery is abstract botanical artwork in the brand palette.
- `assets/images/photos/originals/` holds real photographs downloaded from the main organisation's
  website (NY activities). They are stored for convenience only and must not be published on the
  NJ site without confirmation, per the redesign brief.
- To publish real programme photos: obtain permissions, drop the files into `assets/images/`, and
  update `gallery.html` (each `<button class="gallery-item">` has a caption and alt text slot).

## 8. Deployment

### Vercel (recommended — `vercel.json` included)

```bash
# from this folder
npx vercel            # preview
npx vercel --prod     # production
```

`vercel.json` already redirects the legacy URLs:
`/about-us.html → /about.html`, `/our-services.html → /programs.html`,
`/contact-us.html → /contact.html`, `/2.php → /apply.html` (+ friendly path aliases).

### Netlify / Cloudflare Pages

Deploy the folder as-is; `_redirects` (Netlify) contains the same legacy redirects. For
Cloudflare Pages, add the equivalent rules in *Redirects* (dashboard) or a `_headers` file.

### Apache

Upload the files to `public_html` and keep `.htaccess` from this project.

> **Do not point the live iyahonj.org domain at this build until the organisation approves the
> content, configures the form endpoints and completes the confirmations in section 6.**

## 9. Launch checklist

- [ ] Create FormSpree (or chosen provider) account; configure 4 endpoints + destination email
- [ ] Test all four forms end-to-end (success, failure, validation, duplicate-submit)
- [ ] Decide resume upload mode; if `"attachment"`, verify provider plan supports file uploads
- [ ] Complete the 12 `[CONFIRM]` items in section 6
- [ ] Legal review of `privacy.html`; confirm weekend recreation hours wording
- [ ] Replace illustrative artwork with approved photography (optional but recommended)
- [ ] Commission/verify an accessibility audit if certification is desired
- [ ] Deploy to staging first; check mobile (360/390px), tablet and desktop
- [ ] Set `iyahonj.org` DNS to the new host; keep legacy redirects active
- [ ] Submit `sitemap.xml` to Google Search Console; verify canonicals resolve to the NJ domain

## 10. Known limitations

- Forms are fully built but cannot complete submissions until endpoints/credentials are entered —
  by design, nothing is simulated.
- The map on `locations.html` uses Google's keyless embed; if it is ever unavailable, text
  directions links and addresses are provided as fallback.
- Statistics shown (14 staff, 5 vehicles, individuals served, 11 counties) come verbatim from the
  current NJ website; update them when the organisation provides fresher numbers.
- The gallery currently shows brand artwork rather than participant photographs, pending
  permissions.
