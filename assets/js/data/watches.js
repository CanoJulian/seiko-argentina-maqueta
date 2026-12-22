/**
 * Catálogo hardcodeado (relevado de seikoargentina.com.ar, dic 2026).
 *
 * Cada objeto tiene la misma forma que devolvería un futuro endpoint GET /api/watches:
 *   code        string   Código de modelo (clave única)
 *   collection  string   id de colección (ver COLLECTIONS)
 *   series      string   Línea dentro de la colección
 *   movement    string?  Solar / Automático / Mecánico / Cuarzo
 *   water       string?  Resistencia al agua
 *   features    string[] Características cortas
 *   status      "available" | "soon"
 *   limited     "limited" | "special" | null
 *   image       string?  Archivo dentro de IMAGE_BASE (o URL absoluta). null = sin foto
 *                        Las fotos locales son WebP con fondo transparente.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.COLLECTIONS = [
  { id: "prospex", name: "Prospex", tagline: "Relojes de herramienta para mar, tierra y cielo.", hero: "SPB511.webp" },
  { id: "5sports", name: "Seiko 5 Sports", tagline: "El automático deportivo de todos los días.", hero: "SRPL83.webp" },
  { id: "presage", name: "Presage", tagline: "Artesanía japonesa en la esfera.", hero: "SPB405J1.webp" },
  { id: "discover", name: "Discover More", tagline: "Cuarzo y cronógrafos para el uso diario.", hero: "SSB479.webp" },
];

const w = (code, collection, series, opts = {}) => ({
  code,
  collection,
  series,
  movement: opts.movement || null,
  water: opts.water || null,
  features: opts.features || [],
  status: opts.soon ? "soon" : "available",
  limited: opts.limited || null,
  image: opts.image || null,
});

window.SEIKO.WATCHES = [
  // PROSPEX
  w("HBC005", "prospex", "Mar", { water: "300 m", limited: "limited", soon: true }),
  w("HBC002", "prospex", "Mar", { water: "300 m", features: ["Aguja 24 h"], soon: true }),
  w("HBB002", "prospex", "Mar", { water: "200 m", features: ["Fecha"], soon: true }),
  w("HBB001", "prospex", "Mar", { water: "200 m", features: ["Cristal Hardlex"], soon: true }),
  w("SSC957", "prospex", "Speedtimer", { movement: "Solar", features: ["Datsun 240Z"], limited: "limited", image: "SSC957.webp" }),
  w("SSC963", "prospex", "Speedtimer", { movement: "Solar", water: "10 bar", image: "SSC963.webp" }),
  w("SSC965", "prospex", "Speedtimer", { movement: "Solar", water: "10 bar", image: "SSC965.webp" }),
  w("SPB513", "prospex", "Speedtimer", { movement: "Automático", water: "20 bar", image: "SPB513.webp" }),
  w("SPB511", "prospex", "Mar", { movement: "Automático", water: "300 m", limited: "limited", image: "SPB511.webp" }),
  w("SPB501", "prospex", "Mar", { movement: "Automático", water: "300 m", limited: "special", image: "SPB501.webp" }),
  w("SPB503", "prospex", "Alpinist", { movement: "Automático", water: "20 bar", features: ["Bisel brújula"], image: "SPB503.webp" }),
  w("SPB505", "prospex", "Alpinist", { movement: "Automático", water: "20 bar", features: ["Cristal Hardlex"], image: "SPB505.webp" }),
  w("SPB515", "prospex", "Speedtimer", { movement: "Automático", water: "20 bar", image: "SPB515.webp" }),
  w("SSC955P1", "prospex", "Speedtimer", { movement: "Solar", limited: "limited", image: "SSC955P1.webp" }),
  w("SPB411J1", "prospex", "Tierra", { movement: "Mecánico", water: "10 bar", limited: "limited" }),
  w("SLA065J1", "prospex", "Mar", { water: "200 m", features: ["Correa de silicona"], limited: "limited" }),
  w("SPB147J1", "prospex", "Mar", { movement: "Mecánico", water: "200 m", features: ["Correa de silicona"], image: "SPB147J1.webp" }),
  w("SLA042J1", "prospex", "Mar", { water: "1000 m", features: ["Caja de acero PVD", "Correa de silicona"], image: "SLA042J1.webp" }),
  w("SPB323", "prospex", "Mar", { water: "200 m", features: ["Fecha"], image: "SPB323.webp" }),
  w("SPB325", "prospex", "Mar", { water: "200 m", features: ["Correa de silicona"], limited: "special", image: "SPB325.webp" }),
  w("SPB321", "prospex", "Mar", { water: "200 m", features: ["Fecha"], image: "SPB321.webp" }),
  w("SPB375", "prospex", "Mar", { water: "200 m", limited: "special", image: "SPB375.webp" }),

  // SEIKO 5 SPORTS
  w("HDB009", "5sports", "Field", { water: "10 bar", features: ["Correa de nylon"], soon: true }),
  w("HDB008", "5sports", "Field", { water: "10 bar", features: ["Correa de nylon"], soon: true }),
  w("HDB007", "5sports", "Field", { water: "10 bar", features: ["Malla de acero"], soon: true }),
  w("HDB006", "5sports", "Field", { water: "10 bar", features: ["Malla de acero"], soon: true }),
  w("SSK059", "5sports", "Field", { features: ["Aguja 24 h"], image: "SSK059.webp" }),
  w("SRPL83", "5sports", "SKX", { water: "10 bar", image: "SRPL83.webp" }),
  w("SRPL85", "5sports", "SKX", { water: "10 bar", image: "SRPL85.webp" }),
  w("SRPL87", "5sports", "SKX", { water: "10 bar", image: "SRPL87.webp" }),
  w("SRPL89", "5sports", "SKX", { water: "10 bar", image: "SRPL89.webp" }),
  w("SSK001K1", "5sports", "SKX Sports Style", { features: ["Aguja 24 h", "Hardlex con lupa"], soon: true }),
  w("SSK003K1", "5sports", "SKX Sports Style", { features: ["Aguja 24 h", "Hardlex con lupa"], soon: true }),
  w("SSK005K1", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Aguja 24 h"], image: "SSK005K1.webp" }),
  w("SSK035", "5sports", "SKX", { features: ["Aguja 24 h"], image: "SSK035.webp" }),
  // En el sitio original figura como "SKK033" (la foto original es SSK033K1).
  w("SSK033", "5sports", "SKX", { features: ["Aguja 24 h"], image: "SSK033.webp" }),
  w("SRPK91", "5sports", "SNXS", { water: "10 bar", features: ["Fecha"], image: "SRPK91.webp" }),
  w("SRPD51", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Caja de acero", "Fecha"], image: "SRPD51.webp" }),
  w("SRPD55", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Caja de acero", "Fecha"], image: "SRPD55.webp" }),
  w("SRPK31", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Fecha"], image: "SRPK31.webp" }),
  w("SRPK33", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Fecha"], image: "SRPK33.webp" }),
  w("SRPK29", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Fecha"], image: "SRPK29.webp" }),
  w("SRPK35", "5sports", "SKX Sports Style", { water: "10 bar", features: ["Día y fecha"], image: "SRPK35.webp" }),

  // PRESAGE
  w("HCC002", "presage", "Classic Series", { water: "10 bar", features: ["Cristal de zafiro"], soon: true }),
  w("HCC001", "presage", "Classic Series", { water: "10 bar", features: ["Cristal de zafiro"], soon: true }),
  w("HCB002", "presage", "Cocktail Time", { water: "5 bar", features: ["Correa de cuero"], soon: true }),
  w("HCB001", "presage", "Cocktail Time", { water: "5 bar", features: ["Malla de acero"], soon: true }),
  w("SRPL75", "presage", "Style60's", { water: "5 bar", features: ["Correa de cuero"], image: "SRPL75.webp" }),
  w("SPB463J1", "presage", "Classic Series", { water: "10 bar", features: ["Cristal de zafiro"], image: "SPB463J1.webp" }),
  w("SPB465J1", "presage", "Classic Series", { water: "10 bar", features: ["Cristal de zafiro"], image: "SPB465J1.webp" }),
  w("SPB467J1", "presage", "Classic Series", { water: "10 bar", features: ["Caja de acero"], image: "SPB467J1.webp" }),
  w("SSK013J1", "presage", "Style60's", { water: "5 bar", features: ["Correa de cuero"], image: "SSK013J1.webp" }),
  w("SRPK61J1", "presage", "Style60's", { water: "5 bar", limited: "limited", image: "SRPK61J1.webp" }),
  w("SPB405J1", "presage", "Craftsmanship", { water: "10 bar", features: ["Esfera de laca Urushi"], image: "SPB405J1.webp" }),

  // DISCOVER MORE
  w("SSB479", "discover", "Cronógrafo", { movement: "Cuarzo", water: "5 bar", image: "SSB479.webp" }),
  w("SSB477", "discover", "Cronógrafo", { movement: "Cuarzo", water: "5 bar", image: "SSB477.webp" }),
  w("SSB481", "discover", "Cronógrafo", { movement: "Cuarzo", water: "5 bar", image: "SSB481.webp" }),
  w("SSB459", "discover", "Cronógrafo", { movement: "Cuarzo", water: "10 bar", image: "SSB459.webp" }),
  w("SSB461", "discover", "Cronógrafo", { movement: "Cuarzo", water: "10 bar", image: "SSB461.webp" }),
  w("SUR553", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR553.webp" }),
  w("SUR599", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR599.webp" }),
  w("SUR601", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR601.webp" }),
  w("SUR603", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", features: ["Caja pequeña"], image: "SUR603.webp" }),
  w("SUR604", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", features: ["Caja pequeña"], image: "SUR604.webp" }),
  w("SUR527", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR527.webp" }),
  w("SUR533", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", features: ["Caja pequeña"], image: "SUR533.webp" }),
  w("SUR525", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR525.webp" }),
  w("SUR531", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", features: ["Caja pequeña"], image: "SUR531.webp" }),
  w("SUR523", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", image: "SUR523.webp" }),
  w("SUR529", "discover", "Clásico", { movement: "Cuarzo", water: "10 bar", features: ["Caja pequeña"], image: "SUR529.webp" }),
];

// Modelos destacados en el hero (por código)
window.SEIKO.FEATURED = ["SPB511", "SPB405J1", "SSC957"];
