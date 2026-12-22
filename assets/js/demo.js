/**
 * Solo para la versión publicada como maqueta:
 * aviso fijo de que no es el sitio oficial y contacto desactivado.
 */
{
  const bar = document.createElement("div");
  bar.className = "demo-bar";
  bar.setAttribute("role", "note");
  bar.innerHTML = `<strong>Maqueta de rediseño.</strong> <span>No es el sitio oficial de Seiko Argentina.</span> <span class="demo-bar__msg" aria-live="polite"></span>`;
  document.body.appendChild(bar);
  document.documentElement.classList.add("is-demo");
  const msg = bar.querySelector(".demo-bar__msg");
  let t;
  const notify = () => {
    msg.textContent = "En la maqueta el contacto está desactivado.";
    bar.classList.add("is-alert");
    clearTimeout(t);
    t = setTimeout(() => { bar.classList.remove("is-alert"); msg.textContent = ""; }, 3200);
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="wa.me"], a[href*="whatsapp"], a[href^="tel:"], a[href^="mailto:"]');
    if (a) { e.preventDefault(); e.stopImmediatePropagation(); notify(); }
  }, true);
  document.addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); notify(); }, true);

}
