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
    n.izq = [-n.w / 2]; n.der = [n.w / 2];
    const [a, b] = n.arriba;
    [a, b].forEach(x => x && coloca(x, false));
    if (!a && !b) return;
    if (a && b) {
      if (raiz) { // la familia de mi padre siempre a la izquierda y la de mi madre a la derecha
        a.dx = -Math.max(Math.max(...a.der) + HUECO / 2, n.w / 4);
        b.dx = Math.max(-Math.min(...b.izq) + HUECO / 2, n.w / 4);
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
  function contenido(p, gen, w) {
    const grande = gen <= 2, max = w - 24;
    const nom = lineas(p.nombre, grande ? 20 : 17, 700, max);
    const ape = F.apellidos(p) ? lineas(F.apellidos(p), grande ? 16 : 15, 500, max) : [];
    const an = F.anios(p) ? lineas(F.anios(p), 14.5, 400, max) : [];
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
    recorre(raiz, n => { if (n.x) k = Math.min(k, (W / 2 - margen - n.w / 2) / Math.abs(n.x)); });
    k = Math.max(1, k);
    const filas = [];
    recorre(raiz, n => { (filas[n.gen] = filas[n.gen] || []).push(n); });
    (function pon(n, x) { n.x = x; n.arriba.forEach(a => a && pon(a, x + a.dx * k)); })(raiz, 0);

    let min = 0, max = 0;
    filas.forEach(f => f && f.forEach(n => { min = Math.min(min, n.x - n.w / 2); max = Math.max(max, n.x + n.w / 2); }));
    const izq = Math.max(-min + margen, W / 2), der = Math.max(max + margen, W / 2);
    const total = Math.round(izq + der), cx = izq;
    caja.dataset.centro = cx;

    const G = filas.length - 1, SALTO = movil() ? 78 : 88, ETI = 32;
    const nosotros = [yo, ...F.hermanosDe(yo.id)].sort((a, b) => (F.anio(a.nacimiento) || 9999) - (F.anio(b.nacimiento) || 9999));
    let y = 26;
    let cajas = "", lineasSvg = "", sellos = "", etiquetas = "";
    const abajo = {}; // dónde empieza la línea de cada pareja

    const linea = (x1, y1, x2, y2, rama, ramas, prob, gen, grosor) => {
      const d = (y2 - y1) * 0.55;
      lineasSvg += `<path class="linea ${rama}${prob ? " puntos" : ""}" data-ramas="${ramas.join(" ")}" ${prob ? "" : 'pathLength="1"'} style="--orden:${G - gen};stroke-width:${grosor}" d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${x1.toFixed(1)} ${(y1 + d).toFixed(1)} ${x2.toFixed(1)} ${(y2 - d).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
    };

    for (let g = G; g >= 1; g--) {
      const fila = filas[g], w = medio(g);
      const et = F.nombreGeneracion(g), ew = ancho(et, 15, 600) + 32;
      etiquetas += `<g class="etiqueta"><rect x="${cx - ew / 2}" y="${y}" width="${ew}" height="${ETI}" rx="16"/><text x="${cx}" y="${y + 21}" font-size="15" font-weight="600">${et}</text></g>`;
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
      y += alto + SALTO;
    }

    // Mi fila
    const wy = nosotros.length > 1 ? medio(2) : medio(1) + 30;
    const cy = nosotros.map(p => contenido(p, 1, wy)), hy = Math.max(...cy.map(c => c.h)) + 40, y0 = y;
    const ini = cx - wy * nosotros.length / 2;
    nosotros.forEach((p, i) => {
      cajas += `<g class="media pers yo" data-ramas="r1 r2 r3 r4" data-persona="${e(p.id)}" tabindex="0" role="button" aria-label="${e(F.completo(p))}, ${e(F.parentesco(p.id))}"><path d="${forma(ini + wy * i, y0, wy, hy, i === 0, i === nosotros.length - 1)}"/>${texto(p, cy[i], ini + wy * (i + 0.5), y0 + (hy - cy[i].h) / 2)}</g>`;
    });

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

    const alto = Math.round(y0 + hy + 40);
    caja.innerHTML = `<svg class="arbol${animar ? " dibuja" : ""}" width="${total}" height="${alto}" viewBox="0 0 ${total} ${alto}" style="--paso:${Math.min(0.22, 0.7 / G).toFixed(2)}s" role="group" aria-label="Árbol de la familia">${lineasSvg}${cajas}${etiquetas}${sellos}</svg>`;
    F.trasPintar();
    F.centra(false);
  };

  F.centra = function (suave) {
    caja.scrollTo({ left: +caja.dataset.centro - caja.clientWidth / 2, behavior: suave ? "smooth" : "auto" });
  };
  F.anchoCambiado = () => caja.clientWidth !== ultimoAncho;
})();
