const projects = [
  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'social-proofing-the-casino',
    accent: '#A16207',
    hideFloatingTOC: true,
    hideHeroGrid: true,
    hideHeroBanner: true,
    sectionGap: 100,
    title: 'Social Proofing the Casino',
    cardSummary: "Live win feeds that drive play", // short line under the title on /projects
    description: 'Two lobby widgets, Recent Winners and Major Winners, that show real wins as they happen and take players from a win straight into the same game.',
    heroTitle: 'Social proofing the casino: recent and major winners',
    category: ['B2B', 'AI'],
    season: 'November 2026',
    featured: true,
    gradient: 'linear-gradient(135deg, #a16207 0%, #422006 100%)',
    cardImage: '/images/social-proofing/social_proofing.jpg',
    heroAlt: 'Recent Winners and Major Winners in the mobile casino lobby',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'AI', 'Casino', '2026'],
    heroImage: null,
    heroImages: [],
    heroImagesFit: [],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    heroDescription: 'Two widgets from the Casino Rebuild that show players real wins as they happen, then take them from a win straight into the same game.',
    // Both feature films side by side under the summary: the quickest way in to what the widgets are.
    introVideos: {
      items: [
        { name: 'Recent Winners', question: 'What is happening right now?', text: 'A live carousel of real wins. Tap one to see the bet behind it, then play the same game.',
          src: '/videos/recent-winners-v2-1440p.mp4', mobileSrc: '/videos/recent-winners-v2-720p.mp4', poster: '/images/social-proofing/recent-winners-v2-poster.jpg',
          alt: 'Recent Winners: players winning, gathered into a live carousel in the lobby, the bet behind a win and one-tap play' },
        { name: 'Major Winners', question: 'What are the biggest wins?', text: 'The top win leads, with a replay of the spin that landed it. One tap opens the same game.',
          src: '/videos/major-winners-v3-1440p.mp4', mobileSrc: '/videos/major-winners-v3-720p.mp4', poster: '/images/social-proofing/major-winners-v3-poster.jpg',
          alt: 'Major Winners: wins circling the lobby, filtered down to the biggest, a real winning spin on replay and opening the game' },
      ],
      caption: 'The Major Winners replay is a real winning spin; other amounts are placeholder data.',
    },
    impactStats: [],

    sections: [],
    hideRoleWidget: true,
    facts: [
      ['Role', 'Senior Product Owner'],
      ['Timeline', 'November 2026'],
      ['Models', 'Claude Code'],
      ['Team', 'Designer, developer, product owner'],
    ],

    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'A lobby with no sign that anyone was winning.',
        blocks: [
          { type: 'problems', items: [
            { title: 'No proof of real wins', text: 'Players could not see that anyone else was playing, let alone winning. The lobby gave them nothing to believe in.' },
            { title: 'The lobby felt static', text: 'Rows of game tiles that never changed. Nothing moved, so there was little reason to keep scrolling.' },
            { title: 'Trust is hardest to earn where it matters most', text: 'Brands in grey and black markets need extra validation that the games are real and that people do win.' },
            { title: 'Interest ended at the tile', text: 'Even when a game caught a player’s eye, there was nothing linking that moment to playing it.' },
          ] },
          { type: 'statement', text: 'How might we show players that real people are playing and winning, and turn that proof into play?' },
          { type: 'p', text: 'Both widgets were built as part of the **Casino Rebuild**, with a designer, a developer working with Claude Code, and me as Product Owner. Each one answers a different question: what is happening right now, and what are the biggest wins?' },
        ],
      },
      {
        id: 'how-it-works',
        eyebrow: 'How it works',
        heading: 'Two widgets, one path into play.',
        blocks: [
          { type: 'p', text: 'Each widget starts from a different question, and both end in the same place: the game behind the win.' },
          {
            type: 'journey',
            lanes: [
              { name: 'Recent Winners', question: 'What is happening right now?', steps: [
                { title: 'See wins land', text: 'A live feed of wins streams across the lobby.' },
                { title: 'Tap a win', text: 'Any win in the carousel opens.' },
                { title: 'See the bet behind it', text: 'Game, provider, stake, payout and multiplier.' },
              ] },
              { name: 'Major Winners', question: 'What are the biggest wins?', steps: [
                { title: 'See the biggest wins', text: 'The top win is featured; swipe for the rest.' },
                { title: 'Tap Watch', text: 'On the featured win.' },
                { title: 'See the spin that landed it', text: 'A replay of the winning spin.' },
              ] },
            ],
            end: { title: 'Play the same game', text: 'One tap, from either widget.' },
          },
          { type: 'caption', text: 'Both journeys end one tap from the game that produced the win.' },
        ],
      },
      {
        id: 'under-the-hood',
        eyebrow: 'Under the hood',
        heading: 'One feed of wins, shaped by each brand.',
        sub: 'Scroll to follow a win from the feed to the game. Hover a box for more.',
        blocks: [
          {
            type: 'map',
            title: 'Systems map',
            subtitle: 'from a win to the game',
            footer: 'Social proofing the casino',
            alt: 'Systems map: wins from the bet feed pass through rules each operator sets per brand, into Recent Winners and Major Winners, and from either one tap opens the same game.',
            view: [440, 544],
            nodes: [
              { id: 'operators', x: 20, y: 10, w: 180, h: 52, title: 'Operators', sub: 'set the rules per brand', detail: 'Each brand sets its own rules in the CMS, without a developer.' },
              { id: 'feed', x: 240, y: 10, w: 180, h: 52, title: 'Bet feed', sub: 'wins with their game data', dashed: true, detail: 'Each win arrives with its game, provider, stake, payout and multiplier.' },
              { id: 'rules', x: 20, y: 112, w: 400, h: 136, title: 'Rules', sub: 'CMS · per brand', items: ['Win threshold', 'Time window', 'Frequency', 'Provider filter', 'Username masking'], detail: 'Decide which wins qualify and how they are shown. Usernames are always masked.' },
              { id: 'recent', x: 20, y: 298, w: 180, h: 122, title: 'Recent Winners', sub: 'what is happening now', items: ['Live carousel', 'Bet details', 'Game data'], detail: 'Wins above the threshold stream in. Tap one for the bet behind it.' },
              { id: 'major', x: 240, y: 298, w: 180, h: 122, title: 'Major Winners', sub: 'the biggest wins', items: ['Featured top win', 'Swipe row', 'Spin replay'], detail: 'The biggest wins in the window. The top one leads, with a replay of the spin.' },
              { id: 'game', x: 20, y: 470, w: 400, h: 56, title: 'Same game, one tap', sub: 'from the bet details or the replay', detail: 'Every win links straight to the game that produced it.' },
            ],
            edges: [
              ['operators', 'rules', 'configure'],
              ['feed', 'rules', 'filter'],
              ['rules', 'recent', 'live'],
              ['rules', 'major', 'ranked'],
              ['recent', 'game', 'play'],
              ['major', 'game', 'play'],
            ],
            steps: [
              { title: 'Every win, with its game data', text: 'Wins come in from the bet feed with their game, provider, stake, payout and multiplier.', focus: ['feed'] },
              { title: 'Operators set the rules', text: 'Per brand, in the CMS: the minimum win, the time window, how often a new win shows and which providers to hide. Usernames are always masked.', focus: ['operators', 'rules'] },
              { title: 'Recent Winners', text: 'Wins above the threshold stream into a live carousel. Tap one to see the bet behind it.', focus: ['rules', 'recent'] },
              { title: 'Major Winners', text: 'The biggest wins in the window, the top one featured with a replay of the spin that landed it.', focus: ['rules', 'major'] },
              { title: 'Into the game', text: 'From the bet details or the replay, one tap opens the same game.', focus: ['recent', 'major', 'game'] },
            ],
          },
          { type: 'h3', text: 'The two widgets side by side' },
          { type: 'table', columns: ['', 'Recent Winners', 'Major Winners'], rows: [
            ['Answers', 'What is happening right now?', 'What are the biggest wins?'],
            ['Shows', 'A live carousel of wins', 'The top win featured, the rest in a swipe row'],
            ['Win threshold', 'e.g. $10+', 'e.g. €1,000+'],
            ['Time window', 'Live', 'e.g. 7 days'],
            ['Frequency', 'Configurable', 'Configurable'],
            ['Provider filter', 'Per brand, e.g. hide Pragmatic Play', 'Per brand, e.g. hide Pragmatic Play'],
            ['On tap', 'Bet details: game, provider, stake, payout, multiplier', 'A replay of the winning spin'],
            ['Player privacy', 'Usernames masked as ******', 'Usernames masked as ******'],
            ['Into play', 'One tap from the bet details', 'One tap from the replay'],
          ] },
          { type: 'caption', text: 'Values are examples; each brand sets its own.' },
        ],
      },
      {
        id: 'decisions',
        eyebrow: 'Decisions',
        heading: 'What we chose to show, and why.',
        blocks: [
          { type: 'issue', kicker: 'Decision', number: 1, title: 'Amounts are configurable, not hard-coded', rows: [
            { label: 'Why', text: 'What counts as a win worth showing depends on the brand and its players. One fixed number would suit some brands and not others.' },
            { label: 'In the widgets', text: 'Operators set the win threshold, time window and frequency per brand in the CMS, without a developer.' },
          ] },
          { type: 'issue', kicker: 'Decision', number: 2, title: 'Major Winners shows the spin, not just the number', rows: [
            { label: 'Why', text: 'A big number on its own is easy to doubt. Watching the spin that landed it shows the win was real.' },
            { label: 'In the widgets', text: 'Watch on the featured win plays a replay of the winning spin.' },
          ] },
          { type: 'issue', kicker: 'Decision', number: 3, title: 'Every win opens its game in one tap', rows: [
            { label: 'Why', text: 'Interest used to end at the tile. When a win catches a player’s eye, the game behind it should be one tap away.' },
            { label: 'In the widgets', text: 'Play, from the bet details or the replay, opens the same game.' },
          ] },
          { type: 'issue', kicker: 'Decision', number: 4, title: 'Game details travel with the win', rows: [
            { label: 'Why', text: 'The game, stake, payout and multiplier show what a win took, so it reads as a real bet rather than a marketing number.' },
            { label: 'In the widgets', text: 'Tapping a Recent Winners win opens its bet details: for example, a $0.50 bet paying $48.00 at 96x.' },
          ] },
        ],
      },
      {
        id: 'why-it-works',
        eyebrow: 'Research',
        heading: 'Why social proof works.',
        blocks: [
          { type: 'p', text: 'Seeing other people act shapes what we do next. The research behind both widgets comes from e-commerce and from gambling venues.' },
          { type: 'h3', text: 'In e-commerce' },
          { type: 'points', columns: true, cols: 2, stack: true, items: [
            { stat: '270%', title: 'Higher purchase likelihood', text: 'Products with five reviews against none. Spiegel Research Center, Northwestern University (2017).' },
            { stat: '+3.55%', title: 'Mobile conversion lift', text: 'From social proof messaging. Fabletics × Taggstar test, via the U.S. Chamber of Commerce.' },
          ] },
          { type: 'h3', text: 'In gambling venues' },
          { type: 'points', columns: true, cols: 2, stack: true, items: [
            { stat: 'More bets', title: 'When others’ wins are visible', text: 'Players shown other players’ wins placed more bets. Rockloff & Dyer (2007), Journal of Gambling Studies.' },
            { stat: '+12%', title: 'More bets per session', text: 'In venues with 6–10 machines against one; 93,034 players. Sagoe et al. (2018), Frontiers in Psychology.' },
          ] },
          { type: 'caption', text: 'Research findings are shown as context, not results from these features. Both gambling studies also report higher player losses alongside the extra play, and Sagoe et al. is correlational.' },
        ],
      },
      {
        id: 'measuring',
        eyebrow: 'Measurement',
        heading: 'Tracking first, results to follow.',
        blocks: [
          { type: 'p', text: 'Google Tag Manager events are in place for both widgets, one at each step from seeing a win to opening the game. I will add the counts and the rate between each step once there is enough data to compare.' },
          { type: 'funnel', steps: [
            { title: 'Widget seen', text: 'Recent Winners or Major Winners scrolls into view' },
            { title: 'Win opened', text: 'A win tapped, or Watch pressed' },
            { title: 'Bet details or replay viewed', text: 'The bet behind the win, or the winning spin' },
            { title: 'Play tapped', text: 'From the bet details or the replay' },
            { title: 'Game opened', text: 'The same game launches' },
          ] },
          { type: 'caption', text: 'The tracked journey. Counts and step-to-step rates will be added once there is enough data.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'Building is easy now. Deciding what to build is the job.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Anything can be built', text: 'With Claude Code, a new widget was quick to build. That moved the hard question from how to build it to whether it should exist.' },
            { title: 'Guidance on what not to build', text: 'Masked usernames, win thresholds and provider filters were all product decisions about what the widgets should not show. AI will not make those calls for you.' },
            { title: 'Measure before you add more', text: 'Tracking went in with the widgets, so the next decision is based on data, not on how easy the next feature is to ship.' },
          ] },
        ],
      },
    ],

    prevProject: null,
    nextProject: { slug: 'casino-rebuild', title: 'Casino Rebuild' },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'casino-rebuild',
    accent: '#C2410C',
    hideFloatingTOC: true,
    hideHeroGrid: true,
    hideHeroBanner: true,
    sectionGap: 100,
    title: 'Casino Rebuild',
    cardSummary: "A B2B casino rebuilt in one month", // short line under the title on /projects
    description: 'A B2B casino rebuilt end to end in one month: a new React front end, a CMS to run it, and eight new lobby widgets.',
    heroTitle: 'Rebuilding a casino in one month',
    category: ['B2B', 'AI'],
    season: 'October 2026',
    duration: '1 Month',
    featured: false,
    gradient: 'linear-gradient(135deg, #f12711 0%, #f5af19 100%)',
    cardImage: '/images/casino-rebuild/casino_rebuild_card.jpg',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'AI', 'Casino', '2026'],
    heroImage: null,
    heroImages: [],
    heroImagesFit: [],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    heroDescription: 'We rebuilt a B2B casino end to end in one month: a new React front end, a CMS to run it, and the APIs between them.',
    impactStats: [
      { value: '~85%', label: 'Faster lobby changes for operators' },
      { value: '20–30%', label: 'Faster game discovery for players' },
      { value: '10–20%', label: 'Longer average session' },
      { value: '<300 ms', label: 'Lobby API response' },
    ],
    statsNote: 'Early baselines from the first brands to go live. Full before-and-after figures follow once more brands are on the new lobby.',

    sections: [],
    hideRoleWidget: true,
    facts: [
      ['Role', 'Senior Product Owner'],
      ['Timeline', 'October 2026'],
      ['Models', 'Claude Code'],
      ['Team', 'Designer, developer, product owner'],
    ],

    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'A casino lobby that only developers could change.',
        sub: 'Two problems that fed each other: it was hard to run, and it was hard to browse.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Every change needed a developer', text: 'The front end sat on an older PHP stack, so even small changes were slow and went through the platform team.' },
            { title: "Operators couldn't run their own lobby", text: 'Reshaping the lobby or reordering a carousel meant raising a request and waiting for it.' },
            { title: 'Finding a game was hard work', text: 'Navigation and search were basic, so players scrolled rows of games to find something to play.' },
            { title: 'The lobby felt static', text: 'Nothing showed what was popular, new or winning right now. No real wins, no trending games, no themed collections.' },
          ] },
          { type: 'compare', ratio: '720 / 1250', before: '/images/casino-rebuild/lobby-old.jpg', after: '/images/casino-rebuild/lobby-new.jpg', beforeAlt: 'The old casino lobby: a promo banner, a search bar, category tabs and rows of game tiles', afterAlt: 'The new casino lobby: game stories, search, quick filters and themed carousels', label: 'Drag to compare the old and new casino lobby' },
          { type: 'caption', text: 'Drag to compare the old lobby with the rebuilt one.' },
          { type: 'h3', text: 'Treat the lobby as a product, not a page.' },
          { type: 'p', text: 'The opportunity was to let operators steer the lobby themselves, instead of queuing for a developer every time something needed to change.' },
          { type: 'statement', text: 'How might we let operators run the lobby on their own, and give players a reason to keep browsing it?' },
          { type: 'p', text: 'That meant rebuilding all of it: a new React front end, a CMS to run it, and the APIs between them. One month, brief to live, with a designer, a developer working with Claude Code, and me.' },
        ],
      },
      {
        id: 'the-brief',
        eyebrow: 'Brief',
        heading: 'With AI doing the building, the spec became the product.',
        blocks: [
          { type: 'p', text: 'Claude Code builds what it is told, so the quality of the brief set the quality of the build. We defined the work in three layers before any code was written.' },
          { type: 'points', items: [
            { title: 'Design first', text: 'The designer produced the lobby and each widget in Figma. I reviewed every screen with them before it went anywhere near the developer.' },
            { title: 'Behaviour second', text: 'For each widget I wrote what it shows, where the data comes from, what the empty and error states are, and what an operator can configure in the CMS.' },
            { title: 'Contracts last', text: 'The front end and CMS meet at the API, so each endpoint was defined up front: inputs, outputs and who owns it.' },
          ] },
          { type: 'pair', stack: true, items: [
            { asset: 'Video Spotlight widget design', src: '/images/casino-rebuild/video-spotlight.png', caption: 'The design: Video Spotlight widget in Figma' },
            { asset: 'Video Spotlight behaviour spec', spec: { title: 'The behaviour: the two tickets behind the widget', entries: [
              { tag: 'Ticket 1 · Design', title: 'Casino Lobby – Video Spotlight Widget', summary: 'What the designer had to deliver: layouts, tile states, progress bar, background and failure states.', sections: [
                { heading: 'Statement', items: [
                  'As a casino player, I want to see a featured gameplay video next to a short list of spotlighted games, so that I can see each game in action and pick one to play straight away.',
                  'As an operator, I want a branded, eye-catching widget whose background I can change, so that I can promote key games and fit the widget to each brand and campaign.',
                ] },
                { heading: 'Acceptance criteria', items: [
                  'Desktop, tablet and mobile designs are provided.',
                  'The header shows the title ("Video Spotlight") and previous/next arrow controls.',
                  'Video player on the left, game list on the right (desktop). The list supports 1 to 4 games, with layouts for 3 and 4 items.',
                  'Each tile shows the game thumbnail, game name and provider name.',
                  'A progress bar state for the active tile shows the 30-second countdown before the video switches to the next game.',
                  'Active, inactive, hover and pressed tile states are defined.',
                  'A custom background fills the widget behind the video and tiles, with a fallback default. Tiles stay readable on any background.',
                  'Loading, buffering and video-failed states are designed per game, for example a thumbnail fallback.',
                  'The mobile layout is defined: the list stacks below the video or becomes a horizontal scroll.',
                  'All styles use belloa-default tokens so they can be themed per tenant.',
                ] },
                { heading: 'Behaviour', items: [
                  'On load, the first game is active, its own clip plays (muted, looping) and its progress bar starts filling.',
                  'When the bar fills (30 secs), the next game becomes active and its clip replaces the previous one.',
                  'When the last game completes, the widget returns to the first game and its clip.',
                  'Hovering a tile shows a hover state. Pressing next/previous changes the game and clip and restarts the bar. Clicking a tile opens that game.',
                ] },
                { heading: 'Hints for designers', items: [
                  'Each tile has its own clip, so design the transition between videos (cut vs. cross-fade).',
                  'Treat the progress bar as part of the active tile rather than a separate bar.',
                  'Consider how a long game or provider name truncates.',
                ] },
              ] },
              { tag: 'Ticket 2 · Dev', title: 'Casino Lobby – Video Spotlight Widget (FE + Back Office)', summary: 'What the developer had to build: the Back Office setup, the frontend rotation and the performance rules.', sections: [
                { heading: 'Statement', items: [
                  'As an operator, I want to upload a clip per game, set a background and choose and order up to 4 games in the Back Office, so that I can promote games with video without needing a developer.',
                  'As a player, I want the spotlight to cycle through games and their clips on its own and let me launch any of them.',
                ] },
                { heading: 'Back Office', items: [
                  'Create and edit a Video Spotlight widget; add games from the Game Catalogue, up to a maximum of 4. A 5th is blocked with a "Maximum of 4 games" message.',
                  'Upload one clip per game (not shared). Suggested limits: MP4 or WebM, max 30 seconds, max 20MB, 16:9 landscape, no audio needed.',
                  'Reject files over the limits with a clear error, and flag any game with no clip.',
                  'Upload or set a background image; set the widget title (defaults to "Video Spotlight").',
                  'Drag and drop to reorder, remove games (and their clip), preview each clip before publishing. Saved per brand (multi-tenant).',
                ] },
                { heading: 'Frontend', items: [
                  'Renders per the approved designs on desktop, tablet and mobile, in the order set in the Back Office.',
                  'The active clip autoplays muted and loops, inline on mobile. The progress bar fills over 30 seconds, then the next game and clip take over; after the last, it loops to the first.',
                  'Arrows move to the previous or next game and reset the 30s timer. Clicking a tile launches that game (logged out: login prompt or demo mode).',
                  'If a clip fails, that game\'s thumbnail or the background shows for its turn and rotation continues. No background set: default themed background.',
                  'Disabled or removed games are hidden. Styled with belloa-default tokens.',
                  'When the widget is scrolled out of view or the tab is inactive, the timer and clip pause, and resume when visible again.',
                ] },
                { heading: 'Hints for devs', items: [
                  'Use an IntersectionObserver to pause and resume when off-screen.',
                  'Preload the next game\'s clip shortly before its turn to avoid a loading flash.',
                  'Lazy-load clips and serve compressed/streamed formats through the CDN; four clips is heavier than one shared video.',
                  'Reuse the existing game-launch handler from the lobby tiles.',
                  'Accessibility: prefers-reduced-motion disables autoplay and auto-advance; arrows and tiles need keyboard focus and aria labels.',
                ] },
              ] },
            ] } },
          ] },
          { type: 'p', text: 'Normally we would have chosen what to build first and what to drop. Here one developer held the full context within Claude throughout, so connecting a widget to its data was straightforward and no widget had to wait for another.' },
        ],
      },
      {
        id: 'how-it-was-built',
        eyebrow: 'Build',
        heading: 'Three parts, built in parallel by one small team.',
        blocks: [
          { type: 'p', text: 'The APIs were agreed first, so the front end and the CMS could be built side by side against them.' },
          { type: 'parts', items: [
            { icon: 'screen', title: 'Front end', lead: 'A React lobby with the new widgets and a redesigned shell.', chips: ['New widgets', 'Search', 'Categories', 'Favourites'] },
            { icon: 'braces', title: 'APIs', tag: 'Defined first', lead: 'The contracts between the front end, the CMS and the data behind them.', chips: ['Inputs', 'Outputs', 'Ownership'] },
            { icon: 'sliders', title: 'CMS', lead: 'The tool operators use to control what the front end shows.', chips: ['Widget ordering', 'Game control', 'Metadata', 'Favouriting', 'Scheduling', 'Content'], note: 'Built with Claude so an AI agent can manage it too.' },
          ] },
          {
            type: 'flow',
            title: 'Every build passed a human check before QA',
            steps: [
              { who: 'Human', title: 'Design', text: 'Designer, Figma screens' },
              { who: 'Human', title: 'Review', text: 'Product owner and designer' },
              { who: 'Claude Code', title: 'Build', text: 'Developer with Claude Code', highlight: true },
              { who: 'Human', title: 'Live review', text: 'Functionality via tunnel' },
              { who: 'Human', title: 'Review and QA', text: 'Before launch' },
            ],
          },
          { type: 'caption', text: 'Humans checked the design before the build and the behaviour after it.' },
        ],
      },
      {
        id: 'product',
        eyebrow: 'Product',
        heading: 'The whole lobby on one sheet.',
        sub: 'Scroll to walk it, from the people who use it down to the data behind it. Hover a box for more.',
        blocks: [
          {
            type: 'map',
            title: 'Systems map',
            subtitle: 'one lobby, end to end',
            footer: 'Casino rebuild',
            alt: 'Systems map: operators configure the CMS and players use the front end; both talk to the APIs, which read from the data feeds.',
            view: [440, 470],
            nodes: [
              { id: 'operators', x: 20, y: 10, w: 180, h: 52, title: 'Operators', sub: 'run the lobby', detail: "Set up each brand's lobby from the CMS: what shows, in what order, and when." },
              { id: 'players', x: 240, y: 10, w: 180, h: 52, title: 'Players', sub: 'browse the lobby', detail: "Browse, search and launch games. Each widget answers a question they have." },
              { id: 'cms', x: 20, y: 112, w: 180, h: 122, title: 'CMS', sub: 'per brand', items: ['Widget order', 'Scheduling', 'Game control', 'Metadata'], detail: "Built with Claude, so an AI agent can manage it too." },
              { id: 'frontend', x: 240, y: 112, w: 180, h: 122, title: 'Front end', sub: 'React lobby', items: ['Eight new widgets', 'Search', 'Categories', 'Favourites'], detail: "React and the design system, themed per brand with design tokens." },
              { id: 'apis', x: 20, y: 290, w: 400, h: 56, title: 'APIs', sub: 'contracts agreed before any code', detail: "Each endpoint defined up front: inputs, outputs and who owns it." },
              { id: 'feeds', x: 20, y: 404, w: 400, h: 56, title: 'Data feeds', sub: 'games · wins · metadata · media', dashed: true, detail: "Owned by other teams. Mocked locally until the real feeds were ready." },
            ],
            edges: [
              ['operators', 'cms', 'configure'],
              ['players', 'frontend', 'play'],
              ['cms', 'apis', 'publish'],
              ['frontend', 'apis', 'fetch'],
              ['apis', 'feeds', 'read'],
            ],
            steps: [
              { title: 'Two audiences, one lobby', text: 'Operators run the lobby and players browse it. Before the rebuild, both were waiting on developers.', focus: ['operators', 'players'] },
              { title: 'The CMS', text: 'Operators order widgets, schedule collections and switch games on and off for each brand, without raising a ticket.', focus: ['operators', 'cms'] },
              { title: 'The front end', text: 'A React lobby with eight new widgets, plus search, categories and favourites, so players can find a game quickly.', focus: ['players', 'frontend'] },
              { title: 'The APIs, defined first', text: 'Inputs, outputs and owners were agreed before any code, so the front end and the CMS could be built side by side.', focus: ['cms', 'frontend', 'apis'] },
              { title: 'The data feeds', text: 'Games, wins and metadata came from other teams. We mocked them behind the same contracts, then swapped in the real feeds.', focus: ['apis', 'feeds'] },
              { title: 'One change, end to end', text: 'An operator schedules a Christmas collection in the CMS, and it appears in the lobby on 1 December. No developer involved.', focus: ['operators', 'cms', 'apis', 'frontend', 'players'] },
            ],
          },
          { type: 'h3', text: 'Widgets that answer what a player is asking.' },
          { type: 'p', text: 'The old lobby was mostly rows of games. We added widgets for the questions a player actually has: what is popular, what is winning, what is new, what is worth watching. Each is configurable from the CMS, and each gets its own project.' },
          {
            type: 'lobby',
            items: [
              { name: 'Game stories', text: 'Promotions and featured games as cards across the top.', src: '/images/casino-rebuild/lobby/01-game-stories.webp', w: 1032, h: 161 },
              { name: 'Search', text: 'Find any game by name.', src: '/images/casino-rebuild/lobby/02-search.webp', w: 1032, h: 64 },
              { name: 'Single square carousel', text: 'One row of square game tiles.', src: '/images/casino-rebuild/lobby/03-single-square.webp', w: 1032, h: 292 },
              { name: 'Double square carousel', text: 'Two rows of square tiles: twice the games in one swipe.', src: '/images/casino-rebuild/lobby/04-double-square.webp', w: 1032, h: 514 },
              { name: 'Single wide carousel', text: 'Landscape tiles, here for new releases.', src: '/images/casino-rebuild/lobby/05-single-wide.webp', w: 1032, h: 260 },
              { name: 'Casino jackpots', text: 'Provider jackpots, each with its prize and a few of its games.', src: '/images/casino-rebuild/lobby/06-jackpots.webp', w: 1032, h: 471 },
              { name: 'Double wide carousel', text: 'Two rows of landscape tiles.', src: '/images/casino-rebuild/lobby/07-double-wide.webp', w: 1032, h: 443 },
              { name: 'Single vertical carousel', text: 'Tall portrait tiles, here for exclusives.', src: '/images/casino-rebuild/lobby/08-single-vertical.webp', w: 1032, h: 307 },
              { name: 'Video spotlight', text: 'A gameplay video beside the games it features.', src: '/images/casino-rebuild/lobby/09-video-spotlight.webp', w: 1032, h: 467 },
              { name: 'Top 10 games', text: 'The top ten games, numbered by rank.', src: '/images/casino-rebuild/lobby/10-top-10.webp', w: 1032, h: 341 },
              { name: 'Recent winners', text: 'Real wins as they happen, with masked usernames.', src: '/images/casino-rebuild/lobby/11-recent-winners.webp', w: 1032, h: 209 },
              { name: 'Provider list', text: 'Every provider, one tap from its games.', src: '/images/casino-rebuild/lobby/12-provider-list.webp', w: 1032, h: 139 },
              { name: 'Themed carousel', text: 'A themed collection with its own artwork.', src: '/images/casino-rebuild/lobby/13-themed.webp', w: 1032, h: 422 },
              { name: 'Provider spotlight', text: 'One provider’s branding and games, front and centre.', src: '/images/casino-rebuild/lobby/14-provider-spotlight.webp', w: 1032, h: 389 },
            ],
          },
          { type: 'caption', text: 'The desktop lobby design, top to bottom. Point at a section to open it. Game art belongs to its providers.' },
          {
            type: 'cms',
            alt: 'Illustration of the lobby CMS: an ordered list of widgets, each with a status and schedule',
            title: 'Lobby layout',
            brand: 'Brand A',
            nav: ['Lobby layout', 'Widgets', 'Games', 'Schedule', 'Media'],
            drag: 1,
            rows: [
              { name: 'Video Spotlight', type: 'Featured video', status: 'Live', when: 'Always on' },
              { name: 'Trending now', type: 'Game row', status: 'Live', when: 'Always on' },
              { name: 'Recent big wins', type: 'Live feed', status: 'Live', when: 'Always on' },
              { name: 'Christmas collection', type: 'Themed collection', status: 'Scheduled', when: '1–31 Dec' },
              { name: 'New releases', type: 'Game row', status: 'Draft', when: 'Not scheduled' },
            ],
          },
          { type: 'caption', text: 'Illustration: operators reorder, schedule and switch widgets on and off without a developer.' },
        ],
      },
      {
        id: 'issues-we-hit',
        eyebrow: 'Issues',
        heading: 'The hard problems were not in the code.',
        blocks: [
          { type: 'issue', number: 1, title: 'Waiting 1.5 months on environments',
            visual: {
              type: 'timeline',
              alt: 'Timeline: the external team took 1.5 months to set up environments, with fortnightly check-ins. Our build and review on local mocks finished inside that window, and we deployed when the environments arrived.',
              unit: 'month', max: 1.9, ticks: [0, 0.5, 1, 1.5],
              markerLabel: 'Fortnightly check-in with the environments team',
              lanes: [
                { label: 'External team', bars: [{ from: 0, to: 1.5, text: 'Setting up environments', tone: 'wait' }], markers: [0.5, 1, 1.5] },
                { label: 'Our team', bars: [{ from: 0, to: 1, text: 'Build on local mocks', tone: 'accent' }, { from: 1.5, to: 1.9, text: 'Deploy', tone: 'ink' }] },
              ],
            },
            rows: [
            { label: 'Blocker', text: 'We could not start building until the development environments were ready, and an external team owned them.' },
            { label: 'The call', text: 'Build against mocked data hosted locally, escalate, and meet the team fortnightly so the blocker stayed visible.' },
            { label: 'Result', text: 'Everything was built and reviewed before the environments arrived. When they did, we deployed.' },
          ] },
          { type: 'issue', number: 2, title: 'Features held up by other teams',
            visual: {
              type: 'swap',
              alt: 'During the build the front end read mocked data through the agreed API structure; once the feeds were ready, real feeds replaced the mocks behind the same structure.',
              rows: [
                { label: 'During the build', chain: [{ text: 'Front end', tone: 'plain' }, { text: 'Agreed API structure', tone: 'accent' }, { text: 'Mocked data', tone: 'wait', dashed: true }] },
                { label: 'Feeds ready', chain: [{ text: 'Front end', tone: 'plain' }, { text: 'Agreed API structure', tone: 'accent' }, { text: 'Real feeds', tone: 'ink' }] },
              ],
              note: 'Same structure both times. Only the data source changed.',
            },
            rows: [
            { label: 'Blocker', text: 'Parts of the casino relied on APIs, data feeds and game content owned elsewhere. Game metadata, which runs through much of the front end, was waiting on feed extensions.' },
            { label: 'The call', text: 'Mock the pending data from the API structure we had already defined, rather than wait.' },
            { label: 'Result', text: 'We validated what we had built and gathered feedback early, and swapping in the real APIs later was painless.' },
          ] },
        ],
      },
      {
        id: 'launch',
        eyebrow: 'Launch',
        heading: 'Small brands first, then the busy ones.',
        blocks: [
          { type: 'p', text: 'The rollout starts with smaller brands already on production, before a wider rollout to brands with significantly more traffic.' },
          { type: 'p', text: 'Baselines are still being captured. I will add measured before-and-after figures from the old and new lobby over matched periods.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'The spec is the product', text: 'When AI builds quickly, ambiguity in the brief shows up as rework. The time we spent on design review and written behaviour paid back.' },
            { title: 'Review loops beat big handovers', text: 'Designer sign-off, then build, then a live review through a secure tunnel before QA. Each step caught problems while they were cheap to fix.' },
            { title: 'The constraint is rarely the code', text: "The slowest parts were environments and other teams' dependencies. With building this fast, I would raise them earlier." },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'social-proofing-the-casino', title: 'Social Proofing the Casino' },
    nextProject: { slug: 'sportsbook-rebuild', title: 'Sportsbook Rebuild' },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'sportsbook-rebuild',
    cardImage: '/images/sportsbook/sports_rebuild.jpg',
    accent: '#0F766E',
    hideFloatingTOC: true,
    hideHeroGrid: true,
    hideHeroBanner: true,
    sectionGap: 100,
    title: 'Sportsbook Rebuild',
    cardSummary: "A legacy sportsbook rebuilt in React", // short line under the title on /projects
    description: 'A legacy Sportsbook rebuilt on a modern React front end in one month, designed around how Turkish players bet: live-first, on mobile, under pressure to trust the product.',
    heroTitle: 'Rebuilding a sportsbook in one month',
    category: ['B2B', 'AI'],
    season: 'July 2026',
    duration: '1 Month',
    featured: false,
    gradient: 'linear-gradient(135deg, #0f766e 0%, #134e4a 100%)',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'AI', 'Sportsbook', '2026'],
    heroImage: null,
    heroImages: [],
    heroImagesFit: [],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    heroDescription: 'We rebuilt a B2B Sportsbook in one month on a modern React front end, designed around how Turkish players bet: live-first and on mobile.',
    impactStats: [
      { value: '1 month', label: 'Brief to live' },
      { value: '4', label: 'New widgets' },
      { value: '65%', label: 'Of betting is in-play' },
      { value: '80%+', label: 'Of sessions are on mobile' },
    ],

    sections: [],
    hideRoleWidget: true,
    facts: [
      ['Role', 'Senior Product Owner'],
      ['Timeline', 'July 2026'],
      ['Models', 'Claude Code'],
      ['Team', 'Designer, developer, product owner'],
    ],

    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'A Sportsbook we could not sell.',
        sub: 'I was the Senior Product Owner on a platform with a Sportsbook we could not confidently show a prospective operator.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Slow to change', text: 'It ran on the older PHP stack, so every change was slow and needed a developer.' },
            { title: 'Two products, not one', text: 'The Casino was moving to React and the design system, so switching verticals felt like switching products.' },
            { title: 'Not built for in-play', text: 'Most betting happens in-play, but the pages were not built around live events, scoreboards or fast odds. Basic navigation was missing too.' },
            { title: 'A gap in the offer', text: 'Without a modern Sportsbook, we could not offer sportsbook and casino together, which is what operators ask for.' },
          ] },
          { type: 'compare', ratio: '720 / 1257', before: '/images/sportsbook/lobby-old.jpg', after: '/images/sportsbook/lobby-new.jpg', beforeAlt: 'The legacy Sportsbook: sport tabs, a promo banner and a single bet builder card', afterAlt: 'The rebuilt Sportsbook: search, a hero carousel, sport shortcuts, league chips, featured matches and live matches', label: 'Drag to compare the legacy and rebuilt Sportsbook' },
          { type: 'caption', text: 'Drag to compare the legacy Sportsbook with the rebuilt one.' },
          { type: 'h3', text: 'Design for how Turkish players actually bet.' },
          { type: 'p', text: 'The goal was a Sportsbook we could sell. That meant rebuilding the core journey in React in one month, with the same team as the Casino rebuild: a designer, a developer working with Claude Code, and me.' },
          { type: 'statement', text: 'How might we give Turkish players a fast, live-first Sportsbook they trust, on the device they actually use?' },
        ],
      },
      {
        id: 'the-market',
        eyebrow: 'Player',
        heading: 'Four findings shaped everything that followed.',
        blocks: [
          { type: 'p', text: 'Before the brief, we used our Turkish player research to decide who the Sportsbook was for.' },
          { type: 'points', columns: true, cols: 2, items: [
            { stat: '80%+', title: 'Mobile-first', text: 'Of sessions are on mobile. Every screen was designed for one thumb first, desktop second.' },
            { stat: '65%', title: 'Live-first', text: 'Of betting is in-play, against 35% pre-match. In-Play is a core page, not a tab.' },
            { stat: '#1', title: 'Football-led', text: 'Football leads interest, with basketball, tennis and MMA behind. The big leagues get one-tap access.' },
            { stat: '$11B', title: 'Anxious players', text: 'Grey market, against a legal market of about $0.95B, with 233K+ sites blocked in 2024. Trust beats promotions.' },
          ] },
          { type: 'p', text: 'Players spend 1 to 2 hours a day in-app, mostly aged 21 to 35. That is habitual use, so the product has to feel fast and familiar every time.' },
        ],
      },
      {
        id: 'the-brief',
        eyebrow: 'Brief',
        heading: 'Rebuild the whole journey, long tail included.',
        blocks: [
          { type: 'p', text: 'The scope was the full core journey on the new design system: homepage, In-Play, betslip, My Bets, search, event page and navigation. In-Play was built on our existing live event APIs.' },
          {
            type: 'flow',
            title: 'The same workflow as the Casino rebuild',
            steps: [
              { who: 'Human', title: 'Design', text: 'Designer, Figma screens' },
              { who: 'Human', title: 'Review', text: 'Checked against the brief' },
              { who: 'Claude Code', title: 'Build', text: 'Developer with Claude Code', highlight: true },
              { who: 'Human', title: 'Live review', text: 'Via Cloudflare tunnel' },
              { who: 'Human', title: 'Review and QA', text: 'Before launch' },
            ],
          },
          { type: 'caption', text: 'Humans checked the design before the build and the working feature after it.' },
          { type: 'p', text: 'Two choices shaped the scope:' },
          { type: 'points', items: [
            { title: 'Scope against the APIs', text: 'The legacy APIs were missing much of the data we wanted. A lot of the product work was deciding what to build now, what to defer and what new API work to request.' },
            { title: 'Rebuild end to end', text: 'Low-volume areas such as outrights and Singles in the betslip were rebuilt too, so players never drop back into a legacy page mid-journey.' },
          ] },
        ],
      },
      {
        id: 'product',
        eyebrow: 'Product',
        heading: 'The whole Sportsbook on one sheet.',
        sub: 'Scroll to walk the journey, from the player down to the APIs. Hover a box for more.',
        blocks: [
          {
            type: 'map',
            title: 'Journey map',
            subtitle: 'one player, end to end',
            footer: 'Sportsbook rebuild',
            alt: 'Journey map: the player reaches the homepage and In-Play, which lead to the event page and betslip; underneath sit the existing live event APIs and the new APIs from an external team.',
            view: [440, 476],
            nodes: [
              { id: 'player', x: 130, y: 10, w: 180, h: 52, title: 'Player', sub: 'mobile · live-first', detail: '80%+ of sessions are on mobile, and 65% of betting is in-play.' },
              { id: 'homepage', x: 20, y: 112, w: 180, h: 116, title: 'Homepage', sub: 'a reason to bet now', items: ['Boosts', 'Popular Bets', 'Featured Matches', 'League chips'], detail: 'Persistent chips for the big leagues, and quick-select to build an accumulator.' },
              { id: 'inplay', x: 240, y: 112, w: 180, h: 116, title: 'In-Play', sub: 'a page, not a tab', items: ['Live Score Trackers', 'Odds states', 'Sport filter strip'], detail: 'Every live card shows the real period, time and score.' },
              { id: 'event', x: 20, y: 278, w: 180, h: 86, title: 'Event page', sub: 'one thumb', items: ['Markets', 'Sticky header'], detail: 'Long names wrap instead of breaking, with 44pt minimum tap targets.' },
              { id: 'betslip', x: 240, y: 278, w: 180, h: 86, title: 'Betslip', sub: 'and My Bets', items: ['Accumulators', 'Singles'], detail: 'No page reload when a selection is added.' },
              { id: 'live', x: 20, y: 414, w: 180, h: 52, title: 'Live event APIs', sub: 'existing', detail: 'In-Play was built on our existing live event APIs.' },
              { id: 'newapis', x: 240, y: 414, w: 180, h: 52, title: 'New APIs', sub: 'external team · mocked', dashed: true, detail: 'I scoped them and an external team delivered them. We mocked each one until it landed.' },
            ],
            edges: [
              ['player', 'homepage', 'browse'],
              ['player', 'inplay', 'watch'],
              ['homepage', 'event', 'open'],
              ['inplay', 'betslip', 'bet'],
              ['event', 'live', 'odds'],
              ['betslip', 'newapis', 'place'],
            ],
            steps: [
              { title: 'Built around the player', text: 'Turkish players are mobile-first and live-first, and spend 1 to 2 hours a day in-app.', focus: ['player'] },
              { title: 'The homepage', text: 'Boosts, Popular Bets and Featured Matches give a reason to bet now, with the big leagues one tap away.', focus: ['player', 'homepage'] },
              { title: 'In-Play, a page not a tab', text: 'Live cards with sport-specific trackers and real match state, because most betting happens in-play.', focus: ['player', 'inplay'] },
              { title: 'Event page and betslip', text: 'One-thumb patterns throughout, and no page reload when a selection lands in the betslip.', focus: ['event', 'betslip'] },
              { title: 'The APIs underneath', text: 'In-Play ran on our existing live event APIs. The rest I scoped, an external team delivered, and we mocked them until they landed.', focus: ['live', 'newapis'] },
              { title: 'End to end, no legacy pages', text: 'Low-volume areas like outrights and Singles were rebuilt too, so players never drop into a legacy page mid-journey.', focus: ['player', 'homepage', 'inplay', 'event', 'betslip'] },
            ],
          },
          { type: 'h3', text: 'Four things that did not exist before.' },
          { type: 'points', columns: true, cols: 2, items: [
            { title: 'Boosts', text: 'Boosted odds on the homepage: a reason for players to bet now, and a promotional lever for operators.' },
            { title: 'Popular Bets', text: 'The most-backed selections: social proof, and a faster route to a bet.' },
            { title: 'Live Score Trackers', text: 'Sport-specific scoreboards on live cards, where most betting happens.' },
            { title: 'Featured Matches quick-select', text: 'Key fixtures with one-tap selection, built for multi-acca culture.' },
          ] },
        ],
      },
      {
        id: 'product-decisions',
        eyebrow: 'Decisions',
        heading: 'Four decisions, each traced to a research finding.',
        blocks: [
          { type: 'issue', number: 1, title: 'Live-first: In-Play is a page, not a tab', rows: [
            { label: 'Finding', text: 'Players bet, then watch. Empty placeholder scoreboards destroy credibility.' },
            { label: 'Decision', accent: true, text: 'A dedicated In-Play page with sport-specific trackers, such as elapsed minutes in football and "Q1 4:22" in basketball. Every card shows real period, time and score.' },
            { label: 'Odds', accent: false, text: 'Selected, rising and falling odds change briefly on the button. Locked odds show a lock and cannot be selected; odds with no price show blank. These are trust signals, not decoration.' },
          ] },
          {
            type: 'inplay',
            alt: 'Illustration of two live event cards: a football match at 67 minutes and a basketball game at Q1 4:22, with odds buttons in selected, rising, falling, locked and blank states.',
            events: [
              { league: 'Süper Lig', clock: "67'", teams: [['Galatasaray', '2'], ['Fenerbahçe', '1']], market: 'Match result', odds: [
                { label: '1', price: '1.45', state: 'selected' },
                { label: 'X', price: '4.20', state: 'up' },
                { label: '2', price: '7.50', state: 'down' },
              ] },
              { league: 'Basketball Süper Ligi', clock: 'Q1 4:22', teams: [['Anadolu Efes', '18'], ['Fenerbahçe Beko', '14']], market: 'Winner', odds: [
                { label: '1', state: 'locked' },
                { label: '2', state: 'blank' },
              ] },
            ],
            legend: [['selected', 'Selected'], ['up', 'Odds up'], ['down', 'Odds down'], ['locked', 'Locked'], ['blank', 'No price']],
          },
          { type: 'caption', text: 'Illustration: live cards with real match state, and each odds state.' },
          { type: 'issue', number: 2, title: 'Mobile one-thumb patterns', rows: [
            { label: 'Finding', text: '80%+ of sessions are on mobile.' },
            { label: 'Decision', text: 'A sport filter strip for one-tap access, a mobile back icon, a sticky competition header, and long names that wrap instead of breaking. 44pt minimum tap targets and no page reload on betslip selection.' },
          ] },
          { type: 'issue', number: 3, title: 'League chips and Featured Matches', rows: [
            { label: 'Finding', text: 'Turkish bettors follow a few competitions closely (Süper Lig, Champions League, World Cup 2026) and have a strong multi-acca culture.' },
            { label: 'Decision', text: 'Persistent chips for the big leagues, and Featured Matches with quick-select so players can build an accumulator from the homepage.' },
          ] },
          { type: 'issue', number: 4, title: 'Trust and reliability over promotions', rows: [
            { label: 'Finding', text: 'Players arrive stressed by site blocking and payment risk. Every extra tap or slow load adds to it.' },
            { label: 'Decision', text: 'Performance and clear states (locked, loading, unavailable) were product requirements, not polish.' },
          ] },
        ],
      },
      {
        id: 'issues-we-hit',
        eyebrow: 'Issues',
        heading: 'The risk was not the build, it was what the build depended on.',
        blocks: [
          { type: 'issue', number: 1, title: 'APIs from an external team',
            visual: {
              type: 'swap',
              alt: 'During the build the front end read mocked data shaped by the API scope; as the external team delivered each API, it replaced the mock behind the same scope.',
              rows: [
                { label: 'During the build', chain: [{ text: 'Front end', tone: 'plain' }, { text: 'API scope', tone: 'accent' }, { text: 'Mocked data', tone: 'wait', dashed: true }] },
                { label: 'API delivered', chain: [{ text: 'Front end', tone: 'plain' }, { text: 'API scope', tone: 'accent' }, { text: 'External APIs', tone: 'ink' }] },
              ],
              note: 'Each component switched to the real API as it landed.',
            },
            rows: [
              { label: 'Blocker', text: 'I scoped the APIs and an external team delivered them. The front end was quick to build, but features waited on APIs, and some arrived short of the requirements.' },
              { label: 'The call', text: 'Mock the API data so we were never blocked, then connect each component to the real API as it was delivered.' },
            ] },
        ],
      },
      {
        id: 'results',
        eyebrow: 'Results',
        heading: 'No numbers yet, and a plan to get them.',
        blocks: [
          { type: 'p', text: 'This release was about having a Sportsbook to sell, so there are no results yet. Tracking was live from launch, so the data is building.' },
          { type: 'points', columns: true, cols: 2, items: [
            { title: 'Mobile load time (LCP)', text: 'How fast the main content appears on a phone.' },
            { title: 'Time to first live odds', text: 'How quickly the In-Play page shows prices.' },
            { title: 'Betslip completion rate', text: 'How many started betslips become placed bets.' },
            { title: 'Time to first bet', text: 'How long a player takes to place their first bet.' },
          ] },
          { type: 'p', text: 'Each metric ties back to a research finding, so we can test whether the decisions worked. In-Play share of bets, taps from homepage to betslip and widget click-through follow.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Research turns a rebuild into decisions', text: 'Knowing that 65% of betting is in-play made hard scope calls easy: live got its own page.' },
            { title: 'Trust is a feature', text: 'For an anxious, mobile-first audience, locked odds, real scoreboards and fast loads are product requirements.' },
            { title: 'The spec is the product work', text: 'With AI building, detailed user stories covering edge cases are where a product owner adds the most value.' },
            { title: 'Measure from day one', text: 'Tracking was in place at launch, so the first job is to read the numbers and set baselines.' },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'casino-rebuild', title: 'Casino Rebuild' },
    nextProject: { slug: 'pickem', title: "Pick'em" },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'pickem',
    accent: '#2F5FB3',
    hideHeroBanner: true,
    imagesBelowImpact: ['/images/pickem/main1_new.png', '/images/pickem/betplaced2.png'],
    title: "Pick'em",
    cardSummary: "Player props built from scratch", // short line under the title on /projects
    description: "A B2B 'More or Less' player props sportsbook built from scratch, shipped via casino aggregator and live under 12 months.",
    heroTitle: "Pick'em: a sportsbook for a different generation",
    type: 'Sportsbook Innovation (Supplier)',
    category: ['B2B', 'Zero-to-One'],
    season: '2025',
    duration: '10 Months',
    featured: true,
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 55%, #0f3460 100%)',
    cardImage: '/images/pickem/pickem-card.jpg',
    heroBadges: [],
    heroAward: { year: '2025', title: 'Winner', category: 'Sportsbook Innovation (Supplier)' },
    heroDescription: "The first white-label 'More or Less' player props sportsbook for B2B iGaming, a category that did not exist. Built from scratch, shipped through a casino aggregator and live in under 12 months.",
    impactStats: [
      { value: '10 Months', label: 'Concept to first live operator' },
      { value: '5', label: 'Continents' },
      { value: '3', label: 'New aggregator deals' },
      { value: 'Winner', label: 'Sportsbook Innovation (Supplier) 2025' },
    ],

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'Zero-to-One', '2025'],
    heroImage: null,
    heroImages: [
      '/images/pickem/main1_new.png',
      '/images/pickem/betplaced2.png',
    ],
    heroImagesFit: ['contain', 'contain'],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    context: "Most sportsbooks were built for a different era; designed for desktop, for experienced bettors, and for markets measured in fractional odds. The younger and modern fan that follows individual players (LeBron or Messi) rather than a team, was largely ignored.\n\nB2C disruptors like Underdog Fantasy and PrizePicks had proven that simplifying betting into a binary \"More or Less\" choice could unlock an entirely new audience. No B2B equivalent existed. The opportunity was to build the first white-label Pick'em engine that any operator could plug in and own.",
    contextHighlights: ["sportsbooks were built for a different era", "younger and modern fan", "was largely ignored"],
    opportunitySection: {
      label: 'Opportunity',
      heading: "The B2B iGaming market had no answer for the modern fan",
      paragraphs: [
        "Most sportsbooks were built for a different era — designed for desktop, for experienced bettors, and for markets measured in fractional odds.",
        "The younger and modern fan that follows LeBron or Messi rather than a team scoreline was largely ignored. They wanted to bet on players, not markets.",
        "B2C disruptors like Underdog Fantasy and PrizePicks had already proven the model: reduce the decision to a single binary — more or less — and unlock a new audience.",
        "No B2B equivalent existed. The opportunity was to build the first white-label Pick'em engine that any operator could plug in and own.",
      ],
      highlights: [
        'sportsbooks were built for a different era',
        'younger and modern fan',
        'unlock a new audience',
      ],
      images: [
        '/images/pickem/underdog.png',
        '/images/pickem/prizepicks.png',
        '/images/pickem/pick6.png',
        '/images/pickem/dabble.jpg',
      ],
    },

    sections: [],
    hideRoleWidget: true,
    facts: [
      ['Role', 'Product Manager'],
      ['Timeline', '2025'],
      ['First operator', 'Q4 2025'],
      ['Reach', '5 operators by Q1 2026'],
    ],
    hideFloatingTOC: true,
    sectionGap: 100,

    services: [
      'Vision',
      'Roadmap',
      'Commercial Strategy',
      'Multiplier Modelling',
      'Integrations',
      'Design Direction',
    ],

    role: 'Product Manager',
    dateRange: '2025',

    timeline: [
      { phase: 'Research & Concept', date: 'Q1 2024', description: 'Competitive analysis, data feed evaluation, multiplier logic modelling, and product vision defined.', isLive: false },
      { phase: 'Build', date: 'Q2–Q3 2024', description: 'Core product built across microservices architecture. Aggregator integration and settlement engine delivered.', isLive: false },
      { phase: 'First Operator', date: 'Q4 2025', description: 'First operator live. 3-tier commercial model finalised. Integration complexity absorbed.', isLive: false },
      { phase: 'Global Expansion', date: '2026', description: '5 operators live across 5 continents. Market coverage expanded based on operator feedback.', isLive: true },
    ],

    tools: ['Figma', 'Linear', 'Notion', 'Excel', 'OpticOdds', 'Miro', 'Confluence'],

    integrationProcess: {
      label: 'Integration process',
      heading: "Three layers of dependency, one product to deliver",
      columns: [
        "Every operator integration ran through a 3-layer stack: Pick'em, a casino aggregator, and the operator's own platform. Each layer moved at a different speed, held different technical standards, and had different stakeholders. Misalignment at any layer created cascading delays.",
        "Navigating this required a flexible microservice architecture that could absorb inconsistency across operator environments, and constant stakeholder alignment to keep all three parties moving in the same direction. The complexity was known — and managed as a deliberate product constraint rather than a failure of planning.",
      ],
      columnHighlights: ['flexible microservice architecture'],
    },

    productDecisions: {
      items: [
        {
          title: 'Binary mechanic over flexibility',
          body: "Removing odds, markets, and bet types wasn't simplification for its own sake. It was a deliberate decision about who we were building for and what friction was worth keeping.",
        },
        {
          title: '3-layer integration as a feature',
          body: "Routing through the aggregator added complexity but gave operators a faster path to go-live. The integration overhead was a known trade-off made consciously to accelerate commercial reach.",
          highlights: ['accelerate commercial reach.'],
        },
        {
          title: 'Player-first data model',
          body: "Structuring predictions around individual player stats rather than match outcomes was a product decision, not a design one. It determined the data feeds we needed and the markets we could support.",
          highlights: ['data feeds', 'markets we could support'],
        },
        {
          title: 'Own the multiplier model',
          body: "The payout formula was built from scratch rather than lifted from a competitor. Reverse-engineering existing models gave a baseline, then rebuilt to protect operator margins while keeping rewards fair and transparent.",
          highlights: ['payout formula was built from scratch'],
        },
      ],
      videos: ['/videos/cut_basketballselect.mp4', '/videos/cut_betoption.mp4'],
    },

    userExperience: {
      label: 'User experience',
      heading: "Designed to feel like a game, not a bet",
      intro: "Every design decision was made to reduce friction and increase investment. The goal was a product that felt immediately intuitive to someone who had never placed a sports bet in their life.",
      introHighlights: ['immediately intuitive'],
      ideas: [
        {
          title: 'Card-based player selection',
          body: "Players are surfaced as cards rather than rows in a table. Each card leads with the athlete's image and stat line, making the choice feel personal and visual rather than analytical.",
          carousel: [
            '/images/pickem/palmer.png',
            '/images/pickem/never.png',
            '/images/pickem/mitoma.png',
            '/images/pickem/estevao.png',
            '/images/pickem/haal.png',
            '/images/pickem/bruno.png',
            '/images/pickem/hulk.png',
            '/images/pickem/saka.png',
          ],
        },
        {
          title: 'A slip built for every type of player',
          body: "The betslip offers two modes: Flex Play for risk-averse players who want a safety net on their picks, and Power Play for those chasing bigger returns. Rather than a one-size-fits-all slip, the format adapts to how bold the player wants to be, making Pick'em accessible to a much wider audience.",
          highlights: ['Flex Play for risk-averse', 'Power Play for those chasing bigger returns'],
          video: '/videos/cut_bet_placed.mp4',
        },
        {
          title: 'Outcome moments',
          body: "When a leg settles, the feedback is deliberate. A won leg feels different to a lost one. These micro-moments were considered individually because they are what players remember and come back for.",
        },
      ],
    },

    bonus: {
      label: 'Bonus',
      heading: 'A free-to-play acquisition layer',
      body: "Pick'em doubled as an acquisition tool for operators. Deployed in free-to-play mode, it gave operators a zero-friction way to onboard users who weren't ready to deposit, using the prediction mechanic to build familiarity and habit before converting them into real-money players.",
      images: ['/images/pickem/main1.png', '/images/pickem/main3.png'],
    },

    coreIdeas: {
      label: 'Core ideas',
      heading: 'Simplify the bet, amplify the player',
      intro: "The entire product rests on removing complexity without removing engagement. Every core decision traced back to one question: does this make it easier to care about the outcome?",
      ideas: [
        {
          title: 'One question, not a market',
          body: "Traditional sportsbooks ask users to navigate hundreds of markets, odds formats, and bet types. Pick'em reduces the entire decision to a single binary: more or less? Removing that cognitive load was what unlocked a new audience.",
          highlights: ["Pick'em reduces the entire decision to a single binary: more or less?"],
          video: '/videos/cut_footballselect.mp4',
        },
        {
          title: 'Follow the player, not the scoreline',
          body: "Modern sports fans identify with individual athletes far more than with teams or match outcomes. Structuring predictions around player performance stats rather than match results made the product feel native to how that audience already consumes sport.",
          highlights: ['individual athletes far more than with teams or match outcomes'],
          igCards: [
            { handle: 'vinijr',          name: 'Vinicius Jr.',       followers: '60M',  image: '/images/pickem/vini_ig.png' },
            { handle: 'judebellingham',   name: 'Jude Bellingham',    followers: '41.3M', image: '/images/pickem/bellingham_ig.png' },
            { handle: 'bukayosaka87',     name: 'Bukayo Saka',        followers: '7.7M',  image: '/images/pickem/saka_ig.png' },
            { handle: 'leomessi',         name: 'Leo Messi',          followers: '512M',  image: '/images/pickem/messi_ig.png' },
            { handle: 'cristiano',        name: 'Cristiano Ronaldo',  followers: '673M',  image: '/images/pickem/ronaldo_ig.png' },
          ],
        },
        {
          title: 'The multiplier is the mechanic',
          body: "The payout multiplier is what makes a pick feel meaningful. I modelled the formula from scratch, reverse-engineering competitor logic before rebuilding it to protect operator margins while keeping the reward feel fair and transparent to the player.",
          bracketTitle: true,
          bracketNote: 'important for risk management',
        },
      ],
    },

    launch: {
      label: 'The launch',
      heading: "From zero to five continents in under a year",
      columns: [
        "Pick'em went live with its first operator in Q4 2025, less than 12 months after the initial concept. The first integration absorbed the full complexity of the 3-layer architecture and proved the model worked end-to-end.",
        "By Q1 2026, five operators are scheduled to be live across South America, Asia, Europe, and North America.",
      ],
      image: '/images/pickem/pickem-ice.png',
      imageLabel: 'ICE Conference',
    },

    learnings: [
      {
        title: 'Integration complexity compounds',
        body: "A 3-layer dependency (our product, the aggregator, the operator) sounds manageable until each layer moves at a different speed. Every misalignment multiplied. Building in reconciliation checkpoints earlier would have saved weeks.",
      },
      {
        title: 'Multiplier logic is a product decision',
        body: "Getting the maths wrong isn't just a technical failure. It erodes player trust and squeezes operator margins. Owning the model end-to-end, not delegating it, was the right call.",
      },
      {
        title: 'Operators are not interchangeable',
        body: "Each operator brought different fan bases, sport preferences, and technical standards. Assuming one integration pattern would scale across all of them cost us time on every new launch.",
      },
      {
        title: 'Speed to first live beats speed to perfect',
        body: "The first operator taught us more than six months of internal testing ever could. Getting something live and learning from real usage was always the faster path.",
      },
    ],

    // ── Case-study page (CaseStudyLayout) ────────────────────────────────────
    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'Sportsbooks were built for a different era.',
        sub: 'And for a different fan.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Built for desktop', text: 'Most sportsbooks were designed for desktop, not the phone a younger fan actually uses.' },
            { title: 'Built for experienced bettors', text: 'Markets measured in fractional odds assume the player already knows how betting works.' },
            { title: 'Built around teams, not players', text: 'The younger fan who follows LeBron or Messi, rather than a team, was largely ignored.' },
            { title: 'No B2B equivalent', text: 'B2C products had proven a fix, but there was nothing an operator could plug in and own.' },
          ] },
          { type: 'h3', text: 'One "More or Less" choice brings a new audience.' },
          { type: 'p', text: 'B2C disruptors like Underdog Fantasy and PrizePicks had proven the fix: reduce the bet to a single "More or Less" choice and a new audience shows up. No B2B equivalent existed.' },
          { type: 'gallery', height: 72, radius: 16, framed: true, images: ['/images/pickem/underdog.png', '/images/pickem/prizepicks.png', '/images/pickem/pick6.png', '/images/pickem/dabble.jpg'], alts: ['Underdog', 'PrizePicks', 'Pick6', 'Dabble'] },
          { type: 'caption', text: 'The B2C Pick\'em products that proved the model: Underdog, PrizePicks, Pick6 and Dabble.' },
          { type: 'statement', text: 'How might we build a white-label Pick\'em engine that any operator can plug in and own?' },
        ],
      },
      {
        id: 'core-ideas',
        eyebrow: 'Core ideas',
        heading: 'Simplify the bet, amplify the player.',
        blocks: [
          { type: 'p', text: 'Every core decision traced back to one question: does this make it easier to care about the outcome?' },
          { type: 'points', numbered: false, items: [
            { title: 'One question, not a market', text: 'Sportsbooks ask players to navigate hundreds of markets, odds formats and bet types. Pick\'em asks one thing: more or less? Removing that load is what unlocked a new audience.' },
            { title: 'Follow the player, not the scoreline', text: 'Modern fans identify with athletes far more than with teams or results, so predictions are built on player stats.' },
            { title: 'The multiplier is the mechanic', text: 'The payout multiplier is what makes a pick feel meaningful, and it is central to risk management. I modelled it from scratch to protect operator margins while keeping rewards fair and transparent.' },
          ] },
          { type: 'video', src: '/videos/cut_footballselect.mp4', height: 480, alt: 'Picking More or Less on a football player stat' },
          { type: 'caption', text: 'One decision per pick: more or less on a player stat.' },
          { type: 'igcards', cards: [
            { handle: 'vinijr', name: 'Vinicius Jr.', followers: '60M', image: '/images/pickem/vini_ig.png' },
            { handle: 'judebellingham', name: 'Jude Bellingham', followers: '41.3M', image: '/images/pickem/bellingham_ig.png' },
            { handle: 'bukayosaka87', name: 'Bukayo Saka', followers: '7.7M', image: '/images/pickem/saka_ig.png' },
            { handle: 'leomessi', name: 'Leo Messi', followers: '512M', image: '/images/pickem/messi_ig.png' },
            { handle: 'cristiano', name: 'Cristiano Ronaldo', followers: '673M', image: '/images/pickem/ronaldo_ig.png' },
          ] },
          { type: 'caption', text: 'Fans follow players: Ronaldo has 673M Instagram followers, Messi 512M.' },
        ],
      },
      {
        id: 'product-decisions',
        eyebrow: 'Decisions',
        heading: 'Four decisions that defined the product.',
        blocks: [
          { type: 'points', columns: true, cols: 2, items: [
            { title: 'Binary mechanic over flexibility', text: 'Removing odds, markets and bet types was a decision about who we were building for, and which friction was worth keeping.' },
            { title: 'Integrate through the aggregator', text: 'Routing through a casino aggregator added complexity, but gave operators a faster path to go-live. A conscious trade-off for commercial reach.' },
            { title: 'Player-first data model', text: 'Building predictions on player stats, not match outcomes, decided which data feeds we needed and which markets we could support.' },
            { title: 'Own the multiplier model', text: 'Competitor models gave a baseline. We rebuilt the payout formula from scratch to protect operator margins and keep rewards fair.' },
          ] },
          { type: 'video', srcs: ['/videos/cut_basketballselect.mp4', '/videos/cut_betoption.mp4'], height: 440, alt: 'Selecting a basketball player prop and choosing a bet option' },
        ],
      },
      {
        id: 'integration',
        eyebrow: 'Integration',
        heading: 'Three layers of dependency, one product to deliver.',
        sub: 'Scroll to walk it, from the fan down to our product. Hover a box for more.',
        blocks: [
          {
            type: 'map',
            title: 'Integration map',
            subtitle: 'every operator, three layers',
            footer: 'Pick\'em',
            alt: 'Integration map: fans play on the operator\'s platform, which connects to Pick\'em through the casino aggregator.',
            view: [440, 486],
            nodes: [
              { id: 'fans', x: 130, y: 10, w: 180, h: 52, title: 'Fans', sub: 'on the operator\'s site', detail: 'The younger, player-first fan the product was built for.' },
              { id: 'operator', x: 20, y: 112, w: 400, h: 98, title: 'Operator', sub: 'layer 1', items: ['Own platform', 'Own fan base', 'Own technical standards'], detail: 'Every operator came with different technical standards and stakeholders.' },
              { id: 'aggregator', x: 20, y: 262, w: 400, h: 82, title: 'Casino aggregator', sub: 'layer 2 · faster go-live', items: ['Distribution to each operator', 'A quicker route to live'], detail: 'More complexity, but a quicker route to live for each operator.' },
              { id: 'pickem', x: 20, y: 376, w: 400, h: 98, title: 'Pick\'em', sub: 'layer 3 · our product', items: ['Microservice architecture', 'Settlement', 'Multiplier model'], detail: 'Built to absorb the differences between operator environments.' },
            ],
            edges: [
              ['fans', 'operator', 'play'],
              ['operator', 'aggregator', 'integrate'],
              ['aggregator', 'pickem', 'route'],
            ],
            steps: [
              { title: 'Three layers, one product', text: 'Every operator integration ran through three layers, and each moved at a different speed.', focus: ['operator', 'aggregator', 'pickem'] },
              { title: 'The operator', text: 'Fans play on the operator\'s own platform, with its own fan base and technical standards.', focus: ['fans', 'operator'] },
              { title: 'The casino aggregator', text: 'The distribution layer: more complexity, but a quicker route to live for each operator.', focus: ['aggregator'] },
              { title: 'Pick\'em', text: 'Our product: a microservice architecture built to absorb differences between operator environments.', focus: ['pickem'] },
              { title: 'One layer slips, all three slip', text: 'Different standards and stakeholders meant misalignment in one layer delayed the others.', focus: ['operator', 'aggregator', 'pickem'] },
            ],
          },
          { type: 'p', text: 'The complexity was known. We managed it as a deliberate product constraint, with constant stakeholder alignment to keep all three parties moving together.' },
        ],
      },
      {
        id: 'user-experience',
        eyebrow: 'User experience',
        heading: 'Designed to feel like a game, not a bet.',
        blocks: [
          { type: 'p', text: 'The goal was a product that felt immediately intuitive to someone who had never placed a sports bet.' },
          { type: 'points', numbered: false, items: [
            { title: 'Card-based player selection', text: 'Players appear as cards, not rows in a table. Each leads with the athlete\'s image and stat line, so the choice feels personal rather than analytical.' },
            { title: 'A slip for every type of player', text: 'Flex Play gives risk-averse players a safety net; Power Play is for those chasing bigger returns. The slip adapts to how bold the player wants to be.' },
            { title: 'Outcome moments', text: 'A won leg feels different to a lost one. These micro-moments were designed individually, because they are what players remember and come back for.' },
          ] },
          { type: 'gallery', scroll: true, height: 250, gap: 12, images: ['/images/pickem/palmer.png', '/images/pickem/never.png', '/images/pickem/mitoma.png', '/images/pickem/estevao.png', '/images/pickem/haal.png', '/images/pickem/bruno.png', '/images/pickem/hulk.png', '/images/pickem/saka.png'] },
          { type: 'caption', text: 'Player cards lead with the athlete, not the odds. Scroll for more.' },
          { type: 'video', src: '/videos/cut_bet_placed.mp4', height: 480, alt: 'Placing a Pick\'em slip' },
          { type: 'caption', text: 'Placing a slip.' },
        ],
      },
      {
        id: 'free-to-play',
        eyebrow: 'Acquisition',
        heading: 'A free-to-play acquisition layer.',
        blocks: [
          { type: 'p', text: 'In free-to-play mode, Pick\'em gave operators a zero-friction way to onboard users not ready to deposit. The prediction mechanic builds familiarity and habit before converting them into real-money players.' },
          { type: 'gallery', height: 480, gap: 16, radius: 20, images: ['/images/pickem/main1.png', '/images/pickem/main3.png'], alts: ['Pick\'em free-to-play lobby', 'Pick\'em free-to-play slip'] },
        ],
      },
      {
        id: 'launch',
        eyebrow: 'Launch',
        heading: 'From zero to five continents in under a year.',
        blocks: [
          {
            type: 'flow',
            steps: [
              { title: 'Research and concept', text: 'Competitors, data feeds, multiplier model' },
              { title: 'Build', text: 'Microservices, aggregator, settlement' },
              { title: 'First operator', text: 'Q4 2025 · 3-tier commercial model' },
              { title: 'Global expansion', text: '2026 · 5 operators, 5 continents', highlight: true },
            ],
          },
          { type: 'p', text: 'Pick\'em went live with its first operator in Q4 2025, less than 12 months after the initial concept. That first integration absorbed the full complexity of the three layers and proved the model end to end.' },
          { type: 'p', text: 'By Q1 2026, five operators are scheduled to be live across South America, Asia, Europe and North America.' },
          { type: 'img', src: '/images/pickem/pickem-ice.png', alt: 'Pick\'em at the ICE conference', maxWidth: 520 },
          { type: 'caption', text: 'Pick\'em at the ICE conference.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Integration complexity compounds', text: 'Three layers sound manageable until each moves at a different speed. Earlier reconciliation checkpoints would have saved weeks.' },
            { title: 'Multiplier logic is a product decision', text: 'Getting the maths wrong erodes player trust and squeezes operator margins. Owning the model end to end was the right call.' },
            { title: 'Operators are not interchangeable', text: 'Each brought different fans, sports and technical standards. Assuming one integration pattern would scale cost time on every launch.' },
            { title: 'Speed to first live beats speed to perfect', text: 'The first operator taught us more than six months of internal testing could.' },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'sportsbook-rebuild', title: 'Sportsbook Rebuild' },
    nextProject: { slug: 'reveals', title: 'Reveals' },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'reveals',
    accent: '#B23CC8',
    hideFloatingTOC: true,
    hideHeroGrid: true,
    sectionGap: 100,
    hideHeroBanner: true,
    imagesBelowImpact: ['/images/reveals/reveal_1.png', '/images/reveals/reveal_2.png'],
    title: 'Reveals',
    cardSummary: "Gacha rewards for daily logins", // short line under the title on /projects
    description: "Using Gacha mechanics and an AI-powered personalisation loop to build user loyalty and increase daily logins.",
    heroTitle: "Reveals: a daily free-to-play sports game and AI reward engine",
    category: ['B2B', 'AI'],
    season: 'Q1 2026',
    duration: '3 Months',
    featured: false,
    gradient: 'linear-gradient(135deg, #f7971e 0%, #e040fb 100%)',
    cardImage: '/images/reveals/reveals-card.jpg',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'AI', 'Engagement', '2024'],
    heroImage: null,
    heroImages: [],
    heroImagesFit: [],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    heroDescription: "A daily free-to-play pack-opening game that brings Gacha mechanics from mobile gaming to sport. An AI personalisation loop rewards users when they are most likely to churn, building loyalty and daily logins.",
    impactStats: [
      { value: '30%+', label: 'Daily logins' },
      { value: 'AI', label: 'Personalisation layer' },
      { value: '3 Months', label: 'Idea to delivered product' },
    ],

    sections: [],
    hideRoleWidget: true,
    facts: [
      ['Role', 'Product Manager'],
      ['Timeline', 'Q1 2026'],
      ['AI', 'Predictive model, AI agent'],
      ['Launch', 'World Cup 2026'],
    ],

    services: [
      'Vision',
      'Game Design',
      'AI Architecture',
      'Commercial Model',
    ],

    role: 'Product Manager',
    dateRange: 'Q1 2026',

    opportunitySection: {
      label: 'Opportunity',
      heading: "iGaming had acquisition but not retention",
      paragraphs: [
        "In iGaming, acquisition is expensive and loyalty is fragile. Most operators rely on financial incentives — free bets, free spins — to retain users. This attracts bonus hunters rather than genuine fans, inflating Customer Acquisition Costs while doing nothing for long-term Lifetime Value.",
      ],
      wideParagraph: "Mobile gaming had spent years perfecting daily engagement mechanics. Clash of Clans, TCG Pocket, FIFA Ultimate Team — these products had cracked habit formation through variable rewards, scarcity, and personalisation. Almost none of this thinking had crossed over into sports betting.",
      pullQuote: {
        text: "Up to 40% of users disappear after their first session, long before any real value is captured.",
        source: "InData Labs, Sports Betting Churn Study",
      },
      highlights: ['variable rewards, scarcity, and personalisation', 'acquisition is expensive and loyalty is fragile'],
      images: ['/images/reveals/lootbox.jpg'],
      imageBelow: true,
      imageLabel: 'Lootboxes: a core mechanic behind free-to-play games',
      bonusWidgets: [
        { brand: 'BETFRED', brandStyle: { background: '#E30613', color: '#fff', fontWeight: 800, fontSize: 11, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.04em' }, bg: 'linear-gradient(135deg, #003087 0%, #001a4d 100%)', offer: '£50 in Free Bets', sub: 'when you bet £10' },
        { brand: 'sky bet', brandStyle: { background: '#0070CC', color: '#fff', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 4 }, bg: 'linear-gradient(135deg, #0052CC 0%, #00338a 100%)', offer: 'Get £50 in Free Bets', sub: 'New Customer Offers' },
        { brand: 'bet365', brandStyle: { background: '#027B5B', color: '#FFD700', fontWeight: 800, fontSize: 11, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.02em' }, bg: 'linear-gradient(135deg, #1a3d2b 0%, #0a1f16 100%)', offer: 'Bet £10 Get £50', sub: 'in Bonus Bets' },
        { brand: 'Livescore', brandStyle: { background: 'transparent', color: '#FF6900', fontWeight: 800, fontSize: 12, padding: '0', borderRadius: 0, letterSpacing: '0.02em' }, bg: 'linear-gradient(135deg, #1a1a2e 0%, #0d0d1a 100%)', offer: 'Bet £10 Get £30', sub: 'Free Bet for New Customers' },
      ],
    },

    gameSection: {
      label: 'The product',
      heading: 'A pack-opening mechanic built around live sport',
      intro: '',
      video: '/videos/reveals.webm',
      steps: [
        { label: 'Monday to Friday', title: 'A new Reveal every day', body: "Each weekday a fresh player card becomes available to open. The 24-hour window is deliberate — miss a day and it's gone." },
        { label: 'Open the Reveal', title: "You don't know who you're getting", body: "Players are hidden until the moment of reveal. A Haaland is rare. A Tarkowski is common. The mystery is the mechanic." },
        { label: 'The weekend', title: 'Your player plays', body: "If your revealed player hits their target stat — goals, assists, points — over the weekend, you win a reward." },
        { label: 'Monday', title: 'Collect and repeat', body: "Rewards land at the start of the week. A new set of Reveals opens. The cycle starts again." },
      ],
      aiNote: {
        heading: 'The AI feedback loop',
        intro: 'The Reveal experience is the hook. Beneath it, an AI layer makes the product commercially intelligent.',
        steps: [
          { title: 'User profiling', body: 'A predictive model profiles users early in their lifecycle, identifying signals of high-value or bonus-abusive behaviour.' },
          { title: 'Dynamic player selection', body: 'An AI agent adjusts the potential players a user can return -- balancing individual engagement likelihood against operator-defined KPI targets and financial caps.' },
          { title: 'Continuous optimisation', body: 'The system adjusts week-on-week, continuously closing the gap between actual and target outcomes.' },
        ],
      },
    },

    whyItWorks: {
      label: 'Why it works',
      heading: 'Built around how habits actually form',
      preQuote: "Reveals works because it is built on psychological triggers that are deeply embedded in how people form habits. These are the mechanisms behind every habit-forming product that has ever achieved genuine daily engagement. Nir Eyal documents exactly this in Hooked, and his framework serves as evidence for why these triggers work, not the source of them.",
    preQuoteLinks: [{ text: 'Hooked', url: 'https://www.amazon.co.uk/Hooked-How-Build-Habit-Forming-Products/dp/1591847788' }],
    preQuoteHighlights: ['psychological triggers'],
    quote: "A habit is when not doing an action causes a bit of pain.",
      quoteAttribution: "Nir Eyal, Hooked",
    quoteAttributionUrl: "https://www.amazon.co.uk/Hooked-How-Build-Habit-Forming-Products/dp/1591847788",
    quoteAttributionLinkText: "Hooked",
      intro: "",
      principles: [
        { stage: 'Trigger', title: 'External becomes internal', body: "A new pick drops at the same time every weekday. A push notification is the initial pull. Over time the internal trigger takes over. The habit becomes checking Reveals at 17:00, not responding to a reminder.", highlights: ['internal trigger takes over'] },
        { stage: 'Action', title: 'Zero barrier to entry', body: "Free to play. No deposit. No odds to understand. The action is as frictionless as possible: a single tap to reveal. Exactly as Hooked prescribes.", highlights: ['a single tap to reveal'] },
        { stage: 'Variable reward', title: "You don't know who you're getting", body: "The player reveal is inherently unpredictable. A rare player feels like winning the lottery. This variability is the core driver of compulsive re-engagement across every habit-forming product.", highlights: ['unpredictable'] },
        { stage: 'Scarcity', title: 'Miss it and it is gone', body: "Each Reveal is only available for 24 hours. The window is deliberate. It creates urgency that passive products simply cannot manufacture. Users return not out of habit alone but because not returning has a cost.", highlights: ['available for 24 hours'] },
        { stage: 'Investment', title: 'Anticipation compounds across the week', body: "Users build a squad of revealed players over five days. The more picks they have, the more they care about the weekend, and the more certain they are to return on Monday." },
      ],
    },

    userExperience: {
      label: 'User experience',
      heading: "Designed to feel like a game, not a betting product",
      intro: "From the reveal animation and card visual language to the reward feedback moments that follow a weekend result the goal was to make something immediately familiar to anyone who had ever opened a pack in a mobile game, while remaining native to a sports betting context.",
      introHighlights: ['immediately familiar to anyone who had ever opened a pack in a mobile game'],
      introSub: "The reveal animation is designed to feel like unpacking a collectible. For anyone who grew up opening FIFA Ultimate Team packs, the mental model is instant — that same mix of anticipation and not knowing what you are about to get.",
      introImages: ['/images/reveals/reveals_3.png'],
    introImageCards: [],
      ideas: [],
    },

    launch: {
      label: 'The launch',
      heading: 'Early signals and a World Cup window.',
      columns: [
        { text: "With the first operator now live, early results are promising. The clearest signal is user activity spiking in the window just before a new Reveal drops each weekday — exactly the anticipation behaviour the habit loop was designed to produce. Daily login rate is trending upward, and the pattern is consistent enough to suggest the mechanic is forming the routine we intended.", highlights: ['user activity spiking', 'just before a new Reveal drops'] },
        { text: "Two further operators go live in time for the FIFA World Cup — the highest-traffic window in the sports calendar. By continuously monitoring user activity and game interaction, we will keep optimising the habit loop and tuning the AI model to stay aligned with each operator's KPI targets as volume scales." },
      ],
    },

    learnings: [
      {
        title: 'Prototype earlier',
        body: "Securing internal buy-in was harder than building the product. Describing pack-opening mechanics for football predictions in a meeting room is harder than showing it. A faster path to something visual would have compressed the approval timeline significantly.",
      },
      {
        title: 'Cross-industry research compounds',
        body: "The idea came entirely from outside iGaming — from mobile gaming, TCG mechanics, and Nir Eyal's Hooked. The biggest product insights here were borrowed, not invented. Looking outside the category first is almost always worth it.",
      },
      {
        title: 'Commercial intelligence from day one',
        body: "Building the AI feedback loop as a core layer — not a bolt-on — meant the commercial model was part of the design from the start. Operator KPI guardrails built in early cost far less than retrofitting them later.",
      },
      {
        title: 'Speed to something real',
        body: "Went from idea to delivered product in under three months. The first operator integration taught more than months of internal review ever would. Getting something live and learning from real usage is always the faster path.",
      },
    ],

    durationMonths: 3,
    durationDescription: 'Idea to delivered product in under three months. First operator going live.',
    dateRange: 'Q1 2026',

    timeline: [
      { phase: 'Research & Concept', date: 'Q4 2025', description: 'Cross-industry research into mobile gaming mechanics. Gap in iGaming identified. Internal concept signed off.', isLive: false },
      { phase: 'Mechanics & Design', date: 'Q4 2025', description: 'Game mechanic, tiered reward structure, daily cadence, and sport-agnostic engine designed.', isLive: false },
      { phase: 'AI Layer & Build', date: 'Q4 2025–Q1 2026', description: 'Gemini Pro personalisation loop built. User profiling, operator guardrails, and dynamic player selection delivered.', isLive: false },
      { phase: 'First Operator', date: 'Q1 2026', description: 'Commercial model finalised. First operator integration underway. Live shortly.', isLive: true },
    ],

    tools: ['Gemini', 'Figma', 'Linear', 'Notion', 'Miro', 'Python'],

    // ── Case-study page (CaseStudyLayout) ────────────────────────────────────
    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'iGaming had acquisition but not retention.',
        sub: 'In iGaming, acquisition is expensive and loyalty is fragile.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Retention means paying users', text: 'Most operators retain users with free bets and free spins.' },
            { title: 'It attracts bonus hunters', text: 'Those offers bring in bonus hunters rather than fans: acquisition costs go up and lifetime value does not.' },
          ] },
          { type: 'offers', items: [
            { brand: 'BETFRED', brandStyle: { background: '#E30613', color: '#fff', fontWeight: 800, fontSize: 11, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.04em' }, bg: 'linear-gradient(135deg, #003087 0%, #001a4d 100%)', offer: '£50 in Free Bets', sub: 'when you bet £10' },
            { brand: 'sky bet', brandStyle: { background: '#0070CC', color: '#fff', fontWeight: 700, fontSize: 11, padding: '2px 8px', borderRadius: 4 }, bg: 'linear-gradient(135deg, #0052CC 0%, #00338a 100%)', offer: 'Get £50 in Free Bets', sub: 'New Customer Offers' },
            { brand: 'bet365', brandStyle: { background: '#027B5B', color: '#FFD700', fontWeight: 800, fontSize: 11, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.02em' }, bg: 'linear-gradient(135deg, #1a3d2b 0%, #0a1f16 100%)', offer: 'Bet £10 Get £50', sub: 'in Bonus Bets' },
            { brand: 'Livescore', brandStyle: { background: 'transparent', color: '#FF6900', fontWeight: 800, fontSize: 12, padding: '0', borderRadius: 0, letterSpacing: '0.02em' }, bg: 'linear-gradient(135deg, #1a1a2e 0%, #0d0d1a 100%)', offer: 'Bet £10 Get £30', sub: 'Free Bet for New Customers' },
          ] },
          { type: 'caption', text: 'The default retention tool: money-back offers that attract bonus hunters.' },
          { type: 'quote', text: 'Up to 40% of users disappear after their first session, long before any real value is captured.', source: 'InData Labs, Sports Betting Churn Study' },
          { type: 'h3', text: 'Mobile gaming had already cracked the daily habit.' },
          { type: 'p', text: 'Mobile gaming had spent years perfecting daily engagement. Clash of Clans, TCG Pocket and FIFA Ultimate Team cracked habit formation through variable rewards, scarcity and personalisation. Almost none of it had crossed into sports betting.' },
          { type: 'img', src: '/images/reveals/lootbox.jpg', alt: 'Lootboxes in free-to-play games', maxWidth: 640 },
          { type: 'caption', text: 'Lootboxes: a core mechanic behind free-to-play games.' },
          { type: 'statement', text: 'How might we bring mobile gaming\'s daily habit loop to sports, without paying users to come back?' },
        ],
      },
      {
        id: 'the-product',
        eyebrow: 'Product',
        heading: 'A pack-opening game built around live sport.',
        blocks: [
          { type: 'p', text: 'Every weekday a new player card is hidden in a Reveal. Open it, and if your player hits their stat at the weekend, you win.' },
          {
            type: 'flow',
            steps: [
              { who: 'Monday to Friday', title: 'A new Reveal every day', text: 'Gone after 24 hours' },
              { who: 'Open it', title: 'A hidden player', text: 'Haaland is rare, Tarkowski common' },
              { who: 'The weekend', title: 'Your player plays', text: 'Hit the stat, win a reward', highlight: true },
              { who: 'Monday', title: 'Collect and repeat', text: 'Rewards land, new Reveals open' },
            ],
          },
          { type: 'gallery', height: 460, gap: 16, radius: 20, images: ['/images/reveals/reveal_1.png', '/images/reveals/reveal_2.png'], alts: ['Opening a Reveal', 'A revealed player card'] },
          { type: 'h3', text: 'The AI feedback loop' },
          { type: 'p', text: 'The Reveal is the hook. Underneath, an AI layer makes the product commercially intelligent.' },
          { type: 'parts', items: [
            { icon: 'screen', title: 'User profiling', lead: 'A predictive model spots high-value or bonus-abusive behaviour early in a user\'s lifecycle.' },
            { icon: 'braces', title: 'Dynamic player selection', tag: 'AI agent', lead: 'Adjusts which players a user can reveal, balancing engagement against operator KPI targets and financial caps.' },
            { icon: 'sliders', title: 'Continuous optimisation', lead: 'Re-tunes week on week, closing the gap between actual and target outcomes.' },
          ] },
        ],
      },
      {
        id: 'why-it-works',
        eyebrow: 'Why it works',
        heading: 'Built around how habits actually form.',
        blocks: [
          { type: 'p', text: 'Reveals uses the psychological triggers behind every habit-forming product. Nir Eyal documents them in Hooked; his framework is evidence for why they work, not the source of them.' },
          { type: 'quote', text: 'A habit is when not doing an action causes a bit of pain.', source: 'Nir Eyal, Hooked', url: 'https://www.amazon.co.uk/Hooked-How-Build-Habit-Forming-Products/dp/1591847788' },
          { type: 'points', numbered: false, items: [
            { label: 'Trigger', title: 'External becomes internal', text: 'A new pick drops at the same time every weekday. A push notification starts it; over time the habit is checking Reveals at 17:00, not answering a reminder.' },
            { label: 'Action', title: 'Zero barrier to entry', text: 'Free to play, no deposit, no odds to understand. One tap to reveal.' },
            { label: 'Variable reward', title: 'You don\'t know who you\'re getting', text: 'A rare player feels like winning the lottery. That unpredictability drives re-engagement in every habit-forming product.' },
            { label: 'Scarcity', title: 'Miss it and it is gone', text: 'Each Reveal lasts 24 hours. Users return not just out of habit, but because not returning has a cost.' },
            { label: 'Investment', title: 'Anticipation compounds across the week', text: 'Users build a squad over five days. The more picks they hold, the more they care about the weekend, and the surer they are to return on Monday.' },
          ] },
        ],
      },
      {
        id: 'user-experience',
        eyebrow: 'User experience',
        heading: 'Designed to feel like a game, not a betting product.',
        blocks: [
          { type: 'p', text: 'From the reveal animation to the card design and the reward moments after a weekend result, the aim was something instantly familiar to anyone who has opened a pack in a mobile game, while staying native to sport.' },
          { type: 'p', text: 'The reveal is built to feel like unpacking a collectible. For anyone who grew up opening FIFA Ultimate Team packs, the mental model is instant: anticipation, and not knowing what you will get.' },
          { type: 'video', src: '/videos/reveals.webm', height: 480, crop: { frameW: 1280, x: 486, y: 64, w: 308, h: 648, radius: 52 }, alt: 'The Reveals pack-opening animation' },
          { type: 'caption', text: 'The reveal animation.' },
          { type: 'img', src: '/images/reveals/reveals_3.png', alt: 'Reveals card designs', maxWidth: 640, zoom: false },
        ],
      },
      {
        id: 'launch',
        eyebrow: 'Launch',
        heading: 'Early signals and a World Cup window.',
        blocks: [
          {
            type: 'flow',
            steps: [
              { title: 'Research and concept', text: 'Q4 2025 · Mobile gaming mechanics' },
              { title: 'Mechanics and design', text: 'Q4 2025 · Rewards, daily cadence' },
              { title: 'AI layer and build', text: 'Q4 2025–Q1 2026 · Gemini Pro loop' },
              { title: 'First operator', text: 'Q1 2026 · Live', highlight: true },
            ],
          },
          { type: 'p', text: 'With the first operator live, early results are promising. The clearest signal is activity spiking just before each weekday\'s Reveal drops: the anticipation the habit loop was designed to create. Daily logins are trending upward.' },
          { type: 'p', text: 'Two more operators go live for the FIFA World Cup, the highest-traffic window in the sports calendar. We will keep tuning the habit loop and the AI model to each operator\'s KPI targets as volume grows.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Prototype earlier', text: 'Internal buy-in was harder than the build. Pack-opening for football predictions is easier to show than describe; something visual sooner would have shortened approval.' },
            { title: 'Cross-industry research compounds', text: 'The idea came from mobile gaming, TCG mechanics and Hooked. The biggest insights were borrowed, not invented.' },
            { title: 'Commercial intelligence from day one', text: 'Building the AI loop as a core layer put the commercial model in the design from the start. Early KPI guardrails cost far less than retrofitting them.' },
            { title: 'Speed to something real', text: 'Idea to delivered product in under three months. The first operator taught more than months of internal review would have.' },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'pickem', title: "Pick'em" },
    nextProject: { slug: 'predict-6', title: 'Predict 6' },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'predict-6',
    accent: '#0E8077',
    hideHeroBanner: true,
    imagesBelowImpact: ['/images/predict6/p6_1.png', '/images/predict6/p6_2.png'],
    hideFloatingTOC: true,
    sectionGap: 100,
    title: 'Predict 6',
    cardSummary: "Free weekly score predictions", // short line under the title on /projects
    heroTitle: 'Predict 6: a free-to-play weekly jackpot for any operator',
    description: "Driving mass-market acquisition through the 'Dream Outcome' and zero-friction weekly score prediction.",
    category: ['B2B', 'Zero-to-One'],
    season: 'Q1 2026',
    duration: '2 Months',
    featured: false,
    gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    cardImage: '/images/predict6/predict6-card.jpg',
    heroCover: '/images/predict6/predict6-thumb2.png',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['B2B', 'Acquisition', '2025'],
    heroImage: null,
    heroImages: [
      '/images/predict6/p6_1.png',
      '/images/predict6/p6_2.png',
    ],
    heroImagesFit: ['contain', 'contain'],
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    tldrBullets: [],

    heroDescription: "A free-to-play weekly score predictor with a £250,000+ jackpot, built to drive mass-market acquisition through the 'Dream Outcome' and zero-friction play.",

    impactStats: [
      { value: '£250K+', label: 'Weekly jackpot' },
      { value: '2 Months', label: 'Concept to delivered' },
      { value: '3', label: 'Operators lined up' },
      { value: '<1 min', label: 'To play' },
    ],

    opportunitySection: {
      label: 'Opportunity',
      heading: "The biggest sportsbooks had free-to-play. Everyone else didn't.",
      paragraphs: [
        "Sportsbooks lose potential users at the registration stage. Deposit bonuses only work on users already willing to put money in — the hesitant majority never make it past the deposit screen. Operators spend heavily to acquire curious users, then lose them before capturing any value.",
        "There were many operators who had already proven the model: a free-to-play jackpot product builds large, loyal weekly audiences. Predict 6 was built to give our existing operators the same proven format natively — without the dependency on a third party.",
      ],
      highlights: ['spend heavily to acquire curious users, then lose them before capturing any value.'],
      images: ['/images/predict6/sky6.jpg', '/images/predict6/livescore6.png', '/images/predict6/uel_6.jpg', '/images/predict6/goal_6.jpg'],
    },

    coreIdeas: {
      label: 'The product',
      heading: 'Simple enough to complete in under a minute',
      intro: "Remove every possible reason not to play. No odds. No deposit. No expertise required. Just one question: what do you think the score will be?",
      ideas: [
        {
          title: 'A fixed weekly cycle',
          body: "Predict 6 runs on a fixed weekly cycle aligned to Premier League fixtures. Users select exact scores for six matches, submit before kick-off, and win if their predictions are correct — with a £250,000 jackpot designed to be newsworthy and shareable. The simplicity is the product.",
          highlights: ['simplicity is the product'],
        },
        {
          title: 'The upsell: an enhancement, not a gate',
          body: "The upsell prompt appears after submission, surfacing recommended casino games and offers based on the user's profile. The sequencing is deliberate: earn trust first, convert second.",
          highlights: ['recommended casino games and offers'],
        },
        {
          title: 'Built to be owned',
          body: "Predict 6 is a white-label B2B product. Operator partners get a proven acquisition mechanic they can brand, configure, and launch without building from scratch or depending on a third-party platform.",
          highlights: ['white-label B2B product'],
        },
      ],
    },

    launch: {
      label: 'The launch',
      heading: 'Three operators lined up for the new season.',
      columns: [
        { text: "Predict 6 goes live with three operator partners at the start of the Premier League season — the natural moment to launch a product built around weekly fixtures. The season gives us a sustained window of real-world engagement to see how the mechanic performs with live audiences." },
        { text: "The tracking infrastructure is in place from day one. Weekly Active Users, submission rates, upsell conversion, and retention across the season are all instrumented and ready to measure. The data will tell us what works and where to take the product next.", underlines: ['Weekly Active Users', 'submission rates', 'upsell conversion', 'retention'] },
      ],
    },

    sections: [],

    learnings: [
      {
        title: 'Simplicity is the hardest design problem',
        body: "Every unnecessary step is a reason not to play. Getting Predict 6 to a product any casual fan could complete in under a minute required removing things that felt useful but added friction. Less was always more.",
      },
      {
        title: 'Sequence the upsell correctly',
        body: "Showing the deposit prompt before the user had experienced the product would have killed conversion. Putting it after submission — once they already had skin in the game — made it feel natural. The order matters as much as the offer.",
      },
      {
        title: 'Cross-industry research pays off',
        body: "The product was informed entirely by what Sky and BetVictor had already proven worked. Looking at what large B2C operators do well and packaging it for the B2B market is a repeatable product strategy.",
      },
    ],

    hideRoleWidget: true,
    facts: [
      ['Role', 'Product Manager'],
      ['Timeline', 'Q1 2026'],
      ['Jackpot', '£250,000'],
      ['Launch', '3 operators'],
    ],
    role: 'Product Manager',
    roleDescription: 'Researched the competitive landscape, designed the game mechanics and upsell funnel, built the commercial model, and led operator positioning.',

    durationMonths: 2,
    durationDescription: 'Concept to delivered product in under two months. Operator pitches underway.',
    dateRange: 'Q1 2026',

    timeline: [
      { phase: 'Research', date: 'Jan 2025', description: "Competitive analysis of Sky Super 6 and BetVictor's 6 Goals. White-label gap confirmed.", isLive: false },
      { phase: 'Design', date: 'Feb 2025', description: 'Game mechanic, weekly cycle, tiered reward structure, and upsell funnel designed.', isLive: false },
      { phase: 'Build', date: 'Feb – Mar 2025', description: 'Product built and delivered. Jackpot underwriting model and commercial tiers finalised.', isLive: false },
      { phase: 'Pitching', date: 'Q2 2025', description: 'Operator conversations underway. First integration pending.', isLive: true },
    ],

    tools: ['Figma', 'Linear', 'Notion', 'Miro'],

    // ── Case-study page (CaseStudyLayout) ────────────────────────────────────
    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'Curious users never got past the deposit screen.',
        sub: 'Sportsbooks lose potential users at registration.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Bonuses only reach payers', text: 'Deposit bonuses only work on people already willing to pay.' },
            { title: 'The hesitant majority drop off', text: 'Most curious users never get past the deposit screen.' },
            { title: 'Acquisition spend is wasted', text: 'Operators spend heavily to acquire curious users, then lose them before capturing any value.' },
          ] },
          { type: 'h3', text: 'The biggest sportsbooks had free-to-play. Everyone else didn\'t.' },
          { type: 'p', text: 'Large operators had already proven the fix: a free-to-play jackpot game builds big, loyal weekly audiences. Our operators had no way to offer one without depending on a third party.' },
          { type: 'gallery', height: 150, gap: 12, radius: 14, framed: true, images: ['/images/predict6/sky6.jpg', '/images/predict6/livescore6.png', '/images/predict6/uel_6.jpg', '/images/predict6/goal_6.jpg'], alts: ['Sky Super 6', 'LiveScore 6', 'UEFA Europa League predictor', 'A 6 Goals predictor'] },
          { type: 'caption', text: 'Free-to-play score predictors from large B2C operators.' },
          { type: 'statement', text: 'How might we give every operator a free-to-play jackpot game they own, without a third party?' },
        ],
      },
      {
        id: 'the-product',
        eyebrow: 'Product',
        heading: 'Simple enough to complete in under a minute.',
        blocks: [
          { type: 'p', text: 'Remove every reason not to play. No odds, no deposit, no expertise. One question: what will the score be?' },
          {
            type: 'flow',
            steps: [
              { who: 'Each week', title: 'Six matches', text: 'Premier League fixtures' },
              { who: 'Before kick-off', title: 'Predict the scores', text: 'Exact score for each' },
              { who: 'After submitting', title: 'Personal offers', text: 'Recommended games and offers' },
              { who: 'Full time', title: 'Six correct wins', text: '£250,000 jackpot', highlight: true },
            ],
          },
          { type: 'gallery', height: 460, gap: 16, radius: 20, images: ['/images/predict6/p6_1.png', '/images/predict6/p6_2.png'], alts: ['Predict 6: choosing scores', 'Predict 6: submitted predictions'] },
          { type: 'points', numbered: false, items: [
            { title: 'A fixed weekly cycle', text: 'Six Premier League matches, exact scores, submitted before kick-off. The £250,000 jackpot is designed to be newsworthy and shareable. The simplicity is the product.' },
            { title: 'The upsell is an enhancement, not a gate', text: 'Recommended casino games and offers appear after submission, based on the user\'s profile. Earn trust first, convert second.' },
            { title: 'Built to be owned', text: 'A white-label B2B product. Operators get a proven acquisition mechanic they can brand, configure and launch without building it or relying on a third party.' },
          ] },
        ],
      },
      {
        id: 'launch',
        eyebrow: 'Launch',
        heading: 'Three operators lined up for the new season.',
        blocks: [
          {
            type: 'flow',
            steps: [
              { title: 'Research', text: 'Sky Super 6, BetVictor 6 Goals' },
              { title: 'Design', text: 'Mechanic, rewards, upsell funnel' },
              { title: 'Build', text: 'Product, jackpot underwriting, tiers' },
              { title: 'Launch', text: 'Three operators, new season', highlight: true },
            ],
          },
          { type: 'p', text: 'Predict 6 goes live with three operators at the start of the Premier League season, the natural moment for a game built on weekly fixtures. The season gives a sustained window to see how it performs with real audiences.' },
          { type: 'p', text: 'Tracking is in place from day one:' },
          { type: 'points', columns: true, cols: 4, items: [
            { title: 'Weekly active users', text: 'Is the audience growing?' },
            { title: 'Submission rate', text: 'Do visitors complete a slip?' },
            { title: 'Upsell conversion', text: 'Do players take an offer?' },
            { title: 'Season retention', text: 'Do they come back each week?' },
          ] },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Simplicity is the hardest design problem', text: 'Every extra step is a reason not to play. Getting to under a minute meant removing things that felt useful but added friction.' },
            { title: 'Sequence the upsell', text: 'A deposit prompt before players had tried the game would have killed conversion. After submission, with skin in the game, it felt natural. The order matters as much as the offer.' },
            { title: 'Borrow what B2C has proven', text: 'Sky and BetVictor had already shown what works. Packaging proven B2C mechanics for B2B is a repeatable product strategy.' },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'reveals', title: 'Reveals' },
    nextProject: { slug: 'sigap-reporting', title: 'SIGAP Reporting' },
  },

  {
    // ── Bento grid fields ────────────────────────────────────────────────────
    slug: 'sigap-reporting',
    accent: '#0B7A3B',
    hideHeroBanner: true,
    hideFloatingTOC: true,
    title: 'SIGAP Reporting',
    cardSummary: "Automated reporting for Brazil", // short line under the title on /projects
    heroTitle: "SIGAP Reporting: automated compliance for Brazil's betting deadline",
    description: 'Automated regulatory reporting bridge for Brazil\'s 2025 betting compliance deadline.',
    category: ['B2B', 'Compliance'],
    season: 'Q4 2024',
    duration: '4 Months',
    featured: false,
    gradient: 'linear-gradient(135deg, #009c3b 0%, #002776 100%)',
    cardImage: '/images/sigap/sigap-reporting-card.jpg',

    // ── Slug page fields ─────────────────────────────────────────────────────
    tags: ['Compliance', 'B2B', '2024'],
    heroImage: null,
    heroImages: [],
    hideHeroGrid: true,
    polaroidImages: [],
    images: [],
    beforeAfterImages: [],

    tldrBullets: [],

    heroDescription: "An automated 24/7 regulatory reporting bridge that achieved 100% daily submission acceptance for Brazil's 2025 betting compliance deadline.",

    impactStats: [
      { value: '0', label: 'Compliance failures' },
      { value: '4 Months', label: 'Concept to live' },
      { value: '100%', label: 'Daily submissions accepted' },
    ],

    opportunitySection: {
      label: 'Scope',
      heading: "Brazil's market had scale but no compliance infrastructure",
      paragraphs: [
        "Before 2025, Brazil's betting market operated in a legal grey area. Without centralised oversight, billions in tax revenue were lost to offshore operators, problem gamblers could move freely between platforms, and the industry had no standardised framework for detecting financial crime.",
        "Brazil's 2025 regulatory deadline created a forcing function. Operators who could not demonstrate full compliance with the SPA risked losing their licence entirely. The opportunity was to build a robust, automated reporting pipeline that made compliance seamless rather than a recurring operational burden.",
      ],
      highlights: ['non-negotiable government deadline', 'compliance seamless'],
    },

    coreIdeas: {
      label: 'The solution',
      heading: 'A fully automated compliance pipeline',
      intro: "The core question: how do you guarantee first-attempt acceptance by the SIGAP validator, at scale, every single day, without manual intervention?",
      ideas: [
        {
          title: 'Pre-submission reconciliation',
          body: "A reconciliation layer audits every player balance, bet, and payout before any file leaves the operator's server. Nothing transmits until the data is clean.",
          highlights: ['audits every player balance, bet, and payout'],
        },
        {
          title: '24/7 reporting cycle',
          body: "Secure JSON/XML transmission feeds directly into SIGAP's Data Transmission Engine, with a real-time feedback loop that monitors acceptance status and triggers instant alerts on any rejection.",
          highlights: ['real-time feedback loop'],
        },
        {
          title: 'Built for Brazilian market scale',
          body: "Stress tested under simulated daily record volumes to ensure the transmission engine could handle the full scale of the market without throttling ahead of the live deadline.",
        },
        {
          title: 'Full PIX audit trail',
          body: "Every transaction is tracked against the PIX financial audit trail required by regulators, ensuring complete traceability from wager to payout across all operator accounts.",
          highlights: ['PIX financial audit trail'],
        },
      ],
    },

    launch: {
      label: 'The outcome',
      heading: 'Zero compliance incidents.',
      columns: [
        { text: "The pipeline went live in December 2024 ahead of the regulatory deadline. Daily SIGAP submissions have been consistently accepted, maintaining the operator's .bet.br licensed status in Brazil's newly regulated market." },
        { text: "Full PIX audit coverage was achieved across all transactions, contributing to Brazil's R$9 billion tax revenue pool and replacing grey area reporting with a fully automated, reconciled compliance service that ensures long-term business continuity in the market." },
      ],
    },

    sections: [],

    learnings: [
      {
        title: 'Compliance as product',
        body: "Treating the regulatory deadline as a product launch — with a spec, a build, and a go-live — was the right mental model. Compliance work fails when it is treated as an afterthought.",
      },
      {
        title: 'Reconciliation before transmission',
        body: "The pre-submission audit layer was the most important architectural decision. First-attempt acceptance depends entirely on the quality of data going in, not on error recovery after the fact.",
      },
      {
        title: 'Cross-discipline ownership',
        body: "Owning delivery across data engineers and compliance specialists required being fluent in both domains. A PM who can read a schema and understand a legal obligation closes the gap faster than one who cannot.",
      },
    ],

    hideRoleWidget: true,
    facts: [
      ['Role', 'Product Manager'],
      ['Timeline', 'Jul–Oct 2024'],
      ['Market', 'Brazil (.bet.br)'],
      ['Result', '100% daily acceptance'],
    ],
    role: 'Product Manager',
    roleDescription: 'Led product and technical delivery of the SIGAP compliance integration.',

    durationMonths: 4,
    durationDescription: 'Sprint-to-compliance delivery against a non-negotiable government deadline.',
    dateRange: 'Q3 2024 → Q4 2024',

    timeline: [
      { phase: 'Scoping', date: 'Jul – Aug 2024', description: 'SPA schema analysis, compliance mapping, and reconciliation logic design with compliance specialists.', isLive: false },
      { phase: 'Build', date: 'Sep 2024', description: 'Scheduling engine, reconciliation layer, API integration, and validation feedback loop built in parallel.', isLive: false },
      { phase: 'Stress Testing', date: 'Oct 2024', description: 'Full-volume simulation of daily records. Schema variants validated against SIGAP in staging.', isLive: false },
      { phase: 'Live', date: 'Nov 2024', description: '100% daily acceptance rate. Operator .bet.br status confirmed. Zero compliance incidents.', isLive: true },
    ],

    tools: ['Python', 'Linear', 'Notion', 'Confluence', 'JSON/XML', 'SIGAP API'],

    // ── Case-study page (CaseStudyLayout) ────────────────────────────────────
    articleSections: [
      {
        id: 'the-problem',
        eyebrow: 'Problem',
        heading: 'Brazil\'s market had scale but no compliance infrastructure.',
        sub: 'Before 2025, Brazil\'s betting market operated in a legal grey area.',
        blocks: [
          { type: 'problems', items: [
            { title: 'Revenue went offshore', text: 'Billions in tax revenue went to offshore operators.' },
            { title: 'Problem gamblers moved freely', text: 'Nothing stopped problem gamblers moving between platforms.' },
            { title: 'Financial crime went undetected', text: 'There was no standard way to detect financial crime.' },
            { title: 'A licence on the line', text: 'From the 2025 deadline, operators who could not show full compliance with the SPA risked losing their licence.' },
          ] },
          { type: 'h3', text: 'Make compliance routine, not a recurring burden.' },
          { type: 'p', text: 'I led product and technical delivery of the SIGAP integration: an automated reporting pipeline that made compliance routine rather than a recurring burden.' },
          { type: 'statement', text: 'How do you guarantee first-attempt acceptance by the SIGAP validator, at scale, every day, without manual intervention?' },
        ],
      },
      {
        id: 'the-solution',
        eyebrow: 'Solution',
        heading: 'A fully automated compliance pipeline.',
        blocks: [
          { type: 'p', text: 'Nothing leaves the operator\'s server until it has been reconciled, and every submission is watched until SIGAP accepts it.' },
          {
            type: 'flow',
            steps: [
              { title: 'Operator data', text: 'Balances, bets, payouts' },
              { title: 'Reconciliation', text: 'Audited before sending', highlight: true },
              { title: 'Transmission', text: 'Secure JSON/XML, 24/7' },
              { title: 'SIGAP validator', text: 'Data Transmission Engine' },
              { title: 'Monitoring', text: 'Instant alert on rejection' },
            ],
          },
          { type: 'points', columns: true, cols: 2, items: [
            { title: 'Pre-submission reconciliation', text: 'Every player balance, bet and payout is audited before a file is sent. Nothing transmits until the data is clean.' },
            { title: '24/7 reporting cycle', text: 'Secure transmission into SIGAP, with a real-time loop that tracks acceptance and alerts on any rejection.' },
            { title: 'Built for Brazilian scale', text: 'Stress tested at simulated daily record volumes, so the engine would not throttle once the deadline hit.' },
            { title: 'Full PIX audit trail', text: 'Every transaction is traced against the PIX audit trail regulators require, from wager to payout.' },
          ] },
        ],
      },
      {
        id: 'delivery',
        eyebrow: 'Delivery',
        heading: 'Four months against a fixed government deadline.',
        blocks: [
          {
            type: 'flow',
            steps: [
              { title: 'Scoping', text: 'Jul–Aug 2024 · SPA schema, compliance mapping' },
              { title: 'Build', text: 'Sep 2024 · Scheduling, reconciliation, API' },
              { title: 'Stress testing', text: 'Oct 2024 · Full-volume simulation' },
              { title: 'Live', text: 'Ahead of the deadline', highlight: true },
            ],
          },
          { type: 'p', text: 'Compliance specialists and data engineers worked from the same spec. Schema variants were validated against SIGAP in staging before anything went live.' },
        ],
      },
      {
        id: 'outcome',
        eyebrow: 'Outcome',
        heading: 'Zero compliance incidents.',
        blocks: [
          { type: 'p', text: 'The pipeline went live ahead of the regulatory deadline. Daily submissions have been consistently accepted, keeping the operator\'s .bet.br licence in Brazil\'s newly regulated market.' },
          { type: 'p', text: 'Every transaction has full PIX audit coverage, contributing to Brazil\'s R$9 billion tax revenue pool. Grey-area reporting was replaced by an automated, reconciled service that protects the business long term.' },
        ],
      },
      {
        id: 'learnings',
        eyebrow: 'Reflection',
        heading: 'What I would carry into the next build.',
        blocks: [
          { type: 'points', numbered: false, items: [
            { title: 'Compliance as product', text: 'Treating the deadline as a launch, with a spec, a build and a go-live, was the right model. Compliance fails when it is an afterthought.' },
            { title: 'Reconcile before you transmit', text: 'First-attempt acceptance depends on the quality of the data going in, not on recovering from errors afterwards.' },
            { title: 'Cross-discipline ownership', text: 'A PM who can read a schema and understand a legal obligation closes the gap between data engineers and compliance specialists faster.' },
          ] },
        ],
      },
    ],

    prevProject: { slug: 'predict-6', title: 'Predict 6' },
    nextProject: null,
  },

];

export default projects;
