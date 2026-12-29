/* Piezas comunes: personas, parentescos, ramas, fechas y nombres que se pueden tapar. */
window.F = (function () {
  const personas = {};
  PERSONAS.forEach(p => { personas[p.id] = p; });
  const lugares = {};
  LUGARES.forEach(l => { lugares[l.id] = l; });
  const yo = personas[FAMILIA.yo];
  const esteAnio = new Date().getFullYear();

  /* ---------- texto ---------- */
  const e = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sinTildes = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const apellidos = p => [p.apellido1, p.apellido2].filter(Boolean).join(" ");
  const completo = p => [p.nombre, apellidos(p)].filter(Boolean).join(" ");
  const iniciales = p => (p.nombre[0] + (p.apellido1 ? p.apellido1[0] : "")).toLocaleUpperCase("es");

  /* ---------- fechas ---------- */
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const anio = d => (d && d.fecha ? +String(d.fecha).slice(0, 4) : null);
  function fechaTexto(d) {
    if (!d || !d.fecha) return "";
    const [a, m, x] = String(d.fecha).split("-");
    if (d.entre) return "en " + d.entre;
    if (d.aprox) return "hacia " + a;
    if (x) return `${+x} de ${MESES[m - 1]} de ${a}`;
    if (m) return `${MESES[m - 1]} de ${a}`;
    return a;
  }
  /* Si no consta que murió y pudo nacer hace menos de 110 años, cuenta como persona viva. */
  function vive(p) {
    if (p.vive === false || p.muerte) return false;
    const n = anio(p.nacimiento);
    return !(n && n < esteAnio - 110);
  }
  function anios(p) {
    const n = p.nacimiento, m = p.muerte, h = d => (d.aprox ? "hacia\u00a0" : "") + anio(d);
    if (anio(n) && anio(m)) return `${h(n)}\u00a0– ${h(m)}`;
    if (anio(m)) return `murió ${m.aprox ? "hacia" : "en"} ${anio(m)}`;
    if (anio(n)) return `nació ${n.aprox ? "hacia" : "en"} ${anio(n)}`;
    return "";
  }

  /* ---------- familia ---------- */
  const lista = Object.values(personas);
  const hijosDe = id => lista.filter(p => p.padre === id || p.madre === id);
  /* «hermanoDe» une a hermanos cuando todavía no se sabe quiénes eran sus padres. */
  const grupoDe = p => p.hermanoDe || (lista.some(q => q.hermanoDe === p.id) ? p.id : "");
  const hermanosDe = id => {
    const p = personas[id], g = grupoDe(p);
    return lista.filter(q => q.id !== id && ((p.padre && q.padre === p.padre) || (p.madre && q.madre === p.madre) || (g && grupoDe(q) === g)));
  };
  const parejaEntre = (a, b) => PAREJAS.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)) || null;
  function parejasDe(id) {
    const s = new Set();
    PAREJAS.forEach(x => { if (x.a === id) s.add(x.b); if (x.b === id) s.add(x.a); });
    hijosDe(id).forEach(h => { const o = h.padre === id ? h.madre : h.padre; if (o) s.add(o); });
    return [...s].map(x => personas[x]).filter(Boolean);
  }

  /* Antepasados directos: generación y posición (0 es la línea del padre, de izquierda a derecha). */
  const directos = {};
  (function sube(id, gen, pos) {
    const p = personas[id];
    if (!p) return;
    if (!directos[id]) directos[id] = { gen, pos };
    sube(p.padre, gen + 1, pos * 2);
    sube(p.madre, gen + 1, pos * 2 + 1);
  })(yo.id, 0, 0);

  const ramaDePosicion = (gen, pos) => gen === 0 ? "yo" : gen === 1 ? (pos ? "r3" : "r1") : "r" + (1 + (pos >> (gen - 2)));
  /* Todas las ramas que pasan por alguien, para resaltar el camino hasta mí. */
  const ramasDePosicion = (gen, pos) => gen === 0 ? ["r1", "r2", "r3", "r4"] : gen === 1 ? (pos ? ["r3", "r4"] : ["r1", "r2"]) : [ramaDePosicion(gen, pos)];

  const memoRama = {};
  function ramaDe(id) {
    if (id in memoRama) return memoRama[id];
    memoRama[id] = "";
    const p = personas[id];
    if (!p) return "";
    let r = "";
    if (directos[id]) r = ramaDePosicion(directos[id].gen, directos[id].pos);
    else {
      const h = hermanosDe(id).find(x => directos[x.id]);
      if (p.cercaDe) r = ramaDe(p.cercaDe);
      else if (h) r = ramaDe(h.id);
      else r = (p.padre && ramaDe(p.padre)) || (p.madre && ramaDe(p.madre)) || "";
      if (r === "yo") r = "yo";
    }
    return (memoRama[id] = r);
  }
  const ABUELOS = [[0, "r1"], [1, "r2"], [2, "r3"], [3, "r4"]].map(([pos, rama]) => {
    const pa = personas[pos < 2 ? yo.padre : yo.madre];
    const ab = pa && personas[pos % 2 ? pa.madre : pa.padre];
    return { rama, persona: ab || null, apellido: ab && ab.apellido1 ? ab.apellido1 : (pa ? (pos % 2 ? pa.apellido2 : pa.apellido1) : "") };
  });

  /* ---------- parentesco conmigo ---------- */
  const subidas = id => {
    const m = {};
    (function s(x, n) { const p = personas[x]; if (!p || (x in m && m[x] <= n)) return; m[x] = n; s(p.padre, n + 1); s(p.madre, n + 1); const g = grupoDe(p); if (g) m["~" + g] = n + 1; })(id, 0);
    return m;
  };
  const misSubidas = subidas(yo.id);
  function vinculo(id) {
    let mejor = null;
    const s = subidas(id);
    for (const x in s) if (x in misSubidas) {
      const v = { u: misSubidas[x], v: s[x], por: x };
      if (!mejor || v.u + v.v < mejor.u + mejor.v) mejor = v;
    }
    return mejor;
  }
  const NOMBRES_GEN = ["", "Padres", "Abuelos", "Bisabuelos", "Tatarabuelos", "Trastatarabuelos"];
  const NUMEROS = ["", "", "", "", "", "", "Seis", "Siete", "Ocho", "Nueve", "Diez", "Once", "Doce", "Trece", "Catorce", "Quince"];
  const nombreGeneracion = g => NOMBRES_GEN[g] || `${NUMEROS[g] || g} generaciones atrás`;
  /* Un parentesco que llega a través de otro solo probable también es solo posible. */
  const dudoso = id => { const p = personas[id]; return !!p && !directos[id] && (!!(p.parentesco && ["probable", "sin"].includes(p.parentesco.estado)) || dudoso(p.padre) || dudoso(p.madre)); };
  function parentesco(id) {
    if (personas[id].relacion) return personas[id].relacion;
    const t = parentescoSeguro(id);
    return dudoso(id) ? "Posible " + t.charAt(0).toLowerCase() + t.slice(1) : t;
  }
  function parentescoSeguro(id) {
    const p = personas[id], f = p.sexo === "m", o = f ? "a" : "o";
    const k = vinculo(id);
    if (k) {
      const { u, v, por } = k, h = por[0] === "~" && directos[por.slice(1)];
      const d = h ? { gen: h.gen + 1, pos: h.pos * 2 } : directos[por];
      const lado = u && d && d.gen ? (d.pos >> (d.gen - 1) ? "madre" : "padre") : "";
      const parte = lado ? ` por parte de ${lado}` : "";
      if (!u && !v) return "Yo";
      if (!u) return v === 1 ? (f ? "Hija" : "Hijo") : v === 2 ? "Niet" + o : "Descendiente";
      if (!v) {
        if (u === 1) return f ? "Madre" : "Padre";
        if (u === 2) return `Abuel${o} ${lado === "padre" ? "patern" : "matern"}${o}`;
        if (u < 6) return `${["Bisabuel", "Tatarabuel", "Trastatarabuel"][u - 3]}${o}${parte}`;
        return `Antepasad${o} de hace ${NUMEROS[u] ? NUMEROS[u].toLowerCase() : u} generaciones${parte}`;
      }
      if (u === 1) return v === 1 ? "Herman" + o : v === 2 ? "Sobrin" + o : "Pariente";
      if (u === 2 && v === 1) return `Tí${o}${parte}`;
      if (u === 2 && v === 2) return `Prim${o}${parte}`;
      if (u === 2 && v === 3) return `${f ? "Hija" : "Hijo"} de un${personas[p.padre] && vinculo(p.padre) ? " primo" : "a prima"}${parte}`;
      if (u === 3 && v === 1) return `${f ? "Hermana" : "Hermano"} de ${directosHermano(id)}`;
      if (u === 3 && v === 2) return `Prim${o} de mi ${lado}`;
      if (v === 1) return `${f ? "Hermana" : "Hermano"} de ${directosHermano(id)}`;
      return `Pariente${parte}`;
    }
    const c = parejasDe(id).find(x => vinculo(x.id));
    if (c) {
      const casados = parejaEntre(id, c.id);
      const que = casados && casados.tipo === "pareja" ? "Pareja" : f ? "Mujer" : "Marido";
      if (/ de (mi|un antepasado)/.test(parentescoSeguro(c.id))) { const s = parentesco(c.id); return `${que} de ${completo(c)}, ${s.charAt(0).toLowerCase() + s.slice(1)}`; }
      const suyo = parentesco(c.id).replace(/ por parte de (padre|madre)$/, "");
      return `${que} de mi ${suyo.charAt(0).toLowerCase() + suyo.slice(1)} ${c.nombre}`;
    }
    return "Pariente";
  }
  function directosHermano(id) {
    const h = hermanosDe(id).find(x => directos[x.id]);
    if (!h) return "un antepasado";
    const t = parentesco(h.id).replace(/ por parte de (padre|madre)$/, "");
    return `mi ${t.charAt(0).toLowerCase() + t.slice(1)} ${h.nombre}`;
  }

  /* ---------- nombres pulsables y nombres que se pueden tapar ---------- */
  const nombre = (id, texto) => {
    const p = personas[id];
    return `<span class="nom${vive(p) ? " vivo" : ""}">${e(texto || completo(p))}</span>`;
  };
  const boton = (id, texto, clase) => `<button type="button" class="${clase || "persona"}" data-persona="${e(id)}">${nombre(id, texto)}</button>`;
  const punto = rama => `<span class="punto ${rama || "sin-rama"}" aria-hidden="true"></span>`;

  /* Busca nombres de personas vivas en cualquier texto suelto. Los de fallecidos se respetan. */
  const formas = [];
  lista.forEach(p => {
    const v = vive(p), ap = apellidos(p);
    const f = new Set([ap && `${p.nombre} ${ap}`, p.apellido1 && `${p.nombre} ${p.apellido1}`, p.conocidoComo, v && p.nombre]);
    f.forEach(t => { if (t) formas.push({ t, v }); });
  });
  formas.sort((a, b) => b.t.length - a.t.length);
  const buscaNombres = new RegExp(`(?<![\\p{L}])(${formas.map(f => f.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "gu");
  const tapa = t => {
    let r = "", i = 0;
    String(t).replace(buscaNombres, (m, _g, pos) => {
      const f = formas.find(x => x.t === m);
      r += e(t.slice(i, pos)) + (f && f.v ? `<span class="nom vivo">${e(m)}</span>` : e(m));
      i = pos + m.length;
      return m;
    });
    return r + e(String(t).slice(i));
  };
  /* Texto de los datos: [[clave|nombre]] se convierte en un nombre pulsable; ==texto== en amarillo. */
  function rico(t) {
    return String(t || "").split(/(\[\[[^\]]+\]\])/).map(x => {
      const m = x.match(/^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]$/);
      if (m) return personas[m[1]] ? boton(m[1], m[2]) : e(m[2] || m[1]);
      return tapa(x).replace(/\n/g, "<br>");
    }).join("").replace(/==(.+?)==/g, "<mark>$1</mark>");
  }
  const fuente = k => FUENTES[k] || k || "";
  const ESTADOS = { documento: "Confirmado por documento", familia: "Confirmado por la familia", probable: "Probable", sin: "Sin confirmar" };

  /* ---------- momentos con año, para el recorrido y el resumen ---------- */
  const momentos = [];
  lista.forEach(p => {
    if (anio(p.nacimiento)) momentos.push({ tipo: "nacimiento", anio: anio(p.nacimiento), aprox: p.nacimiento.aprox, lugar: p.nacimiento.lugar, personas: [p.id], rama: ramaDe(p.id) });
    if (anio(p.muerte)) momentos.push({ tipo: "muerte", anio: anio(p.muerte), aprox: p.muerte.aprox, lugar: p.muerte.lugar || p.muerte.entierro, entierro: !p.muerte.lugar && !!p.muerte.entierro, personas: [p.id], rama: ramaDe(p.id) });
  });
  PAREJAS.forEach(x => { if (anio(x)) momentos.push({ tipo: "boda", anio: anio(x), aprox: x.aprox, lugar: x.lugar, personas: [x.a, x.b], rama: ramaDe(x.a) || ramaDe(x.b) }); });
  momentos.sort((a, b) => a.anio - b.anio);

  return { personas, lista, lugares, yo, e, sinTildes, apellidos, completo, iniciales, anio, fechaTexto, vive, anios, hijosDe, hermanosDe, parejasDe, parejaEntre,
    directos, ramaDe, ramaDePosicion, ramasDePosicion, ABUELOS, nombreGeneracion, parentesco, dudoso, nombre, boton, punto, tapa, rico, fuente, ESTADOS, momentos };
})();
