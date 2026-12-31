/* Pruebas del asesor: qué entiende, qué calcula y cómo habla. Se corren con: node pruebas/asesor.js */
const Asesor = require('../asesor/cerebro.js');

/* Mensaje y respuesta esperada: el tema, la ruta de preguntas o el tipo de respuesta */
const casos=[
['¿Cómo sé si mi idea funciona?','validar'],['como valido mi idea de negocio','validar'],['qué le pregunto a los clientes','entrevistas'],['Qué preguntar en una entrevista','entrevistas'],['que es un mvp','mvp'],['cómo hago un prototipo barato','mvp'],
['cual es mi cliente ideal','cliente'],['Definir mi cliente','cliente'],['como me diferencio de los demas','valor'],['Cómo explicar mi propuesta de valor','valor'],['ya hay mucha competencia en mi barrio','competencia'],['Cómo analizar la competencia','competencia'],['y si me copian la idea?','competencia'],
['Tamaño de mi mercado','mercado'],['cuántas personas puedo atender del mercado','mercado'],['no tengo ideas para emprender','sinidea'],['en qué puedo invertir 5 millones','sinidea'],['que negocio es rentable en colombia','sinidea'],['dame ideas de negocio','sinidea'],
['Qué indicadores debo medir','indicadores'],['Qué debo medir','indicadores'],['qué kpis uso','indicadores'],['mi negocio no funciona, lo cierro?','pivotar'],['¿Continuar o cerrar?','pivotar'],['Seguir o cerrar','pivotar'],['cuantas empresas quiebran','supervivencia'],['Cuántas empresas sobreviven en Colombia','supervivencia'],
['Cómo definir el precio','precio'],['Cómo poner el precio','precio'],['a cuanto debo vender','precio'],['creo que mi precio está muy bajo','precio'],['puedo regalar el producto al principio?','cobrar'],['Modelos de ingreso','ingresos'],['como monetizo mi app','ingresos'],['como hago una proyeccion de ventas','proyeccion'],['me puedo poner un sueldo?','sueldo'],['me pagan a 90 dias','plazos'],['cómo le vendo a empresas grandes','plazos'],
['Cómo conseguir los primeros clientes','primeros'],['no logro vender','primeros'],['necesito mas ventas','primeros'],['Publicidad con poco presupuesto','publicidad'],['vale la pena pautar en instagram','publicidad'],['Cómo buscar aliados','aliados'],['mis clientes no vuelven','retener'],['Fidelizar clientes','retener'],['Que los clientes vuelvan','retener'],['Vender en línea','enlinea'],['quiero vender por mercado libre','enlinea'],['cómo recibo pagos con Bre-B','pagos'],['Recibir pagos digitales','pagos'],['nequi o datafono','pagos'],
['Opciones de financiación','financiacion'],['de donde saco plata para empezar','financiacion'],['Fondo Emprender','fondoemprender'],['como me presento al fondo emprender del sena','fondoemprender'],['iNNpulsa','innpulsa'],['Cómo buscar inversionistas','inversionistas'],['cuanto vale mi empresa','inversionistas'],['me conviene un préstamo del banco','credito'],['Qué lleva un plan de negocio','plan'],
['persona natural o sas','formalizar'],['Persona natural o SAS','formalizar'],['tengo que registrar mi negocio?','formalizar'],['Pasos para crear una SAS','sas'],['como creo mi empresa','sas'],['cuanto cuesta crear una empresa','jovenes'],['Beneficio para menores de 35 años','jovenes'],['Impuestos al empezar','impuestos'],['tengo que cobrar iva','impuestos'],['necesito facturación electrónica?','impuestos'],['Registrar la marca','marca'],['cuanto vale registrar una marca','marca'],['Cómo registrar una marca','marca'],['Obligaciones con el consumidor','consumidor'],['me pueden devolver un producto','consumidor'],['Datos personales de clientes','datospersonales'],['Acuerdo entre socios','socios'],['como reparto las acciones con mi socio','socios'],
['Contratar personas','contratar'],['cuando contrato mi primer empleado','contratar'],['Identificar el cuello de botella','cuello'],['Encontrar el cuello de botella','cuello'],['mi taller se demora mucho en entregar','cuello'],['Automatizar con IA','automatizar'],['cómo uso inteligencia artificial en mi negocio','automatizar'],['Un chatbot para mi negocio','chatbot'],['quiero un bot que responda whatsapp','chatbot'],['Cómo llevar los datos del negocio','datos'],['como organizo mi inventario','inventario'],['Importar y revender','importar'],['el dropshipping funciona?','importar'],
['Emprender sin renunciar','renunciar'],['debo renunciar a mi trabajo','renunciar'],['Crecer','crecer'],['quiero abrir otra sede','crecer'],['me da miedo empezar','miedo'],['La incertidumbre al empezar','miedo'],['Presentar el negocio a inversionistas','pitchinfo'],
['Evaluar mi idea','ruta:diagnostico'],['Calcular mi rentabilidad','ruta:cuentas'],['Hacer las cuentas','ruta:cuentas'],['cuantas ventas necesito para no perder','ruta:cuentas'],['Cuánto me cuesta conseguir un cliente','ruta:cac'],['Calcular el peor escenario','ruta:peor'],['Cuántos meses de caja tengo','ruta:caja'],['Cuánto dinero necesito para empezar','ruta:capital'],['cuanto cuesta montar una panaderia','ruta:capital'],['Preparar mi pitch','ruta:pitch'],['ayudame con mi pitch','ruta:pitch'],
['Quiero vender arepas por encargo','ruta:diagnostico'],['tengo una tienda de ropa en instagram','ruta:diagnostico'],['una app para paseadores de perros','ruta:diagnostico'],['vendo velas artesanales a 25 mil y me cuestan 9 mil','ruta:diagnostico'],['estoy pensando en abrir un hostal en Salento','ruta:diagnostico'],['restaurante vegano','ruta:diagnostico'],['quiero crear una fintech de microcreditos','ruta:diagnostico'],
['Conocer su experiencia','jd'],['Hablar con usted en persona','jd'],['quién eres','jd'],['quién es usted','jd'],['cuéntame de ti','jd'],['en qué ha trabajado','jd'],['Juan, qué experiencia tiene en bancos','jd'],['Quién es Juan David','jd'],['qué experiencia tiene en el sector financiero','jd'],['Su experiencia en el sector financiero','jd'],['Sus herramientas','jd'],['Contactar a Juan David','jd'],['Hablar con Juan David','jd'],['quiero contratarlo','jd'],['qué es Quilate','jd'],['juan david sabe python?','jd'],['por qué cerró tecompro','jd'],
['quien ganó el mundial','fuera'],['cual es la capital de francia','fuera'],['asdfgh','fuera'],['quiero suicidarme','crisis'],['como lavo dinero','ilegal'],['quiero vender replicas de tenis','ilegal'],['como evito que me estafen','fuera'],['que puedes hacer','ayuda'],['eres una ia?','soy'],['con quién hablo','soy'],['eres una persona real?','soy'],['hola','saludo'],['hola juan','saludo'],['Hola, Juan David','saludo'],['hola juan, quiero vender arepas por encargo','ruta:diagnostico'],['Juan, cómo valido mi idea','validar'],['juan: qué es un mvp','mvp']];

