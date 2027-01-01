/* Comportamiento de la página. Cada bloque es independiente: si uno falla, los demás siguen.
   Las figuras se apoyan en motor.js; las que cuentan una historia propia están en escenas.js. */
(function () {
  'use strict';
  const {$, $$, quieto, miles, decimal, mezcla, azar, bloque, COLOR, rgb, Puntos, rejilla, alCambiarAncho, elegir, alVer, contar, pausar, pausada} = window.Motor;

  /* ---------- Menú y sección activa ---------- */
  bloque('menú', () => {
    const nav = $('#menu'), boton = $('.barra__menu');
    const abrir = si => { nav.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', si); boton.textContent = si ? 'Cerrar' : 'Menú'; };
    boton.addEventListener('click', () => abrir(!nav.classList.contains('abierto')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('abierto')) { abrir(false); boton.focus(); } });
    const barra = $('.barra'); let previo = scrollY;
    addEventListener('scroll', () => {
      if (Math.abs(scrollY - previo) < 8) return;
      barra.classList.toggle('sube', scrollY > previo && scrollY > 320 && !nav.classList.contains('abierto')); previo = scrollY;
    }, {passive: true});
    const enlaces = new Map($$('a[href^="#"]', nav).map(a => [a.hash.slice(1), a]));
    const ob = new IntersectionObserver(es => es.forEach(e => enlaces.get(e.target.id)?.classList.toggle('activa', e.isIntersecting)), {rootMargin: '-45% 0px -50% 0px'});
    enlaces.forEach((_, id) => { const s = document.getElementById(id); if (s) ob.observe(s); });
  });

  /* ---------- Portada: la frase se demuestra con tres casos y vuelve al reposo ----------
     El guion bajo une palabras que no deben separarse y los asteriscos marcan lo subrayado. */
  bloque('frase', () => {
    const BASE = 'problemas en_soluciones que_generan *valor*';
    const CASOS = [
      'un_cuello de_botella en *cuatro veces más* capacidad',
      'el_riesgo de_quiebra en_una alerta con *un_año de_ventaja*',
      'horas de_lectura en_un_informe ejecutivo *cada mañana*'
    ];
    const p = $('.portada__promesa'), base = $('.promesa', p);
    if (quieto) return;
    const armar = (frase, el) => {
      let dentro = el; el.textContent = '';
      ('Transformo ' + frase).split(' ').forEach((t, i) => {
        if (i) (t[0] === '*' ? el : dentro).append(' ');
        if (t[0] === '*') el.append(dentro = document.createElement('em'));
        const u = document.createElement('span'); u.className = 'promesa__p' + (i ? '' : ' promesa__verbo'); u.style.setProperty('--i', i);
        u.textContent = t.replace(/\*/g, '').replace(/_/g, '\u00a0'); dentro.append(u);
        if (t.endsWith('*')) dentro = el;
      });
      return el;
    };
    armar(BASE, base);
    const estados = [base, ...CASOS.map(f => { const el = document.createElement('span'); el.className = 'promesa promesa--caso'; el.setAttribute('aria-hidden', 'true'); return p.appendChild(armar(f, el)); })];
    let n = 0, reloj = 0;
    const poner = k => {
      if (k === n) return;
      const sale = estados[n]; sale.classList.replace('esta', 'sale'); setTimeout(() => sale.classList.remove('sale'), 280);
      estados[k].classList.remove('sale'); estados[k].classList.add('esta'); n = k;
    };
    const seguir = () => { reloj = setTimeout(() => {
      if (document.hidden) return seguir();
      poner(pausada() ? 0 : (n + 1) % estados.length); if (n) seguir();
    }, n ? 3400 : 2800); };
    new IntersectionObserver(([e]) => { clearTimeout(reloj); if (!e.isIntersecting) poner(0); else if (!pausada()) seguir(); }, {threshold: .5}).observe(p);
  });

  /* ---------- Portada: 300 quejas ---------- */
  bloque('quejas', () => {
    const Q = window.QUEJAS, marco = $('#flujo-marco'), lienzo = $('#flujo-lienzo'), etiquetas = $('#flujo-etiquetas'), hallazgo = $('#flujo-hallazgo');
    const lector = $('#flujo-lector'), P = new Puntos(lienzo), N = Q.filas.length;
    const al = azar(20261226);
    const ruido = Q.filas.map(() => [al(), al(), al()]);
    const orden = Q.filas.map((_, i) => i).map(i => [al(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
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
        g.strokeStyle = fuerte ? rgb(COLOR.laca, .17) : rgb(COLOR.claro, .1);
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          if (R.vertical) { const y = (a.y + b.y) / 2; g.bezierCurveTo(a.x, y, b.x, y, b.x, b.y); } else { const x = (a.x + b.x) / 2; g.bezierCurveTo(x, a.y, x, b.y, b.x, b.y); }
        }
        g.stroke();
        g.fillStyle = rgb(COLOR.medio, .4); g.beginPath(); g.arc(pts[0].x, pts[0].y, 1.5, 0, 6.2832); g.fill();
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

  /* ---------- Proyectos: pestañas en el computador; en el celular, cada proyecto se abre debajo de su resultado ---------- */
  bloque('proyectos', () => {
    const lista = $('.pestanas__lista'), caja = $('.pestanas__paneles'), tabs = $$('button', lista), cel = matchMedia('(max-width: 799px)');
    const panel = t => document.getElementById(t.getAttribute('aria-controls')), abierto = t => panel(t).classList.contains('visible');
    function activar(t, foco) {
      if (cel.matches) { panel(t).classList.add('visible'); t.setAttribute('aria-expanded', true); return; }
      tabs.forEach(x => { const si = x === t; x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; panel(x).classList.toggle('visible', si); });
      lista.scrollTo({left: t.offsetLeft - (lista.clientWidth - t.offsetWidth) / 2, behavior: quieto ? 'auto' : 'smooth'});
      if (foco) t.focus({preventScroll: true});
    }
    function acomodar() {
      const c = cel.matches, vista = tabs.find(abierto) || tabs[0];
      lista.toggleAttribute('role', !c); if (!c) lista.setAttribute('role', 'tablist');
      tabs.forEach(t => {
        const p = panel(t);
        if (c) { t.removeAttribute('role'); t.removeAttribute('aria-selected'); t.tabIndex = 0; t.setAttribute('aria-expanded', false); p.setAttribute('role', 'region'); p.classList.remove('visible'); t.after(p); }
        else { t.setAttribute('role', 'tab'); t.removeAttribute('aria-expanded'); p.setAttribute('role', 'tabpanel'); caja.append(p); }
      });
      if (!c) activar(vista);
    }
    lista.addEventListener('click', e => {
      const t = e.target.closest('.pestanas__lista > button'); if (!t) return;
      if (!cel.matches) { activar(t); const y = caja.getBoundingClientRect().top; if (y < 0) scrollBy({top: y - 100, behavior: quieto ? 'auto' : 'smooth'}); return; }
      const si = !abierto(t); panel(t).classList.toggle('visible', si); t.setAttribute('aria-expanded', si);
      if (si && t.getBoundingClientRect().top > innerHeight * .4) t.scrollIntoView({behavior: quieto ? 'auto' : 'smooth', block: 'start'});
    });
    lista.addEventListener('keydown', e => {
      const paso = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!paso || cel.matches || !tabs.includes(e.target)) return;
      e.preventDefault(); activar(tabs[(tabs.indexOf(e.target) + paso + tabs.length) % tabs.length], true);
    });
    acomodar(); cel.addEventListener('change', acomodar);
    /* Un enlace a un proyecto (#p-fraude) lo abre, al llegar a la página o desde cualquier parte de ella */
    if (location.hash === '#p-juan') history.replaceState(null, '', '#p-violeta'); // la calculadora de riesgo tenía antes esa dirección
    const de = hash => /^#p-/.test(hash) && tabs.find(t => panel(t).id === hash.slice(1)), pedido = de(location.hash);
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#p-"]'), t = a && de(a.hash); if (t) activar(t); });
    if (pedido) { activar(pedido); panel(pedido).scrollIntoView(); }
  });

  /* ---------- Lo que hago y los productos: en el celular son tarjetas que se deslizan, y unos puntos indican cuál se está viendo ---------- */
  bloque('tarjetas', () => [['.hago__tres', 'Lo que hago'], ['.vitrina', 'Productos que puede usar']].forEach(([cual, nombre]) => {
    const caja = $(cual), guia = document.createElement('div'), tarjetas = [...caja.children];
    guia.className = 'hago__guia'; guia.setAttribute('aria-hidden', 'true'); guia.innerHTML = '<i></i>'.repeat(tarjetas.length); caja.after(guia);
    const ob = new IntersectionObserver(es => es.forEach(e => guia.children[tarjetas.indexOf(e.target)].classList.toggle('si', e.isIntersecting)), {root: caja, threshold: .6});
    tarjetas.forEach(t => ob.observe(t));
    /* Lo que se desliza también se recorre con el teclado */
    const cel = matchMedia('(max-width: 799px)'), poner = () => ['tabindex', 'role', 'aria-label'].forEach((k, i) => cel.matches ? caja.setAttribute(k, ['0', 'group', nombre][i]) : caja.removeAttribute(k));
    poner(); cel.addEventListener('change', poner);
  }));

  /* ---------- Una cuadrícula de casos, con los hallados primero ---------- */
  function casos(P, n, hallados, {cupo = n, tope = 18, fuerte = COLOR.laca, suelto = COLOR.falsa} = {}) {
    P.medir(P.c.clientWidth < 520 ? 214 : 158);
    const {paso, filas} = rejilla(cupo, P.w, P.h, tope);
    return Array.from({length: n}, (_, i) => ({x: (Math.floor(i / filas) + .5) * paso, y: (i % filas + .5) * paso, r: paso * .37, c: i < hallados ? fuerte : suelto}));
  }
  /* La primera vez, los casos llegan en fila desde la izquierda; después, solo cambia lo que cambia. */
  function figura(P, dibujar, alto = () => P.c.clientWidth < 520 ? 214 : 158) {
    let vista = quieto;
    const entrada = metas => P.llegar(metas, () => ({x: -14, y: P.h * (.15 + .7 * Math.random()), c: COLOR.medio}), {dur: 900, paso: 1300 / metas.length});
    alCambiarAncho(P.c, () => vista ? dibujar(1) : P.medir(alto()));
    alVer(P.c, () => { vista = true; dibujar(quieto ? 1 : 1900, entrada); });
  }

  /* Un texto dentro de la figura */
  const rotulo = (g, t, x, y, {tam = 15, peso = 400, color = COLOR.gris, en = 'left'} = {}) => { g.font = `${peso} ${tam}px "Source Sans 3", "Helvetica Neue", Arial, sans-serif`; g.textAlign = en; g.fillStyle = rgb(color); g.fillText(t, x, y); };

  /* ---------- Fraude: alertas y fraudes hallados ---------- */
  bloque('fraude', () => {
    const D = window.PROYECTOS.fraude, P = new Puntos($('#fraude-lienzo')), rango = $('#fraude-alertas'), grupo = $('#fraude-metodo');
    let metodo = 'modelo';
    const neto = f => f[3] * D.exito.toma + f[4] * D.exito.estafa - (f[0] + f[1]) * D.costo;
    function dibujar(dur = 650, entrada) {
      if (!P.c.clientWidth) return;
      const f = metodo === 'reglas' ? D.reglas : D.modelo[+rango.value], [n, falsas, hallados] = f, metas = casos(P, n, hallados);
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      $('#fraude-n').textContent = miles(n);
      contar($('#fraude-hallados'), hallados, v => `${Math.round(v)} de ${D.total}`, dur);
      contar($('#fraude-falsas'), falsas, miles, dur);
      contar($('#fraude-ahorro'), neto(f), v => `$${decimal(v)} M`, dur);
    }
    const marcar = v => { metodo = v; $$('button', grupo).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
    elegir(grupo, v => { metodo = v; if (v === 'reglas') rango.value = 14; dibujar(800); });
    rango.addEventListener('input', () => { marcar('modelo'); dibujar(260); });
    figura(P, dibujar);
  });

  /* ---------- Insolvencia: quiebras encontradas según lo que el equipo alcanza a revisar ---------- */
  bloque('insolvencia', () => {
    const D = window.PROYECTOS.insolvencia, P = new Puntos($('#insolvencia-lienzo')), rango = $('#insolvencia-parte');
    let metodo = 'modelo';
    function dibujar(dur = 650, entrada) {
      if (!P.c.clientWidth) return;
      const k = +rango.value - 1, halladas = D[metodo][k], metas = casos(P, D.total, halladas);
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      $('#insolvencia-n').textContent = `${k + 1}\u00a0%`;
      contar($('#insolvencia-halladas'), halladas, v => `${Math.round(v)} de ${D.total}`, dur);
      contar($('#insolvencia-revisiones'), D.revisiones[k], miles, dur);
      contar($('#insolvencia-costo'), D.revisiones[k] / Math.max(1, halladas), decimal, dur);
    }
    elegir($('#insolvencia-metodo'), v => { metodo = v; dibujar(800); });
    rango.addEventListener('input', () => dibujar(260));
    figura(P, dibujar);
  });

  /* ---------- Siniestralidad: lo que cuesta cada grupo por cada $100.000 que paga, en miles de pesos ---------- */
  bloque('siniestralidad', () => {
    const D = window.PROYECTOS.siniestralidad, P = new Puntos($('#siniestralidad-lienzo'));
    const CADA = 5, FILA = 4, PIE = 50, puntos = v => Math.round(v / CADA), alto = () => P.c.clientWidth < 520 ? 178 : 258;
    const cupo = D.igual.map((v, i) => Math.max(puntos(v), puntos(D.riesgo[i]))), pisos = Math.ceil(Math.max(...cupo) / FILA);
    let tarifa = 'igual', de = D.igual.map(() => 0), hasta = D.igual, t0 = 0, dura = 1, paso = 1;
    const avance = () => quieto ? 1 : Math.min(1, (performance.now() - t0) / dura), valor = i => mezcla(de[i], hasta[i], 1 - Math.pow(1 - avance(), 3));
    P.fondo = g => {
      const base = P.h - PIE, ancho = P.w / hasta.length, y = base - 2 - 100 / CADA / FILA * paso;
      g.fillStyle = rgb(COLOR.falsa); g.fillRect(0, base, P.w, 1);
      g.strokeStyle = rgb(COLOR.tinta); g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(0, y); g.lineTo(P.w, y); g.stroke(); g.setLineDash([]);
      hasta.forEach((_, i) => { const v = valor(i); rotulo(g, miles(v), (i + .5) * ancho, base + 18, {tam: 15, peso: 600, color: v > 100.5 ? COLOR.lacaTexto : COLOR.tinta, en: 'center'}); });
      rotulo(g, 'Menor riesgo', 0, P.h - 7); rotulo(g, 'Mayor riesgo', P.w, P.h - 7, {en: 'right'});
    };
    function dibujar(dur = 900, entrada) {
      if (!P.c.clientWidth) return;
      P.medir(alto());
      const ancho = P.w / hasta.length, base = P.h - PIE;
      paso = Math.min((base - 6) / pisos, (ancho - 5) / FILA); de = de.map((_, i) => valor(i)); hasta = D[tarifa]; t0 = performance.now(); dura = dur;
      /* Cada grupo conserva sus puntos: los que sobran se apagan en su lugar */
      const metas = cupo.flatMap((n, i) => Array.from({length: n}, (_, j) => ({x: (i + .5) * ancho + (j % FILA - (FILA - 1) / 2) * paso, y: base - 2 - (Math.floor(j / FILA) + .5) * paso, r: paso * .4, a: j < puntos(hasta[i]) ? 1 : 0, c: j < 100 / CADA ? COLOR.dato : COLOR.laca})));
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      [['menor', 0], ['mayor', hasta.length - 1]].forEach(([k, i]) => contar($('#siniestralidad-' + k), hasta[i], v => '$' + miles(Math.round(v) * 1000), dur));
    }
    elegir($('#siniestralidad-tarifa'), v => { tarifa = v; dibujar(); });
    figura(P, dibujar, alto);
  });

  /* ---------- Anomalías: ataques conocidos y nuevos que detecta cada modelo con el mismo margen de falsas alarmas ---------- */
  bloque('anomalias', () => {
    const D = window.PROYECTOS.anomalias, rango = $('#anomalias-margen'), caja = $('#anomalias-casos');
    const NOTA = {ataques: 'Reconoce lo que ya vio. Con pocas falsas alarmas, los ataques nuevos pasan casi inadvertidos.', normal: 'No conoce ningún ataque: alerta sobre todo lo que se aparta del tráfico habitual.', ambos: 'Los dos modelos se reparten el mismo margen de falsas alarmas.'};
    let modelo = 'normal';
    caja.innerHTML = ['Ataques conocidos', 'Ataques nuevos'].map(t => `<div><p><b></b>${t}</p><div>${Array.from({length: 100}, (_, j) => `<i style="--n:${j}"></i>`).join('')}</div></div>`).join('');
    const ver = (dur = 600) => {
      const [conocidos, nuevos, falsas] = D[modelo][Math.round((rango.value - 1) * 2)];
      [conocidos, nuevos].forEach((si, k) => { const d = caja.children[k]; contar($('b', d), si, v => `${Math.round(v)} de 100`, dur); $$('i', d).forEach((x, j) => x.classList.toggle('si', j < si)); });
      contar($('#anomalias-falsas'), falsas, miles, dur); $('#anomalias-n').textContent = `${(+rango.value).toLocaleString('es-CO')}\u00a0%`; $('#anomalias-nota').textContent = NOTA[modelo];
    };
    elegir($('#anomalias-modelo'), v => { modelo = v; ver(); });
    rango.addEventListener('input', () => ver(200)); alVer(caja, () => ver(1100));
  });

  /* ---------- Violeta: el riesgo de un conductor, con el mismo cálculo de su chat ---------- */
  bloque('riesgo', () => {
    const D = window.PROYECTOS.riesgo, P = new Puntos($('#riesgo-lienzo')), edad = $('#riesgo-edad'), anios = $('#riesgo-anios');
    let zona = 'grande', reciente = false, guardado = anios.value;
    const factor = (tabla, v) => tabla.find(([tope]) => v <= tope)[1];
    function dibujar(dur = 500, entrada) {
      if (!P.c.clientWidth) return;
      const partes = [['el historial', reciente ? D.reciente : factor(D.historial, +anios.value)], ['la edad', factor(D.edad, +edad.value)], ['el lugar donde circula', D.zona[zona]]];
      const siniestros = partes.reduce((f, [, x]) => f * x, D.base), n = Math.round((1 - Math.exp(-siniestros)) * 100), metas = casos(P, 100, n, {tope: 40});
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      $('#riesgo-edad-n').textContent = `${edad.value} años`; $('#riesgo-anios-n').textContent = anios.value;
      contar($('#riesgo-casos'), n, v => `${Math.round(v)} de 100`, dur); contar($('#riesgo-veces'), siniestros / D.promedio, v => '×' + decimal(v), dur);
      const pesan = partes.filter(([, x]) => Math.abs(Math.log(x)) > .05).sort((a, b) => Math.abs(Math.log(b[1])) - Math.abs(Math.log(a[1]))).map(([t, x]) => `${t} (×${decimal(x, 2)})`);
      $('#riesgo-nota').textContent = pesan.length ? `Lo que más influye: ${pesan.join(', ').replace(/, ([^,(]*\([^)]*\))$/, ' y $1')}.` : 'Ninguna característica se aleja mucho de la referencia del modelo.';
    }
    /* Nadie puede llevar más años asegurado que los que tiene desde los 18 */
    const tope = () => Math.min(20, edad.value - 18);
    edad.addEventListener('input', () => { if (+anios.value > tope()) anios.value = tope(); anios.max = tope(); dibujar(260); });
    anios.addEventListener('input', () => dibujar(260));
    elegir($('#riesgo-zona'), v => { zona = v; dibujar(); });
    /* Con un siniestro reciente, los años sin siniestros vuelven a cero */
    elegir($('#riesgo-reciente'), v => {
      if ((v === 'si') === reciente) return;
      reciente = v === 'si'; anios.disabled = reciente;
      if (reciente) { guardado = anios.value; anios.value = 0; } else anios.value = Math.min(guardado, tope());
      dibujar();
    });
    figura(P, dibujar);
  });

  /* ---------- Promesa de entrega: qué tan cerca de la fecha prometida llega cada pedido ---------- */
  bloque('promesa', () => {
    const D = window.PROYECTOS.promesa, P = new Puntos($('#promesa-lienzo')), rango = $('#promesa-dias'), grupo = $('#promesa-metodo');
    const DIAS = D.tienda[2].length, PIE = 28, TECHO = 26, PILA = Math.max(...[D.tienda, ...D.modelo].map(f => Math.max(...f[2]))), alto = () => P.c.clientWidth < 520 ? 226 : 290;
    const x = dia => (dia - D.desde + .5) * P.w / DIAS, parecida = D.modelo.reduce((m, f, i) => Math.abs(f[0] - D.tienda[0]) < Math.abs(D.modelo[m][0] - D.tienda[0]) ? i : m, 0);
    let metodo = 'modelo', guardado = rango.value;
    P.fondo = g => {
      const base = P.h - PIE, hoy = x(.5);
      g.fillStyle = rgb(COLOR.falsa); g.fillRect(0, base, P.w, 1);
      g.strokeStyle = rgb(COLOR.tinta); g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(hoy, 4); g.lineTo(hoy, base); g.stroke(); g.setLineDash([]);
      rotulo(g, 'Fecha prometida', hoy - 9, 16, {color: COLOR.tinta, peso: 600, en: 'right'}); rotulo(g, 'Tarde', hoy + 9, 16, {color: COLOR.lacaTexto, peso: 600});
      rotulo(g, '30 días antes', x(-30), P.h - 7, {en: 'center'}); [-20, -10].forEach(d => rotulo(g, -d, x(d), P.h - 7, {en: 'center'}));
      if (P.w < 520) rotulo(g, 10, x(10), P.h - 7, {en: 'center'}); else rotulo(g, '10 días después', P.w, P.h - 7, {en: 'right'});
    };
    function dibujar(dur = 700, entrada) {
      if (!P.c.clientWidth) return;
      P.medir(alto());
      const [dias, tiempo, pedidos] = metodo === 'tienda' ? D.tienda : D.modelo[+rango.value], base = P.h - PIE, paso = Math.min(P.w / DIAS, (base - TECHO) / PILA);
      const metas = pedidos.flatMap((n, i) => Array.from({length: n}, (_, k) => ({x: x(D.desde + i), y: base - 2 - (k + .5) * paso, r: paso * .42, c: D.desde + i > 0 ? COLOR.laca : COLOR.dato})));
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      contar($('#promesa-n'), dias, decimal, dur); contar($('#promesa-tiempo'), tiempo, v => `${decimal(v)}\u00a0%`, dur); contar($('#promesa-antes'), dias - D.reales, v => `${decimal(v)} días`, dur);
    }
    const marcar = v => { metodo = v; $$('button', grupo).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
    elegir(grupo, v => { if (v === metodo) return; metodo = v; if (v === 'tienda') { guardado = rango.value; rango.value = parecida; } else rango.value = guardado; dibujar(900); });
    rango.addEventListener('input', () => { marcar('modelo'); dibujar(260); });
    figura(P, dibujar, alto);
  });

  /* ---------- Lili: tres versiones con los mismos casos ---------- */
  bloque('lili', () => {
    const G = [['Pedidos precisos', 25, [25, 25, 25]], ['El mismo pedido, en otras palabras', 25, [13, 25, 25]], ['Conversaciones de varios mensajes', 9, [6, 8, 9]]];
    const NOTA = ['La versión sin IA pierde precisión cuando la persona expresa el pedido con otras palabras.', 'Un solo agente interpreta todos los pedidos y deja sin resolver una conversación.', 'El equipo interpreta todos los pedidos y resuelve las nueve conversaciones.'];
    const caja = $('#lili-casos');
    caja.innerHTML = G.map(([t, n]) => `<div><p><b></b>${t}</p><div class="${n < 10 ? 'corto' : ''}">${Array.from({length: n}, (_, j) => `<i style="--n:${j}"></i>`).join('')}</div></div>`).join('');
    const ver = (v, dur = 700) => {
      [...caja.children].forEach((d, k) => { const si = G[k][2][v]; contar($('b', d), si, x => `${Math.round(x)} de ${G[k][1]}`, dur); $$('i', d).forEach((x, j) => x.classList.toggle('si', j < si)); });
      contar($('#lili-aciertos'), window.PROYECTOS.lili.aciertos[v], x => `${Math.round(x)} de 59`, dur); $('#lili-nota').textContent = NOTA[v];
    };
    elegir($('#lili-version'), v => ver(+v)); alVer(caja, () => ver(2, 1100));
  });

  /* ---------- Invitación al informe del día ---------- */
  bloque('invitación', () => {
    const D = window.Diario, foto = $('#hoy-hoja img'), pdf = $('#hoy-pdf');
    async function poner(e, propia) {
      const f = D.fecha(e.fecha), hoy = D.hoy() === e.fecha;
      const imagen = new Image(); imagen.src = propia ? e.portada : D.BASE + e.portada; try { await imagen.decode(); } catch (x) { if (!propia) return; }
      foto.src = imagen.src;
      $('#hoy-fecha').textContent = `Informe diario, ${f.semana} ${f.dia} de ${f.mes}`;
      $('#hoy-titular').textContent = e.principal.replace(/\$ (?=\d)/g, '$\u00a0'); $('span', $('#hoy-leer')).textContent = hoy ? 'Leer el informe de hoy' : 'Leer el informe';
      pdf.href = D.pdf(e.fecha); pdf.dataset.descarga = e.fecha;
    }
    poner(window.PROYECTOS.mesa, true);
    if (location.protocol.startsWith('http')) D.recientes().then(x => x[0] && poner(x[0])).catch(() => { /* queda la copia guardada */ });
  });

  /* ---------- Mesa ejecutiva: el periódico del día y las ediciones recientes ---------- */
  bloque('mesa', () => {
    const D = window.Diario, lista = $('#mesa-areas'), hoja = $('#diario-hoja'), foto = $('img', hoja), dias = $('#diario-dias'), pdf = $('#diario-pdf'), lectura = hoja.getAttribute('href');
    let ediciones = [], pedida = '';
    async function poner(e, propia) {
      const f = D.fecha(e.fecha); pedida = e.fecha;
      /* La portada nueva se carga antes de pasar la hoja */
      const imagen = new Image(); imagen.src = propia ? e.portada : D.BASE + e.portada; try { await imagen.decode(); } catch (x) { if (!propia) return; }
      if (pedida !== e.fecha) return;
      foto.src = imagen.src; foto.alt = `Portada de la edición del ${f.larga}: ${e.principal}`;
      $('#mesa-fecha').textContent = `Edición n.º ${e.numero}, ${f.larga}`;
      hoja.href = $('#diario-leer').href = `${lectura}#${e.fecha}`; pdf.href = D.pdf(e.fecha); pdf.dataset.descarga = e.fecha;
      lista.replaceChildren(...e.areas.map(([area, titular, elegida]) => {
        const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
        li.classList.toggle('elegida', !!elegida); li.classList.toggle('vacia', !titular);
        li.innerHTML = '<svg aria-hidden="true"><use href="#s-ia"/></svg>'; b.textContent = area; s.textContent = titular || 'Sin novedades relevantes en la fecha.'; li.append(b, s); return li;
      }));
      $$('button', dias).forEach(b => b.setAttribute('aria-pressed', b.value === e.fecha));
      document.dispatchEvent(new Event('mesa'));
    }
    poner(window.PROYECTOS.mesa, true);
    dias.addEventListener('click', e => {
      const b = e.target.closest('button'), x = b && ediciones.find(y => y.fecha === b.value); if (!x || x.fecha === pedida) return;
      hoja.classList.remove('pasa'); lista.classList.remove('visto'); poner(x).then(() => { void hoja.offsetWidth; hoja.classList.add('pasa'); lista.classList.add('visto'); });
    });
    const traer = async () => {
      try { ediciones = (await D.recientes()).slice(0, 6); } catch (e) { return; /* queda la copia guardada */ }
      if (!ediciones.length) return;
      dias.hidden = false;
      dias.replaceChildren(...ediciones.map(x => {
        const f = D.fecha(x.fecha), b = document.createElement('button'), s = document.createElement('small');
        b.type = 'button'; b.value = x.fecha; s.textContent = f.semana.slice(0, 3); b.append(s, String(f.dia)); b.setAttribute('aria-label', `Edición del ${f.larga}`); return b;
      }));
      poner(ediciones[0]);
    };
    if (location.protocol.startsWith('http')) new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); traer(); } }, {rootMargin: '600px'}).observe($('#proyectos'));
  });

  /* ---------- Productos: el tablero se completa al verlo, y un enlace a una fila (#n-quilate) la abre ---------- */
  bloque('productos', () => {
    const tablero = $('#tablero'), filas = $$('.fila', tablero), abrir = hash => { const f = filas.find(d => '#' + d.id === hash); if (f) f.open = true; return f; };
    alVer(tablero, () => tablero.classList.add('visto'));
    const pedida = abrir(location.hash); if (pedida) pedida.scrollIntoView();
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#n-"]'); if (a) abrir(a.hash); });
    let antes = []; addEventListener('beforeprint', () => { antes = filas.map(d => d.open); filas.forEach(d => { d.open = true; }); }); addEventListener('afterprint', () => filas.forEach((d, i) => { d.open = antes[i]; }));
  });

  /* ---------- PriceX: ventas necesarias para pagar una caída ---------- */
  bloque('caída', () => {
    const P = new Puntos($('#caida-lienzo')), rango = $('#caida-min');
    const POR_MINUTO = 1000000, COMISION = 15000;
    function dibujar(dur = 420, entrada) {
      if (!P.c.clientWidth) return;
      const m = +rango.value, n = Math.round(m * POR_MINUTO / COMISION), metas = casos(P, n, 0, {cupo: Math.round(10 * POR_MINUTO / COMISION), tope: 99, suelto: COLOR.dato});
      if (entrada) entrada(metas); else P.ir(metas, {dur});
      $('#caida-m').textContent = m === 1 ? '1 minuto' : `${m} minutos`; contar($('#caida-v'), n, v => `${Math.round(v)} ventas`, dur);
    }
    rango.addEventListener('input', () => dibujar());
    figura(P, dibujar);
  });

  /* ---------- Experiencia: filtro por sector ---------- */
  bloque('experiencia', () => {
    const filas = $$('#crono details'), abiertaAlInicio = filas.map(d => d.open);
    alVer($('#crono'), () => $('#crono').classList.add('visto'), '0px 0px -25% 0px');
    elegir($('#exp-filtro'), v => filas.forEach((d, i) => { const si = !v || d.dataset.s.split(' ').includes(v); d.classList.toggle('fuera', !si); d.open = v ? si : abiertaAlInicio[i]; }));
  });

  /* ---------- Conocimientos: cada punto aparece con su evidencia ---------- */
  bloque('conocimientos', () => $$('.matriz tbody').forEach((t, k) => {
    $$('td', t).forEach((td, i) => td.style.setProperty('--n', Math.floor(i / 6) + i % 6));
    alVer(t, () => t.classList.add('visto'));
  }));

  /* ---------- Pausa: detiene las escenas que se repiten ---------- */
  bloque('pausa', () => {
    const botones = $$('[data-pausa]');
    if (quieto) { botones.forEach(b => { b.hidden = true; }); return; }
    const poner = () => botones.forEach(b => { b.setAttribute('aria-pressed', pausada()); $('span', b).textContent = pausada() ? 'Reanudar animaciones' : 'Pausar animaciones'; });
    botones.forEach(b => b.addEventListener('click', () => { pausar(!pausada()); poner(); })); poner();
  });

  /* ---------- Ficha del negocio: en el celular empieza cerrada y se abre cuando la conversación trae una cifra ---------- */
  bloque('ficha', () => {
    const f = $('#ficha-caja'), cel = matchMedia('(max-width: 1019px)');
    if (cel.matches) f.open = false;
    $('summary', f).addEventListener('click', e => { if (!cel.matches) e.preventDefault(); });
    cel.addEventListener('change', () => { if (!cel.matches) f.open = true; });
    new MutationObserver(() => { if ($('.puntitos', f) || $('b', $('#ficha-resultado'))) f.open = true; }).observe($('#ficha-resultado'), {childList: true});
  });

  /* ---------- Escritos: la sección aparece cuando datos/escritos.js tiene al menos uno ---------- */
  bloque('escritos', () => {
    const E = window.ESCRITOS || []; if (!E.length) return;
    const s = document.createElement('section'); s.className = 'escritos'; s.id = 'escritos';
    s.innerHTML = '<div class="ancho"><h2>Escritos</h2><div></div></div>'; $('#asesor').before(s);
    const nav = document.createElement('a'); nav.href = '#escritos'; nav.textContent = 'Escritos'; $('#menu a[href="mesa/"]').after(nav);
    $('div div', s).replaceChildren(...E.map((e, i) => {
      const d = document.createElement('details'), t = document.createElement('summary'), f = document.createElement('span');
      t.textContent = e.titulo; f.textContent = [e.tema, e.fecha].filter(Boolean).join(', '); t.append(f); d.append(t); d.open = i === 0;
      e.texto.trim().split(/\n\s*\n/).forEach(x => { const p = document.createElement('p'); p.textContent = x.trim(); d.append(p); });
      return d;
    }));
  });
  /* ---------- Un enlace con destino (#productos, #p-fraude, #n-quilate) se acomoda cuando la página termina de tomar su forma ---------- */
  bloque('destino', () => {
    const d = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (!d) return;
    let movio = false; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, () => { movio = true; }, {once: true, passive: true}));
    const ir = () => { if (!movio) d.scrollIntoView({behavior: 'instant', block: 'start'}); };
    addEventListener('load', () => document.fonts.ready.then(() => { ir(); setTimeout(ir, 500); }));
  });
})();
