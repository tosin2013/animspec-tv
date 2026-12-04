# Model timing, 2026-12-04

Run by the controller with the owner's approval, before any provider item is specced. The goal was
to measure how long a model takes to write an animspec scene and how often the reply is valid.
That measurement sets the story-choice break length (031) and the qualification bar (roadmap C-21,
item 037).

**Setup:** Ollama 0.40.15 on the owner's Mac, cloud models, `/v1/chat/completions`. Each model got
4 scenes on the `retro` kit (select seed 7): a story segment, a station ID, a fake ad and a story
continuation. Each reply was checked with animspec 0.17.0's `validateAnimSpec`. The script is
[`experiments/model-timing.mjs`](experiments/model-timing.mjs). Nothing was rendered, so this says
nothing about how the scenes look.

## Run 1: schema only

The prompt listed the primitives (`buildVocabPrompt`) and sent `buildJsonSchema` as
`response_format`.

| Model | Valid | Median | Worst |
|---|---|---|---|
| gpt-oss:120b-cloud | 1/4 | 1.5 s | 1.9 s |
| glm-5.2:cloud | 1/4 | 4.5 s | 8.5 s |
| kimi-k3:cloud | 1/4 | 19.8 s | 22.1 s |

Most failures were "spec.layers must be an array". Ollama didn't enforce the schema, and the
models wrote each primitive as its own key instead of a `layers` list.

## Run 2: the prompt states the shape

The prompt added one line showing the shape:
`{"background":"black","layers":[{"type":"<primitive>", …params}, …]}`.

| Model | Valid | Median | Worst | Layers per scene | Output tokens |
|---|---|---|---|---|---|
| glm-5.2:cloud | 4/4 | 1.6 s | 2.2 s | 4–8 | 138–336 |
| gpt-oss:120b-cloud | 4/4 | 2.5 s | 2.7 s | 2–8 | 448–1,033 |
| ergo:cloud | 4/4 | 8.7 s | 13.8 s | 0, 2, 0, 0 (top level) | 1,160–4,673 |
| glm-5.4:cloud | 4/4 | 9.1 s | 13.0 s | 6–11 | 649–1,590 |
| kimi-k3:cloud | 4/4 | 10.2 s | 12.3 s | 4–7 | 509–1,734 |

No layers were dropped. ergo's replies passed validation, but three had no top-level layers; a
later request gave a normal 6-layer scene. The cause wasn't confirmed, because those replies
weren't kept.

## What the roadmap takes from this

- The adapter's prompt must state the reply's shape (028); a server may ignore the schema.
- A model must pass a fixed suite before it airs, and is set aside if it starts failing
  (C-21, 037). Four scenes per model is too few to qualify one; the suite has 20.
- Generation takes about 2–14 s, so a 60–120 s break is ample for a story choice (031).
- Starting models: glm-5.2:cloud, with gpt-oss:120b-cloud as backup (C-19), once each qualifies.
