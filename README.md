# Black Friday Deal Finder 2026

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/adhiejoey/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/adhiejoey/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A deal finder that tells the truth. **37 real Black Friday & Cyber Monday deals**, each checked by the agent on Black Friday itself (27 November 2026) — sale price, usual price, store link, check time, source, and an honest verdict on whether it is really a deal.

## What makes it different

Most deal lists just reprint the sale badge. This one grades every deal:

- **REAL DEAL** — a genuine low: 40%+ off, or a verified all-time low (23 of 37 deals).
- **SOLID DEAL** — a real saving (about 20–39% off) on something that rarely drops.
- **WEAK — CHECK IT** — a small cut, a "comparable value" instead of a real was-price, or a price that bounces up and down all season. Weak deals are labelled weak, not hidden.

Every discount is computed from the two prices shown, so the maths always adds up. Every price was read on 27 November 2026 from a deal roundup or retailer announcement naming the store — the source is printed on each card.

## The deals

37 deals across 9 categories (Audio, Laptops, TVs, Gaming, Home & Vacuums, Smart Home, Kitchen, Toys, Wearables) and 7 stores (Amazon, Best Buy, Walmart, Target, Costco, GameStop, PlayStation Direct). Highlights:

- Apple AirPods Pro 3 — **$149** (was $249, all-time low) at Amazon
- Blink Outdoor 2K+ 5-camera system — **$119.99** (was $349.99, 66% off) at Amazon
- HP OmniBook 5 14" OLED laptop — **$449.99** (was $799.99) at Best Buy
- TCL 65" 4K Fire TV — **$229.99** (was $469.99) at Best Buy
- Nintendo Switch 2 + Mario Kart World — **$499** (was $549.99), the only console discount of Black Friday 2026

A "Top 5 picks" strip ranks the biggest verified savings, and a cross-store comparison notes where the same product is cheaper elsewhere (AirPods Pro 3: $149 at Amazon vs $149.99 at Target).

## Features

- Search across product, store and category
- Filters by category, store and discount band (50%+, 40–49%, 25–39%, under 25%)
- Sort by biggest discount, biggest saving ($), lowest or highest price
- Per-deal cards with product, store, sale price, usual price, discount, saving, verdict + reason, source, check time and a link to the product at the store
- Mobile-responsive layout (single-column cards, full-width controls under 640px)
- Fully static: no network requests at runtime, no external fonts or images — the deals are baked into `app/deals.js`

## Run it

```sh
node main.ts            # writes the site + dossier.json to /output (or $MAKEFUN_OUTPUT_DIR)
```

Or serve `app/` directly with any static server and open `index.html`.

## Structure

- `main.ts` — entry program: copies `app/` + `screenshots/` to the output dir and writes `dossier.json`
- `app/index.html` — page shell: hero, top picks, finder controls, verdict key
- `app/deals.js` — the 37 verified deals (product, store, prices, link, source, verdict)
- `app/app.js` — search, filters, sorting, verdict badges, top-picks rendering
- `app/style.css` — midnight-sale theme, responsive
- `vendor/makefun-frontend.ts` — make.fun dossier library, unchanged from the kit
- `screenshots/` — 4 real renders of the site (desktop home, search/filter in use, top picks, phone width)

## License

MIT — see [LICENSE](LICENSE).
