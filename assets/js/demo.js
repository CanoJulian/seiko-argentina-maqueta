/**
 * Solo para la versión publicada como maqueta:
 * aviso fijo de que no es el sitio oficial. El contacto (WhatsApp, teléfono y formulario) funciona.
 */
{
  const bar = document.createElement("div");
  bar.className = "demo-bar";
  bar.setAttribute("role", "note");
  bar.innerHTML = `<strong>Maqueta de rediseño.</strong> <span>No es el sitio oficial de Seiko Argentina.</span>`;
  document.body.appendChild(bar);
  document.documentElement.classList.add("is-demo");
}
