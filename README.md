<p><a href="https://juandavidpachonmoya.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="img/jd-linea-claro.svg"><img src="img/jd-linea.svg" alt="Juan David Pachón Moya" height="32"></picture></a></p>

# Sitio personal de Juan David Pachón Moya

La extensión de mi hoja de vida: proyectos de datos y agentes de IA, productos digitales que se pueden usar, experiencia y Juan, un consultor empresarial en versión virtual. Es un sitio estático, sin librerías ni servidor.

[Ver el sitio](https://juandavidpachonmoya.com/)

## La idea

Cada punto de la página representa un caso de mis proyectos. En la portada son las 300 quejas simuladas que clasificó el [centro de control](https://github.com/Jdpachon9/centro-control-quejas-ia); se agrupan por motivo, canal o respuesta, y al seleccionar una se lee el texto, con los datos personales protegidos. En el proyecto de [fraude](https://github.com/Jdpachon9/fraude-pagos-inmediatos) son las alertas que revisa el equipo, y un control permite comparar las reglas vigentes con el modelo; en el de insolvencia son las quiebras ocurridas. En [siniestralidad](https://github.com/Jdpachon9/siniestralidad-seguros), cada punto son $5.000 de siniestros por cada $100.000 de prima; en [anomalías de red](https://github.com/Jdpachon9/anomalias-ciberseguridad), uno de cada cien ataques; en la [promesa de entrega](https://github.com/Jdpachon9/promesa-entrega-ecommerce), cien pedidos; y en [Violeta](https://github.com/Jdpachon9/violeta), la asesora de seguros, un conductor con el perfil que la persona elige.

La misma idea recorre las demás secciones, siempre con las cifras de cada proyecto:

- **Quejas.** La fila del área de Fraude, día a día. Con una respuesta más por día hábil, habrían quedado 2 casos en espera y no 44.
- **Bodega de datos.** Cada millón de toneladas sale de su departamento en el mapa y llega a la gráfica.
- **Quilate.** El pago de una venta de mineral se reparte entre el minero, la cuota, las regalías y el ahorro para el cierre de la mina.
- **Mesa ejecutiva, Lili, Tecompro.co y consultoría.** El recorrido de las noticias, la búsqueda que pasa de 40 publicaciones a 3, los clientes y sus puntos de venta, y una línea de producción antes y después del corte por capas.
- **Entrevista.** La portada dibuja el volumen real de la voz a lo largo de los cuatro minutos.

Cada figura cuenta su historia una vez, mientras está a la vista, y después queda quieta. Hay un botón para pausarlas y, si el equipo tiene activa la opción de reducir movimiento, aparecen en su estado final.

Cada proyecto se lee en menos de un minuto: el resultado, el problema, la decisión que tomé y lo que demuestra, con una etiqueta que indica si los datos son reales, públicos o simulados. El método completo está plegado en «Cómo lo hice». Un enlace como `juandavidpachonmoya.com/#p-siniestralidad` abre directamente ese proyecto.

La tabla de conocimientos no utiliza porcentajes: cada punto enlaza el archivo en el que apliqué la herramienta.

## Los productos

La sección tiene dos partes. La primera invita a usarlos: cada tarjeta parte de la pregunta de un usuario y abre el producto con esa pregunta. Son [Quilate](https://quilate.com.co/), [Lili](https://jdpachon9.github.io/pricex-2/optica/), [Violeta](https://jdpachon9.github.io/violeta/), [Warren](https://jdpachon9.github.io/warren/) y [Juan](https://juandavidpachonmoya.com/#asesor), el consultor empresarial, que atiende en la misma página. Las imágenes son capturas de los productos.

La segunda es el tablero del portafolio, con Tecompro.co y PriceX incluidos: la hipótesis de valor, la evidencia, la etapa y la decisión de cada uno. Es la lógica del Value Management y del Lean Portfolio Management, aplicada a productos propios. Cada fila se abre y cuenta el caso; un enlace como `juandavidpachonmoya.com/#n-quilate` abre la fila de ese producto.

## El informe diario

La [mesa ejecutiva](https://github.com/Jdpachon9/mesa-ejecutiva) publica cada día una edición de hasta tres páginas, con forma de periódico. Su portada aparece en la invitación del comienzo y en la pestaña del proyecto, y [juandavidpachonmoya.com/mesa](https://juandavidpachonmoya.com/mesa/) permite leerla completa, descargarla en PDF, compartirla y consultar las anteriores. El sitio lee las ediciones directamente del proyecto; si no responde, muestra la última portada guardada, con su fecha.

## La frase de la portada

«Transformo problemas en soluciones que generan valor» se demuestra con tres casos de la página y vuelve al reposo. Los casos están en el bloque «frase» de `sitio.js`; sin animaciones, la frase principal permanece fija.

## En el celular

La página tiene un diseño propio para pantallas de menos de 800 puntos: los proyectos son una lista de resultados que se abren en su lugar, lo que hago y los productos se recorren deslizando tarjetas, y la barra se retira al bajar. Los estilos están reunidos al final de `estilos.css`, en la sección «Celular».

## Contacto

Un solo botón, «Conversemos», acompaña la lectura. Abre un panel con el contacto directo por LinkedIn y los asistentes que he creado: Juan, Violeta, Warren, Lili y Mary. Los textos y los enlaces están en `#conversa`, en `index.html`. Al escribir un número en `datos/contacto.js`, los enlaces abren WhatsApp con un saludo que indica con quién quiere hablar la persona.

## Juan, consultor empresarial

Es el asistente del final de la página. Asesora en seis áreas: viabilidad de negocios, automatización, estrategia, marca, analítica de datos e implementación de IA. Habla en primera persona, con los casos de mis proyectos y emprendimientos, y siempre se identifica como una versión virtual. También responde sobre vacantes y experiencia. Los seguros los atiende [Violeta](https://github.com/Jdpachon9/violeta).

Interpreta cifras escritas de forma cotidiana («me cuesta 9 mil», «60 al día») y calcula con ellas:

- si un negocio es viable, con su margen, su punto de equilibrio, el riesgo principal y una prueba para dos semanas;
- cuántas horas consume una tarea, cuánto ahorraría automatizarla y hasta cuánto conviene invertir;
- en cuánto tiempo se recupera una inversión, cuánto cuesta conseguir un cliente, cuántos meses cubre la caja y cuál es el peor escenario.

En los demás temas responde con pasos concretos, un caso propio cuando existe y la fuente cuando hay un dato externo. Una pregunta corta, como «¿y cuánto cuesta?», se entiende con lo que se venía conversando.

- Funciona con reglas, sin IA generativa. La conversación permanece en el navegador de quien consulta.
- Las cifras del negocio las calcula el programa con lo que la persona escribió.
- Los datos sobre trámites, impuestos y financiación en Colombia llevan su fuente y se revisaron el 31 de diciembre de 2026.
- Cuando una consulta está fuera de su alcance, lo informa.

El razonamiento está separado de la pantalla, de modo que puede llevarse a otro canal, como WhatsApp.

## Archivos

| Ruta | Contenido |
|---|---|
| `index.html`, `estilos.css`, `sitio.js` | La página, su diseño y su comportamiento |
| `motor.js` | El motor de las figuras: puntos, escenas y cifras que avanzan |
| `escenas.js` | La figura propia de cada sección |
| `contacto.js`, `datos/contacto.js` | El botón «Conversemos», su panel y el número de WhatsApp |
| `diario.js`, `mesa/` | La lectura y la descarga del informe diario, y el archivo de ediciones |
| `asesor/conocimiento.js` | Las seis áreas, los temas, los tipos de negocio y las fuentes |
| `asesor/cerebro.js` | La comprensión del mensaje, los cálculos y las respuestas |
| `asesor/chat.js` | La conversación en pantalla y la ficha |
| `datos/` | Las cifras de los proyectos y los escritos |
| `alerta-insolvencia/` | Tablero e informe del proyecto de insolvencia |
| `pruebas/asesor.js` | Mensajes de prueba con la respuesta esperada, y revisión del trato formal y de la primera persona |

Los estilos y programas llevan un número de versión en las páginas (`?v=`). Al modificarlos se cambia ese número, para que el navegador no conserve la copia anterior.

Las pruebas corren con `node pruebas/asesor.js`.

## Actualización

- Para publicar un texto propio, se agrega en `datos/escritos.js`. La sección aparece sola.
- Las tarifas y los topes legales cambian cada enero. Están en `asesor/conocimiento.js`, junto a su fuente.

El código se desarrolló con asistencia de inteligencia artificial. El contenido, los proyectos y los criterios del asistente son de mi autoría. Las tipografías son [STIX Two Text](https://github.com/stipub/stixfonts) para títulos y cifras y [Source Sans 3](https://github.com/adobe-fonts/source-sans) para la lectura, ambas con licencia SIL Open Font. El contorno de Colombia proviene de [Natural Earth](https://www.naturalearthdata.com/), de dominio público.

[LinkedIn](https://www.linkedin.com/in/juan-david-pachon-moya-00554417b/)
