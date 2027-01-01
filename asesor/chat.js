/* La conversación en pantalla. El razonamiento está en cerebro.js; aquí solo se dibuja y se mantiene al día la ficha. */
(function () {
  'use strict';
  const V = window.Asesor, hilo = document.getElementById('chat-hilo'), chips = document.getElementById('chat-chips'), caja = document.getElementById('chat-caja'), campo = document.getElementById('chat-texto');
  const ficha = document.getElementById('ficha'), resultado = document.getElementById('ficha-resultado');
  if (!V || !hilo) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let estado = V.nuevo(), ocupado = false;

  const crear = (tag, clase, texto) => { const x = document.createElement(tag); if (clase) x.className = clase; if (texto != null) x.textContent = texto; return x; };
  const lista = (tag, xs) => { const l = crear(tag); xs.forEach(x => l.append(crear('li', '', x))); return l; };
  const puntitos = b => { const d = crear('div', 'puntitos'); d.setAttribute('aria-hidden', 'true'); for (let i = 0; i < b.total; i++) { const p = crear('i', i < b.si ? 'si' : i < b.si + b.mas ? 'mas' : ''); p.style.setProperty('--n', i); d.append(p); } return d; };
  const enTexto = bs => bs.map(b => b.t === 'cuentas' ? b.x.map(f => `${f[0]}: ${f[1]}`).join('\n') : b.t === 'ul' ? b.x.map(x => `- ${x}`).join('\n') : b.t === 'ol' ? b.x.map((x, i) => `${i + 1}. ${x}`).join('\n') : typeof b.x === 'string' ? b.x : '').filter(Boolean).join('\n\n');

  const DIBUJA = {
    p: b => crear('p', '', b.x),
    h: b => crear('h3', '', b.x),
    ul: b => lista('ul', b.x),
    ol: b => lista('ol', b.x),
    caso: b => crear('p', 'caso', b.x),
    fuente: b => { const p = crear('p', 'fuente', b.x.length > 1 ? 'Fuentes: ' : 'Fuente: '); b.x.forEach(([t, u], i) => { if (i) p.append(' y '); const a = crear('a', '', t); a.href = encodeURI(decodeURI(u)); a.target = '_blank'; a.rel = 'noopener'; p.append(a); }); p.append('.'); return p; },
    ir: b => { const p = crear('p'), a = crear('a', '', b.x); a.href = b.u; if (b.u[0] !== '#') { a.target = '_blank'; a.rel = 'noopener'; } p.append(a); return p; },
    cuentas: b => { const d = crear('dl', 'cuentas'); b.x.forEach(([n, v, c]) => { const f = crear('div', c || ''); f.append(crear('dt', '', n), crear('dd', '', v)); d.append(f); }); return d; },
    puntos: b => { const d = crear('div'); d.append(puntitos(b), leyenda(b)); return d; },
    palancas: b => { const d = crear('div', b.x.some(x => x[3]) ? 'palancas palancas--una' : 'palancas'), max = Math.max(...b.x.map(x => x[1]), 1); b.x.forEach(([n, v, t, si]) => { const f = crear('div', si ? 'si' : ''), s = crear('span'), i = crear('i'); i.style.width = Math.max(1, v / max * 62) + '%'; s.append(i, crear('b', '', t)); f.append(crear('span', '', n), s); d.append(f); }); return d; },
    copiar: b => { const x = crear('button', 'accion', b.x); x.type = 'button'; x.addEventListener('click', async () => { try { await navigator.clipboard.writeText(enTexto(b.de)); x.textContent = 'Copiado'; } catch (e) { x.textContent = 'No fue posible copiar'; } setTimeout(() => { x.textContent = b.x; }, 2200); }); return x; }
  };
  function leyenda(b) {
    const cada = b.por > 1 ? `Cada punto representa ${b.por} ventas. ` : 'Cada punto representa una venta. ';
    return crear('p', 'pie-grafico', cada + (b.mas ? 'Los puntos naranja superan el equilibrio y generan ganancia.' : b.si < b.total ? 'Los puntos claros son las ventas que faltan para alcanzar el equilibrio.' : ''));
  }

  function agregar(nodo) { hilo.append(nodo); return nodo; }
  function mostrar(r, ancla) {
    const m = crear('div', 'msj');
    if (r.area && !String(r.bloques[0]?.x).startsWith(r.area)) m.append(crear('p', 'area', r.area));
    r.bloques.forEach(b => m.append(DIBUJA[b.t](b)));
    const opciones = r.chips.map(c => { const b = crear('button', '', c); b.type = 'button'; b.addEventListener('click', () => enviar(c)); return b; });
    /* El saludo presenta las seis áreas; lo demás queda como sugerencia */
    const areas = new Map(r.inicio ? V.areas : []), otras = opciones.filter(b => !areas.has(b.textContent));
    if (r.inicio) { const l = crear('div', 'inicio'); opciones.filter(b => areas.has(b.textContent)).forEach(b => { const t = b.textContent; b.replaceChildren(crear('b', '', t), crear('span', '', areas.get(t))); l.append(b); }); m.append(l); }
    agregar(m);
    chips.replaceChildren(...otras);
    chips.hidden = !chips.children.length; chips.scrollLeft = 0;
    /* La pregunta de la persona queda arriba y la respuesta debajo, para leer desde el comienzo */
    const alto = hilo.scrollHeight - hilo.clientHeight;
    if (ancla) hilo.scrollTop = Math.min(alto, ancla.offsetTop - hilo.offsetTop - 14);
    pintarFicha();
  }
  function enviar(texto) {
    texto = texto.trim(); if (!texto || ocupado) return;
    ocupado = true; chips.replaceChildren();
    const mio = agregar(crear('div', 'msj msj--yo', texto));
    const espera = agregar(crear('div', 'escribe')); espera.setAttribute('aria-label', 'Juan está escribiendo'); espera.append(crear('i'), crear('i'), crear('i'));
    hilo.scrollTop = hilo.scrollHeight;
    let r;
    try { const s = V.responder(estado, texto); estado = s.estado; r = s.respuesta; }
    catch (e) { console.error(e); r = {area: '', bloques: [{t: 'p', x: 'No fue posible procesar ese mensaje. ¿Podría escribirlo de otra forma?'}], chips: ['Evaluar mi idea', 'Calcular mi rentabilidad']}; }
    setTimeout(() => { espera.remove(); mostrar(r, mio); ocupado = false; }, quieto ? 0 : 420);
  }

  /* ---------- Ficha ---------- */
  const campos = [...ficha.querySelectorAll('input')];
  const enFicha = (c, v) => v == null ? '' : c === 'idea' ? v : c === 'ventas' ? V.num(v) : V.pesos(v);
  function pintarFicha() {
    campos.forEach(i => { if (i !== document.activeElement) i.value = enFicha(i.dataset.c, estado.ficha[i.dataset.c]); });
    const f = estado.ficha, c = V.cuentas(f), n = [];
    if (c.margen == null) n.push(crear('p', '', 'Con el precio y el costo podrá ver aquí su margen. Con los gastos fijos, las ventas que necesita.'));
    else {
      const p = crear('p'); 
      if (c.equilibrio != null) { p.append(crear('b', '', `${V.num(c.equilibrio)} ventas`), 'al mes para alcanzar el equilibrio'); } else p.append(crear('b', '', V.pesos(c.margen)), 'de margen por venta');
      n.push(p);
      const g = V.graficoDe(f, c); if (g) n.push(puntitos(g));
      n.push(crear('p', '', V.lecturaDe(f, c)));
    }
    resultado.replaceChildren(...n);
  }
  campos.forEach(i => {
    i.addEventListener('input', () => {
      const c = i.dataset.c, t = i.value.trim(), v = !t ? null : c === 'idea' ? t : c === 'ventas' ? V.leerVentas(t) : V.leerMonto(t);
      if (v == null) delete estado.ficha[c]; else estado.ficha[c] = v;
      if (c === 'idea' && v) estado.ficha.tipo = (V.tipoEn(v) || {}).id || null;
      pintarFicha();
    });
    i.addEventListener('blur', () => { i.value = enFicha(i.dataset.c, estado.ficha[i.dataset.c]); });
  });
  ficha.addEventListener('submit', e => e.preventDefault());

  /* ---------- Caja de texto ---------- */
  const ajustar = () => { campo.style.height = 'auto'; campo.style.height = Math.min(132, campo.scrollHeight + 3) + 'px'; };
  campo.addEventListener('input', ajustar);
  campo.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); caja.requestSubmit(); } });
  caja.addEventListener('submit', e => { e.preventDefault(); if (ocupado) return; const t = campo.value; campo.value = ''; ajustar(); enviar(t); });
  document.getElementById('chat-nuevo').addEventListener('click', () => { estado = V.nuevo(); hilo.replaceChildren(); campos.forEach(i => { i.value = ''; }); mostrar(V.saludo()); });

  /* Las preguntas que están en otras partes de la página (data-pregunta) llegan al chat ya formuladas */
  document.addEventListener('click', e => { const a = e.target.closest('[data-pregunta]'); if (a) enviar(a.dataset.pregunta); });

  mostrar(V.saludo());
})();