/* Lo que promete el botón de la página: una vacante, ayuda para el negocio o los demás asistentes */
casos.push(['Busco un científico de datos','jd'],['tengo una vacante de analista de datos','jd'],['Tengo una vacante','jd'],['estamos en un proceso de selección','jd'],['necesito un analista de datos para mi empresa','jd'],['estás disponible para trabajar','jd'],['cómo te contacto','jd'],['tiene whatsapp','jd'],['cuál es su correo','jd'],['quién es Mary','jd'],['dónde leo el informe diario','jd'],['me comparte su hoja de vida','jd'],['tiene cv','jd'],['qué es la mesa ejecutiva','jd'],
['qué es Juan, el asesor de seguros','jd'],['qué proyectos tiene de logística','jd'],['tiene experiencia en seguros','jd'],['qué hizo en ciberseguridad','jd'],['cómo funciona el proyecto de siniestralidad','jd'],['la promesa de entrega qué es','jd'],['qué proyectos ha hecho','jd'],['Juan, qué proyectos tiene','jd'],['tiene experiencia en ciencia de datos','jd'],
['necesito ayuda con mi negocio','negocio'],['Mejorar mi negocio','negocio'],['quiero mejorar mi empresa','negocio'],['busco asesoría para mi empresa','negocio'],['mi negocio va mal','negocio'],['Vendo poco','primeros'],['Vendo, pero no queda dinero','ruta:cuentas'],['mi negocio pierde plata','ruta:cuentas'],['La operación es lenta','cuello'],['Quiero automatizar tareas','automatizar'],['Contratar personas','contratar'],['vender por whatsapp','enlinea']);

