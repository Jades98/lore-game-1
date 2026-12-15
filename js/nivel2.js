'use strict';
// Nivel 2 — La ofrenda: juntar ingredientes, cocinar 4 comidas en el hornito y amansar a Bruce.
J.nivel2 = (op = {}) => {
  const D = J.dibujos, S = J.SUELO, R = J.rect;
  const ANCHO = 3200, ARENA = 2240, HORNO = 1200, PORTAL = 3070;
  J.vidas = 3;
  J.chanturria = J.chanturria || 1e-9;   // título ya ganado (también al entrar por atajo)

  const estante = (x, y, w = 130) => ({ x, y, w, h: 12, unaVia: true });
  const estantes = [
    estante(260, 385), estante(430, 305), estante(620, 215), estante(640, 380), estante(860, 295), estante(1000, 390),
    estante(1420, 385), estante(1600, 305), estante(1790, 215), estante(1800, 375), estante(1990, 295), estante(2150, 390, 110),
    estante(2670, 355, 120),
  ];
  const solidos = [{ x: 0, y: S, w: ANCHO, h: 200 }, ...estantes];
  const RECETAS = [
    { id: 'tiramisu', nombre: 'Tiramisú', ing: ['cafe', 'mascarpone', 'plantillas'] },
    { id: 'cheesecake', nombre: 'Cheesecake', ing: ['frutilla', 'quesoCrema', 'galletas'] },
    { id: 'platoNachos', nombre: 'Nachos', ing: ['nachos', 'carne', 'guacamole'] },
    { id: 'carbonara', nombre: 'Carbonara', ing: ['pasta', 'huevo', 'parmesano'] },
  ];
  const hechas = op.jefe ? RECETAS.map(r => r.id) : (op.hechas || []).slice();
  const usados = RECETAS.filter(r => hechas.includes(r.id)).flatMap(r => r.ing);
  const ings = [
    ['cafe', 'Café', 150, S], ['galletas', 'Galletas', 325, 385], ['mascarpone', 'Mascarpone', 495, 305], ['plantillas', 'Plantillas', 685, 215],
    ['quesoCrema', 'Queso crema', 800, S], ['frutilla', 'Frutilla', 925, 295],
    ['nachos', 'Nachos', 1485, 385], ['carne', 'Carne', 1560, S], ['pasta', 'Pasta', 1855, 215], ['parmesano', 'Parmesano', 1865, 375],
    ['guacamole', 'Guacamole', 2055, 295], ['huevo', 'Huevo', 2120, S],
  ].map(([id, nombre, x, y]) => ({ id, nombre, x, y: y - 28, estado: usados.includes(id) ? 'usado' : 'mapa' }));
  const hornallas = [{ x: 540, des: 0 }, { x: 1380, des: 1 }, { x: 1930, des: 2 }];
  const PER = 2.9, RONDAS = [{ cargas: 2, vel: 380, amago: 1 }, { cargas: 3, vel: 440, amago: 0.85 }, { cargas: 4, vel: 500, amago: 0.7 }];

  // cocina → ofrenda → invocacion → jefe → amigo → montar
  let fase = op.jefe ? 'jefe' : 'cocina', tf = 0, t = 0, mano = [], cocinando = 0, barro = 0, cercano = null, enHorno = false, enPortal = false;
  const p = J.crearJugador(op.jefe ? 2420 : 60, S - 48);
  const cam = { x: op.jefe ? ARENA : 0 };
  const b = { x: PORTAL - 40, mira: -1, estado: op.jefe ? 'amaga' : 'oculto', tt: 1.2, cargas: 0, ronda: 0, caricias: 0, fase: 0, dir: -1 };

  if (op.jefe) J.cartel('Bruce, el Cancerbero', 'Esquivá sus embestidas. Cuando se canse, acercate y acaricialo con E', 6);
  else if (!hechas.length) J.dialogo.decir(['Para lo que tengo en mente, el paso 1 es conseguir comida. Mucha comida.', 'Las recetas están anotadas arriba a la derecha. ¿Qué puede salir mal?']);

  const ing = id => ings.find(i => i.id === id);

  function cocinar() {
    if (mano.length < 3) { J.fx.texto(HORNO, S - 130, 'El hornito necesita 3 ingredientes', { tam: 16 }); J.audio.sfx('error'); return; }
    cocinando = 1.3; p.vx = 0;
  }
  function terminarCoccion() {
    const r = RECETAS.find(r => !hechas.includes(r.id) && r.ing.every(i => mano.includes(i)));
    for (const id of mano) ing(id).estado = r ? 'usado' : 'mapa';
    mano = [];
    if (r) {
      hechas.push(r.id);
      J.audio.sfx('fanfarria');
      J.fx.rafaga(HORNO, S - 110, 16, { tipo: 'estrella', color: '#ffd95a', tam: 7, vida: 0.9 });
      J.cartel(`¡${r.nombre}!`, `${hechas.length} de 4 comidas listas`);
      if (hechas.length === 4) J.dialogo.decir(['Tiramisú, cheesecake, nachos y carbonara: todas comidas que hicimos con la Reina.', 'Sin ella ayudando no se siente igual.', 'En fin. Con esto alcanza para la ofrenda: al portal del inframundo.']);
    } else {
      barro = 3; J.audio.sfx('error');
      J.dialogo.decir(['Torta de barro. No, no era así la receta... A buscar los ingredientes de nuevo.']);
    }
  }

  function actualizarBruce(dt) {
    const r = RONDAS[Math.min(b.ronda, 2)];
    b.tt -= dt;
    if (b.estado === 'amaga') {
      b.mira = p.x + 12 < b.x ? -1 : 1;
      if (b.tt <= 0) { b.estado = 'embiste'; b.dir = b.mira; J.audio.sfx('ladrido'); }
    } else if (b.estado === 'embiste') {
      b.x += b.dir * r.vel * dt; b.fase += dt * 22;
      if (Math.random() < dt * 30) J.fx.rafaga(b.x - b.dir * 55, S - 4, 1, { color: 'rgba(200,180,220,.7)', vmax: 60, vida: 0.4, tam: 6, g: -40 });
      if (J.solapan(p, { x: b.x - 42, y: S - 50, w: 84, h: 50 })) J.herir(p, b.x);
      if (b.x < ARENA + 115 || b.x > ANCHO - 115) {
        b.x = J.limitar(b.x, ARENA + 115, ANCHO - 115);
        b.cargas++; J.sacudir(4, 0.2);
        if (b.cargas >= r.cargas) { b.estado = 'cansado'; b.tt = 4.5; }
        else { b.estado = 'amaga'; b.tt = r.amago; }
      }
    } else if (b.estado === 'cansado') {
      b.mira = p.x + 12 < b.x ? -1 : 1;
      if (Math.abs(p.x + 12 - b.x) < 105 && J.input.interactuar()) {
        b.estado = 'caricia'; b.tt = 1.5; b.caricias++; p.vx = 0;
        J.audio.sfx('corazon'); J.fx.corazones(b.x, S - 90, 8);
      } else if (b.tt <= 0) { b.cargas = 0; b.estado = 'amaga'; b.tt = r.amago; J.fx.texto(b.x, S - 125, '¡Se recuperó!'); }
    } else if (b.estado === 'caricia') {
      if (Math.random() < dt * 6) J.fx.corazones(b.x, S - 90, 1);
      if (b.tt > 0) return;
      if (b.caricias < 3) { b.ronda++; b.cargas = 0; b.estado = 'amaga'; b.tt = 1.8; return; }
      b.estado = 'amigo'; fase = 'amigo';
      J.audio.sfx('fanfarria'); J.cartel('¡Bruce es tu amigo!', 'Y tu montura');
      J.dialogo.decir(['Adiestrar al guardián del inframundo. Sí, ya sé: parece demasiado.', 'Pero van a ver que vale la pena.', 'Y con él sí puedo alcanzar a la Reina. ¡Arre, Bruce!'], () => { fase = 'montar'; b.mira = 1; J.audio.sfx('ladrido'); });
    }
  }

  function maceta(c, x, y, e = 1) {
    for (const [dx, a] of [[-7, -0.7], [0, 0], [7, 0.7]]) D.pieza(c, a ? '#3f7d55' : '#55a06a', D.fE(x + dx * e, y - 21 * e, 4.5 * e, 11 * e, a), 1.2);
    D.pieza(c, '#c8452f', D.fP([x - 10 * e, y - 15 * e, x + 10 * e, y - 15 * e, x + 6.5 * e, y, x - 6.5 * e, y]), 1.4);
  }
  // Fondo de historieta: campos de color plano con línea de tinta, sin degradados.
  const TINTA = D.OUT, PARED = '#f3e4ae', AZULEJO = '#e9b93f', CUEVA = '#2a1848';
  function fondo(c, cx) {
    c.fillStyle = PARED; c.fillRect(cx, 0, J.W, 330);
    c.fillStyle = AZULEJO; c.fillRect(cx, 330, J.W, S - 330);
    for (let x = Math.floor(cx / 40) * 40; x < cx + J.W + 40; x += 40) for (let fi = 0; fi < 4; fi++) {      // azulejos
      const y = 330 + fi * 35, k = (x / 40 * 5 + fi * 3) % 7;
      if ((x / 40 + fi) % 2) { c.fillStyle = '#f0ca5c'; c.fillRect(x, y, 40, 35); }
      if (k === 0) D.poli(c, [x + 20, y + 8, x + 30, y + 17.5, x + 20, y + 27, x + 10, y + 17.5], '#c8452f');
    }
    c.strokeStyle = '#b98322'; c.lineWidth = 1.6; c.beginPath();
    for (let x = Math.floor(cx / 40) * 40; x < cx + J.W + 40; x += 40) { c.moveTo(x, 330); c.lineTo(x, S); }
    for (let y = 365; y < S; y += 35) { c.moveTo(cx, y); c.lineTo(cx + J.W, y); }
    c.stroke();
    c.fillStyle = '#b9702c'; c.fillRect(cx, 318, J.W, 13); c.fillStyle = TINTA; c.fillRect(cx, 316.6, J.W, 2); c.fillRect(cx, 330, J.W, 2);   // moldura
    for (const x of [330, 1010, 1650, 2080]) {             // ventanas con toldo y maceta
      D.pieza(c, '#8fc6cc', D.fR(x, 90, 120, 110, 0), 6);
      D.poli(c, [x + 12, 162, x + 24, 150, x + 34, 153, x + 44, 140, x + 60, 146, x + 70, 162], '#fbf3d6'); D.poli(c, [x + 74, 184, x + 84, 174, x + 98, 176, x + 108, 184], '#fbf3d6');
      c.fillStyle = TINTA; c.fillRect(x + 57.5, 90, 5, 110); c.fillRect(x, 147.5, 120, 5);
      for (let k = 0; k < 7; k++) D.pieza(c, k % 2 ? '#c8452f' : '#fbf3d6', D.fP([x - 10 + k * 20, 84, x + 10 + k * 20, 84, x + k * 20, 108]), 1.4);
      D.pieza(c, '#b9702c', D.fR(x - 13, 76, 146, 9, 0), 1.6);
      D.pieza(c, '#b9702c', D.fR(x - 14, 203, 148, 9, 0), 1.6);
      maceta(c, x + 100, 203);
    }
    for (const x of [130, 760, 1330, 2300]) {              // sartenes colgadas, en negro
      D.pieza(c, '#b9702c', D.fR(x - 54, 58, 108, 7, 0), 1.6);
      [-30, 0, 30].forEach((dx, i) => {
        const y = 104 + i * 6, r = 12 - i;
        D.linea(c, [x + dx, 66, x + dx, y - r], TINTA, 3);
        D.circ(c, x + dx, y, r, TINTA); D.circ(c, x + dx, y, r - 3.4, i === 1 ? '#d9762f' : '#4a4658');
        D.linea(c, [x + dx - r * 0.45, y - r * 0.1, x + dx - r * 0.1, y - r * 0.45], 'rgba(255,255,255,.5)', 1.5);
      });
    }
    for (const x of [560, 1190, 1850]) {                   // lámparas con su cono de luz
      D.poli(c, [x - 22, 84, x + 22, 84, x + 92, 318, x - 92, 318], 'rgba(255,246,200,.5)');
      D.linea(c, [x, 0, x, 58], TINTA, 2.4);
      D.pieza(c, '#c8452f', D.fP([x - 9, 56, x + 9, 56, x + 24, 84, x - 24, 84]), 1.8); D.poli(c, [x - 9, 57, x - 3, 57, x - 14, 83, x - 23, 83], '#e0694f');
      D.pieza(c, '#fdf1c6', D.fC(x, 88, 6), 1.4);
    }
    D.pieza(c, '#fbf3d6', D.fC(900, 150, 21), 4.5);                                            // reloj
    D.linea(c, [900, 150, 900, 137], TINTA, 2.4); D.linea(c, [900, 150, 909, 154], TINTA, 2.4); D.circ(c, 900, 150, 2.4, '#c8452f');
    for (const [x, col] of [[1500, '#3f8a9a'], [1560, '#d9762f']]) { D.pieza(c, '#fbf3d6', D.fR(x - 19, 121, 38, 48, 0), 5); D.circ(c, x, 144, 10, col); D.poli(c, [x - 17, 167, x - 4, 150, x + 6, 160, x + 17, 148, x + 17, 167], '#3f7d55'); }
    const x0 = Math.max(0, cx), x1 = Math.min(2270, cx + J.W);
    for (let x = Math.max(0, Math.floor(cx / 84) * 84); x < Math.min(2270, cx + J.W + 84); x += 84) {      // bajomesada, bien al fondo
      R(c, x, S - 50, 84, 50, 0, '#dfc47c'); J.borde(c, x + 7, S - 42, 70, 36, 0, '#b98322', 1.6); R(c, x + 34, S - 37, 16, 4, 0, '#b98322');
    }
    if (x1 > x0) { c.fillStyle = '#b9702c'; c.fillRect(x0, S - 57, x1 - x0, 8); c.fillStyle = TINTA; c.fillRect(x0, S - 58.4, x1 - x0, 1.8); c.fillRect(x0, S - 50, x1 - x0, 1.8); }
    for (const e of estantes) D.poli(c, [e.x + 8, e.y + 12, e.x + e.w - 2, e.y + 12, e.x + e.w - 12, e.y + 24, e.x + 18, e.y + 24], 'rgba(120,70,20,.22)');   // sombra de los estantes en la pared
    for (let x = Math.floor(cx / 40) * 40; x < cx + J.W + 40; x += 40) for (let fi = 0; fi < 2; fi++) {
      c.fillStyle = (x / 40 + fi) % 2 ? '#fbf3d6' : '#c8452f'; c.fillRect(x, S + fi * 40, 40, 40);
    }
    c.fillStyle = TINTA; c.fillRect(cx, S - 1, J.W, 2.6);
    // La cueva del inframundo: un borde dentado negro se come la cocina.
    const borde = [ANCHO + 20, 0];
    for (let y = 0, i = 0; y <= J.H + 40; y += 45, i++) borde.push(i % 2 ? 2430 : 2350, y);
    borde.push(ANCHO + 20, J.H + 40);
    D.poli(c, borde.map((v, i) => (i % 2 ? v : v - 26)), TINTA); D.poli(c, borde, CUEVA);
    if (cx + J.W > 2380) {
      D.resplandor(c, PORTAL, S - 90, 330, 'rgba(170,80,230,.5)');
      for (let i = 0; i < 9; i++) { const x = 2560 + i * 78, h = 60 + (i * 47) % 90; D.poli(c, [x - 26, 0, x + 26, 0, x + (i % 3 - 1) * 6, h], '#140a26'); }
      for (let i = 0; i < 7; i++) { const x = 2590 + i * 96, h = 40 + (i * 61) % 70; D.poli(c, [x - 30, S, x + 30, S, x + (i % 2 ? 8 : -8), S - h], '#140a26'); D.poli(c, [x - 30, S, x - 16, S, x + (i % 2 ? 8 : -8), S - h], '#4a2c78'); }
      for (let i = 0; i < 14; i++) { const k = (t * 0.12 + i * 0.37) % 1; D.circ(c, 2520 + (i * 163) % 660 + Math.sin(t + i) * 10, S - k * 400, 1.6 + (i % 3), `rgba(225,130,255,${0.7 * (1 - k)})`); }
      c.fillStyle = '#140a26'; c.fillRect(2440, S, ANCHO - 2440 + 20, J.H - S);
      c.fillStyle = '#7a4ab8'; c.fillRect(2440, S, ANCHO - 2440 + 20, 3);
    }
  }

  function dibujarPortal(c) {
    const activo = hechas.length === 4, y = S - 86;
    if (activo) {
      D.resplandor(c, PORTAL, y, 170, 'rgba(220,120,255,.6)');
    }
    D.pieza(c, '#63527a', D.fE(PORTAL, y, 58, 84), 1.8);
    D.elip(c, PORTAL, y, 46, 72, activo ? '#3a1466' : '#1a1226');
    if (activo) for (let i = 0; i < 5; i++) {
      c.strokeStyle = i % 2 ? '#e58cff' : '#8f5cff'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(PORTAL, y, 40 - i * 7, 64 - i * 12, 0, t * 2 + i, t * 2 + i + 3.6); c.stroke();
    }
    for (let i = 0; i < 12; i++) { const a = i * 0.5236; D.pieza(c, i % 2 ? '#7a6893' : '#55466a', D.fC(PORTAL + Math.cos(a) * 52, y + Math.sin(a) * 78, 8.5), 1.3); }
    J.texto(c, 'Portal del Inframundo', PORTAL, y - 104, { tam: 14, negrita: true, color: '#e9d5ff' });
    if (fase === 'cocina') {
      if (!activo) J.texto(c, `Ofrenda: ${hechas.length}/4 comidas`, PORTAL, y - 86, { tam: 12, color: '#c9b3e6' });
      else if (enPortal) J.tecla(c, PORTAL, y - 132, 'E');
    }
  }

  function dibujarHorno(c) {
    const tiembla = cocinando > 0 ? Math.sin(t * 60) * 2 : 0, x = HORNO + tiembla;
    D.sombra(c, x, S, 50);
    D.pieza(c, '#8a3532', D.fR(x - 8, S - 122, 16, 34, 3));
    D.pieza(c, '#de5852', D.fR(x - 44, S - 92, 88, 86, 14), 1.8);
    R(c, x - 38, S - 87, 8, 60, 4, 'rgba(255,255,255,.22)');
    D.pieza(c, '#5c5560', D.fR(x - 40, S - 8, 12, 8, 2), 1.2); D.pieza(c, '#5c5560', D.fR(x + 28, S - 8, 12, 8, 2), 1.2);
    D.pieza(c, cocinando > 0 ? '#ff9a3c' : '#3a1f1a', D.fR(x - 30, S - 62, 60, 42, 9), 1.6);
    if (!cocinando) D.linea(c, [x - 20, S - 30, x - 6, S - 54], 'rgba(255,255,255,.18)', 4);
    if (cocinando > 0) D.elip(c, x, S - 38, 18 + Math.sin(t * 20) * 4, 12, '#ffd95a');
    for (let i = -1; i <= 1; i++) D.circ(c, x + i * 20, S - 78, 5, '#fbe9cf');
    R(c, x - 24, S - 17, 48, 5, 2.5, '#fbe9cf');
    J.texto(c, 'Hornito', HORNO, S - 136, { tam: 13, negrita: true, color: '#7a2f2c' });
    if (cocinando > 0) for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; D.circ(c, x + Math.sin(k * 6 + i) * 8, S - 126 - k * 50, 6 + k * 8, `rgba(120,110,120,${0.5 * (1 - k)})`); }
    if (barro > 0) { D.icono(c, 'barro', HORNO, S - 170, 1.8); J.texto(c, 'Torta de barro', HORNO, S - 204, { tam: 13, negrita: true, color: '#6b4a2e' }); }
    else if (enHorno && !cocinando) J.tecla(c, HORNO, S - 164, 'E');
  }

  function dibujarInterfaz(c) {
    J.hudVidas(c);
    if (fase === 'jefe' || fase === 'amigo' || fase === 'montar') {
      J.texto(c, 'Bruce, el Cancerbero', J.W / 2, 24, { tam: 16, negrita: true, borde: 'rgba(20,14,32,.9)' });
      for (let i = 0; i < 3; i++) J.corazon(c, J.W / 2 - 30 + i * 30, 50, 9, i < b.caricias ? '#ff5a7a' : 'rgba(255,255,255,.25)');
      return;
    }
    for (let i = 0; i < 3; i++) {
      const x = J.W / 2 - 68 + i * 46;
      R(c, x, 12, 42, 42, 10, 'rgba(22,16,36,.72)'); J.borde(c, x, 12, 42, 42, 10, 'rgba(255,255,255,.5)', 1.5);
      if (mano[i]) D.icono(c, mano[i], x + 21, 33, 1.1);
    }
    J.texto(c, 'E: agarrar o usar   ·   Q: soltar', J.W / 2, 68, { tam: 11, color: '#4a3b55' });
    R(c, J.W - 214, 12, 202, 118, 12, 'rgba(22,16,36,.78)');
    J.texto(c, 'Recetas', J.W - 113, 28, { tam: 13, negrita: true, color: '#ffd95a' });
    RECETAS.forEach((r, i) => {
      const y = 50 + i * 21, ok = hechas.includes(r.id);
      J.texto(c, r.nombre, J.W - 200, y, { tam: 14, color: ok ? '#9be28a' : '#fff', alin: 'left' });
      if (ok) { D.icono(c, r.id, J.W - 56, y, 0.62); J.texto(c, '✓', J.W - 30, y, { tam: 15, negrita: true, color: '#9be28a' }); }
      else J.texto(c, '?  ?  ?', J.W - 26, y, { tam: 13, color: 'rgba(255,255,255,.55)', alin: 'right' });
    });
    if (hechas.length === 4 && PORTAL - cam.x > J.W && Math.sin(t * 5) > -0.4) J.texto(c, 'Portal ▶', J.W - 60, 280, { tam: 18, negrita: true, color: '#e9d5ff', borde: 'rgba(20,14,32,.9)' });
  }

  return {
    ref: { p, b, ings, estado: () => ({ fase, hechas, mano }) },   // para pruebas
    actualizar(dt, enDialogo) {
      if (enDialogo) return;
      t += dt; tf += dt;
      if (cocinando > 0) { cocinando -= dt; if (cocinando <= 0) terminarCoccion(); return; }
      barro -= dt;
      const enArena = fase !== 'cocina';
      p.congelado = fase !== 'cocina' && fase !== 'jefe' || b.estado === 'caricia';
      J.actualizarJugador(p, solidos, dt, enArena ? [ARENA, ANCHO] : [0, ANCHO]);

      if (fase === 'cocina') {
        const cx = p.x + 12, cy = p.y + 24;
        let dm = 46; cercano = null;
        for (const i of ings) { const d = Math.hypot(i.x - cx, i.y - cy); if (i.estado === 'mapa' && d < dm) { dm = d; cercano = i; } }
        enHorno = !cercano && Math.abs(cx - HORNO) < 62 && p.enSuelo;
        enPortal = !cercano && Math.abs(cx - PORTAL) < 80;
        if (J.input.interactuar()) {
          if (cercano && mano.length >= 3) { J.fx.texto(cx, p.y - 20, '¡Manos llenas!', { tam: 15 }); J.audio.sfx('error'); }
          else if (cercano) { cercano.estado = 'mano'; mano.push(cercano.id); J.audio.sfx('agarrar'); }
          else if (enHorno) cocinar();
          else if (enPortal && hechas.length === 4) { fase = 'ofrenda'; tf = 0; J.audio.sfx('agarrar'); }
          else if (enPortal) { J.fx.texto(PORTAL, S - 210, 'El portal pide una ofrenda: las 4 comidas', { tam: 15 }); J.audio.sfx('error'); }
        }
        if (J.input.soltar() && mano.length) ing(mano.pop()).estado = 'mapa';
        for (const h of hornallas) if ((t + h.des) % PER < 1.1 && J.solapan(p, { x: h.x - 14, y: S - 58, w: 28, h: 58 })) J.herir(p, h.x);
        if (J.vidas <= 0) return J.irA(() => J.finDeVidas(() => J.nivel2({ hechas })));
        J.seguir(cam, cx, ANCHO, dt);
        return;
      }

      cam.x += (ARENA - cam.x) * Math.min(1, dt * 4);
      if (fase === 'ofrenda') {                           // Jad se aleja y las comidas vuelan al portal
        if (p.x > 2760) { p.x -= 200 * dt; p.mira = -1; p.fase += dt * 13; } else p.mira = 1;
        if (tf > 1.9) { fase = 'invocacion'; tf = 0; b.estado = 'sale'; J.sacudir(8, 1.3); J.audio.sfx('temblor'); }
      } else if (fase === 'invocacion') {
        b.x = PORTAL - 40 - Math.min(1, tf / 1.3) * 60; b.fase += dt * 10;
        if (tf > 1.6) {
          fase = 'jefe'; b.estado = 'amaga'; b.tt = 1.2;
          J.dialogo.decir([
            'Con esta ofrenda de comida invoco al guardián del inframundo...',
            '¡El Cancerbero!',
            { q: 'bruce', t: '¡GUAU!', al: () => J.audio.sfx('ladrido') },
            'En los libros tenía tres cabezas. Igual impone respeto.',
          ], () => J.cartel('Bruce, el Cancerbero', 'Esquivá sus embestidas. Cuando se canse, acercate y acaricialo con E', 6));
        }
      } else if (fase === 'jefe') {
        actualizarBruce(dt);
        if (J.vidas <= 0) J.irA(() => J.finDeVidas(() => J.nivel2({ jefe: true })));
      } else if (fase === 'montar') {
        b.x += 520 * dt; b.fase += dt * 22;
        if (b.x > cam.x + J.W + 160) J.irA(J.cabalgata);
      }
    },

    dibujar(c) {
      const d = J.desvio();
      c.save(); c.translate(-cam.x + d.x, d.y);
      fondo(c, cam.x);
      for (const e of estantes) {
        D.pieza(c, '#8a5a3a', D.fP([e.x + 14, e.y + 11, e.x + 27, e.y + 11, e.x + 14, e.y + 27]), 1.2);
        D.pieza(c, '#8a5a3a', D.fP([e.x + e.w - 14, e.y + 11, e.x + e.w - 27, e.y + 11, e.x + e.w - 14, e.y + 27]), 1.2);
        D.pieza(c, '#bb7b3d', D.fR(e.x, e.y, e.w, 12, 3), 1.5);
        c.fillStyle = '#dda062'; c.fillRect(e.x + 3, e.y + 1.5, e.w - 6, 2.5); c.fillStyle = 'rgba(90,50,20,.25)'; c.fillRect(e.x + 3, e.y + 8, e.w - 6, 2.5);
      }
      dibujarHorno(c);
      dibujarPortal(c);
      for (const h of hornallas) {
        const k = (t + h.des) % PER, alto = k < 1.1 ? 58 + Math.sin(t * 30) * 6 : k > PER - 0.6 ? 14 + Math.sin(t * 40) * 3 : 0;
        if (alto) { D.resplandor(c, h.x, S - 8 - alto / 2, alto + 30, 'rgba(255,150,60,.35)'); D.elip(c, h.x, S - 8 - alto / 2, 16, alto / 2, '#f4602c'); D.elip(c, h.x, S - 8 - alto * 0.42, 12, alto * 0.42, '#ff9a3c'); D.elip(c, h.x, S - 8 - alto * 0.28, 7, alto * 0.28, '#ffe07a'); }
        D.pieza(c, '#4a4652', D.fR(h.x - 24, S - 9, 48, 10, 3), 1.4); for (let k = -1; k <= 1; k++) D.circ(c, h.x + k * 13, S - 4, 2, k ? '#2c2932' : '#ff8a3c');
      }
      for (const i of ings) {
        if (i.estado !== 'mapa') continue;
        const y = i.y + Math.sin(t * 3 + i.x) * 3;
        D.circ(c, i.x, y + 2, 21, 'rgba(90,50,40,.18)'); D.circ(c, i.x, y, 20, 'rgba(255,255,255,.93)');
        c.strokeStyle = 'rgba(58,39,51,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(i.x, y, 20, 0, 6.2832); c.stroke();
        if (i === cercano) { c.strokeStyle = '#ffd95a'; c.lineWidth = 3; c.beginPath(); c.arc(i.x, y, 21, 0, 6.2832); c.stroke(); }
        D.icono(c, i.id, i.x, y);
        J.texto(c, i.nombre, i.x, y + 31, { tam: 12, negrita: true, color: '#3b2c2a', borde: 'rgba(255,255,255,.85)', grosor: 3 });
        if (i === cercano) J.tecla(c, i.x, y - 40, 'E');
      }
      if (b.estado !== 'oculto') {
        const enojado = ['sale', 'amaga', 'embiste'].includes(b.estado);
        const tiembla = b.estado === 'amaga' ? Math.sin(t * 50) * 2 : 0;
        D.bruce(c, b.x + tiembla, S, {
          mira: b.mira, fase: b.fase, corre: b.estado === 'embiste' || b.estado === 'sale' || fase === 'montar',
          estado: enojado ? 'enojado' : b.estado === 'cansado' ? 'cansado' : 'feliz', jinete: fase === 'montar',
        });
        if (b.estado === 'amaga') J.texto(c, '!', b.x, S - 132, { tam: 30, negrita: true, color: '#ff3b30', borde: '#fff' });
        if (b.estado === 'cansado') {
          if (Math.abs(p.x + 12 - b.x) < 105) J.tecla(c, b.x, S - 138, 'E');
          else J.texto(c, '¡Se cansó! Acaricialo', J.limitar(b.x, cam.x + 100, cam.x + J.W - 100), S - 134, { tam: 14, negrita: true, borde: 'rgba(20,14,32,.9)' });
        }
      }
      if (fase !== 'montar') J.dibujarJugador(c, p, b.estado === 'caricia' ? { brazo: -1.4 } : {});
      if (fase === 'ofrenda') RECETAS.forEach((r, i) => {
        const k = J.limitar((tf - i * 0.28) / 0.9, 0, 1);
        if (k > 0 && k < 1) D.icono(c, r.id, p.x + 12 + (PORTAL - p.x - 12) * k, p.y - 10 + (S - 86 - p.y) * k - Math.sin(k * Math.PI) * 90, 1.3);
      });
      J.fx.dibujar(c);
      c.restore();
      D.vineta(c);
      dibujarInterfaz(c);
    },
  };
};
