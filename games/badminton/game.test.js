import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { serve } from "./server.js";
import { match, hit, ready, shots, tick, position } from "./game.js";
import { sample, classify } from "./sensor.js";

test("kalibrasi dan empat ayunan sintetis", () => {
  assert.equal(sample({}), null);
  const zero = sample({
    accelerationIncludingGravity: { x: 0, y: 9, z: 0 },
    rotationRate: { alpha: 2, beta: 1, gamma: 0 },
  });
  assert.equal(classify(zero, zero), undefined);
  for (const [x, b, c, shot] of [
    [10, -180, 0, "smash"],
    [5, 100, 0, "lob"],
    [8, 0, 130, "drive"],
    [4, 0, 70, "drop"],
  ]) {
    assert.equal(classify([x, 9, 0, 2, b, c], zero), shot);
  }
});

test("lintasan melewati net, jendela pukul tersedia, skor kedua tim", () => {
  for (const shot of Object.keys(shots)) {
    const s = match();
    for (let n = 0; n < 12; n++) {
      assert.ok(hit(s, s.turn, shot));
      const f = s.flight;
      const cross = (f.duration * f.start.z) / (f.start.z - f.z);
      assert.ok(position(f, cross).y >= 1.649);
      assert.ok(Math.abs(position(f, f.duration).y) < 0.001);
      while (s.flight && !ready(s)) tick(s, 1 / 30);
      assert.ok(s.flight);
      assert.ok(s.ball.z * f.z > 0);
    }
    while (s.flight) tick(s, 1 / 30);
    assert.deepEqual(s.score, [0, 1]);
    assert.ok(hit(s, s.turn, shot));
    while (!ready(s)) tick(s, 1 / 30);
    assert.ok(hit(s, s.turn, shot));
    while (s.flight) tick(s, 1 / 30);
    assert.deepEqual(s.score, [1, 1]);
  }
});

test(
  "PC dan empat WebSocket, kursi penuh, putus, kembali, reli dan skor",
  { timeout: 12000 },
  async (t) => {
    const tls = process.env.TEST_CERT && {
      cert: readFileSync(process.env.TEST_CERT),
      key: readFileSync(process.env.TEST_KEY),
    };
    const server = process.env.TEST_WSS ? null : serve(0, tls);
    if (server) await once(server, "listening");
    const url = process.env.TEST_WSS || (tls ? "wss" : "ws") + "://127.0.0.1:" + server.address().port + "/";
    const clients = [];
    t.after(() => {
      clients.forEach((c) => c.close());
      server?.close();
    });
    function connect(path = "") {
      const c = new WebSocket(url + path);
      clients.push(c);
      return c;
    }
    async function wait(c, predicate = () => true) {
      for (;;) {
        const [event] = await once(c, "message");
        const data = JSON.parse(event.data);
        if (predicate(data)) return data;
      }
    }
    const pc = connect();
    const path = "?room=" + (await wait(pc)).code;
    const phones = [];
    for (let i = 0; i < 4; i++) {
      phones.push(connect(path));
      assert.equal((await wait(phones[i])).seat, i);
    }
    assert.equal((await once(connect(path), "close"))[0].code, 4002);
    phones[1].send("drive");
    await wait(pc, (s) => s.ready && s.rally === 0);
    phones[0].send("lob");
    await wait(pc, (s) => s.rally === 1);
    phones[1].close();
    const paused = await wait(pc, (s) => !s.online[1]);
    assert.equal((await wait(pc)).flight.elapsed, paused.flight.elapsed);
    phones[1] = connect(path);
    assert.equal((await wait(phones[1])).seat, 1);
    for (const [n, i, shot] of [
      [1, 2, "drive"],
      [2, 1, "drop"],
      [3, 3, "smash"],
    ]) {
      const s = await wait(pc, (s) => s.ready && s.rally === n);
      assert.equal(s.turn, i);
      phones[i].send(shot);
    }
    const end = await wait(pc, (s) => s.last === 4);
    assert.deepEqual(end.score, [0, 1]);
    assert.equal(end.turn, 3);
  },
);

import { controllerUrl, socketUrl } from "./links.js";
import QRCode from "qrcode";

test("QR HTTPS mempertahankan folder Pages dan menghubungkan HP ke server PC", () => {
  const pc = "https://dulinan.space/games/badminton/index.html?v=2";
  const hp = controllerUrl(pc, "0123456789abcdef");
  assert.equal(hp, "https://dulinan.space/games/badminton/?v=2&room=0123456789abcdef");
  assert.ok(QRCode.create(hp).modules.size > 0);
  assert.equal(socketUrl(pc), "wss://ws.dulinan.space/");
  assert.equal(socketUrl(hp), "wss://ws.dulinan.space/?room=0123456789abcdef");
  assert.equal(socketUrl("http://localhost:8080/"), "ws://localhost:8080/");
});

test("QR cadangan menjaga PC dan HP pada relay organisasi yang sama", () => {
  const pc = "https://dulinan.space/games/badminton/?v=3&relay=1";
  const hp = controllerUrl(pc, "abc");
  assert.equal(socketUrl(pc), "wss://badminton-dulinanspace.fural.space/");
  assert.equal(socketUrl(hp), socketUrl(pc) + "?room=abc");
});
