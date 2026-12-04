import { createServer } from "./server.ts";
import { systemClock } from "./clock.ts";

if (import.meta.main) {
  const port = Number(process.env.PORT ?? "8080");
  const host = process.env.HOST ?? "0.0.0.0";

  const server = createServer({ clock: systemClock });
  server.listen(port, host, () => {
    console.log(`animspec-tv listening on http://${host}:${port}`);
  });
}
