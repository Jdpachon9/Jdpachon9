/* Las escenas de cada sección: la misma idea de la portada, con los datos de cada proyecto. El motor está en motor.js. */
(function () {
  'use strict';
  const {$, $$, quieto, enReposo, miles, decimal, mezcla, suave, tramo, azar, bloque, COLOR, rgb, entre, Puntos, Escena, rejilla, alCambiarAncho, elegir, alVer, contar} = window.Motor;
  const D = window.PROYECTOS;
  const LETRA = '"Source Sans 3", "Helvetica Neue", Arial, sans-serif', TITULO = '"STIX Two Text", Georgia, serif';
  const punto = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
  const linea = (g, x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const texto = (g, t, x, y, {tam = 15, peso = 400, color = COLOR.gris, a = 1, en = 'left', letra = LETRA} = {}) => { g.font = `${peso} ${tam}px ${letra}`; g.textAlign = en; g.fillStyle = rgb(color, a); g.fillText(t, x, y); };
  /* Los símbolos de la página: círculo para la IA, cuadrado para la regla y triángulo para la persona */
  function simbolo(g, tipo, x, y, s) {
    g.beginPath();
    if (tipo === 'ia') g.arc(x, y, s, 0, 6.2832); else if (tipo === 'regla') g.rect(x - s * .88, y - s * .88, s * 1.76, s * 1.76);
    else { g.moveTo(x, y - s); g.lineTo(x + s * 1.1, y + s * .88); g.lineTo(x - s * 1.1, y + s * .88); g.closePath(); }
    g.fill();
  }
  const curva = (a, b, u) => { const v = 1 - u, mx = (a.x + b.x) / 2; return {x: v * v * v * a.x + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * b.x, y: v * v * v * a.y + 3 * v * v * u * a.y + 3 * v * u * u * b.y + u * u * u * b.y}; };
  const lugar = (el, base) => { const a = el.getBoundingClientRect(), b = base.getBoundingClientRect(); return {x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height}; };

  /* ---------- Cifras de la portada ---------- */
  bloque('cifras', () => $$('[data-hasta]').forEach((el, i) => {
    const {hasta, antes = '', despues = '', forma} = el.dataset;
    alVer(el, () => contar(el, +hasta, v => antes + (forma === 'decimal' ? decimal(v) : miles(v)) + despues, 1500 + i * 220), '0px');
  }));

  /* ---------- Analizo: del desorden al hallazgo ---------- */
  bloque('analizo', () => {
    const COLUMNAS = [4, 6, 9, 12, 23, 13, 10, 8, 6, 5], ALTA = 4, al = azar(77);
    const S = COLUMNAS.flatMap((n, c) => Array.from({length: n}, (_, j) => ({c, j, a: al(), b: al(), d: al() * .7, f: al() * 6})));
    new Escena($('#m-analizo'), {
      alto: 190, reposo: 5.5, hasta: 6,
      preparar(w, h) {
        const paso = Math.min(w / 28.4, (h - 26) / 12), x0 = (w - paso * 28.1) / 2;
        return {paso, tope: h - 4 - 12 * paso, x: x0 + ALTA * paso * 2.9, p: S.map(s => ({x: x0 + s.c * paso * 2.9 + (s.j % 2 + .5) * paso, y: h - 4 - (Math.floor(s.j / 2) + .5) * paso, nx: 6 + s.a * (w - 12), ny: 8 + s.b * (h - 16)}))};
      },
      pintar(g, t, w, h, m) {
        const s = t % 10, luz = tramo(s, 3.7, 4.3) - tramo(s, 8.1, 8.6);
        S.forEach((q, i) => {
          const p = m.p[i], e = suave(tramo(s, .9 + q.d, 2.5 + q.d)) - suave(tramo(s, 8.3 + q.d * .5, 9.7 + q.d * .5)), v = 1 - e;
          g.fillStyle = rgb(q.c === ALTA ? entre(COLOR.tenue, COLOR.laca, luz) : entre(COLOR.tenue, COLOR.dato, e));
          punto(g, mezcla(p.nx, p.x, e) + Math.sin(t * .8 + q.f) * 4 * v, mezcla(p.ny, p.y, e) + Math.cos(t * .7 + q.f) * 4 * v, m.paso * .37);
        });
        if (luz > 0) texto(g, 'El hallazgo', m.x + m.paso * 2.6, m.tope + 13, {peso: 600, color: COLOR.lacaTexto, a: luz});
      }
    });
  });

  /* ---------- Automatizo: la IA propone, la regla verifica y la persona aprueba lo que se sale de lo común ---------- */
  bloque('automatizo', () => {
    const N = 36, CADA = .2, FIN = N * CADA + 3.9, T = FIN + 2.2, al = azar(41), R = Array.from({length: N}, () => al() - .5);
    new Escena($('#m-automatizo'), {
      alto: 190, reposo: 5.6, hasta: FIN,
      preparar(w, h) { const paso = Math.min((w * .25 - 4) / 6, 14); return {paso, y: 76, ia: w * .24, regla: w * .5, persona: h - 26, x0: w - paso * 6}; },
      pintar(g, t, w, h, m) {
        const s0 = t % T, a = 1 - tramo(s0, T - .7, T), y = m.y;
        g.lineWidth = 1.2; g.strokeStyle = rgb(COLOR.falsa); linea(g, 0, y, m.x0 - 14, y); linea(g, m.regla, y, m.regla, m.persona);
        g.beginPath(); g.moveTo(m.regla, m.persona); g.bezierCurveTo(m.x0 - 30, m.persona, m.regla + 30, y, m.x0 - 14, y); g.stroke();
        for (let k = 0; k < N; k++) {
          const s = s0 - k * CADA; if (s <= 0) continue;
          const f = {x: m.x0 + (k % 6 + .5) * m.paso, y: y + (Math.floor(k / 6) - 2.5) * m.paso}, revisa = k % 7 === 3;
          let p, c = COLOR.dato, r = 4;
          if (s < .8) { const u = s / .8; p = {x: m.ia * u, y: y + R[k] * 34 * (1 - u)}; c = COLOR.tenue; }
          else if (s < 1.6) p = {x: mezcla(m.ia, m.regla, (s - .8) / .8), y: y + R[k] * 14 * Math.sin((s - .8) / .8 * Math.PI)};
          else if (!revisa) { const u = Math.min(1, (s - 1.6) / .9); p = curva({x: m.regla, y}, f, u); r = mezcla(4, m.paso * .37, u); }
          else if (s < 2.2) { p = {x: m.regla, y: mezcla(y, m.persona, (s - 1.6) / .6)}; c = COLOR.laca; r = 4.6; }
          else if (s < 2.9) { p = {x: m.regla, y: m.persona}; c = COLOR.laca; r = 4.6; }
          else { const u = Math.min(1, (s - 2.9) / 1); p = curva({x: m.regla, y: m.persona}, f, suave(u)); c = entre(COLOR.laca, COLOR.dato, tramo(s, 2.9, 3.1)); r = mezcla(4.6, m.paso * .37, u); }
          g.fillStyle = rgb(c, a); punto(g, p.x, p.y, r);
        }
        g.fillStyle = rgb(COLOR.tinta); simbolo(g, 'ia', m.ia, y, 9); simbolo(g, 'regla', m.regla, y, 9); simbolo(g, 'persona', m.regla, m.persona, 10);
        texto(g, 'IA', m.ia, y - 20, {en: 'center'}); texto(g, 'Regla', m.regla, y - 20, {en: 'center'}); texto(g, 'Persona', m.regla - 18, m.persona + 5, {en: 'right'});
      }
    });
  });

  /* ---------- Evalúo: el punto en el que el negocio empieza a ganar ---------- */
  bloque('evalúo', () => {
    const N = 26, costo = u => .34 + .2 * u, ingreso = u => .98 * u, CRUCE = .34 / .78;
    new Escena($('#m-evaluo'), {
      alto: 190, reposo: 6, hasta: 6,
      preparar(w, h) { return {x: u => 5 + u * (w - 10), y: v => h - 26 - v * (h - 38)}; },
      pintar(g, t, w, h, m) {
        const s = t % 9.5, av = tramo(s, .3, 4.8), a = 1 - tramo(s, 8.8, 9.4);
        g.lineWidth = 1.2; g.strokeStyle = rgb(COLOR.falsa); linea(g, 0, h - 26, w, h - 26);
        g.lineWidth = 1.8; g.strokeStyle = rgb(COLOR.tinta, a); linea(g, m.x(0), m.y(costo(0)), m.x(av), m.y(costo(av)));
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1), sale = tramo(av, u, u + .035); if (!sale) continue;
          const gana = u > CRUCE, x = m.x(u), y = m.y(ingreso(u));
          if (gana) { g.lineWidth = 1.4; g.strokeStyle = rgb(COLOR.laca, .3 * sale * a); linea(g, x, m.y(costo(u)), x, y); }
          g.fillStyle = rgb(gana ? COLOR.laca : COLOR.tenue, a); punto(g, x, y, 4.2 * sale);
        }
        const ver = tramo(av, CRUCE, CRUCE + .06) * a;
        if (ver) {
          const x = m.x(CRUCE), y = m.y(costo(CRUCE)), late = 8 + 2 * Math.sin(t * 3.4) * (1 - tramo(s, 5, 6));
          g.lineWidth = 1.8; g.strokeStyle = rgb(COLOR.tinta, ver); g.beginPath(); g.arc(x, y, late, 0, 6.2832); g.stroke();
          texto(g, 'Punto de equilibrio', x + 6, y - 20, {peso: 600, color: COLOR.tinta, a: ver, en: 'right'});
        }
        texto(g, 'Costos', m.x(0), m.y(costo(0)) - 9); texto(g, 'Ventas', w - 4, h - 7, {en: 'right'});
      }
    });
  });

  /* ---------- La fila de Fraude, día a día ---------- */
  bloque('fila', () => {
    const cifras = t => [...t].map(Number), EN = cifras(D.fila.entran), SALEN = cifras(D.fila.salen), HABIL = cifras(D.fila.habiles), suma = x => x.reduce((a, b) => a + b, 0);
    const TOTAL = suma(EN), RITMO = suma(SALEN) / suma(HABIL), DIA = .115, FIN = EN.length * DIA + 1.6;
    const NOTA = {real: 'El área recibe 2,19 quejas por día hábil y responde 1,35; la diferencia se acumula.', mas: 'Simulación con los mismos casos: una respuesta más por día hábil habría dejado 2 en espera, no 44.'};
    /* Con una respuesta más por día hábil, en el mismo orden de llegada */
    function conMas() { let fila = 0, cupo = 0; return EN.map((n, d) => { fila += n; if (!HABIL[d]) return 0; cupo += RITMO + 1; const s = Math.min(Math.floor(cupo + 1e-9), fila); fila -= s; cupo -= s; if (!fila) cupo = Math.min(1, cupo); return s; }); }
    const al = azar(9), P = Array.from({length: TOTAL}, () => ({x: -20, y: 60 + al() * 90, c: COLOR.laca})), de = [...P.map(p => ({...p}))];
    let salen = SALEN, ultimo = -1, antes = 0, salta = quieto;
    const espera = $('#fila-espera'), listas = $('#fila-listas'), fecha = $('#fila-fecha');
    const escena = new Escena($('#fila-lienzo'), {
      alto: w => w < 560 ? 184 : 196, reposo: 99,
      preparar(w, h) { salta = true; const x = Math.round(w * .4); return {x, a: rejilla(46, x - 22, h - 34, 21), b: rejilla(TOTAL, w - x - 24, h - 34, 21)}; },
      pintar(g, t, w, h, m) {
        const d = Math.min(EN.length - 1, Math.floor((t - .3) / DIA)), llegan = d < 0 ? 0 : suma(EN.slice(0, d + 1)), van = d < 0 ? 0 : suma(salen.slice(0, d + 1));
        const k = salta ? 1 : 1 - Math.exp(-Math.min(.1, Math.max(0, t - antes)) * 10); antes = t; salta = quieto;
        g.lineWidth = 1.4; g.strokeStyle = rgb(COLOR.medio); linea(g, m.x, 34, m.x, h);
        P.forEach((p, i) => {
          let x = de[i].x, y = de[i].y, c = COLOR.laca, r = m.a.paso * .37;
          if (i < van) { x = m.x + 22 + (Math.floor(i / m.b.filas) + .5) * m.b.paso; y = 34 + (i % m.b.filas + .5) * m.b.paso; c = COLOR.dato; r = m.b.paso * .37; }
          else if (i < llegan) { const j = i - van; x = m.x - 20 - (Math.floor(j / m.a.filas) + .5) * m.a.paso; y = 34 + (j % m.a.filas + .5) * m.a.paso; }
          p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.c = entre(p.c, c, k); p.r = p.r == null ? r : p.r + (r - p.r) * k;
          if (p.x > -8) { g.fillStyle = rgb(p.c); punto(g, p.x, p.y, p.r); }
        });
        g.fillStyle = rgb(COLOR.tinta); simbolo(g, 'persona', m.x, 14, 9);
        texto(g, 'En espera', m.x - 20, 19, {en: 'right'}); texto(g, 'Respondidas', m.x + 22, 19);
        if (d !== ultimo) {
          ultimo = d; espera.textContent = llegan - van; listas.textContent = van;
          fecha.textContent = new Date(Date.UTC(2026, 8, 1 + Math.max(0, d))).toLocaleDateString('es-CO', {day: 'numeric', month: 'long', timeZone: 'UTC'});
        }
        return t < FIN;
      }
    });
    elegir($('#fila-ritmo'), v => {
      salen = v === 'mas' ? conMas() : SALEN; $('#fila-nota').textContent = NOTA[v];
      P.forEach((p, i) => Object.assign(p, de[i])); antes = 0; ultimo = -1; salta = quieto; escena.reiniciar();
    });
  });

  /* ---------- Lili: de 40 publicaciones a las 3 que cumplen ---------- */
  bloque('búsqueda', () => {
    const P = new Puntos($('#busca-lienzo')), pedido = $('#busca-pedido'), n = $('#busca-n'), TEXTO = pedido.textContent, N = 40, CUMPLEN = [7, 18, 31];
    let turno = 0, hecha = quieto;
    const puesto = (i, filtrado) => {
      const filas = P.w < 560 ? 2 : 1, cols = N / filas, paso = (P.w - 8) / cols, k = CUMPLEN.indexOf(i), y = f => 28 + f * 26;
      if (!filtrado) return {x: 4 + (i % cols + .5) * paso, y: y(Math.floor(i / cols)), r: Math.min(7, paso * .34), c: COLOR.tenue};
      if (k >= 0) return {x: 14 + k * 30, y: 28, r: 11, c: COLOR.laca};
      const j = i - CUMPLEN.filter(c => c < i).length, resto = Math.ceil(37 / filas), p2 = filas === 1 ? (P.w - 128) / resto : (P.w - 8) / resto;
      return filas === 1 ? {x: 122 + (j + .5) * p2, y: 28, r: Math.min(4.5, p2 * .3), c: COLOR.falsa} : {x: 4 + (j % resto + .5) * p2, y: 60 + Math.floor(j / resto) * 18, r: Math.min(4, p2 * .3), c: COLOR.falsa};
    };
    const metas = f => Array.from({length: N}, (_, i) => puesto(i, f)), medir = () => P.medir(P.c.clientWidth < 560 ? 92 : 56);
    const luego = (ms, f, mio = turno) => setTimeout(() => { if (mio === turno) f(); }, ms);
    function correr() {
      if (!P.c.clientWidth) return; // pestaña sin abrir: ocurre al imprimir
      turno++; medir(); hecha = true;
      if (enReposo()) { pedido.textContent = TEXTO; contar(n, 3, miles, 1); P.fijar(metas(true)); return; }
      P.fijar([]); contar(n, 0, miles, 1); pedido.textContent = '';
      [...TEXTO].forEach((_, i) => luego(i * 34, () => { pedido.textContent = TEXTO.slice(0, i + 1); }));
      const t = TEXTO.length * 34 + 250;
      luego(t, () => P.llegar(metas(false), m => ({x: m.x, y: -12}), {dur: 520, paso: 16}));
      luego(t + 1500, () => { P.ir(metas(true), {dur: 900, paso: 9}); contar(n, 3, miles, 900); });
    }
    alCambiarAncho(P.c, () => { medir(); if (hecha) { turno++; pedido.textContent = TEXTO; contar(n, 3, miles, 1); P.fijar(metas(true)); } });
    alVer($('#busca'), correr); $('#busca-otra').addEventListener('click', correr);
    if (quieto) $('#busca-otra').hidden = true;
  });

  /* ---------- Bodega: del mapa a las barras ---------- */
  bloque('bodega', () => {
    const B = D.bodega, M = D.mapa, caja = $('#bodega-barras'), nota = $('#bodega-nota'), marco = $('#mapa'), hueco = $('#mapa-pais');
    const BOGOTA = [-74.08, 4.65], TRAMO = [COLOR.laca, COLOR.dato, COLOR.tenue, COLOR.suave]; // hasta 200, 500, 900 y más de 900 km
    const barras = (filas, max, valor) => filas.map(([n, v, m, k]) => `<div class="${m ? 'marca' : ''}"${k == null ? '' : ` style="--c:${rgb(TRAMO[k])}"`}><span>${n}</span><span class="via"><i style="--v:${(v / max * 78).toFixed(1)}%"></i><b>${valor(v)}</b></span></div>`).join('');
    const VISTA = {
      origen: () => [B.origen.map(([n, v], k) => `<div class="${k === B.origen.length - 1 ? 'resto' : ''}"><span>${n}</span><span class="puntos">${'<i></i>'.repeat(v)}</span></div>`).join(''), 'Cada punto representa un millón de toneladas. Cinco departamentos originan el 59,4 % de la carga; el Valle del Cauca ocupa el primer lugar por el puerto de Buenaventura.'],
      espera: () => [barras(B.espera, 26.25, v => decimal(v) + ' %'), 'Proporción del viaje destinada a esperar el cargue y el descargue. En la ruta de Arauca a Casanare es casi siete veces el promedio.'],
      flete: () => [barras(B.flete.map(([n, v], i) => [n, v, 0, i]), 574, v => '$' + v), 'Costo de transportar una tonelada un kilómetro. En los viajes de más de 900 km equivale al 29 % del costo en los trayectos cortos. El mapa muestra esas distancias desde Bogotá, en línea recta.']
    };
    const SITIO = [[-76.6, 3.8], [-74.7, 5.2], [-75.6, 6.9], [-74.9, 10.7], [-74.8, 9.6], [-74.05, 4.55], [-73.2, 5.8]];
    const OTROS = [[-73.2, 7], [-75.2, 4], [-74.2, 10.2], [-73.2, 3.4], [-72.7, 8], [-76.8, 2.4], [-75.6, 2.5], [-73.5, 9.3], [-75.4, 5.3], [-72, 5.3], [-75.9, 8.4], [-77.6, 1.4], [-71, 6.7]];
    const RUTAS = [[[-70.9, 6.8], [-72.1, 5.3]], [[-75.2, 4], [-75.6, 6.8]], [[-75.9, 8.3], [-75.2, 9.4]]];
    const al = azar(5);
    let vista = 'origen', vuelos = [], visto = quieto;
    const escena = new Escena($('#mapa-lienzo'), {
      reposo: 99,
      preparar() {
        const q = lugar(hueco, marco), k = Math.min(q.w / 12.6, q.h / 17.4), x0 = q.x + (q.w - 12.6 * k) / 2, y0 = q.y + (q.h - 17.4 * k) / 2;
        const xy = ([lon, lat]) => ({x: x0 + (lon - M.oeste + .2) * k, y: y0 + (M.norte - lat + .1) * k});
        const pais = M.filas.flatMap(([f, a, b]) => Array.from({length: b - a + 1}, (_, i) => { const lon = M.oeste + (f % 2 ? M.paso / 2 : 0) + (a + i) * M.paso, lat = M.norte - f * M.paso * .866; return {...xy([lon, lat]), km: Math.hypot(lon - BOGOTA[0], lat - BOGOTA[1]) * 111.2}; }));
        const m = {k, xy, pais, r: k * M.paso * .33};
        if (vista === 'origen') {
          let j = 0; const antes = vuelos;
          vuelos = $$('.puntos', caja).flatMap((fila, f) => $$('i', fila).map((el, i) => {
            const q = lugar(el, marco), o = xy(f < SITIO.length ? SITIO[f] : OTROS[i % OTROS.length]), v = antes[j]; j++;
            return {el, t: .35 + j * .034, listo: v && v.listo && v.el === el, r: q.w / 2 || 5.5, a: {x: o.x + (al() - .5) * 9, y: o.y + (al() - .5) * 9}, b: {x: q.x + q.w / 2, y: q.y + q.h / 2}, c: f < SITIO.length ? COLOR.dato : COLOR.suave};
          }));
        }
        return m;
      },
      pintar(g, t, w, h, m) {
        g.fillStyle = rgb(COLOR.falsa, .82); m.pais.forEach(p => punto(g, p.x, p.y, m.r));
        if (vista === 'origen') {
          SITIO.forEach((s, f) => { const p = m.xy(s); g.fillStyle = rgb(COLOR.dato, .92); punto(g, p.x, p.y, 2.4 + Math.sqrt(B.origen[f][1]) * m.k * .085); });
          let faltan = false;
          vuelos.forEach(v => {
            if (v.listo) return;
            const u = visto ? tramo(t, v.t, v.t + 1.05) : 0;
            if (u >= 1) { v.listo = true; v.el.classList.add('si'); return; }
            faltan = true; if (!u) return;
            const p = curva(v.a, v.b, suave(u)); g.fillStyle = rgb(v.c); punto(g, p.x, p.y, mezcla(2, v.r, u));
          });
          return faltan;
        }
        if (vista === 'espera') {
          RUTAS.forEach((r, i) => {
            const a = m.xy(r[0]), b = m.xy(r[1]), c = i ? COLOR.dato : COLOR.laca, mx = (a.x + b.x) / 2 + (b.y - a.y) * .28, my = (a.y + b.y) / 2 - (b.x - a.x) * .28;
            g.lineWidth = 2; g.strokeStyle = rgb(c, .85); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke();
            g.fillStyle = rgb(c); punto(g, a.x, a.y, 4); punto(g, b.x, b.y, 4);
            /* El vehículo espera en cada extremo la parte del viaje que midió la consulta */
            const e = B.espera[i][1] / 100 * 1.6, s = (t * .28 + i * .3) % 1, u = tramo(s, e / 2, 1 - e / 2), v = 1 - u;
            g.fillStyle = '#fff'; punto(g, v * v * a.x + 2 * v * u * mx + u * u * b.x, v * v * a.y + 2 * v * u * my + u * u * b.y, 5.4);
            g.fillStyle = rgb(COLOR.tinta); punto(g, v * v * a.x + 2 * v * u * mx + u * u * b.x, v * v * a.y + 2 * v * u * my + u * u * b.y, 3.6);
          });
          return true;
        }
        /* Cada punto del país toma el color de su distancia a Bogotá, a medida que avanza la onda */
        const radio = tramo(t, .1, 2.4) * 1300;
        m.pais.forEach(p => { if (p.km > radio) return; g.fillStyle = rgb(TRAMO[p.km < 200 ? 0 : p.km < 500 ? 1 : p.km < 900 ? 2 : 3]); punto(g, p.x, p.y, m.r * 1.25); });
        const o = m.xy(BOGOTA); g.fillStyle = '#fff'; punto(g, o.x, o.y, 6.5); g.fillStyle = rgb(COLOR.tinta); punto(g, o.x, o.y, 4.4);
        return radio < 1300;
      }
    });
    const ver = v => {
      vista = v; vuelos = []; const [h, t] = VISTA[v](); caja.innerHTML = h; nota.textContent = t;
      if (quieto) $$('.puntos i', caja).forEach(i => i.classList.add('si'));
      requestAnimationFrame(() => { caja.classList.add('crecer'); escena.ajustar(); escena.reiniciar(); });
      caja.classList.remove('crecer');
    };
    elegir($('#bodega-vista'), ver); ver('origen');
    alVer(marco, () => { visto = true; escena.reiniciar(); });
  });

  /* ---------- Mesa ejecutiva: seis agentes que alimentan un informe ---------- */
  bloque('red', () => {
    const c = $('#mesa-red');
    const escena = new Escena(c, {
      reposo: 1.4, hasta: 11,
      preparar(w, h) {
        const lado = w < 220, hoja = lugar($('#diario-hoja'), c);
        return {de: $$('#mesa-areas li').map((li, i, todas) => { const q = lugar(li, c); return {...(lado ? {x: 0, y: q.y + q.h / 2} : {x: (i + .5) * w / todas.length, y: 5}), vacia: li.classList.contains('vacia'), elegida: li.classList.contains('elegida')}; }), a: lado ? {x: w, y: Math.min(h - 6, hoja.y + hoja.h * .4)} : {x: w / 2, y: h}, lado};
      },
      pintar(g, t, w, h, m) {
        const por = (a, b, u) => { if (m.lado) return curva(a, b, u); const p = curva({x: a.y, y: a.x}, {x: b.y, y: b.x}, u); return {x: p.y, y: p.x}; };
        g.lineWidth = 1.2; g.strokeStyle = rgb(COLOR.falsa);
        m.de.forEach(a => { g.beginPath(); for (let u = 0; u <= 1.001; u += .05) { const p = por(a, m.a, u); if (u) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.stroke(); });
        /* Cada área envía sus noticias; las que eligió el editor van destacadas y un área sin novedades no envía */
        if (!m.lado) m.de.forEach(a => { g.fillStyle = rgb(a.elegida ? COLOR.laca : a.vacia ? COLOR.falsa : COLOR.dato); punto(g, a.x, a.y, 5); });
        m.de.forEach((a, i) => a.vacia || [0, .5].forEach((j, n) => {
          const u = (t * .3 + i * .19 + j) % 1, p = por(a, m.a, u), fuerte = !n && a.elegida;
          g.fillStyle = rgb(fuerte ? COLOR.laca : COLOR.dato, Math.min(1, u * 8, (1 - u) * 8) * (1 - tramo(t, 9.6, 11))); punto(g, p.x, p.y, fuerte ? 5 : 3.6);
        }));
      }
    });
    document.addEventListener('mesa', () => requestAnimationFrame(() => { escena.ajustar(); escena.reiniciar(); }));
    document.fonts?.ready.then(() => escena.ajustar());
    alVer($('#mesa-areas'), () => $('#mesa-areas').classList.add('visto'));
  });

  /* ---------- Productos: los fondos de Violeta y de Warren, los mismos de sus páginas ---------- */
  bloque('vitrina', () => {
    const T = 2 * Math.PI, {abs, cos, sin} = Math, petalos = (r, hondo, p) => t => r * (1 - hondo + hondo * abs(cos(2.5 * t)) ** p), fuera = petalos(1, .36, .55), dentro = petalos(1, .3, .7);
    const CAPAS = [[t => .6 * fuera(t), fuera, 40, 10], [t => .36 * dentro(t), t => .66 * fuera(t), 25, 8], [() => .15, t => .4 * dentro(t), 15, 6]];
    const FIGURAS = {
      /* Una flor de líneas finas, que van y vienen entre dos envolventes */
      flor(g, w) { const R = w / 2; for (const [a, b, m, n] of CAPAS) for (let k = 0; k < n; k++) for (let i = 0, pasos = m * 24; i <= pasos; i++) { const t = T * i / pasos, x = a(t), r = R * .985 * (x + (b(t) - x) * (.5 + .5 * sin(m * t + T * k / n))); g[i ? 'lineTo' : 'moveTo'](R + r * sin(t), R - r * cos(t)); } },
      /* El interés compuesto: cada línea es lo que gana un mismo ahorro en treinta años a una tasa distinta */
      interes(g, w, h) { for (let k = 0; k < 56; k++) { const tasa = .004 + .166 * (k / 55) ** 1.25; g.moveTo(-10, h * .99); for (let i = 1; i <= 160; i++) { const y = h * .99 - h * 1.3 * ((1 + tasa) ** (30 * i / 160) - 1) / 26; g.lineTo(-10 + (w + 20) * i / 160, y); if (y < -20) break; } } }
    };
    $$('[data-fondo]').forEach(c => {
      let cerca = false;
      const pintar = () => { const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d'); if (!cerca || !w) return; c.width = w * d; c.height = h * d; g.scale(d, d); g.lineWidth = .7; g.strokeStyle = getComputedStyle(c).color; g.beginPath(); FIGURAS[c.dataset.fondo](g, w, h); g.stroke(); };
      alVer(c, () => { cerca = true; pintar(); }, '400px'); alCambiarAncho(c, pintar);
    });
  });

  /* ---------- Quilate: cómo se distribuye una venta ---------- */
  bloque('reparto', () => {
    const c = $('#reparto-lienzo'), P = new Puntos(c), VENTA = 1000000, N = 200, DESTINOS = ['minero', 'cuota', 'regalias', 'fondo'];
    const TINTE = {minero: COLOR.dato, cuota: COLOR.tenue, regalias: COLOR.suave, fondo: COLOR.laca}, al = azar(23), R = Array.from({length: N}, () => [al(), al()]), orden = R.map((r, i) => i).sort((a, b) => R[a][0] - R[b][0]);
    let mineral = 'oro', vista = quieto, puerta = null, rastro = null, avance = 1;
    const partes = () => { const r = D.reparto, x = {regalias: r.regalias[mineral], fondo: r.fondo, cuota: r.cuota}; x.minero = 100 - x.regalias - x.fondo - x.cuota; return x; };
    function metas() {
      const x = partes(), m = [];
      DESTINOS.forEach(d => { const q = lugar($(`[data-destino="${d}"] .reparto__sitio`), c), n = Math.round(x[d] * 2), {paso, filas} = rejilla(n, q.w, q.h, 13.5); for (let i = 0; i < n; i++) m.push({x: q.x + (Math.floor(i / filas) + .5) * paso, y: q.y + (i % filas + .5) * paso, r: paso * .37, c: TINTE[d]}); });
      return m;
    }
    function cifras(dur) { const x = partes(); DESTINOS.forEach(d => { const li = $(`[data-destino="${d}"]`); contar($('b', li), VENTA * x[d] / 100, v => '$' + miles(v), dur); $('span', li).textContent = `${decimal(x[d], x[d] % 1 ? 1 : 0)} %`; }); }
    /* El origen de cada peso y su recorrido: se dibujan una vez y aparecen a medida que avanza el pago */
    const nube = i => { const [a, b] = R[i]; return puerta.v ? {x: 4 + a * (P.w - 8), y: 80 + b * (puerta.y - 122)} : {x: 4 + a * (puerta.x - 38), y: 84 + b * (P.h - 92)}; };
    const paso = i => puerta.v ? {x: P.w * (.2 + .6 * R[i][1]), y: puerta.y} : {x: puerta.x, y: P.h * (.3 + .5 * R[i][1])};
    function trazar(M) {
      rastro = document.createElement('canvas'); rastro.width = P.c.width; rastro.height = P.c.height;
      const g = rastro.getContext('2d'); g.setTransform(P.d, 0, 0, P.d, 0, 0); g.lineWidth = 1;
      M.forEach((f, i) => {
        const n = nube(orden[i]), q = paso(orden[i]); g.strokeStyle = rgb(f.c, f.c === COLOR.dato ? .07 : .2); g.beginPath(); g.moveTo(n.x, n.y);
        for (const [a, b] of [[n, q], [q, f]]) if (puerta.v) { const y = (a.y + b.y) / 2; g.bezierCurveTo(a.x, y, b.x, y, b.x, b.y); } else { const x = (a.x + b.x) / 2; g.bezierCurveTo(x, a.y, x, b.y, b.x, b.y); }
        g.stroke(); g.fillStyle = rgb(COLOR.medio, .75); punto(g, n.x, n.y, 1.7);
      });
    }
    P.fondo = (g) => {
      if (!puerta) return;
      if (rastro && avance) { g.globalAlpha = avance; g.drawImage(rastro, 0, 0, P.w, P.h); g.globalAlpha = 1; }
      g.lineWidth = 1.4; g.strokeStyle = rgb(COLOR.dato, .42); g.fillStyle = rgb(COLOR.tinta);
      if (puerta.v) { linea(g, 0, puerta.y, P.w, puerta.y); g.fillStyle = '#fff'; g.fillRect(0, puerta.y - 12, 74, 24); g.fillStyle = rgb(COLOR.tinta); simbolo(g, 'regla', 9, puerta.y, 8); texto(g, 'Bre-B', 25, puerta.y + 5, {peso: 600, color: COLOR.tinta}); }
      else { linea(g, puerta.x, 40, puerta.x, P.h); simbolo(g, 'regla', puerta.x, 24, 8); texto(g, 'Bre-B', puerta.x + 16, 29, {peso: 600, color: COLOR.tinta}); }
    };
    function medir() { P.w = 0; P.medir(); const q = lugar($('.reparto__destinos'), c); puerta = q.y > 60 ? {v: true, y: q.y - 34} : {x: q.x * .66}; }
    function correr() {
      vista = true; medir(); const M = metas(); trazar(M); cifras(3100);
      if (enReposo()) { avance = 1; P.fijar(M); return; }
      /* orden[k] es el lugar que ocupa en la nube el pago que termina en la meta k; salen mezclados */
      const salida = M.map((_, k) => 400 + R[(k * 37) % N][0] * 1900); avance = 0;
      P.alCuadro = sigue => { avance = sigue ? tramo(performance.now() - P.p[0].t0, 700, 3000) : 1; if (!sigue) { P.alCuadro = null; P.pintar(); } };
      P.recorrer(M.map((f, k) => {
        const n = nube(orden[k]), q = paso(orden[k]), s = salida[k];
        const ruta = [{...n, t: 0, r: 4, c: COLOR.tenue}, {...n, t: s, r: 4, c: COLOR.tenue}, {...q, t: s + 560, r: 4, c: f.c}, {...f, t: s + 1300}]; ruta.vertical = puerta.v; return ruta;
      }));
    }
    elegir($('#reparto-mineral'), v => { mineral = v; if (!vista) return; P.alCuadro = null; medir(); const M = metas(); trazar(M); avance = 1; P.ir(M, {dur: 700, paso: 1.4}); cifras(700); });
    alCambiarAncho(c, () => { medir(); if (vista) { P.alCuadro = null; const M = metas(); trazar(M); avance = 1; P.fijar(M); } });
    alVer(c, correr, '0px 0px -30% 0px');
  });

  /* ---------- Tecompro.co: de 30 clientes a sus puntos de venta ---------- */
  bloque('tiendas', () => {
    const P = new Puntos($('#tiendas-lienzo')), CLIENTES = 30, PUNTOS = 100, BELLO = 20, a = $('#tiendas-clientes'), b = $('#tiendas-puntos');
    let hecho = quieto;
    const cuadro = (n, r, claro) => { const {paso, filas} = rejilla(PUNTOS, P.w, P.h), g = n === PUNTOS ? {paso, filas} : rejilla(n, P.w, P.h, 44); return Array.from({length: n}, (_, i) => ({x: (Math.floor(i / g.filas) + .5) * g.paso, y: (i % g.filas + .5) * g.paso, r: g.paso * r, c: i < claro ? COLOR.laca : COLOR.dato})); };
    const medir = () => P.medir(Math.round(P.c.clientWidth / 4));
    function correr() {
      medir(); hecho = true; const fin = cuadro(PUNTOS, .37, BELLO);
      if (enReposo()) { contar(a, CLIENTES, miles, 1); contar(b, PUNTOS, miles, 1); P.fijar(fin); return; }
      const ini = cuadro(CLIENTES, .3, 1); contar(a, CLIENTES, miles, 900); contar(b, 0, miles, 1);
      P.llegar(ini, m => ({x: m.x, y: m.y + 26}), {dur: 600, paso: 22});
      setTimeout(() => { P.llegar(fin, (_, i) => { const p = ini[i < BELLO ? 0 : 1 + i % (CLIENTES - 1)]; return {x: p.x, y: p.y, a: .9}; }, {dur: 1200, paso: 9}); contar(b, PUNTOS, miles, 1900); }, 1750);
    }
    alCambiarAncho(P.c, () => { medir(); if (hecho) P.fijar(cuadro(PUNTOS, .37, BELLO)); });
    alVer(P.c, correr);
  });

  /* ---------- Entrevista: la voz de los cuatro minutos ---------- */
  bloque('voz', () => {
    const boton = $('#voz'), video = $('#entrevista'), caja = boton.parentElement, V = [...D.voz].map(Number), VUELTA = 12;
    new Escena($('#voz-lienzo'), {
      reposo: VUELTA * .36, hasta: VUELTA + 1.9,
      preparar(w, h) {
        const paso = w < 420 ? 7.2 : 9, n = Math.floor(w / paso), medio = Math.max(1, Math.floor((h / paso - 1) / 2));
        /* Cada columna toma el volumen de su instante del audio; el nivel 1 es una pausa */
        return {paso, medio, x: (w - (n - 1) * paso) / 2, y: h / 2, col: Array.from({length: n}, (_, i) => .06 + .94 * Math.pow((V[Math.floor((i + .5) * V.length / n)] - 1) / 8, 1.25))};
      },
      pintar(g, t, w, h, m) {
        const s = t % (VUELTA + 2), va = Math.min(1, s / VUELTA) * m.col.length, vuelve = tramo(s, VUELTA + .7, VUELTA + 1.8);
        m.col.forEach((v, i) => {
          const oida = tramo(va - i, 0, 1) * (1 - vuelve), habla = Math.exp(-(((va - i) / 2.6) ** 2)) * (1 - vuelve);
          const alto = Math.min(m.medio, m.medio * v * (.88 + .12 * Math.sin(t * 2 + i * .8)) + habla * 1.1 * Math.abs(Math.sin(t * 5 + i)));
          g.fillStyle = rgb(entre(COLOR.dato, COLOR.laca, oida));
          for (let k = 0; k <= m.medio; k++) {
            const r = m.paso * .37 * (k ? tramo(alto, k - 1, k) : 1); if (r < .4) break;
            punto(g, m.x + i * m.paso, m.y - k * m.paso, r); if (k) punto(g, m.x + i * m.paso, m.y + k * m.paso, r);
          }
        });
      }
    });
    const portada = si => { boton.hidden = !si; caja.classList.toggle('con-portada', si); };
    boton.addEventListener('click', () => { portada(false); video.focus(); video.play().catch(() => { /* sin acceso al video: lo atiende el aviso de error */ }); });
    video.addEventListener('ended', () => portada(true));
    /* Si el video no carga, la portada vuelve y lleva a la entrevista en la página del caso */
    $('source', video).addEventListener('error', () => {
      const a = document.createElement('a'); a.className = 'voz'; a.href = 'https://jdpachon9.github.io/pricex-tecompro/#entrevista'; a.target = '_blank'; a.rel = 'noopener';
      a.append(...boton.childNodes); $('small', a).textContent = 'en la página del caso'; portada(true); boton.replaceWith(a);
    });
    portada(true);
  });

  /* ---------- Consultoría: la misma línea con corte por capas ---------- */
  bloque('corte', () => {
    const PIEZAS = 10, CADA = .85, T = PIEZAS * CADA + 4.4;
    new Escena($('#corte-lienzo'), {
      alto: 196, reposo: T - .65, hasta: T - .65,
      preparar: w => ({x: w * .46, fin: w - (w < 420 ? 62 : 92), v: w * .2}),
      pintar(g, t, w, h, m) {
        const s = t % T, a = 1 - tramo(s, T - .6, T);
        [[62, 1, 'Antes: un filtro por corte'], [158, 4, 'Después: corte por capas']].forEach(([y, n, rotulo]) => {
          texto(g, rotulo, 0, y - 34, {peso: 600, color: COLOR.tinta});
          g.lineWidth = 1.2; g.strokeStyle = rgb(COLOR.falsa); linea(g, 0, y + 14, m.fin, y + 14);
          let hechas = 0;
          for (let k = 0; k < PIEZAS; k++) {
            const x = (s - k * CADA) * m.v - 14; if (x < -14) continue;
            const cortada = x > m.x; if (x > m.fin - 10) { hechas++; continue; }
            for (let j = 0; j < n; j++) {
              const px = x + (n > 1 ? (j % 2 ? 6 : -6) : 0), py = y + (n > 1 ? (j < 2 ? -6 : 6) : 0) + (n > 1 ? 0 : 6);
              if (cortada) { g.fillStyle = rgb(n > 1 ? COLOR.laca : COLOR.dato, a); punto(g, px, py, 5); } else { g.lineWidth = 1.4; g.strokeStyle = rgb(COLOR.tenue, a); g.strokeRect(px - 4.4, py - 4.4, 8.8, 8.8); }
            }
          }
          const baja = Math.max(0, 1 - Math.abs(((s * m.v - 14 - m.x) / (CADA * m.v) % 1 + 1) % 1 - .02) * 7);
          g.fillStyle = rgb(COLOR.tinta); g.fillRect(m.x - 1.5, y - 28 + baja * 8, 3, 22);
          texto(g, String(hechas * n), w, y + 13, {tam: w < 420 ? 36 : 46, letra: TITULO, color: n > 1 ? COLOR.lacaTexto : COLOR.tinta, en: 'right', a: Math.max(.25, a)});
        });
      }
    });
  });
})();
