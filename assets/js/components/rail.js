/**
 * <Rail> : carrusel horizontal de relojes para una colección.
 * Usa scroll-snap nativo (táctil y trackpad), flechas, arrastre con mouse
 * y una barra de progreso. Los modelos "Próximamente" se agrupan en una sola card.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.SoonCard = (watches, collection) => {
  const { esc } = window.SEIKO.ui;
  const el = document.createElement("article");
  el.className = "soon-card";
  el.innerHTML = `
    <div class="soon-card__top">
      <i class="ph ph-hourglass-medium" aria-hidden="true"></i>
      <p class="soon-card__label">Próximamente</p>
      <h3>${watches.length} ${watches.length === 1 ? "modelo nuevo" : "modelos nuevos"}</h3>
    </div>
    <ul class="soon-card__list">
      ${watches.map((w) => `<li><button type="button" data-code="${esc(w.code)}">${esc(w.code)} <span>${esc(w.series)}</span></button></li>`).join("")}
    </ul>
    <a class="link-btn" href="${window.SEIKO.catalog.whatsappUrl(`Hola, quisiera saber cuándo llegan los nuevos ${collection.name}.`)}" target="_blank" rel="noopener">
      Avisame cuando lleguen <i class="ph ph-arrow-up-right"></i>
    </a>`;
  return el;
};

window.SEIKO.ui.Rail = (collection, watches, onOpen) => {
  const { esc, WatchCard, SoonCard } = window.SEIKO.ui;
  const available = watches.filter((w) => w.status !== "soon");
  const soon = watches.filter((w) => w.status === "soon");

  const el = document.createElement("section");
  el.className = "rail";
  el.id = `rail-${collection.id}`;
  el.setAttribute("aria-label", collection.name);
  el.innerHTML = `
    <header class="rail__head">
      <div>
        <h3 class="rail__title">${esc(collection.name)}</h3>
        <p class="rail__tag">${esc(collection.tagline)} <span>${watches.length} modelos</span></p>
      </div>
      <div class="rail__nav">
        <button type="button" class="icon-btn rail__btn" data-dir="-1" aria-label="Anteriores"><i class="ph ph-arrow-left"></i></button>
        <button type="button" class="icon-btn rail__btn" data-dir="1" aria-label="Siguientes"><i class="ph ph-arrow-right"></i></button>
      </div>
    </header>
    <div class="rail__viewport">
      <div class="rail__track" tabindex="0" role="group" aria-roledescription="carrusel"></div>
    </div>
    <div class="rail__progress" aria-hidden="true"><span></span></div>`;

  const track = el.querySelector(".rail__track");
  const frag = document.createDocumentFragment();
  available.forEach((w, i) => frag.appendChild(WatchCard(w, i)));
  if (soon.length) frag.appendChild(SoonCard(soon, collection));
  track.appendChild(frag);

  // Detalle de un modelo
  track.addEventListener("click", (e) => {
    if (track.dataset.dragged === "1") { e.preventDefault(); e.stopPropagation(); return; }
    const open = e.target.closest("[data-action='open']");
    const soonBtn = e.target.closest(".soon-card [data-code]");
    if (open) onOpen(open.closest(".watch-card").dataset.code);
    if (soonBtn) onOpen(soonBtn.dataset.code);
  }, true);

  // Flechas: avanzan de a "una pantalla" de cards
  const step = () => track.clientWidth * 0.85;
  el.querySelectorAll(".rail__btn").forEach((b) =>
    b.addEventListener("click", () => track.scrollBy({ left: step() * +b.dataset.dir, behavior: "smooth" })));

  // Flechas deshabilitadas en los extremos (IntersectionObserver, sin listeners de scroll)
  const [prev, next] = el.querySelectorAll(".rail__btn");
  const items = track.children;
  const edges = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.target === items[0]) prev.disabled = e.intersectionRatio > 0.9;
      if (e.target === items[items.length - 1]) next.disabled = e.intersectionRatio > 0.9;
    });
  }, { root: track, threshold: [0, 0.9, 1] });
  edges.observe(items[0]);
  edges.observe(items[items.length - 1]);

  // Barra de progreso: animación ligada al scroll (CSS) o fallback con las cards visibles
  if (!CSS.supports("animation-timeline: scroll()")) {
    const bar = el.querySelector(".rail__progress span");
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      const idx = [...items].map((n, i) => (visible.has(n) ? i : -1)).filter((i) => i >= 0);
      if (!idx.length) return;
      const last = Math.max(...idx);
      bar.style.transform = `scaleX(${(last + 1) / items.length})`;
    }, { root: track, threshold: 0.6 });
    [...items].forEach((n) => io.observe(n));
  }

  // Arrastrar con el mouse (en táctil el scroll nativo ya lo resuelve)
  let startX = 0, startScroll = 0, down = false, moved = 0;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = 0; startX = e.clientX; startScroll = track.scrollLeft;
    track.dataset.dragged = "0";
  });
  track.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6 && !track.classList.contains("is-dragging")) {
      track.classList.add("is-dragging");
      track.setPointerCapture(e.pointerId);
    }
    if (moved > 6) track.scrollLeft = startScroll - dx;
  });
  const end = () => {
    if (!down) return;
    down = false;
    track.dataset.dragged = moved > 6 ? "1" : "0";
    track.classList.remove("is-dragging");
    setTimeout(() => (track.dataset.dragged = "0"), 50);
  };
  track.addEventListener("pointerup", end);
  track.addEventListener("pointercancel", end);
  track.addEventListener("dragstart", (e) => e.preventDefault());

  // Teclado: flechas izquierda/derecha cuando el carrusel tiene foco
  track.addEventListener("keydown", (e) => {
    if (e.target !== track) return;
    if (e.key === "ArrowRight") { e.preventDefault(); track.scrollBy({ left: step(), behavior: "smooth" }); }
    if (e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: -step(), behavior: "smooth" }); }
  });

  return el;
};
