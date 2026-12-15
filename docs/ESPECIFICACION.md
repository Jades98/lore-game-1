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
- **Franjas de cine**: en las cinemáticas (cualquier diálogo, la cabalgata y el final) la imagen se achica con dos franjas negras, arriba y abajo, que entran y salen en 0,35 s. Al volver a jugar, desaparecen.
- **Voz de la Reina**: dulce, tierna y graciosa; habla con diminutivos y apodos («Jadi», «gordi», «porfi», «amor»). Odia molestar: le dice que no hacía falta y pide perdón por pedir favores. Nadie elogia a Sir Jad ni él se agranda: el juego busca hacer reír, no hacerlo quedar como un ídolo; la gracia es que él hace de más y nadie se lo pidió.
- **Muletilla**: cada vez que Sir Jad comenta lo que está haciendo, reconoce que parece demasiado y cierra siempre con la misma frase, «Pero van a ver que vale la pena.» (mitad y final del nivel 1, Bruce amigo, aparición del mosquito). El remate llega en el final: «¿Qué les dije?» / «Valió cada minuto.»
- Los diálogos originales de Jades se pulieron el 2026-12-15 a pedido suyo (más prolijos, partidos en líneas cortas y con algunos remates agregados); los de abajo son los vigentes.
- **Acciones**: base (moverse, saltar, interactuar) → cargar ingredientes (nivel 2) → montar a Bruce (fin del nivel 2) → toallazo (nivel 3).
- Física: velocidad 230 px/s, salto de ~108 px de alto y ~155 px de largo, con margen para saltar tarde (0,1 s) y salto anticipado (0,12 s).

## 5. Flujo

Título → Intro → Nivel 1 → Nivel 2 → Cabalgata → Nivel 3 → Final.

### 5.1 Título

Fondo casi negro con estrellas, el título, los tres personajes y «Presioná Enter para empezar».

### 5.2 Intro (texto sobre negro)

1. «Bienvenidos a nuestra historia.»
2. «Hoy les voy a contar sobre la mujer más importante del mundo: la Reina Peluchita.»
3. «Es compacta, abrazable y corre como un misil.»
4. «No hay nada que yo no haría por ella. Nada. Ya lo van a comprobar.»
5. «Así que acompáñenme en mis travesías, contadas con una pizca, apenas perceptible, de exageración.»

### 5.3 Nivel 1 — La obra

- Mapa de 4400 px: obra en construcción de día. Tramos de piso, pozos y vigas (algunas se mueven colgadas de grúas).
- Peligros: escombros que caen cada 2,4 a 3,4 s en 11 puntos fijos (avisan con un «!» antes) y pozos.
- Puntos de control: inicio, 830, 2030, 2670 y 3720.
- Sir Jad lleva las botas en la mano.
- Diálogos:
  - Inicio: «Primera misión del día: llevarle sus botas de obra a la Reina.» / «Y rápido, antes de que se lastime esos piecitos talle XXS.»
  - Mitad (x > 2110): «Sé que parece que estoy haciendo demasiado. Tareas herculeanas, dirán algunos.» / «Pero van a ver que vale la pena.»
  - Final, al interactuar con la reina (x = 4150):
    - Reina: «¡Jadi! ¿Viniste hasta acá por las botas? ¡Te dije que yo las iba a buscar!»
    - Reina: «Y encima tardaste un poquito, eh. Igual te ganaste un título de honor: ¡Chanturria!» (aparece el cartel «Título de honor obtenido: Chanturria»). Desde acá, en el nombre del cuadro de diálogo se tacha «Sir» y queda «~~Sir~~ Chanturria Jad» por el resto del juego.
    - Jad: «Chanturria... Esto va directo al currículum.»
    - Reina: «Bueno, me voy a correr un ratito. Hablamos después, ¿sí? ¡Besito!»
    - La reina sale disparada hacia la derecha levantando polvo.
    - Jad: «Sí: crucé una obra entera esquivando ladrillos y ella se fue corriendo.»
    - Jad: «Pero van a ver que vale la pena.»
    - Jad: «Un detalle: una reina peluchita promedio corre a 45 km/h.»
    - Jad: «Voy a precisar ayuda. Ayuda con cuatro patas.»

### 5.4 Nivel 2 — La ofrenda

- Mapa de 3200 px: cocina gigante con estantes; a la derecha se oscurece hacia el inframundo, donde está el portal.
- Inicio: «Para lo que tengo en mente, el paso 1 es conseguir comida. Mucha comida.» / «Las recetas están anotadas arriba a la derecha. ¿Qué puede salir mal?»
- 12 ingredientes repartidos por el piso y los estantes. Se agarran con E, hasta 3 a la vez. Q suelta el último.
- **Hornito** en el centro (x = 1200): con 3 ingredientes en mano, E cocina.
  - Si coinciden con una receta pendiente: sale la comida.
  - Si no: sale una torta de barro, Jad dice «Torta de barro. No, no era así la receta... A buscar los ingredientes de nuevo.» y los ingredientes vuelven a su lugar.
- Recetas (el panel muestra solo el nombre; los ingredientes hay que acordárselos):
  - Tiramisú: café, mascarpone, plantillas.
  - Cheesecake: frutilla, queso crema, galletas.
  - Nachos: nachos, carne, guacamole.
  - Carbonara: pasta, huevo, parmesano.
- Peligros: 3 hornallas que largan fuego de a ratos.
- Con las 4 comidas: «Tiramisú, cheesecake, nachos y carbonara: todas comidas que hicimos con la Reina.» / «Sin ella ayudando no se siente igual.» / «En fin. Con esto alcanza para la ofrenda: al portal del inframundo.»
- **Portal** (x = 3070): con las 4 comidas, E hace la ofrenda. Las comidas vuelan al portal, tiembla todo y sale Bruce.
  - Jad: «Con esta ofrenda de comida invoco al guardián del inframundo...» / «¡El Cancerbero!» (agregadas)
  - Bruce: «¡GUAU!»
  - Jad: «En los libros tenía tres cabezas. Igual impone respeto.» (agregada)
