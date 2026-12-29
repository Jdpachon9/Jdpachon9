/* El informe diario de la mesa ejecutiva. El proyecto publica cada edición y una lista en JSON; aquí se leen y se
   descargan. Lo usan la página principal (la invitación y el proyecto) y mesa/index.html. */
window.Diario = (() => {
  'use strict';
  const BASE = 'https://jdpachon9.github.io/mesa-ejecutiva/';
  const traer = async (ruta, tipo) => { const r = await fetch(BASE + ruta, {cache: 'no-cache'}); if (!r.ok) throw new Error(r.status); return r[tipo](); };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  /* «2026-12-27» -> {dia: 27, semana: 'domingo', larga: 'domingo 27 de diciembre de 2026'} */
  const fecha = iso => {
    const [a, m, d] = iso.split('-').map(Number), semana = DIAS[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
    return {dia: d, mes: MESES[m - 1], anio: a, semana, larga: `${semana} ${d} de ${MESES[m - 1]} de ${a}`};
  };
  const pdf = iso => `${BASE}informes/${iso}.pdf`;
  /* La edición se cierra la noche anterior: aquí se muestra solo cuando empieza su día en Colombia (AAAA-MM-DD). */
  const hoy = () => new Date().toLocaleDateString('sv-SE', {timeZone: 'America/Bogota'});

  /* El PDF está en otro dominio y allí el navegador no aplica «download»: se trae completo y se guarda con su nombre.
     Si algo falla, el enlace se abre como cualquier otro. */
  async function descargar(iso) {
    const r = await fetch(pdf(iso)); if (!r.ok) throw new Error(r.status);
    const url = URL.createObjectURL(await r.blob()), a = document.createElement('a');
    a.href = url; a.download = `Mesa ejecutiva ${iso}.pdf`; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-descarga]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !window.fetch) return;
    e.preventDefault();
    descargar(a.dataset.descarga).catch(() => { if (!window.open(a.href, '_blank', 'noopener')) location.href = a.href; });
  });

  let lista = null;     // la lista se pide una sola vez por visita
  return {BASE, fecha, hoy, pdf,
    recientes: () => lista = lista || traer('ediciones.json', 'json').then(x => x.filter(e => e.fecha <= hoy())),
    archivo: () => traer('archivo.json', 'json').then(x => x.filter(e => e[0] <= hoy())),
    pagina: iso => traer(`ediciones/${iso}.html`, 'text')};
})();
