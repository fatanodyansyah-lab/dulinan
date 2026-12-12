import * as T from "three";

export function court(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.1, 80);
  scene.background = new T.Color(0x142451);
  scene.fog = new T.Fog(0x142451, 23, 37);
  camera.position.set(0, 10, 17);
  camera.lookAt(0, 1, 1);
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = Math.max(
      43,
      (2 * Math.atan(0.49 / camera.aspect) * 180) / Math.PI,
    );
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  addEventListener("resize", resize);
  scene.add(new T.HemisphereLight(0xfffaff, 0x8f92ec, 2));
  const sun = new T.DirectionalLight(0xffedcf, 2);
  sun.position.set(-6, 10, 5);
  scene.add(sun);
  const cube = new T.BoxGeometry(),
    sphere = new T.SphereGeometry(1, 20, 14);
  function mesh(parent, geometry, color, x, y, z, w, h, d) {
    const obj = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }));
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  const box = (...args) => mesh(scene, cube, ...args);
  const white = 0xfff8e6,
    navy = 0x162044,
    lime = 0xddff44;
  box(0x3d4eb0, 0, -0.2, 0, 35, 0.3, 38);
  box(0x098576, 0, -0.05, 0, 6.1, 0.1, 13.4);
  for (const side of [-1, 1]) {
    for (const x of [2.59, 3.05])
      box(white, x * side, 0.01, 0, 0.045, 0.02, 13.4);
    for (const z of [1.98, 5.94, 6.7])
      box(white, 0, 0.01, z * side, 6.1, 0.02, 0.045);
    box(white, 0, 0.01, 4.34 * side, 0.045, 0.02, 4.72);
    box(lime, 3.22 * side, 0.8, 0, 0.1, 1.6, 0.1);
    for (let row = 0; row < 4; row++) {
      box(0x263775, side * (7 + row), row * 0.6, 0, 1, 1, 27);
      for (let j = -12; j <= 12; j++) {
        mesh(
          scene,
          sphere,
          [0xff979f, 0x74dbef, 0xffc75f, 0xbd8cff][(j + 12 + row) % 4],
          side * (7 + row),
          row * 0.6 + 0.62,
          j,
          0.33,
          0.37,
          0.33,
        );
      }
    }
    box(0x77eaff, side * 5, 0.02, 0, 0.09, 0.02, 26);
  }
  for (let j = -7; j <= 7; j++) {
    box(j % 2 ? 0x545ebe : 0x434ba2, j * 1.6, 1, -11, 1.55, 4, 1);
    box(j % 2 ? lime : 0x78edff, j * 1.6, 3, -11, 1.55, 0.1, 1);
  }
  box(white, 0, 1.55, 0, 6.5, 0.055, 0.05);
  for (let j = -20; j <= 20; j++)
    box(navy, j * 0.16, 1.15, 0, 0.012, 0.76, 0.012);
  for (let j = 0; j <= 5; j++)
    box(navy, 0, 0.78 + j * 0.14, 0, 6.4, 0.012, 0.012);
  function mascot(i) {
    const root = new T.Group(),
      body = new T.Group(),
      arm = new T.Group();
    scene.add(root);
    root.add(body);
    body.add(arm);
    root.rotation.y = i < 2 ? Math.PI : 0;
    const coat = [0x008dff, 0x20d6ff, 0xff5929, 0xff9a31][i];
    const oval = (...args) => mesh(body, sphere, ...args);
    mesh(root, sphere, 0x096358, 0, 0.035, 0, 0.51, 0.015, 0.34);
    for (const side of [-1, 1]) {
      oval(white, side * 0.17, 0.13, 0.05, 0.16, 0.13, 0.23);
      oval(coat, side * 0.29, 1.51, 0, 0.14, i % 2 ? 0.29 : 0.14, 0.13);
      oval(navy, side * 0.15, 1.23, 0.39, 0.045, 0.069, 0.035);
      oval(0xff9374, side * 0.24, 1.13, 0.34, 0.063, 0.03, 0.025);
    }
    oval(coat, 0, 0.54, 0, 0.34, 0.39, 0.27);
    oval(0xffdda2, 0, 1.2, 0, 0.46, 0.43, 0.42);
    oval(coat, 0, 1.39, 0, 0.48, 0.086, 0.43);
    oval(navy, 0, 1.14, 0.42, 0.046, 0.032, 0.028);
    oval(white, -0.35, 0.65, 0, 0.125, 0.16, 0.115);
    for (let n = 0; n <= i % 2; n++)
      oval(white, (n - (i % 2) / 2) * 0.12, 0.56, -0.26, 0.033, 0.13, 0.028);
    arm.position.set(0.3, 0.68, 0);
    mesh(arm, sphere, white, 0.18, 0.08, 0, 0.21, 0.12, 0.12);
    mesh(arm, cube, navy, 0.35, 0.38, 0, 0.06, 0.7, 0.06);
    mesh(
      arm,
      new T.TorusGeometry(0.23, 0.032, 8, 24),
      lime,
      0.35,
      0.95,
      0,
      1,
      1.28,
      1,
    );
    for (let n = -1; n <= 1; n++) {
      mesh(arm, cube, white, 0.35 + n * 0.1, 0.95, 0, 0.012, 0.51, 0.01);
      mesh(arm, cube, white, 0.35, 0.95 + n * 0.13, 0, 0.41, 0.012, 0.01);
    }
    const ring = mesh(
      root,
      new T.TorusGeometry(0.56, 0.038, 8, 36),
      lime,
      0,
      0.05,
      0,
      1,
      1,
      1,
    );
    ring.rotation.x = Math.PI / 2;
    return { root, body, arm, ring };
  }
  const players = [0, 1, 2, 3].map(mascot);
  const shuttle = new T.Group();
  scene.add(shuttle);
  mesh(shuttle, sphere, lime, 0, 0, 0, 0.115, 0.115, 0.115);
  mesh(
    shuttle,
    new T.CylinderGeometry(0.18, 0.07, 0.25, 12),
    white,
    0,
    0.17,
    0,
    1,
    1,
    1,
  );
  const shadow = mesh(scene, sphere, navy, 0, 0.04, 0, 0.12, 0.012, 0.12);
  return (s) => {
    const { x, y, z } = s.ball;
    shuttle.position.set(x, y, z);
    shadow.position.set(x, 0.04, z);
    shuttle.rotation.x = s.flight ? (z < s.flight.z ? -1 : 1) * 1.1 : 0;
    players.forEach(({ root, body, ring, arm }, i) => {
      const p = s.players[i];
      const moving =
        Math.hypot(root.position.x - p.x, root.position.z - p.z) > 0.01;
      root.position.set(p.x, 0, p.z);
      body.position.y = moving
        ? 0.09 * Math.abs(Math.sin(performance.now() * 0.015))
        : 0;
      ring.visible = i === s.turn;
      ring.material.color.set(s.ready ? lime : white);
      arm.rotation.z = -0.47;
      arm.rotation.x =
        s.flight?.from === i ? 1.9 * Math.max(0, 1 - s.flight.elapsed * 3) : 0;
    });
    renderer.render(scene, camera);
  };
}
