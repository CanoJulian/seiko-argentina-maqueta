/**
 * <StoreCard> : tarjeta de punto de venta.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.ui.StoreCard = (store, index = 0) => {
  const { esc } = window.SEIKO.ui;
  const el = document.createElement("article");
  el.className = "store-card";
  el.style.setProperty("--i", Math.min(index, 12));
  el.innerHTML = `
    <p class="store-card__city">${esc(store.city)}</p>
    <h3>${esc(store.name)}</h3>
    <p class="store-card__addr">${esc(store.address)}</p>
    <a class="link-btn" href="${window.SEIKO.catalog.mapsUrl(`${store.name} ${store.address} ${store.city} Argentina`)}" target="_blank" rel="noopener">
      Cómo llegar <i class="ph ph-arrow-up-right"></i>
    </a>`;
  return el;
};
