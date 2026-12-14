# Rashed Al-Manari — Medical Portfolio

A single-page portfolio for **Rashed Mohammed Ahmed Mahdi Al-Manari**, 5th-year MBBS student at the Faculty of Medicine, University of Ibb, Yemen.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page structure, metadata, Open Graph / Twitter cards, Person structured data |
| `styles.css` | Design tokens, components, mobile-first responsive layout |
| `script.js` | Mobile drawer, position-based scroll-spy with `aria-current`, learning filters, copy-to-clipboard |
| `portrait.jpg` + `portrait-480/800/1200.jpg` | Responsive portrait set (`srcset` / `sizes`) |
| `og-image.jpg` | 1200 × 630 social preview |
| `robots.txt` | Search-engine crawl rules |

## Run

Open `index.html` directly in a browser, or serve the folder:

```powershell
python -m http.server 8080
# http://localhost:8080
```

## Features

- Editorial 4:5 portrait with a glass credential badge and an illustrative ECG signature
- Short professional hero name, with the full official name in About, metadata and footer
- Seven-hospital clinical training grid · filterable learning events · asymmetric recognition bento
- Verified contact details only: email, phone and WhatsApp. No generic social links.
- Email copy-to-clipboard with a toast, modern Clipboard API plus a legacy fallback
- Accessible navigation: skip link, 44px+ targets, `aria-expanded`, `aria-pressed`, `aria-current`, reduced-motion support
- Content remains visible if JavaScript is unavailable
- Responsive from 320px to 2560px with no horizontal overflow

## Customize

- **Portrait** — replace `portrait.jpg` and regenerate the 480 / 800 / 1200 variants (keep the same file names).
- **Colors / typography** — CSS variables at the top of `styles.css`.
- **Social profiles** — Facebook and Telegram are intentionally omitted until verified profile URLs are supplied. When available, add real links only (never platform homepages).
- **CV** — no genuine CV file exists in the project, so no download button is shown. Add one only when the real PDF is available.
- **Content** — each section is commented in `index.html` (Hero, About, Clinical Training, Learning, Recognition, Contact).

## QA

Development tests, the responsive QA harness (`responsive-qa.js`), the asset-generation script, a file backup and real screenshots live outside the production folder:

`D:\axkar\profail_rashed_qa\`

## Hosting note

The Netlify badge seen on the deployed site is injected by Netlify, not present in this source. Disabling it requires a Netlify account/plan setting; the footer reserves 64px of bottom clearance so it never covers the copyright.
