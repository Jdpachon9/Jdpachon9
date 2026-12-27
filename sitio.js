/* Comportamiento de la página. Sin librerías. Cada bloque es independiente: si uno falla, los demás siguen. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const miles = n => Math.round(n).toLocaleString('es-CO');
  const decimal = (n, d = 1) => n.toLocaleString('es-CO', {minimumFractionDigits: d, maximumFractionDigits: d});
  const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mezcla = (a, b, t) => a + (b - a) * t;
  const bloque = (nombre, f) => { try { f(); } catch (e) { console.error(nombre, e); } };
  document.documentElement.classList.add('con-js');

  const COLOR = {claro: [220, 232, 232], tenue: [94, 136, 145], medio: [156, 183, 188], laca: [242, 95, 61], dato: [28, 83, 100], falsa: [195, 210, 210]};

  /* ---------- Puntos: un lienzo donde cada punto es un caso ---------- */
  class Puntos {
    constructor(lienzo) { this.c = lienzo; this.g = lienzo.getContext('2d'); this.p = []; this.fondo = null; this.alCuadro = null; this.sobre = -1; }
    medir(alto) {
      const w = this.c.clientWidth, h = alto || this.c.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
      if (alto) this.c.style.height = alto + 'px';
      if (this.w === w && this.h === h && this.d === d) return this;
      Object.assign(this, {w, h, d});
      this.c.width = Math.round(w * d); this.c.height = Math.round(h * d);
      return this;
    }
    /* Lleva los puntos a sus metas. Los que sobran se apagan y los que faltan aparecen en su lugar. */
    ir(metas, {dur = 700, paso = 0} = {}) {
      const ahora = performance.now();
      const n = Math.max(metas.length, this.p.length);
      for (let i = 0; i < n; i++) {
        const m = metas[i], p = this.p[i];
        if (!p) this.p[i] = {x: m.x, y: m.y, r: m.r, c: m.c, a: 0, de: {x: m.x, y: m.y, r: m.r, c: m.c, a: 0}, a_: m};
        else { p.de = {x: p.x, y: p.y, r: p.r, c: p.c, a: p.a}; p.a_ = m || {...p.de, a: 0, r: p.r * .3}; p.ruta = null; }
        const q = this.p[i]; q.t0 = ahora + (quieto ? 0 : i * paso); q.dur = quieto ? 1 : dur; q.borde = m ? m.borde : 0; q.sale = !m;
      }
      this.mover();
    }
    /* Recorrido con paradas: cada punto trae su lista de {t, x, y, c}. */
    recorrer(rutas) { const t0 = performance.now(); this.p = rutas.map(r => ({...r[0], a: 1, ruta: r, t0, borde: r.borde})); this.mover(); }
    fijar(metas) { this.p = metas.map(m => ({...m, a: 1})); this.pintar(performance.now()); }
    mover() { if (!this.vivo) { this.vivo = true; requestAnimationFrame(t => this.cuadro(t)); } }
    cuadro() {
      const t = performance.now();
      let sigue = false;
      for (const p of this.p) {
        if (p.ruta) {
          const s = t - p.t0, R = p.ruta;
          let k = R.length - 1;
          while (k > 0 && R[k].t > s) k--;
          const a = R[k], b = R[k + 1];
          if (!b) { p.x = a.x; p.y = a.y; p.c = a.c; p.r = a.r; p.ruta = null; p.llego = true; continue; }
          sigue = true;
          const u = Math.max(0, (s - a.t) / (b.t - a.t)), e = u * u * (3 - 2 * u);
          p.x = mezcla(a.x, b.x, R.vertical ? e : u); p.y = mezcla(a.y, b.y, R.vertical ? u : e); p.r = mezcla(a.r, b.r, u); p.c = u < .5 ? a.c : b.c;
        } else if (p.a_) {
          const u = Math.min(1, Math.max(0, (t - p.t0) / p.dur)), e = suave(u), d = p.de, m = p.a_;
          p.x = mezcla(d.x, m.x, e); p.y = mezcla(d.y, m.y, e); p.r = mezcla(d.r, m.r, e); p.a = mezcla(d.a, m.a ?? 1, e);
          p.c = [0, 1, 2].map(j => mezcla(d.c[j], m.c[j], e));
          if (u < 1) sigue = true; else { p.a_ = null; }
        }
      }
      if (this.p.some(p => p.sale && !p.a_)) this.p = this.p.filter(p => !(p.sale && !p.a_));
      this.pintar(t);
      if (this.alCuadro) this.alCuadro(sigue);
      if (sigue) requestAnimationFrame(() => this.cuadro()); else this.vivo = false;
    }
    pintar() {
      const g = this.g;
      g.setTransform(this.d, 0, 0, this.d, 0, 0);
      g.clearRect(0, 0, this.w, this.h);
      if (this.fondo) this.fondo(g, this);
      let ult = '';
      this.p.forEach((p, i) => {
        const c = `rgba(${p.c[0] | 0},${p.c[1] | 0},${p.c[2] | 0},${p.a})`;
        if (c !== ult) { g.fillStyle = c; ult = c; }
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill();
        if ((p.borde && !p.ruta) || i === this.sobre) { g.lineWidth = 1.8; g.strokeStyle = i === this.sobre ? '#fff' : `rgb(${COLOR.laca})`; g.beginPath(); g.arc(p.x, p.y, p.r + 2.6, 0, 6.2832); g.stroke(); }
      });
    }
    cerca(x, y, radio) {
      let mejor = -1, dist = radio * radio;
      this.p.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < dist) { dist = d; mejor = i; } });
      return mejor;
    }
  }
  /* La mayor separación con la que n puntos caben en la caja, llenando por columnas */
  const rejilla = (n, w, h, tope = 99) => {
    let mejor = {paso: 0, filas: 1};
    for (let filas = 1; filas <= 60; filas++) { const paso = Math.min(h / filas, w / Math.ceil(n / filas), tope); if (paso > mejor.paso + .01) mejor = {paso, filas}; }
    return mejor;
  };
  const alCambiarAncho = (el, f) => { let w = 0; new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== w) { w = el.clientWidth; f(); } }).observe(el); };
  const elegir = (grupo, f) => grupo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', grupo).forEach(x => x.setAttribute('aria-pressed', x === b));
    f(b.dataset.v ?? b.dataset.modo, b);
  });

  /* ---------- Menú, sección activa y botón flotante ---------- */
  bloque('menú', () => {
    const nav = $('#menu'), boton = $('.barra__menu');
    const abrir = si => { nav.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', si); boton.textContent = si ? 'Cerrar' : 'Menú'; };
    boton.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { abrir(false); boton.focus(); } });
    const enlaces = new Map($$('a[href^="#"]', nav).map(a => [a.hash.slice(1), a]));
    const ob = new IntersectionObserver(es => es.forEach(e => enlaces.get(e.target.id)?.classList.toggle('activa', e.isIntersecting)), {rootMargin: '-45% 0px -50% 0px'});
    enlaces.forEach((_, id) => { const s = document.getElementById(id); if (s) ob.observe(s); });
    const vistos = new Set();
    const of = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)); $('#flotante').classList.toggle('fuera', vistos.size > 0); });
    [$('#inicio'), $('#asesor'), $('#contacto')].forEach(s => of.observe(s));
  });

  /* ---------- Portada: 300 quejas ---------- */
  bloque('quejas', () => {
    const Q = window.QUEJAS, marco = $('#flujo-marco'), lienzo = $('#flujo-lienzo'), etiquetas = $('#flujo-etiquetas'), hallazgo = $('#flujo-hallazgo');
    const lector = $('#flujo-lector'), P = new Puntos(lienzo), N = Q.filas.length;
    const azar = (s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(20261226);
    const ruido = Q.filas.map(() => [azar(), azar(), azar()]);
    const orden = Q.filas.map((_, i) => i).map(i => [azar(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const MODOS = {
      proceso: {i: 0, campo: 'area', fuertes: [0], texto: '<strong>297 de 300 clasificadas correctamente.</strong> Los tres casos restantes se señalan con un borde.'},
      motivo: {i: 1, campo: 'motivo', fuertes: [0], texto: '<strong>El 38 % corresponde a transacciones no reconocidas,</strong> que reciben atención prioritaria.'},
      canal: {i: 2, campo: 'canal', fuertes: [0, 1], texto: '<strong>La aplicación y la página web concentran el 59 %.</strong> Son el punto de partida recomendado para la mejora.'},
      estado: {i: 4, campo: 'estado', fuertes: [2, 3], texto: '<strong>41 de 300 superaron el plazo legal.</strong> Once permanecen abiertas.'}
    };
    let modo = 'proceso', corrido = false;

    /* Lugar de cada punto agrupado por un campo; devuelve metas y etiquetas */
    function agrupar(m) {
      const {i: col, campo, fuertes} = MODOS[m], nombres = Q.campos[campo], w = P.w, movil = w < 700, esProceso = m === 'proceso';
      const turno = nombres.map(() => 0), metas = [], et = [];
      let cajas;
      if (movil) {
        const paso = Math.min(9, w / 38), porFila = Math.floor(w / paso);
        let y = esProceso ? 312 : 10;
        cajas = nombres.map((n, k) => {
          const total = Q.filas.filter(f => f[col] === k).length, filas = Math.ceil(total / porFila);
          const c = {x: paso / 2, y: y + 27, paso, lugar: j => [j % porFila, Math.floor(j / porFila)]};
          et.push([n, total, 0, y, k]); y += 27 + filas * paso + 9; return c;
        });
      } else {
        const y0 = esProceso ? 64 : 4, salto = (P.h - y0 - 6) / nombres.length, filas = esProceso || nombres.length > 5 ? 3 : 4;
        const x0 = esProceso ? w * .628 : Math.min(290, w * .29), paso = Math.min(esProceso ? 9.8 : 12, (w - x0 - 4) / Math.ceil((m === 'estado' ? 219 : 114) / filas));
        cajas = nombres.map((n, k) => {
          const y = y0 + k * salto + (esProceso ? 24 : (salto - filas * paso) / 2);
          et.push([n, Q.filas.filter(f => f[col] === k).length, esProceso ? x0 : 0, esProceso ? y - 22 : y + filas * paso / 2 - 9, k]);
          return {x: x0 + paso / 2, y: y + paso / 2, paso, lugar: j => [Math.floor(j / filas), j % filas]};
        });
      }
      orden.forEach(i => {
        const f = Q.filas[i], k = f[col], c = cajas[k], [a, b] = c.lugar(turno[k]++);
        metas[i] = {x: c.x + a * c.paso, y: c.y + b * c.paso, r: c.paso * .38, c: fuertes.includes(k) ? COLOR.laca : COLOR.claro, borde: esProceso && !f[6], a: 1};
      });
      return {metas, et};
    }
    function rotular(et, fuertes, enCero) {
      etiquetas.replaceChildren(...et.map(([n, total, x, y, k]) => {
        const s = document.createElement('span'), b = document.createElement('b');
        s.style.left = x + 'px'; s.style.top = y + 'px'; s.textContent = n; b.textContent = enCero ? 0 : total; s.append(b);
        if (fuertes.includes(k)) s.className = 'fuerte';
        return s;
      }));
    }
    const puertasX = [.25, .354, .458, .562], puertasY = [140, 184, 228, 272];
    function nube(i) {
      const w = P.w, movil = w < 700, cols = movil ? 25 : 15, k = orden.indexOf(i), fx = k % cols, fy = Math.floor(k / cols), filas = Math.ceil(N / cols);
      const W = movil ? w - 8 : w * .185, y0 = movil ? 8 : 80, H = movil ? 104 : P.h - y0 - 14, [a, b] = ruido[i];
      return {x: (fx + .5 + (a - .5) * 1.1) * W / cols + 4, y: y0 + (fy + .5 + (b - .5) * 1.1) * H / filas, r: movil ? 3.2 : 3.5, c: COLOR.tenue};
    }
    const NUBE = [];
    const nubes = () => { for (let i = 0; i < N; i++) NUBE[i] = nube(i); };
    /* El rastro: por dónde pasó cada queja. Se dibuja una vez y aparece a medida que avanza el proceso. */
    let rastro = null, avance = 0;
    function trazar(rutas) {
      rastro = document.createElement('canvas'); rastro.width = P.c.width; rastro.height = P.c.height;
      const g = rastro.getContext('2d'); g.setTransform(P.d, 0, 0, P.d, 0, 0); g.lineWidth = .9;
      for (const fuerte of [false, true]) rutas.forEach((R, i) => {
        if ((Q.filas[i][0] === 0) !== fuerte) return;
        const pts = R.filter((_, k) => k !== 1);
        g.strokeStyle = fuerte ? 'rgba(242,95,61,.17)' : 'rgba(205,224,224,.1)';
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          if (R.vertical) { const y = (a.y + b.y) / 2; g.bezierCurveTo(a.x, y, b.x, y, b.x, b.y); } else { const x = (a.x + b.x) / 2; g.bezierCurveTo(x, a.y, x, b.y, b.x, b.y); }
        }
        g.stroke();
        g.fillStyle = 'rgba(157,192,194,.4)'; g.beginPath(); g.arc(pts[0].x, pts[0].y, 1.5, 0, 6.2832); g.fill();
      });
    }
    P.fondo = g => {
      if (modo !== 'proceso') return;
      if (rastro && avance) { g.globalAlpha = avance; g.drawImage(rastro, 0, 0, P.w, P.h); g.globalAlpha = 1; }
      g.fillStyle = 'rgba(255,255,255,.3)';
      if (P.w < 700) puertasY.forEach(y => { g.fillRect(P.w * .64, y, P.w * .36, 1.4); });
      else puertasX.forEach(x => g.fillRect(P.w * x - .7, 80, 1.4, P.h - 90));
    };
    function ubicarPuertas() {
      $$('#flujo-puertas li').forEach((li, k) => {
        if (P.w < 700) { li.style.left = 0; li.style.top = puertasY[k] + 'px'; } else { li.style.left = puertasX[k] * 100 + '%'; li.style.top = 0; }
      });
    }
    function rutasDe(metas, salida) {
      const w = P.w, movil = w < 700, cy = 80 + (P.h - 96) / 2;
      return metas.map((m, i) => {
        const n = NUBE[i], [a, b, c] = ruido[i], s = salida ? salida[i] : 0;
        const q = movil
          ? [[w * .82 + (a - .5) * 78, puertasY[0]], [w * .82 + (b - .5) * 50, puertasY[1]], [w * .82 + (c - .5) * 50, puertasY[2]], [w * .82 + (a - .5) * 96, puertasY[3]]]
          : [[w * puertasX[0], cy + (a - .5) * 170], [w * puertasX[1], cy + (b - .5) * 96], [w * puertasX[2], cy + (c - .5) * 96], [w * puertasX[3], mezcla(cy, m.y, .84)]];
        const R = [{...n, t: 0}, {...n, t: s}, {x: q[0][0], y: q[0][1], t: s + 640, r: n.r, c: COLOR.medio}, {x: q[1][0], y: q[1][1], t: s + 980, r: n.r, c: COLOR.claro},
          {x: q[2][0], y: q[2][1], t: s + 1320, r: n.r, c: m.c}, {x: q[3][0], y: q[3][1], t: s + 1680, r: n.r, c: m.c}, {x: m.x, y: m.y, t: s + 2300, r: m.r, c: m.c}];
        R.borde = m.borde; R.vertical = movil; return R;
      });
    }
    function correr() {
      corrido = true; modo = 'proceso';
      const {metas, et} = agrupar('proceso');
      rotular(et, [0], !quieto);
      const salida = []; orden.forEach((i, k) => { salida[i] = 500 + k * 21; });
      const rutas = rutasDe(metas, salida); trazar(rutas);
      if (quieto) { avance = 1; P.fijar(metas); return; }
      avance = 0; P.recorrer(rutas);
      const numeros = $$('b', etiquetas), total = 500 + N * 21 + 2300;
      P.alCuadro = sigue => {
        const t = performance.now() - P.p[0].t0, cuenta = [0, 0, 0, 0, 0];
        avance = Math.min(1, Math.max(0, (t - 900) / (total - 1800)));
        for (let i = 0; i < N; i++) if (t >= salida[i] + 2250) cuenta[Q.filas[i][0]]++;
        cuenta.forEach((n, k) => { if (numeros[k] && numeros[k].textContent !== String(n)) numeros[k].textContent = n; });
        if (!sigue) { P.alCuadro = null; avance = 1; P.pintar(); if (window.requestIdleCallback) requestIdleCallback(traerTextos); }
      };
    }
    function ver(m) {
      P.alCuadro = null; modo = m; cerrar();
      marco.classList.toggle('agrupado', m !== 'proceso');
      hallazgo.innerHTML = MODOS[m].texto;
      const {metas, et} = agrupar(m);
      if (m === 'proceso') { P.fijar(Array.from({length: N}, (_, i) => NUBE[i])); correr(); return; }
      rotular(et, MODOS[m].fuertes);
      P.ir(metas, {dur: 900, paso: 1.2});
    }
    elegir($('#flujo-modos'), ver);
    alCambiarAncho(marco, () => {
      P.w = 0; P.medir(); nubes(); ubicarPuertas();
      const {metas, et} = agrupar(modo);
      P.alCuadro = null; rotular(et, MODOS[modo].fuertes, !corrido);
      if (corrido) { avance = 1; trazar(rutasDe(agrupar('proceso').metas)); }
      P.fijar(corrido ? metas : NUBE);
    });
    new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting && !corrido) { ob.disconnect(); correr(); } }), {threshold: .35}).observe(lienzo);

    /* Lector de quejas */
    let textos = window.QUEJAS_TEXTOS, pide = null;
    function traerTextos() {
      if (textos) return Promise.resolve();
      return pide = pide || new Promise(ok => { const s = document.createElement('script'); s.src = 'datos/quejas-textos.js'; s.onload = () => { textos = window.QUEJAS_TEXTOS; ok(); }; s.onerror = ok; document.head.append(s); });
    }
    const POR = {App: 'por la aplicación', 'Página web': 'por la página web', 'Correo electrónico': 'por correo electrónico', Oficina: 'en una oficina', Superfinanciera: 'por la Superfinanciera'};
    const punto = e => { const r = lienzo.getBoundingClientRect(); return P.cerca(e.clientX - r.left, e.clientY - r.top, e.pointerType === 'touch' ? 22 : 12); };
    const cerrar = () => { lector.hidden = true; P.sobre = -1; if (!P.vivo && P.p.length) P.pintar(); };
    lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !lector.hidden) return; const i = punto(e); if (i !== P.sobre) { P.sobre = i; if (!P.vivo) P.pintar(); } });
    lienzo.addEventListener('pointerleave', () => { if (lector.hidden && P.sobre >= 0) { P.sobre = -1; if (!P.vivo) P.pintar(); } });
    lienzo.addEventListener('click', e => {
      const i = punto(e); if (i < 0) return cerrar();
      const f = Q.filas[i], c = Q.campos, min = s => s.charAt(0).toLowerCase() + s.slice(1);
      P.sobre = i; if (!P.vivo) P.pintar();
      $('.lector__ficha', lector).textContent = f[6]
        ? `Queja ${i + 1}, recibida ${POR[c.canal[f[2]]]}. ${c.producto[f[3]]}, ${min(c.motivo[f[1]])}. Se asigna a ${c.area[f[0]]}, con ${f[5]} días hábiles para responder.`
        : `Queja ${i + 1}, uno de los tres casos por corregir. La IA la interpretó como cobro de comisiones; se trataba de una transacción no reconocida.`;
      $('.lector__texto', lector).textContent = textos ? textos[i] : 'Cargando el texto…';
      lector.hidden = false;
      traerTextos().then(() => { if (P.sobre === i) $('.lector__texto', lector).textContent = textos ? textos[i] : 'No fue posible cargar el texto. Puede consultarlo en el repositorio del proyecto.'; });
    });
    $('button', lector).addEventListener('click', cerrar);
  });

  /* ---------- Pestañas de proyectos ---------- */
  bloque('pestañas', () => {
    const lista = $('.pestanas__lista'), tabs = $$('[role="tab"]', lista);
    const activar = (t, foco) => {
      tabs.forEach(x => { const si = x === t; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).classList.toggle('visible', si); });
      lista.scrollTo({left: t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth'});
      if (foco) t.focus({preventScroll: true});
    };
    lista.addEventListener('click', e => { const t = e.target.closest('[role="tab"]'); if (t) activar(t); });
    lista.addEventListener('keydown', e => {
      const paso = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!paso) return;
      e.preventDefault(); activar(tabs[(tabs.indexOf(document.activeElement) + paso + tabs.length) % tabs.length], true);
    });
    activar(tabs[0]);
  });

  /* ---------- Fraude: alertas y fraudes hallados ---------- */
  bloque('fraude', () => {
    const D = window.PROYECTOS.fraude, P = new Puntos($('#fraude-lienzo')), rango = $('#fraude-alertas'), grupo = $('#fraude-metodo');
    let metodo = 'modelo';
    const neto = f => f[3] * D.exito.toma + f[4] * D.exito.estafa - (f[0] + f[1]) * D.costo;
    function dibujar(dur = 650) {
      if (!P.c.clientWidth) return;
      const f = metodo === 'reglas' ? D.reglas : D.modelo[+rango.value], [n, falsas, hallados] = f;
      P.medir(P.c.clientWidth < 520 ? 214 : 158);
      const {paso, filas} = rejilla(n, P.w, P.h, 18);
      const metas = [];
      for (let i = 0; i < n; i++) metas.push({x: (Math.floor(i / filas) + .5) * paso, y: (i % filas + .5) * paso, r: paso * .37, c: i < hallados ? COLOR.laca : COLOR.falsa});
      P.ir(metas, {dur});
      $('#fraude-n').textContent = miles(n);
      $('#fraude-hallados').textContent = `${hallados} de ${D.total}`;
      $('#fraude-falsas').textContent = miles(falsas);
      $('#fraude-ahorro').textContent = `$${decimal(neto(f))} M`;
    }
    const marcar = v => { metodo = v; $$('button', grupo).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
    elegir(grupo, v => { metodo = v; if (v === 'reglas') rango.value = 14; dibujar(800); });
    rango.addEventListener('input', () => { marcar('modelo'); dibujar(260); });
    alCambiarAncho(P.c, () => dibujar(1));
  });

  /* ---------- Insolvencia: quiebras encontradas según lo que el equipo alcanza a revisar ---------- */
  bloque('insolvencia', () => {
    const D = window.PROYECTOS.insolvencia, P = new Puntos($('#insolvencia-lienzo')), rango = $('#insolvencia-parte');
    let metodo = 'modelo';
    function dibujar(dur = 650) {
      if (!P.c.clientWidth) return;
      const k = +rango.value - 1, halladas = D[metodo][k];
      P.medir(P.c.clientWidth < 520 ? 214 : 158);
      const {paso, filas} = rejilla(D.total, P.w, P.h, 18), metas = [];
      for (let i = 0; i < D.total; i++) metas.push({x: (Math.floor(i / filas) + .5) * paso, y: (i % filas + .5) * paso, r: paso * .37, c: i < halladas ? COLOR.laca : COLOR.falsa});
      P.ir(metas, {dur});
      $('#insolvencia-n').textContent = `${k + 1}\u00a0%`;
      $('#insolvencia-halladas').textContent = `${halladas} de ${D.total}`;
      $('#insolvencia-revisiones').textContent = miles(D.revisiones[k]);
      $('#insolvencia-costo').textContent = decimal(D.revisiones[k] / Math.max(1, halladas));
    }
    elegir($('#insolvencia-metodo'), v => { metodo = v; dibujar(800); });
    rango.addEventListener('input', () => dibujar(260));
    alCambiarAncho(P.c, () => dibujar(1));
  });

  /* ---------- Lili: tres versiones con los mismos casos ---------- */
  bloque('lili', () => {
    const G = [['Pedidos precisos', 25, [25, 25, 25]], ['El mismo pedido, en otras palabras', 25, [13, 25, 25]], ['Conversaciones de varios mensajes', 9, [6, 8, 9]]];
    const NOTA = ['La versión sin IA pierde precisión cuando la persona expresa el pedido con otras palabras.', 'Un solo agente interpreta todos los pedidos y deja sin resolver una conversación.', 'El equipo interpreta todos los pedidos y resuelve las nueve conversaciones.'];
    const caja = $('#lili-casos');
    caja.innerHTML = G.map(([t, n]) => `<div><p><b></b>${t}</p><div class="${n < 10 ? 'corto' : ''}">${'<i></i>'.repeat(n)}</div></div>`).join('');
    const ver = v => {
      [...caja.children].forEach((d, k) => { const si = G[k][2][v]; $('b', d).textContent = `${si} de ${G[k][1]}`; $$('i', d).forEach((x, j) => x.classList.toggle('si', j < si)); });
      $('#lili-aciertos').textContent = `${window.PROYECTOS.lili.aciertos[v]} de 59`; $('#lili-nota').textContent = NOTA[v];
    };
    elegir($('#lili-version'), v => ver(+v)); ver(2);
  });

  /* ---------- Bodega: tres preguntas ---------- */
  bloque('bodega', () => {
    const B = window.PROYECTOS.bodega, caja = $('#bodega-barras'), nota = $('#bodega-nota');
    const barras = (filas, max, valor) => filas.map(([n, v, m]) => `<div class="${m ? 'marca' : ''}"><span>${n}</span><span class="via"><i style="width:${(v / max * 78).toFixed(1)}%"></i><b>${valor(v)}</b></span></div>`).join('');
    const VISTA = {
      origen: () => [B.origen.map(([n, v], k) => `<div class="${k === B.origen.length - 1 ? 'resto' : ''}"><span>${n}</span><span class="puntos">${'<i></i>'.repeat(v)}</span></div>`).join(''), 'Cada punto representa un millón de toneladas. Cinco departamentos originan el 59,4 % de la carga; el Valle del Cauca ocupa el primer lugar por el puerto de Buenaventura.'],
      espera: () => [barras(B.espera, 26.25, v => decimal(v) + ' %'), 'Proporción del viaje destinada a esperar el cargue y el descargue. En la ruta de Arauca a Casanare es casi siete veces el promedio.'],
      flete: () => [barras(B.flete, 574, v => '$' + v), 'Costo de transportar una tonelada un kilómetro. En los viajes de más de 900 km equivale al 29 % del costo en los trayectos cortos.']
    };
    const ver = v => { const [h, t] = VISTA[v](); caja.innerHTML = h; nota.textContent = t; };
    elegir($('#bodega-vista'), ver); ver('origen');
  });

  /* ---------- Mesa ejecutiva: el informe más reciente, o la copia guardada ---------- */
  bloque('mesa', () => {
    const lista = $('#mesa-areas'), fecha = $('#mesa-fecha');
    const poner = ({fecha: f, areas}) => {
      fecha.textContent = `Informe del ${f}`;
      lista.replaceChildren(...areas.map(([area, titular]) => {
        const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
        li.innerHTML = '<svg aria-hidden="true"><use href="#s-ia"/></svg>'; b.textContent = area; s.textContent = titular; li.append(b, s); return li;
      }));
    };
    poner(window.PROYECTOS.mesa);
    const leer = async url => {
      const r = await fetch(url, {cache: 'no-cache'}); if (!r.ok) throw new Error(r.status);
      const d = new DOMParser().parseFromString(await r.text(), 'text/html');
      const f = ($('h1 + p', d)?.textContent || '').split('·').pop().trim();
      const areas = $$('h3', d).map(h => [h.textContent.trim(), h.nextElementSibling?.querySelector('strong')?.textContent.trim()]).filter(a => a[1]);
      if (!/\d{4}$/.test(f) || areas.length < 3) throw new Error('formato');
      return {fecha: f, areas: areas.slice(0, 6)};
    };
    const traer = async () => {
      for (const u of ['https://jdpachon9.github.io/mesa-ejecutiva/', '/mesa-ejecutiva/']) {
        try { poner(await leer(u)); return; } catch (e) { /* queda la copia guardada */ }
      }
    };
    if (location.protocol.startsWith('http')) new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); traer(); } }, {rootMargin: '600px'}).observe($('#proyectos'));
  });

  /* ---------- PriceX: ventas necesarias para pagar una caída ---------- */
  bloque('caída', () => {
    const P = new Puntos($('#caida-lienzo')), rango = $('#caida-min');
    const POR_MINUTO = 1000000, COMISION = 15000;
    function dibujar(dur = 420) {
      if (!P.c.clientWidth) return;
      const m = +rango.value, n = Math.round(m * POR_MINUTO / COMISION);
      P.medir(P.c.clientWidth < 420 ? 200 : 188);
      const {paso, filas} = rejilla(Math.round(10 * POR_MINUTO / COMISION), P.w, P.h), metas = [];
      for (let i = 0; i < n; i++) metas.push({x: (Math.floor(i / filas) + .5) * paso, y: (i % filas + .5) * paso, r: paso * .36, c: COLOR.dato});
      P.ir(metas, {dur});
      $('#caida-m').textContent = m === 1 ? '1 minuto' : `${m} minutos`; $('#caida-v').textContent = `${n} ventas`;
    }
    rango.addEventListener('input', () => dibujar());
    alCambiarAncho(P.c, () => dibujar(1));
  });

  /* ---------- Experiencia: filtro por sector ---------- */
  bloque('experiencia', () => {
    const filas = $$('#crono details'), abiertaAlInicio = filas.map(d => d.open);
    elegir($('#exp-filtro'), v => filas.forEach((d, i) => { const si = !v || d.dataset.s.split(' ').includes(v); d.classList.toggle('fuera', !si); d.open = v ? si : abiertaAlInicio[i]; }));
  });

  /* ---------- Entrevista: si el video no carga, enlace a la página del caso ---------- */
  bloque('entrevista', () => {
    const v = $('#entrevista');
    $('source', v).addEventListener('error', () => {
      const a = document.createElement('a'), i = new Image(1280, 720);
      a.href = 'https://jdpachon9.github.io/pricex-tecompro/#entrevista'; a.target = '_blank'; a.rel = 'noopener';
      i.src = v.poster; i.alt = 'Ver la entrevista en la página de PriceX y Tecompro.co'; a.append(i); v.replaceWith(a);
    });
  });

  /* ---------- Escritos ---------- */
  bloque('escritos', () => {
    const E = window.ESCRITOS || []; if (!E.length) return;
    $('#escritos').hidden = false;
    const nav = document.createElement('a'); nav.href = '#escritos'; nav.textContent = 'Escritos'; $('#menu a[href="#asesor"]').before(nav);
    $('#escritos-lista').replaceChildren(...E.map((e, i) => {
      const d = document.createElement('details'), s = document.createElement('summary'), f = document.createElement('span');
      s.textContent = e.titulo; f.textContent = [e.tema, e.fecha].filter(Boolean).join(', '); s.append(f); d.append(s); d.open = i === 0;
      e.texto.trim().split(/\n\s*\n/).forEach(t => { const p = document.createElement('p'); p.textContent = t.trim(); d.append(p); });
      return d;
    }));
  });
})();
