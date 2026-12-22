/**
 * Orquestador de la página: pide datos al servicio y monta cada sección.
 */
(async () => {
  const { catalog, ui, config } = window.SEIKO;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [collections, watches, stores] = await Promise.all([
    catalog.getCollections(),
    catalog.getWatches(),
    catalog.getStores(),
  ]);
  const byCode = new Map(watches.map((w) => [w.code, w]));

  /* ---------- Links globales ---------- */
  $$("[data-link]").forEach((a) => (a.href = config.LINKS[a.dataset.link]));
  $$("[data-wa]").forEach((a) => (a.href = catalog.whatsappUrl(a.dataset.wa || "Hola, quisiera hacer una consulta.")));
  $$("[data-phone]").forEach((el) => (el.textContent = config.PHONE_DISPLAY));
  $$("[data-maps]").forEach((a) => (a.href = catalog.mapsUrl(config.BOUTIQUE.mapsQuery)));
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Nav: estado al scrollear (IntersectionObserver, sin scroll listeners) ---------- */
  const nav = $(".nav");
  new IntersectionObserver(([e]) => nav.classList.toggle("is-scrolled", !e.isIntersecting)).observe($("#top-sentinel"));

  const menuBtn = $(".nav__toggle");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
  }));

  /* ---------- Hero: modelo destacado rotativo ---------- */
  const featured = window.SEIKO.FEATURED.map((c) => byCode.get(c)).filter(Boolean);
  const stage = $(".hero__stage");
  const thumbs = $(".hero__thumbs");
  const caption = $(".hero__caption");
  const spotInfo = $(".spotlight__info");
  let current = 0;
  let timer;

  stage.innerHTML = featured.map((w, i) => `
    <figure class="hero__slide ${i === 0 ? "is-active" : ""}" data-i="${i}">
      ${ui.media(w, { eager: i === 0 })}
    </figure>`).join("");
  thumbs.innerHTML = featured.map((w, i) => `
    <button type="button" class="hero__thumb ${i === 0 ? "is-active" : ""}" data-i="${i}" aria-label="Ver ${w.code}">
      ${ui.media(w)}
    </button>`).join("");

  function showSlide(i) {
    current = (i + featured.length) % featured.length;
    $$(".hero__slide", stage).forEach((s, k) => s.classList.toggle("is-active", k === current));
    $$(".hero__thumb", thumbs).forEach((t, k) => t.classList.toggle("is-active", k === current));
    const w = featured[current];
    caption.innerHTML = `<strong>${w.code}</strong> ${ui.collectionName(w.collection)} ${w.series}`;
    caption.onclick = () => ui.WatchModal.open(w);
    const b = ui.badge(w);
    spotInfo.innerHTML = `
      <div class="spotlight__model">
        <p class="watch-card__line">${ui.esc(ui.collectionName(w.collection))} <span>${ui.esc(w.series)}</span></p>
        <p class="spotlight__code">${ui.esc(w.code)}</p>
        ${b ? `<span class="badge badge--inline ${b.cls}">${b.label}</span>` : ""}
        <ul class="tags">${ui.specs(w).map((t) => `<li>${ui.esc(t)}</li>`).join("")}</ul>
      </div>
      <div class="spotlight__ctas">
        <button type="button" class="btn btn--primary" data-spot-open>Ver detalle</button>
        <a class="btn btn--ghost" href="${catalog.whatsappUrl(`Hola, quisiera consultar por el Seiko ${w.code}.`)}" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo"></i> Consultar</a>
      </div>`;
    spotInfo.querySelector("[data-spot-open]").onclick = () => ui.WatchModal.open(w);
  }
  let spotVisible = false;
  function autoplay() {
    clearInterval(timer);
    if (reduceMotion || !spotVisible) return;
    timer = setInterval(() => showSlide(current + 1), 5200);
  }
  new IntersectionObserver(([e]) => { spotVisible = e.isIntersecting; autoplay(); }, { threshold: 0.3 })
    .observe($(".spotlight"));
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest(".hero__thumb");
    if (!b) return;
    showSlide(+b.dataset.i);
    autoplay();
  });
  stage.addEventListener("click", () => ui.WatchModal.open(featured[current]));
  stage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ui.WatchModal.open(featured[current]); }
  });
  showSlide(0);
  autoplay();

  /* ---------- Colecciones: cuatro columnas ---------- */
  const colList = $(".collections");
  colList.innerHTML = collections.map((c) => {
    const count = watches.filter((w) => w.collection === c.id).length;
    return `
      <li class="collection">
        <span class="collection__img" aria-hidden="true"><img src="${config.IMAGE_BASE + c.hero}" alt="" loading="lazy" onerror="this.remove()"></span>
        <h3 class="collection__name">${ui.esc(c.name)}</h3>
        <p class="collection__tag">${ui.esc(c.tagline)}</p>
        <p class="collection__count">${count} modelos</p>
        <button type="button" class="pill pill--sm" data-tab="${c.id}">Ver colección</button>
      </li>`;
  }).join("");

  /* ---------- Catálogo: una colección a la vez, fila de cuatro relojes ---------- */
  const rails = $(".rails");
  const results = $(".catalog__results");
  const grid = $(".catalog__grid");
  const search = $("#search");
  const resultCount = $(".catalog__count");
  const empty = $(".catalog__empty");
  const tabsBox = $(".collection-tabs");
  const catNote = $(".catalog__note");
  const arrows = $$(".catalog__arrows .round-btn");
  const openModel = (code) => ui.WatchModal.open(byCode.get(code));
  const railById = {};
  let activeId = null;

  collections.forEach((c) => {
    const list = watches.filter((w) => w.collection === c.id);
    if (!list.length) return;
    const rail = ui.Rail(c, list, openModel);
    rail.hidden = true;
    rails.appendChild(rail);
    railById[c.id] = rail;
  });
  tabsBox.innerHTML = collections.filter((c) => railById[c.id]).map((c) => `
    <button type="button" class="ctab" role="tab" data-id="${c.id}" aria-selected="false">
      ${ui.esc(c.name)} <span>${watches.filter((w) => w.collection === c.id).length}</span>
    </button>`).join("");

  // Las flechas compartidas copian el estado (habilitado/deshabilitado) de las del carrusel activo
  let mirror;
  function syncArrows() {
    const own = $$(".rail__btn", railById[activeId]);
    arrows.forEach((a, i) => (a.disabled = !!own[i]?.disabled));
  }
  function selectCollection(id, { focus = false } = {}) {
    if (!railById[id]) return;
    activeId = id;
    const c = collections.find((x) => x.id === id);
    Object.entries(railById).forEach(([k, r]) => (r.hidden = k !== id));
    $$(".ctab", tabsBox).forEach((t) => t.setAttribute("aria-selected", t.dataset.id === id));
    catNote.textContent = c.tagline;
    const rail = railById[id];
    rail.querySelector(".rail__track").scrollLeft = 0;
    rail.classList.remove("is-animating"); void rail.offsetWidth; rail.classList.add("is-animating");
    mirror?.disconnect();
    mirror = new MutationObserver(syncArrows);
    $$(".rail__btn", rail).forEach((b) => mirror.observe(b, { attributes: true, attributeFilter: ["disabled"] }));
    syncArrows();
    if (focus) $(`.ctab[data-id="${id}"]`, tabsBox).focus();
  }
  tabsBox.addEventListener("click", (e) => {
    const t = e.target.closest(".ctab");
    if (t) { clearSearch(); selectCollection(t.dataset.id); }
  });
  tabsBox.addEventListener("keydown", (e) => {
    const ids = $$(".ctab", tabsBox).map((t) => t.dataset.id);
    const i = ids.indexOf(activeId);
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (dir) { e.preventDefault(); selectCollection(ids[(i + dir + ids.length) % ids.length], { focus: true }); }
  });
  arrows.forEach((a) => a.addEventListener("click", () => {
    const track = railById[activeId].querySelector(".rail__track");
    track.scrollBy({ left: track.clientWidth * 0.75 * +a.dataset.dir, behavior: reduceMotion ? "auto" : "smooth" });
  }));
  selectCollection(Object.keys(railById)[0]);

  // Botones que llevan a una colección (columnas, "Ver Prospex")
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    clearSearch();
    selectCollection(t.dataset.tab);
    $("#catalogo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
  // Botones que abren un modelo (referencia de la intro)
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => openModel(b.dataset.open)));

  // Buscar reemplaza los carruseles por una grilla de resultados
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      rails.hidden = false; results.hidden = true; empty.hidden = true;
      $(".catalog__arrows").hidden = false;
      return;
    }
    $(".catalog__arrows").hidden = true;
    const list = watches
      .filter((w) => [w.code, w.series, ui.collectionName(w.collection), ...ui.specs(w)].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (a.status === "soon") - (b.status === "soon"));
    const frag = document.createDocumentFragment();
    list.forEach((w, i) => frag.appendChild(ui.WatchCard(w, i)));
    grid.replaceChildren(frag);
    grid.classList.remove("is-animating");
    void grid.offsetWidth;
    grid.classList.add("is-animating");
    resultCount.textContent = `${list.length} ${list.length === 1 ? "resultado" : "resultados"} para "${q}"`;
    rails.hidden = true;
    results.hidden = list.length === 0;
    empty.hidden = list.length > 0;
  }
  function clearSearch() { search.value = ""; renderSearch(""); }

  let debounce;
  search.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => renderSearch(search.value), 140);
  });
  $(".catalog__reset").addEventListener("click", () => { clearSearch(); search.focus(); });
  grid.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action='open']");
    if (t) openModel(t.closest(".watch-card").dataset.code);
  });


  /* ---------- Sección de video: carga YouTube recién al tocar ---------- */
  const film = $(".film__frame");
  if (film && config.VIDEO_ID) {
    film.style.backgroundImage = `url(https://i.ytimg.com/vi/${config.VIDEO_ID}/hqdefault.jpg)`;
    film.querySelector(".film__play").addEventListener("click", () => {
      film.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${config.VIDEO_ID}?autoplay=1&rel=0"
        title="Video de Seiko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      film.classList.add("is-playing");
      film.querySelector("iframe").focus();
    }, { once: true });
  }

  /* ---------- Video del hero y nieve de temporada ---------- */
  /* ---------- Hero 3D: el reloj se construye con el scroll ---------- */
  const hero = $(".hero3d");
  const stepsList = $(".hero3d__steps");
  const heroParams = new URLSearchParams(location.search);
  const heroMode = heroParams.get("hero") || config.HERO_MODE;
  const heroSeconds = Number(heroParams.get("segundos")) || config.HERO_SECONDS;
  const h3d = ui.Hero3D(hero, {
    mode: heroMode, seconds: heroSeconds,
    onStep(i, steps) {
      if (!stepsList.children.length) {
        stepsList.innerHTML = steps.slice(0, -1).map((s) => `<li>${ui.esc(s.label)}</li>`).join("");
      }
      [...stepsList.children].forEach((li, k) => {
        li.classList.toggle("is-done", k < i);
        li.classList.toggle("is-active", k === i);
      });
      hero.classList.toggle("is-building", i > 0);
      hero.classList.toggle("is-final", i === steps.length - 1);
    },
  });
  if (h3d) hero.closest(".intro").classList.add("is-3d");
  document.documentElement.classList.remove("h3d-pending");
  ui.Snow.init();

  /* ---------- Puntos de venta ---------- */
  const storeGrid = $(".stores__grid");
  const tabs = $$(".tab");
  const regionSel = $("#region");
  const storeState = { tier: "premium", region: "all" };

  function renderRegions() {
    const regions = [...new Set(stores.filter((s) => s.tier === storeState.tier).map((s) => s.region))];
    regionSel.innerHTML = `<option value="all">Todas las regiones</option>` +
      regions.map((r) => `<option value="${ui.esc(r)}">${ui.esc(r)}</option>`).join("");
    regionSel.value = "all";
    storeState.region = "all";
  }
  function renderStores() {
    const list = stores.filter((s) => s.tier === storeState.tier && (storeState.region === "all" || s.region === storeState.region));
    const frag = document.createDocumentFragment();
    list.forEach((s, i) => frag.appendChild(ui.StoreCard(s, i)));
    storeGrid.replaceChildren(frag);
    storeGrid.classList.remove("is-animating");
    void storeGrid.offsetWidth;
    storeGrid.classList.add("is-animating");
  }
  tabs.forEach((t) => t.addEventListener("click", () => {
    tabs.forEach((x) => x.setAttribute("aria-selected", x === t));
    storeState.tier = t.dataset.tier;
    renderRegions();
    renderStores();
  }));
  regionSel.addEventListener("change", () => { storeState.region = regionSel.value; renderStores(); });
  renderRegions();
  renderStores();

  /* ---------- Formulario de contacto -> WhatsApp ---------- */
  const modelSel = $("#c-model");
  modelSel.innerHTML = `<option value="">Consulta general</option>` + collections.map((c) => `
    <optgroup label="${ui.esc(c.name)}">
      ${watches.filter((w) => w.collection === c.id).map((w) => `<option>${w.code}</option>`).join("")}
    </optgroup>`).join("");

  const form = $("#contact-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#c-name");
    const msg = $("#c-msg");
    let ok = true;
    [name, msg].forEach((f) => {
      const invalid = !f.value.trim();
      f.closest(".field").classList.toggle("has-error", invalid);
      f.setAttribute("aria-invalid", invalid);
      if (invalid) ok = false;
    });
    if (!ok) return;
    const text = `Hola, soy ${name.value.trim()}.${modelSel.value ? ` Consulta por el Seiko ${modelSel.value}.` : ""} ${msg.value.trim()}`;
    window.open(catalog.whatsappUrl(text), "_blank", "noopener");
  });
  $$("#contact-form input, #contact-form textarea").forEach((f) =>
    f.addEventListener("input", () => f.closest(".field").classList.remove("has-error")));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$("[data-reveal]").forEach((el) => io.observe(el));

  /* ---------- Contador animado (1965) ---------- */
  const counter = $("[data-count]");
  if (counter) {
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const end = +counter.dataset.count;
      if (reduceMotion) { counter.textContent = end; return; }
      const start = end - 60, t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        counter.textContent = Math.round(start + (end - start) * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 }).observe(counter);
  }

  document.documentElement.classList.add("is-ready");
})();