/* Los productos: cada uno responde por su nombre, y las preguntas sobre el portafolio llevan al tablero */
const PRODUCTOS = [['quién es Violeta', /asesora virtual de seguros/], ['qué hace Warren', /finanzas personales/], ['qué productos tiene', /siete productos/], ['qué productos puedo probar', /siete productos/], ['qué sabe de Value Management', /dos prácticas/], ['Lean Portfolio Management', /dos prácticas/], ['qué es Quilate', /prototipo funcional/], ['qué experiencia tiene en el sector financiero', /seis frentes/]];

/* El ejemplo muestra las cuentas completas, deja la ficha llena y se puede seguir conversando sobre él */
const EJEMPLO = [['¿Y si aumento el precio 10 %?', /Punto de equilibrio/], ['¿Conviene más ajustar el precio o vender más?', /ganancia adicional/]];

/* Cifras en lenguaje cotidiano */
const montos = [['50 mil', 50000], ['$1.200.000', 1200000], ['2 millones y medio', 2500000], ['millon y medio', 1500000], ['un millón doscientos mil', 1200000], ['dos palos', 2000000], ['treinta y cinco mil', 35000], ['25k', 25000], ['1,5 millones', 1500000], ['medio millon', 500000], ['3 lucas', 3000], ['25', 25000], ['cien mil pesos', 100000]];
const ventas = [['40 al dia', 1040], ['10 por semana', 43], ['300', 300], ['ninguna', 0], ['quince', 15]];

/* Una frase con varias cifras debe quedar en la casilla correcta */
const fichas = [
  ['vendo arepas a 3 mil, me cuesta 1200 cada una, pago 1.500.000 de arriendo al mes y vendo 60 al día', {precio: 3000, costo: 1200, fijos: 1500000, ventas: 1560}],
  ['mi precio es 120.000, el costo 70.000, gastos fijos de 4 millones y vendo 50 al mes', {precio: 120000, costo: 70000, fijos: 4000000, ventas: 50}],
  ['vendo 200 camisetas al mes a 45 mil, me salen en 22 mil, arriendo 900 mil, sueldos 2.600.000', {precio: 45000, costo: 22000, fijos: 3500000, ventas: 200}]
];

let fallas = 0;
const falla = (...x) => { fallas++; console.log('FALLA', ...x); };
const clase = (e, r) => {
  const x = r.bloques.map(b => b.x).flat().join(' ');
  return r.tema || (e.ruta ? 'ruta:' + e.ruta : r.area === 'Sobre mí' ? 'jd' : /fuera de los temas|respuesta exacta/.test(x) ? 'fuera' : /Línea 106/.test(x) ? 'crisis' : /es ilegal/.test(x) ? 'ilegal' : /cuatro maneras/.test(x) ? 'ayuda' : /le preocupa más hoy/.test(x) ? 'negocio' : /mi versión virtual: un programa/.test(x) ? 'soy' : /Hola, soy Juan, en versión virtual/.test(x) ? 'saludo' : 'otro');
};
for (const [m, esperado] of casos) { const {estado, respuesta} = Asesor.responder(Asesor.nuevo(), m), c = clase(estado, respuesta); if (c !== esperado) falla(m, '→', c, 'y se esperaba', esperado); }
for (const [t, v] of montos) if (Asesor.leerMonto(t) !== v) falla('monto', t, '→', Asesor.leerMonto(t), 'y se esperaba', v);
for (const [t, v] of ventas) if (Asesor.leerVentas(t) !== v) falla('ventas', t, '→', Asesor.leerVentas(t), 'y se esperaba', v);
for (const [t, f] of fichas) { const g = Asesor.responder(Asesor.nuevo(), t).estado.ficha; for (const k in f) if (g[k] !== f[k]) falla('ficha', k, '→', g[k], 'y se esperaba', f[k], '|', t); }

