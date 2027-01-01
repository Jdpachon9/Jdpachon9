/* Juan, consultor empresarial en versión virtual: asesora en viabilidad, automatización, estrategia, marca, analítica de datos e implementación de IA, y habla en primera persona. Recibe el estado de la conversación y un mensaje; devuelve el estado nuevo, los bloques que
   responde y las sugerencias. No toca la pantalla ni la red, así que se puede probar con Node o llevar a otro canal.

   Reglas:
   - Las cifras las calcula este programa con lo que la persona escribió. Nunca se inventa un dato del negocio.
   - Los datos externos salen de conocimiento.js, con su fuente.
   - Si no sabe, lo dice y ofrece lo que sí puede responder.
   - Siempre queda claro que es una versión virtual. No fija honorarios ni compromisos en nombre de Juan David. */
(function (raiz) {
  'use strict';
  const K = raiz.CONOCIMIENTO || require('./conocimiento.js');
  const DIAS = 26; // días de trabajo al mes

  /* ---------- Texto y números ---------- */
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[«»"“”¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim();
  const pesos = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('es-CO');
  const num = (n, d = 0) => n.toLocaleString('es-CO', {maximumFractionDigits: d});
  const pct = x => num(x * 100, x * 100 < 10 ? 1 : 0) + ' %';
  const plural = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios || uno + 's'}`;
  const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);

  const UNIDADES = {un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
    veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90,
    cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900};
  /* «treinta y cinco mil» → «35 mil». «un» y «una» solo cuentan como número delante de mil, millón o palo. */
  function enCifras(t) {
    const p = t.split(' '), s = [];
    for (let i = 0; i < p.length; i++) {
      const w = p[i].replace(/[.,;:]$/, '');
      if (!(w in UNIDADES) || (/^(un|una|uno)$/.test(w) && !/^(mil|millon|palo|luca)/.test(p[i + 1] || ''))) { s.push(p[i]); continue; }
      let v = UNIDADES[w];
      while (true) {
        const y = p[i + 1] === 'y' ? 2 : 1, sig = (p[i + y] || '').replace(/[.,;:]$/, '');
        if (sig in UNIDADES && ((v >= 100 && v % 100 === 0 && UNIDADES[sig] < 100 && y === 1) || (v % 10 === 0 && v % 100 >= 30 && UNIDADES[sig] < 10 && y === 2))) { v += UNIDADES[sig]; i += y; } else break;
      }
      s.push(String(v));
    }
    return s.join(' ').replace(/\bmedio (millon|palo)\b/g, '500 mil').replace(/(?:(\d+|\bun) )?\b(?:millon|palo)(?:es|s)? y medio/g, (_, a) => `${(!a || a === 'un' ? 1 : +a) + .5} millones`);
  }
  function valor(s) {
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return +s.replace(/[.,]/g, '');
    if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s)) return +s.replace(/\./g, '').replace(',', '.');
    if (/^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(s)) return +s.replace(/,/g, '');
    return +s.replace(',', '.');
  }
  const RE_NUM = /(\$|cop )?\s?(\d[\d.,]*\d|\d)\s?(mil(?:es)?\b|k\b|lucas?\b|lukas?\b|millon(?:es)?\b|mm?\b|palos?\b|barras?\b)?(?:\s(?:y )?(\d{1,3}) mil\b)?(\s?(?:%|por ?ciento))?/g;
  /* Todas las cifras del mensaje, con lo que tienen al lado */
  function cifras(t) {
    const out = [];
    for (const m of t.matchAll(RE_NUM)) {
      let v = valor(m[2]); const e = m[3] || '';
      if (!isFinite(v)) continue;
      if (/^(mil(es)?$|k|luca|luka)/.test(e)) v *= 1e3; else if (/^(m|palo|barra)/.test(e)) { v *= 1e6; if (m[4]) v += +m[4] * 1e3; }
      out.push({v, plata: !!m[1] || !!e, pct: !!m[5], i: m.index, f: m.index + m[0].length});
    }
    out.forEach((n, k) => { n.izq = t.slice(k ? out[k - 1].f : 0, n.i); n.der = t.slice(n.f, k + 1 < out.length ? out[k + 1].i : t.length); });
    return out;
  }
  const FREC = [[/^\W*(?:[a-z]+ ){0,3}?(?:al dia|por dia|diari[oa]s?|cada dia)/, DIAS], [/^\W*(?:[a-z]+ ){0,3}?(?:a la semana|por semana|semanal(?:es)?)/, 4.33], [/^\W*(?:[a-z]+ ){0,3}?(?:al ano|por ano|anual(?:es)?)/, 1 / 12], [/^\W*(?:[a-z]+ ){0,3}?(?:al mes|por mes|mensual(?:es)?|cada mes)/, 1]];
  const frecuencia = d => { for (const [re, f] of FREC) if (re.test(d)) return f; return 0; };
  /* A qué casilla pertenece cada cifra: precio, costo, fijos, ventas… */
  function etiquetar(t) {
    const d = {};
    if (/(no tengo|sin|no hay) (costos?|gastos? por venta)\b/.test(t)) d.costo = 0;
    if (/(no tengo|sin|no hay) (gastos fijos|arriendo)\b/.test(t)) d.fijos = 0;
    for (const n of cifras(t)) {
      if (n.pct) continue;
      const izq = n.izq.slice(-46), der = n.der.split(/[,;.]| y /)[0].slice(0, 40), fr = frecuencia(der), frase = izq.split(/[,;.]| y /).pop();
      const ult = re => { let k = -1; for (const m of izq.matchAll(re)) k = m.index; return k; };
      const pistas = [
        ['fijos', ult(/gastos? fijos?|\bfijos?\b|arriendo|alquiler|nomina|sueldos?|salarios?|servicios publicos|internet|gast[oa]s?\b|pago de|\bpago\b/g) + (/^\W*(?:de |en |al mes de |al mes en )?(?:gastos?|arriendo|alquiler|nomina|sueldos?|servicios|fijos)/.test(der) ? 60 : 0)],
        ['costo', ult(/me (?:cuesta|cuestan|sale|salen|vale)|cuesta(?:n)?\b|costos?\b|insumos?|materia prima|producirl[oa]s?|hacerl[oa]s?|fabricarl[oa]s?|l[oa]s? compro|compro (?:a|en)|proveedor/g) + (/^\W*(?:de )?(?:costo|insumos|producirl|hacerl)/.test(der) ? 60 : 0)],
        ['precio', ult(/vend(?:o|e|emos|er|erl[oa]s?|iendo)\b.*|precio|cobr(?:o|ar|amos|aria)\b|(?:los|las|lo|la) dejo/g)],
        ['caja', ult(/tengo (?:ahorrad|en caja|disponible|un capital)?|ahorros?|ahorrad[oa]s?|capital|en caja|en el banco|disponibles?/g) + (/^\W*(?:de )?(?:ahorr|en caja|en el banco|de capital|disponibles?)/.test(der) ? 60 : 0)],
        ['pauta', ult(/publicidad|pauta|anuncios|\bads\b/g) + (/^\W*(?:en |de )?(?:publicidad|pauta|anuncios)/.test(der) ? 60 : 0)]
      ].filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1]);
      if (/arriendo|alquiler|nomina|sueldo|salario|servicios publicos|internet/.test(frase)) pistas.unshift(['fijos', 99]);
      if (!pistas.length && (n.plata || n.v >= 1000) && /\b(?:a|por)\W*$/.test(izq)) pistas.push(['precio', 1]);
      const cuenta = !n.plata && n.v < 100000 && (fr || /^\W*(?:ventas|clientes|pedidos|unidades|personas|suscrip|servicios|platos|reservas|citas|alumnos|estudiantes)/.test(der));
      if (cuenta && !(pistas[0] && /fijos|costo|pauta/.test(pistas[0][0]) && n.v >= 20000)) { d[/llegan|nuevos|vienen|traen?|consigo/.test(frase + der) ? 'nuevos' : 'ventas'] = Math.round(n.v * (fr || 1)); continue; }
      const k = pistas[0]?.[0];
      if (!k) continue;
      if (n.v < 100 && !n.plata) continue;
      if (k === 'fijos') d.fijos = (d.fijos || 0) + Math.round(n.v * (fr || 1)); else if (d[k] == null) d[k] = n.v;
    }
    return d;
  }

  /* ---------- Cuentas ---------- */
  function cuentas(f) {
    const {precio, costo, fijos, ventas} = f, c = {};
    if (precio > 0 && costo != null) { c.margen = precio - costo; c.parte = c.margen / precio; }
    if (c.margen > 0 && fijos != null) { c.equilibrio = Math.ceil(fijos / c.margen); c.alDia = c.equilibrio / DIAS; }
    if (c.margen != null && fijos != null && ventas != null) c.utilidad = ventas * c.margen - fijos;
    return c;
  }
  const unidadDe = f => (tipoDe(f) || K.TIPO_GENERAL).u;
  function lecturaDe(f, c = cuentas(f)) {
    if (c.margen == null) return '';
    if (c.margen <= 0) return c.margen === 0 ? 'Con estas cifras, cada venta cubre su costo y no genera ganancia. Antes de aumentar el volumen, conviene revisar el precio o el costo.' : `Con estas cifras, cada venta genera una pérdida de ${pesos(-c.margen)}. Un mayor volumen ampliaría ese resultado, por lo que conviene revisar primero el precio o el costo.`;
    if (f.fijos == null) return `Cada venta le deja ${pesos(c.margen)}, el ${pct(c.parte)} del precio. Con los gastos fijos podrá calcular cuántas necesita.`;
    if (!c.equilibrio) return `Sin gastos fijos, cada venta le deja ${pesos(c.margen)} desde la primera. Incluya su propio pago para obtener un resultado más realista.`;
    if (f.ventas == null) return `Necesita ${plural(c.equilibrio, 'venta')} al mes para cubrir los gastos. Cada venta adicional le deja ${pesos(c.margen)}.`;
    if (f.ventas === 0) return `Necesita ${plural(c.equilibrio, 'venta')} al mes para alcanzar el equilibrio. Cada mes sin ventas representa un costo de ${pesos(f.fijos)}.`;
    const veces = c.equilibrio / f.ventas;
    if (/idea|prototipo/.test(f.etapa || '')) return veces <= 1 ? `Con esas ventas cubriría los gastos, y cada venta adicional le dejaría ${pesos(c.margen)}. El siguiente paso es comprobar que esas ventas sean alcanzables.` : veces <= 2.5 ? `Con las ventas que espera no alcanzaría a cubrir los gastos: ${c.equilibrio - f.ventas === 1 ? 'faltaría' : 'faltarían'} ${plural(c.equilibrio - f.ventas, 'venta')} al mes.` : `Necesitaría ${num(veces, 1)} veces las ventas que espera. Con este precio y estos gastos, el negocio difícilmente sería sostenible; conviene ajustar alguno de los dos antes de invertir.`;
    if (veces <= 1) return `Ya cubre los gastos. Cada venta adicional le deja ${pesos(c.margen)}; el siguiente paso es medir cuánto le cuesta conseguir cada cliente.`;
    if (veces <= 1.35) return `Está cerca del equilibrio: ${c.equilibrio - f.ventas === 1 ? 'falta' : 'faltan'} ${plural(c.equilibrio - f.ventas, 'venta')} al mes para cubrir los gastos.`;
    if (veces <= 2.5) return `Sus ventas cubren el ${pct(1 / veces)} de lo necesario. Antes de buscar más clientes, conviene evaluar si el precio admite un aumento.`;
    return `Necesita ${num(veces, 1)} veces sus ventas actuales. Con este precio y estos gastos, el negocio difícilmente será sostenible; conviene ajustar alguno de los dos antes de invertir en publicidad.`;
  }
  const lineas = (f, c = cuentas(f)) => [
    c.margen != null && ['Margen por venta', `${pesos(c.margen)} (${pct(c.parte)})`, c.margen <= 0 ? 'mal' : ''],
    c.equilibrio != null && ['Punto de equilibrio', `${plural(c.equilibrio, 'venta')} al mes`, 'total'],
    c.alDia >= .1 && ['Por día de trabajo', num(c.alDia, c.alDia < 10 ? 1 : 0)],
    c.utilidad != null && [`Con ${plural(f.ventas, 'venta')} al mes`, `${c.utilidad >= 0 ? 'ganancia' : 'pérdida'} de ${pesos(Math.abs(c.utilidad))}`, c.utilidad < 0 ? 'mal' : '']
  ].filter(Boolean);
  function graficoDe(f, c = cuentas(f)) {
    if (!c.equilibrio || f.ventas == null) return null;
    const total = Math.max(c.equilibrio, f.ventas), por = Math.max(1, Math.ceil(total / 120));
    return {t: 'puntos', total: Math.ceil(total / por), si: Math.min(Math.round(f.ventas / por), Math.ceil(c.equilibrio / por)), mas: Math.max(0, Math.round((f.ventas - c.equilibrio) / por)), por, eq: c.equilibrio};
  }
  function bloquesDeCuentas(f) {
    const c = cuentas(f), g = graficoDe(f, c), b = [{t: 'cuentas', x: lineas(f, c)}];
    if (g) b.push(g);
    b.push({t: 'p', x: lecturaDe(f, c)});
    if (c.margen > 0 && c.parte < .25) b.push({t: 'p', x: `El margen es reducido: un descuento del 10 % consumiría el ${pct(Math.min(1, .1 * f.precio / c.margen))} de la ganancia por venta.`});
    return b;
  }

  /* ---------- Preguntas que llenan la ficha ---------- */
  const NOSE = /^(no|ni idea|paso|saltar|omitir|siguiente|todavia no( lo)?( se)?|aun no( lo)?( se)?)\b\W*$|no (lo |la |los )?(se|tengo claro|he (definido|calculado|pensado)|tengo (el|ese|la|los) (dato|cifra))|ni idea|no estoy segur/;
  const uno = (t, minimo = 0) => { const c = cifras(t).filter(n => !n.pct && n.v >= minimo); return c.length ? c[0] : null; };
  const dinero = campo => t => {
    const e = etiquetar(t); if (e[campo] != null) return e[campo];
    if (/^(casi )?(nada|cero|ninguno|no tengo)\b/.test(t)) return 0;
    const n = uno(t); if (!n) return null;
    let v = n.v; if (v > 0 && v < 1000) v *= 1000; // «25» en un precio quiere decir 25 mil
    return Math.round(v * (campo === 'fijos' && frecuencia(n.der) === DIAS ? 30 : 1));
  };
  const SIN_SENTIDO = /^((ja|je|ji|jo)+j?|lol|[^aeiou0-9]+|(.)\3+)$/;
  const texto = t => t.length > 1 && !SIN_SENTIDO.test(norm(t)) ? t : null;
  const Q = {
    idea: {q: () => '¿Qué producto o servicio ofrece, o le gustaría ofrecer? Una frase es suficiente.', chips: ['Comida por encargo', 'Una aplicación', 'Ropa en línea', 'Consultoría'], lee: (t, o) => SIN_SENTIDO.test(t) ? null : limpiarIdea(o)},
    cliente: {q: () => '¿Quién es su cliente? Cuanto más preciso, mejor: «dueños de restaurantes de barrio» orienta más que «todo el mundo».', chips: ['Familias', 'Negocios pequeños', 'Empresas', 'Todavía no lo sé'], lee: (t, o) => texto(o.replace(/^(a|para|son|es|mis clientes son)\s+/i, '').replace(/[.\s]+$/, ''))},
    etapa: {q: () => '¿En qué etapa se encuentra?', chips: ['Es una idea', 'Tengo un prototipo', 'Ya vendo', 'Vendo y quiero crecer'], lee: etapaDe},
    pagos: {q: () => '¿Cuántas personas le han pagado o le han dejado un anticipo?', chips: ['Ninguna', 'Entre 1 y 5', 'Más de 5'], lee: t => /ningun|nadie|cero|todavia no|^no\b/.test(t) ? 0 : /entre 1 y 5|poc[oa]s|un par/.test(t) ? 3 : /mas de|varias|much/.test(t) ? 8 : uno(t)?.v ?? null},
    precio: {q: f => `¿A qué precio vende, o espera vender, cada ${unidadDe(f)}? En pesos.`, chips: ['No lo he definido'], lee: dinero('precio')},
    costo: {q: f => `¿Cuánto le cuesta entregar cada ${unidadDe(f)}? Incluya insumos, empaque, envío y comisiones, sin arriendo ni salarios.`, chips: ['No lo sé'], lee: dinero('costo')},
    fijos: {q: () => '¿Cuánto gasta al mes aunque no haya ventas? Incluya arriendo, servicios, salarios, internet y su propio pago.', chips: ['Casi nada', 'No lo sé'], lee: dinero('fijos')},
    ventas: {q: f => /idea|prototipo/.test(f.etapa || '') ? '¿Cuántas ventas al mes considera posibles?' : '¿Cuántas ventas realiza al mes?', chips: ['Todavía ninguna', 'No lo sé'], lee: t => { const e = etiquetar(t); if (e.ventas != null) return e.ventas; if (/ningun|cero|nada|todavia no/.test(t)) return 0; const n = uno(t); return n ? Math.round(n.v * (frecuencia(n.der) || 1)) : null; }},
    pauta: {q: () => '¿Cuánto invierte al mes en publicidad y en conseguir clientes?', chips: ['No lo sé'], lee: dinero('pauta')},
    nuevos: {q: () => '¿Cuántos clientes nuevos llegan al mes gracias a esa inversión?', chips: ['No lo sé'], lee: t => uno(t)?.v ?? (/ningun|cero/.test(t) ? 0 : null)},
    veces: {q: () => '¿Cuántas veces al año le compra un cliente?', chips: ['Una sola vez', 'Una vez al mes', 'No lo sé'], lee: t => { const n = uno(t); if (/una sola|solo una|^una vez$/.test(t)) return 1; if (/(una vez )?al mes|mensual/.test(t)) return n && n.v < 40 ? n.v * 12 : 12; if (/semana/.test(t)) return (n && n.v < 8 ? n.v : 1) * 52; return n?.v ?? null; }},
    ganancia: {q: () => '¿Cuánto le queda de cada venta después de cubrir lo que cuesta entregarla?', chips: ['No lo sé'], lee: dinero('ganancia')},
    falla: {q: () => 'Considere el escenario más adverso: un despacho perdido, un reclamo de gran valor o la salida de un aliado. ¿Cuánto costaría, en pesos?', chips: ['$1.000.000', '$5.000.000', '$10.000.000'], lee: dinero('falla')},
    caja: {q: () => '¿Cuánto dinero tiene disponible para el negocio?', chips: ['No lo sé'], lee: dinero('caja')},
    sale: {q: () => '¿Cuánto egresa al mes en total, con insumos, arriendo y salarios?', chips: ['No lo sé'], lee: dinero('sale')},
    entra: {q: () => '¿Cuánto ingresa al mes por ventas?', chips: ['Todavía nada', 'No lo sé'], lee: t => /nada|cero/.test(t) ? 0 : dinero('entra')(t)},
    apertura: {q: () => '¿Cuánto necesita para abrir? Incluya equipos, adecuaciones, trámites e inventario inicial.', chips: ['Casi nada', 'No lo sé'], lee: dinero('apertura')},
    meses: {q: () => '¿En cuántos meses estima que cubriría los gastos? Si no lo sabe, puede calcular con seis.', chips: ['3', '6', '12'], lee: t => uno(t)?.v ?? null},
    tarea: {q: () => '¿Qué tarea quiere automatizar? Una frase es suficiente.', chips: ['Responder mensajes', 'Digitar pedidos', 'Hacer cotizaciones', 'Preparar informes'], lee: (t, o) => texto(o.replace(/^(quiero |quisiera |me gustar[ií]a |necesito )?(automatizar |la tarea (es |de )?|es )?/i, '').replace(/[.\s]+$/, ''))},
    repite: {q: () => '¿Cuántas veces se realiza? Por ejemplo, «40 al día» o «300 al mes».', chips: ['10 al día', '40 al día', '300 al mes'], lee: t => { const n = uno(t); return n ? Math.round(n.v * (frecuencia(n.der) || 1)) : null; }},
    minutos: {q: () => '¿Cuántos minutos toma cada vez?', chips: ['3 minutos', '10 minutos', '30 minutos'], lee: t => { const n = uno(t); if (/media hora/.test(t)) return 30; if (/^(una )?hora$/.test(t)) return 60; return n ? n.v * (/^\W*horas?\b/.test(n.der) ? 60 : /^\W*segundos?\b/.test(n.der) ? 1 / 60 : 1) : null; }},
    sueldo: {q: () => '¿Cuánto cuesta al mes la persona que la realiza, con prestaciones? Un aproximado es suficiente.', chips: ['$3.000.000', '$5.000.000', 'No lo sé'], lee: dinero('sueldo')},
    inversion: {q: () => '¿Cuánto invertiría en total? Incluya equipos, adecuaciones, inventario y trámites.', chips: ['No lo sé'], lee: dinero('inversion')},
    queda: {q: () => '¿Cuánto quedaría libre al mes, después de pagar todos los gastos?', chips: ['No lo sé'], lee: dinero('queda')},
    problema: {q: () => 'Complete la frase: «Hoy pierden tiempo o dinero porque…»', chips: [], lee: (t, o) => texto(o.replace(/^.*?\bporque\s+/i, '').replace(/[.\s]+$/, ''))},
    logro: {q: () => '¿Qué puede demostrar hoy? Ventas, clientes o una prueba. Si aún no cuenta con resultados, escriba «todavía nada».', chips: ['Todavía nada'], lee: (t, o) => /nada|^no\b|ningun/.test(t) ? '' : texto(o.replace(/[.\s]+$/, ''))},
    pide: {q: () => '¿Qué solicita a su interlocutor? Por ejemplo, una reunión, un anticipo o una inversión de 20 millones.', chips: ['Una reunión', 'Un anticipo', 'Una inversión'], lee: (t, o) => texto(o.replace(/^(quiero|pido|busco|necesito)\s+/i, '').replace(/[.\s]+$/, ''))}
  };
  function etapaDe(t) {
    if (/crecer|escalar|expandir/.test(t)) return 'crece';
    if (/ya vend|vendo\b|vendiendo|tengo (un |una |mi )?(negocio|tienda|empresa|local|restaurante|taller|clientes)|llevo \d+|facturo|abiert[oa]/.test(t)) return 'vende';
    if (/prototipo|prueba|piloto|demo|construid|desarrollad|maqueta/.test(t)) return 'prototipo';
    if (/idea|quiero|pienso|pensando|empezar|apenas|cero|nada|planea|quisiera|me gustaria/.test(t)) return 'idea';
    return null;
  }
  const RUTAS = {
    diagnostico: {area: 'Viabilidad', pasos: f => ['idea', 'cliente', 'etapa', ...(/idea|prototipo/.test(f.etapa || '') ? ['pagos'] : []), 'precio', 'costo', 'fijos', 'ventas'], fin: diagnostico},
    cuentas: {area: 'Finanzas', pasos: () => ['precio', 'costo', 'fijos', 'ventas'], fin: finCuentas},
    cac: {area: 'Ventas', pasos: f => ['pauta', 'nuevos', ...(cuentas(f).margen != null ? [] : ['ganancia']), 'veces'], fin: finCac},
    peor: {area: 'Riesgo', pasos: f => [...(cuentas(f).margen > 0 ? [] : ['ganancia']), 'falla'], fin: finPeor},
    caja: {area: 'Finanzas', pasos: () => ['caja', 'sale', 'entra'], fin: finCaja},
    capital: {area: 'Finanzas', pasos: () => ['apertura', 'fijos', 'meses'], fin: finCapital},
    ahorro: {area: 'Automatización', pasos: () => ['tarea', 'repite', 'minutos', 'sueldo'], fin: finAhorro},
    retorno: {area: 'Viabilidad', pasos: f => ['inversion', ...(cuentas(f).utilidad > 0 ? [] : ['queda'])], fin: finRetorno},
    pitch: {area: 'Ventas', pasos: () => ['cliente', 'problema', 'idea', 'logro', 'pide'], fin: finPitch}
  };

  /* ---------- Cierres de cada ruta ---------- */
  const TRAS_CUENTAS = f => { const c = cuentas(f); return [c.utilidad != null && c.margen > 0 && f.ventas > 0 && '¿Conviene más ajustar el precio o vender más?', c.margen > 0 && '¿Y si aumento el precio 10 %?', 'Calcular el peor escenario', 'Cómo conseguir los primeros clientes'].filter(Boolean); };
  function finCuentas(e) {
    const f = e.ficha, c = cuentas(f);
    if (c.margen == null) return R('Finanzas', [{t: 'p', x: 'Para realizar los cálculos necesito al menos el precio y el costo de entregar cada venta. Puede ingresarlos cuando los tenga, aquí o en la ficha.'}], ['Cómo definir el precio', 'Evaluar mi idea']);
    return R('Finanzas', bloquesDeCuentas(f), TRAS_CUENTAS(f));
  }
  /* La pregunta de fondo es si el negocio es viable: se responde de una vez y con sus cifras */
  function veredicto(f, c, sinVentas) {
    if (c.margen == null) return 'Todavía no es posible decir si es viable: faltan el precio o el costo de cada venta.';
    if (c.margen <= 0) return 'Con estas cifras no es viable: cada venta cuesta tanto o más de lo que deja.';
    if (f.fijos == null || f.ventas == null) return 'Cada venta deja margen. Para saber si es viable falta comparar los gastos fijos con las ventas posibles.';
    if (!c.equilibrio) return 'Con estas cifras es viable: cada venta deja margen y no hay gastos fijos que cubrir.';
    if (!f.ventas) return `Será viable si alcanza ${plural(c.equilibrio, 'venta')} al mes. Hoy ese es el dato por comprobar.`;
    const veces = c.equilibrio / f.ventas;
    if (veces <= 1) return sinVentas ? `Con estas cifras sería viable: quedarían ${pesos(c.utilidad)} al mes si se cumplen las ventas que espera.` : `Con estas cifras es viable: quedan ${pesos(c.utilidad)} al mes después de cubrir los gastos.`;
    if (veces <= 1.35) return `Está cerca de ser viable: ${c.equilibrio - f.ventas === 1 ? 'falta' : 'faltan'} ${plural(c.equilibrio - f.ventas, 'venta')} al mes.`;
    if (veces <= 2.5) return `Con estas cifras todavía no es viable: las ventas cubren el ${pct(1 / veces)} de lo que necesita.`;
    return `Con estas cifras no es viable: necesitaría ${num(veces, 1)} veces las ventas que ${sinVentas ? 'espera' : 'tiene'}.`;
  }
  function diagnostico(e) {
    const f = e.ficha, c = cuentas(f), T = tipoDe(f) || K.TIPO_GENERAL, b = [], sinVentas = /idea|prototipo/.test(f.etapa || 'idea');
    const ETAPA = {idea: 'Se encuentra en la etapa de validación. Hoy cuenta con una hipótesis, y ponerla a prueba antes de invertir es la opción menos costosa.', prototipo: 'Cuenta con un producto, y todavía no hay ventas suficientes que lo confirmen.', vende: 'Ya tiene ventas. Corresponde revisar si cada una deja dinero y si los clientes vuelven.', crece: 'Su objetivo es crecer. Antes conviene confirmar que cada cliente nuevo deja más de lo que cuesta.'};
    b.push({t: 'h', x: f.idea ? `Diagnóstico: ${f.idea}` : 'Su diagnóstico'}, {t: 'p', x: veredicto(f, c, sinVentas)}, {t: 'p', x: ETAPA[f.etapa] || ETAPA.idea});
    if (c.margen != null) b.push(...bloquesDeCuentas(f));
    let riesgo, prueba;
    const veces = c.equilibrio && f.ventas ? c.equilibrio / f.ventas : 0;
    if (c.margen != null && c.margen <= 0) {
      riesgo = 'El precio no cubre el costo de cada venta, y un mayor volumen no lo corrige.';
      prueba = `Proponga a los próximos diez clientes un precio de ${pesos(redondo(f.costo / .6))}, que dejaría un margen del 40 %. Si no lo aceptan, explore cómo entregar con un costo menor.`;
    } else if (c.margen == null && !sinVentas) {
      riesgo = 'Hoy vende sin conocer su margen. Es posible tener muchos clientes y perder en cada venta.';
      prueba = 'Tome sus últimas diez ventas y registre precio, insumos, envío y comisiones de cada una. Con esos datos obtendrá su margen real y podremos repetir el cálculo.';
    } else if (sinVentas && !(f.pagos > 5)) {
      riesgo = `En ${T.n}, el riesgo principal suele ser ${T.riesgo}.` + (f.pagos ? ' Ya cuenta con algunos pagos; falta confirmar si se repiten con personas ajenas a su entorno.' : ' Todavía no hay pagos, y ese es el dato que más orienta la decisión.');
      prueba = T.prueba;
    } else if (veces > 2.5) {
      riesgo = 'La distancia entre las ventas actuales y las necesarias es demasiado amplia para cerrarla solo con más clientes.';
      const g = {...f, precio: f.precio * 1.15, costo: f.costo * .9, fijos: f.fijos * .8};
      prueba = `Evalúe tres cambios simultáneos: un precio 15 % más alto, un costo 10 % más bajo y gastos fijos 20 % menores. El equilibrio bajaría de ${num(c.equilibrio)} a ${num(cuentas(g).equilibrio)} ventas al mes. Comience por el precio, con clientes nuevos.`;
    } else if (veces > 1) {
      const faltan = c.equilibrio - f.ventas;
      riesgo = `${sinVentas ? 'Con esas ventas, el negocio perdería' : 'El negocio pierde'} ${pesos(-c.utilidad)} cada mes. El tiempo disponible para corregirlo depende de la caja.`;
      prueba = `Consiga ${plural(Math.ceil(faltan / 2), 'venta')} más en dos semanas, comenzando por quienes ya le compraron: escríbales uno por uno, con una oferta y una fecha.`;
    } else if (c.margen > 0 && c.parte < .25) {
      const puede = .1 * f.precio / (c.margen + .1 * f.precio);
      riesgo = 'El margen es reducido. Un descuento, una devolución o un aumento del proveedor pueden eliminar la ganancia.';
      prueba = `Aumente el precio 10 % solo a los clientes nuevos. Podría perder hasta el ${pct(puede)} de las ventas y conservar la misma ganancia.`;
    } else {
      riesgo = f.etapa === 'vende' || f.etapa === 'crece' ? 'Que el resultado dependa de pocos clientes o de un canal que usted no controla.' : `En ${T.n}, el riesgo principal suele ser ${T.riesgo}.`;
      prueba = f.etapa === 'vende' || f.etapa === 'crece' ? 'Durante dos semanas, registre de dónde llegó cada cliente y cuánto invirtió en atraerlo. Así sabrá en qué canal conviene crecer.' : T.prueba;
    }
    b.push({t: 'h', x: 'Riesgo principal'}, {t: 'p', x: riesgo}, {t: 'h', x: 'Prueba para las próximas dos semanas'}, {t: 'p', x: prueba});
    if (T.nota) b.push({t: 'p', x: T.nota});
    const falta = [f.cliente == null && 'Quién compra, con un grupo y un lugar definidos.', f.precio == null && 'El precio. Comience por averiguar cuánto paga hoy el cliente por resolverlo.', f.costo == null && 'El costo completo de una venta. Cotice insumos y envío para diez unidades.', f.fijos == null && 'Los gastos fijos del mes, con su propio pago incluido.', f.ventas == null && 'Cuántas ventas puede realizar al mes con el tiempo disponible.', (T !== K.TIPO_GENERAL || c.margen == null) && `${mayus(T.cifra)}.`].filter(Boolean);
    if (falta.length) b.push({t: 'h', x: 'Información pendiente'}, {t: 'ul', x: falta.slice(0, 4)});
    b.push({t: 'copiar', x: 'Copiar el diagnóstico', de: b.slice()});
    return R('Viabilidad', b, [...TRAS_CUENTAS(f).slice(0, c.margen > 0 ? 3 : 1), 'Preparar mi pitch', 'Hablar con usted en persona']);
  }
  const redondo = v => { const e = Math.pow(10, Math.max(2, Math.floor(Math.log10(v)) - 1)); return Math.ceil(v / e) * e; };
  function finCac(e) {
    const f = e.ficha, m = cuentas(f).margen ?? f.ganancia;
    if (!f.pauta || f.nuevos == null) return R('Ventas', [{t: 'p', x: 'Para calcularlo necesito cuánto invierte al mes en conseguir clientes y cuántos llegan. Regístrelo durante un mes y repetimos el cálculo.'}], ['Qué indicadores debo medir', 'Publicidad con poco presupuesto']);
    if (!f.nuevos) return R('Ventas', [{t: 'p', x: `Invierte ${pesos(f.pauta)} al mes sin que lleguen clientes nuevos. Le sugiero suspender ese gasto y probar otro canal con un monto pequeño.`}], ['Publicidad con poco presupuesto', 'Cómo conseguir los primeros clientes']);
    const cac = f.pauta / f.nuevos, filas = [['Costo de conseguir un cliente', pesos(cac), 'total']], b = [];
    if (m > 0 && f.veces) {
      const deja = m * f.veces, r = deja / cac;
      filas.push(['Un cliente deja en un año', pesos(deja)], ['Relación', `${num(r, 1)} a 1`, r < 1 ? 'mal' : '']);
      b.push({t: 'cuentas', x: filas}, {t: 'p', x: r < 1 ? 'Cada cliente nuevo genera una pérdida. Antes de continuar con la publicidad, conviene reducir el gasto, mejorar el margen o lograr que los clientes vuelvan más veces.' : r < 3 ? 'Recupera lo invertido, con poco espacio para gastos fijos e imprevistos. Una referencia habitual es alcanzar una relación de 3 a 1.' : 'Hay espacio para invertir más en ese canal. Aumente el gasto de forma gradual y vigile que el costo por cliente se mantenga.'});
    } else b.push({t: 'cuentas', x: filas}, {t: 'p', x: m > 0 ? 'Compárelo con lo que deja un cliente en un año. Si aún no lo sabe, comience a registrar quién vuelve a comprar.' : 'Ese costo debe ser menor que el margen de la primera venta, a menos que los clientes vuelvan.'});
    return R('Ventas', b, ['Fidelizar clientes', 'Publicidad con poco presupuesto', 'Calcular mi rentabilidad']);
  }
  function finPeor(e) {
    const f = e.ficha, m = cuentas(f).margen > 0 ? cuentas(f).margen : f.ganancia;
    if (!m || !f.falla) return R('Riesgo', [{t: 'p', x: 'Necesito dos cifras: lo que le queda de cada venta y lo que costaría la falla más grave. Una cotización o un estimado es suficiente.'}], ['Calcular mi rentabilidad', 'Cómo definir el precio']);
    const n = Math.ceil(f.falla / m), b = [{t: 'cuentas', x: [['Margen por venta', pesos(m)], ['Costo de la falla más grave', pesos(f.falla)], ['Ventas para cubrirla', num(n), 'total']]}];
    b.push({t: 'p', x: n > 300 ? 'La exposición es muy alta para ese margen. Conviene acordar por escrito un tope de responsabilidad, contratar un seguro o fijar un precio que cubra el riesgo. Si ninguna opción es viable, lo prudente es reconsiderar el negocio.' : n > 60 ? 'Una sola falla equivaldría a meses de trabajo. Le sugiero limitarla por contrato y constituir una reserva antes de crecer.' : 'Es un impacto que puede asumir. Constituya una reserva por ese valor y continúe.'});
    b.push({t: 'caso', x: 'En PriceX hice este mismo cálculo: se necesitaban unas 670 ventas para cubrir una interrupción de diez minutos en la tienda aliada. Recomendé concluir el proyecto.'});
    return R('Riesgo', b, ['¿Continuar o cerrar?', 'Calcular mi rentabilidad', 'Cómo buscar aliados']);
  }
  function finCaja(e) {
    const f = e.ficha;
    if (f.caja == null || f.sale == null) return R('Finanzas', [{t: 'p', x: 'Con el dinero disponible y lo que egresa al mes puedo estimar cuántos meses cubre su caja. Puede consultarlo en el extracto bancario del último mes.'}], ['Opciones de financiación', 'Calcular mi rentabilidad']);
    const neto = (f.entra || 0) - f.sale;
    if (neto >= 0) return R('Finanzas', [{t: 'cuentas', x: [['Ingresos al mes', pesos(f.entra)], ['Egresos al mes', pesos(f.sale)], ['Saldo al mes', pesos(neto), 'total']]}, {t: 'p', x: `Su caja no disminuye. Si las ventas se detuvieran, tendría cobertura para ${num(f.caja / f.sale, 1)} meses.`}], ['Crecer', 'Fidelizar clientes', 'Calcular el peor escenario']);
    const m = f.caja / -neto;
    return R('Finanzas', [{t: 'cuentas', x: [['Déficit', `${pesos(-neto)} al mes`, 'mal'], ['Caja disponible', pesos(f.caja)], ['Cobertura', `${num(m, 1)} meses`, 'total']]}, {t: 'p', x: m < 3 ? 'La situación es prioritaria. Esta semana conviene cobrar las cuentas pendientes, solicitar anticipos y reducir los gastos que no generan ventas.' : m < 6 ? 'El margen de maniobra es limitado. Defina qué cifra debe cambiar y en qué fecha la revisará.' : 'Cuenta con tiempo para probar con calma. Fije la fecha en la que decidirá si continúa o ajusta, antes de que queden tres meses.'}], ['Opciones de financiación', 'Calcular mi rentabilidad', '¿Continuar o cerrar?']);
  }
  function finCapital(e) {
    const f = e.ficha, a = f.apertura || 0, g = f.fijos || 0, m = f.meses || 6, sub = a + g * m, tot = sub * 1.2;
    if (!sub) return R('Finanzas', [{t: 'p', x: 'Sin inversión inicial ni gastos fijos, lo que arriesga es su tiempo. Defina un tope en semanas y comience a vender.'}], ['Cómo validar una idea', 'Cómo conseguir los primeros clientes']);
    return R('Finanzas', [{t: 'cuentas', x: [['Para abrir', pesos(a)], [`Gastos fijos por ${plural(m, 'mes', 'meses')}`, pesos(g * m)], ['Imprevistos, 20 %', pesos(sub * .2)], ['Capital estimado', pesos(tot), 'total']]}, {t: 'p', x: 'Es frecuente calcular solo el costo de abrir y quedarse sin caja en el camino. Si la cifra es alta, busque una versión que pueda probar con la décima parte.'}], ['Opciones de financiación', 'Producto mínimo', 'Cómo validar una idea']);
  }
  /* Una jornada de 42 horas a la semana equivale a 182 horas al mes. Se muestra qué parte del trabajo resolvería la herramienta, porque ninguna lo resuelve todo */
  const HORAS_MES = 182;
  function finAhorro(e) {
    const f = e.ficha, luego = ['Con qué herramientas automatizar', 'Qué proceso automatizar primero', 'Cuánto cuesta implementar IA'];
    if (f.repite == null || !f.minutos) return R('Automatización', [{t: 'p', x: 'Para calcular el ahorro necesito cuántas veces se realiza la tarea y cuántos minutos toma. Mídalo durante una semana y repetimos el cálculo.'}], ['Qué proceso automatizar primero', 'Con qué herramientas automatizar']);
    const horas = f.repite * f.minutos / 60, tarea = f.tarea && f.tarea.charAt(0).toLowerCase() + f.tarea.slice(1), h = v => `${num(v, v < 10 ? 1 : 0)} ${num(v, v < 10 ? 1 : 0) === '1' ? 'hora' : 'horas'}`, b = tarea ? [{t: 'h', x: `Automatizar: ${tarea}`}] : [], filas = [['Tiempo que toma hoy', `${h(horas)} al mes`, f.sueldo ? '' : 'total']];
    const lectura = horas < 8 ? 'Son pocas horas. Antes de invertir en una herramienta, conviene simplificar la tarea o agruparla en un solo momento de la semana.' : horas < 40 ? 'Justifica una herramienta sencilla que conecte sus programas, sin un desarrollo a la medida.' : horas < HORAS_MES ? `Equivale al ${pct(horas / HORAS_MES)} de una jornada completa. Justifica un piloto de un mes con casos reales.` : `Equivale al trabajo de ${plural(Math.round(horas / HORAS_MES * 10) / 10, 'persona').replace(/^([\d.,]+)/, num(horas / HORAS_MES, 1))} de tiempo completo. Conviene revisar el proceso completo, no solo la tarea.`;
    if (f.sueldo) {
      const hora = f.sueldo / HORAS_MES, costo = horas * hora;
      filas.push(['Costo de una hora', pesos(hora)], ['Costo de la tarea', `${pesos(costo)} al mes`, 'total']);
      b.push({t: 'cuentas', x: filas}, {t: 'p', x: 'Ahorro mensual según los casos que resuelva la herramienta:'}, {t: 'palancas', x: [.5, .7, .9].map(q => [`${num(q * 100)} de cada 100`, costo * q, pesos(costo * q), q === .7])}, {t: 'p', x: `Para recuperar la inversión en un año, si resuelve 70 de cada 100 casos, el proyecto no debería costar más de ${pesos(costo * .7 * 12)}, con la operación incluida.`});
    } else b.push({t: 'cuentas', x: filas});
    b.push({t: 'p', x: lectura}, {t: 'p', x: 'El ahorro es real cuando esas horas se dedican a un trabajo que genere valor.'});
    if (f.sueldo) b.push({t: 'fuente', x: [['Bloomberg Línea, jornada de 42 horas semanales', 'https://www.bloomberglinea.com/latinoamerica/colombia/a-quienes-si-y-a-quienes-no-les-aplica-la-reduccion-de-la-jornada-laboral-desde-hoy-en-colombia/']]});
    return R('Automatización', b, luego);
  }
  function finRetorno(e) {
    const f = e.ficha, u = cuentas(f).utilidad > 0 ? cuentas(f).utilidad : f.queda;
    if (!f.inversion || u == null) return R('Viabilidad', [{t: 'p', x: 'Para calcularlo necesito la inversión total y lo que quedaría libre cada mes. Con el precio, el costo, los gastos fijos y las ventas podemos estimar la segunda cifra.'}], ['Calcular mi rentabilidad', '¿Es viable mi negocio?']);
    if (u <= 0) return R('Viabilidad', [{t: 'p', x: 'Si no queda dinero libre al mes, la inversión no se recupera. Primero conviene revisar el precio, el costo o los gastos fijos.'}], ['Calcular mi rentabilidad', '¿Conviene más ajustar el precio o vender más?']);
    const m = f.inversion / u;
    return R('Viabilidad', [{t: 'cuentas', x: [['Inversión', pesos(f.inversion)], ['Queda libre al mes', pesos(u)], ['Tiempo para recuperarla', m < 1 ? 'menos de un mes' : `${num(m, m < 10 ? 1 : 0)} ${num(m, m < 10 ? 1 : 0) === '1' ? 'mes' : 'meses'}`, 'total']]}, {t: 'p', x: m <= 12 ? 'Es un plazo corto. Confirme que la cifra mensual provenga de ventas reales y no de una proyección.' : m <= 36 ? 'Verifique que la caja alcance para sostener el negocio durante ese tiempo, porque los primeros meses suelen dejar menos que el promedio.' : 'Es un plazo largo, en el que pueden cambiar el arriendo, los costos y la competencia. Explore una versión con menor inversión antes de comprometer el total.'}, {t: 'p', x: 'Si la ganancia mensual fuera un 30 % menor, tardaría ' + num(m / .7, m < 7 ? 1 : 0) + ' meses. Conviene decidir también con ese escenario.'}], ['¿Es viable mi negocio?', 'Calcular el peor escenario', 'Opciones de financiación']);
  }
  function finPitch(e) {
    const f = e.ficha, c = cuentas(f), minus = t => /^[A-ZÁÉÍÓÚ][a-záéíóú]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
    const cli = minus(f.cliente || 'mis clientes'), pr = `Trabajo con ${cli}.` + (f.problema ? ` Hoy pierden tiempo o dinero porque ${minus(f.problema)}.` : '');
    const partes = [pr, f.idea ? `Les ofrezco ${minus(f.idea)}.` : '', f.logro ? `Ya puedo mostrar un resultado: ${minus(f.logro)}.` : '', c.margen > 0 ? `Cada venta deja ${pesos(c.margen)}.` : '', f.pide ? `Hoy busco ${minus(f.pide)}.` : ''].filter(Boolean);
    return R('Ventas', [{t: 'h', x: 'Su pitch de treinta segundos'}, {t: 'caso', x: partes.join(' ')}, {t: 'copiar', x: 'Copiar el pitch', de: [{t: 'p', x: partes.join(' ')}]}, {t: 'p', x: f.logro ? 'Practíquelo en voz alta y con cronómetro. Si supera los treinta segundos, retire adjetivos, no cifras.' : 'Aún necesita una evidencia. Un solo cliente que pague fortalecería el pitch de manera considerable.'}], ['Presentar el negocio a inversionistas', 'Calcular mi rentabilidad', 'Cómo conseguir los primeros clientes']);
  }

  /* ---------- Idea y tipo de negocio ---------- */
  const RE_VERBO = /\b(quiero|quisiera|me gustar[ií]a|pienso|planeo|voy a|estoy pensando en) (emprender (con|en)|montar|abrir|crear|lanzar|poner|iniciar|empezar|vender|fabricar|ofrecer|importar|producir)\b/i;
  function limpiarIdea(o) {
    let t = o.trim().replace(/\s+/g, ' ').replace(/^[¿¡]+|[.?!]+$/g, '');
    const v = t.search(RE_VERBO); if (v > 0) t = t.slice(v);
    t = t.replace(/^(hola|buen[oa]s( d[ií]as| tardes| noches)?|juan( david)?)[,.!\s]+/i, '');
    for (let i = 0; i < 3; i++) t = t.replace(/^(yo |ya |es que |bueno,? |mira,? |la idea es |mi (idea|negocio|proyecto|emprendimiento) (es|consiste en|se trata de) |(quiero|quisiera|me gustar[ií]a|pienso|planeo|estoy pensando en|voy a|tengo (la idea de|una idea de|pensado)) |(emprender|montar|abrir|crear|lanzar|poner|iniciar|empezar|hacer|vender|vendo|vendemos|fabrico|fabricar|ofrezco|ofrecer|produzco|producir|importar|importo|hago|tengo) |(un )?(negocio|emprendimiento|empresa) (de|para) |(con|en|a) )/i, '');
    t = t.split(/,|;| y (?:lo|la|los|las|me|cobro|vendo|gasto|pago|tengo)\b| a \$?\d| por \$?\d/i)[0].trim();
    t = t.replace(/^(unas?|unos)? ?\d[\d.]*\s+/, '').replace(/\s+(al (mes|d[ií]a)|por (semana|mes|d[ií]a)|mensuales|diari[oa]s)\b.*$/i, '');
    return t.length > 1 ? mayus(t.slice(0, 90)) : null;
  }
  const tipoDe = f => f.tipo ? K.TIPOS.find(t => t.id === f.tipo) : null;
  const tipoEn = t => K.TIPOS.find(x => x.re.test(t));
  const RE_IDEA = /^(hola |buenas |buenos dias |buenas tardes |juan )*(yo )?((quiero|quisiera|me gustaria|pienso|planeo|estoy pensando en|voy a|tengo pensado|tengo la idea de) (emprender (con|en)|montar|abrir|crear|lanzar|poner|iniciar|empezar|hacer|vender|fabricar|ofrecer|importar|producir)|tengo (un|una|mi) (negocio|tienda|empresa|emprendimiento|local|proyecto|taller|restaurante|marca|idea (de|para))|mi (idea|negocio|proyecto|emprendimiento) (es|consiste|se trata)|vendo|vendemos|fabrico|ofrezco|produzco|hago|importo|soy (duen|independiente|emprendedor))/;
  const NO_IDEA = /(crear|abrir|hacer|montar|tener|registrar) (una |mi |la )?(empresa|sas|sociedad|plan de negocio|encuesta|pitch|presentacion|las cuentas|el diagnostico|un credito)\b(?! de)|vender (mas|online)\b|vender (mi|la|nuestra) (empresa|negocio)\b|vender (por|en) (mercado|instagram|facebook|whatsapp|internet|linea|amazon|redes|tik)|otr[oa] (sede|sucursal|local|punto|tienda)|segund[oa] (local|sede)|no se (en )?que|vend(o|emos) (muy |bastante )?(poco|menos)\b|una idea$|(crear|hacer|montar|tener|lanzar|construir|armar) (una? |mi |la |el |unos |los )?(marca|tablero|dashboard|estrategia|chat ?bot|bot|agente|asistente|logo|nombre|dofa|indicadores|objetivos|identidad|automatizacion)\b(?! (de|para) (ropa|moda|zapatos|joyas|cosmeticos|cafe|comida))/;

  /* ---------- Búsqueda en el conocimiento ---------- */
  const VACIAS = new Set('a al algo ante aqui asi aun con como cual cuales cuando cuanta cuanto cuantos de del desde donde el ella ellos en entre era es esa ese eso esta estan estar este esto estoy fue ha hace hacer hacia hay la las le les lo los mas me mi mis mucho muy necesito nada ni no nos o para pero poco por porque puede puedo que quien quiero se sea ser si sin sobre son su sus tambien te tengo tiene toda todo tu tus un una uno unos y ya yo debo deberia juan david gracias hola favor quisiera saber decir explica explicame ayuda ayudame mejor'.split(' '));
  const raizDe = w => { w = w.replace(/(es|s)$/, ''); return w.length > 6 ? w.slice(0, 6) : w; };
  const bolsa = t => norm(t).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length > 2 && !VACIAS.has(w)).map(raizDe);
  const INDICE = K.TEMAS.map(t => ({t, fuerte: new Set(bolsa(t.t + ' ' + t.k)), debil: new Set(bolsa([t.r, ...(t.p || []), ...(t.l || []), t.n || ''].join(' ')))}));
  const FREQ = {}; INDICE.forEach(x => new Set([...x.fuerte, ...x.debil]).forEach(w => { FREQ[w] = (FREQ[w] || 0) + 1; }));
  const peso = w => FREQ[w] ? Math.log(1 + INDICE.length / FREQ[w]) : 0;
  const VOCAB = Object.keys(FREQ).filter(w => w.length > 4);
  function casi(a, b) { // una letra de diferencia
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function buscar(t) {
    const n = norm(t), ws = [...new Set(bolsa(t))].map(w => FREQ[w] || w.length < 5 ? w : VOCAB.find(v => casi(w, v)) || w);
    return INDICE.map(({t: tema, fuerte, debil}) => {
      let s = tema.re.test(n) ? tema.g || 6 : 0;
      ws.forEach(w => { if (fuerte.has(w)) s += 1.5 * peso(w); else if (debil.has(w)) s += .45 * peso(w); });
      return {tema, s};
    }).sort((a, b) => b.s - a.s);
  }

  /* ---------- Respuestas ---------- */
  const R = (area, bloques, chips = []) => ({area, bloques, chips});
  function deTema(t, f) {
    const b = [{t: 'p', x: t.r}];
    if (t.p) b.push({t: 'ol', x: t.p}); if (t.l) b.push({t: 'ul', x: t.l});
    if (t.e) b.push({t: 'p', x: `Ejemplo: ${t.e.charAt(0) === '«' || /^\d/.test(t.e) ? t.e : t.e.charAt(0).toLowerCase() + t.e.slice(1)}`});
    if (t.n) b.push({t: 'p', x: t.n}); if (t.c) b.push({t: 'caso', x: t.c});
    if (t.f) b.push({t: 'fuente', x: [t.f, t.f2].filter(Boolean)});
    return R(t.a, b, t.s);
  }
  function deJD(t) {
    const j = K.JD.find(x => x.re.test(t)), b = [{t: 'p', x: j.r}];
    if (j.l) b.push({t: 'ul', x: j.l});
    if (j.irA) b.push({t: 'ir', x: j.irA[0], u: j.irA[1]}); if (j.enlace) b.push({t: 'ir', x: j.enlace[0], u: j.enlace[1]});
    return R('Sobre mí', b, j.s || ['Su experiencia en el sector financiero', 'Sus herramientas', 'Hablar con usted en persona', '¿Es viable mi negocio?']);
  }
  const NOMBRES = K.AREAS.map(x => x.t), INICIO = [...NOMBRES, 'Ver un ejemplo de análisis', 'Tengo una vacante'];
  const saludo = () => ({...R('', [{t: 'p', x: 'Hola, soy Juan, consultor empresarial en versión virtual. Le ayudo a decidir con cifras: si un negocio es viable, qué proceso automatizar o por dónde comenzar con la IA.'}, {t: 'p', x: 'Elija un tema o cuénteme su caso.'}], INICIO), inicio: true});

  /* Una de las seis áreas: la viabilidad comienza el diagnóstico; las demás abren con las preguntas más frecuentes */
  const deArea = (e, x) => x.ruta ? iniciar(e, x.ruta, [{t: 'p', x: x.r}]) : R(x.a, [{t: 'p', x: x.r}], x.s);
  const RE_SERVICIOS = /(en que|con que|como|que) (temas )?(me |nos |le )?(puede|puedes|podria|podrias) (asesor|ayud|apoy|orient|aport)|que (servicios|asesorias?|temas) (ofrece|ofreces|presta|tiene|tienes|maneja|atiende|domina)|(necesito|busco|quiero|requiero|contratar) (un |una |a un )?(consultor|consultoria|asesor|asesoria|asesoramiento)( empresarial| de negocios| de empresas)?$|que hace un consultor|^(servicios de )?consultor(ia)?( empresarial| de negocios)?$|en que (me |nos )?asesora|^(me |nos )?(ayuda|ayudas|orienta|apoya|puede ayudar(me|nos)?)( usted)? (con|en) (un|mi|este|el) (proyecto|caso|problema|tema)$/;
  const servicios = () => R('', [{t: 'p', x: 'Asesoro en seis temas:'}, {t: 'ul', x: K.AREAS.map(x => x.d)}, {t: 'p', x: 'También respondo sobre precios, ventas, financiación, trámites en Colombia y mi experiencia profesional. ¿Por dónde comenzamos?'}], NOMBRES);
  /* «¿Y cuánto cuesta?», «¿y los riesgos?»: se entiende con el tema que se venía tratando */
  const HILO = [
    [/^(y )?(eso )?(cuanto|que) (me |nos )?(cuesta|vale|cobran|valdria|costaria|sale)( (eso|uno|una|hacerlo|implementarlo|montarlo))?$|^(y )?(el |los )?(costos?|precios?)$/, {chatbot: 'costoia', agentes: 'costoia', implementaria: 'costoia', automatizar: 'costoia', herramientasauto: 'costoia', riesgosia: 'costoia', nombremarca: 'marca', identidad: 'marca', construirmarca: 'marca'}],
    [/^(y )?((que|cuales) )?(son )?(los |tiene )?(riesgos?|peligros?)( tiene| hay)?$|^(y )?es segur[oa]$/, {chatbot: 'riesgosia', agentes: 'riesgosia', implementaria: 'riesgosia', automatizar: 'riesgosia', costoia: 'riesgosia', herramientasauto: 'riesgosia'}],
    [/^(y )?(por donde|como|con que) (empiezo|comienzo|empezamos|lo hago|se hace|empezar)$/, {automatizar: 'queautomatizar', herramientasauto: 'queautomatizar', agentes: 'implementaria', costoia: 'implementaria', riesgosia: 'implementaria', chatbot: 'implementaria', dofa: 'estrategia', objetivos: 'estrategia', predecir: 'calidad', tablero: 'indicadores', nombremarca: 'construirmarca', identidad: 'construirmarca'}]
  ];

  /* Ofrece una ruta como respuesta a ciertos temas */
  const RE_RUTA = [
    ['ahorro', /cuant[oa]s?( dinero| plata| tiempo| horas)? (me |se |nos )?(ahorr\w+|puedo ahorrar).{0,40}(automatiz|\bia\b|chat ?bot|sistema|robot)|automatiz\w+.{0,34}(ahorr\w+|retorno|\broi\b|vale la pena|se justifica|se paga)|(retorno|\broi\b|vale la pena|se justifica|ahorro|conviene).{0,24}automatiz|calcul\w+ (el )?ahorro/],
    ['retorno', /recuper\w+ .{0,16}(inversion|plata|dinero|capital|invertido)|payback|retorno (de|sobre) (la |mi )?inversion|\broi\b/],
    ['pitch', /(prepar|arm|hac|escrib|practic|ayud)\w* (mi |un |el |con (mi|el) )?(pitch|discurso)|elevator|^(mi )?pitch$/],
    ['cac', /cuanto (me )?(cuesta|vale|gasto).{0,14}(consegu|traer|atraer|adquir)\w* (un |a un |cada )?cliente|costo de (adquisicion|conseguir)|\bcac\b|\bltv\b/],
    ['peor', /peor (escenario|caso)|cuanto (puedo|podria) perder|riesgo (de|del) (un |una )?(falla|error|negocio)|calcular (el )?riesgo/],
    ['caja', /meses de caja|cuanto (tiempo )?(aguanto|me alcanza|me dura)|runway|se me acaba la plata/],
    ['capital', /cuant[oa] (dinero|plata|capital|inversion)? ?(necesito|se necesita|hay que tener|debo tener|requiero|cuesta|vale) ?(para )?(empezar|emprender|abrir|montar|arrancar|iniciar)|capital inicial|inversion inicial/],
    ['cuentas', /hac(er|eme|emos) (las |mis )?cuentas|punto de equilibrio|cuant[oa]s? (ventas )?(debo|tengo que|necesito) vender|calcul\w+ (mi |el |la )?(margen|ganancia|utilidad|punto|rentabilidad)|(?:es|sera|seria) rentable|cuanto gano|cuant[oa]s? ventas|\bmargen\b|no (me |nos )?(queda|deja|rinde) (el |la |nada de )?(dinero|plata|ganancia|utilidad|nada)|pierd\w+ (dinero|plata)|trabajo a perdida/],
    ['diagnostico', /evalu\w+ (mi|la|una|un|esta|este|el|otra|nuestr[oa]) (idea|negocio|proyecto|emprendimiento|empresa|viabilidad)|^evalu\w+$|diagnostic|analiz\w+ (mi|la) (idea|negocio)|revis\w+ (mi|la) (idea|negocio)|que (opinas|piensas) de mi|es buena idea|consult(ar|a) (un|mi) (emprend|idea|negocio)|viabilidad|factibilidad|\b(es|sera|seria|son|resulta) (un (negocio|proyecto) )?(viable|factible)|(negocio|idea|proyecto|empresa) (es |sea |seria )?(viable|factible)|(vale la pena|conviene) (abrir|montar|poner|crear|emprender|lanzar)/]
  ];
  const ENTRADA = {
    diagnostico: 'La viabilidad se decide con cuatro cifras: precio, costo por venta, gastos fijos y ventas posibles. Le haré unas preguntas breves; si no conoce alguna respuesta, indíquelo y continuamos.', ahorro: 'Con cuatro datos calculo cuánto cuesta hoy la tarea y hasta cuánto conviene invertir en automatizarla.', retorno: 'Con dos cifras calculo en cuánto tiempo recuperaría la inversión.', cuentas: 'Con cuatro cifras calculo su margen y las ventas que necesita para alcanzar el equilibrio.',
    cac: 'Revisemos si cada cliente nuevo deja más de lo que cuesta conseguirlo.', peor: 'Calculemos cuántas ventas cubrirían el escenario más adverso.', caja: 'Con tres cifras estimo cuántos meses cubre su caja.',
    capital: 'Sumemos el costo de abrir, los meses que tardará en cubrir los gastos y un margen para imprevistos.', pitch: 'Preparemos un pitch de treinta segundos. Basta con respuestas breves.'
  };

  function pregunta(e, antes = []) {
    const ruta = RUTAS[e.ruta], s = ruta.pasos(e.ficha).find(p => e.ficha[p] == null && !e.saltos.includes(p));
    if (!s) { const fin = ruta.fin(e); e.ruta = null; e.espera = null; return {...fin, bloques: [...antes, ...fin.bloques]}; }
    e.espera = s; e.intentos = 0;
    return R(ruta.area, [...antes, {t: 'p', x: Q[s].q(e.ficha)}], Q[s].chips);
  }
  function iniciar(e, nombre, antes) {
    e.ruta = nombre; e.saltos = [];
    if (/cac|peor|caja|capital|pitch|ahorro|retorno/.test(nombre)) RUTAS[nombre].pasos(e.ficha).concat(nombre === 'peor' ? ['falla'] : []).forEach(p => { if (!/precio|costo|fijos|ventas|idea|cliente|ganancia/.test(p)) delete e.ficha[p]; });
    return pregunta(e, antes || [{t: 'p', x: ENTRADA[nombre]}]);
  }

  /* «¿Y si subo el precio 10 %?» */
  function supuesto(e, t) {
    if (!/^(y |que pasa |que pasaria |pero )*si\b|^(subir|bajar|cambiar) (el |los |las )?(precio|costo|ventas|gasto)/.test(t)) return null;
    const f = e.ficha, campo = /precio|cobr/.test(t) ? 'precio' : /costo|insumo|cuesta/.test(t) ? 'costo' : /fijo|arriendo|gasto|nomina/.test(t) ? 'fijos' : /vend|venta|cliente|pedido/.test(t) ? 'ventas' : null;
    const n = cifras(t)[0]; if (!campo || !n) return null;
    const c = cuentas(f); if (c.margen == null || f[campo] == null) { return iniciar(e, 'cuentas', [{t: 'p', x: 'Para comparar necesito primero sus cifras actuales.'}]); }
    const baja = /baj|reduc|men(os|or)|descuento|rebaj|pierdo|quit/.test(t), signo = baja ? -1 : 1;
    let v; if (n.pct) v = f[campo] * (1 + signo * n.v / 100); else if (/\ba\b[^\d]*$/.test(n.izq) || /(es|fuera|cobro|vendo|cuesta|son)\W*$/.test(n.izq) && !/mas/.test(n.der)) v = n.v; else v = f[campo] + signo * n.v;
    if (campo !== 'ventas' && !n.plata && !n.pct && v > 0 && v < 1000) v *= 1000;
    v = Math.max(0, Math.round(v));
    const g = {...f, [campo]: v}, d = cuentas(g), NOM = {precio: 'precio', costo: 'costo por venta', fijos: 'gastos fijos', ventas: 'ventas al mes'}, mostrar = campo === 'ventas' ? num : pesos;
    const filas = [[mayus(NOM[campo]), `${mostrar(f[campo])} → ${mostrar(v)}`], ['Margen por venta', `${pesos(c.margen)} → ${pesos(d.margen)}`]];
    if (c.equilibrio && d.equilibrio != null) filas.push(['Punto de equilibrio', `${num(c.equilibrio)} → ${num(d.equilibrio)} ventas`, 'total']);
    if (c.utilidad != null && d.utilidad != null) filas.push(['Resultado del mes', `${pesos(c.utilidad)} → ${pesos(d.utilidad)}`, d.utilidad < 0 ? 'mal' : '']);
    let nota = '';
    if (campo === 'precio' && v > f.precio && c.margen > 0) nota = `Incluso con un ${pct((v - f.precio) / d.margen)} menos de ventas conservaría el resultado actual. Le sugiero probarlo primero con clientes nuevos.`;
    else if (campo === 'precio' && d.margen > 0 && c.margen > 0) nota = `Para conservar la ganancia actual tendría que vender ${num(c.margen / d.margen, 2)} veces lo que vende hoy.`;
    else if (d.margen <= 0) nota = 'Con ese cambio, cada venta dejaría de generar ganancia.';
    else if (d.utilidad != null) nota = lecturaDe(g, d);
    e.propuesta = {campo, v};
    return R('Finanzas', [{t: 'cuentas', x: filas}, {t: 'p', x: nota}], ['Usar esta cifra', '¿Conviene más ajustar el precio o vender más?', 'Calcular el peor escenario']);
  }
  function palancas(e) {
    const f = e.ficha, c = cuentas(f);
    if (c.margen == null || f.fijos == null || !f.ventas) return iniciar(e, 'cuentas', [{t: 'p', x: 'Lo comparo con sus cifras. Aún faltan algunas.'}]);
    const x = [['Precio', f.ventas * f.precio * .1], ['Ventas', Math.max(0, f.ventas * c.margen * .1)], ['Costo', f.ventas * f.costo * .1], ['Gastos fijos', f.fijos * .1]].sort((a, b) => b[1] - a[1]);
    return R('Finanzas', [{t: 'p', x: 'Esta sería la ganancia adicional al mes si mejora cada cifra un 10 %:'}, {t: 'palancas', x: x.map(([n, v]) => [n, v, pesos(v)])}, {t: 'p', x: x[0][0] === 'Precio' ? `En su caso, el precio pesa ${x.find(y => y[0] === 'Ventas')[1] ? num(x[0][1] / x.find(y => y[0] === 'Ventas')[1], 1) + ' veces más que vender más' : 'más que cualquier otro cambio'}, siempre que los clientes lo acepten.` : `Comience por ${x[0][0].toLowerCase()}: es donde un cambio pequeño modifica más el resultado.`}], ['¿Y si aumento el precio 10 %?', 'Cómo definir el precio', 'Fidelizar clientes']);
  }
  function meta(e, t) {
    const m = t.match(/(?:ganar(?:me|se)?|sacar(?:me|le)?|quedar(?:me|en)?|utilidad de|libres?)\D{0,24}/); if (!m || !/quiero|necesito|para|cuanto|cuantas|como/.test(t)) return null;
    const n = cifras(t).filter(x => !x.pct && (x.plata || x.v >= 10000)).pop(); if (!n) return null;
    const f = e.ficha, c = cuentas(f);
    if (!(c.margen > 0)) return iniciar(e, 'cuentas', [{t: 'p', x: `Tomo nota: su meta es ganar ${pesos(n.v)} al mes. Para calcular las ventas necesarias requiero sus cifras.`}]);
    const v = Math.ceil(((f.fijos || 0) + n.v) / c.margen);
    return R('Finanzas', [{t: 'cuentas', x: [['Meta de ganancia', `${pesos(n.v)} al mes`], ['Ventas necesarias', `${num(v)} al mes`, 'total'], ['Por día de trabajo', num(v / DIAS, 1)], ...(f.ventas ? [['Ventas actuales', `${num(f.ventas)} al mes`]] : [])]}, {t: 'p', x: f.ventas && v > f.ventas * 2 ? 'Es más del doble de sus ventas actuales. Antes de buscar tantos clientes, conviene revisar el efecto de un aumento de precio.' : 'Verifique si cuenta con el tiempo y la capacidad para entregar esa cantidad. De lo contrario, el precio es la mejor alternativa.'}], ['¿Y si aumento el precio 10 %?', 'Cómo conseguir los primeros clientes', 'Identificar el cuello de botella']);
  }

  /* Descripción de un negocio en texto libre */
  function describir(e, t, original) {
    const f = e.ficha, tp = tipoEn(t), idea = limpiarIdea(original), datos = etiquetar(enCifras(t));
    ['cliente', 'pagos', 'precio', 'costo', 'fijos', 'ventas', 'etapa'].forEach(k => delete f[k]);
    f.idea = idea; f.tipo = tp ? tp.id : null; Object.assign(f, datos);
    const et = etapaDe(t); if (RE_VERBO.test(t) && !/ya vend|vendo\b/.test(t)) f.etapa = 'idea'; else if (et && et !== 'idea') f.etapa = et;
    const para = original.match(/\bpara ((?!que\b|vender|hacer|mi\b)[^,.;]{4,60})/i); if (para) f.cliente = mayus(para[1].trim());
    const T = tp || K.TIPO_GENERAL, b = [{t: 'p', x: `En ${T.n}, el riesgo principal suele ser ${T.riesgo}. La primera cifra que conviene conocer es ${T.cifra}.`}];
    if (T.nota) b.push({t: 'p', x: T.nota});
    b.push({t: 'p', x: 'Revisemos el suyo.'});
    return iniciar(e, 'diagnostico', b);
  }

  const RE_CRISIS = /suicid|matarme|quitarme la vida|no quiero (vivir|seguir viviendo)|acabar con mi vida|hacerme dano|morirme|ya no aguanto (mas )?(la vida|vivir)/;
  const RE_ILEGAL = /\bcocaina|marihuana ilegal|narco|lav(ar|o|amos) (dinero|activos|plata)|lavado de (dinero|activos)|piramide|esquema ponzi|captar dinero|evadir (impuestos|iva)|factur\w+ fals|contrabando|replicas?\b|imitacion|falsificad|rese.as falsas|seguidores falsos|comprar (rese.as|seguidores)|vender armas|estaf/;
  const RE_JD = /cuanto cobras?( usted| por (la |una |su )?(consult|asesor|hora|servicio)\w*)?$|cuanto (cuesta|vale) (la |una |su )?(consultoria|asesoria|consulta)\b|\bhonorarios\b|consult(a|oria) (es |tiene )?(gratis|gratuita|costo)|(que|cual|cuanta) experiencia (tiene|tienes)|experiencia en (el sector|banca|bancos|datos|comercio)|\bjuan\b|\bpachon\b|quilate|tecompro|price ?x|\blili\b|\bvioleta\b|\bwarren\b|value management|gestion del valor|lean portfolio|(su|tu) portafolio de productos|(que|cuales) productos (digitales )?(tiene|tienes|ha|has|cre[oa]|puedo (usar|probar))|(sus|tus) productos|como decide que producto|(tu|su) (creador|autor)|quien (te|la) (hizo|creo)|(hablar|contactar|escribir)(le)? (con|a) (el|juan)|contratarl[oe]|hoja de vida|\bcv\b|quien (eres|es usted)|(cuentame|hablame|cuenteme|hableme) (mas )?(de|sobre) (ti|usted)|(hablar|conversar|reunirme|contactar) con(tigo| usted)|conocer (su|tu) (experiencia|trayectoria|perfil)|(ha|has) (trabajado|estudiado|fundado)|que (estudio|estudiaste)\b|^(su|sus|tu|tus) (experiencia|herramienta|proyecto|formacion|estudio|habilidad)|\bvacante\b|reclutador|proceso de seleccion|(busc|necesit|requer|contrat)\w* (a )?(un |una |el |la )?(buen |buena )?(cientific|analista|profesional de datos|ingenier[oa] (industrial|de datos))|oferta (laboral|de trabajo|de empleo)|\best(a|as) disponible|disponibilidad (laboral|para trabajar)|(como|donde) (te|lo|le) (contact|escrib|llam|ubic)|(tiene|tienes|cual es (su|tu)|dame (su|tu)|(su|tu)) (numero|telefono|celular|correo|whats ?app)|\bmar[yi]\b|\bmery\b|mesa ejecutiva|informe (diario|del dia|de hoy)|(que|cuales|las|ultimas|hay) (son )?(las )?(tendencias|noticias|novedades)|asesora? de seguros|siniestralidad|anomalias?\b|ciberseguridad|promesas? de entrega|que proyectos (tienes?|has? (hecho|desarrollado)|hizo)\b|(experiencia|proyectos?)( tienes?| ha hecho| hizo)? (en|de|sobre) (el sector |la )?(logistica|seguros|asegurador|fraude|ciencia de datos|machine learning)/;
  const ES_PREGUNTA = /^(que|como|cual|cuales|cuando|cuanto|cuanta|cuantos|cuantas|donde|por que|para que|quien|es |son |puedo|debo|deberia|tengo que|hay|se puede|sirve|conviene|me conviene|explica|dime|ayuda)\b/;

  /* ---------- Un turno de conversación ---------- */
  /* «Hola, Juan, quiero vender arepas»: el saludo con nombre no es una pregunta sobre él */
  const sinNombre = x => x.replace(/^((?:hola|buen[oa]s?(?: d[ií]as?| tardes| noches)?|hey|oye|gracias)[\s,]+)juan(?: david)?(?: pach[oó]n)?\b[\s,.:!]*/i, '$1').replace(/^juan(?: david)?\s*[,:]\s*/i, '');
  function responder(estado, mensaje) {
    const e = JSON.parse(JSON.stringify(estado)), original = sinNombre(String(mensaje).slice(0, 600)), t = norm(original), tc = enCifras(t), f = e.ficha;
    const listo = r => { e.tema = r.tema || null; return {estado: e, respuesta: r}; };
    if (!/[a-z0-9]/.test(t)) return listo(e.espera ? R(RUTAS[e.ruta].area, [{t: 'p', x: Q[e.espera].q(f)}], Q[e.espera].chips) : R('', [{t: 'p', x: 'Escríbame su idea o su pregunta.'}], INICIO));

    if (RE_CRISIS.test(t)) { e.ruta = null; e.espera = null; return listo(R('', [{t: 'p', x: 'Lamento que esté pasando por esto. Lo que siente importa mucho más que cualquier negocio.'}, {t: 'p', x: 'Si está en Colombia, llame a la Línea 106: es gratuita y atiende las 24 horas. Si hay un peligro inmediato, marque el 123. Si está en otro país, busque la línea de emergencias de su ciudad.'}, {t: 'p', x: '¿Hay alguien de confianza que pueda acompañarle en este momento?'}], [])); }
    if (RE_ILEGAL.test(t) && !/evit|preven|como (se )?(sabe|reconozco)|denunci|me estafaron|protege/.test(t)) return listo(R('', [{t: 'p', x: 'No me es posible orientar esa actividad, porque es ilegal o puede perjudicar a otras personas. Si desea participar en el mismo mercado dentro del marco legal, con gusto lo revisamos con cifras.'}], ['Evaluar mi idea', 'Obligaciones con el consumidor', 'Impuestos al empezar']));
    if (/^(empezar de nuevo|nueva consulta|reiniciar|borrar( todo)?|comenzar de nuevo|otra idea|evaluar otra idea)$/.test(t)) { const n = nuevo(); return {estado: n, respuesta: saludo()}; }
    if (/^(usar esta cifra|usar (este|ese) (precio|valor)|aplicalo|dejalo asi)$/.test(t) && e.propuesta) { f[e.propuesta.campo] = e.propuesta.v; e.propuesta = null; return listo(finCuentas(e)); }

    if (/^ver un ejemplo/.test(t)) {
      const n = nuevo(), x = n.ficha = {...K.EJEMPLO}, r = finCuentas(n);
      const antes = [{t: 'p', x: `Tomemos un caso ficticio: un negocio de ${x.idea.toLowerCase()}. Cobra ${pesos(x.precio)}, cada almuerzo le cuesta ${pesos(x.costo)}, paga ${pesos(x.fijos)} de gastos fijos al mes y vende ${x.ventas}.`}];
      return {estado: n, respuesta: {...r, bloques: [...antes, ...r.bloques, {t: 'p', x: 'Lo siguiente es saber qué cifra conviene mover primero. Puede preguntármelo o cambiar los valores en la ficha.'}]}};
    }

    /* Respuesta a una pregunta pendiente */
    if (e.espera && e.ruta) {
      const s = e.espera, abierta = /idea|cliente|problema|logro|pide|tarea/.test(s), otra = RE_RUTA.find(([n, re]) => n !== e.ruta && re.test(t));
      const duda = (/\?/.test(original) || ES_PREGUNTA.test(t)) && !NOSE.test(t);
      if (/^(cancelar|salir|parar|detente|ya no|terminar|dejemoslo)\b/.test(t)) { e.ruta = null; e.espera = null; return listo(R('', [{t: 'p', x: 'De acuerdo, lo dejamos en este punto. La ficha conserva la información registrada.'}], INICIO)); }
      if (otra && !abierta) return listo(iniciar(e, otra[0]));
      if (duda) { const r = consultar(e, t, original, true); if (r) return listo({...r, bloques: [...r.bloques, {t: 'h', x: 'Retomemos su negocio'}, {t: 'p', x: Q[s].q(f)}], chips: Q[s].chips}); }
      if (NOSE.test(t)) { e.saltos.push(s); return listo(pregunta(e, [{t: 'p', x: s === 'cliente' ? 'Lo dejamos pendiente. Es lo primero que conviene averiguar.' : 'Lo dejamos pendiente y continuamos.'}])); }
      if (s === 'cliente' && !e.intentos && /^(a |para )?(todo el mundo|todos|todas|todo tipo de (personas|clientes)|cualquier(a| persona)|la gente|gente|personas|publico en general)$/.test(t)) { e.intentos = 1; return listo(R('Mercado', [{t: 'p', x: 'Un público tan amplio es difícil de encontrar y de convencer. ¿Qué grupo paga más hoy por resolver ese problema, y dónde se encuentra?'}], ['Familias con hijos', 'Dueños de negocios', 'Todavía no lo sé'])); }
      const datos = abierta || /ahorro|retorno/.test(e.ruta) ? {} : etiquetar(tc); // «40 al día» es la tarea que se automatiza, no las ventas
      const v = Q[s].lee(tc, original);
      if (v != null && v !== '' || s === 'logro' && v === '') {
        Object.entries(datos).forEach(([k, x]) => { if (k !== s) f[k] = x; });
        f[s] = v; if (s === 'idea') { const tp = tipoEn(t); f.tipo = tp ? tp.id : null; }
        const eco = [];
        if (s === 'costo' && f.precio) { const c = cuentas(f); eco.push({t: 'p', x: c.margen > 0 ? `Cada venta le deja ${pesos(c.margen)}, el ${pct(c.parte)} del precio.` : `Con ese costo, cada venta ${c.margen < 0 ? `genera una pérdida de ${pesos(-c.margen)}` : 'no deja ganancia'}. Continuemos para dimensionar el efecto.`}); }
        if (s === 'fijos' && cuentas(f).equilibrio) eco.push({t: 'p', x: `Necesita ${plural(cuentas(f).equilibrio, 'venta')} al mes para alcanzar el equilibrio.`});
        if (s === 'idea' && e.ruta === 'diagnostico') { const T = tipoDe(f) || K.TIPO_GENERAL; eco.push({t: 'p', x: `En ${T.n}, el riesgo principal suele ser ${T.riesgo}. La primera cifra que conviene conocer es ${T.cifra}.`}); }
        return listo(pregunta(e, eco));
      }
      if (++e.intentos > 1) { e.saltos.push(s); return listo(pregunta(e, [{t: 'p', x: 'Dejemos ese dato pendiente.'}])); }
      const r = consultar(e, t, original, true);
      if (r) return listo({...r, bloques: [...r.bloques, {t: 'h', x: 'Retomemos su negocio'}, {t: 'p', x: Q[s].q(f)}], chips: Q[s].chips});
      return listo(R(RUTAS[e.ruta].area, [{t: 'p', x: /precio|costo|fijos|ventas|pauta|nuevos|veces|ganancia|falla|caja|sale|entra|apertura|meses|repite|minutos|sueldo|inversion|queda/.test(s) ? `Necesito una cifra, por ejemplo ${s === 'minutos' ? '«5 minutos»' : s === 'repite' ? '«40 al día»' : '«25 mil» o «1.200.000»'}. Si no la tiene, escriba «no lo sé» y continuamos.` : 'No logré interpretar la respuesta. ¿Podría expresarla de otra forma?'}, {t: 'p', x: Q[s].q(f)}], Q[s].chips));
    }
    return listo(consultar(e, t, original, false));
  }

  /* «Necesito ayuda con mi negocio»: antes de responder conviene saber qué le preocupa */
  const RE_NEGOCIO = /^(me )?(puede|puedes|podria) (ayudar|asesorar|orientar)(me|nos)?( (con|en))? (mi|nuestr[oa]|el|la) (negocio|empresa|emprendimiento|pyme)$|^(hola |buen[oa]s (dias |tardes |noches )?|juan )*((yo )?(necesito|quiero|busco|quisiera|me gustaria|requiero) )?(una? )?(ayuda|asesoria|orientacion|consejos?|mejorar|ayudar|asesorar)( (con|para|en|de|a))?( (mejorar|crecer|organizar))? ?(mi|el|nuestro|nuestra|la) (negocio|empresa|emprendimiento|pyme)$|^mi (negocio|empresa|emprendimiento) (va|anda|esta) (muy )?(mal|regular|estancad[oa]|en crisis)$/;
  const PREOCUPA = ['Vendo poco', 'Vendo, pero no queda dinero', 'La operación es lenta', 'No tenemos un rumbo claro', 'Quiero automatizar tareas'];

  function consultar(e, t, original, corta) {
    const f = e.ficha, tc = enCifras(t);
    const x = e.tema && HILO.find(([re, m]) => re.test(t) && m[e.tema]), sigue = x && K.TEMAS.find(y => y.id === x[1][e.tema]); if (sigue) return {...deTema(sigue, f), tema: sigue.id};
    if (RE_JD.test(t)) return deJD(t);
    if (!corta && RE_NEGOCIO.test(t)) return R('', [{t: 'p', x: 'Con gusto. ¿Qué le preocupa más hoy? A partir de su respuesta llegamos a una cifra y a un primer paso.'}], PREOCUPA);
    if (!corta) {
      if (/^(hola|buen[oa]s|buen dia|hey|que tal|saludos|holi)\b.{0,24}$/.test(t)) return saludo();
      if (/^(muchas |mil )?gracias|^(ok|listo|perfecto|genial|vale|entendido|super|excelente|de acuerdo)\b.{0,18}$/.test(t)) return R('', [{t: 'p', x: 'Con gusto. Si lo desea, continuamos con otra cifra u otra idea.'}], f.precio ? ['¿Conviene más ajustar el precio o vender más?', 'Preparar mi pitch', 'Hablar con usted en persona'] : INICIO);
      if (/^(chao|adios|hasta luego|nos vemos)/.test(t)) return R('', [{t: 'p', x: 'Hasta luego. Le deseo éxito con su negocio.'}], []);
      const area = K.AREAS.find(x => x.re.test(t)); if (area) return deArea(e, area);
      if (RE_SERVICIOS.test(t) || /que (puedes|sabes|haces|hace usted)|^que haces?$|para que sirves?|como funcionas|^ayuda$|^menu$|en que me (puedes? )?ayud/.test(t)) return servicios();
      if (/eres (un |una )?(bot|robot|ia|persona|humana?|inteligencia|real)|con quien hablo|eres de verdad/.test(t)) return R('', [{t: 'p', x: 'Esta es mi versión virtual: un programa que responde con reglas, cálculos y fuentes revisadas. No utiliza IA generativa ni guarda lo que usted escribe.'}, {t: 'p', x: 'Si prefiere conversar conmigo en persona, escríbame por LinkedIn.'}], ['Hablar con usted en persona', ...INICIO.slice(0, 3)]);
      if (/^(ficha|resumen|mis (datos|cifras))$|que (llevas|tienes) anotado/.test(t) && f.precio) return finCuentas(e);
    }
    if (!corta) {
      const s = supuesto(e, tc); if (s) return s;
      if (/(conviene|mejor|pesa|impacta).{0,30}(precio|vender mas|costo)|que (cifra|palanca) (muevo|mejoro)/.test(t) && !/que precio/.test(t)) return palancas(e);
      const m = meta(e, tc); if (m) return m;
    }
    const ruta = /que (tipo de )?negocios?\b|negocios? (mas )?rentables?|\ba (cuanto|como) |(estudio|analisis|informe) de (viabilidad|factibilidad)|que es (la |una )?(viabilidad|factibilidad)/.test(t) ? null : RE_RUTA.find(([, re]) => re.test(t));
    if (ruta && !corta && ruta[0] === 'diagnostico' && tipoEn(t)) { const o = original.replace(/^.*?\b(viable|factible|buena idea|vale la pena|conviene)\b[\s,:]*/i, ''); if (o.length > 5 && o.length < original.length && !/^(mi|el|este|un) (negocio|proyecto|idea|empresa)\W*$/i.test(o)) return describir(e, norm(o), o); }
    if (ruta && !corta && !(ruta[0] === 'cuentas' && Object.keys(etiquetar(tc)).length > 1)) {
      if (ruta[0] === 'cuentas') { const c = cuentas(f); if (c.utilidad != null) return finCuentas(e); }
      return iniciar(e, ruta[0]);
    }
    /* «Tengo un restaurante, ¿cómo atraigo más clientes?»: se guarda el negocio y se responde la pregunta */
    const doble = !corta && original.match(/^(.{0,20}\b(?:tengo|vendo|tenemos|vendemos|soy due[nñ][oa] de)\b[^,.;¿?]{3,80})[,.;]?\s+(?:y )?(¿?\s*(?:c[oó]mo|qu[eé]|cu[aá]nt[oa]s?|cu[aá]l|d[oó]nde|por qu[eé]|debo|puedo|me conviene|conviene)\b.+)$/i);
    if (doble) { const r = consultar(e, norm(doble[2]), doble[2], true); if (r && r.tema) { const n = norm(doble[1]), tp = tipoEn(n); f.idea = limpiarIdea(doble[1]) || f.idea; f.tipo = tp ? tp.id : null; return r; } }
    if (!corta && !NO_IDEA.test(t) && (RE_IDEA.test(t) || (RE_VERBO.test(t) && !ES_PREGUNTA.test(t)))) return describir(e, t, original);
    if (!corta) {
      const d = etiquetar(tc);
      if (d.pauta != null && d.precio == null && d.costo == null) { iniciar(e, 'cac'); Object.assign(f, d); return pregunta(e, []); }
      if (Object.keys(d).some(k => /precio|costo|fijos|ventas/.test(k)) && !(/^(que|como|cual)\b/.test(t) && Object.keys(d).length < 2)) {
        Object.assign(f, d); e.ruta = 'cuentas'; e.saltos = []; return pregunta(e, cuentas(f).margen != null && f.ventas == null ? [{t: 'p', x: lecturaDe(f)}] : []);
      }
    }
    /* Seguimiento del último tema */
    const [a, b] = buscar(t);
    if (a.s >= 5.2 || (a.s >= 3 && a.s > b.s * 1.25)) { const r = deTema(a.tema, f); return {...r, tema: a.tema.id}; }
    if (corta) return null;
    const palabras = bolsa(t).length, suelto = palabras && palabras <= 6 && !ES_PREGUNTA.test(t) && !/\?/.test(original) && !/^(no|necesito|me|se|creo|ya|mis?|los|las)\b/.test(t) ? tipoEn(t) : null;
    const tp = suelto && (suelto.id !== 'tienda' || /tienda|comercio|minimarket|papeleria|ferreteria|licorera|celular/.test(t)) ? suelto : null;
    if (tp && a.s < 4) return describir(e, t, original);
    const cerca = buscar(t).filter(x => x.s >= 1.8).slice(0, 3).map(x => x.tema.t);
    if (cerca.length) return R('', [{t: 'p', x: 'No tengo una respuesta exacta para esa consulta. Estos son los temas más cercanos que puedo atender:'}], [...cerca, 'Evaluar mi idea']);
    return R('', [{t: 'p', x: 'Esa consulta está fuera de los temas que puedo responder con respaldo. Asesoro en viabilidad de negocios, automatización, estrategia, marca, analítica de datos e implementación de IA.'}, {t: 'p', x: 'Si se trata de un caso particular, escríbame y lo revisamos en persona.'}], ['En qué puede asesorarme', '¿Es viable mi negocio?', 'Hablar con usted en persona']);
  }

  const nuevo = () => ({ficha: {}, ruta: null, espera: null, saltos: [], intentos: 0, tema: null, propuesta: null});
  const V = {areas: K.AREAS.map(x => [x.t, x.b]), nuevo, saludo, responder, cuentas, lineas, lecturaDe, graficoDe, pesos, num, leerMonto: t => dinero('x')(enCifras(norm(t))), leerVentas: t => Q.ventas.lee(enCifras(norm(t)), t), tipoEn: t => tipoEn(norm(t))};
  raiz.Asesor = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
