# El desafío de la Reina Peluchita — especificación

Jueguito corto (5 a 10 minutos) para que lo juegue la Reina Peluchita desde su laptop.
Tono romántico y cómico. El título, «El desafío de la Reina Peluchita», está en `js/escenas.js` (`TITULO`).

## 1. Tecnología

- HTML + Canvas 2D + JavaScript sin dependencias ni build. Se abre `index.html` con doble click.
- Lienzo lógico de 960×540 que se escala a la ventana (nítido en cualquier tamaño).
- Todos los dibujos son vectoriales hechos por código (`js/dibujos.js`): no hay imágenes ni fuentes externas.
- Sonido: efectos sintetizados con WebAudio. Sin música por ahora.
- Archivos:
  - `index.html`
  - `js/motor.js`: lienzo, teclado y mouse, sonido, diálogos, partículas, física, jugador, bucle.
  - `js/dibujos.js`: Sir Jad, Reina Peluchita, Bruce, invitados, mosquito e íconos.
  - `js/nivel1.js`, `js/nivel2.js`, `js/nivel3.js`
  - `js/escenas.js`: título, intro, tarjetas de nivel, cabalgata, final, pantalla sin vidas.

## 2. Estilo visual
- Estilo de historieta, chibi y simplificado (referencia de Jades: el dibujo del cómic «The Boy Wonder»): formas angulosas, negros plenos (pelo, zapatos, interior de la capa), colores planos y sombras planas. Caras simples: ojos de óvalo blanco con iris, pupila y brillo y un párpado grueso curvo; cejas gruesas inclinadas; boca de una línea; orejas redondas. Fondos como viñetas: campos de color plano, siluetas y línea de tinta, sin degradados ni resplandores suaves (la luz se dibuja con discos o conos planos); nivel 1 en mostaza y naranjas, cocina en crema y mostaza con rojo, patio de noche en azul plano, cueva en negro y violeta. Cada personaje se dibuja como una sola figura: tinta gruesa de pincel solo en la silueta (más cargada abajo) y línea fina entre sus partes. Personajes y objetos que se usan (plataformas, cajas, horno, portal, puerta) llevan tinta y sombra en el piso; los fondos van sin tinta, con capas a distintas distancias y luces, para que lo jugable se despegue. Toda la pantalla lleva grano de papel impreso y los bordes apenas más oscuros.

- 2D de costado, chibi simple: cabeza grande, cuerpo chico, colores planos.
- **Sir Jad**: pelo negro corto y pegado a la cabeza, peinado hacia un costado, con flequillo en dientes de sierra y un par de mechones rebeldes (sin jopo); barba de pocos días, dibujada como tono plano con pelitos; cejas gruesas; armadura de caballero de acero (peto con un corazón rojo de blasón, hombrera, brazales con codal y guantelete, faldar, rodilleras y escarpes oscuros), cinturón mostaza y capa roja con vivo mostaza y broche dorado. La cabeza va descubierta, sin casco.
- **Reina Peluchita**: más bajita, pelo largo ondulado castaño con mechas claras, vestido celeste, corona dorada, aro en la nariz. En la obra usa casco amarillo con la corona arriba.
- **Bruce**: perro grande (más alto que los chibis), gris plata, orejas caídas, ojos ámbar. Como cancerbero tiene aura violeta, ojos rojos y collar con pinchos; amansado, collar azul con chapita.
- **Invitados**: chibis genéricos con colores y peinados variados.
- **Mosquito gigante**: ojos rojos, ceja enojada, trompa larga.

## 3. Controles

| Acción | Teclas |
|---|---|
| Moverse | ← → o A D |
| Saltar | Espacio, ↑ o W (salto más alto si se mantiene) |
| Interactuar | E |
| Soltar el último ingrediente (nivel 2) | Q |
| Toallazo (nivel 3) | Click hacia donde se apunta, o tecla F (pega hacia donde mira) |
| Avanzar diálogo | Espacio, Enter, E o click |
| Sonido sí/no | M |

La tecla F existe porque muchas laptops bloquean el touchpad mientras se usa el teclado.

## 4. Reglas generales

