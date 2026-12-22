/**
 * Solo para la versión publicada como maqueta:
 * franja superior (como la barra de anuncios de seikousa.com) y aviso en el pie
 * de que no es el sitio oficial. El contacto (WhatsApp, teléfono y formulario) funciona.
 */
{
  const bar = document.createElement("div");
  bar.className = "demo-bar";
  bar.setAttribute("role", "note");
  bar.innerHTML = `<strong>Maqueta de rediseño.</strong> No es el sitio oficial de Seiko Argentina.`;
  document.body.prepend(bar);
  const copy = document.querySelector(".footer__copy");
  if (copy) copy.insertAdjacentHTML("beforeend", " · Maqueta de rediseño, no es el sitio oficial.");
}
