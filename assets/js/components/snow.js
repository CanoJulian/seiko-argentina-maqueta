/**
 * <Snow> : nieve de temporada (inspirada en cartier.com).
 * Se activa sola en diciembre (config.SNOW = "auto"), con ?nieve=1 para probarla.
 * - Canvas fijo que no bloquea clics.
 * - Se pausa con la pestaña oculta y no corre con "reducir movimiento".
 * - El visitante puede apagarla; la elección se recuerda en este navegador.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.Snow = (() => {
  const KEY = "seiko-snow-off";
  const store = {
    get() { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } },
    set(v) { try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch {} },
  };

  function isSeason() {
    const setting = window.SEIKO.config.SNOW;
    const forced = new URLSearchParams(location.search).get("nieve");
    if (forced === "1") return true;
    if (forced === "0" || setting === false) return false;
    if (setting === true) return true;
    return new Date().getMonth() === 11; // diciembre
  }

  let canvas, ctx, flakes = [], raf = 0, running = false, last = 0, w = 0, h = 0, dpr = 1;
  const dark = matchMedia("(prefers-color-scheme: dark)");

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(Math.min(140, (w * h) / 11000));
    while (flakes.length < target) flakes.push(make(true));
    flakes.length = target;
  }

  function make(anywhere) {
    const z = Math.random(); // profundidad: 0 lejos, 1 cerca
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + z * 2.6,
      vy: 18 + z * 42,          // px por segundo
      sway: 8 + Math.random() * 22,
      phase: Math.random() * Math.PI * 2,
      freq: 0.3 + Math.random() * 0.6,
      a: 0.35 + z * 0.55,
    };
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - (last || t)) / 1000, 0.05);
    last = t;
    ctx.clearRect(0, 0, w, h);
    // En tema claro los copos llevan un tono azul grisáceo para verse sobre fondos blancos
    const base = "255,255,255"; // el sitio es siempre oscuro
    for (const f of flakes) {
      f.phase += f.freq * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.phase) * f.sway * dt + 6 * dt; // leve viento
      if (f.y > h + 8) Object.assign(f, make(false));
      if (f.x > w + 8) f.x = -8;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${base},${f.a})`;
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "snow";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);
      ctx = canvas.getContext("2d");
      addEventListener("resize", () => running && size());
    }
    canvas.hidden = false;
    size();
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    if (canvas) { ctx.clearRect(0, 0, w, h); canvas.hidden = true; }
  }

  function init() {
    if (!isSeason()) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const btn = document.querySelector(".snow-toggle");
    let on = !store.get() && !reduce;

    const sync = () => {
      on ? start() : stop();
      if (btn) {
        btn.setAttribute("aria-pressed", on);
        btn.setAttribute("aria-label", on ? "Apagar nieve" : "Encender nieve");
      }
    };
    if (btn) {
      btn.hidden = false;
      btn.addEventListener("click", () => { on = !on; store.set(!on); sync(); });
    }
    document.addEventListener("visibilitychange", () => {
      if (!on) return;
      document.hidden ? stop() : start();
    });
    sync();
  }

  return { init };
})();
