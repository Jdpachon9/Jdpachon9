<p><a href="https://juandavidpachonmoya.com/"><picture><source media="(prefers-color-scheme: dark)" srcset="img/jd-linea-claro.svg"><img src="img/jd-linea.svg" alt="Juan David Pachón Moya" height="32"></picture></a></p>

# Sitio personal de Juan David Pachón Moya

Mi trayectoria profesional en una página: proyectos de datos y agentes de IA, emprendimientos, experiencia y una asesora virtual que evalúa emprendimientos con cifras. Es un sitio estático, sin librerías ni servidor.

[Ver el sitio](https://juandavidpachonmoya.com/)

## La idea

Cada punto de la página representa un caso de mis proyectos. En la portada son las 300 quejas simuladas que clasificó el [centro de control](https://github.com/Jdpachon9/centro-control-quejas-ia); se agrupan por motivo, canal o respuesta, y al seleccionar una se lee el texto, con los datos personales protegidos. En el proyecto de [fraude](https://github.com/Jdpachon9/fraude-pagos-inmediatos) son las alertas que revisa el equipo, y un control permite comparar las reglas vigentes con el modelo; en el de insolvencia son las quiebras ocurridas.

La tabla de conocimientos no utiliza porcentajes: cada punto enlaza el archivo en el que apliqué la herramienta.

El informe de la [mesa ejecutiva](https://github.com/Jdpachon9/mesa-ejecutiva) se lee en vivo. Si la página no responde, se muestra la última copia guardada, con su fecha.

## Vera, asesora virtual de emprendimientos

Vera conversa en español, interpreta cifras escritas de forma cotidiana («me cuesta 9 mil», «60 al día») y completa una ficha del negocio. Con esa información calcula margen, punto de equilibrio, costo por cliente, meses de caja y peor escenario, y entrega un diagnóstico con una prueba para dos semanas.

- Funciona con reglas, sin IA generativa. La conversación permanece en el navegador de quien consulta.
- Las cifras del negocio las calcula el programa con lo que la persona escribió.
- Los datos sobre trámites, impuestos y financiación en Colombia llevan su fuente y se revisaron el 26 de diciembre de 2026.
- Cuando una consulta está fuera de su alcance, lo informa.

El razonamiento está separado de la pantalla, de modo que puede llevarse a otro canal, como WhatsApp.

## Archivos

| Ruta | Contenido |
|---|---|
| `index.html`, `estilos.css`, `sitio.js` | La página, su diseño y las gráficas |
| `asesor/conocimiento.js` | Los temas, los tipos de negocio y las fuentes |
| `asesor/cerebro.js` | La comprensión del mensaje, los cálculos y las respuestas |
| `asesor/chat.js` | La conversación en pantalla y la ficha |
| `datos/` | Las cifras de los proyectos y los escritos |
| `alerta-insolvencia/` | Tablero e informe del proyecto de insolvencia |
| `pruebas/asesor.js` | Mensajes de prueba con la respuesta esperada y revisión del trato formal |

Las pruebas corren con `node pruebas/asesor.js`.

## Actualización

- Para publicar un texto propio, se agrega en `datos/escritos.js`. La sección aparece sola.
- Las tarifas y los topes legales cambian cada enero. Están en `asesor/conocimiento.js`, junto a su fuente.

El código se desarrolló con asistencia de inteligencia artificial. El contenido, los proyectos y los criterios del asistente son de mi autoría. Las tipografías son [STIX Two Text](https://github.com/stipub/stixfonts) para títulos y cifras y [Source Sans 3](https://github.com/adobe-fonts/source-sans) para la lectura, ambas con licencia SIL Open Font.

[LinkedIn](https://www.linkedin.com/in/juan-david-pachon-moya-00554417b/)
