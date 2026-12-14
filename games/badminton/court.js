import * as T from "three";

export function court(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.1, 80);
  scene.background = new T.Color(0x95eaff);
  scene.fog = new T.Fog(0x95eaff, 22, 49);
  camera.position.set(0, 9, 15);
  camera.lookAt(0, 1, 1.45);
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = Math.max(
      43,
      (2 * Math.atan(0.53 / camera.aspect) * 180) / Math.PI,
    );
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  addEventListener("resize", resize);
  scene.add(new T.HemisphereLight(0xfffaff, 0xb7deff, 1.75));
  const sun = new T.DirectionalLight(0xffedcf, 2);
  sun.position.set(-6, 10, 5);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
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
  // Panggung kayu di tepi laut
  box(0x36bce5, 0, -1, 0, 85, 0.4, 75);
  for (let j = -19; j <= 19; j++)
    box(
      j % 2 ? 0xffcf91 : 0xffdaa4,
      0,
      -0.16,
      j * 0.54,
      14,
      0.26,
      0.535,
    ).receiveShadow = true;
  box(0x078896, 0, -0.045, 0, 8.6, 0.08, 15.9).receiveShadow = true;
  box(0x12b99b, 0, -0.05, 0, 6.1, 0.1, 13.4).receiveShadow = true;
  box(0x06a78f, 0, 0.001, 0, 6.1, 0.002, 3.96).receiveShadow = true;
  const palm = (x, z, h) => {
    mesh(
      scene,
      new T.CylinderGeometry(0.11, 0.23, h, 9),
      0xb16943,
      x,
      h / 2,
      z,
      1,
      1,
      1,
    );
    for (let k = 0; k < 8; k++) {
      const angle = (k * Math.PI) / 4;
      const leaf = mesh(
        scene,
        sphere,
        k % 2 ? 0x03a683 : 0x83d845,
        x + Math.sin(angle) * 0.82,
        h + (k % 2) * 0.24,
        z + Math.cos(angle) * 0.82,
        0.38,
        0.13,
        1.2,
      );
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = angle;
      leaf.rotation.x = k % 2 ? -0.31 : 0.3;
    }
  };
  for (let j = -8; j <= 8; j++) {
    mesh(
      scene,
      sphere,
      j % 2 ? 0x39bfa4 : 0x32a49b,
      j * 3,
      -1,
      -18 - Math.abs(j % 3),
      3,
      2 + Math.abs(j % 4),
      3,
    );
    box(white, j * 1.6, -0.77, -12 - (j % 4), 1.2, 0.02, 0.08);
  }
  for (const side of [-1, 1]) {
    for (const x of [2.59, 3.05])
      box(white, x * side, 0.01, 0, 0.045, 0.02, 13.4);
    for (const z of [1.98, 5.94, 6.7])
      box(white, 0, 0.01, z * side, 6.1, 0.02, 0.045);
    box(white, 0, 0.01, 4.34 * side, 0.045, 0.02, 4.72);
    box(lime, 3.22 * side, 0.8, 0, 0.1, 1.6, 0.1);
    for (let j = -2; j <= 2; j++) {
      palm(6.5 * side, j * 4, 3.4 + 0.5 * Math.cos(j * 4));
      box(
        j % 2 ? 0x0764dc : 0x12c1c1,
        5.56 * side,
        0.38,
        j * 4,
        0.22,
        0.8,
        3.97,
      );
      box(white, 5.56 * side, 0.81, j * 4, 0.25, 0.06, 4);
    }
    for (let j = 0; j < 3; j++) {
      box(
        j === 1 ? 0x075ee1 : 0xff723d,
        side * (1 + j * 2),
        0.45,
        -8.65,
        1.99,
        1,
        0.3,
      );
      for (let n = -1; n <= 1; n++)
        box(
          white,
          side * (1 + j * 2) + n * 0.35,
          0.45,
          -8.48,
          0.15,
          0.64,
          0.04,
        ).rotation.z = -0.44;
    }
    palm(4.5 * side, -9, 4.2);
    box(white, 4 * side, 0.002, 0, 0.04, 0.01, 15);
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
    const coat = [0x0755eb, 0x0096ff, 0xff471f, 0xff8716][i],
      skin = [0xb66842, 0xffbe83, 0xf8ad76, 0x975233][i],
      hair = [0x24203c, 0x672d2d, 0x472342, 0x211c35][i];
    const oval = (...args) => mesh(body, sphere, ...args);
    const legs = [];
    for (const side of [-1, 1]) {
      const leg = new T.Group();
      body.add(leg);
      legs.push(leg);
      leg.position.set(side * 0.16, 0.64, 0);
      leg.rotation.z = side * 0.2;
      mesh(leg, sphere, skin, 0, -0.24, 0, 0.1, 0.27, 0.1);
      mesh(leg, sphere, navy, 0, -0.08, 0, 0.15, 0.17, 0.15);
      mesh(leg, sphere, white, 0, -0.43, 0, 0.11, 0.13, 0.11);
      mesh(leg, sphere, white, 0, -0.52, 0.06, 0.14, 0.11, 0.22);
      mesh(leg, sphere, coat, 0, -0.58, 0.06, 0.15, 0.05, 0.23);
      oval(skin, side * 0.335, 1.44, 0, 0.082, 0.099, 0.075);
      oval(navy, side * 0.124, 1.45, 0.298, 0.037, 0.056, 0.031);
      oval(white, side * 0.124, 1.47, 0.325, 0.012, 0.014, 0.01);
      oval(coat, side * 0.27, 1.03, 0, 0.136, 0.14, 0.144);
    }
    oval(coat, 0, 0.88, 0, 0.313, 0.375, 0.214);
    oval(white, 0, 0.71, 0, 0.29, 0.045, 0.195);
    oval(skin, 0, 1.47, 0, 0.35, 0.346, 0.314);
    oval(hair, 0, 1.62, -0.066, 0.375, 0.306, 0.34);
    oval(coat, 0, 1.61, 0, 0.39, 0.079, 0.354);
    if (i % 2) oval(hair, 0, 1.84, -0.27, 0.196, 0.21, 0.205);
    else
      for (let k = -1; k <= 1; k++)
        oval(
          hair,
          k * 0.166,
          1.803,
          0.12,
          0.145,
          0.14 + 0.04 * k,
          0.15,
        ).rotation.z = -0.48;
    oval(navy, 0, 1.353, 0.3, 0.044, 0.014, 0.015);
    oval(skin, -0.388, 0.88, 0.1, 0.095, 0.22, 0.095).rotation.z = -0.5;
    oval(white, -0.46, 0.763, 0.17, 0.1, 0.105, 0.115);
    for (let n = 0; n <= i % 2; n++)
      oval(white, (n - (i % 2) / 2) * 0.115, 0.92, -0.207, 0.034, 0.125, 0.017);
    arm.position.set(0.307, 1.02, 0);
    mesh(arm, sphere, skin, 0.195, 0.025, 0, 0.222, 0.09, 0.088);
    const wrist = new T.Group();
    arm.add(wrist);
    wrist.position.set(0.36, 0.04, 0);
    mesh(wrist, sphere, white, 0, 0, 0, 0.107, 0.127, 0.11);
    mesh(wrist, cube, navy, 0, 0.26, 0, 0.047, 0.65, 0.047);
    mesh(
      wrist,
      new T.TorusGeometry(0.208, 0.028, 8, 28),
      lime,
      0,
      0.79,
      0,
      1,
      1.26,
      1,
    );
    for (let n = -2; n <= 2; n++) {
      const chord = Math.sqrt(1 - (n * 0.36) ** 2);
      mesh(wrist, cube, white, n * 0.074, 0.79, 0, 0.013, 0.51 * chord, 0.01);
      mesh(
        wrist,
        cube,
        white,
        0,
        0.79 + n * 0.09,
        0,
        0.41 * chord,
        0.013,
        0.01,
      );
    }
    body.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });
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
    return { root, body, arm, ring, legs, wrist };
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
  const trail = Array.from({ length: 7 }, (_, j) => {
    const size = 0.084 - j * 0.01;
    const dot = mesh(scene, sphere, lime, 0, 0, 0, size, size, size);
    dot.material = new T.MeshBasicMaterial({ color: lime });
    return dot;
  });
  const up = new T.Vector3(0, 1, 0),
    velocity = new T.Vector3();
  const halo = mesh(
    shuttle,
    new T.TorusGeometry(0.155, 0.023, 8, 28),
    navy,
    0,
    0,
    0,
    1,
    1,
    1,
  );
  return (s) => {
    const { x, y, z } = s.ball,
      f = s.flight,
      t = performance.now() / 1000;
    const side = s.turn < 2 ? -1 : 1;
    shuttle.position.set(x + (f ? 0 : side * 0.48), f ? y : 2.14, z);
    if (f) {
      velocity.set(
        f.x - f.start.x,
        4.9 * f.duration * (f.duration - 2 * f.elapsed) - f.start.y,
        f.z - f.start.z,
      );
      shuttle.quaternion.setFromUnitVectors(up, velocity.normalize().negate());
    } else shuttle.quaternion.identity();
    halo.quaternion
      .copy(shuttle.quaternion)
      .invert()
      .multiply(camera.quaternion);
    shadow.position.set(shuttle.position.x, 0.04, z);
    trail.forEach((dot, j) => {
      const dt = (j + 1) * 0.021;
      dot.visible = !!f && f.elapsed > dt;
      if (!dot.visible) return;
      const u = (f.elapsed - dt) / f.duration;
      dot.position.set(
        T.MathUtils.lerp(f.start.x, f.x, u),
        (1 - u) * (f.start.y + 4.9 * f.duration ** 2 * u),
        T.MathUtils.lerp(f.start.z, f.z, u),
      );
    });
    players.forEach(({ root, body, ring, arm, legs, wrist }, i) => {
      const p = s.players[i],
        moving =
          Math.hypot(root.position.x - p.x, root.position.z - p.z) > 0.035;
      root.position.lerp(
        velocity.set(p.x, 0, p.z),
        root.position.lengthSq() ? 0.52 : 1,
      );
      const step = moving ? Math.sin(t * 17 + i) : 0;
      legs[0].rotation.x = step * 0.56;
      legs[1].rotation.x = -step * 0.56;
      ring.visible = i === s.turn && s.online.every(Boolean);
      ring.material.color.set(s.ready ? lime : white);
      const prep = ring.visible
        ? f
          ? T.MathUtils.smoothstep(f.elapsed / f.duration, 0.4, 0.72)
          : 0.45
        : 0;
      const phase = f?.from === i ? Math.min(1, f.elapsed / 0.48) : 1;
      const swing = Math.sin(Math.PI * Math.sqrt(phase));
      const jump = f?.shot === "smash" ? swing * 0.33 : 0;
      body.position.y =
        0.023 + 0.02 * Math.sin(4 * t + i) + Math.abs(step) * 0.08 + jump;
      body.rotation.y = 0.38 * prep - 0.77 * swing;
      body.rotation.x = 0.1 + 0.23 * swing - 0.15 * prep;
      arm.rotation.z = 0.15 + 0.65 * prep + 0.52 * swing;
      arm.rotation.x = -0.62 * prep + 1.85 * swing;
      wrist.rotation.z = -0.38 + 0.56 * swing;
      wrist.rotation.x = 0.44 * swing;
    });
    camera.position.x += (x * 0.23 - camera.position.x) * 0.09;
    camera.lookAt(0, 1 + Math.max(0, y - 3) * 0.25, 1.45);
    renderer.render(scene, camera);
  };
}
