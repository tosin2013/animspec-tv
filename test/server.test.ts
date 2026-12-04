import { test } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createServer } from "../src/server.ts";
import { FakeClock } from "../src/clock.ts";
import type { Clock } from "../src/clock.ts";

interface Started {
  base: string;
  close: () => Promise<void>;
}

async function startServer(clock: Clock): Promise<Started> {
  const server = createServer({ clock });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const { port } = server.address() as AddressInfo;

  return {
    base: `http://127.0.0.1:${port}`,
    close: () => closeServer(server),
  };
}

function closeServer(server: Server): Promise<void> {
  server.closeAllConnections();
  return new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

test("GET /healthz reports ok and the clock time, tracking clock changes", async (t) => {
  const clock = new FakeClock(Date.parse("2026-12-03T00:00:00.000Z"));
  const { base, close } = await startServer(clock);
  t.after(close);

  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get("content-type")?.startsWith("application/json"));
  assert.equal(await res.text(), '{"status":"ok","time":"2026-12-03T00:00:00.000Z"}');

  clock.advance(1500);
  const res2 = await fetch(`${base}/healthz`);
  assert.equal(res2.status, 200);
  assert.equal(await res2.text(), '{"status":"ok","time":"2026-12-03T00:00:01.500Z"}');
});

test("unknown paths return 404 not_found", async (t) => {
  const clock = new FakeClock(0);
  const { base, close } = await startServer(clock);
  t.after(close);

  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
  assert.ok(res.headers.get("content-type")?.startsWith("application/json"));
  assert.equal(await res.text(), '{"error":"not_found"}');
});

test("non-GET methods on /healthz return 405 method_not_allowed with allow: GET", async (t) => {
  const clock = new FakeClock(0);
  const { base, close } = await startServer(clock);
  t.after(close);

  const res = await fetch(`${base}/healthz`, { method: "POST" });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("allow"), "GET");
  assert.ok(res.headers.get("content-type")?.startsWith("application/json"));
  assert.equal(await res.text(), '{"error":"method_not_allowed"}');
});