- **Vidas**: 3 corazones. Cada nivel empieza con 3.
- Un golpe saca una vida y da 1,6 s de invulnerabilidad. Caer al vacío saca una vida y devuelve al último punto de control.
- Sin vidas: pantalla «Sir Jad necesita un panqueque para continuar» («Enter para darle un panqueque y reintentar») y se reintenta desde el último punto de control (nivel 1), con las comidas ya hechas (nivel 2) o directo en el jefe si ya se había llegado (niveles 2 y 3).
- **Monólogo interno**: los pensamientos de Sir Jad salen en cursiva con la etiqueta «pensando». Los diálogos pausan el juego.
- El cuadro de diálogo va arriba de la pantalla, para no tapar a los personajes, que están parados abajo.
- **Acciones**: base (moverse, saltar, interactuar) → cargar ingredientes (nivel 2) → montar a Bruce (fin del nivel 2) → toallazo (nivel 3).
- Física: velocidad 230 px/s, salto de ~108 px de alto y ~155 px de largo, con margen para saltar tarde (0,1 s) y salto anticipado (0,12 s).

## 5. Flujo

Título → Intro → Nivel 1 → Nivel 2 → Cabalgata → Nivel 3 → Final.

### 5.1 Título

Fondo casi negro con estrellas, el título, los tres personajes y «Presioná Enter para empezar».

### 5.2 Intro (texto sobre negro)

1. «Bienvenidos a nuestra historia.»
2. «Hoy les voy a contar de la mujer más importante de este mundo: la Reina Peluchita.»
3. «Es compacta, abrazable y corre como misil. Y no hay nada que no haría por ella.»
4. «Así que acompáñenme en mis travesías, coloreadas con una pequeña pizca, apenas notable, de exageración.»

### 5.3 Nivel 1 — La obra

- Mapa de 4400 px: obra en construcción de día. Tramos de piso, pozos y vigas (algunas se mueven colgadas de grúas).
- Peligros: escombros que caen cada 2,4 a 3,4 s en 11 puntos fijos (avisan con un «!» antes) y pozos.
- Puntos de control: inicio, 830, 2030, 2670 y 3720.
- Sir Jad lleva las botas en la mano.
- Diálogos:
  - Inicio: «Hoy tengo que entregarle botas de obra antes de que se lastime sus pies talle XXS.»
  - Mitad (x > 2110): «Se preguntarán por qué hago estas cosas, estas tareas hercúleas... pero les aseguro que todo tiene una explicación lógica y razonable. Pronto verán.»
  - Final, al interactuar con la reina (x = 4150):
    - Reina: «¡Gracias, Jadi! Te ganaste el título de honor: Chanturria.» (aparece el cartel «Título de honor obtenido: Chanturria»)
    - Reina: «Me voy a correr, hablamos después.»
    - La reina sale disparada hacia la derecha levantando polvo.
    - Jad: «Bueno, no me dio el tiempo a mostrarles, pero les aseguro que hay una razón que compensa cualquier peligro y riesgo. Ahora, cuando la alcance, verán.»
    - Jad: «Una reina peluchita promedio corre a 45 km/h, así que voy a precisar ayuda.»

### 5.4 Nivel 2 — La ofrenda

- Mapa de 3200 px: cocina gigante con estantes; a la derecha se oscurece hacia el inframundo, donde está el portal.
- Inicio: «Para lo que necesitamos, el paso 1 es conseguir comida. Mucha comida.»
- 12 ingredientes repartidos por el piso y los estantes. Se agarran con E, hasta 3 a la vez. Q suelta el último.
- **Hornito** en el centro (x = 1200): con 3 ingredientes en mano, E cocina.
  - Si coinciden con una receta pendiente: sale la comida.
  - Si no: sale una torta de barro, Jad dice «No era así la receta... hay que buscar los ingredientes de nuevo.» y los ingredientes vuelven a su lugar.
- Recetas (el panel muestra solo el nombre; los ingredientes hay que acordárselos):
  - Tiramisú: café, mascarpone, plantillas.
  - Cheesecake: frutilla, queso crema, galletas.
  - Nachos: nachos, carne, guacamole.
  - Carbonara: pasta, huevo, parmesano.
