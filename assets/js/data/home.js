/**
 * Contenido de la portada: banners, recomendados y categorías del buscador.
 * Con backend, esto podría venir de un CMS (GET /api/home) con la misma forma.
 */
window.SEIKO = window.SEIKO || {};

// Fondo de cada colección (banners y mosaicos). Son degradados, no fotos.
window.SEIKO.COLLECTION_STYLE = {
  prospex: { bg: "radial-gradient(120% 90% at 70% 40%, #2f7fb5 0%, #0f4a78 45%, #071d33 100%)", ink: "light" },
  "5sports": { bg: "radial-gradient(120% 90% at 70% 40%, #3d9a8f 0%, #1c5b58 50%, #0b2423 100%)", ink: "light" },
  presage: { bg: "radial-gradient(120% 90% at 70% 40%, #f4f2ea 0%, #dcdccd 55%, #b9bba6 100%)", ink: "dark" },
  discover: { bg: "radial-gradient(120% 90% at 70% 40%, #e9ecf1 0%, #c3c9d3 55%, #8d97a6 100%)", ink: "dark" },
};

// Banners del inicio, en orden. type "photo" usa una imagen completa; "collection" arma el banner
// con el degradado de la colección y la foto recortada del reloj.
window.SEIKO.HERO_SLIDES = [
  { type: "photo", image: "assets/img/hero-poster.jpg", kicker: "Prospex", title: "SLA042J1", text: "Resistente a 1000 m. Caja de acero con recubrimiento PVD.", cta: "Ver especificaciones", open: "SLA042J1" },
  { type: "collection", collection: "prospex", watch: "SPB511.webp", cta: "Descubrí más" },
  { type: "collection", collection: "presage", watch: "SPB405J1.webp", cta: "Descubrí más" },
  { type: "collection", collection: "5sports", watch: "SRPL83.webp", cta: "Descubrí más" },
  { type: "collection", collection: "discover", watch: "SSB479.webp", cta: "Descubrí más" },
];

// "Recomendados": seis modelos con foto
window.SEIKO.RECOMMENDED = ["SLA042J1", "SPB511", "SPB405J1", "SSC957", "SRPL83", "SSB479"];

// Categorías del buscador. `test` recibe el reloj (con sus especificaciones) y el texto de su ficha.
window.SEIKO.CATEGORIES = [
  { id: "buceo", name: "Relojes de buceo", watch: "SPB501.webp",
    test: (w, t) => w.series === "Mar" || /buceo|diver/i.test(t) },
  { id: "automaticos", name: "Automáticos", watch: "SPB463J1.webp",
    test: (w, t) => /autom[aá]tic|mec[aá]nic/i.test(w.movement || "") || /tipo de movimiento[^|]*(autom[aá]tic|mec[aá]nic)/i.test(t) },
  { id: "solares", name: "Solares", watch: "SSC963.webp",
    test: (w, t) => /solar/i.test(w.movement || "") || /tipo de movimiento[^|]*solar/i.test(t) },
  { id: "cronografos", name: "Cronógrafos", watch: "SSB459.webp",
    test: (w, t) => /cron[oó]grafo/i.test(w.series) || w.series === "Speedtimer" || /cron[oó]grafo/i.test(t) },
  { id: "limitadas", name: "Ediciones limitadas y especiales", watch: "SPB511.webp",
    test: (w) => Boolean(w.limited) },
  { id: "proximamente", name: "Próximamente", watch: "SRPL87.webp",
    test: (w) => w.status === "soon" },
];
