/**
 * Puntos de venta (relevados de seikoargentina.com.ar).
 * Forma equivalente a un futuro GET /api/stores.
 *   tier: "premium" | "global"
 */
window.SEIKO = window.SEIKO || {};

const s = (tier, region, name, address, city) => ({ tier, region, name, address, city });

window.SEIKO.STORES = [
  // SEIKO PREMIUM RETAILER
  s("premium", "CABA", "Time Square", "Leandro N. Alem 584, piso 13", "CABA"),
  s("premium", "CABA", "De Maio Joyerías", "Pierina Dealessi 548, L6", "Puerto Madero"),
  s("premium", "CABA", "Miller", "Galerías Pacífico, nivel PB", "CABA"),
  s("premium", "CABA", "Miller", "Alto Palermo Shopping, local 1039", "CABA"),
  s("premium", "Buenos Aires", "Chronomaster", "Galerías Chateau Nordelta, Del Portal 35", "Tigre"),
  s("premium", "Buenos Aires", "Gaspardi Joyerías", "Calle 8 N° 840", "La Plata"),
  s("premium", "Buenos Aires", "Petroni Joyas", "Rivadavia 200", "Quilmes"),
  s("premium", "Córdoba", "La Peregrina Joyas", "Av. Vélez Sarsfield 361, piso 1, L242, Patio Olmos", "Córdoba"),
  s("premium", "Santiago del Estero", "Joyex Plaza", "Independencia 188", "Santiago del Estero"),
  s("premium", "Santa Fe", "Joyería El Rubí", "San Martín 2334", "Santa Fe"),
  s("premium", "Noreste", "Antuan", "Peatonal Junín 1466", "Corrientes"),
  s("premium", "Noreste", "Antuan", "Peatonal Perón 174", "Resistencia, Chaco"),

  // GLOBAL BRAND RETAILER
  s("global", "CABA", "Akiles Joyas", "Av. Rivadavia 6836, local 15", "CABA"),
  s("global", "CABA", "Bilevich", "Av. Boedo 966", "CABA"),
  s("global", "CABA", "Joyería Galeón", "Av. Rivadavia 11450, local 12", "Liniers"),
  s("global", "Buenos Aires", "18 Kilates Joyas", "Galería Auchan Km 9, L1076", "Avellaneda"),
  s("global", "Buenos Aires", "Joyas Karat", "Av. de los Lagos 7010, 1er piso, local 213", "Nordelta"),
  s("global", "Noreste", "Relojería Avellaneda", "Calle 9 N° 549", "Avellaneda, Chaco"),
  s("global", "Santa Fe", "Joyería Galeota", "Av. Aristóbulo del Valle 6374", "Santa Fe"),
  s("global", "Noreste", "Dayton", "Bolívar 1982", "Posadas, Misiones"),
  s("global", "Noreste", "Joyas Rajoy", "La Rioja 2019", "Posadas, Misiones"),
  s("global", "Santiago del Estero", "Joyex Plaza", "Independencia 115", "Santiago del Estero"),
  s("global", "Patagonia", "Estrella Azul", "Alcorta 98", "Neuquén"),
  s("global", "Patagonia", "Estrella Azul", "Ministro González 08", "Neuquén"),
  s("global", "Patagonia", "Teppa Joyas y Relojes", "Roca 795", "Santa Cruz"),
];