- Peligros: 3 hornallas que largan fuego de a ratos.
- Con las 4 comidas: «Con esto alcanza para la ofrenda. Al portal del inframundo.» (línea agregada para guiar).
- **Portal** (x = 3070): con las 4 comidas, E hace la ofrenda. Las comidas vuelan al portal, tiembla todo y sale Bruce.
  - Jad: «Con una ofrenda de comida invoco al guardián del inframundo: ¡el Cancerbero!» (agregada)
  - Bruce: «¡GUAU!»
- **Jefe: Bruce, el Cancerbero**. Arena de una pantalla con un estante para refugiarse.
  - Amaga (se sacude, con «!») y embiste de pared a pared. Tocarlo embistiendo saca una vida; se esquiva saltando.
  - 3 rondas: 2, 3 y 4 embestidas, cada vez más rápidas (380, 440 y 500 px/s).
  - Después de cada ronda queda cansado 4,5 s: acercarse y E para acariciarlo. Si no se llega, repite la ronda.
  - Con 3 caricias se vuelve amigo y montura.
- Jad: «Adiestrar al cancerbero no es nada en comparación a la recompensa que me espera. Y con él puedo alcanzar a la reina.» Se sube y salen corriendo.

### 5.5 Cabalgata (transición)

5 segundos de Jad arriba de Bruce corriendo al atardecer, con velocímetro que llega a 46 km/h («una reina peluchita promedio: 45 km/h»).

### 5.6 Nivel 3 — El castillo

- Mapa de 2180 px, de noche: patio a la izquierda (lucecitas, árbol, farol), monoambiente en el medio (sillón gris, cajas, cocinita, cama) y a la derecha la puerta del baño, alias **Cuarto de Trono**.
- Bruce entra, se sube al sillón y se duerme hecho un bollito.
- 10 invitados: 4 en el patio y 6 adentro, paseando y hablando.
- Inicio: «Logramos llegar al castillo de la reina a tiempo. Vamos al cuarto de trono.»
- Puerta, primera vez:
  - Reina: «Jadi, necesito que eches a todos para tener paz.»
  - Reina: «Con esto deberías poder bien.» → entrega la toalla. Cartel «Nueva acción: ¡Toallazo!».
- Toallazo: alcance de 88 px hacia donde se apunta, 0,38 s entre golpes. Cada invitado golpeado sale volando con un «¡PAF!» y una despedida.
- Puerta con invitados todavía: «Todavía escucho gente, Jadi.» (agregada)
- Casa vacía, puerta: «Porfi, vos esperame en el patio, amor.»
- Al llegar al patio: **jefe Mosquito Gigante** (8 de vida).
  - Jad: «Les juro que todo esto es por una buena causa...»
  - Sobrevuela, apunta 0,8 s (línea roja) y se tira en picada. La picada saca una vida.
  - Queda clavado en el piso 1,8 s: ahí se le pega (hasta 2 toallazos por vez). También se le puede pegar en el aire si se llega.
  - Al llegar a 0 sale volando al cielo.
- Entra la reina por la entrada del patio: «Bueno, gordi, ¿vamos a dormir?»

### 5.7 Final

Vista de la cama: se tapan, ella se abraza sobre él y le da un besito. Bruce duerme a los pies.
Jad: «Yo les dije que valía la pena.» → «Fin / The End» con lluvia de corazones.

## 6. Atajos para probar

Agregar `?nivel=` a la dirección: `1`, `2`, `3`, `jefe2`, `jefe3`, `cabalgata`, `final`, `intro`.

## 7. Decisiones tomadas (para revisar)

1. Las recetas no muestran los ingredientes: es el puzzle. Se puede cambiar a que los muestre.
2. Sin vidas no se vuelve al principio del nivel sino al último punto de control.
3. Agregué tres líneas de diálogo para guiar (marcadas arriba como «agregada») y las frases sueltas de los invitados.
4. La «acción especial» del nivel 2 es cargar ingredientes y la de fin de nivel es montar a Bruce (en una transición, no jugable).
5. El baño se ve como una puerta en la pared del fondo; a la reina no se la ve adentro.
6. Sin música. Se puede sumar una melodía simple.
