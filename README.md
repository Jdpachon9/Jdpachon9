<p><a href="https://juandavidpachonmoya.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="img/jd-linea-claro.svg"><img src="img/jd-linea.svg" alt="Juan David Pachón Moya" height="32"></picture></a></p>

# Sitio personal de Juan David Pachón Moya

Mi trayectoria profesional en una página: proyectos de datos y agentes de IA, emprendimientos, experiencia y una versión virtual de mí que evalúa emprendimientos con cifras. Es un sitio estático, sin librerías ni servidor.

[Ver el sitio](https://juandavidpachonmoya.com/)

## La idea

Cada punto de la página representa un caso de mis proyectos. En la portada son las 300 quejas simuladas que clasificó el [centro de control](https://github.com/Jdpachon9/centro-control-quejas-ia); se agrupan por motivo, canal o respuesta, y al seleccionar una se lee el texto, con los datos personales protegidos. En el proyecto de [fraude](https://github.com/Jdpachon9/fraude-pagos-inmediatos) son las alertas que revisa el equipo, y un control permite comparar las reglas vigentes con el modelo; en el de insolvencia son las quiebras ocurridas.

La misma idea recorre las demás secciones, siempre con las cifras de cada proyecto:

- **Quejas.** La fila del área de Fraude, día a día. Con una respuesta más por día hábil, habrían quedado 2 casos en espera y no 44.
- **Bodega de datos.** Cada millón de toneladas sale de su departamento en el mapa y llega a la gráfica.
- **Quilate.** El pago de una venta de mineral se reparte entre el minero, la cuota, las regalías y el ahorro para el cierre de la mina.
- **Mesa ejecutiva, Lili, Tecompro.co y consultoría.** El recorrido de las noticias, la búsqueda que pasa de 40 publicaciones a 3, los clientes y sus puntos de venta, y una línea de producción antes y después del corte por capas.
- **Entrevista.** La portada dibuja el volumen real de la voz a lo largo de los cuatro minutos.

Las figuras se mueven solo mientras están a la vista. Hay un botón para pausarlas y, si el equipo tiene activa la opción de reducir movimiento, aparecen en su estado final.

La tabla de conocimientos no utiliza porcentajes: cada punto enlaza el archivo en el que apliqué la herramienta.

## El informe diario

La [mesa ejecutiva](https://github.com/Jdpachon9/mesa-ejecutiva) publica cada día una edición de dos páginas, con forma de periódico. Su portada aparece en la pestaña del proyecto, y [juandavidpachonmoya.com/mesa](https://juandavidpachonmoya.com/mesa/) permite leerla completa, descargarla en PDF, compartirla y consultar las anteriores. El sitio lee las ediciones directamente del proyecto; si no responde, muestra la última portada guardada, con su fecha.

## Tres líneas de contacto

Juan, Lili y Mary acompañan la lectura con un botón cada uno, con el color y el logotipo de su marca, y una pregunta que invita a conversar. Las preguntas y los enlaces están en la lista `#lineas` de `index.html`. Cada botón abre el chat web de su asistente; al escribir un número en `datos/contacto.js`, los tres abren WhatsApp con un saludo que indica con quién quiere hablar la persona.

## Juan, en versión virtual

El asistente habla en primera persona, con mi experiencia y los aprendizajes de mis emprendimientos, y siempre se identifica como una versión virtual. Interpreta cifras escritas de forma cotidiana («me cuesta 9 mil», «60 al día») y completa una ficha del negocio. Con esa información calcula margen, punto de equilibrio, costo por cliente, meses de caja y peor escenario, y entrega un diagnóstico con una prueba para dos semanas.

- Funciona con reglas, sin IA generativa. La conversación permanece en el navegador de quien consulta.
- Las cifras del negocio las calcula el programa con lo que la persona escribió.
- Los datos sobre trámites, impuestos y financiación en Colombia llevan su fuente y se revisaron el 26 de diciembre de 2026.
- Cuando una consulta está fuera de su alcance, lo informa.

El razonamiento está separado de la pantalla, de modo que puede llevarse a otro canal, como WhatsApp.

## Archivos

| Ruta | Contenido |
|---|---|
| `index.html`, `estilos.css`, `sitio.js` | La página, su diseño y su comportamiento |
| `motor.js` | El motor de las figuras: puntos, escenas continuas y cifras que avanzan |
| `escenas.js` | La figura propia de cada sección |
| `contacto.js`, `datos/contacto.js` | Los botones de Juan, Lili y Mary, y el número de WhatsApp |
| `diario.js`, `mesa/` | La lectura y la descarga del informe diario, y el archivo de ediciones |
| `asesor/conocimiento.js` | Los temas, los tipos de negocio y las fuentes |
| `asesor/cerebro.js` | La comprensión del mensaje, los cálculos y las respuestas |
| `asesor/chat.js` | La conversación en pantalla y la ficha |
| `datos/` | Las cifras de los proyectos y los escritos |
| `alerta-insolvencia/` | Tablero e informe del proyecto de insolvencia |
| `pruebas/asesor.js` | Mensajes de prueba con la respuesta esperada, y revisión del trato formal y de la primera persona |

Los estilos y programas llevan un número de versión en `index.html`, `mesa/index.html` y `404.html` (`?v=`). Al modificarlos se cambia ese número, para que el navegador no conserve la copia anterior.

Las pruebas corren con `node pruebas/asesor.js`.

## Actualización

- Para publicar un texto propio, se agrega en `datos/escritos.js`. La sección aparece sola.
- Las tarifas y los topes legales cambian cada enero. Están en `asesor/conocimiento.js`, junto a su fuente.

El código se desarrolló con asistencia de inteligencia artificial. El contenido, los proyectos y los criterios del asistente son de mi autoría. Las tipografías son [STIX Two Text](https://github.com/stipub/stixfonts) para títulos y cifras y [Source Sans 3](https://github.com/adobe-fonts/source-sans) para la lectura, ambas con licencia SIL Open Font. El contorno de Colombia proviene de [Natural Earth](https://www.naturalearthdata.com/), de dominio público.

[LinkedIn](https://www.linkedin.com/in/juan-david-pachon-moya-00554417b/)
