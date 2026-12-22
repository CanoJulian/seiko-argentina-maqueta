/**
 * <WatchModal> : ficha del reloj (referencia: página de producto de seikowatches.com),
 * con <dialog> nativo (foco, Esc y accesibilidad incluidos).
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.WatchModal = (() => {
  let dialog;

  function ensure() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "sheet";
    dialog.addEventListener("click", (e) => {
      // click en el fondo o en un botón de cierre
      if (e.target === dialog || e.target.closest("[data-close]")) close();
    });
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    document.body.appendChild(dialog);
    return dialog;
  }

  function open(watch) {
    const { esc, badge, specs, media, collectionName } = window.SEIKO.ui;
    const d = ensure();
    const b = badge(watch);
    const sections = watch.specs || [];
    const quick = [watch.movement, watch.water].filter(Boolean);
    const value = (v) => Array.isArray(v)
      ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`
      : esc(v);
    // Ficha completa del sitio actual; sin datos, queda lo básico (movimiento, agua y características)
    const table = sections.length
      ? sections.map((sec) => `
          <section class="spec">
            <h3>${esc(sec.title)}</h3>
            <dl>${sec.rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${value(r.value)}</dd></div>`).join("")}</dl>
          </section>`).join("")
      : `<section class="spec"><h3>Características</h3><dl>${specs(watch).map((t) => `<div><dd>${esc(t)}</dd></div>`).join("")}</dl></section>`;
    const msg = `Hola, quisiera consultar por el Seiko ${watch.code}${watch.status === "soon" ? " (próximamente)" : ""}.`;

    d.innerHTML = `
      <div class="sheet__panel">
        <div class="sheet__bar">
          <p class="sheet__crumbs">Relojes <i class="ph ph-caret-right" aria-hidden="true"></i> ${esc(collectionName(watch.collection))} <i class="ph ph-caret-right" aria-hidden="true"></i> ${esc(watch.code)}</p>
          <button class="sheet__close" type="button" data-close aria-label="Cerrar"><i class="ph ph-x"></i></button>
        </div>
        <div class="sheet__top">
          <div class="sheet__media">${media(watch, { eager: true })}</div>
          <div class="sheet__info">
            ${b ? `<span class="badge ${b.cls}">${b.label}</span>` : ""}
            <h2 id="sheet-title">${esc(watch.code)}</h2>
            <p class="sheet__line">${esc(collectionName(watch.collection))}<br />${esc(watch.series)}</p>
            ${quick.length ? `<p class="sheet__quick">${quick.map(esc).join(" / ")}</p>` : ""}
            <div class="sheet__cta">
              <a class="btn-solid" href="${window.SEIKO.catalog.whatsappUrl(msg)}" target="_blank" rel="noopener">
                <i class="ph ph-whatsapp-logo" aria-hidden="true"></i> Consultar por WhatsApp
              </a>
              <a class="btn-line btn-line--short" href="#puntos-de-venta" data-close>Puntos de venta</a>
            </div>
          </div>
        </div>
        <div class="sheet__specs" aria-label="Especificaciones">
          <h3 class="sheet__specs-title">Especificaciones</h3>
          ${table}
        </div>
      </div>`;
    d.setAttribute("aria-labelledby", "sheet-title");
    d.showModal();
    d.scrollTop = 0;
    requestAnimationFrame(() => d.classList.add("is-open"));
  }

  function close() {
    if (!dialog || !dialog.open) return;
    dialog.classList.remove("is-open");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => dialog.close(), reduce ? 0 : 200);
  }

  return { open, close };
})();
