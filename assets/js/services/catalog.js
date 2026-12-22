/**
 * Capa de datos. Toda la UI pide datos SOLO a través de este servicio.
 * Hoy devuelve los arrays locales; con backend basta con setear config.API_BASE
 * y el resto del sitio no cambia.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.catalog = (() => {
  const { config } = window.SEIKO;

  async function fromApi(path, fallback) {
    if (!config.API_BASE) return fallback;
    try {
      const res = await fetch(`${config.API_BASE}${path}`, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.statusText);
      return await res.json();
    } catch (err) {
      console.warn(`[catalog] ${path} falló, uso datos locales`, err);
      return fallback;
    }
  }

  const imageUrl = (watch) => {
    if (!watch || !watch.image) return null;
    return /^https?:\/\//.test(watch.image) ? watch.image : config.IMAGE_BASE + watch.image;
  };

  return {
    getCollections: () => fromApi("/collections", window.SEIKO.COLLECTIONS),
    // Las especificaciones locales se suman a cada reloj como watch.specs (el backend puede mandarlas ya incluidas)
    getWatches: () =>
      fromApi("/watches", window.SEIKO.WATCHES).then((list) =>
        list.map((w) => (w.specs ? w : { ...w, specs: (window.SEIKO.SPECS || {})[w.code] || [] }))
      ),
    getStores: () => fromApi("/stores", window.SEIKO.STORES),
    imageUrl,
    whatsappUrl(message) {
      return `https://wa.me/${config.WHATSAPP}?text=${encodeURIComponent(message)}`;
    },
    mapsUrl(query) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    },
  };
})();
