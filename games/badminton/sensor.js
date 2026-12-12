export function sample(e) {
  const a = e.accelerationIncludingGravity,
    r = e.rotationRate;
  const values = [a?.x, a?.y, a?.z, r?.alpha, r?.beta, r?.gamma];
  return values.every(Number.isFinite) ? values : null;
}
export function classify(values, zero) {
  const [x, y, z, a, b, c] = values.map((v, i) => v - zero[i]);
  const force = Math.hypot(x, y, z),
    speed = Math.hypot(a, b, c);
  if (force < 3 || speed < 55) return;
  if (b > 80 && b > Math.abs(c)) return "lob";
  if (b < -140 && force > 8) return "smash";
  return speed > 120 || force > 7 ? "drive" : "drop";
}
