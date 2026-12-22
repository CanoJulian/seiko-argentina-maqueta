/**
 * Orquestador de la página: pide datos al servicio y monta cada sección.
 */
(async () => {
  const { catalog, ui, config } = window.SEIKO;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const esc = ui.esc;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const [collections, watches, stores] = await Promise.all([
    catalog.getCollections(),
    catalog.getWatches(),
    catalog.getStores(),
  ]);
  const byCode = new Map(watches.map((w) => [w.code, w]));
  const STYLE = window.SEIKO.COLLECTION_STYLE;
  const img = (file) => config.IMAGE_BASE + file;
  // Texto de la ficha de cada reloj, para el buscador y las categorías
  const specText = (w) => (w.specs || []).flatMap((s) => s.rows.map((r) => `${r.label}: ${[].concat(r.value).join(", ")}`)).join(" | ");
  const haystack = new Map(watches.map((w) => [w.code,
    [w.code, ui.collectionName(w.collection), w.series, ...ui.specs(w), specText(w), ui.badge(w)?.label || ""].join(" ").toLowerCase()]));

  /* ---------- Links globales ---------- */
  $$("[data-link]").forEach((a) => (a.href = config.LINKS[a.dataset.link]));
  $$("[data-wa]").forEach((a) => (a.href = catalog.whatsappUrl(a.dataset.wa || "Hola, quisiera hacer una consulta.")));
  $$("[data-phone]").forEach((el) => (el.textContent = config.PHONE_DISPLAY));
  $$("[data-maps]").forEach((a) => (a.href = catalog.mapsUrl(config.BOUTIQUE.mapsQuery)));
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Menú del celular ---------- */
  const drawer = $("#drawer");
  const menuBtn = $(".header__menu");
  const setMenu = (open) => {
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menuBtn.querySelector("i").className = open ? "ph ph-x" : "ph ph-list";
    document.body.classList.toggle("menu-open", open);
  };
  menuBtn.addEventListener("click", () => setMenu(drawer.hidden));
  $$("#drawer a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) setMenu(false); });

  /* ---------- Ficha de un reloj (cualquier [data-open]) ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open]");
    if (!t) return;
    const w = byCode.get(t.dataset.open);
    if (w) { e.preventDefault(); ui.WatchModal.open(w); }
  });

  /* ---------- Hero: carrusel de banners ---------- */
  const track = $(".hero__track");
  const dots = $(".hero__dots");
  const slides = window.SEIKO.HERO_SLIDES.map((s, i) => {
    const el = document.createElement("article");
    el.className = "slide";
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "banner");
    el.setAttribute("aria-label", `${i + 1} de ${window.SEIKO.HERO_SLIDES.length}`);
    if (s.type === "photo") {
      el.classList.add("slide--photo", "slide--light");
      el.innerHTML = `
        <img class="slide__bg" src="${esc(s.image)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} />
        <div class="slide__copy">
          <p class="slide__kicker">${esc(s.kicker)}</p>
          <h2 class="slide__title">${esc(s.title)}</h2>
          <p class="slide__text">${esc(s.text)}</p>
          <button type="button" class="slide__btn" data-open="${esc(s.open)}">${esc(s.cta)}</button>
        </div>`;
    } else {
      const c = collections.find((x) => x.id === s.collection);
      const st = STYLE[s.collection] || {};
      el.classList.add(st.ink === "dark" ? "slide--dark" : "slide--light");
      el.style.background = st.bg;
      el.innerHTML = `
        <img class="slide__watch" src="${esc(img(s.watch))}" alt="" loading="lazy" />
        <div class="slide__copy">
          <h2 class="slide__title slide__title--brand">${esc(c.name)}</h2>
          <p class="slide__text">${esc(c.tagline)}</p>
          <button type="button" class="slide__btn" data-tab="${esc(c.id)}">${esc(s.cta)}</button>
        </div>`;
    }
    track.appendChild(el);
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Banner ${i + 1}`);
    dot.addEventListener("click", () => { go(i); restart(); });
    dots.appendChild(dot);
    return el;
  });
  let current = 0, timer = 0, paused = reduceMotion;
  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle("is-active", k === current);
      s.setAttribute("aria-hidden", k !== current);
      s.inert = k !== current;
    });
    [...dots.children].forEach((d, k) => d.setAttribute("aria-selected", k === current));
  }
  const pauseBtn = $(".hero__pause");
  function restart() {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => go(current + 1), 6000);
    pauseBtn.setAttribute("aria-label", paused ? "Reproducir carrusel" : "Pausar carrusel");
    pauseBtn.querySelector("i").className = paused ? "ph ph-play" : "ph ph-pause";
  }
  pauseBtn.addEventListener("click", () => { paused = !paused; restart(); });
  // Deslizar con el dedo
  let x0 = null;
  track.addEventListener("pointerdown", (e) => (x0 = e.clientX));
  track.addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { go(current + (dx < 0 ? 1 : -1)); restart(); }
  });
  go(0); restart();
  ui.Snow.init();

  /* ---------- Recomendados ---------- */
  $(".recs__grid").innerHTML = window.SEIKO.RECOMMENDED.map((c) => byCode.get(c)).filter(Boolean).map((w) => `
    <li>
      <button type="button" class="rec" data-open="${esc(w.code)}">
        <img src="${esc(catalog.imageUrl(w))}" alt="" loading="lazy" />
        <span class="rec__col">${esc(ui.collectionName(w.collection))}</span>
        <span class="rec__code">${esc(w.code)}</span>
      </button>
    </li>`).join("");

  /* ---------- Relojes: pestañas, búsqueda, categoría y "Ver más" ---------- */
  const PAGE = 8;
  const tabsEl = $(".catalog__tabs");
  const grid = $(".grid");
  const empty = $(".catalog__empty");
  const count = $(".catalog__count");
  const moreBtn = $("[data-more]");
  const search = $("#search");
  const filterBar = $(".catalog__filter");
  const state = { tab: collections[0].id, q: "", cat: null, shown: PAGE };

  tabsEl.innerHTML = collections.map((c) =>
    `<button type="button" class="ctab" role="tab" data-c="${esc(c.id)}" aria-selected="false">${esc(c.name)}</button>`).join("") +
    `<button type="button" class="ctab" role="tab" data-c="all" aria-selected="false">Todos</button>`;
  const ctabs = $$(".ctab", tabsEl);

  // Primero los modelos con foto y disponibles; los "próximamente" sin foto, al final
  const rank = (w) => (w.image ? 0 : 2) + (w.status === "soon" ? 1 : 0);
  const ordered = [...watches].sort((a, b) => rank(a) - rank(b));
  function list() {
    const q = state.q.trim().toLowerCase();
    const cat = state.cat && window.SEIKO.CATEGORIES.find((c) => c.id === state.cat);
    return ordered.filter((w) =>
      (q || cat || state.tab === "all" || w.collection === state.tab) &&
      (!q || q.split(/\s+/).every((word) => haystack.get(w.code).includes(word))) &&
      (!cat || cat.test(w, specText(w))));
  }
  function render() {
    const items = list();
    const filtering = Boolean(state.q.trim() || state.cat);
    ctabs.forEach((t) => t.setAttribute("aria-selected", !filtering && t.dataset.c === state.tab));
    const frag = document.createDocumentFragment();
    items.slice(0, state.shown).forEach((w) => frag.appendChild(ui.WatchCard(w)));
    grid.replaceChildren(frag);
    empty.hidden = items.length > 0;
    count.textContent = `${items.length} ${items.length === 1 ? "reloj" : "relojes"}`;
    moreBtn.parentElement.hidden = items.length <= state.shown;
    moreBtn.textContent = `Ver más (${items.length - state.shown})`;
    const cat = state.cat && window.SEIKO.CATEGORIES.find((c) => c.id === state.cat);
    filterBar.hidden = !cat;
    if (cat) filterBar.querySelector("span").textContent = cat.name;
  }
  const scrollToCatalog = () => $("#relojes").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  function selectTab(id, { scroll = false } = {}) {
    Object.assign(state, { tab: id, q: "", cat: null, shown: PAGE });
    search.value = "";
    render();
    if (scroll) scrollToCatalog();
  }
  ctabs.forEach((t) => t.addEventListener("click", () => selectTab(t.dataset.c)));
  tabsEl.addEventListener("keydown", (e) => {
    if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
    const i = ctabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = ctabs[(i + (e.key === "ArrowRight" ? 1 : -1) + ctabs.length) % ctabs.length];
    next.focus(); next.click();
  });
  search.addEventListener("input", () => { Object.assign(state, { q: search.value, shown: PAGE }); render(); });
  moreBtn.addEventListener("click", () => { state.shown += PAGE; render(); });
  $("[data-clear-filter]").addEventListener("click", () => { state.cat = null; state.shown = PAGE; render(); });
  // Botones de colección en cualquier parte del sitio
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]");
    if (!t) return;
    e.preventDefault();
    selectTab(t.dataset.tab, { scroll: true });
  });
  // Lupa de la cabecera
  $("[data-search]").addEventListener("click", () => {
    scrollToCatalog();
    setTimeout(() => search.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
  });
  render();

  /* ---------- Buscador de reloj (categorías) ---------- */
  $(".finder__grid").innerHTML = window.SEIKO.CATEGORIES.map((c) => {
    const n = watches.filter((w) => c.test(w, specText(w))).length;
    return `
      <li>
        <button type="button" class="tile" data-cat="${esc(c.id)}">
          <img src="${esc(img(c.watch))}" alt="" loading="lazy" />
          <span class="tile__name">${esc(c.name)}</span>
          <span class="tile__count">${n} ${n === 1 ? "modelo" : "modelos"}</span>
        </button>
      </li>`;
  }).join("");
  $$("[data-cat]").forEach((b) => b.addEventListener("click", () => {
    Object.assign(state, { cat: b.dataset.cat, q: "", shown: PAGE });
    search.value = "";
    render();
    scrollToCatalog();
  }));

  /* ---------- Colecciones ---------- */
  $(".collections__grid").innerHTML = collections.map((c) => {
    const st = STYLE[c.id] || {};
    const n = watches.filter((w) => w.collection === c.id).length;
    return `
      <li>
        <button type="button" class="coll ${st.ink === "dark" ? "coll--dark" : ""}" data-tab="${esc(c.id)}" style="background:${st.bg}">
          <img src="${esc(img(c.hero))}" alt="" loading="lazy" />
          <span class="coll__name">${esc(c.name)}</span>
          <span class="coll__meta">${n} modelos <i class="ph ph-caret-right" aria-hidden="true"></i></span>
        </button>
      </li>`;
  }).join("");
  $("[data-footer-collections]").insertAdjacentHTML("beforeend",
    collections.map((c) => `<a href="#relojes" data-tab="${esc(c.id)}">${esc(c.name)}</a>`).join(""));

  /* ---------- Video (se carga recién al tocar "Reproducir") ---------- */
  const film = $(".film__frame");
  film.style.backgroundImage = `url("https://i.ytimg.com/vi/${config.VIDEO_ID}/hqdefault.jpg")`;
  $(".film__play").addEventListener("click", () => {
    film.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${config.VIDEO_ID}?autoplay=1&rel=0" title="Video de Seiko" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    film.querySelector("iframe").focus();
  });

  /* ---------- Puntos de venta ---------- */
  const storeList = $(".stores__list");
  const tiers = $$(".tier");
  const regionSel = $("#region");
  const storeState = { tier: "premium", region: "all" };
  function renderRegions() {
    const regions = [...new Set(stores.filter((s) => s.tier === storeState.tier).map((s) => s.region))];
    regionSel.innerHTML = `<option value="all">Todas las regiones</option>` +
      regions.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
    regionSel.value = "all";
    storeState.region = "all";
  }
  function renderStores() {
    const items = stores.filter((s) => s.tier === storeState.tier && (storeState.region === "all" || s.region === storeState.region));
    storeList.innerHTML = items.map((s) => `
      <li class="store">
        <span class="store__city">${esc(s.city)}</span>
        <span class="store__tag">${esc(s.region)}</span>
        <span class="store__main"><strong>${esc(s.name)}</strong> ${esc(s.address)}</span>
        <a class="store__map" href="${catalog.mapsUrl(`${s.name}, ${s.address}, ${s.city}, Argentina`)}" target="_blank" rel="noopener" aria-label="Ver ${esc(s.name)} en el mapa">
          <i class="ph ph-map-pin" aria-hidden="true"></i>
        </a>
      </li>`).join("");
  }
  tiers.forEach((t) => t.addEventListener("click", () => {
    tiers.forEach((x) => x.setAttribute("aria-selected", x === t));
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
    <optgroup label="${esc(c.name)}">
      ${watches.filter((w) => w.collection === c.id).map((w) => `<option>${esc(w.code)}</option>`).join("")}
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

  /* ---------- Aparición suave al entrar en pantalla ---------- */
  if (!reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".ttl, .recs__grid, .finder__grid, .collections__grid, .film, .more__tiles, .boutique__inner, .stores__inner").forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  document.documentElement.classList.add("is-ready");
})();
