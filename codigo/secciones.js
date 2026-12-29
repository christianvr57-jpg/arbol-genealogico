/* Todas las secciones salen de los mismos datos. */
(function () {
  const { personas, lugares, e, yo } = F;
  const T = FAMILIA.titulos, $ = id => document.getElementById(id);
  const vacia = (id, frase) => { $(id).classList.add("vacia"); $(id).innerHTML = `<p>${frase}</p>`; };
  const titulo = t => `<h2>${F.tapa(t)}</h2>`;
  const nombreLugar = id => (lugares[id] ? lugares[id].nombre : id || "");

  /* ---------- anécdotas ---------- */
  if (!ANECDOTAS.length) vacia("anecdotas", "Todavía no hay anécdotas.");
  else $("anecdotas").innerHTML = titulo(T.anecdotas) + `<div class="columnas">${["Historias de película", "Suerte, negocios y oficios", "Casualidades"].map((c, i) => {
    const l = ANECDOTAS.filter(a => a.columna === i + 1);
    return `<div><h3>${c}</h3>${l.length ? l.map(a => `<article><h4>${F.punto(a.rama)}<span>${F.tapa(a.titular)}</span></h4><p>${F.rico(a.texto)}</p>
      <p class="fuente">${F.ESTADOS[a.estado]}. ${F.tapa(F.fuente(a.fuente))}.${a.documento ? ` <button type="button" class="enlace" data-documento="${e(a.documento)}">Ver el documento</button>` : ""}</p></article>`).join("") : `<p class="nada">Todavía ninguna.</p>`}</div>`;
  }).join("")}</div>`;

  /* ---------- fotos ---------- */
  const quien = l => `<span class="chapas">${(l || []).map(id => F.boton(id, "", `persona chapa ${F.ramaDe(id)}`)).join("")}</span>`;
  const panelFoto = f => `<h2>${F.rico(f.pie || "Foto")}</h2><dl>${f.personas && f.personas.length ? `<dt>Quién sale</dt><dd>${quien(f.personas)}</dd>` : ""}${f.anio ? `<dt>Año</dt><dd>${e(f.anio)}</dd>` : ""}${f.lugar ? `<dt>Lugar</dt><dd>${e(nombreLugar(f.lugar))}</dd>` : ""}</dl>`;
  if (!FOTOS.length) vacia("fotos", "Todavía no hay fotos de la familia.");
  else {
    $("fotos").innerHTML = titulo(T.fotos) + `<div class="galeria">${FOTOS.map((f, i) => `<button type="button" class="foto" data-foto="${i}">${f.tipo === "video" ? `<video src="${e(f.archivo)}" muted preload="metadata"></video>` : f.tipo === "audio" ? `<span class="suena">Audio</span>` : `<img src="${e(f.archivo)}" alt="" loading="lazy">`}<span class="pie">${F.tapa((f.pie || "").replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1"))}<small>${e([f.anio, nombreLugar(f.lugar)].filter(Boolean).join(", "))}</small></span></button>`).join("")}</div>`;
    $("fotos").addEventListener("click", ev => { const b = ev.target.closest("[data-foto]"); if (b) F.visor(FOTOS.map(f => ({ ...f, panel: panelFoto(f) })), +b.dataset.foto); });
  }

  /* ---------- documentos ---------- */
  const docs = [...DOCUMENTOS].sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  const panelDoc = d => `<h2>${F.tapa(d.titulo)}</h2><dl><dt>Fecha</dt><dd>${F.fechaTexto(d)}</dd><dt>Qué es</dt><dd>${F.rico(d.que)}</dd>${d.personas && d.personas.length ? `<dt>De quién habla</dt><dd>${quien(d.personas)}</dd>` : ""}<dt>De dónde sale</dt><dd>${F.rico(d.deDonde)}</dd></dl>`;
  F.abreDocumento = function (id, l = docs) { F.visor(l.map(d => ({ ...d, panel: panelDoc(d) })), Math.max(0, l.findIndex(d => d.id === id))); };
  if (!docs.length) vacia("documentos", "Todavía no hay documentos.");
  else {
    let filtro = "";
    const pinta = () => {
      const l = docs.filter(d => !filtro || d.rama === filtro || (d.personas || []).some(p => F.ramaDe(p) === filtro));
      $("documentos").querySelector(".miniaturas").innerHTML = l.length ? l.map(d => `<button type="button" class="documento" data-documento="${e(d.id)}"><span class="mini">${d.archivo ? `<img src="${e(d.archivo)}" alt="" loading="lazy">` : `<span class="mini-texto">${F.rico(d.texto).replace(/<\/?button[^>]*>/g, "")}</span>`}</span><span class="pie">${F.punto(d.rama)}<b>${F.tapa(d.titulo)}</b><small>${F.fechaTexto(d)}</small></span></button>`).join("") : `<p class="nada">Nada de esta rama todavía.</p>`;
      F.docsVisibles = l;
    };
    $("documentos").innerHTML = titulo(T.documentos) + `<div class="ramas" role="group" aria-label="Filtrar por rama"><button type="button" class="rama" data-filtro="" aria-pressed="true">Todos</button>${F.ABUELOS.map(a => `<button type="button" class="rama" data-filtro="${a.rama}" aria-pressed="false">${F.punto(a.rama)}${e(a.apellido)}</button>`).join("")}</div><div class="miniaturas"></div>`;
    $("documentos").addEventListener("click", ev => {
      const b = ev.target.closest("[data-filtro]");
      if (!b) return;
      filtro = b.dataset.filtro;
      $("documentos").querySelectorAll("[data-filtro]").forEach(x => x.setAttribute("aria-pressed", x === b));
      pinta();
    });
    pinta();
  }

  /* ---------- recorrido ---------- */
  const M = F.momentos;
  if (!M.length) vacia("recorrido", "Todavía no hay fechas para el recorrido.");
  else {
    const a0 = M[0].anio, a1 = Math.max(M[M.length - 1].anio, a0 + 1), pct = a => ((a - a0) / (a1 - a0)) * 100;
    const conLugar = M.filter(m => m.lugar && lugares[m.lugar]), sin = M.length - conLugar.length;
    const filas = [...new Set(conLugar.map(m => m.lugar))];
    const frase = m => {
      const q = m.personas.map(id => F.boton(id)).join(" y "), donde = m.lugar && !m.entierro ? ` en ${e(nombreLugar(m.lugar))}` : "", mas = m.aprox ? ", año arriba o abajo" : "";
      return `${m.tipo === "nacimiento" ? "Nació" : m.tipo === "muerte" ? "Murió" : "Se casaron"} ${q}${donde}${mas}.${m.entierro ? ` ${personas[m.personas[0]].sexo === "m" ? "La" : "Lo"} enterraron en ${e(nombreLugar(m.lugar))}.` : ""}`;
    };
    $("recorrido").innerHTML = titulo(T.recorrido) + `<div class="anio" id="anio" aria-live="off"></div><p class="frase" id="frase"></p>
      <div class="mando"><button type="button" id="reproducir" class="boton amarillo">Reproducir</button></div>
      <div class="eje"><label class="oculto" for="barra-anios">Año</label><input id="barra-anios" type="range" min="${a0}" max="${a1}" step="1" value="${a0}"><div class="topes"><span>${a0}</span><span>${a1}</span></div>
      <div class="pueblos">${filas.map(l => `<div class="fila"><b>${e(nombreLugar(l))}</b><div class="puntos">${conLugar.filter(m => m.lugar === l).map(m => `<button type="button" class="momento ${m.tipo} ${m.rama}" style="left:${pct(m.anio)}%" data-anio="${m.anio}" aria-label="${m.anio}: ${m.tipo}"></button>`).join("")}</div></div>`).join("")}${filas.length ? `<i class="ahora" id="ahora"></i>` : ""}</div></div>
      ${filas.length ? `<p class="clave"><span class="momento nacimiento"></span> Nacimiento <span class="momento boda"></span> Boda <span class="momento muerte"></span> Muerte</p>` : ""}
      ${sin ? `<p class="fuente">${sin === 1 ? "Hay un momento" : `Hay ${sin} momentos`} sin lugar conocido, así que no ${sin === 1 ? "sale" : "salen"} en ninguna fila de pueblo.</p>` : ""}`;
    const barra = $("barra-anios"), bot = $("reproducir");
    const pon = a => {
      barra.value = a; $("anio").textContent = a;
      const h = M.filter(m => m.anio === a);
      $("frase").innerHTML = h.length ? h.map(frase).join("<br>") : "Nada anotado este año.";
      $("frase").classList.toggle("quieta", !h.length);
      if ($("ahora")) $("ahora").style.setProperty("--p", pct(a) / 100);
    };
    let reloj = 0;
    const para = () => { clearTimeout(reloj); reloj = 0; bot.textContent = "Reproducir"; };
    const sigue = () => { const a = +barra.value; if (a >= a1) return para(); pon(a + 1); reloj = setTimeout(sigue, M.some(m => m.anio === a + 1) ? 2200 : 160); };
    bot.addEventListener("click", () => { if (reloj) return para(); if (+barra.value >= a1) pon(a0); bot.textContent = "Parar"; reloj = setTimeout(sigue, 1400); });
    barra.addEventListener("input", () => { para(); pon(+barra.value); });
    $("recorrido").addEventListener("click", ev => { const m = ev.target.closest("[data-anio]"); if (m) { para(); pon(+m.dataset.anio); } });
    pon(a0);
  }

  /* ---------- lugares ---------- */
  const centro = lugares[FAMILIA.lugarPrincipal], rad = Math.PI / 180;
  const pueblos = LUGARES.filter(l => l.tipo !== "referencia");
  F.pueblos = pueblos;
  const mide = l => {
    const f1 = centro.lat * rad, f2 = l.lat * rad, dl = (l.lon - centro.lon) * rad;
    const h = Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
    return { km: 12742 * Math.asin(Math.sqrt(h)), rumbo: Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) };
  };
  const km = d => (d < 10 ? d.toFixed(1).replace(".", ",") : Math.round(d).toLocaleString("es")) + " km";
  if (!pueblos.length) vacia("lugares", "Todavía no hay lugares.");
  else {
    const estrecho = window.matchMedia("(max-width: 760px)");
    const mapa = () => {
    const V = estrecho.matches ? 370 : 640, R = estrecho.matches ? 128 : 225, cx = V / 2;
    const pts = LUGARES.filter(l => l !== centro).map(l => ({ l, ...mide(l) }));
    const max = Math.max(1, ...pts.map(p => p.km));
    // Con pueblos muy lejanos la distancia se comprime; la dirección es siempre la real.
    const escala = d => max < 80 ? R * d / max : R * Math.log(1 + d / 4) / Math.log(1 + max / 4);
    pts.forEach(p => { p.r = escala(p.km); });
    // El lugar principal queda en el centro; el alto se ajusta a lo que ocupan los pueblos.
    const cy = Math.max(130, ...pts.map(p => Math.abs(p.r * Math.cos(p.rumbo)))) + 66, H = cy * 2;
    pts.forEach(p => { p.x = cx + p.r * Math.sin(p.rumbo); p.y = cy - p.r * Math.cos(p.rumbo); });
    const cajas = [[cx - 16, cy - 16, 32, 32], ...pts.map(p => [p.x - 12, p.y - 12, 24, 24])];
    const pisa = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    const rotulo = (x, y, t, s, fuerte) => {
      const w = Math.max(F.ancho(t, fuerte ? 19 : 16, 700), F.ancho(s, 15, 400)) + 6, h = s ? 42 : 24;
      const op = [[x - w / 2, y + 16], [x - w / 2, y - 16 - h], [x + 18, y - h / 2], [x - 18 - w, y - h / 2], [x - w / 2, y + 34], [x - w / 2, y - 34 - h]];
      const c = op.map(o => [Math.min(Math.max(4, o[0]), V - w - 4), Math.min(Math.max(4, o[1]), H - h - 4), w, h]).find(b => !cajas.some(k => pisa(b, k))) || [op[0][0], op[0][1], w, h];
      cajas.push(c);
      return `<text x="${c[0] + w / 2}" y="${c[1] + 18}" font-size="${fuerte ? 19 : 16}" font-weight="700">${e(t)}</text>${s ? `<text class="km" x="${c[0] + w / 2}" y="${c[1] + 37}" font-size="15">${e(s)}</text>` : ""}`;
    };
    let g = "";
    pts.forEach(p => {
      if (p.l.tipo === "referencia") return;
      const nx = Math.cos(p.rumbo), ny = Math.sin(p.rumbo), rs = p.l.ramas || [];
      rs.forEach((r, i) => { const o = (i - (rs.length - 1) / 2) * 6; g += `<path class="linea ${r}" d="M${cx + nx * o} ${cy + ny * o}L${p.x + nx * o} ${p.y + ny * o}"/>`; });
    });
    const marca = (x, y, l, r) => { const rs = l.ramas || []; return rs.length > 1 ? `<path class="mancha ${rs[0]}" d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z"/><path class="mancha ${rs[1]}" d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z"/>` : `<circle class="mancha ${rs[0] || ""}" cx="${x}" cy="${y}" r="${r}"/>`; };
    pts.forEach(p => { g += p.l.tipo === "referencia" ? `<circle class="ref" cx="${p.x}" cy="${p.y}" r="5"/>` : marca(p.x, p.y, p.l, 11); });
    g += marca(cx, cy, centro, 15);
    let rot = rotulo(cx, cy, centro.nombre, "", true);
    [...pts].sort((a, b) => (a.l.tipo === "referencia") - (b.l.tipo === "referencia")).forEach(p => { const ref = p.l.tipo === "referencia"; rot += `<g class="${ref ? "suave" : ""}">${rotulo(p.x, p.y, p.l.nombre, km(p.km), !ref)}</g>`; });
    return `<svg viewBox="0 0 ${V} ${H}" role="img" aria-label="Mapa esquemático con ${e(centro.nombre)} en el centro"><g class="norte"><path d="M${V - 34} 58V18M${V - 41} 27l7-9 7 9"/><text x="${V - 34}" y="78" font-size="15">Norte</text></g>${g}${rot}</svg>`;
    };
    const fotos = pueblos.flatMap(l => (l.fotos || []).map(f => ({ ...f, l })));
    $("lugares").innerHTML = titulo(T.lugares) + `<div class="mapa"><div id="dibujo-mapa">${mapa()}</div>
      <div class="sitios">${pueblos.map(l => `<article><h3>${(l.ramas || []).map(F.punto).join("")}<span>${e(l.nombre)}</span></h3><p class="de">${e(l.de || "")}${l === centro ? "" : `, a ${km(mide(l).km)} de ${e(centro.nombre)} en línea recta`}</p><p>${F.rico(l.que)}</p></article>`).join("")}<p class="fuente">En gris, dos sitios para orientarse.</p></div></div>
      ${fotos.length ? `<div class="galeria">${fotos.map((f, i) => `<button type="button" class="foto" data-album="${i}"><img src="${e(f.archivo)}" alt="" loading="lazy"><span class="pie">${e(f.pie)}<small>${e(f.l.nombre)}. Foto de ${e(f.autor)}, ${e(f.licencia)}</small></span></button>`).join("")}</div>` : ""}`;
    estrecho.addEventListener("change", () => { $("dibujo-mapa").innerHTML = mapa(); });
    $("lugares").addEventListener("click", ev => { const b = ev.target.closest("[data-album]"); if (b) F.visor(fotos.map(f => ({ archivo: f.archivo, titulo: f.pie, panel: `<h2>${e(f.pie)}</h2><dl><dt>Lugar</dt><dd>${e(f.l.nombre)}, ${e(f.l.de)}</dd><dt>Autor</dt><dd>${e(f.autor)}, licencia ${e(f.licencia)}, en Wikimedia Commons</dd></dl>` })), +b.dataset.album); });
  }

  /* ---------- apellidos ---------- */
  const NOM = ["", "Del padre y de la madre", "De las abuelas", "De las bisabuelas", "De las tatarabuelas", "De las trastatarabuelas"];
  const niveles = [];
  let fila = [yo.id];
  const camino = (gen, pos) => { const r = []; let id = yo.id; for (let g = 1; g <= gen; g++) { r.unshift(id); const p = personas[id]; const x = (pos >> (gen - g)) & 1; id = p && (x ? p.madre : p.padre); if (!id) { if (g < gen) return r; break; } } if (personas[id]) r.unshift(id); return r; };
  for (let g = 1; g < 16; g++) {
    const sig = [], n = { g, l: [], falta: 0 };
    fila.forEach((id, i) => {
      const h = personas[id];
      const pa = h && personas[h.padre], ma = h && personas[h.madre];
      if (g === 1) { const a = (pa && pa.apellido1) || h.apellido1; a ? n.l.push({ a, pos: 0 }) : n.falta++; }
      const a = (ma && ma.apellido1) || (h && h.apellido2);
      a ? n.l.push({ a, pos: i * 2 + 1 }) : n.falta++;
      sig.push(pa ? pa.id : null, ma ? ma.id : null);
    });
    if (!n.l.length) break;
    niveles.push(n); fila = sig;
  }
  if (!niveles.length) vacia("apellidos", "Todavía no hay apellidos.");
  else {
    const O = window.ORIGEN;
    $("apellidos").innerHTML = titulo(T.apellidos) + niveles.map(n => `<div class="nivel"><h3>${NOM[n.g] || "De " + F.nombreGeneracion(n.g).toLowerCase()}</h3><div class="apes">${n.l.map(x => `<button type="button" class="ape ${F.ramaDePosicion(n.g, x.pos)}" aria-expanded="false" data-g="${n.g}" data-pos="${x.pos}">${e(x.a)}</button>`).join("")}${n.falta ? `<span class="faltan">${n.falta === 1 ? "Falta uno" : `Faltan ${n.falta}`}</span>` : ""}</div><div class="viene" hidden></div></div>`).join("") +
      (O ? `<div class="origen"><h3>De dónde viene ${e(O.apellido)}</h3><div class="dos"><div><h4>Lo documentado</h4>${O.documentado.map(x => `<p>${F.rico(x.texto)} <span class="fuente">${e(x.fuente)}.</span></p>`).join("")}</div><div><h4>La leyenda</h4>${O.leyenda.map(x => `<p>${F.rico(x.texto)} <span class="fuente">${e(x.fuente)}.</span></p>`).join("")}</div></div><p class="ojo-con">${F.rico(O.aviso)}</p></div>` : "");
    $("apellidos").addEventListener("click", ev => {
      const b = ev.target.closest(".ape");
      if (!b) return;
      const abierto = b.getAttribute("aria-expanded") === "true", caja = b.closest(".nivel").querySelector(".viene");
      $("apellidos").querySelectorAll(".ape").forEach(x => x.setAttribute("aria-expanded", "false"));
      $("apellidos").querySelectorAll(".viene").forEach(x => { x.hidden = true; });
      if (abierto) return;
      b.setAttribute("aria-expanded", "true");
      const g = +b.dataset.g, pos = +b.dataset.pos, c = camino(g, pos), sabido = c.length === g + 1;
      caja.innerHTML = `<p>${sabido ? "" : `De la madre de ${F.boton(c[0])}, de quien aún no sabemos el nombre. `}Llega hasta mí por este camino:</p><p class="camino">${c.map(id => F.boton(id, "", `persona chapa ${F.ramaDe(id)}`)).join('<span aria-hidden="true">›</span>')}</p>`;
      caja.hidden = false;
    });
  }

  /* ---------- plan ---------- */
  if (!PLAN.length) vacia("plan", "No queda nada pendiente.");
  else $("plan").innerHTML = titulo(T.plan) + `<div class="pasos">${PLAN.map(x => `<article id="plan-${e(x.persona)}"><h3>${F.punto(F.ramaDe(x.persona))}${F.boton(x.persona)}</h3><dl><div><dt>Qué falta</dt><dd>${F.rico(x.falta)}</dd></div><div><dt>Dónde puede estar</dt><dd>${F.rico(x.donde)}</dd></div><div><dt>Siguiente paso</dt><dd>${F.rico(x.paso)}</dd></div></dl></article>`).join("")}</div>`;
})();
