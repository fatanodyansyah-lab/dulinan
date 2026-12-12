import { createServer as secureServer } from "node:https";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import { WebSocketServer } from "ws";
import { match, hit, tick, ready } from "./game.js";

export function serve(port, tls) {
  const files = new Map([
    ["/", "index.html"],
    ["/index.html", "index.html"],
    ["/games/badminton/", "index.html"],
    ["/games/badminton/index.html", "index.html"],
    ["/games/badminton/play.js", "play.js"],
    ["/play.js", "play.js"],
  ]);
  const server = tls ? secureServer(tls) : createServer();
  server.on("request", (req, res) => {
    const file = files.get(req.url.split("?")[0]);
    if (!file) return res.writeHead(404).end();
    res.setHeader(
      "Content-Type",
      file.endsWith("js") ? "text/javascript" : "text/html; charset=utf-8",
    );
    res.end(readFileSync(new URL(file, import.meta.url)));
  });
  const sockets = new WebSocketServer({ server, maxPayload: 256 });
  const rooms = new Map();
  sockets.on("connection", (ws, req) => {
    ws.on("error", () => ws.terminate());
    const id = new URLSearchParams(req.url.split("?")[1]).get("room");
    if (id === null) {
      const code = randomBytes(8).toString("hex");
      const state = match(),
        phones = Array(4).fill(null);
      rooms.set(code, { phones, state });
      ws.send(JSON.stringify({ code }));
      const timer = setInterval(() => {
        const online = phones.map(Boolean);
        const full = online.every(Boolean);
        if (full) tick(state, 1 / 30);
        const data = JSON.stringify({
          ...state,
          online,
          ready: full && ready(state),
        });
        for (const peer of [ws, ...phones])
          if (peer?.readyState === 1 && peer.bufferedAmount < 16384)
            peer.send(data);
      }, 1000 / 30);
      ws.on("close", () => {
        clearInterval(timer);
        rooms.delete(code);
        phones.forEach((p) => p?.close(4001, "PC terputus"));
      });
      return;
    }
    const { phones, state } = rooms.get(id) || {};
    if (!phones) return ws.close(4001, "Ruang tidak aktif");
    const i = phones.indexOf(null);
    if (i < 0) return ws.close(4002, "Ruang penuh");
    phones[i] = ws;
    ws.send(JSON.stringify({ seat: i }));
    ws.on("message", (msg) => {
      if (phones.every(Boolean)) hit(state, i, msg.toString());
    });
    ws.on("close", () => {
      phones[i] = null;
    });
  });
  return server.listen(port);
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const { PORT, TLS_CERT, TLS_KEY } = process.env;
  serve(
    Number(PORT || 8080),
    TLS_CERT || TLS_KEY
      ? {
          cert: readFileSync(TLS_CERT),
          key: readFileSync(TLS_KEY),
        }
      : undefined,
  );
}
