# Vilarci Dev website

The website at **https://dev.vilarci.in**: Vilarci's development team takes orders for
apps, websites, presentations and Excel / Google Sheets. Plain static files on Cloudflare
Pages, no build step.

| File | What it is |
|---|---|
| `index.html` | Home: services, track record, process, about, the order form (`js/app.js`, `js/orders.js`), FAQ |
| `app-development.html`, `website-development.html`, `presentation-design.html`, `excel-automation.html` | One page per service (`/app-development` etc.) |
| `about.html` | `/about`: who we are, founder, where, contact |
| `free-offer.html` | `/free-offer`: the limited-time offer (apps, websites, PPT and Excel built free) |
| `work.html` | `/work`: our work, real projects only, each with its status (live, built, in development) |
| `restaurant-app.html`, `coaching-institute-website.html`, `shop-billing-app.html`, `clinic-website.html`, `delivery-app.html` | "For your business" pages, linked from the home page's `#industries` section and every footer |
| `assets/<project>/` | Original screenshots for `/work`, one folder per project, up to 7 each (`assets/README.md`) |
| `tools/build-work-images.py` | Turns `assets/` into `img/work/` web copies and `img/work/manifest.json` |
| `img/work/` | Built by the script; don't edit by hand |
| `js/work.js` | `/work`: the phone fan / browser frame, swipe and ‹ › for each card |
| `404.html` | Real 404 for unknown addresses, with links to every page |
| `css/styles.css` | All styles. The service / about pages use `.sub-hero`, `.cards-3`, `.card.plain`, `.prose`, `.facts`, `.footer-nav` |
| `js/glyph.js` | The glyph-grid canvases (`<canvas data-scene>`) |
| `js/app.js` | Home only: headline, reveal, the order form. `/?order=app#order` (also `website`, `ppt`, `excel`) ticks that type, then the address becomes `/#order` |
| `js/page.js` | Service and about pages: year, nav, reveal |
| `js/ideas.js` | Home order form: the idea chips under "Describe it" (whole projects first, then features; tap to add a line, tap again to remove; filtered by the ticked types; drifts without stopping, still with Reduce motion). Edit the `IDEAS` list to change them |
| `js/offer.js` | Every page except 404: the offer bar along the bottom (shows after the hero, hides at the offer, order form, closing call and footer; × hides it for the visit) |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Search engines and AI tools. Update `lastmod` when a page changes |
| `_headers` | Cloudflare Pages headers (types, a week's cache for `.jpg`, safety headers) |

## Search (SEO)

- Every page has its own title (about 60 characters), description (about 160), canonical,
  Open Graph / X tags, `<meta name="author" content="Krishnendu Kar">` and
  `<link rel="author" href="https://vilarci.in/about_us">`.
- JSON-LD uses the same `@id`s on every page and on esplit.vilarci.in:
  `https://vilarci.in/#organization` (Vilarci), `https://vilarci.in/about_us#krishnendu-kar`
  (the founder), `https://dev.vilarci.in/#organization` (Vilarci Dev, a ProfessionalService
  whose parent is Vilarci), and `https://dev.vilarci.in/<service>#service` for each service.
  Service pages add WebPage, BreadcrumbList and FAQPage; About adds AboutPage.
- **A FAQ's JSON-LD must say exactly what the visible FAQ on that page says.**
- Only state what's true: no invented clients, reviews, ratings or prices. During the free
  offer, step 2 is "a plan and a timeline" (no price, nothing to quote).
- Separate pages with clear titles, the footer linking all of them, and the sitemap are
  what let Google show sitelinks (the small links under the result). Google decides when
  to show them; they can't be forced.
- New page: copy a service page, change title / description / canonical / og:url / JSON-LD,
  add it to `sitemap.xml`, `llms.txt`, the footers and `404.html`, and give it a `// related`
  block (four links to its closest pages) and a place in other pages' related blocks.
- Every page carries the WebSite node in its JSON-LD, og/twitter image alt text, and a
  `// related` block of internal links just before the closing call.
- Google Search Console: the **Domain** property for `vilarci.in` covers this site. Submit
  `https://dev.vilarci.in/sitemap.xml` there.

## Limited-time offer (free development)

Running since November 2026, no end date. Shown in: the home page hero badge, the band
after the ticker (`#free`), the nav (`Free offer`), the order section, the "How much will it
cost?" FAQ (home and every service page), a pill on each service page, every footer,
`/free-offer`, `llms.txt`, the 404 page and the JSON-LD (`"price": "0"` offers).

- The offer's cost answers ("Is it really free?" on `/free-offer`, "How much does it cost?" everywhere) keep the one line: if a project needs a
  domain, hosting or a store account, the client pays those providers directly; Vilarci
  charges nothing. Without it, "free" is a misleading claim under India's CCPA rules.
- Eligibility and limits are deliberately not mentioned.
- Urgency stays true: "can end without notice", "orders sent while it runs are built free",
  "after it ends, work goes back to being quoted". No countdown timers or "slots left":
  there is no end date or limit, and fake urgency is a banned dark pattern (CCPA, 2023).
- **To end it:** remove the band (with its ticker), the offer bar (`#offer-dock` and
  `js/offer.js`), badge, pill and nav link, put the cost FAQ back to a
  quote, set the offers' price back (drop `"price": "0"`), and turn `/free-offer` into a
  short "this offer has ended" page (keep the URL, so links and search results still land
  somewhere) or redirect it to `/` in `_redirects`.

## Our work: screenshots

Each project card on `/work` reads its screenshots from its own folder in `assets/`
(`assets/vilarci-buyer/`, `assets/vilarci-e-split/`, … ; the full list is in
`assets/README.md`). Up to 7 per folder.

1. Put the screenshots in the project's folder.
2. Run `python tools/build-work-images.py` (needs Pillow). It writes web copies to
   `img/work/<folder>/NN.jpg`, plus `img/work/manifest.json`.
3. `js/work.js` reads the manifest: phone screenshots become a fan of phones (the current one
   in front), website screenshots a browser frame. Swipe left / right or use ‹ › to step
   through them; the phones slide like a carousel. Cards whose folder is empty keep their
   glyph art.

Order and choice: file-name order, or `_order.txt` in the folder (only the listed files, in
that order; `file | Caption`). Check every screenshot for personal details first: it's a
public page (see `assets/vilarci-buyer/_order.txt` for what was left out and why).

**Client projects:** copy a `work-card` (the `CLIENT PROJECT` comment marks the spot), give it
its own `data-shots="<folder>"` and create `assets/<folder>/`. Only real projects you may show.

## WhatsApp

A round WhatsApp button (`.wa-float`, icon only) sits on the right edge, about 40% down, on
every page. Visitors can drag it anywhere; on release it snaps to the nearest side, and the
spot is remembered across pages (`js/wa.js`, localStorage key `vlr_wa_spot`). It opens `https://wa.me/919332342430` with "Hi Vilarci Dev, I'd like to get an app
or website built." typed in. To change the number, replace `919332342430` in every page
(`grep -l wa.me *.html`).
