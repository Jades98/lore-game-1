# El desafío de la Reina Peluchita

Jueguito corto de plataformas, romántico y cómico. Tres niveles, unos 5 a 10 minutos.

## Jugar

Abrir `index.html` con doble click (Chrome, Edge o Firefox). No hay que instalar nada.

| Acción | Teclas |
|---|---|
| Moverse | ← → o A D |
| Saltar | Espacio |
| Interactuar | E |
| Soltar ingrediente (nivel 2) | Q |
| Toallazo (nivel 3) | Click, o F |
| Sonido sí/no | M |

## Probar una parte suelta

Agregar `?nivel=` a la dirección: `1`, `2`, `3`, `jefe2`, `jefe3`, `cabalgata`, `final`, `intro`.

## Cambiar cosas

- Título y subtítulo: `js/escenas.js` (`TITULO`, `SUBTITULO`).
- Diálogos: están como texto en `js/nivel1.js`, `js/nivel2.js`, `js/nivel3.js` y `js/escenas.js`.
- Aspecto de los personajes: `js/dibujos.js`.
- Dificultad: velocidades y tiempos al principio de cada nivel (`RONDAS` en el nivel 2, vida del mosquito en el nivel 3).

La especificación completa está en `docs/ESPECIFICACION.md`.
