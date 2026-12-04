# animspec-tv — Design

Status: agreed (planning PRs #2 and #3). The build order is in the
[roadmap](../.specify/memory/roadmap.md); this page is what items 009, 029–031 and 034–036 build
toward. The site design is decided (roadmap C-17); mockups are in the owner's design canvas.

## 1. Two layers: the picture and the set

Everything inside the screen is the **picture**: one animspec stream per channel, rendered on the
server, the same for every viewer (roadmap C-16). Everything around it is the **set** and the
**site**, drawn by the browser. A viewer can change the set without changing the picture.

| Layer | Drawn by | Fonts and colour |
|---|---|---|
| Picture (shows, ads, station IDs, choices, lower thirds) | animspec on the server | only animspec's fonts: DejaVu Sans Mono, JetBrains Mono, IBM Plex Mono; each channel's palette |
| Set (cabinet or bezel, glass effects, on-screen display) | CSS and canvas in the page | per set, below |
| Site (guide, controls, admin) | HTML and CSS | self-hosted fonts only: no font or script CDNs (privacy) |

## 2. TV sets

The viewer picks a set; the choice is remembered in the browser. Default: 80s CRT.

| | 70s/80s CRT | 90s CRT | 2000s flat screen |
|---|---|---|---|
| Frame | wood-grain cabinet, rounded tube, dials | black plastic, flatter tube, front speaker grille | thin glossy black bezel, stand |
| Shape | 4:3 picture, pillarboxed | 4:3, pillarboxed | 16:9 full |
| Glass | curvature, scanlines, vignette, slight bloom, faint colour fringe | lighter scanlines, little curvature | none: sharp pixels |
| Between channels | snow and hiss (about 0.4 s) | blue screen with `CH 07` (about 0.3 s) | dark "No Signal" box, then a banner (about 0.5 s) |
| On-screen channel number | chunky green digits, top right | white digits with a drop shadow | rounded banner: number, name, now and next |
| Volume / info | none | green volume bars | info banner, slides in |

The picture is rendered at 1280×720. On the CRT sets it is shown 4:3 with the sides cropped
(safe area: titles and choices stay inside the middle 960×720). **Rule for specs:** text and
choices sit inside the 4:3 safe area so every set shows them.

## 3. The site

Pages: **Watch** (the TV and its controls), **Guide** (what's on now and next per channel),
**Credits** (Now Playing attributions and the licence log, as the CC licences require),
**About** (with the privacy note), and **Admin** (029, password only).

Controls on Watch, on every set: number keys and ↑/↓ to change channel, `G` for the guide,
`S` to change the set, `M` for mute, `F` for full screen, and the same as buttons for touch.

**Decided (C-17): a room for each set.** The TV sits in a room of its decade, and the site's
controls take the same decade's look. The layout is identical in all three, so only styling
changes: top bar (logo, Watch / Guide / Credits / About, set switcher, Full screen), the TV in the
middle, a remote beside it, a now/next guide strip along the bottom.

| | 80s rec room (70s/80s CRT) | 90s den (90s CRT) | 2000s living room (flat screen) |
|---|---|---|---|
| Room | wood panelling, warm lamp light, the set on a low cabinet | dark green walls, burgundy border, confetti carpet, entertainment centre with a VCR blinking 12:00 | light grey walls, wood floor, glass stand, silver speakers |
| Site styling | dark frosted top bar, green VT323 logo, paper TV-guide strip | navy bar with a yellow rule, bold italic logo, cable-listings guide | white glossy bar, blue "aqua" buttons, BETA badge, light guide card |
| Remote | black satin, raised buttons | black, rounded, red power button | silver, round d-pad with OK |

Rejected: the room on every screen (too hard on phones and for screen readers) and a modern
streaming shell (loses the period feel outside the TV).

**Full screen** (`F`, or the button; `Esc` to leave): the room goes; the picture fills the
window (4:3 with black bars on the CRT sets, edge to edge on the flat screen). A **set effects**
switch keeps the glass (scanlines, curvature) or turns it off for a sharp picture. Channel
number and title sit at the top, channel / guide / mute along the bottom; they hide after 3 s
and return on mouse movement or a key.

**Phones:** the room drops away. The picture full width in the set's frame, the channel and
now/next under it, story choices (when open) as large buttons, and the remote as a bottom bar
(channel down/up, guide, mute). The set switcher and full screen sit in the top bar.

## 4. Story choices (031)

On channels where the owner turns them on (roadmap C-13):

```text
segment ends ──► choices on screen (20 s) ──► ad break (60–120 s) ──► winner airs
                 A) The robot opens the door     votes close at the     "You chose A"
                 B) The ship jumps to hyperspace break; winner is        card, then the
                 C) Cut to the diner             generated meanwhile     next segment
```

- The choices are part of the picture (a quote-card style panel inside the safe area), so they
  also appear in outgoing streams; the page adds clickable buttons, and keys `A`, `B`, `C`.
- One vote per viewer per round; the page shows live percentages after you vote.
- With one viewer, a click ends the round at once and the break starts.
- A tie goes to the earliest choice. No votes: the generator's first choice.
- If generation isn't done when the break ends, the break stretches with another commercial or
  a "we'll be right back" card; if it fails, the channel airs filler and says "the story
  continues after this".
- A viewer's accepted prompt (017) can become choice C, credited "requested by a viewer".

Generation took about 2–14 s per scene with Ollama cloud models ([model timing](model-timing.md)),
so a 60–120 s break leaves ample room; with one viewer, the winner can air after a single
commercial.

## 5. Admin console (029, 030)

- **Channels:** each channel with what is on, viewers, and buttons: pause, skip, off air, on air,
  clear queues. Settings: story choices on/off, model provider and model (roadmap C-12; the
  default is the local model, C-19). A spend meter shows today's spend against the $5 daily cap.
- **New channel from a prompt:** type a description; the model drafts name, number, theme,
  palette, identity style, break template and show ideas; edit any field; preview a station ID;
  then put it on air. Nothing airs before the owner does that.
- **Models:** each provider and model with its qualification report card (valid count, typical
  and worst time, pass or fail), any model set aside for failing on air, and a button to
  qualify again (roadmap C-21, 037).
- **Queues:** viewer prompts refused by moderation, with the reason (C-18), the next generated items, refusals (failed
  validation or flash checks).

## 6. Characters and the cartoon channel (034, 035)

Characters are original, built by the owner with the animspec-character skill as asset packs in
the eras that skill offers: 1930s rubber hose, 1950s mid-century, 1990s Saturday morning, 2010s
flat (roadmap C-14). A channel's era can match a set: a rubber-hose cartoon block reads well on
the 70s/80s CRT. Public-domain classic shorts belong to the archive channel (019), after the
owner checks each one.

## 7. Accessibility and safety

- **Flash safety:** generated scenes are screened before air (036, roadmap C-15).
- **Reduced motion:** a site setting, and the browser's `prefers-reduced-motion`: no snow, no
  flicker, no scanline crawl, fades instead of static; animspec's `reducedFlicker` on.
- **Keyboard:** everything works without a mouse; focus is visible on every set.
- **Contrast:** the on-screen display and choices meet WCAG AA against the picture (they sit on
  a solid panel).
- **Captions:** spoken words in a show are also shown as captions (animspec's `labels`).

## 8. Owner work

| Before | What |
|---|---|
| 028 | a local OpenAI-compatible model server running on the Mac, and its model name |
| 016 | curate CC tracks with licences |
| 017 | review the starter word list (`config/blocklist.txt`) |
| 019 | check archive items, including public-domain cartoon shorts |
| 020 | pick YouTube playlists |
| 035 | build and approve at least two characters |
