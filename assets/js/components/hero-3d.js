/**
 * <Hero3D> : el Prospex SLA042J1 se construye en 3D mientras se scrollea
 * (inspirado en las animaciones de Norton Peak).
 *
 * Piezas, en orden de armado: movimiento, caja, esfera, agujas, bisel, cristal y correa.
 * La esfera, el bisel y las agujas usan la foto real del reloj como textura.
 * Unidades: 1 = 10 px de la foto del catálogo (la esfera mide 16.6 de radio).
 *
 * Requiere three.js (build UMD, global THREE) y window.SEIKO.HERO_TEXTURES.
 * Si no hay WebGL o la persona pidió "reducir movimiento", no se monta y queda la imagen fija.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.Hero3D = (root, { onStep, mode = "auto", seconds = 9 } = {}) => {
  const T = window.THREE;
  const TEX = window.SEIKO.HERO_TEXTURES;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!T || !TEX || reduce) return null;

  const canvas = root.querySelector(".hero3d__canvas");
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (e) {
    console.warn("[hero3d] sin WebGL, queda la imagen fija", e);
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x07080c, 1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 1, 2000);

  /* ---------- Entorno: un estudio oscuro con softboxes (reflejos en el metal) ---------- */
  const pmrem = new T.PMREMGenerator(renderer);
  const env = new T.Scene();
  env.background = new T.Color(0x050608);
  const box = (w, h, color, intensity, pos, look) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity), side: T.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  box(60, 20, 0xffffff, 6, [0, 40, 50], [0, 0, 0]);     // softbox principal arriba
  box(14, 80, 0x4f7cff, 5, [-60, 0, 20], [0, 0, 0]);    // tira azul a la izquierda
  box(14, 80, 0x9d8cff, 5, [60, 10, 20], [0, 0, 0]);    // tira violeta a la derecha
  box(80, 10, 0xffffff, 1.2, [0, -50, 30], [0, 0, 0]);  // relleno bajo
  scene.environment = pmrem.fromScene(env, 0.02).texture;

  const key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(30, 60, 80); scene.add(key);
  const rimA = new T.PointLight(0x4f7cff, 3500, 0, 2); rimA.position.set(-70, 20, 30); scene.add(rimA);
  const rimB = new T.PointLight(0xb6a4ff, 3000, 0, 2); rimB.position.set(70, -30, 40); scene.add(rimB);
  scene.add(new T.AmbientLight(0xffffff, 0.15));

  /* ---------- Materiales ---------- */
  const loader = new T.TextureLoader();
  const tex = (src) => { const t = loader.load(src, () => (dirty = true)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  // Perlado (graneado circular) para la platina del movimiento, dibujado en un canvas
  const perlage = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"); g.fillStyle = "#9aa0a8"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512 + 24; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < 512 + 24; x += 22) {
      const gr = g.createRadialGradient(x, y, 1, x, y, 16);
      gr.addColorStop(0, "#d9dde2"); gr.addColorStop(.6, "#a2a8b0"); gr.addColorStop(1, "rgba(120,126,134,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3);
    return t;
  })();

  const M = {
    steel: new T.MeshStandardMaterial({ color: 0xc2c7ce, metalness: 1, roughness: 0.32 }),
    plate: new T.MeshStandardMaterial({ map: perlage, metalness: 1, roughness: 0.45 }),
    gold: new T.MeshStandardMaterial({ color: 0xd4ac55, metalness: 1, roughness: 0.28 }),
    ruby: new T.MeshStandardMaterial({ color: 0xb0102a, metalness: 0.2, roughness: 0.15, emissive: 0x3a0008 }),
    pvd: new T.MeshStandardMaterial({ color: 0x2a2c31, metalness: 0.85, roughness: 0.36 }),
    copper: new T.MeshStandardMaterial({ color: 0xe0956a, metalness: 1, roughness: 0.3 }),
    rubber: new T.MeshStandardMaterial({ color: 0x08090b, metalness: 0, roughness: 0.5, envMapIntensity: 0.6 }),
    rotor: new T.MeshStandardMaterial({ color: 0x5b6068, metalness: 1, roughness: 0.38 }),
  };

  /* ---------- Piezas ---------- */
  const watch = new T.Group(); scene.add(watch);
  const parts = {};
  const part = (name, obj) => { parts[name] = obj; watch.add(obj); return obj; };

  // Engranaje: forma 2D con dientes, extruida
  const gearGeo = (r, teeth, depth, hole = r * 0.25) => {
    const s = new T.Shape(); const tooth = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a = i * tooth;
      const pts = [[r * 0.9, a], [r, a + tooth * 0.15], [r, a + tooth * 0.45], [r * 0.9, a + tooth * 0.6]];
      pts.forEach(([rr, aa], k) => (i === 0 && k === 0 ? s.moveTo : s.lineTo).call(s, rr * Math.cos(aa), rr * Math.sin(aa)));
    }
    s.closePath();
    const h = new T.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
    // brazos: tres ventanas
    if (r > 3) for (let k = 0; k < 3; k++) {
      const w = new T.Path(); const a0 = k * (Math.PI * 2 / 3) + 0.25, a1 = a0 + 1.5;
      w.absarc(0, 0, r * 0.75, a0, a1, false); w.absarc(0, 0, r * 0.38, a1, a0, true); s.holes.push(w);
    }
    return new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 });
  };

  // 1) Movimiento automático
  const movement = part("movement", new T.Group());
  const plate = new T.Mesh(new T.CylinderGeometry(15.5, 15.5, 1.4, 96), M.plate);
  plate.rotation.x = Math.PI / 2; movement.add(plate);
  const bridge = new T.Mesh(new T.CylinderGeometry(15.6, 15.6, 0.6, 96, 1, false, 0.4, 2.2), M.steel);
  bridge.rotation.x = Math.PI / 2; bridge.position.z = 1; movement.add(bridge);
  const gears = [];
  [[5.2, 40, [-5, 4]], [3.4, 28, [2.5, 6.5]], [2.4, 18, [6.5, 1]], [4.2, 32, [1, -5.5]], [1.8, 12, [-8.5, -4]]].forEach(([r, n, [x, y]], i) => {
    const g = new T.Mesh(gearGeo(r, n, 0.45), i % 2 ? M.steel : M.gold);
    g.position.set(x, y, 0.75 + (i % 3) * 0.12); g.userData.speed = (i % 2 ? -1 : 1) * (2.2 / r);
    movement.add(g); gears.push(g);
    const jewel = new T.Mesh(new T.SphereGeometry(0.42, 16, 12), M.ruby); jewel.position.set(x, y, 1.45); jewel.scale.z = 0.5; movement.add(jewel);
  });
  // volante (rueda de balance) que oscila
  const balance = new T.Group(); balance.position.set(-7.5, 4.5, 1.3);
  balance.add(new T.Mesh(new T.TorusGeometry(2.6, 0.28, 10, 48), M.gold));
  for (let k = 0; k < 3; k++) { const sp = new T.Mesh(new T.BoxGeometry(5.2, 0.22, 0.2), M.gold); sp.rotation.z = (k * Math.PI) / 3; balance.add(sp); }
  movement.add(balance);
  // rotor (masa oscilante)
  const rotorShape = new T.Shape(); rotorShape.absarc(0, 0, 14.2, 0, Math.PI, false); rotorShape.absarc(0, 0, 3.2, Math.PI, 0, true);
  const rotor = new T.Mesh(new T.ExtrudeGeometry(rotorShape, { depth: 0.7, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 2, curveSegments: 48 }), M.rotor);
  rotor.position.z = 1.9; movement.add(rotor);
  const hub = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 1, 32), M.gold); hub.rotation.x = Math.PI / 2; hub.position.z = 2.6; movement.add(hub);

  // 2) Caja (con recubrimiento PVD), tornillos y corona de cobre
  const shroudProfile = [[17.2, -2.5], [26.5, -2.5], [28.8, -1.2], [29.4, 1.5], [29.0, 4.2], [27.6, 5.6], [26.4, 6.0], [17.2, 6.0]]
    .map(([r, z]) => new T.Vector2(r, z));
  const shroud = new T.Mesh(new T.LatheGeometry(shroudProfile, 128), M.pvd);
  shroud.rotation.x = Math.PI / 2; // el eje del torno (y) pasa a ser z
  const caseG = part("case", new T.Group()); caseG.add(shroud);
  [64, 116, -64, -116].forEach((deg) => {
    const a = (deg * Math.PI) / 180;
    const bolt = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 1.2, 24), M.copper);
    bolt.rotation.x = Math.PI / 2; bolt.position.set(Math.cos(a) * 28, Math.sin(a) * 28, 5.4); caseG.add(bolt);
  });
  const crown = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 4.4, 28), M.copper);
  const ca = (-8 * Math.PI) / 180; crown.rotation.z = Math.PI / 2 + ca; crown.position.set(Math.cos(ca) * 31, Math.sin(ca) * 31, 1.8); caseG.add(crown);
  const caseBack = new T.Mesh(new T.CylinderGeometry(17.4, 17.4, 0.8, 96), M.pvd); caseBack.rotation.x = Math.PI / 2; caseBack.position.z = -2.2; caseG.add(caseBack);

  // 3) Esfera (foto real, sin agujas)
  const FACE_R = TEX.faceRadiusPx / 10; // 26.2
  const DIAL_R = 16.6;
  const faceTex = tex(TEX.face);
  const dialTex = faceTex.clone(); dialTex.needsUpdate = true;
  const k = DIAL_R / FACE_R; dialTex.repeat.set(k, k); dialTex.offset.set((1 - k) / 2, (1 - k) / 2);
  const dial = part("dial", new T.Mesh(new T.CircleGeometry(DIAL_R, 128), new T.MeshStandardMaterial({ map: dialTex, metalness: 0.1, roughness: 0.55 })));
  dial.position.z = 3.2;

  // 4) Agujas (planos con la foto de cada aguja, centrados en el eje)
  const hands = {};
  [["hour", 3.45], ["minute", 3.7], ["second", 3.95]].forEach(([name, z]) => {
    const size = (TEX.meta[name].halfPx * 2) / 10;
    const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshStandardMaterial({ map: tex(TEX[name]), transparent: true, alphaTest: 0.04, metalness: 0.3, roughness: 0.4 }));
    // el eje de las agujas está 0.15 a la izquierda del centro de la esfera en la foto
    const pivot = new T.Group(); pivot.position.set(-0.15, 0, z); pivot.add(m); hands[name] = pivot; part(`hand_${name}`, pivot);
  });

  // 5) Bisel: anillo de cobre con el inserto de la foto encima
  const bezel = part("bezel", new T.Group());
  const bezelTop = new T.Mesh(new T.RingGeometry(DIAL_R + 0.2, FACE_R, 160, 1), new T.MeshStandardMaterial({ map: faceTex, metalness: 0.55, roughness: 0.35, transparent: true }));
  bezelTop.position.z = 7.05; bezel.add(bezelTop);
  const bezelSide = new T.Mesh(new T.LatheGeometry([[DIAL_R + 0.2, 6.0], [FACE_R - 0.2, 6.0], [FACE_R + 0.15, 6.4], [FACE_R + 0.1, 6.95], [FACE_R - 0.3, 7.05]].map(([r, z]) => new T.Vector2(r, z)), 160), M.copper);
  bezelSide.rotation.x = Math.PI / 2; bezel.add(bezelSide);

  // 6) Cristal
  const crystal = part("crystal", new T.Mesh(new T.CylinderGeometry(17.2, 17.2, 0.9, 96),
    new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.12, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.2 })));
  crystal.rotation.x = Math.PI / 2; crystal.position.z = 6.4;

  // 7) Correa de silicona: dos tramos que se curvan hacia atrás
  const strapGeo = () => {
    const g = new T.BoxGeometry(22, 34, 3.4, 10, 40, 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 17; // 0..34 desde la caja
      p.setY(i, y + 22);
      p.setZ(i, p.getZ(i) - 0.012 * y * y);
      p.setX(i, p.getX(i) * (1 - 0.0035 * y)); // se angosta un poco
      if (p.getZ(i) > -0.012 * y * y) p.setZ(i, p.getZ(i) + (y > 6 ? 0.18 * Math.sign(Math.sin(y * 1.6)) : 0)); // estrías
    }
    g.computeVertexNormals(); return g;
  };
  const strap = part("strap", new T.Group());
  const strapTop = new T.Mesh(strapGeo(), M.rubber); strapTop.position.z = -0.5; strap.add(strapTop);
  const strapBot = new T.Mesh(strapGeo(), M.rubber); strapBot.rotation.z = Math.PI; strapBot.position.z = -0.5; strap.add(strapBot);

  /* ---------- Línea de tiempo del armado (progreso 0 a 1) ---------- */
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
  const span = (p, a, b) => ease((p - a) / (b - a));
  // cada pieza: ventana [desde, hasta], desplazamiento inicial y giro inicial (z)
  const plan = {
    movement:    { w: [0.00, 0.08], from: [0, 0, -14], rot: 0.6, scale: 0.9 },
    case:        { w: [0.10, 0.26], from: [0, 0, 32], rot: 1.6 },
    dial:        { w: [0.26, 0.38], from: [0, 0, 34], rot: -1.2 },
    hand_hour:   { w: [0.38, 0.45], from: [0, 0, 24], rot: -3.2 },
    hand_minute: { w: [0.41, 0.48], from: [0, 0, 26], rot: 4.4 },
    hand_second: { w: [0.44, 0.51], from: [0, 0, 28], rot: -6.0 },
    bezel:       { w: [0.51, 0.63], from: [0, 0, 30], rot: 2.4 },
    crystal:     { w: [0.63, 0.69], from: [0, 0, 22], rot: 0 },
    strap:       { w: [0.69, 0.84], from: [0, 0, 0], rot: 0, strap: true },
  };
  const steps = [
    { at: 0.0, label: "Movimiento automático" },
    { at: 0.10, label: "Caja de acero con recubrimiento PVD" },
    { at: 0.26, label: "Esfera" },
    { at: 0.38, label: "Agujas" },
    { at: 0.51, label: "Bisel" },
    { at: 0.63, label: "Cristal" },
    { at: 0.69, label: "Correa de silicona" },
    { at: 0.86, label: "SLA042J1" },
  ];
  let stepIdx = -1;
  // Posición final de cada pieza (la animación suma un desplazamiento que va a cero)
  Object.values(parts).forEach((o) => (o.userData.base = o.position.clone()));

  function pose(p, time) {
    for (const [name, cfg] of Object.entries(plan)) {
      const obj = parts[name]; const t = span(p, cfg.w[0], cfg.w[1]);
      obj.visible = p >= cfg.w[0] - 0.015;
      if (cfg.strap) {
        strapTop.position.y = (1 - t) * 40; strapBot.position.y = -(1 - t) * 40;
        strapTop.visible = strapBot.visible = obj.visible;
        continue;
      }
      const b = obj.userData.base;
      obj.position.set(b.x + cfg.from[0] * (1 - t), b.y + cfg.from[1] * (1 - t), b.z + cfg.from[2] * (1 - t));
      obj.rotation.z = cfg.rot * (1 - t);
      const s0 = cfg.scale || 1.06; const s = s0 + (1 - s0) * t; obj.scale.setScalar(name.startsWith("hand") ? 1 : s);
    }
    // el rotor y los engranajes trabajan mientras el movimiento está a la vista
    const run = 1 - span(p, 0.28, 0.4);
    rotor.rotation.z = p * 9 + time * 0.25 * run;
    gears.forEach((g) => (g.rotation.z = time * g.userData.speed * run + p * 6 * g.userData.speed));
    balance.rotation.z = Math.sin(time * 9) * 1.2 * run;
    // agujas: al final avanzan despacio (el segundero barre)
    const live = span(p, 0.84, 1);
    hands.second.children[0].rotation.z = -(time * 0.105) * live;

    // Cámara: orbita desde arriba y de costado hasta quedar de frente
    const o = ease(p / 0.92);
    const az = T.MathUtils.lerp(0.9, 0.0, o);              // giro alrededor del reloj
    const el = T.MathUtils.lerp(0.95, 0.06, o);            // inclinación (0 = de frente)
    const fit = (aspect < 0.8 ? 1.55 : 1);                 // en vertical, más lejos
    // de cerca durante el armado, y al final se aleja hasta ver el reloj entero con la correa
    const dist = T.MathUtils.lerp(96, 152, ease(Math.max(0, (p - 0.55) / 0.35))) * fit;
    camera.position.set(Math.sin(az) * Math.sin(el) * dist, -Math.cos(az) * Math.sin(el) * dist, Math.cos(el) * dist);
    camera.up.set(0, 0, 1).lerp(new T.Vector3(0, 1, 0), o).normalize();
    // al final el reloj se corre a la derecha para dejar lugar al texto (solo en pantallas anchas)
    // en pantallas anchas el reloj queda a la derecha del texto: al empezar y al terminar
    const shift = aspect > 1.1 ? T.MathUtils.lerp(-20, 0, span(p, 0.03, 0.16)) + T.MathUtils.lerp(0, -22, span(p, 0.84, 1)) : 0;
    // en pantallas angostas, al empezar el movimiento sube para no quedar detrás del titular
    const lift = aspect > 1.1 ? 0 : T.MathUtils.lerp(-16, 0, span(p, 0.03, 0.16));
    camera.lookAt(shift, aspect > 1.1 ? 0 : -10 * o, lift);
    watch.rotation.z = (1 - o) * -0.4;

    const idx = steps.reduce((acc, s, i) => (p >= s.at ? i : acc), 0);
    if (idx !== stepIdx) { stepIdx = idx; onStep && onStep(idx, steps); }
  }

  /* ---------- Tamaño, scroll y render ---------- */
  let aspect = 1, dirty = true, visible = true, target = 0, current = 0, t0 = performance.now();
  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false); aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix(); dirty = true;
  }
  new ResizeObserver(resize).observe(root); resize();

  const intro = root.closest(".intro");
  const auto = mode === "auto";
  // "scroll": el armado avanza a la par del scroll.
  // "auto": el primer scroll lo dispara y después se arma solo, en `seconds` segundos.
  let startedAt = null;
  function readScroll(now) {
    const r = intro.getBoundingClientRect();
    if (auto) {
      if (startedAt === null && r.top < -2) startedAt = now;
      target = startedAt === null ? 0 : Math.min(1, (now - startedAt) / (seconds * 1000));
      return;
    }
    const total = r.height - innerHeight;
    target = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  if (auto) {
    // Si la página abre más abajo (recarga a mitad de página), el reloj ya está armado
    const r0 = intro.getBoundingClientRect();
    if (r0.bottom < innerHeight * 0.5) { startedAt = -Infinity; target = current = 1; }
    // La rueda, el gesto o una tecla también lo disparan, aunque la página todavía no se haya movido
    const kick = () => { if (startedAt === null) startedAt = performance.now(); };
    addEventListener("wheel", (e) => e.deltaY > 0 && kick(), { passive: true });
    addEventListener("touchmove", kick, { passive: true, once: true });
    addEventListener("keydown", (e) => ["ArrowDown", "PageDown", " ", "End"].includes(e.key) && kick());
    intro.classList.add("is-auto");
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(intro);

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    readScroll(performance.now());   // misma base de tiempo que el disparo por rueda/tecla
    current += (target - current) * (auto ? 0.2 : 0.12);   // suavizado
    if (Math.abs(target - current) < 0.0004) current = target;
    pose(current, (now - t0) / 1000);
    renderer.render(scene, camera);
    root.style.setProperty("--p", current.toFixed(4));
  }
  pose(0, 0); renderer.render(scene, camera);
  root.classList.add("is-3d");
  requestAnimationFrame(frame);
  return { steps, get progress() { return current; } };
};
