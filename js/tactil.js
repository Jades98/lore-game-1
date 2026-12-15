// Controles táctiles DE PRUEBA (para probar desde el celu). Cada botón simula una tecla,
// así que el resto del juego no cambia. Para sacarlos: borrar este archivo y su <script> en index.html.
(() => {
  if (!navigator.maxTouchPoints) return;
  const BOTONES = [
    ['←', 'ArrowLeft', 'left:3vmin;bottom:4vmin'],
    ['→', 'ArrowRight', 'left:23vmin;bottom:4vmin'],
    ['Saltar', 'Space', 'right:3vmin;bottom:4vmin'],
    ['E', 'KeyE', 'right:23vmin;bottom:4vmin'],
    ['Q', 'KeyQ', 'right:23vmin;bottom:24vmin'],
    ['Toalla', 'KeyF', 'right:3vmin;bottom:24vmin'],
  ];
  const estilo = document.createElement('style');
  estilo.textContent = `
    html, body, canvas { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    .tactil { position: fixed; width: 17vmin; height: 17vmin; border-radius: 50%; border: 2px solid rgba(255,255,255,.6);
      background: rgba(28,21,36,.45); color: #fff; font: bold 4vmin sans-serif; touch-action: none; padding: 0; }
    .tactil.on { background: rgba(255,255,255,.4); }`;
  document.head.appendChild(estilo);
  const tecla = (tipo, code) => dispatchEvent(new KeyboardEvent(tipo, { code }));
  for (const [texto, code, pos] of BOTONES) {
    const b = document.createElement('button');
    b.className = 'tactil'; b.textContent = texto; b.style.cssText = pos;
    const soltar = () => { b.classList.remove('on'); tecla('keyup', code); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); tecla('keydown', code); });
    b.addEventListener('pointerup', () => { soltar(); J.audio.desbloquear(); });
    b.addEventListener('pointercancel', soltar);
    document.body.appendChild(b);
  }
  addEventListener('contextmenu', e => e.preventDefault());
  // Sin zoom: ni pellizco, ni doble toque, ni el zoom de iOS. Como esto también apaga el «click» que el
  // navegador inventa al tocar, el toque en el lienzo se le pasa al juego a mano.
  document.querySelector('meta[name=viewport]').content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no';
  for (const t of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  const lienzo = document.getElementById('juego');
  lienzo.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') lienzo.dispatchEvent(new MouseEvent('mousedown', { clientX: e.clientX, clientY: e.clientY })); });
  lienzo.addEventListener('pointerup', () => J.audio.desbloquear());
  // El celu cambia de tamaño al esconder la barra o girar: volver a encajar el lienzo.
  const encajar = () => setTimeout(() => dispatchEvent(new Event('resize')), 300);
  addEventListener('orientationchange', encajar); encajar();
})();
