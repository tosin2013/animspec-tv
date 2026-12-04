# animspec-tv — Plan

Status: planning. Nothing here is built yet. The build order and the decisions taken for it are
in the [roadmap](../.specify/memory/roadmap.md); it is built item by item with Chalkeus (see
[the Chalkeus log](chalkeus-log.md)).

## 1. Vision

An old-school, cable-style TV service built on [animspec](https://github.com/tosin2013/animspec).
Channels run around the clock, on a schedule, with station IDs, ad breaks, "we'll be right back"
bumpers and a test card at sign-off. Most of the programming is generated: an LLM writes the
shows, the commercials and the song visuals as animspec specs, and the server renders them live.

You watch it in two ways:

- **Web TV**: a browser page with a CRT look where you change channels with the number keys or
  the arrow keys, and see static between channels.
- **Broadcast**: any cleared channel can also be streamed to YouTube Live, Twitch or other
  services as an ordinary 24/7 live stream.

## 2. Why animspec fits

| animspec property | What it gives a TV service |
| --- | --- |
| Frame *N* depends only on spec + signal + seed + *N* (no dependency on earlier frames) | A channel's "now" is `frameIndex = (now − channelEpoch) × fps`. Every channel keeps "running" without rendering anything while nobody watches. Channel changes are instant. |
| Deterministic output | Everyone on a channel sees the same frame; reruns and "watch from the beginning" come for free once a spec and signal are saved. |
| `sequence` shot lists (up to 64 clips, cut/wipe/iris/fade transitions) | A whole show segment or music video fits in one spec. |
| `buildVocabPrompt` / `buildJsonSchema` / `validateAnimSpec` | A built-in loop for LLM-authored specs: bounded vocabulary in, validated spec out, bad layers dropped and reported instead of crashing the channel. |
| SignalFrame (audio / data / text reduced to numbers) | Music, narration (visemes) and live data all drive the same visuals. |
| Rendering cost | Benchmarked at roughly 3–4 ms per 1280×720 frame on a 4-core container (simple specs), far under the 33 ms budget for 30 fps. Heavier specs have not been measured yet. |

Constraint: animspec runs in Node.js 22+ only (not in the browser), and it draws pictures only.
Audio is handled by the host.

## 3. Core concepts

- **Channel**: a number, a name, a type, a theme prompt and a playout queue.
- **Programme item**: one entry in the queue, with a start time, a duration and a source:
  an animspec spec + signal + seed, an archive video file, or a YouTube embed.
- **Playout**: the clock-driven loop that decides what is on each channel right now.
- **Break structure**: the template a channel uses to put items in order, for example:

```
:00  Station ID bumper (5s)
:00  Programme — part 1
:xx  "We'll be right back" bumper
:xx  Ad break: 3–4 commercials × 15–30s
:xx  "Now back to…" bumper
:xx  Programme — part 2
...  Promo: "Coming up next…"
late Sign-off → test card + tone → static
```

### Channel types

| Type | Source | Rendered by | Can be rebroadcast? |
| --- | --- | --- | --- |
| `animspec` | LLM- or hand-written specs + signal | our server | yes |
| `music` | Creative Commons tracks + animspec visuals | our server | yes, if the track licence allows it (see §8) |
| `archive` | Internet Archive public-domain video (vintage ads, cartoons, Prelinger films) | the browser plays the file, or ffmpeg for broadcast | yes, for items checked as public domain |
| `youtube` | YouTube playlists or live streams via the IFrame Player API | the viewer's browser (embedded) | **no**: web TV only, never in our outgoing stream |
| `ai-video` (later) | clips from a video-generation model | file playback | depends on the model's terms |

## 4. Architecture

```
                      ┌──────────────────── Node 22 server ─────────────────────┐
 CC music  ──────────►│ ingest: track → animspec-audio → SignalFrame / .asft      │
 LLM (Claude) ◄──────►│ generator: theme + context → spec → validateAnimSpec     │
 viewer prompts ─────►│ prompt queue + moderation                                 │
 archive.org ────────►│ catalogue + rights metadata                               │
                      │                                                           │
                      │ playout: per-channel clock → current item → frame index   │
                      │ renderer: drawSpec on a reused @napi-rs/canvas per worker │
                      └───────┬───────────────────────────────┬──────────────────┘
                              │                               │
                 WebSocket / MJPEG / WebRTC           ffmpeg (H.264 + AAC)
                              │                               │
                              ▼                               ├─► RTMP: YouTube Live
                    Web TV page (CRT look, channel           ├─► RTMP: Twitch / Kick / others
                    keys, static, guide, prompt box)         └─► HLS files (optional)
```

### Components

1. **Channel registry**: config (YAML/JSON) with each channel's number, name, type, theme prompt,
   break template, seed and allowed sources.
2. **Playout engine**: works out the current item and frame index for every channel from the wall
   clock. Pure and testable. It never blocks on generation: if the next item is not ready, it
   inserts filler (see §5).
3. **Generator**: calls the LLM with `buildVocabPrompt(select(kit, breadth, seed))` and
   `buildJsonSchema(...)`, validates the result with `validateAnimSpec`, logs `dropped`, and stores
   the spec. It produces shows, commercials, promos and song visuals.
4. **Audio ingest**: turns a track into SignalFrames with the
   [`animspec-audio`](https://github.com/tosin2013/animspec-skills/tree/main/skills/animspec-audio)
   skill, and stores the `.asft` track so playback is deterministic and repeatable. *(This skill's
   interface is still to be confirmed. It could not be read while this plan was written.)*
5. **Renderer**: one canvas per worker, reused across frames. It renders on demand only for
   channels with a viewer or an outgoing stream.
6. **Delivery**: a WebSocket that streams frames (or MJPEG) to the web page, and audio sent to the
   page in sync with the frame clock.
7. **Broadcaster** (phase 2): an ffmpeg process per outgoing stream, fed raw RGBA plus audio.
8. **Web TV client**: a static page with channel switching, a CRT shader/CSS, static noise between
   channels, an on-screen channel number, a "Now Playing" overlay and a prompt box.
9. **Store**: SQLite to start, with channels, programme items, generated specs, signal tracks,
   licences and the prompt queue.

## 5. Generation ahead of air

LLM generation takes seconds to minutes. Live TV can't wait for it.

- Every channel keeps a **lookahead buffer**: at least the next item, and ideally the next 10–15
  minutes, generated and validated before air.
- While item *N* airs, the generator writes item *N+1*. Each prompt includes the channel theme and
  a summary of what aired last, so the channel feels continuous instead of random.
- **Filler covers gaps**: when the buffer is empty the playout stretches the ad break, or airs a
  station ID, a "we'll be right back" card or a test card. Viewers never see a loading spinner.
- Commercials and bumpers come from a **pre-generated pool** (20–50 per channel) that is topped up
  in the background.
- Every generated item is saved, so a slow LLM can never take a channel off air: the playout can
  always fall back to reruns.

## 6. Interactivity: "prompt the next scene"

- On `animspec` and `music` channels, a viewer can type a request ("next: neon city at night,
  synthwave").
- Pipeline: moderation check → queue → LLM → `validateAnimSpec` → airs as the next scene or song
  visual, with an "Up next: requested by a viewer" lower third.
- Rate limits per viewer, and optionally voting on the queue.
- Phase 3 adds the same commands from YouTube and Twitch live chat (`!next …`).

## 7. Commercials and station identity

- The LLM writes **fictional** commercials that match each channel's world (sci-fi gear, absurd
  kitchen gadgets, Mars timeshares). Hard rule: no real brands, people or trademarks.
- Primitives that suit ads: `stat-callout` ("ONLY $19.99!"), `lower-third` (the phone number),
  `quote-card` (testimonials), `type-reveal` (slogans), stickman figures for problem/solution
  sketches.
- The `archive` channel can air real public-domain vintage commercials (Internet Archive / Prelinger).
- Station IDs, bumpers, the test card and the sign-off are hand-made specs per channel, reused.
- Later: jingles (generated audio), a TV-guide channel that scrolls the schedule, and real sponsor
  slots using the same ad-break system.

## 8. Content and rights

Every source item records its licence. The playout enforces where each item may go.

| Source | Web TV | Outgoing stream (YouTube etc.) |
| --- | --- | --- |
| Generated animspec visuals | yes | yes |
| CC BY / CC BY-SA music | yes, with credit | yes, with credit |
| CC BY-ND music | yes, played unmodified | yes; visuals over the track are a grey area, so note it |
| CC BY-NC music | yes (non-commercial) | only if the channel is not monetized |
| Internet Archive items | yes, once checked as public domain | yes, once checked; some uploads are mislabelled |
| YouTube embeds | yes, embedded only | **never**: no downloading or re-streaming |
| Viewer-prompted scenes | after moderation | after moderation |

- **Attribution is part of the show**: a "Now Playing" lower third at the start and end of every
  song shows artist · title · licence · source.
- Keep a **licence log** (track, URL, licence, date fetched) to dispute false Content ID claims.
- Music sources to evaluate: Free Music Archive, ccMixter, Jamendo, Internet Archive audio.

## 9. Broadcasting to YouTube and others (phase 2)

- ffmpeg takes raw RGBA frames (`-f rawvideo -pix_fmt rgba -s 1280x720 -r 30 -i -`) plus the
  audio, encodes H.264 + AAC, and pushes over RTMP.
- Suggested YouTube Live settings: 720p30 at about 3–4 Mbps (or 1080p30 at about 4–6 Mbps), a
  keyframe every 2 s, AAC at 128–160 kbps.
- Multiple destinations: the ffmpeg `tee` muxer, or a relay service (Restream) or a self-hosted
  Owncast/nginx-rtmp relay.
- On YouTube, viewers can't change channels inside a stream, so either:
  - **one stream per channel** (for example "ANIMSPEC MUSIC TV 24/7"), or
  - **a flagship mixed feed** whose schedule the server picks.
- Stream keys live in environment variables on the server, never in the repo.
- Watchdog: restart ffmpeg if it exits, and alert if a stream drops.
- Only items whose rights allow rebroadcast (§8) can enter an outgoing feed; YouTube-embed
  channels are excluded by design.

## 10. Hosting

- A channel is a long-running render loop, so it needs an always-on host: a local machine, a VPS,
  Fly.io or Render. Serverless platforms (Vercel functions etc.) time out, so they suit the static
  web page but not the renderer or playout.
- Rough cost per outgoing stream: one CPU core for the encode, plus about 4 Mbps of steady upload.

## 11. Roadmap

### Phase 1 — Web TV proof of concept
- [ ] Repo scaffold: Node 22, TypeScript, `animspec`, `@napi-rs/canvas`, SQLite
- [ ] Channel registry + playout engine (clock → item → frame index) with tests
- [ ] Renderer worker + WebSocket frame delivery
- [ ] Web TV page: CRT look, number/arrow keys, static on switch, channel number on screen
- [ ] **Music channel**: CC playlist ingest → animspec-audio signal → LLM visuals per song →
      synced audio + "Now Playing" credits
- [ ] Prompt-the-next-scene box with moderation and a queue
- [ ] **Archive channel**: a handful of checked public-domain vintage items
- [ ] **YouTube channel**: an embedded playlist (web only)
- [ ] Station ID, bumpers, test card; filler when the lookahead buffer is empty

### Phase 2 — Broadcast
- [ ] ffmpeg RTMP output from any cleared channel
- [ ] Multi-destination output (YouTube, Twitch, others)
- [ ] Rights gate on outgoing feeds; licence log
- [ ] Watchdog + restart

### Phase 3 — Interactive
- [ ] YouTube Live Chat and Twitch chat commands → prompt queue
- [ ] Viewer credits on screen, rate limiting, voting

### Phase 4 — Programming
- [ ] LLM-written shows on a schedule, with ad breaks and promos
- [ ] Commercial pool per channel, topped up in the background
- [ ] TV-guide channel
- [ ] Optional: generated jingles, AI-video channel, sponsor slots

## 12. Open questions

Questions 1–4 are answered in the [roadmap](../.specify/memory/roadmap.md):

1. ~~The `animspec-audio` interface~~ → C-08: its analysis is ported into this repository; it
   reads PCM and writes `.asft` with animspec's `encodeSignalTrack`. Only decoding needs ffmpeg.
2. ~~Audio delivery to the web page~~ → C-07: an `<audio>` element synced to the server clock.
3. ~~Frame transport for web TV~~ → C-07: MJPEG over HTTP, metadata over Server-Sent Events.
4. ~~Which LLM model and the cost budget~~ → C-09: `claude-opus-5-5` by default, configurable;
   the budget is a setting.
5. Moderation approach for viewer prompts (roadmap Q1, blocks 017).
6. Hosting target for the first always-on deployment (roadmap Q2).
