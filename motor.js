/* Motor de las figuras. Cada punto es un caso: aquí se dibuja, se mueve y se cuenta. Sin librerías.
   - Puntos: una figura que pasa de un estado a otro (agrupar, filtrar, repartir).
   - Escena: una figura que cuenta una historia mientras está a la vista y al final descansa. Se detiene con el botón de
     pausa.
   - contar y alVer: cifras que avanzan hasta su valor la primera vez que se ven.
   Con «reducir movimiento» activo en el equipo, y también al imprimir, todo aparece en su estado final. */
window.Motor = (function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let impresa = false;
  const enReposo = () => quieto || impresa;
  const miles = n => Math.round(n).toLocaleString('es-CO');
  const decimal = (n, d = 1) => n.toLocaleString('es-CO', {minimumFractionDigits: d, maximumFractionDigits: d});
  const mezcla = (a, b, t) => a + (b - a) * t;
  const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const azar = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const bloque = (nombre, f) => { try { f(); } catch (e) { console.error(nombre, e); } };
  /* Los colores se definen una sola vez, en estilos.css */
  const DE = {claro: 'claro', medio: 'claro-2', laca: 'laca', lacaTexto: 'laca-texto', dato: 'dato', tenue: 'dato-2', suave: 'dato-3', falsa: 'reposo', tinta: 'tinta', gris: 'gris'}, COLOR = {};
  function leerColores() {
    const hoja = getComputedStyle(document.documentElement);
    for (const k in DE) COLOR[k] = Object.assign(COLOR[k] || [], (hoja.getPropertyValue('--' + DE[k]).match(/[\da-f]{2}/gi) || ['80', '80', '80']).map(x => parseInt(x, 16)));
  }
  leerColores();
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const entre = (a, b, t) => [0, 1, 2].map(j => mezcla(a[j], b[j], t));

  function lienzo(o, w, h) {
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (o.w === w && o.h === h && o.d === d) return false;
    Object.assign(o, {w, h, d}); o.c.width = Math.round(w * d); o.c.height = Math.round(h * d);
    return true;
  }

  const figuras = new Set();
  class Puntos {
    constructor(c) { this.c = c; this.g = c.getContext('2d'); this.p = []; this.fondo = null; this.alCuadro = null; this.sobre = -1; }
    medir(alto) { if (alto) this.c.style.height = alto + 'px'; lienzo(this, this.c.clientWidth, alto || this.c.clientHeight); return this; }
    /* Lleva los puntos a sus metas. Los que sobran se apagan y los que faltan aparecen en su lugar. */
    ir(metas, {dur = 700, paso = 0} = {}) {
      const ahora = performance.now(), n = Math.max(metas.length, this.p.length);
      for (let i = 0; i < n; i++) {
        const m = metas[i], p = this.p[i];
        if (!p) this.p[i] = {x: m.x, y: m.y, r: m.r, c: m.c, a: 0, de: {x: m.x, y: m.y, r: m.r, c: m.c, a: 0}, a_: m};
        else { p.de = {x: p.x, y: p.y, r: p.r, c: p.c, a: p.a}; p.a_ = m || {...p.de, a: 0, r: p.r * .3}; p.ruta = null; }
        const q = this.p[i]; q.t0 = ahora + (quieto ? 0 : i * paso); q.dur = quieto ? 1 : dur; q.borde = m ? m.borde : 0; q.sale = !m;
      }
      this.mover();
    }
    /* Entrada: cada punto llega desde el lugar que indica «desde» hasta su meta. */
    llegar(metas, desde, op) { this.p = metas.map((m, i) => ({r: m.r, c: m.c, a: 0, ...desde(m, i)})); this.ir(metas, op); }
    /* Recorrido con paradas: cada punto trae su lista de {t, x, y, r, c}. */
    recorrer(rutas) { const t0 = performance.now(); this.p = rutas.map(r => ({...r[0], a: r[0].a ?? 1, ruta: r, t0, borde: r.borde})); this.mover(); }
    fijar(metas) { this.p = metas.map(m => ({a: 1, ...m})); this.pintar(); }
    mover() { figuras.add(this); if (impresa) return this.terminar(); if (!this.vivo) { this.vivo = true; requestAnimationFrame(() => this.cuadro()); } }
    cuadro() {
      const t = performance.now();
      let sigue = false;
      for (const p of this.p) {
        if (p.ruta) {
          const s = t - p.t0, R = p.ruta;
          let k = R.length - 1;
          while (k > 0 && R[k].t > s) k--;
          const a = R[k], b = R[k + 1];
          if (!b) { p.x = a.x; p.y = a.y; p.c = a.c; p.r = a.r; p.a = a.a ?? 1; p.ruta = null; continue; }
          sigue = true;
          const u = tramo(s, a.t, b.t), e = u * u * (3 - 2 * u);
          p.x = mezcla(a.x, b.x, R.vertical ? e : u); p.y = mezcla(a.y, b.y, R.vertical ? u : e); p.r = mezcla(a.r, b.r, u); p.c = u < .5 ? a.c : b.c; p.a = mezcla(a.a ?? 1, b.a ?? 1, u);
        } else if (p.a_) {
          const u = tramo(t, p.t0, p.t0 + p.dur), e = suave(u), d = p.de, m = p.a_;
          p.x = mezcla(d.x, m.x, e); p.y = mezcla(d.y, m.y, e); p.r = mezcla(d.r, m.r, e); p.a = mezcla(d.a, m.a ?? 1, e); p.c = entre(d.c, m.c, e);
          if (u < 1) sigue = true; else p.a_ = null;
        }
      }
      if (this.p.some(p => p.sale && !p.a_)) this.p = this.p.filter(p => !(p.sale && !p.a_));
      this.pintar();
      if (this.alCuadro) this.alCuadro(sigue);
      if (sigue) requestAnimationFrame(() => this.cuadro()); else this.vivo = false;
    }
    pintar() {
      const g = this.g;
      g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.w, this.h);
      if (this.fondo) this.fondo(g, this);
      let ult = '';
      this.p.forEach((p, i) => {
        const c = rgb(p.c, p.a);
        if (c !== ult) { g.fillStyle = c; ult = c; }
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.2832); g.fill();
        if ((p.borde && !p.ruta) || i === this.sobre) { g.lineWidth = 1.8; g.strokeStyle = i === this.sobre ? '#fff' : rgb(COLOR.laca); g.beginPath(); g.arc(p.x, p.y, p.r + 2.6, 0, 6.2832); g.stroke(); }
      });
    }
    /* Lleva la figura a su estado final sin recorrido */
    terminar() {
      this.p = this.p.filter(p => !p.sale);
      for (const p of this.p) { const m = p.ruta ? p.ruta[p.ruta.length - 1] : p.a_; if (m) Object.assign(p, {x: m.x, y: m.y, r: m.r, c: m.c, a: m.a ?? 1}); p.ruta = p.a_ = null; }
      if (this.alCuadro) this.alCuadro(false);
      this.pintar();
    }
    cerca(x, y, radio) {
      let mejor = -1, dist = radio * radio;
      this.p.forEach((p, i) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < dist) { dist = d; mejor = i; } });
      return mejor;
    }
  }

  /* ---------- Escenas ---------- */
  const escenas = new Set();
  let pausa = false;
  try { pausa = sessionStorage.getItem('pausa') === '1'; } catch (e) { /* sin memoria: se inicia en movimiento */ }
  class Escena {
    /* alto: número o función del ancho. preparar(w, h) devuelve las medidas. pintar(g, t, w, h, m) dibuja el segundo t
       y devuelve false cuando ya no queda nada por mover. reposo: el segundo que mejor resume la escena. hasta: el segundo
       en el que se queda quieta; se repite al volver a verla o al pasar el cursor. */
    constructor(c, {alto, preparar = () => ({}), pintar, reposo = 0, hasta = Infinity}) {
      Object.assign(this, {c, g: c.getContext('2d'), alto, preparar, pintar, reposo, hasta, t: 0, ve: false, vivo: false, fin: false});
      const una = hasta < Infinity, mitad = una ? .5 : 0;
      alCambiarAncho(c, () => this.ajustar());
      new IntersectionObserver(es => {
        const e = es[es.length - 1], antes = this.ve; this.ve = e.isIntersecting && e.intersectionRatio >= mitad;
        if (una && this.ve && !antes && this.fin) this.reiniciar(); else this.seguir();
      }, {threshold: [0, .5]}).observe(c);
      if (una) c.parentElement.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && this.fin && !pausa) this.reiniciar(); });
      escenas.add(this);
    }
    ajustar() {
      const w = this.c.clientWidth, h = typeof this.alto === 'function' ? this.alto(w) : this.alto || this.c.clientHeight;
      if (!w || !h) return;
      if (this.alto) this.c.style.height = h + 'px';
      lienzo(this, w, h); this.m = this.preparar(w, h); this.cuadro();
    }
    cuadro() {
      if (!this.m) return;
      const g = this.g; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.w, this.h); g.globalAlpha = 1;
      this.fin = this.pintar(g, enReposo() ? this.reposo : Math.min(this.t, this.hasta), this.w, this.h, this.m) === false || this.t >= this.hasta;
    }
    seguir() { if (this.vivo || !this.ve || quieto || pausa || this.fin) return; this.vivo = true; this.ant = performance.now(); requestAnimationFrame(() => this.paso()); }
    paso() {
      if (!this.ve || pausa) { this.vivo = false; return; }
      const a = performance.now(); this.t += Math.min(.05, (a - this.ant) / 1000); this.ant = a;
      this.cuadro();
      if (this.fin) this.vivo = false; else requestAnimationFrame(() => this.paso());
    }
    reiniciar() { this.t = 0; this.fin = false; if (quieto) this.cuadro(); else this.seguir(); }
  }
  const pausada = () => pausa;
  function pausar(si) { pausa = si; try { sessionStorage.setItem('pausa', si ? '1' : '0'); } catch (e) { /* igual */ } escenas.forEach(e => e.seguir()); }

  /* ---------- Utilidades ---------- */
  /* La mayor separación con la que n puntos caben en la caja, llenando por columnas */
  const rejilla = (n, w, h, tope = 99) => {
    let mejor = {paso: 0, filas: 1};
    for (let filas = 1; filas <= 60; filas++) { const paso = Math.min(h / filas, w / Math.ceil(n / filas), tope); if (paso > mejor.paso + .01) mejor = {paso, filas}; }
    return mejor;
  };
  function alCambiarAncho(el, f) { let w = 0; new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== w) { w = el.clientWidth; f(); } }).observe(el); }
  const elegir = (grupo, f) => grupo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', grupo).forEach(x => x.setAttribute('aria-pressed', x === b));
    f(b.dataset.v ?? b.dataset.modo, b);
  });
  /* Ejecuta f la primera vez que el elemento entra en pantalla, o al imprimir */
  function alVer(el, f, margen = '0px 0px -18% 0px') {
    let hecho = false;
    const ya = () => { if (hecho) return; hecho = true; ob.disconnect(); f(); };
    const ob = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) ya(); }, {rootMargin: margen});
    ob.observe(el); window.addEventListener('beforeprint', ya);
  }
  /* Lleva una cifra desde su valor actual hasta el nuevo */
  const enCurso = new Map();
  function contar(el, hasta, formato = miles, dur = 900) {
    const de = el.n_ ?? 0, turno = el.turno_ = (el.turno_ || 0) + 1, t0 = performance.now(), fin = () => { el.turno_++; el.n_ = hasta; el.textContent = formato(hasta); enCurso.delete(el); };
    if (enReposo() || dur < 60) return fin();
    enCurso.set(el, fin);
    (function paso() {
      if (turno !== el.turno_) return;
      const u = tramo(performance.now(), t0, t0 + dur); el.n_ = mezcla(de, hasta, 1 - Math.pow(1 - u, 3)); el.textContent = formato(el.n_);
      if (u < 1) requestAnimationFrame(paso); else enCurso.delete(el);
    })();
  }
  /* Este aviso se registra antes que los de alVer: las figuras que aún no se han visto nacen terminadas en la hoja */
  window.addEventListener('beforeprint', () => { impresa = true; enCurso.forEach(f => f()); figuras.forEach(p => p.terminar()); escenas.forEach(e => e.cuadro()); });
  window.addEventListener('afterprint', () => { impresa = false; escenas.forEach(e => { e.cuadro(); e.seguir(); }); });
  document.documentElement.classList.add('con-js');
  return {$, $$, quieto, enReposo, miles, decimal, mezcla, suave, tramo, azar, bloque, COLOR, leerColores, rgb, entre, Puntos, Escena, pausar, pausada, rejilla, alCambiarAncho, elegir, alVer, contar};
})();
