import { anim, lesson, def, ex, ana, warn, it, p, md, img, flow, tiles, tbl, steps, words, vis, alt, viz, match, mc, order, cloze, gen, guia, write, hoja } from '../js/mk.js';

export default {
  id: 'm1-6', unit: '1.6', title: 'Medición', sub: 'Medir, convertir unidades y escribir números muy grandes o muy chiquitos', minutes: 140, weight: 20,
  goals: [
    'Entender **qué es medir** y por qué todos usamos las mismas unidades.',
    'Cambiar de **kilómetros a metros**, de **km/h a m/s**, de **millas a km** y de **°F a °C**.',
    'Escribir números enormes o diminutos en **notación científica**.',
    'Resolver problemas de **escala, densidad y rapidez**.',
  ],
  pages: [
    lesson('¿Qué es medir?', 'Comparar con algo que todos aceptamos', [
      words([['Medir', 'comparar algo con una unidad para saber cuánto es'], ['Unidad', 'la medida que usamos de comparación: metro, kilo, litro, segundo…'], ['Magnitud', 'lo que se puede medir: longitud, peso, tiempo…']]),
      flow([['📏', 'Elijo una|unidad'], ['🔁', 'Cuento cuántas veces|cabe'], ['🔢', 'Digo el|resultado'], ['🌍', 'Todos usamos la|misma unidad']], 'Pasos de la medición'),
      ana('Si mides tu mesa en **«cuartas»** (con tu mano) y yo con la mía, ¡saldrá distinto! 🖐️ Por eso se inventaron unidades **iguales para todos**: el metro, el kilo, el litro.'),
      warn('Medir **sin unidad** no sirve: «la mesa mide 2» ¿2 qué? ¿2 metros? ¿2 cuartas? Siempre pon la unidad.'),
      ana('Antes se usaban el **codo**, el **pie** y la **vara**, y cada pueblo tenía los suyos. En la Revolución Francesa se creó el **sistema métrico** y hoy casi todo el mundo usa el **Sistema Internacional** de unidades.', '📜 Un poco de historia'),
    ], 'Medir = comparar con una unidad que todos usamos.', 'Qué es medir'),

    guia('Practica con ayuda', '¿Con qué unidad medirías?', [
      { q: 'La **distancia de tu casa a la escuela** 🏫. ¿Qué unidad usarías?', mode: 'sel', opts: ['gramos', 'kilómetros', 'litros'], ans: 'kilómetros', hint: 'Es una distancia, y es larga.', ok: 'Kilómetros (km).' },
      { q: 'Lo que **pesa una persona** ⚖️', mode: 'sel', opts: ['kilogramos', 'metros', 'segundos'], ans: 'kilogramos', hint: 'Es un peso (masa).', ok: 'Kilogramos (kg).' },
      { q: 'Lo que **dura una canción** 🎵', mode: 'sel', opts: ['minutos', 'litros', 'kilos'], ans: 'minutos', hint: 'Es tiempo.', ok: 'Minutos (min) o segundos (s).' },
      { q: 'Lo que **cabe en una botella de agua** 💧', mode: 'sel', opts: ['litros', 'metros', 'segundos'], ans: 'litros', hint: 'Es capacidad.', ok: 'Litros (L).' },
    ], 'Piensa qué estás midiendo.', 'Con ayuda: unidades'),

    lesson('Las unidades del Sistema Internacional', 'Una lista corta que usa todo el mundo', [
      tbl(['Qué mides', 'Unidad', 'Símbolo'], [['Longitud (qué tan largo)', 'metro', 'm'], ['Masa (el peso)', 'kilogramo', 'kg'], ['Tiempo', 'segundo', 's'], ['Temperatura', 'grado Celsius (en la vida diaria)', '°C'], ['Capacidad (lo que cabe)', 'litro', 'L']]),
      def('Unidades que se juntan', 'Algunas se forman **juntando dos**: **área** (m²: metros × metros) y **rapidez** (km/h: kilómetros **por** hora).'),
    ], 'Magnitud = lo que mides; unidad = con qué lo mides.', 'Unidades SI'),

    match('¿Con qué se mide?', 'Une cada cosa con su unidad', [['Qué tan largo es algo', 'metro'], ['Cuánto pesa', 'kilogramo'], ['Cuánto dura', 'segundo'], ['Qué tan caliente está', 'grado Celsius'], ['Cuánto le cabe', 'litro']], ['metro', 'kilogramo', 'segundo', 'grado Celsius', 'litro'], 'Tú solo: unidades'),

    lesson('Prefijos: kilo, centi, mili…', 'Nombres que dicen «qué tan grande»', [
      words([['Prefijo', 'una palabrita que se pone adelante de la unidad para decir si es mil veces más grande o más chica'], ['kilo (k)', 'mil veces más grande: 1 km = 1 000 m'], ['centi (c)', 'cien veces más chico: 1 cm = 1/100 de metro'], ['mili (m)', 'mil veces más chico: 1 mm = 1/1 000 de metro']]),
      img('assets/lessons/1-6-prefijos-si.svg', 'Escalera de los prefijos'),
      ana('Es como el dinero: **$1 = 100 centavos**. Una moneda de $1 es «100 veces más grande» que un centavo. Igual: **1 metro = 100 centímetros**.', '💰 Como el dinero'),
      tbl(['Prefijo', 'Símbolo', 'Cuánto vale'], [['kilo', 'k', '1 000 (mil)'], ['hecto', 'h', '100'], ['deca', 'da', '10'], ['(unidad)', '', '1'], ['deci', 'd', '0.1 (un décimo)'], ['centi', 'c', '0.01 (un centésimo)'], ['mili', 'm', '0.001 (un milésimo)']]),
    ], 'Cada escalón de la escalera es ×10 o ÷10.', 'Prefijos'),

    lesson('Convertir unidades', '¿Multiplico o divido? Una regla fácil', [
      def('La regla', '**Si la unidad nueva es MÁS CHICA → el número crece → MULTIPLICAS.**<br>**Si la unidad nueva es MÁS GRANDE → el número se hace chico → DIVIDES.**'),
      ana('Con dinero: **$3** a centavos → centavos son más chicos, hay **más** → 3 × 100 = **300 centavos** (multiplicas). **500 centavos** a pesos → pesos son más grandes, hay **menos** → 500 ÷ 100 = **$5** (divides).', '💰 Con dinero'),
      steps('Ejemplo: 3.5 km a metros', ['El metro es **más chico** que el km → el número **crece** → **multiplicas**.', '1 km = 1 000 m.', '3.5 × 1 000 = **3 500**.', 'Respuesta: **3 500 m**.']),
      anim('assets/anim/convertir-escalera.html', '📏 La escalera: aprieta el botón azul **Siguiente paso**'),
      viz('conv', '🧰 Pruébalo: convierte lo que quieras'),
      tbl(['Sistema métrico'], [['1 km = 1 000 m'], ['1 m = 100 cm'], ['1 kg = 1 000 g'], ['1 L = 1 000 mL'], ['1 h = 60 min = 3 600 s']]),
    ], 'Unidad más chica: multiplicas. Unidad más grande: divides.', 'Convertir'),

    guia('Practica con ayuda', 'Convierte paso a paso', [
      { q: 'Quieres pasar **4 km** a **metros**. ¿El metro es más grande o más chico que el km?', mode: 'sel', opts: ['Más chico', 'Más grande'], ans: 'Más chico', hint: '1 km tiene 1 000 metros: el metro es muy chiquito.', ok: 'Más chico → vas a multiplicar.' },
      { q: '¿Cuántos metros hay en 1 km?', mode: 'n', ans: 1000, hint: 'Kilo = mil.', ok: '1 000.' },
      { q: 'Entonces 4 km = 4 × 1 000 = ? metros', mode: 'n', ans: 4000, hint: '4 por mil.', ok: '4 000 m.' },
      { q: 'Ahora al revés: **2 500 g** a **kg**. El kg es más grande, así que **divides** entre 1 000. ¿Cuánto da?', mode: 'n', ans: 2.5, hint: '2 500 ÷ 1 000.', ok: '2.5 kg.' },
    ], 'Primero decide si multiplicas o divides.', 'Con ayuda: convertir'),

    gen('Ahora tú solo: convierte unidades', 'Usa los factores de la tabla', 'conversion', 5, 'Tú solo: convertir'),

    lesson('Rapidez: de km/h a m/s', 'Un truco: divide entre 3.6', [
      words([['Rapidez', 'qué tan rápido va algo: distancia ÷ tiempo'], ['km/h', 'kilómetros por hora (lo que ves en el velocímetro)'], ['m/s', 'metros por segundo (lo que usan en ciencias)']]),
      steps('Convertir 72 km/h a m/s', ['1 km = 1 000 m y 1 h = 3 600 s.', 'Entonces: 72 × 1 000 ÷ 3 600.', '= 72 000 ÷ 3 600 = **20**.', '**72 km/h = 20 m/s**.']),
      def('Atajo', '**Para pasar de km/h a m/s, divide entre 3.6.** Para pasar de m/s a km/h, **multiplica por 3.6**.'),
    ], 'km/h ÷ 3.6 = m/s.', 'Rapidez'),

    gen('Tú solo: rapidez', 'km/h ↔ m/s', 'rapidez', 4, 'Tú solo: rapidez'),

    lesson('Temperatura: de °F a °C', 'Cuando viajas a Estados Unidos', [
      words([['°C', 'grados Celsius (México)'], ['°F', 'grados Fahrenheit (Estados Unidos)']]),
      def('Tres pasos', '**Resta 32**, luego **multiplica por 5** y al final **divide entre 9**.'),
      anim('assets/anim/fahrenheit.html', '🌡️ Mira los 3 pasos: aprieta el botón azul **Siguiente paso**'),
      steps('Convertir 95 °F a °C', ['Resta 32: 95 − 32 = **63**.', 'Multiplica por 5: 63 × 5 = **315**.', 'Divide entre 9: 315 ÷ 9 = **35**.', '**95 °F = 35 °C** (¡hace calor!).']),
    ], 'Resta 32, multiplica por 5, divide entre 9.', 'Temperatura'),

    gen('Tú solo: temperatura', '°F a °C', 'temperatura', 4, 'Tú solo: temperatura'),

    lesson('Otros sistemas: millas, galones, libras', 'Lo que ves cuando viajas o compras en línea', [
      tbl(['Unidad', 'Equivale a (más o menos)'], [['1 pulgada', '2.54 cm'], ['1 milla', '1.6 km'], ['1 libra', '0.45 kg'], ['1 galón', '3.8 litros']]),
      ex('**60 millas por hora** → 60 × 1.6 = **96 km/h**. **5 galones** de gasolina → 5 × 3.8 = **19 litros**.', 'Para viajar o comprar'),
    ], 'Multiplica por el factor de la tabla.', 'Otros sistemas'),

    gen('Tú solo: pulgadas, millas, galones y libras', 'Redondea a décimas si hace falta', 'imperial', 4, 'Tú solo: otros sistemas'),

    lesson('Notación científica', 'Para escribir números muy grandes o muy chiquitos', [
      words([['Notación científica', 'una forma corta de escribir números enormes o diminutos usando el 10 con un número chiquito arriba']]),
      def('La regla', 'Pon el punto **después del primer número** y cuenta **cuántos saltos** dio. Esos saltos van **arriba del 10**. Si el número es **muy chiquito** (0.00…), el de arriba lleva **signo menos**.'),
      anim('assets/anim/notacion-cientifica.html', '🌍 Mira los saltos del punto: aprieta el botón azul **Siguiente paso**'),
      ana('La distancia de la Tierra al Sol es **150 000 000 km**: ¡muchos ceros! En notación científica es **1.5 × 10⁸ km**. Mucho más corto 🌍☀️.', '🌍 Ejemplo'),
      steps('Escribir 45 000 en notación científica', ['Pon el punto después de la primera cifra: **4.5**.', 'Cuenta cuántos lugares se movió el punto hacia la izquierda: **4**.', 'Ese 4 es el exponente (positivo porque el número es grande).', 'Resultado: **4.5 × 10⁴**.']),
      steps('Y si el número es chiquito: 0.00032', ['Mueve el punto a la derecha hasta quedar después de la primera cifra que no es cero: **3.2**.', 'Se movió **4 lugares**.', 'Como el número es chiquito, el exponente es **negativo**: −4.', 'Resultado: **3.2 × 10⁻⁴**.']),
    ], 'Cuenta los saltos del punto: van arriba del 10.', 'Notación científica'),

    gen('Tú solo: notación científica', 'Escribe así: 4.5x10^3', 'cientifica', 5, 'Tú solo: notación científica'),

    lesson('Razón y proporción al medir', 'Mapas, densidad y recetas', [
      words([['Escala', 'cuánto se encoge la realidad en un mapa. 1 : 50 000 → 1 cm del mapa son 50 000 cm reales'], ['Densidad', 'qué tan «apretada» está la materia: masa ÷ volumen']]),
      it('Escala', 'En un mapa **1 : 50 000**, 4 cm → 4 × 50 000 = 200 000 cm = **2 km** reales.'),
      it('Densidad', '**270 g** en **100 cm³** → 270 ÷ 100 = **2.7 g/cm³**.'),
      ex('3 L de pintura cubren 24 m². Para 60 m²: 3/24 = x/60 → x = 3 × 60 ÷ 24 = **7.5 L**.', 'Con proporción'),
    ], 'Todo se resuelve con proporciones.', 'Razón y proporción'),

    gen('Tú solo: escala de mapas', 'Pasa de cm del mapa a km reales', 'escala', 4, 'Tú solo: escala'),
    gen('Tú solo: densidad', 'masa ÷ volumen', 'densidad', 4, 'Tú solo: densidad'),

    mc('Situaciones reales', 'Viajes y compras', [
      ['En Estados Unidos el límite es 55 millas por hora y vas a 90 km/h. ¿Te pasas?', ['No', 'Sí: 55 millas por hora son 88 km/h', 'Es igual'], 1, '55 × 1.6 = 88 km/h. Como 90 es más que 88, te pasas.'],
      ['¿Cuántos litros son 10 galones?', ['38 L', '2.6 L', '10 L'], 0, '10 × 3.8 = 38 L.'],
      ['¿Cuál es la notación científica de 0.0004?', ['4 × 10⁴', '4 × 10⁻⁴', '0.4 × 10⁻³'], 1, 'El punto se mueve 4 lugares a la derecha: 4 × 10⁻⁴.'],
      ['Un mapa tiene escala 1 : 25 000. ¿Cuántos km son 8 cm del mapa?', ['2 km', '20 km', '200 m'], 0, '8 × 25 000 = 200 000 cm = 2 km.'],
    ], 'Situaciones'),

    write('Explícalo', '¿Por qué importan las unidades comunes?', 'Explica **por qué es importante usar unidades comunes** al comprar o viajar a otro país y da un ejemplo con una conversión.', [['Habla de unidades o medidas', 'unidad|medida|sistema|conversion'], ['Incluye un ejemplo con números', '\\d'], ['Explica la importancia', 'importante|evita|error|confusion|entender|comparar|mismo|igual']], 3, 'Ejemplo: millas vs. kilómetros al ver un límite de velocidad.', 'Tú solo: unidades'),

    lesson('Resumen del módulo', 'Lo más importante', [
      md('- **Medir** = comparar con una unidad: metro, kilo, segundo, litro.\n- **kilo** = mil · **centi** = la centésima parte · **mili** = la milésima parte.\n- **Convertir:** unidad más chica → **multiplicas**; más grande → **divides**. km/h ÷ 3.6 = m/s.\n- **Millas a km:** × 1.6 · **galones a litros:** × 3.8 · **libras a kg:** × 0.45.\n- **°F a °C:** resta 32, por 5, entre 9.\n- **Notación científica:** cuenta los saltos del punto y ponlos arriba del 10.'),
    ], 'Ya puedes hacer tu actividad de evaluación.', 'Resumen'),

    hoja({
      t: 'Mi viaje a Estados Unidos', sub: 'Tu evidencia: vale el 20 % del curso', unit: '1.6',
      intro: 'Imagina que <b>viajas a Estados Unidos</b> 🚗, donde usan millas, galones, libras y °F. Vas a convertir todo a nuestras unidades. Hazla <b>aquí</b> y también <b>cópiala en tu cuaderno</b>.',
    }),
  ],
};
