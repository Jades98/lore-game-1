// Controles táctiles DE PRUEBA (para probar desde el celu). Cada botón simula una tecla,
// así que el resto del juego no cambia. Para sacarlos: borrar este archivo y su <script> en index.html.
(() => {
  if (!navigator.maxTouchPoints || !matchMedia('(pointer: coarse)').matches) return;   // solo celu o tablet: una laptop con pantalla táctil no los muestra
  // Posiciones en centésimas del lado corto de la pantalla (--u), dejando libre la muesca del iPhone.
  const lado = (l, n) => `${l}:calc(var(--u)*${n} + env(safe-area-inset-${l}))`;
  const BOTONES = [
    ['←', 'ArrowLeft', lado('left', 3), 4],
    ['→', 'ArrowRight', lado('left', 23), 4],
    ['Saltar', 'Space', lado('right', 3), 4],
    ['E', 'KeyE', lado('right', 23), 4],
    ['Q', 'KeyQ', lado('right', 23), 24],
    ['Toalla', 'KeyF', lado('right', 3), 24],
  ];
  const estilo = document.createElement('style');
  estilo.textContent = `
    html, body { position: fixed; inset: 0; overscroll-behavior: none; }
    html, body, canvas { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    .capa-tactil { position: fixed; pointer-events: none; }
    .tactil { position: absolute; pointer-events: auto; width: calc(var(--u)*17); height: calc(var(--u)*17); border-radius: 50%;
      border: 2px solid rgba(255,255,255,.6); background: rgba(28,21,36,.45); color: #fff; font: bold calc(var(--u)*4) sans-serif;
      touch-action: none; padding: 0; }
    .tactil.on { background: rgba(255,255,255,.4); }
    .girar { position: absolute; left: 0; right: 0; bottom: 30%; text-align: center; color: #fff; font: bold calc(var(--u)*6) sans-serif; }`;
  document.head.appendChild(estilo);
  const lienzo = document.getElementById('juego');
  const capa = document.createElement('div');
  capa.className = 'capa-tactil';
  const girar = document.createElement('div');
  girar.className = 'girar'; girar.textContent = 'Girá el celu para jugar';
  capa.appendChild(girar);
  document.body.appendChild(capa);
  const tecla = (tipo, code) => dispatchEvent(new KeyboardEvent(tipo, { code }));
  for (const [texto, code, pos, abajo] of BOTONES) {
    const b = document.createElement('button');
    b.className = 'tactil'; b.textContent = texto; b.style.cssText = `${pos};${lado('bottom', abajo)}`;
    const soltar = () => { b.classList.remove('on'); tecla('keyup', code); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); tecla('keydown', code); });
    b.addEventListener('pointerup', () => { soltar(); J.audio.desbloquear(); });
    b.addEventListener('pointercancel', soltar);
    capa.appendChild(b);
  }
  addEventListener('contextmenu', e => e.preventDefault());
  // Sin zoom: ni pellizco, ni doble toque, ni el zoom de iOS. Como esto también apaga el «click» que el
  // navegador inventa al tocar, el toque en el lienzo se le pasa al juego a mano.
  for (const t of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  lienzo.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') lienzo.dispatchEvent(new MouseEvent('mousedown', { clientX: e.clientX, clientY: e.clientY })); });
  lienzo.addEventListener('pointerup', () => J.audio.desbloquear());
  // El juego se acomoda solo a lo que de verdad se ve (visualViewport): si Safari deja la página agrandada
  // o corrida, o al girar el celu, el lienzo y los botones vuelven a su lugar sin tener que ajustar a mano.
  const vv = window.visualViewport;
  function encajar() {
    const x = vv ? vv.offsetLeft : 0, y = vv ? vv.offsetTop : 0, w = vv ? vv.width : innerWidth, h = vv ? vv.height : innerHeight;
    const esc = Math.min(w / J.W, h / J.H);
    Object.assign(lienzo.style, { position: 'fixed', transform: 'none', left: x + (w - J.W * esc) / 2 + 'px', top: y + (h - J.H * esc) / 2 + 'px', width: J.W * esc + 'px', height: J.H * esc + 'px' });
    Object.assign(capa.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    capa.style.setProperty('--u', Math.min(w, h) / 100 + 'px');
    girar.style.display = h > w ? '' : 'none';
  }
  addEventListener('resize', encajar);
  if (vv) { vv.addEventListener('resize', encajar); vv.addEventListener('scroll', encajar); }
  setInterval(encajar, 300);
  encajar();
})();
