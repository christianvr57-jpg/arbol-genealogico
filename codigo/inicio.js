/* Portada, mandos, buscador, botón del ojo y parientes. */
(function () {
  const { personas, yo, e } = F, $ = id => document.getElementById(id), raiz = document.documentElement;
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (x) { /* sin memoria no pasa nada */ } };
  const lee = k => { try { return localStorage.getItem(k); } catch (x) { return null; } };

  /* ---------- portada ---------- */
  document.title = "Familia " + FAMILIA.titulo;
  $("titulo").textContent = FAMILIA.titulo;
  const n = F.lista.length, pb = F.pueblos.map(l => l.nombre), m0 = F.momentos[0];
  const y = l => (l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0]);
  $("resumen").textContent = `Somos ${n} personas y ${pb.length === 1 ? "un pueblo" : pb.length + " pueblos"}${pb.length && pb.length < 4 ? `: ${y(pb)}` : ""}. ` + (m0 ? `Lo más antiguo que hemos podido fechar es de ${m0.aprox ? "hacia " : ""}${m0.anio}.` : "Todavía no hay ninguna fecha.");

  /* ---------- resaltar una rama ---------- */
  let activa = "", vista = "clasico";
  $("ramas").innerHTML = F.ABUELOS.map(a => `<button type="button" class="rama" data-rama="${a.rama}" aria-pressed="false">${F.punto(a.rama)}${e(a.apellido || "Sin saber")}</button>`).join("");
  function resalta() {
    document.querySelectorAll("#ramas [data-rama]").forEach(b => b.setAttribute("aria-pressed", b.dataset.rama === activa));
    document.querySelectorAll("#arbol [data-ramas]").forEach(g => {
      const suya = !activa || g.dataset.ramas.split(" ").includes(activa);
      g.classList.toggle("apagado", !suya);
      if (g.classList.contains("linea")) g.style.stroke = activa && suya ? `var(--${activa})` : "";
    });
  }
  $("ramas").addEventListener("click", ev => { const b = ev.target.closest("[data-rama]"); if (b) { activa = activa === b.dataset.rama ? "" : b.dataset.rama; resalta(); } });

  /* ---------- botón del ojo ---------- */
  let tapado = lee("arbol-tapado") === "si";
  function ojo() {
    raiz.classList.toggle("tapado", tapado);
    $("ojo").setAttribute("aria-pressed", tapado);
    const t = tapado ? "Enseñar los nombres de las personas vivas" : "Tapar los nombres de las personas vivas";
    $("ojo").title = t; $("ojo").setAttribute("aria-label", t);
    // En el dibujo se usa un filtro propio porque algunos navegadores no difuminan letras de SVG de otra forma.
    document.querySelectorAll("svg .vivo").forEach(g => tapado ? g.setAttribute("filter", "url(#difuminar)") : g.removeAttribute("filter"));
  }
  $("ojo").addEventListener("click", () => { tapado = !tapado; guarda("arbol-tapado", tapado ? "si" : "no"); ojo(); });

  /* ---------- árbol y abanico ---------- */
  F.trasPintar = () => { ojo(); resalta(); sobra(); };
  const caja = $("desliza");
  function sobra() {
    const s = caja.scrollWidth > caja.clientWidth + 4;
    $("aviso").hidden = !s; $("ir-a-mi").hidden = !(s && window.innerWidth < 760);
  }
  const pinta = animar => (vista === "clasico" ? F.pintaArbol(animar) : F.pintaAbanico(animar));
  document.querySelector(".vista").addEventListener("click", ev => {
    const b = ev.target.closest("[data-vista]");
    if (!b || b.dataset.vista === vista) return;
    vista = b.dataset.vista;
    document.querySelectorAll("[data-vista]").forEach(x => x.setAttribute("aria-pressed", x === b));
    F.cierra(false); pinta(true);
  });
  $("ir-a-mi").addEventListener("click", () => { caja.querySelector(`[data-persona="${yo.id}"]`).scrollIntoView({ block: "center", inline: "center", behavior: "smooth" }); });
  let espera = 0;
  window.addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(() => { if (F.anchoCambiado()) { F.cierra(false); pinta(false); } }, 150); });

  /* ---------- tíos, primos y otros parientes ---------- */
  function ramaLista(p) {
    const pers = id => F.boton(id, "", `persona ${F.ramaDe(id)}`);
    return `<li data-ramas="${F.ramaDe(p.id)}">${F.punto(F.ramaDe(p.id))}<div>${pers(p.id)}${F.parejasDe(p.id).map(q => ` con ${pers(q.id)}`).join("")}${F.hijosDe(p.id).length ? `<ul>${F.hijosDe(p.id).map(ramaLista).join("")}</ul>` : ""}</div></li>`;
  }
  const grupo = (padre, madre) => F.hijosDe((padre || madre).id).filter(p => !F.directos[p.id]).map(ramaLista).join("");
  const vistos = new Set(), familias = [];
  Object.keys(F.directos).forEach(id => {
    const p = personas[id], pa = personas[p.padre], ma = personas[p.madre], k = `${p.padre}+${p.madre}`;
    if (id !== yo.id && !pa && !ma) { // hermanos de un antepasado cuyos padres aún no se conocen
      const h = F.hermanosDe(id).map(q => q.id);
      if (h.length) familias.push(`<div class="familia"><h3>Hermanos de ${F.nombre(id, p.nombre)}</h3><ul>${h.map(x => F.personas[x]).map(ramaLista).join("")}</ul></div>`);
      return;
    }
    if (id === yo.id || vistos.has(k)) return;
    vistos.add(k);
    const l = grupo(pa, ma);
    if (l) familias.push(`<div class="familia"><h3>Familia ${e([pa && pa.apellido1, ma && ma.apellido1].filter(Boolean).join(" ")) || "sin apellidos"}</h3><ul>${l}</ul></div>`);
  });
  const sueltos = F.lista.filter(p => p.relacion);
  $("sin-sitio").hidden = !sueltos.length;
  $("sin-sitio").innerHTML = `<h2>Falta saber su sitio exacto</h2><p>Salen en las esquelas, pero no dicen de quién son hijos o pareja.</p><ul>${sueltos.map(p => `<li data-ramas="${F.ramaDe(p.id)}">${F.punto(F.ramaDe(p.id))}<div>${F.boton(p.id, "", `persona ${F.ramaDe(p.id)}`)}<small>${F.tapa(p.relacion)}</small></div></li>`).join("")}</ul>`;
  if (!familias.length) $("abre-parientes").hidden = true;
  $("lista-parientes").innerHTML = familias.join("");
  F.muestraParientes = si => { $("lista-parientes").hidden = !si; $("abre-parientes").setAttribute("aria-expanded", si); };
  $("abre-parientes").addEventListener("click", () => F.muestraParientes($("lista-parientes").hidden));

  $("leyenda").innerHTML = F.ABUELOS.map((a, i) => `<span>${F.punto(a.rama)}Rama ${["del abuelo paterno", "de la abuela paterna", "del abuelo materno", "de la abuela materna"][i]}</span>`).join("") +
    `<span>${F.punto("yo")}Yo</span><span><svg width="34" height="16" aria-hidden="true"><rect class="l-prob" x="1.5" y="1.5" width="31" height="13" rx="6"/></svg>Parentesco probable</span><span><svg width="22" height="22" aria-hidden="true"><circle class="l-falta" cx="11" cy="11" r="9"/><text x="11" y="15.5" font-size="13" font-weight="700" text-anchor="middle">?</text></svg>Aún no se sabe</span><span><svg width="34" height="16" aria-hidden="true"><rect x="1.5" y="1.5" width="31" height="13" rx="6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Pareja de un pariente</span><span><svg width="26" height="16" aria-hidden="true"><circle class="anillo" cx="9" cy="8" r="6"/><circle class="anillo" cx="17" cy="8" r="6"/></svg>Pareja</span>`;

  /* ---------- buscador ---------- */
  const campo = $("buscar"), sug = $("sugerencias");
  let elegido = -1;
  const cierraSug = () => { sug.hidden = true; campo.setAttribute("aria-expanded", "false"); campo.removeAttribute("aria-activedescendant"); elegido = -1; };
  function sugiere() {
    const q = F.sinTildes(campo.value.trim()).split(/\s+/).filter(Boolean);
    if (!q.length) return cierraSug();
    const l = F.lista.filter(p => { const t = F.sinTildes(`${F.completo(p)} ${p.conocidoComo || ""}`).split(" "); return q.every(x => t.some(w => w.startsWith(x))); }).slice(0, 8);
    sug.innerHTML = l.length ? l.map((p, i) => `<li role="option" id="sug-${i}" data-ir="${e(p.id)}" aria-selected="false">${F.punto(F.ramaDe(p.id))}<span>${F.nombre(p.id)}<small>${F.tapa(F.parentesco(p.id))}</small></span></li>`).join("") : `<li class="nadie">Nadie se llama así</li>`;
    sug.hidden = false; campo.setAttribute("aria-expanded", "true"); elegido = -1;
  }
  const marca = i => { const o = [...sug.querySelectorAll("[data-ir]")]; if (!o.length) return; elegido = (i + o.length) % o.length; o.forEach((x, j) => x.setAttribute("aria-selected", j === elegido)); campo.setAttribute("aria-activedescendant", "sug-" + elegido); };
  const ve = id => { campo.value = ""; cierraSug(); campo.blur(); F.irA(id); };
  campo.addEventListener("input", sugiere);
  campo.addEventListener("focus", sugiere);
  campo.addEventListener("keydown", ev => {
    if (ev.key === "ArrowDown") { ev.preventDefault(); marca(elegido + 1); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); marca(elegido - 1); }
    else if (ev.key === "Enter") { const o = sug.querySelectorAll("[data-ir]")[Math.max(0, elegido)]; if (o) ve(o.dataset.ir); }
    else if (ev.key === "Escape") { ev.stopPropagation(); campo.value = ""; cierraSug(); }
  });

  /* ---------- pulsar en cualquier sitio ---------- */
  const alPlan = id => { F.cierra(false); const a = $("plan-" + id) || $("plan"); a.scrollIntoView({ block: "center", behavior: "smooth" }); a.classList.remove("destello"); void a.offsetWidth; a.classList.add("destello"); };
  document.addEventListener("click", ev => {
    const t = ev.target, dentro = t.closest("#ficha");
    if (t.closest("#visor")) return;
    if (!t.closest(".buscador")) cierraSug();
    const s = t.closest("[data-ir]"), p = t.closest("[data-persona]"), d = t.closest("[data-documento]"), f = t.closest("[data-falta]");
    if (s) return ve(s.dataset.ir);
    if (p) return dentro ? F.salta(p.dataset.persona) : F.abre(p.dataset.persona, p);
    if (d) return F.abreDocumento(d.dataset.documento, d.closest("#documentos") ? F.docsVisibles : undefined);
    if (f) return alPlan(f.dataset.falta);
    if (t.closest("[data-cerrar]") || !dentro) F.cierra(!!dentro);
  });
  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape") F.cierra(true);
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches && ev.target.matches("g[role=button]")) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });

  /* ---------- sección actual en la barra ---------- */
  const enlaces = [...document.querySelectorAll(".secciones a")];
  const mira = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) enlaces.forEach(a => { const s = a.hash === "#" + x.target.id; if (s) { a.setAttribute("aria-current", "true"); a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 60; } else a.removeAttribute("aria-current"); }); }), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main > section").forEach(s => mira.observe(s));

  /* Se espera a las tipografías para medir bien los nombres y que ninguno se corte. */
  const listas = document.fonts ? Promise.all(["700 20px Figtree", "500 16px Figtree", "400 14px Figtree", "700 40px 'Familjen Grotesk'"].map(f => document.fonts.load(f, "añ"))) : Promise.resolve();
  listas.catch(() => {}).then(() => pinta(true));
})();
