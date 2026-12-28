/* La hemeroteca de la mesa ejecutiva. La dirección indica la edición: mesa/#2026-12-27; sin fecha, la más reciente. */
(function () {
  'use strict';
  const D = window.Diario, $ = s => document.querySelector(s), marco = $('#hoja'), espera = $('#espera');
  const FECHA = /^\d{4}-\d{2}-\d{2}$/;
  let archivo = [], actual = '', medidor;

  /* La hoja se muestra completa: el marco toma la altura de su contenido y la página es la que se desplaza */
  marco.addEventListener('load', () => {
    const d = marco.contentDocument?.documentElement; if (!d || !d.querySelector('.hoja')) return;
    medidor?.disconnect(); medidor = new ResizeObserver(() => { marco.style.height = `${Math.ceil(d.getBoundingClientRect().height)}px`; }); medidor.observe(d);
    marco.classList.remove('pasa');
  });

  const fila = iso => archivo.findIndex(e => e[0] === iso);
  async function abrir(iso) {
    if (iso === actual) return;
    const f = D.fecha(iso), i = fila(iso); actual = iso;
    document.title = `Mesa ejecutiva, ${f.dia} de ${f.mes} de ${f.anio}`;
    const b = document.createElement('b'), s = document.createElement('span');
    b.textContent = f.larga[0].toUpperCase() + f.larga.slice(1); s.textContent = i < 0 ? '' : `Edición n.º ${archivo[i][1]}`; $('#fecha').replaceChildren(b, s);
    $('#antes').disabled = i < 0 || i === archivo.length - 1; $('#despues').disabled = i <= 0;
    $('#pdf').href = D.pdf(iso); $('#pdf').dataset.descarga = iso; marco.title = `Edición del ${f.larga}`;
    document.querySelectorAll('[data-edicion]').forEach(a => a.dataset.edicion === iso ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    marco.classList.add('pasa');
    try {
      const html = await D.pagina(iso); if (actual !== iso) return;
      marco.srcdoc = html.replace('<head>', `<head><base href="${D.BASE}ediciones/">`).replace('</style>', '.barra, .archivo { display: none; } body { background: #fff; } .hoja { max-width: none; margin: 0; }</style>');
      marco.hidden = false; espera.hidden = true;
    } catch (e) {
      if (actual !== iso) return;
      const a = document.createElement('a'); a.href = D.pdf(iso); a.textContent = 'Abrir el PDF';
      marco.hidden = true; espera.hidden = false; espera.replaceChildren('No fue posible cargar la edición.', a);
    }
  }

  const ir = iso => { history.pushState(null, '', `#${iso}`); abrir(iso); scrollTo({top: 0}); };
  $('#antes').addEventListener('click', () => ir(archivo[fila(actual) + 1][0]));
  $('#despues').addEventListener('click', () => ir(archivo[fila(actual) - 1][0]));
  const segunDireccion = () => { const h = location.hash.slice(1); abrir(FECHA.test(h) && fila(h) >= 0 ? h : archivo[0][0]); };
  addEventListener('popstate', () => archivo.length && segunDireccion());

  $('#compartir').addEventListener('click', async e => {
    const boton = e.currentTarget, url = `${location.origin}${location.pathname}#${actual}`;
    try {
      if (navigator.share) await navigator.share({title: document.title, url});
      else { await navigator.clipboard.writeText(url); boton.textContent = 'Enlace copiado'; setTimeout(() => { boton.textContent = 'Compartir'; }, 2400); }
    } catch (x) { /* la persona cerró el menú de compartir */ }
  });

  function enlace(iso, dentro) {
    const a = document.createElement('a'); a.href = `#${iso}`; a.dataset.edicion = iso; a.append(...dentro);
    a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); ir(iso); });
    const li = document.createElement('li'); li.append(a); return li;
  }
  const crear = (etiqueta, texto) => { const e = document.createElement(etiqueta); e.textContent = texto; return e; };

  (async () => {
    try { archivo = await D.archivo(); } catch (e) { archivo = []; }
    if (!archivo.length) { espera.replaceChildren('No fue posible cargar la edición. ', Object.assign(document.createElement('a'), {href: D.BASE, textContent: 'Leerla en la página del proyecto'})); return; }
    /* Todas las ediciones, por mes */
    const meses = new Map();
    archivo.forEach(([iso, numero, titular]) => {
      const f = D.fecha(iso), clave = `${f.mes[0].toUpperCase()}${f.mes.slice(1)} de ${f.anio}`;
      if (!meses.has(clave)) meses.set(clave, []);
      meses.get(clave).push(enlace(iso, [crear('span', `${f.semana} ${f.dia}`), crear('b', titular), crear('small', `n.º ${numero}`)]));
    });
    [...meses].forEach(([mes, filas], i) => {
      const d = document.createElement('details'), ul = document.createElement('ul'); d.open = !i; ul.append(...filas); d.append(crear('summary', mes), ul); $('#meses').append(d);
    });
    $('#ediciones').hidden = false;
    segunDireccion();
    if (location.hash === '#ediciones') marco.addEventListener('load', () => setTimeout(() => $('#ediciones').scrollIntoView(), 250), {once: true});
    /* Las portadas más recientes */
    try {
      const R = await D.recientes();
      $('#portadas').replaceChildren(...R.map(e => {
        const f = D.fecha(e.fecha), img = Object.assign(new Image(420, 544), {loading: 'lazy', alt: ''}); img.src = D.BASE + (e.miniatura || e.portada);
        const li = enlace(e.fecha, [img, crear('span', `${f.semana[0].toUpperCase()}${f.semana.slice(1)} ${f.dia} de ${f.mes}`)]);
        if (e.fecha === actual) li.firstChild.setAttribute('aria-current', 'true'); return li;
      }));
    } catch (e) { $('#portadas').remove(); }
  })();
})();
