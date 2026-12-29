/* Árbol clásico: pirámide invertida en SVG. */
(function () {
  const { personas, yo, e } = F;
  const caja = document.getElementById("desliza");
  const pincel = document.createElement("canvas").getContext("2d");
  const LETRA = "Figtree, 'Segoe UI', system-ui, sans-serif";
  const ancho = (t, tam, peso) => { pincel.font = `${peso} ${tam}px ${LETRA}`; return pincel.measureText(t).width; };
  F.ancho = ancho;

  /* Reparte un texto en líneas que quepan. Si una sola palabra no cabe, encoge la letra. */
  function lineas(t, tam, peso, max) {
    const pal = t.split(" ").filter(Boolean);
    const mayor = Math.max(0, ...pal.map(w => ancho(w, tam, peso)));
    if (mayor > max) tam = Math.floor(tam * max / mayor * 10) / 10;
    const r = [];
    pal.forEach(w => {
      const u = r.length - 1;
      if (u >= 0 && ancho(r[u] + " " + w, tam, peso) <= max) r[u] += " " + w; else r.push(w);
    });
    return r.map(x => ({ t: x, tam, peso }));
  }
  F.lineas = lineas;

  const movil = () => window.innerWidth < 760;
  const medio = g => (movil() ? (g <= 2 ? 146 : 132) : (g <= 2 ? 196 : 158)); // ancho de cada mitad
  const HUECO = 36, FALTA = 60, RADIO = 22;

  /* Hermanos de los antepasados, con su pareja y sus hijos: cajas más pequeñas en la fila de su generación. */
  const APARTE = 18, medioP = () => (movil() ? 112 : 118);
  function unidad(p, gen, ramas) {
    const con = F.parejasDe(p.id)[0] || null, w = con ? medioP() * 2 : medioP() + 8;
    const u = { p, con, gen, ramas, w, hijos: F.hijosDe(p.id).map(h => unidad(h, gen - 1, ramas)), izq: [-w / 2], der: [w / 2] };
    let ci = [], cd = [];
    u.hijos.forEach((h, i) => { // cada hijo se arrima al anterior sin pisar a nadie
      h.dx = 0;
      if (i) h.dx = Math.max(...h.izq.map((v, d) => (cd[d] === undefined ? -Infinity : cd[d] - v + APARTE)));
      h.izq.forEach((v, d) => { ci[d] = Math.min(ci[d] ?? Infinity, v + h.dx); cd[d] = Math.max(cd[d] ?? -Infinity, h.der[d] + h.dx); });
    });
    if (u.hijos.length) {
      const m = (u.hijos[0].dx + u.hijos[u.hijos.length - 1].dx) / 2;
      u.hijos.forEach(h => { h.dx -= m; });
      ci.forEach((v, d) => { u.izq[d + 1] = v - m; u.der[d + 1] = cd[d] - m; });
    }
    return u;
  }
  /* Los hermanos que tienen hijos van por fuera, para que sus hijos quepan debajo. */
  function hermanosEn(n) {
    if (n.falta || n.gen < 2) return;
    const ultimo = 2 ** (n.gen - 1) - 1;
    const lado = (p, m) => p ? F.hermanosDe(p.id).map(h => unidad(h, n.gen, F.ramasDePosicion(n.gen, n.pos * 2 + m))) : [];
    n.lados = [lado(n.padre, 0), lado(n.madre, 1)].map((l, m) => {
      const borde = m ? n.pos === ultimo : n.pos === 0;
      if (!borde) l.forEach(u => { u.callados = u.hijos.length; u.hijos = []; u.izq.length = u.der.length = 1; });
      return { cerca: l.filter(u => !u.hijos.length), lejos: l.filter(u => u.hijos.length) };
    });
    n.extra = n.lados.map(l => l.cerca.reduce((s, u) => s + u.w + APARTE, 0));
  }

  /* Cada nudo es una pareja (con sus dos mitades) o un hueco «?». */
  function nudo(hijo, gen, pos) {
    const p = personas[hijo];
    const pa = personas[p.padre] || null, ma = personas[p.madre] || null;
    if (!pa && !ma) return { falta: true, gen, pos, hijo, arriba: [], w: FALTA };
    return { gen, pos, hijo, padre: pa, madre: ma, w: medio(gen) * 2,
      arriba: [pa && nudo(pa.id, gen + 1, pos * 2), ma && nudo(ma.id, gen + 1, pos * 2 + 1)] };
  }
  /* Coloca cada familia encima de la suya sin que ninguna pise a otra. */
  function coloca(n, raiz) {
    hermanosEn(n);
    const [ei, ed] = n.extra || [0, 0];
    n.izq = [-n.w / 2 - ei]; n.der = [n.w / 2 + ed];
    const [a, b] = n.arriba;
    [a, b].forEach(x => x && coloca(x, false));
    if (!a && !b) return;
    if (a && b) {
      if (raiz) { // la familia de mi padre siempre a la izquierda y la de mi madre a la derecha
        if ((a.extra && a.extra[1]) || (b.extra && b.extra[0])) {
          // Con hermanos entre las dos familias se juntan lo justo, para que los cuatro abuelos se vean a la vez.
          let s = n.w / 2;
          for (let i = 0; i < Math.min(a.der.length, b.izq.length); i++) s = Math.max(s, a.der[i] - b.izq[i] + HUECO);
          a.dx = -s / 2; b.dx = s / 2;
        } else {
        a.dx = -Math.max(Math.max(...a.der) + HUECO / 2, n.w / 4);
        b.dx = Math.max(-Math.min(...b.izq) + HUECO / 2, n.w / 4);
        }
      } else {
        let s = n.w / 2;
        for (let i = 0; i < Math.min(a.der.length, b.izq.length); i++) s = Math.max(s, a.der[i] - b.izq[i] + HUECO);
        a.dx = -s / 2; b.dx = s / 2;
      }
    } else if (a) a.dx = -n.w / 4; else b.dx = n.w / 4;
    [a, b].forEach(x => {
      if (!x) return;
      x.izq.forEach((v, i) => { n.izq[i + 1] = Math.min(n.izq[i + 1] ?? Infinity, v + x.dx); });
      x.der.forEach((v, i) => { n.der[i + 1] = Math.max(n.der[i + 1] ?? -Infinity, v + x.dx); });
    });
  }
  const recorre = (n, f, x = 0) => { n.x = x; f(n); n.arriba.forEach(a => a && recorre(a, f, x + a.dx)); };

  /* Contenido de media caja: iniciales, nombre, apellidos y años. */
  function contenido(p, gen, w, chica) {
    const grande = gen <= 2 && !chica, max = w - (chica ? 18 : 24);
    const nom = lineas(p.nombre, grande ? 20 : 17, 700, max);
    const ape = F.apellidos(p) ? lineas(F.apellidos(p), grande ? 16 : 15, 500, max) : [];
    const an = F.anios(p) ? lineas(F.anios(p), chica ? 13.5 : 14.5, 400, max) : [];
    const alto = l => l.reduce((s, x) => s + x.tam * 1.22, 0);
    return { circulo: grande, nom, ape, an, h: (grande ? 62 : 0) + alto(nom) + alto(ape) + (an.length ? 5 + alto(an) : 0) };
  }
  function texto(p, c, cx, y) {
    let s = "";
    if (c.circulo) {
      s += `<circle class="inicial" cx="${cx}" cy="${y + 25}" r="25"/><text class="iniciales" x="${cx}" y="${y + 31.5}" font-size="18" font-weight="700">${e(F.iniciales(p))}</text>`;
      y += 62;
    }
    const pinta = l => l.map(x => { y += x.tam * 1.22; return `<text x="${cx}" y="${(y - x.tam * 0.26).toFixed(1)}" font-size="${x.tam}" font-weight="${x.peso}">${e(x.t)}</text>`; }).join("");
    s += pinta(c.nom) + pinta(c.ape);
    if (c.an.length) y += 5;
    const datos = pinta(c.an);
    return `<g${F.vive(p) ? ' class="vivo"' : ""}>${s}</g>${datos}`;
  }
  /* Caja redondeada solo por los lados que dan fuera. */
  function forma(x, y, w, h, izq, der) {
    const r = RADIO, a = izq ? r : 0, b = der ? r : 0;
    return `M${x + a} ${y}H${x + w - b}${b ? `Q${x + w} ${y} ${x + w} ${y + b}` : ""}V${y + h - b}${b ? `Q${x + w} ${y + h} ${x + w - b} ${y + h}` : ""}H${x + a}${a ? `Q${x} ${y + h} ${x} ${y + h - a}` : ""}V${y + a}${a ? `Q${x} ${y} ${x + a} ${y}` : ""}Z`;
  }
  const anillos = (x, y) => `<circle class="anillo" cx="${x - 4.5}" cy="${y}" r="6"/><circle class="anillo" cx="${x + 4.5}" cy="${y}" r="6"/>`;

  let ultimoAncho = 0;
  F.pintaArbol = function (animar) {
    const raiz = nudo(yo.id, 1, 0);
    coloca(raiz, true);
    const W = caja.clientWidth, margen = movil() ? 20 : 48;
    ultimoAncho = W;
    // Si sobra sitio, las familias se separan para ocupar todo el ancho.
    let k = 1.9;
    recorre(raiz, n => { if (n.x) k = Math.min(k, (W / 2 - margen - n.w / 2 - Math.max(...(n.extra || [0]))) / Math.abs(n.x)); });
    k = Math.max(1, k);
    const filas = [];
    recorre(raiz, n => { (filas[n.gen] = filas[n.gen] || []).push(n); });
    (function pon(n, x) { n.x = x; n.arriba.forEach(a => a && pon(a, x + a.dx * k)); })(raiz, 0);

    // Tíos, primos y hermanos de los antepasados: de dentro afuera, sin que nadie se monte.
    const nosotros = [yo, ...F.hermanosDe(yo.id)].sort((a, b) => (F.anio(a.nacimiento) || 9999) - (F.anio(b.nacimiento) || 9999));
    const wy = nosotros.length > 1 ? medio(2) : medio(1) + 30;
    const otros = [], bordeI = { 0: -wy * nosotros.length / 2 }, bordeD = { 0: wy * nosotros.length / 2 };
    const apunta = (u, x) => { u.x = x; otros.push(u); u.hijos.forEach(h => apunta(h, x + h.dx)); };
    const pega = (u, izq) => {
      const v = u.izq.map((_, d) => { const g = u.gen - d; return izq ? (bordeI[g] ?? bordeI[0]) - APARTE - u.der[d] : (bordeD[g] ?? bordeD[0]) + APARTE - u.izq[d]; });
      const x = izq ? Math.min(...v) : Math.max(...v);
      u.izq.forEach((a, d) => { const g = u.gen - d; bordeI[g] = Math.min(bordeI[g] ?? 0, x + a); bordeD[g] = Math.max(bordeD[g] ?? 0, x + u.der[d]); });
      apunta(u, x);
    };
    filas.forEach((f, g) => f && f.forEach(n => {
      bordeI[g] = Math.min(bordeI[g] ?? Infinity, n.x - n.w / 2); bordeD[g] = Math.max(bordeD[g] ?? -Infinity, n.x + n.w / 2);
      if (!n.lados) return;
      n.lados.forEach((l, m) => { let x = n.x + (m ? 1 : -1) * n.w / 2; l.cerca.forEach(u => { x += (m ? 1 : -1) * (APARTE + u.w / 2); apunta(u, x); x += (m ? 1 : -1) * u.w / 2; }); });
      bordeI[g] = Math.min(bordeI[g], n.x - n.w / 2 - n.extra[0]); bordeD[g] = Math.max(bordeD[g], n.x + n.w / 2 + n.extra[1]);
    }));
    const padres = filas[1][0];
    if (padres.padre) F.hermanosDe(padres.padre.id).forEach(h => pega(unidad(h, 1, ["r1", "r2"]), true));
    if (padres.madre) F.hermanosDe(padres.madre.id).forEach(h => pega(unidad(h, 1, ["r3", "r4"]), false));
    filas.forEach(f => f && f.forEach(n => n.lados && n.lados.forEach((l, m) => l.lejos.forEach(u => pega(u, !m)))));

    let min = 0, max = 0;
    otros.forEach(u => { min = Math.min(min, u.x - u.w / 2); max = Math.max(max, u.x + u.w / 2); });
    filas.forEach(f => f && f.forEach(n => { min = Math.min(min, n.x - n.w / 2); max = Math.max(max, n.x + n.w / 2); }));
    const izq = Math.max(-min + margen, W / 2), der = Math.max(max + margen, W / 2);
    const total = Math.round(izq + der), cx = izq;
    caja.dataset.centro = cx;

    const G = filas.length - 1, SALTO = movil() ? 78 : 88, ETI = 32;
    let y = 26;
    let cajas = "", lineasSvg = "", sellos = "", etiquetas = "";
    const abajo = {}; // dónde empieza la línea de cada pareja

    const linea = (x1, y1, x2, y2, rama, ramas, prob, gen, grosor) => {
      const d = (y2 - y1) * 0.55;
      lineasSvg += `<path class="linea ${rama}${prob ? " puntos" : ""}" data-ramas="${ramas.join(" ")}" ${prob ? "" : 'pathLength="1"'} style="--orden:${G - gen};stroke-width:${grosor}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${x1.toFixed(1)} ${(y1 + d).toFixed(1)} ${x2.toFixed(1)} ${(y2 - d).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
    };

    const dudosa = d => !!d && ["probable", "sin"].includes(d.estado);
    const altoFila = g => { const l = otros.filter(u => u.gen === g).flatMap(u => [u.p, u.con].filter(Boolean).map(p => contenido(p, g, medioP(), true).h)); return l.length ? Math.max(...l) + 44 : 0; };
    /* Cajas de la fila de otros parientes. Devuelve dónde acaba la más baja. */
    const pintaOtros = (g, y) => {
      const alto = altoFila(g), w = medioP();
      otros.filter(u => u.gen === g).forEach(u => {
        const x = cx + u.x, rama = F.ramaDe(u.p.id), rs = u.ramas.join(" "), par = u.con && F.parejaEntre(u.p.id, u.con.id);
        const dos = u.con ? (u.p.sexo === "m" && u.con.sexo === "h" ? [u.con, u.p] : [u.p, u.con]) : [u.p];
        dos.forEach((p, i) => {
          const suyo = p === u.p, an = u.con ? w : u.w, x0 = x - u.w / 2 + i * w, c = contenido(p, g, an, true);
          const prob = suyo ? F.dudoso(p.id) : dudosa(par);
          if (suyo) u.xp = x0 + an / 2;
          cajas += `<g class="media pers otro ${suyo ? rama : "politico"}${prob ? " probable" : ""}" data-ramas="${rs}" data-persona="${e(p.id)}" tabindex="0" role="button" aria-label="${e(F.completo(p))}, ${e(F.parentesco(p.id))}"><path d="${forma(x0, y, an, alto, i === 0, i === dos.length - 1)}"/>${texto(p, c, x0 + an / 2, y + 12 + (alto - 38 - c.h) / 2)}</g>`;
        });
        u.y = y; u.sale = { x, y: y + alto + (u.con ? 13 : 0) };
        if (u.con) sellos += `<g class="sello" data-ramas="${rs}"><rect x="${x - 19}" y="${y + alto - 13}" width="38" height="26" rx="13"/>${anillos(x, y + alto)}</g>`;
      });
      return alto;
    };

    for (let g = G; g >= 1; g--) {
      const fila = filas[g], w = medio(g);
      const et = F.nombreGeneracion(g), ew = ancho(et, 15, 600) + 32;
      // Si por el centro bajan líneas a otros hermanos, el rótulo sube para no taparlas.
      const ye = g < G && otros.some(u => u.gen === g && Math.abs(u.x) < medioP() * 3) && g > 1 ? y - SALTO + 16 : y;
      etiquetas += `<g class="etiqueta"><rect x="${cx - ew / 2}" y="${ye}" width="${ew}" height="${ETI}" rx="16"/><text x="${cx}" y="${ye + 21}" font-size="15" font-weight="600">${et}</text></g>`;
      y += ETI + 16;
      const cont = fila.map(n => n.falta ? null : [n.padre, n.madre].map(p => p && contenido(p, g, w)));
      const hay = cont.some(Boolean);
      const alto = hay ? Math.max(...cont.filter(Boolean).flat().filter(Boolean).map(c => c.h)) + 18 + 32 : FALTA;
      fila.forEach((n, i) => {
        const x = cx + n.x;
        if (n.falta) {
          const h = personas[n.hijo], rama = F.ramaDePosicion(g, n.pos * 2), ramas = [rama], yy = y + alto - FALTA / 2;
          cajas += `<g class="falta ${rama}" data-ramas="${ramas.join(" ")}" data-falta="${e(n.hijo)}" tabindex="0" role="button" aria-label="No sabemos quiénes eran los padres de ${e(F.completo(h))}. Ver qué falta"><circle cx="${x}" cy="${yy}" r="${FALTA / 2 - 2}"/><text x="${x}" y="${yy + 8}" font-size="24" font-weight="700">?</text></g>`;
          abajo[g + ":" + n.pos] = { x, y: yy + FALTA / 2, falta: true };
          return;
        }
        [n.padre, n.madre].forEach((p, m) => {
          const pos = n.pos * 2 + m, rama = F.ramaDePosicion(g, pos), ramas = F.ramasDePosicion(g, pos);
          const x0 = x + (m ? 0 : -w), c = cont[i][m], d = forma(x0, y, w, alto, !m, m);
          if (!p) {
            cajas += `<g class="media vacia ${rama}" data-ramas="${ramas.join(" ")}" data-falta="${e(n.hijo)}" tabindex="0" role="button" aria-label="Falta por saber"><path d="${d}"/><text x="${x0 + w / 2}" y="${y + alto / 2 + 6}" font-size="26" font-weight="700">?</text></g>`;
            return;
          }
          const h = personas[n.hijo], prob = h.parentesco && ["probable", "sin"].includes(h.parentesco.estado);
          const yt = y + 18 + (alto - 50 - c.h) / 2;
          cajas += `<g class="media pers ${rama}${prob ? " probable" : ""}" data-ramas="${ramas.join(" ")}" data-persona="${e(p.id)}" tabindex="0" role="button" aria-label="${e(F.completo(p))}, ${e(F.parentesco(p.id))}"><path d="${d}"/>${texto(p, c, x0 + w / 2, yt)}</g>`;
        });
        cajas += `<path class="corte" d="M${x} ${y}V${y + alto}"/>`;
        // Sello de la pareja
        const par = n.padre && n.madre && F.parejaEntre(n.padre.id, n.madre.id);
        const a = par && F.anio(par), rot = a ? (g <= 2 ? `Casados ${par.aprox ? "hacia" : "en"} ${a}` : `${a}`) : "";
        const tw = rot ? ancho(rot, 14, 600) : 0, sw = rot ? tw + 50 : 42, sy = y + alto;
        const rs = [...new Set([...F.ramasDePosicion(g, n.pos * 2), ...F.ramasDePosicion(g, n.pos * 2 + 1)])];
        sellos += `<g class="sello" data-ramas="${rs.join(" ")}"><rect x="${x - sw / 2}" y="${sy - 14}" width="${sw}" height="28" rx="14"/>${anillos(rot ? x - sw / 2 + 21 : x, sy)}${rot ? `<text x="${x - sw / 2 + 36}" y="${sy + 5}" font-size="14" font-weight="600" text-anchor="start">${rot}</text>` : ""}</g>`;
        abajo[g + ":" + n.pos] = { x, y: sy + 13 };
      });
      fila.y = y;
      y += Math.max(alto, pintaOtros(g, y)) + SALTO;
    }

    // Mi fila
    const cy = nosotros.map(p => contenido(p, 1, wy)), hy = Math.max(...cy.map(c => c.h)) + 40, y0 = y;
    const ini = cx - wy * nosotros.length / 2;
    nosotros.forEach((p, i) => {
      cajas += `<g class="media pers yo" data-ramas="r1 r2 r3 r4" data-persona="${e(p.id)}" tabindex="0" role="button" aria-label="${e(F.completo(p))}, ${e(F.parentesco(p.id))}"><path d="${forma(ini + wy * i, y0, wy, hy, i === 0, i === nosotros.length - 1)}"/>${texto(p, cy[i], ini + wy * (i + 0.5), y0 + (hy - cy[i].h) / 2)}</g>`;
    });

    let fondo = y0 + Math.max(hy, pintaOtros(0, y0));
    for (let g = -1; otros.some(u => u.gen === g); g--) fondo += SALTO + pintaOtros(g, fondo + SALTO);
    // Líneas a tíos, primos y demás. Van debajo de las de los antepasados directos.
    otros.forEach(u => u.hijos.forEach(h => linea(u.sale.x, u.sale.y, h.xp, h.y, F.ramaDe(h.p.id), h.ramas, dudosa(h.p.parentesco), h.gen + 1, 5)));
    const deDonde = u => {
      const g = u.gen + 1, n = (filas[u.gen] || []).find(q => !q.falta && [q.padre, q.madre].some(p => p && F.hermanosDe(p.id).includes(u.p)));
      const m = n.padre && F.hermanosDe(n.padre.id).includes(u.p) ? 0 : 1;
      return abajo[g + ":" + (n.pos * 2 + m)];
    };
    const hijos = new Set(otros.flatMap(u => u.hijos));
    otros.filter(u => !hijos.has(u)).forEach(u => { const s = deDonde(u); if (s) linea(s.x, s.y, u.xp, u.y, F.ramaDe(u.p.id), u.ramas, s.falta || dudosa(u.p.parentesco), u.gen + 1, 5); });

    // Líneas: del sello de cada pareja a la mitad exacta de su hijo o hija
    for (let g = G; g >= 2; g--) filas[g].forEach(n => {
      const s = abajo[g + ":" + n.pos], h = personas[n.hijo];
      const abajoFila = filas[g - 1], par = abajoFila.find(q => !q.falta && ((q.padre && q.padre.id === n.hijo && q.pos * 2 === n.pos) || (q.madre && q.madre.id === n.hijo && q.pos * 2 + 1 === n.pos)));
      const x2 = cx + par.x + (n.pos % 2 ? 1 : -1) * medio(g - 1) / 2;
      const ramas = [...new Set([...F.ramasDePosicion(g, n.pos * 2), ...F.ramasDePosicion(g, n.pos * 2 + 1)])];
      const prob = s.falta || (h.parentesco && ["probable", "sin"].includes(h.parentesco.estado));
      linea(s.x, s.y, x2, abajoFila.y, F.ramaDePosicion(g - 1, n.pos), ramas, prob, g, prob ? 6 : 9);
    });
    const sp = abajo["1:0"];
    ["r1", "r2", "r3", "r4"].forEach((r, i) => linea(cx + (i - 1.5) * 6, sp.y, cx + (i - 1.5) * 6, y0, r, [r], false, 1, 6));

    const alto = Math.round(fondo + 40);
    caja.innerHTML = `<svg class="arbol${animar ? " dibuja" : ""}" width="${total}" height="${alto}" viewBox="0 0 ${total} ${alto}" style="--paso:${Math.min(0.22, 0.7 / G).toFixed(2)}s" role="group" aria-label="Árbol de la familia">${lineasSvg}${cajas}${etiquetas}${sellos}</svg>`;
    F.trasPintar();
    F.centra(false);
  };

  F.centra = function (suave) {
    caja.scrollTo({ left: +caja.dataset.centro - caja.clientWidth / 2, behavior: suave ? "smooth" : "auto" });
  };
  F.anchoCambiado = () => caja.clientWidth !== ultimoAncho;
})();
