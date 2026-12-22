/**
 * <WatchCard> : componente reutilizable. Recibe un objeto watch y devuelve un <li>.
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
         onerror="this.replaceWith(document.createRange().createContextualFragment(window.SEIKO.ui.media({image:null})));" />`;
};

/**
 * Ficha de catálogo (referencia: grilla de seikousa.com): foto sobre gris claro,
 * etiqueta negra arriba a la izquierda, código y colección abajo, y el botón de especificaciones.
 */
window.SEIKO.ui.WatchCard = (watch) => {
  const { esc, badge, media, collectionName } = window.SEIKO.ui;
  const b = badge(watch);
  const el = document.createElement("li");
  el.className = "card";
  el.dataset.code = watch.code;
  el.innerHTML = `
    <button class="card__media" type="button" data-open="${esc(watch.code)}" tabindex="-1" aria-hidden="true">
      ${b ? `<span class="badge ${b.cls}">${b.label}</span>` : ""}
      ${media(watch)}
    </button>
    <div class="card__body">
      <p class="card__line">${esc(collectionName(watch.collection))} <span>${esc(watch.series)}</span></p>
      <h3 class="card__code">${esc(watch.code)}</h3>
      <button type="button" class="card__btn" data-open="${esc(watch.code)}" aria-label="Especificaciones del ${esc(watch.code)}">
        Especificaciones <i class="ph ph-arrow-right" aria-hidden="true"></i>
      </button>
    </div>`;
  return el;
};
