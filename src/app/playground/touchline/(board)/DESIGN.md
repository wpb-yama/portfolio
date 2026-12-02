# Touchline: product site and app design brief

Routes (the `(board)` route group adds no URL segment):
- `/playground/touchline/intro`: product landing page
- `/playground/touchline/app`: the session app (full screen)
- `/playground/touchline`: the existing case study (don't change it)

Both pages render inside `(board)/layout.tsx`, which loads the fonts and tokens and covers the site navbar with a full-viewport scroll container. Shared pieces are in `(board)/kit.tsx`. Data comes from `src/data/touchline/session.json` and `answers.json` (types and helpers in `../shared.tsx`: `S`, `day`, `Moment`, `Fact`, etc.).

The design follows the frontend-design skill (`~/.claude/plugins/cache/anthropic-plugin-directory/frontend-design/*/skills/frontend-design/SKILL.md`). Read it before building.

## Subject
The analysis room the morning after England 1-2 France (World Cup 2022 quarter-final). The audience is a coach with coffee and twenty minutes. The job is to show the passes worth showing the players and answer questions with figures that can be checked.

## Material
A magnetic tactics whiteboard. Light mode is the **whiteboard**: cool white melamine in an aluminium frame, a faded green pitch printed on it, magnets for players, and dry-wipe marker strokes. Dark mode is the **chalkboard** version of the same board. Everything visual comes from that object. No stadium photography, no neon, no gradients.

## Tokens (defined in layout.tsx as CSS variables on `.tb`)
| token | light (whiteboard) | dark (chalkboard) | use |
|---|---|---|---|
| `--tb-board` | #F3F6F5 | #212E29 | page and board surface |
| `--tb-frame` | #C5CDCB | #3C4B45 | aluminium frame, dividers |
| `--tb-print` | #A9C9B3 | #4C6A5C | printed pitch lines |
| `--tb-ink` | #1B1F23 | #E8EEEA | text, black marker / chalk |
| `--tb-ink-soft` | #4A5259 | #B5C2BC | secondary text |
| `--tb-red` | #D2312B | #F27C70 | the ball that was on; the one accent |
| `--tb-blue` | #1F4FC4 | #8DAEFF | France magnets |
| `--tb-white` | #FFFFFF | #F4F4F0 | England magnets |
| `--tb-tray` | #E6EBE9 | #2A3933 | the marker tray: secondary surfaces (side panels) |

Red is used only for "the ball that was on" and the one primary action. The ball that was played is the black marker (chalk in dark mode), dashed.

## Type
- Display: **Barlow Condensed** 600/700 (`var(--tb-display)`), like kit numbers and scoreboard lettering. Large, tight leading (0.95), slight negative tracking. Headlines are the visual element. Don't accent a single word.
- Body and UI: **Barlow** 400/500 (`var(--tb-body)`), 16–17px body, line length under 70ch. Figures use `font-variant-numeric: tabular-nums`. **No monospace anywhere.**
- Marker notes: **Edu NSW ACT Foundation** (`var(--tb-hand)`), *only* for annotations drawn on the board (for example "56% on" beside a line). Never for UI text.
- Scale (Elements of Typographic Style, roughly 1.25): 13 / 15 / 17 / 21 / 27 / 34 / 54 / 88px.

## Rules (from the skill, applied here)
- Spend the boldness in one place: the board drawing. Keep everything around it quiet.
- One orchestrated motion moment per page. On the landing page, the hero board draws itself once (magnets drop in, then the black dashed line, then the red line). No fade-up on every section and no hover lifts on cards. Interaction motion (switching moments, toggling memory) is welcome when it shows what changed. Respect `prefers-reduced-motion`.
- Banned template chrome: uppercase tracked eyebrows, middle-dot meta strings ("A · B · C"), "WORD — fragment" labels, → appended to buttons or links, mono data labels, identical rounded cards with soft shadows, gradient washes, 01/02/03 numbering (moments *are* a sequence in match time, so their clock times are fine).
- Structure is information: dividers are the board frame, and surfaces are the board or the tray. Radii: board 10px, magnets round, buttons 6px.
- Copy: plain, active, sentence case, from the coach's point of view. Buttons say what happens ("Review the match", "Next moment", "Turn memory off").
- Quality floor: works at 360px wide, visible keyboard focus (2px `--tb-ink` outline, offset 2px), AA contrast, works in both themes (`:root[data-theme="dark"]`).

## Content facts (use the data, don't hardcode figures)
- Passes in the match `S.funnel.passes`, read with positions `S.funnel.with_frame`, with any better option `S.funnel.better_option`, moments `S.moments.length`.
- Moments: `S.moments`. The last one is Sterling at 94:18 (`S.moments.at(-1)`).
- Facts: `S.facts` (ids 1+), measurements (1000+), moments as records (2000 + id). Timeline history ids start at 10001.
- Answers: `answers.json` → `questions[].on/off.answer` with `[id]` or `[id, id]` citations, `records[id].text`, `evals`.
- Data credit: "Data: StatsBomb open data" must appear in the footer of both pages.
