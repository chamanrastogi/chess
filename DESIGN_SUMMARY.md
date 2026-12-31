# Design Summary — Shri Sanjay Agarwal Memorial Chess Tournament 2027

## Direction
**"The Arbiter's Score Sheet"** — the page behaves like an official arbiter's
scoresheet from an Indian chess tournament: alternating teal/ivory grounds,
round-and-board discipline, and a live chess clock as the hero's centrepiece.
A shallow **3D depth layer** (floating pieces, board floor, tilt cards, mini 3D
arena board) gives the page motion without breaking that identity.

## Palette (named tokens in `assets/css/style.css`)
| Token | Hex | Role |
| --- | --- | --- |
| Court Teal | `#0C3B3F` (deep `#05201F`) | Dark grounds, nav, footer, watermarks |
| Saffron Gold | `#E3A93A` (bright `#F5C56A`) | Accent, CTAs, prizes, piece highlights |
| Ivory Paper | `#F7F1E3` (deep `#EFE5CF`) | Light grounds, clock face, portrait card |
| Vermilion | `#C2402A` | Urgency only — registration deadline |
| Ink | `#1C1710` | Body text on light grounds |

## Typography
- **Display:** Rozha One — Indian-rooted Didone for headlines and scores.
- **Body:** Mukta — humanist sans for long-form detail.
- **Utility:** IBM Plex Mono — clocks, rounds, prize figures, table headers.

## Layout & Structure
Alternating `.section--light` / `.section--paper` / `.section--dark` grounds read
like chessboard squares. Numbered rounds, prize ranks and fees are the only
numbered markers because order genuinely encodes information. Dark sections
carry an outlined giant chess piece watermark (`♞ ♛ ♜ ♝`) as a quiet motif.

## Signature Elements
1. **Dual chess clock** in the hero — left face counts down to the registration
   deadline (`31 Dec 2026, 11:59 PM IST`), right face to Round 1. States:
   countdown → "Late entries open (+₹500)" → "Rounds in play" → concluded.
   Digits tick with a mechanical flip whenever a value changes.
2. **3D hero stage** — layered gold chess pieces, drifting orbs and a
   perspective chessboard floor that lean toward the pointer; the memorial card
   cluster has real Z-depth (portrait, stamp and facts lift in `preserve-3d`).
3. **Mini 3D arena board** in the `#play` band — a tilted 4×4 board with pieces
   standing upright, linking to `game.html`.
4. **Pointer-driven tilt cards** styled with a gold glare on stats, podium
   items, fee cards, the hero cluster and venue/gallery frames.

## Motion Inventory (all transform/opacity, reduced-motion safe)
- Hero entrance choreography (staggered `rise-in` on copy, card, clock, marquee).
- Marquee ticker; live-dot pulse; CTA sheen sweep.
- Scroll reveal via `IntersectionObserver` (`html.reveal-ready [data-reveal]`).
- Tilt + glare only on `(hover: hover) and (pointer: fine)` devices.
- All animation disabled under `prefers-reduced-motion: reduce`; print styles
  flatten the page.

## Content & Connections
- All tournament details from the official announcement/catalogue: ₹10,00,000
  prize fund, 1st ₹60,000, 3 confirmed IMs, 2–3 Jan 2027, Sparsh Hotel &
  Resort, 9 rounds 25+10, full prize/fee/schedule/rules/committee/contact data,
  deadline 31 Dec 2026 + late-fee notice, brochure, registration form, QR codes.
- `game.html` is linked from the nav, hero CTA, `#play` band and footer;
  `game.html` links back to `index.html`.

## Files
- `index.html` — semantic markup; all interactive hooks preserved
  (`#readingProgress`, `#backTop`, `#themeToggle`, `#scheduleSearch`,
  `#scheduleTable`, `.sortable-table`, `#imageModal`, `img.zoomable`, `#mainNav`).
- `assets/css/style.css` — design tokens, layout, depth/motion layer, dark mode,
  responsive down to 360px, print.
- `assets/js/script.js` — reading progress, back-to-top, theme toggle, schedule
  search/sort, image modal, section spy, live clocks, WhatsApp share, reveal,
  tilt and hero parallax.