- **Jefe: Bruce, el Cancerbero**. Arena de una pantalla con un estante para refugiarse.
  - Amaga (se sacude, con «!») y embiste de pared a pared. Tocarlo embistiendo saca una vida; se esquiva saltando.
  - 3 rondas: 2, 3 y 4 embestidas, cada vez más rápidas (380, 440 y 500 px/s).
  - Después de cada ronda queda cansado 4,5 s: acercarse y E para acariciarlo. Si no se llega, repite la ronda.
  - Con 3 caricias se vuelve amigo y montura.
- Jad: «Adiestrar al guardián del inframundo. Sí, ya sé: parece demasiado.» / «Pero van a ver que vale la pena.» / «Y con él sí puedo alcanzar a la Reina. ¡Arre, Bruce!» Se sube y salen corriendo.

### 5.5 Cabalgata (transición)

5 segundos de Jad arriba de Bruce corriendo al atardecer, con velocímetro que llega a 46 km/h («una reina peluchita promedio: 45 km/h»).

### 5.6 Nivel 3 — El castillo

- Mapa de 2180 px, de noche: patio a la izquierda (lucecitas, árbol, farol), monoambiente en el medio (sillón gris, cajas, cocinita, cama) y a la derecha la puerta del baño, alias **Cuarto de Trono**.
- Bruce entra, se sube al sillón y se duerme hecho un bollito.
- 10 invitados: 4 en el patio y 6 adentro, paseando y hablando.
- Inicio: «Llegamos al castillo de la Reina justo a tiempo. Gracias, Bruce.» / «Hay... bastante gente. Vamos al cuarto de trono.»
- Puerta, primera vez:
  - Reina: «Jadi, amor... perdón que te moleste. ¿Me hacés un favorcito?»
  - Reina: «Necesito que eches a todos, porfi. Quiero un poquito de paz y privacidad.»
  - Reina: «Tomá, usá esto. Es la toalla buena, eh. No me la arruines.»
  - Jad: «Una toalla. Contra diez invitados. Bueno.» → recibe la toalla. Cartel «Nueva acción: ¡Toallazo!».
- Toallazo: alcance de 88 px hacia donde se apunta, 0,38 s entre golpes. Cada invitado golpeado sale volando con un «¡PAF!» y una despedida.
- Puerta con invitados todavía: «Gordi... todavía escucho gente. ¿Los estás echando o te quedaste charlando?» (agregada)
- Casa vacía, puerta: Reina: «¡Ay, gracias, gordi! Perdón por el lío.» / «Pero... «todos» te incluye a vos, eh.» / «Andá al patio y esperame ahí, porfi. Ya voy.» / Jad: «Ah. Yo también. Entendido.» El motivo no se explica nunca: queda implícito.
- Al llegar al patio: **jefe Mosquito Gigante** (10 de vida).
  - Jad: «¿Y ese zumbido?» → el mosquito baja hasta quedar a la vista → Jad: «Un mosquito gigante. Ya sé, ya sé: parece demasiado.» / «Pero van a ver que vale la pena.»
  - Sobrevuela 1,5 s y elige un ataque (alterna, con algo de azar):
    - **Picada**: apunta 0,45 s (línea roja) y se tira en diagonal a donde estaba Sir Jad. Se esquiva corriéndose.
    - **Embestida de costado**: baja al costado más lejano, marca 0,5 s una franja roja al ras del piso y cruza todo el patio. Se esquiva saltando.
  - Cualquiera de las dos saca una vida. Al terminar queda clavado 1,5 s: ahí se le pega (hasta 2 toallazos por vez). También se le puede pegar en el aire si se llega.
  - Con la mitad de la vida se enoja («¡Se enojó!»): la picada marca solo 0,36 s y la embestida es de ida y vuelta (hay que saltar dos veces).
  - Al llegar a 0 sale volando al cielo.
- Entra la reina por la entrada del patio: «¿Qué fue todo ese ruido? ¿Te estabas peleando con un mosquito?» / «Espero que no me hayas manchado la pared.» / «Bueno, gordi... ¿vamos a dormir?»

### 5.7 Final

Vista de la cama, con franjas de cine: se tapan, ella se arrima, le pasa el brazo por arriba (el brazo se ve entero sobre el pecho de él, con la manga lila del pijama) y le da un besito en el cachete, con «¡muac!» y un corazón. Sir Jad sonríe con los ojos cerrados y **no** se ruboriza. Bruce duerme a los pies.
Jad: «¿Qué les dije?» / «Valió cada minuto.» → se van las franjas y aparece «Fin / The End» con lluvia de corazones.

## 6. Atajos para probar

Agregar `?nivel=` a la dirección: `1`, `2`, `3`, `jefe2`, `jefe3`, `cabalgata`, `final`, `intro`.

## 7. Decisiones tomadas (para revisar)

1. Las recetas no muestran los ingredientes: es el puzzle. Se puede cambiar a que los muestre.
2. Sin vidas no se vuelve al principio del nivel sino al último punto de control.
3. Agregué tres líneas de diálogo para guiar (marcadas arriba como «agregada») y las frases sueltas de los invitados.
4. La «acción especial» del nivel 2 es cargar ingredientes y la de fin de nivel es montar a Bruce (en una transición, no jugable).
5. El baño se ve como una puerta en la pared del fondo; a la reina no se la ve adentro.
6. Sin música. Se puede sumar una melodía simple.
