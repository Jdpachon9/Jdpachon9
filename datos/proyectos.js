/* Cifras de los proyectos, copiadas de cada repositorio. */
window.PROYECTOS = {
  /* fraude-pagos-inmediatos, resultados/cifras.json, simulador de octubre.
     Cada fila del modelo: alertas revisadas, falsas alarmas, fraudes hallados, valor de tomas de cuenta y de estafas halladas (millones). */
  fraude: {
    total: 155,
    reglas: [425, 402, 23, 60.05, 8.0],
    exito: {toma: 0.92, estafa: 0.40}, costo: 0.006,
    modelo: [
      [53, 6, 47, 70.89, 5.22], [80, 12, 68, 80.19, 10.19], [107, 25, 82, 84.1, 18.9], [133, 48, 85, 85.51, 19.7],
      [160, 72, 88, 85.73, 21.29], [186, 95, 91, 85.73, 22.74], [213, 121, 92, 85.73, 23.24], [240, 141, 99, 86.2, 25.94],
      [266, 163, 103, 86.2, 28.91], [293, 188, 105, 86.81, 28.91], [320, 214, 106, 86.81, 29.41], [346, 239, 107, 86.81, 32.41],
      [373, 265, 108, 86.81, 34.41], [399, 290, 109, 86.81, 36.41], [425, 316, 109, 86.81, 36.41], [453, 343, 110, 86.81, 36.71],
      [479, 368, 111, 86.81, 36.79], [506, 395, 111, 86.81, 36.79], [533, 421, 112, 86.81, 36.99], [559, 445, 114, 86.81, 39.13],
      [586, 472, 114, 86.81, 39.13], [612, 498, 114, 86.81, 39.13], [639, 524, 115, 86.81, 40.13], [666, 551, 115, 86.81, 40.13],
      [692, 577, 115, 86.81, 40.13], [719, 604, 115, 86.81, 40.13], [746, 629, 117, 88.0, 40.26], [772, 655, 117, 88.0, 40.26],
      [799, 682, 117, 88.0, 40.26], [826, 708, 118, 88.0, 40.62], [852, 733, 119, 88.0, 43.62], [880, 761, 119, 88.0, 43.62],
      [905, 783, 122, 90.06, 43.72], [932, 810, 122, 90.06, 43.72], [959, 837, 122, 90.06, 43.72], [985, 863, 122, 90.06, 43.72],
      [1012, 890, 122, 90.06, 43.72], [1038, 916, 122, 90.06, 43.72], [1065, 941, 124, 90.06, 44.48], [1092, 968, 124, 90.06, 44.48],
      [1118, 993, 125, 90.06, 45.28], [1145, 1019, 126, 90.06, 46.39], [1172, 1045, 127, 90.06, 46.56], [1198, 1071, 127, 90.06, 46.56],
      [1225, 1097, 128, 90.06, 48.06], [1251, 1123, 128, 90.06, 48.06], [1278, 1150, 128, 90.06, 48.06], [1305, 1177, 128, 90.06, 48.06],
      [1331, 1203, 128, 90.06, 48.06], [1358, 1230, 128, 90.06, 48.06], [1385, 1257, 128, 90.06, 48.06], [1411, 1282, 129, 90.06, 48.36],
      [1438, 1309, 129, 90.06, 48.36], [1464, 1335, 129, 90.06, 48.36], [1491, 1361, 130, 90.06, 50.36], [1518, 1388, 130, 90.06, 50.36],
      [1544, 1412, 132, 90.06, 52.0], [1571, 1439, 132, 90.06, 52.0], [1598, 1465, 133, 90.64, 52.0]
    ]
  },
  /* alerta-insolvencia, resultados/metricas.json, «capacidad»: quiebras encontradas al revisar del 1 al 50 % de las empresas. */
  insolvencia: {
    total: 457,
    modelo: [101, 154, 195, 226, 247, 271, 299, 316, 328, 337, 346, 353, 358, 366, 375, 377, 378, 380, 385, 389, 393, 398, 403, 407, 408, 409, 410, 412, 414, 416, 417, 418, 419, 422, 423, 427, 428, 428, 429, 430, 430, 432, 435, 437, 437, 438, 438, 439, 439, 439],
    clasica: [10, 23, 35, 42, 55, 62, 74, 86, 100, 114, 133, 142, 152, 173, 201, 221, 238, 252, 266, 285, 297, 312, 329, 336, 343, 349, 351, 360, 367, 371, 371, 375, 381, 386, 388, 390, 392, 395, 396, 399, 400, 402, 405, 409, 412, 413, 414, 414, 415, 418],
    revisiones: [456, 913, 1370, 1825, 2281, 2738, 3195, 3650, 4107, 4562, 5019, 5475, 5933, 6390, 6845, 7301, 7756, 8214, 8669, 9128, 9583, 10039, 10494, 10951, 11408, 11864, 12322, 12777, 13233, 13689, 14145, 14600, 15058, 15515, 15971, 16426, 16882, 17341, 17796, 18253, 18707, 19166, 19622, 20077, 20533, 20991, 21446, 21902, 22358, 22819]
  },
  /* pricex-2, README: casos en los que la mejor opción quedó en primer lugar */
  lili: {total: 59, aciertos: [44, 58, 59]},
  /* bodega-datos-transporte, salidas/resultados_consultas */
  bodega: {
    origen: [["Valle del Cauca", 17], ["Cundinamarca", 12], ["Antioquia", 10], ["Atlántico", 8], ["Bolívar", 8], ["Bogotá D.C.", 6], ["Boyacá", 5], ["Los demás", 26]],
    espera: [["Arauca a Casanare", 26.25, 1], ["Tolima a Antioquia", 9.43], ["Córdoba a Sucre", 9.12], ["Dentro de N. de Santander", 9.0], ["Dentro de Sucre", 8.27], ["Promedio del país", 3.9]],
    flete: [["Hasta 200 km", 574, 1], ["De 200 a 500 km", 235], ["De 500 a 900 km", 199], ["Más de 900 km", 167]]
  },
  /* centro-control-quejas-ia, tablero/cola_diaria.csv: área de Fraude, un dígito por día desde el 1 de septiembre de 2026 */
  fila: {
    entran: "12421110253102210110131330111123101202301011440031420114413410212021013210",
    salen: "00000000322001112100221200021212002121200012120012212001212100022120011121",
    habiles: "11110011111001111100111110011111001111100011110011111001111100011110011111"
  },
  /* quilate, bot/minerales.py y bot/reparto.py: porcentajes de cada venta de un titular con crédito vigente */
  reparto: {regalias: {oro: 4, esmeraldas: 1.5, carbon: 5, arenas: 1}, fondo: 3, cuota: 12},
  /* Colombia en una retícula: fila, desde y hasta. Contorno de Natural Earth, de dominio público. */
  mapa: {
    paso: .4, oeste: -79.1, norte: 12.55,
    filas: [[1,17,19],[2,17,19],[3,15,17],[4,13,16],[5,10,15],[6,9,15],[7,9,14],[8,9,15],[9,9,14],[10,8,15],[11,6,15],[12,6,16],[13,5,16],[14,5,16],[15,3,16],[16,4,17],[16,19,19],[16,21,21],[17,4,22],[18,5,23],[19,4,28],[20,5,28],[21,4,27],[22,5,28],[23,4,27],[24,4,28],[25,5,28],[26,5,29],[27,4,28],[28,4,28],[29,3,28],[30,2,29],[31,1,26],[32,1,23],[33,2,22],[34,4,24],[35,4,22],[36,9,22],[37,11,22],[38,12,23],[39,12,23],[40,14,24],[41,14,23],[42,15,23],[43,15,17],[43,21,23],[44,23,23],[45,22,22],[46,22,23],[47,21,22]]
  },
  /* Volumen de la voz en la entrevista: un valor de 1 a 9 por cada medio segundo del audio */
  voz: "675658996377861971169985767589885786819677757787865967757346989858767989488368665111898167799599868556699897898976599866887857117997876718978177667871887718826887898168289387876628867948781259887648976389778684788989778999863788916998712798775989628877886988778318787869878976719878678798788317968898765479798888877889866971351799696876789118886676678188747688618897877737897868871179786847995858877783887799988877788778776987875861898718817599779876812789998775988881998868551999667851111",
  /* mesa-ejecutiva: copia de la edición del 28 de diciembre de 2026, con la misma forma de ediciones.json.
     La página muestra las más recientes en cuanto las recibe. */
  mesa: {"fecha": "2026-12-28", "numero": 11, "principal": "Amazon evalúa alianzas con Meta y OpenAI para agentes de compras", "portada": "img/mesa-portada.webp", "areas": [
    ["Sector financiero", "Amazon evalúa alianzas con Meta y OpenAI para agentes de compras", 1],
    ["Industria y operaciones", "Mythic lanzará en 2027 un chip analógico para modelos grandes", 0],
    ["Logística y cadena de suministro", "Perry Ellis centraliza cumplimiento de proveedores con inteligencia artificial", 1],
    ["Mercadeo y ventas", "Medios y tecnológicas multiplican acuerdos de licencias para inteligencia artificial", 0],
    ["Tecnología y producto", "", 0],
    ["Estrategia y riesgo", "Piratas informáticos usan inteligencia artificial contra firmas de pagos en China", 1]
  ]}
};
