import { controllerUrl, socketUrl } from "./links.js";
import QRCode from "qrcode";
import { court } from "./court.js";
import { sample, classify } from "./sensor.js";
const $ = (s) => document.querySelector(s);
const room = new URLSearchParams(location.search).get("room");
const name = (i) => (i < 2 ? "Biru " : "Jingga ") + ((i % 2) + 1);
$("#help").onclick = () => $("dialog").showModal();
let best = 0,
  finished = false,
  joined = false;
const ws = new WebSocket(socketUrl(location.href));
const timeout = setTimeout(() => ws.close(), 15000);
function connected() {
  clearTimeout(timeout);
  $("#connecting").hidden = true;
}
let seat,
  draw,
  active = false;
function fail(text) {
  connected();
  $("#error").hidden = false;
  $("#error p").textContent = text;
}
ws.onclose = (e) => {
  active = false;
  if (finished) return;
  if (
    !joined &&
    room === null &&
    new URL(ws.url).hostname === "ws.dulinan.space"
  ) {
    const url = new URL(location.href);
    url.searchParams.set("relay", "1");
    location.replace(url);
    return;
  }

  fail(
    (e.reason || "Server Badminton terputus atau belum tersedia") +
      ". Muat ulang atau pindai kembali QR di PC.",
  );
};
ws.onmessage = ({ data }) => {
  connected();
  joined = true;
  if (finished) return;
  const s = JSON.parse(data);
  if (s.code) {
    $("section").hidden = false;
    QRCode.toCanvas(
      $("#qr"),
      controllerUrl(location.href, s.code),
      { width: 320, margin: 4 },
      (err) => {
        $("#qr").style.width = "100%";
        $("#qr").style.height = "auto";
        if (err) fail("Gagal membuat QR");
      },
    );
    try {
      draw = court($("#court"));
    } catch {
      fail("Aktifkan WebGL 2 di PC.");
    }
    return;
  }
  if (s.seat !== undefined) {
    seat = s.seat;
    if (seat >= 2) $("main").style.setProperty("--team", "#ad370b");
    $("main").hidden = false;
    $("#seat").textContent = name(seat);
    return;
  }
  const count = s.online.filter(Boolean).length;
  best = Math.max(best, s.rally, s.last || 0);
  finished = Math.max(...s.score) >= 7;
  const winner = (s.score[0] > s.score[1] ? "Biru" : "Jingga") + " menang!";
  const cue =
    count < 4
      ? "Menunggu HP • " + count + "/4"
      : name(s.turn) +
        (s.ready ? (s.flight ? " • Pukul!" : " • Servis!") : " • Bersiap");
  if (room !== null) {
    active = !finished && s.ready && s.turn === seat;
    $("#cue").textContent = finished
      ? winner + " " + s.score.join(" – ") + " • Pindai QR baru"
      : active
        ? s.flight
          ? "Pukul sekarang!"
          : "Servis sekarang!"
        : cue;
    $("#cue").classList.toggle("go", active);
    for (const key of $("#keys").children) key.disabled = !active;
  } else {
    const lobby = count < 4 && !finished;
    $("aside").hidden = $("#title").hidden = !lobby;
    $("header").hidden = $("#info").hidden = lobby || finished;
    $("#count").textContent = count + " / 4 terhubung";
    s.online.forEach((on, i) =>
      $("#slots").children[i].classList.toggle("on", on),
    );
    $("header b").textContent = "Biru  " + s.score[0];
    $("header b:last-child").textContent = s.score[1] + "  Jingga";
    $("#info").textContent =
      cue +
      "　•　" +
      (s.flight
        ? s.flight.shot.toUpperCase() + "　Reli " + s.rally
        : "Reli terakhir " + (s.last || 0));
    if (finished) {
      $("article").hidden = false;
      $("#winner").textContent = winner;
      $("#final").textContent = s.score.join(" – ");
      $("#stats").textContent = "Reli terpanjang • " + best + " pukulan";
    }
    draw?.(s);
  }
};
function swing(shot) {
  if (!active || ws.readyState !== 1) return;
  active = false;
  ws.send(shot);
  navigator.vibrate?.(35);
}
for (const [shot, label] of Object.entries({
  lob: "Lob",
  smash: "Smash",
  drive: "Drive",
  drop: "Drop",
})) {
  const button = document.createElement("button");
  button.dataset.icon = { lob: "↗", smash: "↘", drive: "→", drop: "⤵" }[shot];
  button.disabled = true;
  button.textContent = label;
  button.onclick = () => swing(shot);
  $("#keys").append(button);
}
let zero,
  baseline = [],
  last = 0,
  timer,
  peak,
  windowTimer;
const note = (text) => ($("#note").textContent = text);
function motion(e) {
  const v = sample(e);
  if (!v) return;
  if (!zero) {
    baseline.push(v);
    if (baseline.length === 24) {
      zero = v.map(
        (_, i) =>
          baseline.reduce((sum, row) => sum + row[i], 0) / baseline.length,
      );
      clearTimeout(timer);
      note(
        "Sensor aktif • naik untuk lob, turun cepat untuk smash, samping untuk drive, lembut untuk drop.",
      );
    }
    return;
  }
  // Tunggu puncak ayunan agar awal smash tidak terbaca sebagai drop.
  if (performance.now() - last < 450 || !classify(v, zero)) return;
  const speed = Math.hypot(...v.slice(3));
  if (peak) {
    if (speed > peak.speed) peak = { speed, v };
    return;
  }
  peak = { speed, v };
  windowTimer = setTimeout(() => {
    const shot = classify(peak.v, zero);
    peak = null;
    last = performance.now();
    note("Ayunan • " + shot);
    swing(shot);
  }, 65);
}
$("#cal").onclick = async () => {
  removeEventListener("devicemotion", motion);
  clearTimeout(timer);
  clearTimeout(windowTimer);
  peak = null;
  zero = null;
  baseline = [];
  try {
    if (!isSecureContext || !window.DeviceMotionEvent) throw Error();
    if (
      DeviceMotionEvent.requestPermission &&
      (await DeviceMotionEvent.requestPermission()) !== "granted"
    )
      throw Error();
    note("Tahan diam…");
    addEventListener("devicemotion", motion);
    timer = setTimeout(() => {
      removeEventListener("devicemotion", motion);
      note("Data sensor tidak lengkap. Coba lagi atau gunakan tombol.");
    }, 4000);
  } catch {
    note("Sensor perlu HTTPS dan izin gerak. Tombol tetap tersedia.");
  }
};
