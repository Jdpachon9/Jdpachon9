/* El botón «Conversemos». Acompaña la lectura y abre un panel con el contacto directo y, debajo, los
   asistentes, con Juan, el consultor empresarial, a la cabeza. Los textos están en index.html (#conversa). */
(function () {
  'use strict';
  const {$, $$, bloque} = window.Motor;

  bloque('contacto', () => {
    const caja = $('#conversa'), panel = $('.conversa__panel', caja), boton = $('.conversa__boton', caja), cel = matchMedia('(max-width: 799px)');
    const numero = (window.CONTACTO || {}).whatsapp || '';
    if (numero) $$('[data-saludo]', caja).forEach(a => {
      Object.assign(a, {href: `https://wa.me/${numero}?text=${encodeURIComponent(a.dataset.saludo)}`, target: '_blank', rel: 'noopener'});
      if (a.classList.contains('boton')) a.textContent = 'Escribir por WhatsApp';
    });

    const abrir = si => {
      if (panel.hidden !== si) return;
      panel.hidden = !si; caja.classList.toggle('abierta', si); boton.setAttribute('aria-expanded', si);
      if (si) $('#conversa-titulo').focus({preventScroll: true});
    };
    const cerrar = () => { const dentro = panel.contains(document.activeElement); abrir(false); if (dentro) boton.focus({preventScroll: true}); };
    boton.addEventListener('click', () => panel.hidden ? abrir(true) : cerrar());
    $('.conversa__cierra', panel).addEventListener('click', cerrar);
    panel.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) cerrar(); });
    document.addEventListener('pointerdown', e => { if (!panel.hidden && !panel.contains(e.target) && !boton.contains(e.target)) abrir(false); });

    /* En el computador llega con la portada; en el celular, al empezar a bajar, para no tapar la presentación */
    const llegar = () => caja.classList.remove('llega');
    if (!cel.matches || scrollY > 160) setTimeout(llegar, 900);
    else { const baja = () => { if (scrollY > 160) { removeEventListener('scroll', baja); llegar(); } }; addEventListener('scroll', baja, {passive: true}); }

    /* Donde ya está el chat o el cierre de la página, el botón se retira */
    const vistos = new Set();
    const ob = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target));
      caja.classList.toggle('fuera', vistos.size > 0); if (vistos.size) abrir(false);
    }, {rootMargin: '0px 0px -12% 0px'});
    [$('#asesor'), $('#contacto')].forEach(s => ob.observe(s));

    /* En el celular se reduce a la foto al bajar y recupera el nombre al subir */
    let previo = scrollY;
    addEventListener('scroll', () => { if (Math.abs(scrollY - previo) < 24) return; caja.classList.toggle('breve', scrollY > previo && scrollY > innerHeight * .6); previo = scrollY; }, {passive: true});
  });
})();
