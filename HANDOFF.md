# Arlene website: handoff and next steps

Prepared December 1, 2026, so any AI or developer can pick this up and continue without losing the direction.

---

## 1. Where everything lives

| What | Where |
|---|---|
| Code (Shopify theme, OS 2.0) | `C:\Users\lisin\Documents\GitHub\Arlene` (pushed with GitHub Desktop) |
| Shopify store | zhp0nk-6g.myshopify.com |
| Theme being built | "arlene-theme", ID `195731226900` (unpublished; the live store still runs Horizon) |
| Preview link | https://zhp0nk-6g.myshopify.com/?preview_theme_id=195731226900 |
| Client brief | Melissa's homepage letter + master board (summarized in section 4 below) |

Rules: do not publish the theme until Melissa approves. Keep `noindex` on until launch. Keep the GitHub folder and the Shopify theme in sync after every change.

### How the theme is built (follow these patterns)

- **One section per homepage block:** `sections/arlene-<name>.liquid` + `assets/section-arlene-<name>.css` (+ `assets/arlene-<name>.js` only if it needs motion). Every image and line of copy is a section setting or block, so it can be edited in the Shopify customizer.
- **Shared design tokens** in `assets/arlene-base.css`:
  - Colors: `--ivory #fbf7f1`, `--cream #f4ece2`, `--stone #ecdfcf`, `--line #e3d3c2`, `--ink #4a1220`, `--ink-deep #3a0d18`, `--brand #85193c` (burgundy), `--gold #b38c52`, `--gold-ink #7a5a26`, `--gold-light #dcc293`
  - Fonts: Qochy (display serif), Sofia Pro 300/400 (body and labels), Modernline (handwritten script, subset to the two signature lines only; re-subset if new script lines are added)
  - Type scale, used everywhere, no exceptions: section heading `--h2: clamp(34px,4vw,56px)`; subheading `--h-sub: clamp(19px,1.5vw,23px)` in burgundy display serif; body `--body: clamp(16px,1.15vw,18px)`; eyebrow label 13px, letter-spacing .3em, uppercase, `--gold-ink`
- **Motion:** add `data-reveal` to any element for the soft rise-in (`assets/arlene-reveal.js`). Use `data-reveal="write"` with each line in its own `<span>` for the handwritten "writes itself" signature effect. Always respect `prefers-reduced-motion`.
- **Section joins:** sections never butt against each other with a hard edge. Each uses a gradient fade (`::before` / `::after`) into the neighboring section's background color (usually `--stone` or `--cream`).
- **Responsive:** every section has a phone/upright-tablet layout under `@media(max-width:700px),(max-width:1100px) and (orientation:portrait)`. Check at 390px, 820px, 1366px, 1440px and 1920px.
- **Images:** WebP, compressed, with `<picture>` for a separate mobile crop where needed. Uploaded images are referenced as `shopify://shop_images/...` in `templates/index.json`.
- **Code:** slim. No frameworks, no jQuery, no page builders. Plain Liquid, CSS and small vanilla JS files.

### Writing rules

American spelling. No em dashes. No financial-advisor style examples. Use Melissa's approved copy; do not rewrite copy unless asked. "GET THE KIT" is the one purchase CTA across the site.

---

## 2. What is built (homepage, top to bottom)

1. **Ritual scroll (hero + method + three phases)** `arlene-ritual`: the kit on the arched stage, "A new rhythm of being. / Come home to your cycle.", then the scroll story ("Most supplements give your body the same thing every day"), the cycle wheel with phase color washes (Release & Receive deep rose, Love Is the Medicine light blush, Become the Observer warm sand), the three packs, and the phase detail cards with "GET THE KIT".
2. **The Initiation** `arlene-initiation`: sunlit portrait, "An invitation to the first 3,000 women.", CTA "BEGIN YOUR RITUAL", handwritten "More than a supplement. A movement."
3. **The App** `arlene-app`: ivory silk with cherry blossoms, the gold phone lying on the silk, "Guidance for every phase.", the auto-cycling steps (Know your phase / Reflect / Be guided), four features (Cycle tracking, Ritual reminders, Human + digital guidance, Personalized insights), "Opening first to Arlene women. On iPhone and Android.", handwritten "More supported. More connected to you."
4. **Footer.**

Also done: refresh always returns to the top with no flash of unstyled content, fades between all sections, consistent type scale, mobile layouts.

---

## 3. What still needs building

### A. Homepage sections (in this order, matching Melissa's flow)

Melissa's final flow: Hero, A Calling to 3,000 Women, Method/Cycle Wheel, Three-Phase System, **Who It's For**, The App, **Testimonials**, **Your Next Chapter / Get the Kit**. The first four are covered by the Ritual + Initiation sections. Missing:

