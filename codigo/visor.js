/* Visor para documentos y fotos: zoom, flechas y panel con la explicación. */
(function () {
  const { e } = F, caja = document.getElementById("visor");
  let lista = [], i = 0, zoom = 1, volver = null;
  const icono = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  F.visor = function (elementos, n) {
    lista = elementos; i = n; zoom = 1; volver = document.activeElement;
    F.cierra(false);
    caja.hidden = false; document.body.classList.add("quieto");
    pinta(); caja.focus();
  };
  function pinta() {
    const x = lista[i], src = e(x.archivo || "");
    const m = x.marca ? `<span class="marca" style="left:${x.marca[0]}%;top:${x.marca[1]}%;width:${x.marca[2]}%;height:${x.marca[3]}%"></span>` : "";
    const cont = !x.archivo ? `<div class="papel"><p>${F.rico(x.texto)}</p></div>`
      : x.tipo === "video" ? `<video src="${src}" controls></video>` : x.tipo === "audio" ? `<audio src="${src}" controls></audio>`
      : `<div class="lamina"><img src="${src}" alt="${e(x.titulo || "")}">${m}</div>`;
    caja.innerHTML = `<div class="visor-barra">
        <button type="button" data-v="menos" aria-label="Alejar">${icono("M5 12h14")}</button><button type="button" data-v="mas" aria-label="Acercar">${icono("M12 5v14M5 12h14")}</button>
        <span>${i + 1} de ${lista.length}</span>
        <button type="button" data-v="antes" aria-label="Anterior" ${i ? "" : "disabled"}>${icono("M15 5l-7 7 7 7")}</button><button type="button" data-v="despues" aria-label="Siguiente" ${i < lista.length - 1 ? "" : "disabled"}>${icono("M9 5l7 7-7 7")}</button>
        <button type="button" data-v="cerrar" aria-label="Cerrar">${F.equis}</button></div>
      <div class="visor-escena" tabindex="0">${cont}</div><aside class="visor-panel">${x.panel}</aside>`;
    const img = caja.querySelector(".lamina img");
    if (img) { if (img.complete) ajusta(); else img.onload = ajusta; }
  }
  function ajusta() {
    const l = caja.querySelector(".lamina"), p = caja.querySelector(".papel"), s = caja.querySelector(".visor-escena");
    if (p) p.style.fontSize = 17 * zoom + "px";
    if (!l) return;
    const im = l.firstElementChild, k = Math.min((s.clientWidth - 40) / im.naturalWidth, (s.clientHeight - 40) / im.naturalHeight);
    l.style.width = im.naturalWidth * k * zoom + "px";
  }
  const mueve = d => { if (lista[i + d]) { i += d; zoom = 1; pinta(); } };
  const acerca = f => { zoom = Math.min(6, Math.max(1, zoom * f)); ajusta(); };
  const cierra = () => { caja.hidden = true; caja.innerHTML = ""; document.body.classList.remove("quieto"); if (volver) volver.focus({ preventScroll: true }); };
  caja.addEventListener("click", ev => {
    const b = ev.target.closest("[data-v]");
    if (b) ({ menos: () => acerca(1 / 1.4), mas: () => acerca(1.4), antes: () => mueve(-1), despues: () => mueve(1), cerrar: cierra })[b.dataset.v]();
    const p = ev.target.closest("[data-persona]");
    if (p) { ev.stopPropagation(); cierra(); F.irA(p.dataset.persona); }
  });
  caja.addEventListener("wheel", ev => { if (ev.ctrlKey) { ev.preventDefault(); acerca(ev.deltaY < 0 ? 1.15 : 1 / 1.15); } }, { passive: false });
  window.addEventListener("resize", () => caja.hidden || ajusta());
  document.addEventListener("keydown", ev => {
    if (caja.hidden) return;
    const a = { Escape: cierra, ArrowLeft: () => mueve(-1), ArrowRight: () => mueve(1), "+": () => acerca(1.4), "-": () => acerca(1 / 1.4) }[ev.key];
    if (a) { ev.preventDefault(); ev.stopImmediatePropagation(); a(); }
  }, true);
})();
