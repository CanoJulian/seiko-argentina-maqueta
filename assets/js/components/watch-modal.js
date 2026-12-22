/**
 * <WatchModal> : vista de detalle usando <dialog> nativo (foco, Esc y accesibilidad incluidos).
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.WatchModal = (() => {
  let dialog;

  function ensure() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "watch-modal";
    dialog.addEventListener("click", (e) => {
      // click en el backdrop o en un botón de cierre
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
    const sheet = sections.length
      ? `<div class="spec-sheet" aria-label="Especificaciones">
          ${sections.map((sec) => `
            <section class="spec-sheet__group">
              <h3>${esc(sec.title)}</h3>
              <dl>${sec.rows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${value(r.value)}</dd></div>`).join("")}</dl>
            </section>`).join("")}
        </div>`
      : (watch.features.length ? `<ul class="tags">${specs({ ...watch, movement: null, water: null }).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");
    const msg = `Hola, quisiera consultar por el Seiko ${watch.code}${watch.status === "soon" ? " (próximamente)" : ""}.`;

    d.innerHTML = `
      <div class="watch-modal__panel">
        <button class="watch-modal__close icon-btn" type="button" data-close aria-label="Cerrar"><i class="ph ph-x"></i></button>
        <div class="watch-modal__media">${media(watch, { eager: true })}</div>
        <div class="watch-modal__info">
          <p class="watch-card__line">${esc(collectionName(watch.collection))} <span>${esc(watch.series)}</span></p>
          <h2 id="modal-title">${esc(watch.code)}</h2>
          ${b ? `<span class="badge badge--inline ${b.cls}">${b.label}</span>` : ""}
          ${quick.length ? `<p class="watch-modal__quick">${quick.map(esc).join(" / ")}</p>` : ""}
          <div class="watch-modal__cta">
            <a class="btn btn--primary" href="${window.SEIKO.catalog.whatsappUrl(msg)}" target="_blank" rel="noopener">
              <i class="ph ph-whatsapp-logo"></i> Consultar
            </a>
            <a class="btn btn--ghost" href="#boutique" data-close>Visitar boutique</a>
          </div>
          ${sheet}
        </div>
      </div>`;
    d.setAttribute("aria-labelledby", "modal-title");
    d.showModal();
    requestAnimationFrame(() => d.classList.add("is-open"));
  }

  function close() {
    if (!dialog || !dialog.open) return;
    dialog.classList.remove("is-open");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => dialog.close(), reduce ? 0 : 220);
  }

  return { open, close };
})();
