import { createServer as createHttpServer } from "node:http";
import type { Server, ServerResponse } from "node:http";
import type { Clock } from "./clock.ts";

const JSON_CONTENT_TYPE = "application/json; charset=utf-8";

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.writeHead(statusCode, { "content-type": JSON_CONTENT_TYPE });
  res.end(JSON.stringify(body));
}

/**
 * Create the animspec-tv HTTP server. It is returned not yet listening; call
 * `server.listen(...)` to start it.
 */
export function createServer(options: { clock: Clock }): Server {
  const { clock } = options;

  return createHttpServer((req, res) => {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;

    if (path !== "/healthz") {
      sendJson(res, 404, { error: "not_found" });
      return;
    }

    if (req.method === "GET") {
      sendJson(res, 200, { status: "ok", time: new Date(clock.now()).toISOString() });
      return;
    }

    res.writeHead(405, {
      "content-type": JSON_CONTENT_TYPE,
      allow: "GET",
    });
    res.end(JSON.stringify({ error: "method_not_allowed" }));
  });
}
