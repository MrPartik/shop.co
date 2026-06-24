# SHOP.CO — Shopify Theme

Shopify theme for the [SHOP.CO Figma template](https://www.figma.com/design/Bjdlvfia2oMX3lOtWnpLQM/E-commerce-Website-Template--Freebie---Community-?node-id=1-36&t=szLVTmE9M0qkBPQ3-1). Built on Shopify Horizon and synced to a dev store.

| | |
|---|---|
| **Store** | [john-patricks-test-store.myshopify.com](https://john-patricks-test-store.myshopify.com/) |
| **Password** | `password` |
| **Code** | [github.com/MrPartik/shop.co](https://github.com/MrPartik/shop.co) |

---

## Preview

**Desktop**

![SHOP.CO homepage — desktop](docs/screenshots/homepage-desktop.png)

**Mobile**

![SHOP.CO homepage — mobile](docs/screenshots/homepage-mobile.png)

---

## Design reference

Figma file: [E-commerce Website Template (Freebie)](https://www.figma.com/design/Bjdlvfia2oMX3lOtWnpLQM/E-commerce-Website-Template--Freebie---Community-?node-id=1-36&t=szLVTmE9M0qkBPQ3-1)

I used that file as the layout reference for the homepage and collection page — spacing, section order, typography scale, and the overall black/white/grey look.

### Fonts

| Role | Font | Notes |
|------|------|-------|
| **Headings** | **Integral CF** (Bold) | Hero titles, section headings, product/collection titles |
| **Body & UI** | **Satoshi** (Regular / Medium) | Paragraphs, nav, buttons, prices, cards |
| **Fallback** | **Inter** | Shopify theme font picker (`inter_n4` body, `inter_n5` subheading, `inter_n7` heading) — used as fallback if custom fonts don't load |

Satoshi and Integral CF are loaded via `snippets/satoshi-font.liquid` and `snippets/integral-cf-font.liquid`. Toggled on in `config/settings_data.json` (`use_satoshi_body`, `use_integral_cf_heading`).

---

## What I actually built (~4 hours)

Honest scope — this wasn't a full store build. I spent about **4 hours** on:

- **Homepage** — hero, brand marquee, new arrivals / top selling, browse by dress style, testimonials, newsletter, footer
- **Branding** — SHOP.CO logo, fonts above, colour palette, header styling
- **Collection page** — breadcrumbs, title, product grid, filters, product cards

That's it for now. Product page, cart, account pages, etc. are still mostly default theme — not part of this pass.

---

## Deliverables

### 1. Shopify store

Live on a development store: [John Patrick's Test Store](https://john-patricks-test-store.myshopify.com/)

- Platform: Shopify Online Store 2.0
- Base theme: Horizon (customized)
- Password-protected — use `password` to get in

### 2. Theme codebase

Repo: [https://github.com/MrPartik/shop.co](https://github.com/MrPartik/shop.co)

Main files I touched:

- `templates/index.json` — homepage
- `templates/collection.json` — collection page
- `sections/hero.liquid`, `marquee.liquid`, `browse-by-style.liquid`, `testimonials-carousel.liquid`, `shopco-footer.liquid`
- `snippets/shopco-product-card-styles.liquid`, `shopco-collection-page-styles.liquid`, `collection-breadcrumbs.liquid`
- `config/settings_data.json` — logo, fonts, colours

**Local dev:**

```bash
shopify theme dev
```

**Push to store:**

```bash
shopify theme push
```

### 3. How I built it

1. Pulled the Figma layout and matched sections one by one on the homepage.
2. Started from Horizon so I could use its section/block system instead of writing everything from scratch.
3. Wired up custom fonts (Integral CF + Satoshi) through theme settings and font snippets.
4. Collection page got breadcrumbs, a styled title, vertical filters, and product cards that match the homepage cards.
5. Ran `shopify theme dev` the whole time — fix sync errors, preview on the dev store, repeat.

**Tools:** Shopify CLI, Shopify Admin, Figma, Cursor, Git

### 4. Demo

1. Go to [https://john-patricks-test-store.myshopify.com/](https://john-patricks-test-store.myshopify.com/)
2. Password: `password`
3. Check the [homepage](https://john-patricks-test-store.myshopify.com/) and [collections](https://john-patricks-test-store.myshopify.com/collections/all)

---

## Folder structure

```
shop-co-test/
├── assets/
├── blocks/
├── config/
├── docs/screenshots/   # README preview images
├── layout/
├── locales/
├── sections/
├── snippets/
└── templates/
```

---

**John Patrick** — SHOP.CO theme (~4 hrs: homepage, branding, collection page)
