/* Ficha de cada persona: tarjeta junto a su caja, o una hoja desde abajo en el móvil. */
(function () {
  const { personas, lugares, e } = F;
  const caja = document.getElementById("ficha"), velo = document.getElementById("velo");
  let desde = null, vuelta = null;

  const nombreLugar = d => {
    const l = d && d.lugar && lugares[d.lugar];
    const t = l ? l.nombre : (d && d.lugar) || "";
    return [d && d.detalle, t].filter(Boolean).join(", ");
  };
  function fotoDe(p) {
    if (p.foto) return `<figure class="ficha-foto"><img src="${e(p.foto)}" alt=""></figure>`;
    const id = [p.nacimiento, p.origen, p.muerte].map(d => d && d.lugar).find(x => lugares[x] && (lugares[x].fotos || []).length);
    if (!id) return "";
    const l = lugares[id], f = l.fotos[0];
    return `<figure class="ficha-foto"><img src="${e(f.archivo)}" alt="${e(f.pie)}"><figcaption>${e(l.nombre)}. Foto de ${e(f.autor)}, ${e(f.licencia)}</figcaption></figure>`;
  }
  function html(p) {
    const viva = F.vive(p), filas = [], pruebas = [];
    const anota = (que, d) => d && pruebas.push({ que, estado: d.estado || "sin", fuente: d.fuente || "" });
    const fila = (t, v) => filas.push(`<dt>${t}</dt><dd>${v}</dd>`);
    const cuando = d => [F.fechaTexto(d), nombreLugar(d) && `en ${e(nombreLugar(d))}`].filter(Boolean).join(", ");
    anota("el nombre", p);

    if (p.nacimiento) { fila("Nació", cuando(p.nacimiento)); anota("el nacimiento", p.nacimiento); }
    else if (!viva) fila("Nació", "No se sabe todavía");
    if (p.origen) { fila("Era de", e(nombreLugar(p.origen))); anota("el pueblo", p.origen); }
    if (p.muerte) { fila("Murió", cuando(p.muerte)); anota("la muerte", p.muerte); if (p.muerte.entierro) fila("Entierro", e(nombreLugar({ lugar: p.muerte.entierro }))); }
    else if (!viva) fila("Murió", "No se sabe cuándo");
    if (p.oficio) { fila("Oficio", F.rico(p.oficio.texto)); anota("el oficio", p.oficio); }

    const gente = (t, l) => l.length ? `<div class="gente"><h3>${t}</h3><div>${l.map(q => F.boton(q.id, "", `persona chapa ${F.ramaDe(q.id)}`)).join("")}</div></div>` : "";
    const padres = [personas[p.padre], personas[p.madre]].filter(Boolean);
    if (padres.length) anota("los padres", p.parentesco || p);
    else if (p.hermanoDe) anota("los hermanos", p.parentesco || p);
    if (p.relacion) anota("el parentesco", p);
    const parejas = F.parejasDe(p.id);
    parejas.forEach(q => {
      const x = F.parejaEntre(p.id, q.id);
      if (!x) return;
      anota(parejas.length > 1 ? "las parejas" : "la pareja", x);
      if (F.anio(x)) fila("Boda", cuando(x));
    });

    const docs = DOCUMENTOS.filter(d => (d.personas || []).includes(p.id));
    const porFuente = {};
    pruebas.forEach(x => { const f = porFuente[x.fuente] = porFuente[x.fuente] || {}; (f[x.estado] = f[x.estado] || new Set()).add(x.que); });
    if (p.historia) { const f = porFuente[p.historia.fuente] = porFuente[p.historia.fuente] || {}; (f[p.historia.estado] = f[p.historia.estado] || new Set()).add("la historia"); }
    const junta = s => { const l = [...s]; return l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0]; };
    const seguro = Object.entries(porFuente).map(([k, est]) => `<li>${Object.entries(est).map(([s, q]) => `<span class="estado ${s}">${F.ESTADOS[s]}:</span> ${junta(q)}.`).join(" ")} <span class="fuente">${F.tapa(F.fuente(k) || "Sin fuente")}.</span></li>`).join("");
    const falta = PLAN.some(x => x.persona === p.id);

    return `<button type="button" class="cerrar" data-cerrar aria-label="Cerrar">${equis}</button>${fotoDe(p)}
      <div class="ficha-cuerpo">
        <h2 id="ficha-nombre">${F.nombre(p.id)}</h2>
        <p class="parentesco">${F.punto(F.ramaDe(p.id))}<span>${F.tapa(F.parentesco(p.id))}</span></p>
        ${p.conocidoComo ? `<p>En casa, ${F.nombre(p.id, p.conocidoComo)}</p>` : ""}
        ${filas.length ? `<dl>${filas.join("")}</dl>` : ""}
        ${p.historia ? `<p class="historia">${F.rico(p.historia.texto)}</p>` : ""}
        ${p.eseDia ? `<div class="ese-dia"><h3>Ese día</h3><p>${F.rico(p.eseDia.texto)} <span class="fuente">${e(F.fuente(p.eseDia.fuente))}.</span></p></div>` : ""}
        ${gente("Padres", padres)}${gente(parejas.length > 1 ? "Parejas" : "Pareja", parejas)}${gente("Hijos", F.hijosDe(p.id))}${gente("Hermanos", F.hermanosDe(p.id))}
        ${docs.length ? `<div class="gente"><h3>Documentos</h3><div>${docs.map(d => `<button type="button" class="chapa" data-documento="${e(d.id)}">${e(d.titulo)}</button>`).join("")}</div></div>` : ""}
        <div class="seguro"><h3>De dónde sale</h3><ul>${seguro}</ul></div>
        ${falta ? `<button type="button" class="enlace" data-falta="${e(p.id)}">Ver qué falta por saber</button>` : ""}
      </div>`;
  }
  const equis = F.equis = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;

  function situa(rect) {
    const movil = window.innerWidth < 760;
    caja.classList.toggle("hoja", movil);
    velo.hidden = !movil;
    caja.style.cssText = "";
    if (movil) return;
    const barra = document.querySelector(".barra").offsetHeight, W = document.documentElement.clientWidth, H = window.innerHeight;
    caja.style.maxHeight = H - barra - 24 + "px";
    const w = caja.offsetWidth, h = caja.offsetHeight;
    let x = rect.right + 14;
    if (x + w > W - 12) x = rect.left - 14 - w;
    if (x < 12) x = Math.min(Math.max(12, rect.left + rect.width / 2 - w / 2), W - w - 12);
    const y = Math.min(Math.max(barra + 12, rect.top), H - h - 12);
    caja.style.left = x + window.scrollX + "px";
    caja.style.top = Math.max(barra + 12, y) + window.scrollY + "px";
  }
  /* ancla: el elemento pulsado. Si viene del árbol, al saltar a otra persona se va a su caja. */
  F.abre = function (id, ancla) {
    if (!personas[id]) return;
    const enArbol = !!(ancla && ancla.closest("#arbol"));
    if (ancla && !caja.contains(ancla)) { desde = { el: ancla, rect: ancla.getBoundingClientRect(), enArbol }; vuelta = ancla; }
    document.querySelectorAll(".elegida").forEach(x => x.classList.remove("elegida"));
    document.querySelectorAll(`#arbol [data-persona="${id}"]`).forEach(x => x.classList.add("elegida"));
    caja.innerHTML = html(personas[id]);
    caja.hidden = false;
    caja.scrollTop = 0;
    caja.dataset.id = id;
    situa(desde ? desde.rect : { left: innerWidth / 2, right: innerWidth / 2, top: 100, width: 0 });
    caja.focus({ preventScroll: true });
  };
  F.cierra = function (volver) {
    if (caja.hidden) return;
    caja.hidden = velo.hidden = true;
    document.querySelectorAll(".elegida").forEach(x => x.classList.remove("elegida"));
    if (volver && vuelta && vuelta.isConnected) vuelta.focus({ preventScroll: true });
  };
  F.salta = id => (desde && desde.enArbol ? F.irA(id) : F.abre(id));
  F.irA = function (id) {
    let el = document.querySelector(`#desliza [data-persona="${id}"]`);
    if (!el) el = document.querySelector(`#sin-sitio [data-persona="${id}"]`);
    if (!el) { F.muestraParientes(true); el = document.querySelector(`#lista-parientes [data-persona="${id}"]`); }
    if (!el) return F.abre(id);
    el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    F.abre(id, el);
  };
})();
