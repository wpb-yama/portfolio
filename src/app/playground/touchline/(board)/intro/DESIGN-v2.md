# Landing page v2: "sports club" direction

The client gave five reference screenshots. This brief overrides `../DESIGN.md` **for `/playground/touchline/intro` only**. The app at `/app` keeps the whiteboard look for now.
- `C:\Users\wpb66\OneDrive\Pictures\Screenshots 1\Screenshot 2026-12-02 171805.png`: hero
- `...171818.png`: intro row and tabs
- `...171828.png`: carousel
- `...171839.png`: feature cards and highlighted sentence
- `...171851.png`: team cards and footer

Match their *style*: layout language, shapes, type feel, colour handling and component vocabulary. Copy none of their text, brand ("Rallyo Club"), logo or photos.

## What the references do, which we now do
- **Frame.** The page sits on a sage court-green background (#A3B596-ish) with faint broad white court lines crossing it (CSS only). The content lives in one large light-grey (#F1F1EF) panel with ~28px radius and ~3vw margin, as if the site were a card floating on a court.
- **Rounded image cards** (~22–24px radius) are the main unit. Text sits on top of imagery in **frosted-glass caption panels**: `backdrop-filter: blur(14px)`, white at 18–25% alpha, 14–16px radius, white text.
- **Small outlined tag pills** sit on cards (e.g. top-right "England", bottom-left "2:51"): 1px white or ink border, 999px radius, 12–13px text.
- **Buttons are pills.**
  - Primary: black pill, white text, plus a white circle holding a black ↗ (or vice versa).
  - Secondary: outlined pill.
  - Carousel controls: 44px circles, one outlined ← and one filled →.
  - The ↗ and ←/→ glyphs are **allowed** here (the client's references use them).
- **Highlighted words.** Key words in a sentence sit in a deep green pill (#2F6B57, white text, 999px radius, tight padding). Use this in one or two sentences on the page, as the references do. It's allowed here.
- **One saturated orange card** (#DD6B3D) per section at most, as a call-to-action tile with white text and an outlined white pill button.
- **Type:** one modern grotesque, **Inter Tight** via `next/font/google`:
  - headings 500–600 weight, letter-spacing −0.03em, line-height 1.02–1.1
  - section heads ~56–64px desktop, centred or left as the reference does
  - hero head ~72–80px, white, over the hero image
  - body 15–17px, #555 secondary text
  - no uppercase labels, no monospace
- **Nav** (inside the hero card):
  - left: outlined white pills linking to sections
  - centre: a notched tab cut into the top edge of the hero holding the wordmark "Touchline" (the panel colour shows through, like the reference's centre logo tab)
  - right: a black "Review the match" pill with ↗

## Imagery: the moments are our photos
No photographs (player images are copyrighted). Every "photo" slot holds a **moment drawn on real grass**:
- Use `<MomentBoard>` from `../kit.tsx`.
- Inside the card, override the board tokens on a wrapper:
  - `--tb-board: transparent`
  - `--tb-print: rgba(255,255,255,.8)` for the pitch lines
  - `--tb-ink: #fff` for the played line and notes
  - `--tb-red: #DD6B3D` for "the ball that was on", the same orange as the accent
  - `--tb-blue: #2F5BD3`
  - `--tb-white: #fff`
- Paint the card background as a mown pitch: a base green (#3E7D4A) with alternating stripes (`repeating-linear-gradient` 90deg, ~8% lighter every other ~60px), plus a subtle radial vignette.
- The hero uses the Sterling moment (`S.moments.at(-1)`) large and full-bleed, with a dark gradient bottom-left so the white headline reads.

## Page structure (adapt freely, keep it data-driven)
1. **Hero card (ref 171805).**
   - The full-width grass image card with the nav.
   - Bottom-left: the white headline (e.g. "The passes worth showing from last night"), a one-line sub, and a white pill "Review the match" with a black ↗ circle.
   - Bottom-right: a small white card, like the reference's app card, e.g. "8 moments ready" with a pill link "Open the tape".
   - The board draws itself once on load (`draw`).
2. **Intro row (ref 171818).**
   - Left: an image card showing a moment, with a frosted caption and a black ↗ circle linking to `/playground/touchline/app#tape`.
   - Middle: a small tag pill ("Last night"), a 28–32px statement, a black pill "Review the match", and ←/→ circle buttons that **actually step** the two moment cards through `S.moments`.
   - Right: a second image card with a caption line under it.
3. **Feature cards and highlight sentence (ref 171839).**
   - A left-aligned big heading built on the real figures, e.g. "684 passes checked. 8 to show the players."
   - A row: a large image card ("Every pass, judged" plus the pass count on a moment), a white card with a **ring chart** (like the reference's clock ring) of 8 of 684 or the funnel shares from `S.funnel`, and a smaller image card.
   - Under it, a sentence with 1–2 green-pill highlighted words.
4. **Moments carousel (ref 171828).**
   - A centred heading ("Explore the moments") with a left tag pill.
   - A horizontally scrolling row of 4-up image cards, one per moment. Each card has:
     - a top-right team tag pill
     - a frosted bottom panel with a clock pill and "Harry Kane: a better ball into the box"
     - a black ↗ circle deep-linking to the app's tape (`/playground/touchline/app#tape` is fine)
   - A caption bottom-left and ←/→ circles bottom-right that scroll the row (`scrollBy`, smooth unless reduced motion).
5. **Memory with dates.**
   - A centred heading "Every figure has a start date and an end date", then **pill tabs** (like ref 171818's "Competition / Training / Friendly match") switching the metric: Possession, Pressing height, Pass completion, xG for, xG against.
   - Show the England timeline from `S.timelines` restyled to this look: white card, bands as soft green pills, dots, a ringed quarter-final dot. Plus an orange tile with the "without dates" figure.
   - Keep it readable, and keep the existing era logic and accuracy.
6. **Ask.** A white rounded card with question pills (wrapping), a memory on/off pill toggle, the answer with citation chips, and the record shown on tap. Reuse the existing logic.
7. **Squad (ref 171851).**
   - A centred "Each player against his own norm" heading and sub.
   - A row of cards, one per England player with moments. With no photos, the card is a team-colour gradient with the player's initials huge and soft in the background.
   - A frosted name panel with the name and "0.080 vs 0.127 threat per 90".
   - One orange tile in the row: "See the whole squad" with an outlined pill linking to `/playground/touchline/app#squad`.
8. **Footer (ref 171851).**
   - A white rounded card: the wordmark plus a three-line tagline with 1–2 green-pill highlighted words.
   - Link columns: "Review" (Tape, Squad, Ask, History, all into the app), "About" (The write-up, Playground), "Data" ("StatsBomb open data").
   - No email capture.

## Keep
- All figures come from data (`S`, `answers.json`). No hardcoded numbers.
- Keyboard focus is visible, `prefers-reduced-motion` is respected, and contrast is AA (white text on frosted panels needs the dark gradient/blur behind it, so check it).
- It works at 390px: the frame margin shrinks to 8px, cards stack, and carousels stay horizontally scrollable.
- Dark mode: give the panel a dark variant (#16181A panel, #E9ECEA text, court background darkened) under `:root[data-theme="dark"]`. The cards keep their grass.
- The board layout's fixed overlay and theme toggle still wrap the page. Restyle within the page's own root element.
