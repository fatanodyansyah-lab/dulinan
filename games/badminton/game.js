// Adaptasi balistik DubP1Move.cs, mahjerion (2021), lihat Capsule-MIT.txt.
export const shots = {
  lob: [1.95, 6],
  drive: [1.18, 5],
  drop: [1.32, 2],
  smash: [0.94, 4.5],
};
export const home = (i) => ({ x: i % 2 ? 1.55 : -1.55, z: i < 2 ? 3.6 : -3.6 });
export function match() {
  return {
    score: [0, 0],
    turn: 0,
    rally: 0,
    players: [0, 1, 2, 3].map(home),
    ball: { ...home(0), y: 1.6 },
    flight: null,
  };
}
export function position(f, t) {
  const u = t / f.duration;
  return {
    x: f.start.x + (f.x - f.start.x) * u,
    z: f.start.z + (f.z - f.start.z) * u,
    y: (1 - u) * (f.start.y + 4.9 * f.duration * t),
  };
}
export function ready(s) {
  if (!s.flight) return true;
  const { elapsed, duration } = s.flight;
  return (
    s.ball.z * s.flight.z > 0.5 &&
    elapsed / duration >= 0.65 &&
    s.ball.y <= 3.25 &&
    s.ball.y >= 0.15
  );
}
export function hit(s, i, shot) {
  if (s.turn !== i || !Object.hasOwn(shots, shot) || !ready(s)) return false;
  const [time, depth] = shots[shot];
  const team = i >> 1;
  // Alternate receiving lanes so both partners defend.
  const lane = (((s.rally + 1) >> 1) % 2) ^ ((s.score[0] + s.score[1]) % 2);
  s.turn = 2 * (1 - team) + lane;
  const start = s.ball;
  const z = team ? depth : -depth;
  const net = Math.abs(start.z) / (Math.abs(start.z) + depth);
  // Solve y(net) >= 1.65 for flight time, even on a low return.
  const duration = Math.max(
    time,
    Math.sqrt(Math.max(0, 1.65 / (1 - net) - start.y) / (4.9 * net)),
  );
  s.flight = {
    start,
    z,
    x: home(s.turn).x,
    duration,
    elapsed: 0,
    shot,
    from: i,
  };
  s.rally++;
  return true;
}
export function tick(s, dt) {
  const f = s.flight;
  if (!f) return;
  f.elapsed += dt;
  s.ball = position(f, f.elapsed);
  s.players.forEach((p, i) => {
    const target = i === s.turn ? position(f, 0.87 * f.duration) : home(i);
    if (i === s.turn)
      target.z = Math.sign(f.z) * Math.max(0.65, Math.sign(f.z) * target.z);
    for (const k of ["x", "z"])
      p[k] += Math.max(-9 * dt, Math.min(9 * dt, target[k] - p[k]));
  });
  if (f.elapsed >= f.duration) {
    const team = f.from >> 1;
    s.score[team]++;
    s.turn = team * 2 + (s.score[team] % 2);
    s.last = s.rally;
    s.rally = 0;
    s.flight = null;
    s.players = [0, 1, 2, 3].map(home);
    s.ball = { ...home(s.turn), y: 1.6 };
  }
}