**1. Who It's For** (goes between Initiation and App)
- Heading: "For the woman becoming more herself."
- Subheading: "Your rhythm. Your journey. Your way." (this is Melissa's line for this section. The App section currently uses it, so the App subheading must change; see the copy check below.)
- Image: the woman stretching in ivory (from the master board).
- Content: not a symptom list. Four or five short "you" statements she recognizes herself in: wanting to understand her cycle, building a more intentional routine, feeling more connected to her body, wanting guidance along the way, simply beginning something new.
- Design: image on one side, statements as an elegant list with fine gold rules (same style as the App features list). Texture: linen or soft silk, not flat color. Fade from the Initiation's stone and into the App's silk.

**2. Testimonials: "Every journey is personal."** (after the App)
- Keep the existing testimonial carousel content from the current live site; restyle it.
- Design: one large quote at a time in the display serif, the customer's first name and phase in small gold capitals, slow cross-fade, small gold dot or line navigation. Optional handwritten initial or a single blossom. No star-rating widgets or boxed cards (they cheapen it). Only real reviews.
- Use Shopify blocks (one block per testimonial) so Melissa can add more.

**3. Final purchase invitation: "Your next chapter starts here."**
- Subheading: "A new rhythm of being begins with you."
- Image: the open ARLENE box with the three packets visible (real packaging, styled). `assets/shop-stage.jpg` / `kit-in-scene.webp` may work.
- CTA: "GET THE KIT" linking to the shop page.
- Small reassurance line under the button (for example: includes the complimentary 90-day app trial; while supplies last).
- This leads straight into the footer, so the footer should fade out of it.

**4. Optional, recommended: short FAQ** (above the footer or on the shop page). Five to seven questions: when do I start, what is in each pack, how many per day, can I take it with birth control or other supplements (point to a doctor), shipping, subscription cancellation, how the app trial works. Use `<details>` accordions styled with gold rules.

### B. Copy decisions (settled December 1, 2026; do not change back to the brief)

Melissa's brief is the starting point; where it broke the flow or the luxury feel, the site wording wins.

- App subheading: "Your rhythm, right by your side." (Melissa's line). "Your rhythm. Your journey. Your way." belongs to Who It's For only.
- App feature: "Ritual reminders" stays ("Supplement" reads clinical; "ritual" is the brand's language).
- App closing line: "More supported. More connected to you." stays (keeps the More… More… rhythm).
- Initiation CTA: "Accept the invitation" (Lucy's decision, December 1, 2026; answers the heading "An invitation to the first 3,000 women." and stays distinct from GET THE KIT). Not "Begin your ritual" or "Be part of the Initiation".
- App CTA: none until the app page or store listing exists. Then "Explore the app".

### C. Navigation and header (requested by IU)

Left/center links, in this order:
**Shop · Freebies · Start Here · Our Story · Insights**

Right side, in this order:
1. **Account icon** (a thin-line person/avatar in burgundy, 20px) linking to `/account` (Shopify customer accounts: `routes.account_url`). `aria-label="Sign in or view your account"`. Show a tiny gold dot or "Hi, {first name}" on hover when logged in (`customer` object).
2. **Bag icon** (thin-line shopping bag) replacing the word "Bag", linking to `/cart`, with a small burgundy count badge from `cart.item_count` (hidden at 0). `aria-label="Bag, {count} items"`.

Implementation notes:
- Links are already blocks in `sections/header.liquid`; add/reorder blocks in the header group. The "Bag" text is on lines 15 and 23 (desktop and the mobile `<details>` menu).
- Icons: inline SVG, 1.25px stroke, `currentColor`, matching the gold/burgundy line style. No icon font.
- On phones the account and bag icons stay visible beside the menu button (do not hide the bag inside the menu).
- Header behavior: transparent over the hero, then ivory with a hairline gold bottom border once scrolled; hides on scroll down and returns on scroll up.
- Optional: a slim announcement line above it ("The Initiation: inviting the first 3,000 women") in small gold capitals.

### D. Pages the nav needs

- **Shop** (`/collections/...` or a custom `page.shop` template): "Three ways to experience ARLENE". Three option cards: 1-Month Activation $333 ("Begin the experience."), 3-Month Journey $633, $211 per month ("Go deeper into your rhythm."), centered and marked "OUR RECOMMENDATION" (not "Most Popular"), Monthly Continuation $249/month ("Stay in rhythm, month by month."). "While supplies last." Use existing Shopify products and checkout; the monthly option uses a Shopify subscription app (selling plans). Billing and cancellation terms must be stated before launch. Melissa will confirm the app access tied to each option.
- **Product page** (`main-product.liquid`): Melissa wants the pack to turn from front to back to show the actual capsules, ideally with a diagram of what is in each capsule. The `pack-*-front.webp` and `pack-*-pills.webp` pairs are already in assets for this flip. Add: ingredients per phase, how to take it, what is in the box, app trial note, reviews, FAQ.
- **Start Here**: a guided beginner page. What Arlene is in one paragraph, the three phases on a simple timeline, how to find your day 1, what to expect in month one, which option to choose, then GET THE KIT.
- **Our Story**: Melissa as founder (she wants the founder of Arlene front and center), why she created it, the philosophy (cycle syncing, minerals, nervous system regulation), a portrait, handwritten signature, link to her personal brand Lyssara Nyx if she wants.
- **Freebies**: lead magnets for email signup (for example: a cycle-phase cheat sheet, a printable 28-day ritual tracker, a short guided meditation). Each behind an email form (Shopify customer email marketing or Klaviyo). Confirm with Melissa what the freebies are.
- **Insights** (Shopify blog, `blog.json` / `article.json`): editorial layout, large lead image, category filters by phase (Release, Love, Observer) and topic. Article template with a reading column of about 65 characters, pull quotes in the display serif, and a GET THE KIT block at the end. Good for SEO/AI visibility: add Article schema, author (Melissa), clear headings, FAQ blocks.
- **Account** pages (login, register, orders): restyle Shopify's customer account pages to the ivory/burgundy look.
- **Cart**: a slide-out cart drawer from the bag icon is more luxurious than a cart page. Show the kit image, the app trial note, and a single "CHECKOUT" button.
- **Legal and support**: shipping, returns, subscription terms, privacy, terms, contact, and the FDA supplement disclaimer (already in the footer).

---

## 4. Melissa's direction (from her brief)

- Refine and elevate what exists; do not start over. Flag anything that needs heavy custom development before doing it.
- Visual: cream and ivory silk, burgundy typography, warm champagne-gold accents, very soft pale cherry blossoms with almost no brown branch (consistent everywhere), generous whitespace, beautiful female imagery, elevated commercial product photography that stays true to the real packaging.
- Products should feel staged, 3D and alive, never flat, never placeholder.
- Remove repetition. The Principles section is removed.
- She liked the moodier dusty rose contrast in earlier work but wants it to stay close to the brand palette.
- The first impression must make clear that Arlene is a three-phase cycle-support system.
- "GET THE KIT" is the consistent purchase CTA.

---

## 5. Honest review of the current homepage

**What works**
- The story order is logical: what it is (hero), why it is different (same thing every day vs. three phases), how it works (wheel, packs, phase cards), the invitation (Initiation), the support around it (App).
- Texture and luxury are strongest in the hero stage, the Initiation portrait and the App silk. The handwritten lines add a personal, designed touch.
- Motion is restrained, and the sections now blend into each other.

**What is missing for a visitor to fully understand and trust Arlene**
- **Who it is for:** she has no moment of "this is me" before being asked to join.
- **Proof:** no testimonials yet. Luxury buyers still need reassurance, and this is the biggest gap.
- **Who is behind it:** Melissa is not on the homepage. Add a small founder moment (portrait + one line + signature) inside Our Story and a short teaser on the homepage or in Who It's For.
- **Price and what you get:** the visitor never sees the three options or price until the shop. The closing section should state what is in the kit and that the app trial is included.
- **Ingredient trust:** a short "what is inside and why" (minerals per phase, quality, made in a certified facility if true) builds confidence. Can live on the product page with a teaser line on the homepage.
- **A clear ending:** the page currently stops after the App. It needs the testimonials and the final "Your next chapter starts here" so the journey resolves into a purchase.

**Watch-outs**
- The App phone on Shopify uses the uncropped PNG (transparent margins), so it can look smaller than intended. Use a cropped version.
- Keep the blossom style identical across the App, Who It's For and the final section.
- Do not add more script lines than needed; two or three handwritten moments across the whole page keeps them special.

---

## 6. Luxury references worth borrowing from

Use for principles, not copying.

- **Aesop:** calm editorial pages, text-led navigation, generous space, product shown as an object in a setting. Borrow: restraint, few words, beautiful typography doing the work.
- **Augustinus Bader / La Mer:** science told with luxury. Borrow: a "what is inside" section that is clear and premium, not clinical.
- **Seed and Ritual (supplements):** traceable ingredients, ingredient diagrams, capsule close-ups. Borrow: Melissa's pack-to-capsule flip and an ingredient diagram per phase.
- **Le Labo / Byredo / Diptyque:** product pages with large imagery, short poetic descriptions, a simple "how to use" and sensory detail. Borrow: the poetic short description per phase.
- **Sisley / Dior Beauty:** quiet header that turns solid on scroll, slide-out bag, thin-line icons. Borrow: the header and cart drawer behavior.
- **Loewe / Hermès:** a touch of handmade warmth inside a very polished site. Borrow: the handwritten lines, used sparingly.

Common traits to hold to: one idea per screen, slow motion, real photography, no badges or discount pop-ups, no star widgets, very small number of fonts and colors, premium paper or fabric texture under everything.

---

## 7. Suggested order of work

1. Header and navigation (icons, account, bag count, cart drawer).
2. Who It's For section (and swap the App subheading).
3. Testimonials section.
4. Final "Your next chapter starts here" section.
5. Shop page (three options, subscription app).
6. Product page with pack flip and ingredient detail.
7. Our Story, Start Here, Freebies, Insights blog templates.
8. Account and cart styling, legal pages.
9. Full check on phone, tablet and desktop; speed check (images compressed, fonts subset); accessibility (contrast, keyboard, alt text, reduced motion).
10. Melissa review, then remove `noindex` and publish.
