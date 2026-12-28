/* Las tres líneas de contacto: Juan, Lili y Mary. Toma las preguntas y los enlaces de la lista del pie (#lineas) y con
   ellos arma los tres botones que acompañan la lectura. Encima aparece una pregunta: primero se presentan los tres y
   después habla el que corresponde a lo que la persona está viendo. */
(function () {
  'use strict';
  const {$, $$, quieto, bloque, pausada} = window.Motor;

  bloque('contacto', () => {
    const numero = (window.CONTACTO || {}).whatsapp || '';
    const L = $$('#lineas li').map(li => {
      const a = $('a', li), texto = $('span', a), id = li.dataset.linea;
      if (numero) { Object.assign(a, {href: `https://wa.me/${numero}?text=${encodeURIComponent(a.dataset.saludo)}`, target: '_blank', rel: 'noopener'}); texto.textContent += ' por WhatsApp'; }
      return {id, a, nombre: id[0].toUpperCase() + id.slice(1), pregunta: $('p', li).textContent.trim(), accion: texto.textContent};
    });

    /* ---------- Los botones ---------- */
    const muelle = document.createElement('aside');
    muelle.className = 'muelle'; muelle.setAttribute('aria-label', 'Conversar');
    muelle.innerHTML = '<div class="globo" hidden><a><i aria-hidden="true"><u></u><u></u><u></u></i><span></span><b></b></a>'
      + '<button type="button" aria-label="Cerrar la pregunta"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11"/></svg></button></div><ul></ul>';
    const globo = $('.globo', muelle), enlace = $('a', globo);
    const botones = L.map(l => {
      const li = document.createElement('li'), b = l.a.cloneNode(true);
      $('span', b).textContent = l.nombre; b.setAttribute('aria-label', `${l.nombre}. ${l.accion}. ${l.pregunta}`);
      li.append(b); $('ul', muelle).append(li); return b;
    });
    $('#contenido').after(muelle);

    /* ---------- La pregunta ---------- */
    let actual = -1, reloj = 0, turno = 0, callado = false;
    try { callado = sessionStorage.getItem('pregunta') === 'no'; } catch (e) { /* se muestra */ }
    const callar = () => { clearTimeout(reloj); globo.hidden = true; actual = -1; };
    function decir(i, dura) {
      clearTimeout(reloj);
      if (i !== actual) {
        const l = L[i]; actual = i; globo.hidden = false; globo.dataset.linea = l.id;
        enlace.href = l.a.href; enlace.target = l.a.target; enlace.rel = l.a.rel;
        $('span', enlace).textContent = l.pregunta; $('b', enlace).textContent = l.accion;
        globo.classList.remove('entra'); void globo.offsetWidth; globo.classList.add('entra');
        const g = globo.getBoundingClientRect(), b = botones[i].getBoundingClientRect(); globo.style.setProperty('--x', `${b.left + b.width / 2 - g.left}px`);
      }
      if (dura) reloj = setTimeout(callar, dura);
    }
    /* Los tres se presentan una sola vez. «turno» cambia cuando algo interrumpe la presentación */
    function presentar() {
      if (callado || muelle.classList.contains('fuera')) return;
      if (quieto || pausada()) { decir(0, 10000); return; }
      const mio = ++turno;
      [0, 1, 2].forEach(i => setTimeout(() => { if (mio === turno && !muelle.classList.contains('fuera')) decir(i, 5200); }, i * 4600));
    }
    /* En el computador llegan con la portada; en el celular, al empezar a bajar, para no tapar la presentación */
    const llegar = () => { muelle.classList.remove('llega'); setTimeout(presentar, 1500); };
    muelle.classList.add('llega');
    if (matchMedia('(min-width: 800px)').matches || scrollY > 160) setTimeout(llegar, 900);
    else { const baja = () => { if (scrollY > 160) { removeEventListener('scroll', baja); llegar(); } }; addEventListener('scroll', baja, {passive: true}); }

    $('button', globo).addEventListener('click', () => { turno++; callado = true; callar(); try { sessionStorage.setItem('pregunta', 'no'); } catch (e) { /* solo en esta visita */ } });
    botones.forEach((b, i) => {
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { turno++; decir(i); } });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { turno++; decir(i); } });
    });
    muelle.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && actual >= 0) reloj = setTimeout(callar, 1400); });
    globo.addEventListener('pointerenter', () => { turno++; clearTimeout(reloj); });
    muelle.addEventListener('focusout', e => { if (!muelle.contains(e.relatedTarget) && actual >= 0) reloj = setTimeout(callar, 600); });

    /* ---------- Según lo que se está viendo ---------- */
    const temas = new Map([[$('#p-lili'), 1], [$('.negocio--quilate'), 2]]), dichos = new Set();
    const ob = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting || callado || dichos.has(e.target)) return;
      dichos.add(e.target); turno++; decir(temas.get(e.target), 9000);
    }), {rootMargin: '-38% 0px -38% 0px'});
    temas.forEach((_, el) => el && ob.observe(el));

    /* Donde ya hay un chat o están las tres preguntas completas, los botones se retiran */
    const vistos = new Set();
    const of = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target));
      muelle.classList.toggle('fuera', vistos.size > 0); if (vistos.size) { turno++; callar(); }
    }, {rootMargin: '0px 0px -12% 0px'});
    [$('#asesor'), $('#contacto')].forEach(s => of.observe(s));

    /* En el celular se reducen al logotipo al bajar y recuperan el nombre al subir */
    let previo = scrollY;
    addEventListener('scroll', () => { if (Math.abs(scrollY - previo) < 24) return; muelle.classList.toggle('breve', scrollY > previo && scrollY > innerHeight * .6); previo = scrollY; }, {passive: true});
  });
})();