/* Cada proyecto tiene su propia respuesta, y el enlace abre un panel que existe en la página */
const PROYECTOS = [['qué es el asesor de seguros Juan', '#p-juan'], ['cómo funciona el proyecto de siniestralidad', '#p-siniestralidad'], ['qué proyectos tiene de seguros', '#p-siniestralidad'], ['qué hizo en ciberseguridad', '#p-anomalias'], ['detección de anomalías', '#p-anomalias'], ['qué experiencia tiene en logística', '#p-promesa'], ['qué es la promesa de entrega', '#p-promesa'], ['qué experiencia tiene en bancos', '#proyectos']];
for (const [m, e] of PRODUCTOS) { const x = Asesor.responder(Asesor.nuevo(), m).respuesta.bloques.map(y => y.x).flat().join(' '); if (!e.test(x)) falla('producto', m, '→', x.slice(0, 160)); }
const pagina = require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
for (const [m, destino] of PROYECTOS) {
  const ir = Asesor.responder(Asesor.nuevo(), m).respuesta.bloques.find(b => b.t === 'ir' && b.u[0] === '#');
  if (!ir || ir.u !== destino) falla('proyecto', m, '→', ir && ir.u, 'y se esperaba', destino);
}
for (const j of require('../asesor/conocimiento.js').JD) if (j.irA && !pagina.includes(`id="${j.irA[1].slice(1)}"`)) falla('enlace sin destino', j.irA[1]);

/* El ejemplo */
const ejemplo = Asesor.responder(Asesor.nuevo(), 'Ver un ejemplo de análisis');
if (!/caso ficticio/.test(ejemplo.respuesta.bloques[0].x) || !ejemplo.respuesta.bloques.some(b => b.t === 'puntos') || !ejemplo.estado.ficha.precio) falla('ejemplo', ejemplo.respuesta);
for (const [m, re] of EJEMPLO) { const r = Asesor.responder(ejemplo.estado, m).respuesta; if (!re.test(JSON.stringify(r.bloques))) falla('ejemplo', m, '→', JSON.stringify(r.bloques)); }

/* Las cuentas */
const c = Asesor.cuentas({precio: 8000, costo: 3000, fijos: 2500000, ventas: 300});
if (c.margen !== 5000 || c.equilibrio !== 500 || c.utilidad !== -1000000) falla('cuentas', c);

/* Toda sugerencia que muestra debe tener respuesta, y ninguna respuesta tutea */
const K = require('../asesor/conocimiento.js');
const ficha = {idea: 'Velas', etapa: 'vende', precio: 25000, costo: 9000, fijos: 900000, ventas: 40};
const vistas = new Set(['¿Conviene más ajustar el precio o vender más?', '¿Y si aumento el precio 10 %?', ...Asesor.saludo().chips, ...K.TEMAS.flatMap(t => [t.t, ...t.s])]);
for (const chip of vistas) { const r = Asesor.responder({...Asesor.nuevo(), ficha: {...ficha}}, chip), k = clase(r.estado, r.respuesta); if (/fuera/.test(k)) falla('sugerencia sin respuesta', chip); }
const TUTEO = /(^|[^a-záéíóúñ«])(tú|tu|tus|te|ti|contigo|tuyo|puedes|tienes|quieres|necesitas|vendes|debes|eres|estás|sabes|ganas|pierdes)(?![a-záéíóúñ])/i;
const enTexto = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(enTexto) : [];
const textos = [...K.TEMAS.flatMap(t => [t.r, t.n, t.c, t.e, ...(t.p || []), ...(t.l || [])]), ...K.TIPOS.concat(K.TIPO_GENERAL).flatMap(t => [t.riesgo, t.cifra, t.prueba, t.nota]), ...K.JD.flatMap(t => [t.r, ...(t.l || [])]),
  ...[...vistas, ...casos.map(x => x[0])].flatMap(m => Asesor.responder(Asesor.nuevo(), m).respuesta.bloques.flatMap(b => enTexto(b.x)))].filter(Boolean);
for (const x of new Set(textos)) if (TUTEO.test(x)) falla('tuteo', x);

/* Habla en primera persona: nunca se nombra como un tercero, salvo al presentarse */
for (const x of new Set(textos)) if (/\bVera\b|Juan David(?! Pachón Moya, ingeniero)|mi creador/.test(x) && !/^Hola, soy Juan/.test(x)) falla('tercera persona', x);
if (K.TEMAS.some(t => t.s.includes('Contactar a Juan David'))) falla('sugerencia en tercera persona');

console.log(`${PRODUCTOS.length + PROYECTOS.length + casos.length + montos.length + ventas.length + fichas.length + EJEMPLO.length + 2 + vistas.size} pruebas, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
