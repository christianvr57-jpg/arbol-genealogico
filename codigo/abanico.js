/* Abanico: yo en el centro y un anillo por generación, con los nombres siguiendo la curva. */
(function () {
  const { personas, yo, e } = F;
  const caja = document.getElementById("desliza");
  F.pintaAbanico = function (animar) {
    const W = caja.clientWidth, movil = window.innerWidth < 760;
    // Cada persona ocupa más o menos ángulo según cuántos antepasados se le conocen,
    // para que lo que falta no obligue a hacer el dibujo enorme.
    const peso = id => { const p = personas[id]; return !p ? 0.24 : Math.max(1, peso(p.padre) + peso(p.madre)); };
    const anillos = [];
    (function abre(id, g, pos, a0, a1) {
      const p = personas[id];
      const w1 = peso(p.padre), w2 = peso(p.madre);
      let corte = w1 / (w1 + w2);
      if (g === 0) corte = Math.min(0.62, Math.max(0.38, corte));
      const am = a0 + (a1 - a0) * corte;
      [[p.padre, a0, am], [p.madre, am, a1]].forEach(([q, x0, x1], m) => {
        const n = { id: personas[q] ? q : null, hijo: id, pos: pos * 2 + m, a0: x0, a1: x1 };
        (anillos[g + 1] = anillos[g + 1] || []).push(n);
        if (n.id) abre(q, g + 1, n.pos, x0, x1);
      });
    })(yo.id, 0, 0, Math.PI, 0);
    const G = anillos.length - 1, hay = g => anillos[g].some(n => n.id);
    const grosor = g => (!hay(g) ? 62 : g <= 2 ? 104 : 92);
    const R = [movil ? 86 : 104];
    for (let g = 1; g <= G; g++) {
      const ang = Math.min(...anillos[g].filter(n => n.id).map(n => n.a0 - n.a1), Math.PI); // que los nombres quepan en su arco
      const dentro = Math.max(R[g - 1], hay(g) && g > 1 ? 118 / ang - grosor(g) / 2 : 0);
      // Si este anillo tiene que ir más lejos, los de dentro se ensanchan para no dejar un hueco.
      if (g > 1 && dentro > R[g - 1]) {
        const f = (dentro - R[0]) / (R[g - 1] - R[0]);
        for (let x = 0.5; x < g; x += 0.5) R[x] = R[0] + (R[x] - R[0]) * f;
      }
      R[g - 0.5] = dentro; R[g] = dentro + grosor(g);
    }
    // En pantallas grandes crece hasta llenar el ancho sin pasarse de alto.
    const radio = R[G], margen = 20;
    const k = movil ? 1 : Math.max(1, Math.min((W / 2 - margen) / radio, 1.35));
    const total = Math.max(W, 2 * (radio * k + margen)), cx = total / 2, cy = radio * k + 30, alto = cy + 24;
    const pt = (r, a) => [cx + r * k * Math.cos(a), cy - r * k * Math.sin(a)].map(v => v.toFixed(2)).join(" ");
    let defs = "", s = "";
    for (let g = G; g >= 1; g--) {
      const r0 = R[g - 0.5], r1 = R[g];
      anillos[g].forEach(({ id, hijo, pos, a0, a1 }) => {
        const d = `M${pt(r0, a0)}L${pt(r1, a0)}A${r1 * k} ${r1 * k} 0 0 1 ${pt(r1, a1)}L${pt(r0, a1)}A${r0 * k} ${r0 * k} 0 0 0 ${pt(r0, a0)}Z`;
        const rama = F.ramaDePosicion(g, pos), ramas = F.ramasDePosicion(g, pos).join(" ");
        if (!id) {
          const am = (a0 + a1) / 2, [tx, ty] = pt((r0 + r1) / 2, am).split(" ");
          s += `<g class="gajo hueco ${rama}" data-ramas="${ramas}" data-falta="${e(hijo)}" tabindex="0" role="button" aria-label="Falta por saber"><path d="${d}"/><text x="${tx}" y="${+ty + 7}" font-size="20" font-weight="700">?</text></g>`;
          return;
        }
        const p = personas[id], h = personas[hijo], prob = h.parentesco && ["probable", "sin"].includes(h.parentesco.estado);
        const tamN = g <= 2 ? 19 : 16, tamA = g <= 2 ? 15.5 : 14, max = r => (a0 - a1) * r * k - 22;
        const medio = (r0 + r1) / 2;
        const ls = [...F.lineas(p.nombre, tamN, 700, max(medio)), ...(F.apellidos(p) ? F.lineas(F.apellidos(p), tamA, 500, max(medio)) : [])].map(x => ({ ...x, vivo: F.vive(p) }));
        if (F.anios(p)) ls.push(...F.lineas(F.anios(p), 13.5, 400, max(r0 + 14)));
        let altoT = ls.reduce((t, x) => t + x.tam * 1.25, 0);
        const cabe = Math.min(1, ((r1 - r0) * k - 14) / altoT);
        ls.forEach(l => { l.tam = Math.round(l.tam * cabe * 10) / 10; });
        altoT *= cabe;
        let r = medio * k + altoT / 2, nom = "", dat = "";
        ls.forEach((l, i) => {
          r -= l.tam * 1.25;
          const id2 = `arco-${g}-${pos}-${i}`, rr = r + l.tam * 0.3;
          const P = a => `${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy - rr * Math.sin(a)).toFixed(2)}`;
          defs += `<path id="${id2}" d="M${P(a0)}A${rr} ${rr} 0 0 1 ${P(a1)}"/>`;
          const t = `<text font-size="${l.tam}" font-weight="${l.peso}"><textPath href="#${id2}" startOffset="50%">${e(l.t)}</textPath></text>`;
          if (l.vivo) nom += t; else dat += t;
        });
        s += `<g class="gajo pers ${rama}${prob ? " probable" : ""}" data-ramas="${ramas}" data-persona="${e(id)}" tabindex="0" role="button" aria-label="${e(F.completo(p))}, ${e(F.parentesco(id))}"><path d="${d}"/>${nom ? `<g class="vivo">${nom}</g>` : ""}${dat}</g>`;
      });
    }
    const rc = R[0.5] * k, ny = F.lineas(yo.nombre, 20, 700, rc * 1.3), ay = F.lineas(F.apellidos(yo), 14.5, 500, rc * 1.55);
    let yy = cy - 14 - (ny.length * 24 + ay.length * 18) + 18, tx = "";
    ny.forEach(l => { tx += `<text x="${cx}" y="${yy}" font-size="${l.tam}" font-weight="700">${e(l.t)}</text>`; yy += 22; });
    ay.forEach(l => { tx += `<text x="${cx}" y="${yy}" font-size="${l.tam}" font-weight="500">${e(l.t)}</text>`; yy += 18; });
    s += `<g class="gajo pers yo" data-ramas="r1 r2 r3 r4" data-persona="${yo.id}" tabindex="0" role="button" aria-label="${e(F.completo(yo))}"><path d="M${cx - rc} ${cy}A${rc} ${rc} 0 0 1 ${cx + rc} ${cy}Z"/><g class="${F.vive(yo) ? "vivo" : ""}">${tx}</g></g>`;
    caja.dataset.centro = cx;
    caja.innerHTML = `<svg class="arbol abanico${animar ? " dibuja" : ""}" width="${total}" height="${alto}" viewBox="0 0 ${total} ${alto}" role="group" aria-label="Abanico de la familia"><defs>${defs}</defs>${s}</svg>`;
    F.trasPintar();
    F.centra(false);
  };
})();
