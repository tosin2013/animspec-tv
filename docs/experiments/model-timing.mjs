// Timing test: how long an Ollama (OpenAI-compatible) model takes to produce a valid animspec scene.
// Run from the repository root: node docs/experiments/model-timing.mjs   (MODELS=a,b to choose models)
import { select, buildVocabPrompt, buildJsonSchema, validateAnimSpec } from 'animspec';

const BASE = process.env.OPENAI_BASE_URL ?? 'http://localhost:11434/v1';
const MODELS = (process.env.MODELS ?? 'gpt-oss:120b-cloud,glm-5.2:cloud,kimi-k3:cloud,glm-5.4:cloud,ergo:cloud').split(',');
const SCENES = [
  'Story segment for a retro synthwave channel: a robot arcade champion discovers the high-score table is haunted.',
  'A 15-second station ID for "Retro 03": neon logo, grid horizon, upbeat.',
  'A fake 1980s commercial for a Mars timeshare: "Act now. Gravity optional."',
  'Story continuation after viewers chose "the ship jumps to hyperspace": the jump goes wrong.',
];

const subset = select('retro', undefined, 7);
const vocab = buildVocabPrompt(subset);
const schema = buildJsonSchema(subset);
const system = `You write animspec scene specs as JSON. Use only these primitives:\n\n${vocab}\n\nReply with ONE JSON object of this shape, and nothing else:
{"background":"black","layers":[{"type":"<one primitive name above>", ...that primitive's params}, ...]}
Every visual element is an entry in the "layers" array, with its primitive name in "type". No prose, no code fences.`;

async function call(model, scene, format) {
  const body = {
    model,
    messages: [{ role: 'system', content: system }, { role: 'user', content: scene }],
    response_format: format === 'schema'
      ? { type: 'json_schema', json_schema: { name: 'animspec', schema } }
      : { type: 'json_object' },
  };
  const t0 = performance.now();
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(240_000),
  });
  const ms = performance.now() - t0;
  if (!res.ok) return { ms, error: `HTTP ${res.status}: ${(await res.text()).slice(0, 160)}` };
  const json = await res.json();
  return { ms, text: json.choices?.[0]?.message?.content ?? '', usage: json.usage };
}

const rows = [];
for (const model of MODELS) {
  for (const [i, scene] of SCENES.entries()) {
    let r;
    try {
      r = await call(model, scene, 'schema');
      if (r.error) r = { ...(await call(model, scene, 'json')), fellBack: true };
    } catch (e) { r = { ms: NaN, error: String(e.message ?? e) }; }
    let valid = false, errors = 0, dropped = 0, layers = 0, note = r.error ?? '';
    if (!r.error) {
      try {
        const parsed = JSON.parse(r.text.replace(/^```(json)?\s*|\s*```$/g, ''));
        const v = validateAnimSpec(parsed);
        valid = v.valid; errors = v.errors?.length ?? 0; dropped = v.dropped?.length ?? 0;
        layers = v.spec?.layers?.length ?? 0;
        if (!valid) note = (v.errors?.[0]?.message ?? JSON.stringify(v.errors?.[0]) ?? '').slice(0, 120);
      } catch (e) { note = 'not JSON: ' + String(e.message).slice(0, 80); }
    }
    const row = { model, scene: i + 1, seconds: +(r.ms / 1000).toFixed(1), valid, layers, dropped, errors,
      outTokens: r.usage?.completion_tokens ?? null, fellBack: !!r.fellBack, note };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
}
console.log('SUMMARY');
for (const model of MODELS) {
  const m = rows.filter(r => r.model === model);
  const ok = m.filter(r => r.valid);
  const secs = m.filter(r => !Number.isNaN(r.seconds)).map(r => r.seconds).sort((a, b) => a - b);
  console.log(JSON.stringify({ model, valid: `${ok.length}/${m.length}`, median_s: secs[Math.floor(secs.length / 2)], max_s: secs.at(-1) }));
}
