/**
 * <WatchCard> : componente reutilizable. Recibe un objeto watch y devuelve un <article>.
 * No sabe de filtros ni de layout: solo pinta un reloj.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui = window.SEIKO.ui || {};

window.SEIKO.ui.esc = (str) =>
  String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

window.SEIKO.ui.collectionName = (id) =>
  (window.SEIKO.COLLECTIONS.find((c) => c.id === id) || {}).name || id;

window.SEIKO.ui.badge = (watch) => {
  if (watch.status === "soon") return { cls: "badge--soon", label: "Próximamente" };
  if (watch.limited === "limited") return { cls: "badge--limited", label: "Edición limitada" };
  if (watch.limited === "special") return { cls: "badge--special", label: "Edición especial" };
  return null;
};

window.SEIKO.ui.specs = (watch) =>
  [watch.movement, watch.water, ...watch.features].filter(Boolean);

/** Contenido de la zona de imagen (foto o placeholder) */
window.SEIKO.ui.media = (watch, { eager = false } = {}) => {
  const { esc } = window.SEIKO.ui;
  const src = window.SEIKO.catalog.imageUrl(watch);
  const placeholder = `
    <div class="media-ph" aria-hidden="true">
      <i class="ph ph-watch"></i>
      <span>Imagen próximamente</span>
    </div>`;
  if (!src) return placeholder;
  return `
    <img src="${esc(src)}" alt="Reloj Seiko ${esc(watch.code)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"
         onload="this.parentElement.classList.add('is-loaded')"
         onerror="this.replaceWith(document.createRange().createContextualFragment(window.SEIKO.ui.media({image:null})));" />`;
};

/**
 * Card estilo Panzera: foto sobre el fondo oscuro, rótulo centrado en mayúsculas
 * (referencia / colección y línea / características) y un botón píldora.
 */
window.SEIKO.ui.WatchCard = (watch, index = 0) => {
  const { esc, badge, specs, media, collectionName } = window.SEIKO.ui;
  const b = badge(watch);
  const line3 = specs(watch).slice(0, 2).join(" ");

  const el = document.createElement("article");
  el.className = "watch-card";
  el.dataset.code = watch.code;
  el.style.setProperty("--i", Math.min(index, 12));
  el.innerHTML = `
    <button class="watch-card__media" type="button" data-action="open" tabindex="-1" aria-hidden="true">
      ${media(watch)}
    </button>
    <div class="watch-card__body">
      <p class="watch-card__badge ${b ? b.cls : ""}">${b ? b.label : ""}</p>
      <h3 class="watch-card__label">
        <span class="watch-card__code">${esc(watch.code)}</span>
        <span>${esc(collectionName(watch.collection))} ${esc(watch.series)}</span>
        ${line3 ? `<span>${esc(line3)}</span>` : ""}
      </h3>
      <button type="button" class="pill pill--sm" data-action="open" aria-label="Especificaciones del ${esc(watch.code)}">Especificaciones</button>
    </div>`;
  return el;
};
