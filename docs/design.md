# animspec-tv — Design

Status: draft (planning PR #2). The build order is in the [roadmap](../.specify/memory/roadmap.md);
this page is what items 009, 029–031 and 034–036 build toward. Open: the site around the TV (Q3).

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
`S` to change the set, `M` for mute, and the same as buttons for touch.

**Open (Q3): what surrounds the TV.**

- **A. A room that matches the set** on desktop (wood panelling for the 80s, a 90s den, a
  2000s living room), with a remote control as the buttons and a TV Guide-style magazine as the
  guide; on phones the room drops away and the remote becomes a bottom bar.
- **B. The room everywhere**, phones included: the most charming, the hardest on small screens
  and for screen readers.
- **C. A modern streaming-style shell**: a dark app with a channel rail and a grid guide, the
  retro feel kept inside the set.

Whichever is chosen, phones get the picture full width, the channel name and now/next below it,
and a bottom bar of controls.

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

How long generation takes is not measured yet; it sets the break length (031's spec measures it
first).

## 5. Admin console (029, 030)

- **Channels:** each channel with what is on, viewers, and buttons: pause, skip, off air, on air,
  clear queues. Settings: story choices on/off, model provider and model (roadmap C-12).
- **New channel from a prompt:** type a description; the model drafts name, number, theme,
  palette, identity style, break template and show ideas; edit any field; preview a station ID;
  then put it on air. Nothing airs before the owner does that.
- **Queues:** viewer prompts awaiting moderation (Q1), the next generated items, refusals (failed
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
| 009 | choose the site design (Q3) |
| 015 | the model budget and starting providers (Q4) |
| 016 | curate CC tracks with licences |
| 017 | the moderation approach (Q1) |
| 019 | check archive items, including public-domain cartoon shorts |
| 020 | pick YouTube playlists |
| 033 | choose the host (Q2) |
| 035 | build and approve at least two characters |
