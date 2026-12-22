/**
 * Configuración global del sitio.
 * Cuando exista backend, IMAGE_BASE y API_BASE son los únicos valores a cambiar.
 */
window.SEIKO = window.SEIKO || {};

window.SEIKO.config = {
  // Base de las fotos de producto (WebP con fondo transparente, incluidas en el proyecto).
  // Con backend, puede apuntar a un bucket/CDN: "https://cdn.tudominio.com/relojes/"
  IMAGE_BASE: "assets/img/products/",

  // Futuro endpoint del backend (ej: "/api"). Si es null se usan los datos locales.
  API_BASE: null,

  WHATSAPP: "5491161981028",
  PHONE_DISPLAY: "+54 9 11 6198-1028",

  BOUTIQUE: {
    address: "San Martín 1103, CABA",
    hours: "Lunes a viernes, 10:30 a 18 hs",
    mapsQuery: "San Martín 1103, Ciudad Autónoma de Buenos Aires",
  },

  LINKS: {
    service: "http://www.seikoserviceoficial.com.ar/receptoria.html",
    recycling: "https://www.itimegroup.com.ar/en/reciclaje.php",
    facebook: "https://www.facebook.com/Seikoargentinaoficial/",
    instagram: "https://www.instagram.com/seikowatchargentina/",
    youtube: "https://www.youtube.com/user/iloveSEIKO",
  },


  // Armado 3D del inicio: "auto" = el primer scroll lo dispara y se arma solo;
  // "scroll" = avanza a la par del scroll. Para comparar: ?hero=scroll o ?hero=auto en la URL.
  HERO_MODE: "auto",
  HERO_SECONDS: 9,

  // Video del sitio original, en su propia sección (se carga al tocar "Reproducir")
  VIDEO_ID: "vDOKPKhFSVY",

  // Nieve de temporada: "auto" = solo en diciembre. true = siempre, false = nunca.
  // Para probarla otro mes: agregar ?nieve=1 a la URL.
  SNOW: "auto",
};
