'use strict';
// Todos los dibujos del juego, hechos con formas simples. Los personajes se dibujan
// mirando a la derecha con el origen en los pies; «mira: -1» los espeja.
(() => {
  const D = J.dibujos = {};
  const TAU = Math.PI * 2;
  const R = J.rect;
  const circ = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const elip = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
  const linea = (c, pts, col, w) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  };
  const curva = (c, x1, y1, cx, cy, x2, y2, col, w) => {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
  };
  const poli = (c, pts, col) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fill();
  };
  // Tinta: contorno casi negro, grueso y con esquinas en punta, como dibujo de historieta.
  const OUT = '#1c1524';
  const trazo = (c, w) => { c.strokeStyle = OUT; c.lineWidth = w; c.lineJoin = 'miter'; c.miterLimit = 4; c.lineCap = 'round'; };
  // Rellena y delinea la forma que arma «f».
  const pieza = (c, col, f, w = 2) => { c.beginPath(); f(c); c.fillStyle = col; c.fill(); trazo(c, w); c.stroke(); };
  // Varias formas del mismo color bajo un solo contorno (cuerpo + cuello...).
  const union = (c, col, formas, w = 2) => {
    trazo(c, w * 2);
    for (const f of formas) { c.beginPath(); f(c); c.stroke(); }
    c.fillStyle = col;
    for (const f of formas) { c.beginPath(); f(c); c.fill(); }
  };
  const fC = (x, y, r) => c => c.arc(x, y, r, 0, TAU);
  const fE = (x, y, rx, ry, rot = 0) => c => c.ellipse(x, y, rx, ry, rot, 0, TAU);
  const fR = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
  const fP = pts => c => { c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); };
  // Línea gruesa con contorno (colas, collares).
  const tubo = (c, x1, y1, cx, cy, x2, y2, col, w) => { curva(c, x1, y1, cx, cy, x2, y2, OUT, w + 4); curva(c, x1, y1, cx, cy, x2, y2, col, w); };
  // Sombra o luz recortada dentro de una forma.
  const dentro = (c, f, dibujo) => { c.save(); c.beginPath(); f(c); c.clip(); dibujo(); c.restore(); };
  // Trama de puntos de imprenta, para usar como fillStyle en las sombras.
  const tramas = {};
  const trama = (c, col, paso = 2.2, r = 0.55) => {
    const k = col + paso + r;
    if (!tramas[k]) {
      const t = document.createElement('canvas'); t.width = t.height = paso * 8;
      const g = t.getContext('2d'); g.scale(4, 4); g.fillStyle = col;
      for (const [x, y] of [[paso / 2, paso / 2], [paso * 1.5, paso * 1.5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      tramas[k] = c.createPattern(t, 'repeat'); tramas[k].setTransform(new DOMMatrix().scale(0.25));
    }
    return tramas[k];
  };
  const sombra = (c, x, y, rx) => elip(c, x, y, rx, rx * 0.2, 'rgba(24,12,36,.3)');
  // Luz de historieta: dos discos planos en vez de un degradado.
  const resplandor = (c, x, y, r, color) => {
    const a = +color.match(/[\d.]+(?=\)$)/)[0];
    for (const [k, f] of [[0.92, 0.32], [0.58, 0.45]]) circ(c, x, y, r * k, color.replace(/[\d.]+\)$/, a * f + ')'));
  };
  // Grano de papel impreso sobre toda la pantalla y bordes apenas más oscuros: junta la escena.
  let grano;
  const vineta = c => {
    if (!grano) {
      grano = document.createElement('canvas'); grano.width = J.W * 2; grano.height = J.H * 2;
      const g = grano.getContext('2d'); g.scale(2, 2);
      let n = 7; const azar = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 9000; i++) {
        const x = azar() * J.W, y = azar() * J.H, borde = Math.hypot((x - J.W / 2) / (J.W / 2), (y - J.H / 2) / (J.H / 2));
        g.fillStyle = azar() < 0.3 ? 'rgba(255,248,225,.07)' : `rgba(20,10,30,${0.05 + borde * 0.07})`;
        g.beginPath(); g.arc(x, y, 0.4 + azar() * (0.7 + borde * 0.7), 0, TAU); g.fill();
      }
    }
    const g = c.createRadialGradient(J.W / 2, J.H / 2, 250, J.W / 2, J.H / 2, 620);
    g.addColorStop(0, 'rgba(24,12,40,0)'); g.addColorStop(1, 'rgba(24,12,40,.3)');
    c.fillStyle = g; c.fillRect(0, 0, J.W, J.H);
    c.drawImage(grano, 0, 0, J.W, J.H);
  };
  Object.assign(D, { circ, elip, linea, curva, poli, pieza, union, tubo, dentro, trama, sombra, resplandor, vineta, fC, fE, fR, fP, OUT });

  const PIEL_J = '#dba071', PIEL_J_S = '#b9774a', PELO_J = '#17141f', BRILLO_J = '#3f8494';
  const PIEL_R = '#f3cba6', PIEL_R_S = '#d6966f', PELO_R = '#96633a', PELO_R_OSC = '#75492a', MECHA = '#e6bb72';
  const GRIS = '#a99c94', GRIS_OSC = '#5e5359', GRIS_CLARO = '#cdc2b7', OREJA = '#6d6064';
  const TAM_BRUCE = 1.3;   // es un perro grande

  // ---------- Partes comunes ----------
  // Cada personaje es una sola figura: tinta gruesa solo en la silueta («silueta») y
  // línea fina entre sus partes («parte»), para que no parezcan piezas pegadas.
  const silueta = (c, formas, w = 1.9) => {
    c.save(); c.translate(0.45, 0.6);                        // corrida: la línea pesa más abajo, como hecha a pincel
    c.strokeStyle = OUT; c.lineWidth = w * 2; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineCap = 'round';
    for (const f of formas) { c.beginPath(); f(c); c.stroke(); }
    c.restore();
  };
  const parte = (c, col, f, fino = 1) => {
    c.beginPath(); f(c); c.fillStyle = col; c.fill();
    if (fino) { c.strokeStyle = OUT; c.lineWidth = fino; c.lineJoin = 'round'; c.stroke(); }
  };
  // La misma forma, llevada a otro lugar (y girada).
  const mover = (f, x, y, rot = 0) => c => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); f(c); c.restore(); };
  Object.assign(D, { silueta, parte, mover });

  // Ojo: blanco, iris con brillo y párpado grueso. «ala» = delineado en punta hacia ese lado.
  function ojo(c, x, y, o, s, iris, ala = 0) {
    if (o.ojosCerrados) {
      curva(c, x - 3.2 * s, y, x, y + 3.2 * s, x + 3.2 * s, y, OUT, 1.7);
      if (ala) linea(c, [x + ala * 3.2 * s, y, x + ala * 5.4 * s, y - 1.8 * s], OUT, 1.4);
      return;
    }
    parte(c, '#fff', fE(x, y, 3.1 * s, 3.9 * s), 0.9);
    circ(c, x + 0.7 * s, y + 0.4 * s, 2.3 * s, iris); circ(c, x + 0.7 * s, y + 0.4 * s, 1.25 * s, OUT); circ(c, x + 1.6 * s, y - 0.8 * s, 0.85 * s, '#fff');
    c.fillStyle = OUT; c.beginPath(); c.moveTo(x - 3.7 * s, y - 1.5 * s);
    c.quadraticCurveTo(x, y - 5.9 * s, x + 3.7 * s, y - 1.5 * s); c.quadraticCurveTo(x, y - 3.8 * s, x - 3.7 * s, y - 1.5 * s); c.fill();
    if (ala) poli(c, [x + ala * 2.4 * s, y - 2.8 * s, x + ala * 6.2 * s, y - 4.6 * s, x + ala * 3.6 * s, y - 0.9 * s], OUT);
  }
  // Boca de una línea; «dientes» = sonrisa abierta.
  function boca(c, x, y, o, dientes = false, labio = OUT) {
    if (o.boca === 'o') parte(c, '#5a1f2c', fE(x, y + 1.6, 2.2, 2.7), 1);
    else if (o.boca === 'triste') curva(c, x - 3.4, y + 3, x, y, x + 3.4, y + 3, OUT, 1.5);
    else if (dientes) {
      c.beginPath(); c.moveTo(x - 3.8, y); c.lineTo(x + 3.8, y - 0.5);
      c.quadraticCurveTo(x + 3, y + 3.8, x + 0.2, y + 3.9); c.quadraticCurveTo(x - 2.9, y + 3.6, x - 3.8, y); c.closePath();
      c.fillStyle = '#fffdf2'; c.fill(); c.strokeStyle = labio; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke();
    } else { curva(c, x - 3.8, y + 0.4, x + 0.4, y + 3.6, x + 3.9, y - 0.4, OUT, 1.5); linea(c, [x - 4.6, y - 0.6, x - 3.6, y + 0.9], OUT, 1.2); }
  }
  // Rubor de historieta: rayitas inclinadas.
  function rubor(c, x, y, col, n = 3) {
    for (let i = 0; i < n; i++) linea(c, [x + i * 2.1 + 0.9, y, x + i * 2.1, y + 2.4], col, 1.1);
  }
  // Piernas en cuña con zapato; se mueven desde la cadera. Devuelve [pierna, zapato] de cada una.
  function formasPiernas(fase, andando, aire) {
    return [[0, -5], [1, 5]].map(([lado, x]) => {
      const f = fase + lado * Math.PI;
      const px = x + (andando ? Math.sin(f) * 5.5 : aire ? (lado ? 4 : -4) : 0);
      const py = -(aire ? 3 : andando ? Math.max(0, Math.cos(f)) * 3.5 : 0);
      return [fP([x - 4, -15, x + 4, -15, px + 2.8, py - 3.5, px - 2.8, py - 3.5]),
        k => { k.moveTo(px - 3.2, py - 5.4); k.lineTo(px + 2.6, py - 5.6); k.quadraticCurveTo(px + 8.8, py - 4.8, px + 9, py - 0.2); k.lineTo(px - 3.2, py - 0.2); k.closePath(); }];
    });
  }
  const cadera = fP([-8.4, -16.4, 8.4, -16.4, 9, -11.5, -9, -11.5]);
  function piernas(c, formas, colPierna, colZapato, conCadera) {
    for (const [p, z] of formas) { parte(c, colPierna, p); parte(c, colZapato, z); }
    if (conCadera) parte(c, colPierna, cadera, 0);
  }
  // Brazo de una pieza: la manga es solo un cambio de color. Ángulo 0 = hacia abajo; negativo = hacia adelante.
  const brazoF = k => { k.moveTo(-3.8, -2.4); k.quadraticCurveTo(0, -4.6, 3.8, -2.4); k.lineTo(2.9, 9.6); k.quadraticCurveTo(3.8, 13.8, 0, 14.2); k.quadraticCurveTo(-3.8, 13.8, -2.9, 9.6); k.closePath(); };
  function brazo(c, x, y, ang, manga, piel, largo) {
    const f = mover(brazoF, x, y, ang);
    parte(c, piel, f, 0);
    dentro(c, f, () => { c.translate(x, y); c.rotate(ang); R(c, -6, -6, 12, largo + 4, 0, manga); linea(c, [-5, largo - 2, 5, largo - 2], OUT, 1); });
    c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); f(c); c.stroke();
  }
  const torsoF = bob => k => { k.moveTo(-9.8, -28.6 - bob); k.quadraticCurveTo(-9.8, -32.4 - bob, -6, -32.4 - bob); k.lineTo(6, -32.4 - bob); k.quadraticCurveTo(9.8, -32.4 - bob, 9.8, -28.6 - bob); k.lineTo(8.6, -15.4); k.lineTo(-8.6, -15.4); k.closePath(); };
  const coronaF = fP([-8, 1, -10, -10, -4.2, -4, 0, -12.5, 4.2, -4, 10, -10, 8, 1]);
  function corona(c, x, y, s, fino = 1.7) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.12);
    parte(c, '#f7cb45', coronaF, fino);
    poli(c, [-7, 0, -8.4, -6, -5, -2.4, -5, 0], '#d99a1e'); poli(c, [3, 0, 3, -3, 8.6, -7, 7, 0], '#d99a1e');
    parte(c, '#ff5d7e', fP([0, -4.6, 2.2, -2, 0, 0.2, -2.2, -2]), 0.8);
    c.restore();
  }
  D.corona = corona;
  // Sombra plana dentro de una forma: el lado de atrás del cuerpo.
  const sombraPlana = (c, forma, pts, col = 'rgba(60,20,60,.2)') => dentro(c, forma, () => poli(c, pts, col));

  // ---------- Sir Jad ----------
  const ACERO = '#a9bccd', ACERO_OSC = '#6f839c', ACERO_CLARO = '#e6eef3', SABATON = '#39425a';
  const hombreraF = k => { k.moveTo(-6.2, 4.6); k.quadraticCurveTo(-7, -6.2, 0, -6.2); k.quadraticCurveTo(7, -6.2, 6.2, 4.6); k.closePath(); };
  // Brazo de armadura: brazal, codal claro y guantelete oscuro.
  function brazoArmado(c, x, y, ang, col, guante, codal) {
    const f = mover(brazoF, x, y, ang);
    parte(c, col, f, 0);
    dentro(c, f, () => {
      c.translate(x, y); c.rotate(ang);
      R(c, -6, 4.4, 12, 2.6, 0, codal); R(c, -6, 8.6, 12, 8, 0, guante);
      c.fillStyle = OUT; c.fillRect(-6, 3.8, 12, 0.8); c.fillRect(-6, 6.8, 12, 0.8); c.fillRect(-6, 8.2, 12, 0.9);
    });
    c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); f(c); c.stroke();
  }
  const caraJad = k => { k.moveTo(-13.5, -5); k.quadraticCurveTo(-14.5, -16, 0, -16); k.quadraticCurveTo(15.5, -16, 15.5, -4); k.lineTo(15.2, 5); k.quadraticCurveTo(14.4, 12.6, 8.6, 14.6); k.quadraticCurveTo(3, 16.4, -2, 15.2); k.quadraticCurveTo(-9.5, 13, -11.6, 7.6); k.closePath(); };
  // Pelo negro corto, peinado hacia un costado: flequillo en dientes de sierra y puntas despeinadas arriba.
  const peloJad = k => {
    k.moveTo(15.9, -5.6);
    for (const [x, y] of [[14.4, -12], [12.8, -8.6], [9.6, -12.6], [8, -9.2], [4.4, -13], [2.6, -10], [-2, -13.4], [-5.6, -8.8],   // flequillo
      [-5.2, -1.4], [-7.8, -5.2], [-12.4, -5.6], [-12.4, 4.2], [-10.8, 7.6], [-15, 5.4], [-16.6, -2], [-16, -8], [-18.6, -10.4], [-15.6, -12.4]]) k.lineTo(x, y);
    k.quadraticCurveTo(-14, -19.5, -7, -21.2); k.lineTo(-3, -24.8); k.lineTo(-1.8, -21.6);     // mechón rebelde
    k.quadraticCurveTo(3, -22, 5.6, -21.2); k.lineTo(9.4, -23.6); k.lineTo(9.2, -20.2);
    k.quadraticCurveTo(14.4, -18.4, 16.6, -14.4); k.lineTo(19.6, -12.8); k.lineTo(17, -10.6);
    k.closePath();
  };
  const orejaJad = fC(-12.8, 0.4, 4.5);
  const PELITOS = [[-7.4, 3], [-5.8, 6.6], [-8.6, 7.6], [-4.4, 9.6], [-2, 12.2], [-5.6, 12], [1.6, 13.4], [4.6, 12.4], [8, 12.8], [11, 10.6], [12.8, 7.6], [10.4, 13.2], [0.2, 10.2], [-3, 6.6], [13.4, 4.8], [5.6, 14.2], [-7, 10.4], [2.8, 11]];
  // «suelta»: la cabeza sola dibuja su propia silueta; dentro de un cuerpo la dibuja el cuerpo.
  D.cabezaJad = (c, o = {}, suelta = true) => {
    if (suelta) silueta(c, [caraJad, peloJad, orejaJad]);
    parte(c, PIEL_J, caraJad);
    dentro(c, caraJad, () => {                                                                 // barba de pocos días: tono plano y pelitos
      poli(c, [-8, -4, -5.4, 4.6, -1.2, 8.4, 3.6, 6, 8.6, 4.6, 17, 5.4, 17, 18, -15, 18, -15, -4], 'rgba(70,42,48,.2)');
      for (const [x, y] of PELITOS) linea(c, [x, y, x + 0.8, y + 1.3], 'rgba(23,20,31,.6)', 0.8);
      poli(c, [2.6, 6.6, 7.4, 5.2, 13.4, 6, 13.6, 7.3, 7.4, 6.8, 2.4, 8.1], 'rgba(23,20,31,.4)');     // bigote
    });
    boca(c, 7.6, 9, o);
    linea(c, [7.8, 0.6, 10, 3.6, 7.8, 4.2], OUT, 1.1);                                         // nariz
    ojo(c, 1.2, -1.4, o, 0.95, '#4a2c1c'); ojo(c, 10.6, -1.4, o, 0.82, '#4a2c1c');
    const cae = o.boca === 'triste' ? -1 : 1;                                                  // cejas gruesas
    poli(c, [-2.6, -7 - cae * 0.6, 4.2, -7 - cae * 1.6, 4.4, -7 + cae * 0.3, -2.4, -7 + cae * 1.1], PELO_J);
    poli(c, [8.2, -7 - cae * 1.6, 13.4, -7 - cae * 0.6, 13.4, -7 + cae * 0.9, 8.2, -7 + cae * 0.1], PELO_J);
    if (o.sonrojo) rubor(c, -3.6, 3.6, '#d8425f', 4);
    parte(c, PELO_J, peloJad, 0);
    poli(c, [-10.4, -15.4, -3, -18.8, 3.4, -18.2, -2.4, -17, -9.8, -13.6], BRILLO_J); poli(c, [9.4, -17.6, 13.6, -15.2, 12.6, -14, 9, -16.2], BRILLO_J);   // brillo en cuña
    parte(c, PIEL_J, orejaJad, 1.1);
    curva(c, -14.6, -1.4, -11, -1.2, -12.4, 2.6, OUT, 1);
  };

  D.jad = (c, x, y, o = {}) => {
    const t = J.reloj, fase = o.fase || 0, e = o.esc || 1;
    if (!o.aire && !o.rot && !o.sentado) sombra(c, x, y, 15 * e);
    c.save(); c.translate(x, y); c.scale((o.mira || 1) * e, e);
    if (o.rot) { c.translate(0, -26); c.rotate(o.rot); c.translate(0, 26); }
    const bob = o.andando ? Math.abs(Math.sin(fase)) * 2 : Math.sin(t * 2.5) * 0.7;
    const m = o.andando || o.aire ? 7 : 0, on = Math.sin(t * 7) * (m ? 3 : 1);
    const capa = fP([-8.5, -33 - bob, 6, -33 - bob, -8 - m * 0.5, -7 + on * 0.5, -12.5 - m, -13.5 + on, -18 - m * 1.3, -4.6 + on,
      -20.5 - m * 1.5, -15 + on, -27.5 - m * 1.9, -9.4 + on * 1.3, -19 - m, -24 - bob]);
    const pies = o.sentado ? [] : formasPiernas(fase, o.andando, o.aire);
    const angA = o.andando ? Math.sin(fase) * 0.8 : 0.12;
    const angD = o.brazo !== undefined ? o.brazo : o.aire ? -2.4 : o.andando ? -Math.sin(fase) * 0.8 : -0.12;
    const torso = torsoF(bob), yb = -27.6 - bob, hy = -43 - bob, hombrera = mover(hombreraF, 3.6, yb + 0.6, angD * 0.35);
    silueta(c, [capa, mover(brazoF, -4.6, yb, angA), ...pies.flat(), ...(o.sentado ? [] : [cadera]), torso, mover(brazoF, 3.6, yb, angD), hombrera, mover(caraJad, 1, hy), mover(peloJad, 1, hy), mover(orejaJad, 1, hy)]);
    parte(c, '#c9302f', capa);
    dentro(c, capa, () => {
      poli(c, [-4, -34 - bob, 6, -34 - bob, -8 - m * 0.5, -5 + on * 0.5, -17 - m * 1.3, -3 + on], '#35122a');           // el lado de adentro, casi negro
      linea(c, [-8 - m * 0.5, -7 + on * 0.5, -12.5 - m, -13.5 + on, -18 - m * 1.3, -4.6 + on, -20.5 - m * 1.5, -15 + on, -27.5 - m * 1.9, -9.4 + on * 1.3], '#f0b632', 3.2);   // vivo
    });
    // Armadura de caballero: placas de acero plano, con juntas en tinta.
    brazoArmado(c, -4.6, yb, angA, ACERO_OSC, SABATON, ACERO_OSC);
    piernas(c, pies, ACERO_OSC, SABATON, false);
    for (const [pierna] of pies) dentro(c, pierna, () => {                                      // rodilleras
      R(c, -12, -11.6, 24, 4.2, 0, ACERO_CLARO); c.fillStyle = OUT; c.fillRect(-12, -12.3, 24, 0.9); c.fillRect(-12, -7.6, 24, 0.9);
    });
    if (!o.sentado) {                                                                          // faldar
      parte(c, ACERO, cadera, 0);
      for (const fx of [-3.4, 2.6]) linea(c, [fx, -16, fx - 0.3, -11.8], OUT, 0.9);
      linea(c, [-8.8, -11.6, 8.8, -11.6], OUT, 1);
    }
    parte(c, ACERO, torso);                                                                    // peto
    dentro(c, torso, () => {
      poli(c, [-12, -34 - bob, -7.6, -34 - bob, -6.6, -14, -12, -14], ACERO_OSC);
      poli(c, [-3.2, -34 - bob, -1.2, -34 - bob, -4.4, -20, -6.4, -20], ACERO_CLARO);           // brillo del metal
      poli(c, [-12, -19.8, 12, -19.8, 12, -14, -12, -14], '#f0b632'); linea(c, [-12, -19.8, 12, -19.8], OUT, 1);   // cinturón
      R(c, -5.6, -19.2, 3.6, 3.2, 0, '#fff3c4'); J.borde(c, -5.6, -19.2, 3.6, 3.2, 0, OUT, 0.8);                    // hebilla
    });
    J.corazon(c, -3.4, -25.2 - bob * 0.5, 2.3, '#d43d48');                                     // blasón
    parte(c, '#f7cb45', fC(-7.8, -28.8 - bob, 2.2), 0.9);                                      // broche de la capa
    brazoArmado(c, 3.6, yb, angD, ACERO, ACERO_OSC, ACERO_CLARO);
    c.save(); c.translate(3.6, yb + 0.6); c.rotate(angD * 0.35);                               // hombrera
    parte(c, ACERO, hombreraF); dentro(c, hombreraF, () => { R(c, -8, -8, 16, 5.4, 0, ACERO_CLARO); linea(c, [-8, 1.3, 8, 1.3], OUT, 0.9); });
    circ(c, 0, 3, 0.8, OUT); c.restore();
    c.save(); c.translate(1, hy); D.cabezaJad(c, o, false); c.restore();
    if (o.lleva) D.icono(c, o.lleva, 15, -21 - bob, 0.8);
    c.restore();
  };

  J.dibujarJugador = (c, p, extra = {}) => {
    if (p.invuln > 0 && Math.floor(p.invuln * 14) % 2) return;
    D.jad(c, p.x + p.w / 2, p.y + p.h, Object.assign({ mira: p.mira, fase: p.fase, andando: p.enSuelo && Math.abs(p.vx) > 25, aire: !p.enSuelo }, extra));
  };

  // ---------- Reina Peluchita ----------
  const caraReina = k => { k.moveTo(-13.8, -4); k.quadraticCurveTo(-14.5, -15.5, 0, -15.5); k.quadraticCurveTo(14.8, -15.5, 14.8, -3); k.quadraticCurveTo(14.6, 6, 8.5, 12.2); k.quadraticCurveTo(4, 15.4, -2, 13.8); k.quadraticCurveTo(-11.5, 9.5, -13.8, -4); k.closePath(); };
  // Raya casi al medio: una cortina de pelo de cada lado de la cara.
  const cercaR = k => { k.moveTo(6, -17); k.quadraticCurveTo(-8, -19.5, -15.2, -9.5); k.quadraticCurveTo(-17.6, 0, -16, 12); k.lineTo(-13.4, 18); k.lineTo(-10.4, 9.5); k.quadraticCurveTo(-11, 0, -7.4, -5); k.quadraticCurveTo(-2, -10.5, 6, -17); k.closePath(); };
  const lejosR = k => { k.moveTo(6, -17); k.quadraticCurveTo(13.4, -16.6, 16, -8.4); k.lineTo(16.6, 4.4); k.lineTo(13.4, -3.4); k.quadraticCurveTo(12, -10, 6, -17); k.closePath(); };
  const cascoF = k => { k.arc(0, -6, 15.6, Math.PI, 0); k.closePath(); }, alaCasco = fP([-18, -8.6, 21.5, -8.6, 20, -4.2, -17, -4.2]);
  const ondaPelo = vuela => Math.sin(J.reloj * 3) * (vuela ? 3 : 1);
  // Pelo largo y lacio, castaño con las puntas rubias.
  const peloAtrasF = (vuela, o) => vuela
    ? fP([-12, -12, -30, -11 + o, -51, 1 + o, -37, 2.4, -46, 12 + o, -29, 8, -31, 18 + o, -12, 11.4, 6, 10])
    : k => {
      k.moveTo(-14, -8); k.quadraticCurveTo(-21.5 + o, 8, -19.5, 22);
      k.lineTo(-22, 32); k.lineTo(-15.4, 26.6); k.lineTo(-12.6, 34.4); k.lineTo(-7.2, 27); k.lineTo(-3, 33.6); k.lineTo(2, 26.6); k.lineTo(6.6, 32); k.lineTo(10.6, 23.6);
      k.quadraticCurveTo(14.4, 10, 13.5, -7); k.closePath();
    };
  D.peloAtrasReina = (c, vuela = false) => {
    const o = ondaPelo(vuela), pelo = peloAtrasF(vuela, o);
    parte(c, PELO_R, pelo, 0);
    dentro(c, pelo, () => {
      if (vuela) { poli(c, [-60, -20, -33, -20, -37, -6, -31, 1, -36, 7, -30, 12, -34, 30, -60, 30], MECHA); linea(c, [-13, -4, -30, -4 + o], PELO_R_OSC, 1.2); linea(c, [-12, 4, -27, 5 + o], PELO_R_OSC, 1.2); return; }
      poli(c, [-26, 19, -19, 13, -14.5, 20, -9, 12, -4, 19, 2, 12, 7, 18, 15, 11, 15, 40, -26, 40], MECHA);
      for (const x of [-11.5, -1, 8.5]) linea(c, [x, 2, x - 1.2 + o * 0.4, 15], PELO_R_OSC, 1.2);
    });
  };
  const siluetaCabezaReina = o => o.casco ? [caraReina, cercaR, lejosR, cascoF, alaCasco] : [caraReina, cercaR, lejosR, mover(coronaF, -1, -14.4, -0.12)];

  D.cabezaReina = (c, o = {}, suelta = true) => {
    if (suelta) silueta(c, siluetaCabezaReina(o));
    parte(c, PIEL_R, caraReina);
    ojo(c, 1.4, -0.4, o, 1, '#6b3d22', -1); ojo(c, 10.2, -0.4, o, 0.86, '#6b3d22', 1);
    linea(c, [-1.6, -7.6, 3.6, -8.4], PELO_R_OSC, 1.3); linea(c, [8.4, -8.4, 12.8, -7.6], PELO_R_OSC, 1.3);   // cejas
    rubor(c, -3.6, 5.2, '#ee7f97'); rubor(c, 11.2, 5.2, '#ee7f97', 2);
    if (o.boca === 'beso') parte(c, '#e0566f', fE(13.6, 5.6, 1.7, 2.5), 0.9);                  // piquito, en el borde de la cara
    else boca(c, 6.4, 6.8, o, true, '#b0405a');
    linea(c, [7.2, 1, 8.5, 3.3, 7, 3.7], PIEL_R_S, 1.1);                                       // nariz
    c.strokeStyle = '#aab2c4'; c.lineWidth = 0.7; c.beginPath(); c.arc(8.6, 3.9, 0.9, -0.9, 2.4); c.stroke();   // aro
    parte(c, PELO_R, lejosR); parte(c, PELO_R, cercaR);
    dentro(c, cercaR, () => { poli(c, [-20, 6.5, -15, 3.5, -12.6, 8, -9, 4, -9, 20, -20, 20], MECHA); curva(c, 3, -15.6, -8, -13.4, -12.8, -3, MECHA, 1.5); });
    dentro(c, lejosR, () => curva(c, 8, -15.4, 12.8, -13, 14.6, -6, MECHA, 1.3));
    if (o.casco) {
      parte(c, '#f7c81f', cascoF);
      sombraPlana(c, cascoF, [-16, -22, -8, -22, -5, -6, -16, -6], 'rgba(150,90,0,.3)');
      parte(c, '#e0a90c', alaCasco); parte(c, '#e0a90c', fR(-2.2, -21.8, 4.4, 14, 1.5));
      corona(c, 0, -21.5, 0.6);
    } else corona(c, -1, -14.4, 1, 1);
  };
  // Cabeza completa con el pelo de atrás (retrato y escena final).
  D.bustoReina = (c, o = {}) => {
    silueta(c, [peloAtrasF(false, ondaPelo(false)), ...siluetaCabezaReina(o)]);
    D.peloAtrasReina(c); D.cabezaReina(c, o, false);
  };

  D.reina = (c, x, y, o = {}) => {
    const t = J.reloj, fase = o.fase || 0, e = (o.esc || 1) * 0.93;
    if (!o.corre) sombra(c, x, y, 14 * e);
    c.save(); c.translate(x, y); c.scale((o.mira || 1) * e, e);
    if (o.corre) c.rotate(0.2);
    const bob = o.andando ? Math.abs(Math.sin(fase)) * 2 : Math.sin(t * 2.5 + 1) * 0.7;
    const zapato = o.botas ? '#9a5a26' : '#e8b030', hy = -40 - bob;
    const pies = o.corre ? [] : formasPiernas(fase, o.andando, false);
    const ruedas = o.corre ? [0, 1, 2, 3].map(i => { const a = fase + i * 1.571; return fE(Math.cos(a) * 7, -6 + Math.sin(a) * 5, 5.5, 3.2, a); }) : [];
    const vestido = fP([-6.6, -30.4 - bob, 6.6, -30.4 - bob, 15, -8.6, -15, -8.6]);
    const angB = o.corre ? -1.3 : o.andando ? -Math.sin(fase) * 0.7 : -0.12;
    silueta(c, [mover(peloAtrasF(o.corre, ondaPelo(o.corre)), 0, hy), ...pies.flat(), ...ruedas, vestido, mover(brazoF, 2.4, -27.4 - bob, angB), ...siluetaCabezaReina(o).map(f => mover(f, 1, hy))]);
    c.save(); c.translate(0, hy); D.peloAtrasReina(c, o.corre); c.restore();
    for (const f of ruedas) parte(c, zapato, f);
    piernas(c, pies, PIEL_R, zapato, false);
    parte(c, '#8fbfe6', vestido);
    dentro(c, vestido, () => {
      poli(c, [-16, -13, 16, -13, 16, -8, -16, -8], '#eef4f2'); linea(c, [-16, -13, 16, -13], OUT, 1);
      poli(c, [-10, -23.4 - bob * 0.6, 10, -23.4 - bob * 0.6, 10, -20.6 - bob * 0.6, -10, -20.6 - bob * 0.6], '#3d6fb0');
    });
    sombraPlana(c, vestido, [-16, -32 - bob, -3.4, -32 - bob, -6.4, -8, -16, -8], 'rgba(30,40,110,.3)');
    brazo(c, 2.4, -27.4 - bob, angB, '#8fbfe6', PIEL_R, 5);
    c.save(); c.translate(1, hy); D.cabezaReina(c, o, false); c.restore();
    c.restore();
  };

  // ---------- Invitados ----------
  const PIELES = ['#f6d2b6', '#e9b68f', '#c98f66', '#f8dcc4'];
  const PELOS = ['#2a1b14', '#6b4226', '#c9a14a', '#8a2f1d', '#3a3a44', '#b3b3bd'];
  const ROPAS = ['#7cc4a4', '#f2b04f', '#b48be0', '#ef7f9a', '#6aa9e0', '#e36b5b', '#9bcf63'];
  const MATAS = [
    k => { k.moveTo(14.8, -5.4); k.quadraticCurveTo(8, -11.6, -3, -9.6); k.lineTo(-9.6, -3); k.lineTo(-11.4, 5.4); k.lineTo(-15.6, 2.4); k.quadraticCurveTo(-17.4, -18.4, 0, -18.4); k.quadraticCurveTo(14.6, -18.4, 17.4, -9.4); k.closePath(); },
    fP([14.6, -6, 6, -11, -6, -8, -11, 2, -15.6, 1, -16.4, -12, -11, -17, -13, -22, -5, -19.4, -2, -24, 4, -19.4, 11, -21, 12, -17, 17.4, -13]),
  ];
  D.invitado = (c, x, y, o = {}) => {
    const n = o.n || 0, fase = o.fase || 0;
    const piel = PIELES[n % 4], pelo = PELOS[(n * 5 + 1) % 6], ropa = ROPAS[(n * 3) % 7], estilo = n % 3;
    if (!o.rot) sombra(c, x, y, 14);
    c.save(); c.translate(x, y - 26); c.rotate(o.rot || 0); c.translate(0, 26); c.scale(o.mira || 1, 1);
    const bob = o.andando ? Math.abs(Math.sin(fase)) * 2 : Math.sin(J.reloj * 2.2 + n) * 0.7;
    const melena = fP([-13, -54 - bob, 12, -54 - bob, 13.5, -24 - bob, 8, -28 - bob, 3, -21.5 - bob, -3, -28 - bob, -9, -21.5 - bob, -15.5, -26 - bob]);
    const pies = formasPiernas(fase, o.andando, !!o.rot), torso = torsoF(bob), hy = -42 - bob;
    const ang = o.rot ? -2.6 : n % 2 ? -1.1 : -0.12, mata = MATAS[estilo === 1 ? 1 : 0];
    silueta(c, [...(estilo === 2 ? [melena] : []), ...pies.flat(), cadera, torso, mover(brazoF, 3.6, -27.6 - bob, ang), mover(caraReina, 1, hy), mover(mata, 1, hy)]);
    if (estilo === 2) parte(c, pelo, melena, 0);
    piernas(c, pies, '#4a4e6a', '#241d30', true);
    parte(c, ropa, torso);
    if (n % 4 === 1) dentro(c, torso, () => { for (let i = 0; i < 3; i++) R(c, -11, -27 - bob + i * 6, 22, 2.4, 0, 'rgba(255,255,255,.45)'); });
    sombraPlana(c, torso, [-12, -34 - bob, -4.6, -34 - bob, -3.6, -14, -12, -14]);
    if (n % 2 && !o.rot) { pieza(c, '#fff', fP([9.2, -27 - bob, 16.6, -27 - bob, 15.4, -17.6 - bob, 10.4, -17.6 - bob]), 1.2); poli(c, [10.4, -24.6 - bob, 15.6, -24.6 - bob, 15, -19 - bob, 11, -19 - bob], '#f7a1b5'); }
    brazo(c, 3.6, -27.6 - bob, ang, ropa, piel, 6.5);
    c.save(); c.translate(1, hy);
    parte(c, piel, caraReina);
    parte(c, pelo, mata);
    ojo(c, 1.4, -0.6, o, 0.9, '#2a1b14'); ojo(c, 10, -0.6, o, 0.78, '#2a1b14');
    boca(c, 6.2, 6, { boca: o.rot ? 'o' : '' });
    c.restore();
    c.restore();
  };

  // ---------- Bruce ----------
  const orejaAtrasB = fP([-10.4, -5, -4, -6.4, -8, 14.4, -13.6, 6]);
  const cabezaB = k => { k.moveTo(-11.4, -8.6); k.quadraticCurveTo(-4, -12.6, 2.4, -11.4); k.lineTo(9, -6.4); k.lineTo(27.4, -3.6); k.quadraticCurveTo(30.6, 0, 29.6, 4.4); k.lineTo(25, 8.6); k.lineTo(6, 9.4); k.lineTo(-8.4, 10); k.quadraticCurveTo(-13, 6, -12.4, 2); k.closePath(); };
  const orejaB = k => { k.moveTo(-9.6, -9.4); k.lineTo(2, -7.4); k.quadraticCurveTo(3, 2, 1.2, 4.6); k.lineTo(-4.6, 20.6); k.quadraticCurveTo(-11, 16, -12.6, 8.6); k.closePath(); };
  const lenguaB = e => fP([12.4, 6, 19.4, 6.6, 18.4, e === 'cansado' ? 19 : 13.6, 14, e === 'cansado' ? 18 : 12.6]);
  const conLengua = e => e === 'cansado' || e === 'feliz';
  const siluetaCabezaBruce = e => [orejaAtrasB, cabezaB, orejaB, ...(conLengua(e) ? [lenguaB(e)] : [])];
  D.cabezaBruce = (c, o = {}, suelta = true) => {
    const e = o.estado;
    if (suelta) silueta(c, siluetaCabezaBruce(e));
    parte(c, OREJA, orejaAtrasB);
    if (conLengua(e)) parte(c, '#f7879f', lenguaB(e));
    parte(c, GRIS, cabezaB);
    dentro(c, cabezaB, () => { poli(c, [9, 3.4, 31, 2.4, 31, 11, 6, 11], GRIS_CLARO); poli(c, [-13, 3, -4, 5.6, 8, 5.4, 8, 11, -13, 11], 'rgba(60,40,56,.2)'); });
    linea(c, [9.4, 6.4, 24.6, 5.4, 26.6, 3.4], OUT, 1.3);                                      // boca
    parte(c, '#2b2230', fP([23.6, -4.2, 29.4, -3.2, 30.4, 1.6, 26, 2])); linea(c, [25.4, -2.6, 27.4, -2.2], 'rgba(255,255,255,.6)', 1);
    parte(c, OREJA, orejaB);
    linea(c, [-7.6, -4, -8.4, 8, -5.4, 15.4], 'rgba(28,21,36,.35)', 1.2);
    if (e === 'cansado' || e === 'dormido') curva(c, 4.4, -3.4, 7.6, -0.4, 11, -3.4, OUT, 1.7);
    else {
      parte(c, e === 'enojado' ? '#ff5340' : '#f0b83a', fP([3.6, -3.4, 7.6, -6.8, 11.6, -3.6, 7.6, -0.2]));
      circ(c, 8, -3.5, 1.7, OUT); circ(c, 8.8, -4.3, 0.7, '#fff');
      if (e === 'enojado') poli(c, [1.4, -10.4, 12.6, -6.6, 12.6, -4.8, 1.6, -7.4], OUT);
      else linea(c, [3.4, -7.8, 7.6, -9.4, 11.6, -7.6], OUT, 1.2);
    }
  };

  D.bruce = (c, x, y, o = {}) => {
    const t = J.reloj, fase = o.fase || 0, e = o.estado || 'feliz';
    sombra(c, x - (o.mira || 1) * 4, y, 46);
    c.save(); c.translate(x, y); c.scale((o.mira || 1) * TAM_BRUCE, TAM_BRUCE);
    const bob = o.corre ? Math.sin(fase * 2) * 2 : Math.sin(t * 3) * 0.6;
    if (e === 'enojado') {                                                                    // llamas del cancerbero
      for (let i = 0; i < 7; i++) {
        const h = Math.abs(Math.sin(t * 7 + i * 1.3)) * 16, fx = -38 + i * 11;
        poli(c, [fx - 8, -44, fx - 3, -62 - h, fx + 1, -52, fx + 6, -70 - h, fx + 10, -44], i % 2 ? 'rgba(170,60,230,.42)' : 'rgba(235,60,90,.36)');
      }
    }
    const meneo = e === 'feliz' ? Math.sin(t * 16) * 7 : 0;
    tubo(c, -36, -40 + bob, -48, -43 + meneo, -52, -58 + meneo, GRIS, 3.6);
    const pataF = fP([-4.8, 0, 4.8, 0, 2.6, 25 - bob, 8.4, 29.8 - bob, -3, 29.8 - bob, -2.6, 25 - bob]);
    const pata = (px, i) => mover(pataF, px, -30 + bob, o.corre ? Math.sin(fase + i * 1.7) * 0.75 : 0);
    const atras = [pata(-28, 0), pata(13, 2)], adelante = [pata(-19, 1), pata(21, 3)];
    const baja = e === 'cansado' ? 12 : 0;
    const lomo = k => {
      k.moveTo(-39, -40 + bob); k.quadraticCurveTo(-37, -47 + bob, -30, -49 + bob); k.quadraticCurveTo(-8, -45.6 + bob, 12, -50 + bob);
      k.lineTo(28, -44 + bob); k.lineTo(29.6, -30 + bob); k.quadraticCurveTo(23, -18.6 + bob, 9, -20 + bob);
      k.lineTo(-19, -29.6 + bob); k.quadraticCurveTo(-26, -25.6 + bob, -33, -26.6 + bob); k.quadraticCurveTo(-41, -30 + bob, -39, -40 + bob); k.closePath();
    };
    const cuello = fP([10, -47 + bob, 27, -68 + bob + baja, 40, -56 + bob + baja, 28, -32 + bob]);
    const cab = f => mover(f, 38, -61 + bob + baja, baja ? 0.25 : 0);
    silueta(c, [...atras, lomo, cuello, ...adelante, ...siluetaCabezaBruce(e).map(cab)]);
    for (const f of atras) parte(c, GRIS_OSC, f);
    if (o.jinete) D.jad(c, -8, -38 + bob, { sentado: true, andando: o.corre, fase: 0, brazo: -0.9, esc: 1 / TAM_BRUCE });
    parte(c, GRIS, lomo); parte(c, GRIS, cuello, 0);
    dentro(c, lomo, () => {
      poli(c, [-42, -32 + bob, -20, -36 + bob, 8, -27 + bob, 31, -34 + bob, 31, -16, -42, -16], 'rgba(60,40,56,.2)');
      linea(c, [-27, -45.4 + bob, -8, -43 + bob, 9, -46 + bob], 'rgba(255,255,255,.3)', 1.6);
    });
    for (const f of adelante) parte(c, GRIS, f);
    const cy = bob + baja * 0.6;                                                              // collar
    parte(c, e === 'enojado' ? '#c0392b' : '#3d7fd6', fP([20.4, -52.6 + cy, 24.4, -55.6 + cy, 36.6, -45.4 + cy, 33.4, -41.6 + cy]));
    if (e === 'enojado') for (let i = 0; i < 3; i++) pieza(c, '#f0f0f5', fP([24 + i * 4, -50.6 + i * 3.2 + cy, 20.6 + i * 4, -57.6 + i * 3.2 + cy, 27 + i * 4, -53 + i * 3.2 + cy]), 1);
    else parte(c, '#f7cb45', fP([30, -44.4 + cy, 32.8, -41.4 + cy, 30, -38.4 + cy, 27.2, -41.4 + cy]));
    c.save(); c.translate(38, -61 + bob + baja); if (baja) c.rotate(0.25); D.cabezaBruce(c, { estado: e }, false); c.restore();
    if (e === 'cansado') for (let i = 0; i < 2; i++) { const g = (t * 1.2 + i * 0.5) % 1; c.globalAlpha = 1 - g; pieza(c, '#9fd8ff', fP([20 - i * 14, -68 - g * 14, 22.6 - i * 14, -62 - g * 14, 17.4 - i * 14, -62 - g * 14]), 1); c.globalAlpha = 1; }
    c.restore();
  };

  D.bruceDormido = (c, x, y) => {
    const r = Math.sin(J.reloj * 1.8) * 1;
    c.save(); c.translate(x, y); c.scale(TAM_BRUCE, TAM_BRUCE);
    tubo(c, -31, -7, -8, 4, 17, -3, GRIS_OSC, 3.6);
    const cuerpo = k => { k.moveTo(-36, -2); k.quadraticCurveTo(-38, -14, -30, -22); k.quadraticCurveTo(-16, -32 - r, 6, -30 - r); k.quadraticCurveTo(30, -27, 35, -10); k.lineTo(32, -2); k.closePath(); };
    const muslo = k => { k.moveTo(-33, -4); k.quadraticCurveTo(-34, -16, -22, -19); k.quadraticCurveTo(-8, -19, -2, -11); k.lineTo(-4, -2); k.closePath(); };
    const mano = fP([-2, -8, 16, -8.6, 20, -1.6, -2, -1.6]);
    const cab = f => mover(f, 24, -12, 0.45);
    silueta(c, [cuerpo, muslo, mano, ...siluetaCabezaBruce('dormido').map(cab)]);
    parte(c, GRIS, cuerpo);
    dentro(c, cuerpo, () => { poli(c, [-38, -9, -10, -13, 14, -7, 38, -11, 38, 0, -38, 0], 'rgba(60,40,56,.2)'); linea(c, [-22, -25 - r, -4, -27.4 - r, 14, -25 - r], 'rgba(255,255,255,.3)', 1.6); });
    parte(c, GRIS_OSC, muslo); parte(c, GRIS, mano);
    c.save(); c.translate(24, -12); c.rotate(0.45); D.cabezaBruce(c, { estado: 'dormido' }, false); c.restore();
    c.restore();
  };

  // ---------- Mosquito gigante ----------
  D.mosquito = (c, x, y, o = {}) => {
    const t = J.reloj, a = o.flash ? 0.45 : 1;
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(o.mira || 1, 1);
    c.globalAlpha = a;
    for (let i = 0; i < 3; i++) linea(c, [-8 + i * 9, 8, -16 + i * 11, 22, -9 + i * 11, 38 + Math.sin(t * 9 + i) * 3], OUT, 2.4);   // patas quebradas
    const al = o.quieto ? 0.2 : Math.abs(Math.sin(t * 45));
    c.globalAlpha = a * 0.75;
    for (const [rot, largo, col] of [[-2.55, 46, '#bfe0e6'], [-2.1, 40, '#e6f3f2']]) {      // alas en punta
      c.save(); c.translate(-3, -10); c.rotate(rot + al * 0.5);
      parte(c, col, fP([0, 0, largo * 0.45, -8, largo, 0, largo * 0.5, 6]), 1.3); linea(c, [4, 0, largo - 6, 0], 'rgba(28,21,36,.45)', 1);
      c.restore();
    }
    c.globalAlpha = a;
    const panza = fP([-8, -6, -34, -3, -62, 12, -36, 17, -10, 11]), torax = fP([-13, -9, 2, -16, 15, -7, 13, 9, -2, 14, -14, 7]);
    const cabeza = fP([12, -13, 25, -15, 32, -5, 27, 5, 14, 5]), aguijon = fP([28, -1.6, 30.6, 3, 68, 18.6]);
    if (!o.flash) silueta(c, [panza, torax, cabeza, aguijon], 2.2);
    parte(c, '#6f5a6c', panza);
    dentro(c, panza, () => { for (let i = 0; i < 5; i++) poli(c, [-20 - i * 9, -10, -15 - i * 9, -10, -19 - i * 9, 20, -24 - i * 9, 20], OUT); });   // rayas
    parte(c, '#3b2f3e', torax);
    poli(c, [-10, -8, 1, -13.6, 6, -10, -6, -3], 'rgba(255,255,255,.14)');
    parte(c, '#574757', cabeza);
    parte(c, '#f0463f', fP([17.6, -10.6, 26, -12.6, 30, -5.4, 22, -1.6])); poli(c, [22, -10.4, 25.6, -11, 26.4, -8.4], '#ffd9c9');
    poli(c, [13, -17.6, 28, -15, 28, -12.6, 13.6, -14], OUT);                                  // ceja de malo
    parte(c, '#241d30', aguijon);
    c.restore();
  };

  // ---------- Íconos (caben en 28×28, centrados en 0,0) ----------
  const plato = c => elip(c, 0, 7, 14, 4.5, '#f4f1ea');
  const ICONOS = {
    cafe(c) {
      c.strokeStyle = '#f4f1ea'; c.lineWidth = 3; c.beginPath(); c.arc(8, 2, 5, -1.2, 1.2); c.stroke();
      R(c, -9, -5, 17, 15, 4, '#f4f1ea'); elip(c, -0.5, -4, 7, 2.4, '#5a3a22');
      curva(c, -4, -8, -6, -11, -3, -14, 'rgba(255,255,255,.8)', 1.5); curva(c, 2, -8, 0, -11, 3, -14, 'rgba(255,255,255,.8)', 1.5);
    },
    mascarpone(c) { R(c, -10, -4, 20, 14, 3, '#fbf7ee'); R(c, -11, -9, 22, 6, 2, '#3f8f5a'); J.texto(c, 'M', 0, 3.5, { tam: 10, negrita: true, color: '#3f8f5a' }); },
    plantillas(c) {
      for (const [dx, dy] of [[-2, 3], [2, -3]]) {
        c.save(); c.translate(dx, dy); c.rotate(-0.45); R(c, -12, -3.5, 24, 7, 3.5, '#e7c58c');
        for (let i = -2; i <= 2; i++) circ(c, i * 4, 0, 0.8, '#fff8e6'); c.restore();
      }
    },
    frutilla(c) {
      c.fillStyle = '#e23b4e'; c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-14, 2, -10, -10, 0, -6); c.bezierCurveTo(10, -10, 14, 2, 0, 12); c.fill();
      for (const [x, y] of [[-4, -1], [3, -2], [0, 4], [-5, 4], [5, 3]]) circ(c, x, y, 0.9, '#ffe08a');
      poli(c, [-7, -7, 0, -4, 7, -7, 3, -10, 0, -8, -3, -10], '#4c9a4a');
    },
    quesoCrema(c) { R(c, -11, -7, 22, 15, 3, '#3d6fb8'); R(c, -11, -7, 22, 4, 2, '#c9d3e0'); elip(c, 0, 2.5, 7.5, 3.8, '#fff'); },
    galletas(c) {
      circ(c, -4, 3, 8, '#c98f4e'); circ(c, 5, -3, 8, '#d9a05c');
      for (const [x, y] of [[-6, 2], [-2, 6], [3, -5], [7, -1], [5, -6]]) circ(c, x, y, 1.1, '#5a3a22');
    },
    nachos(c) { poli(c, [-12, 8, -1, 8, -8, -9], '#e0a81c'); poli(c, [0, 9, 12, 7, 7, -8], '#f2c230'); poli(c, [-6, 10, 6, 10, 0, -4], '#f7d254'); },
    carne(c) { elip(c, 0, 0, 12, 8.5, '#b5413b', -0.3); elip(c, -2, -1, 7, 4.5, '#d4625a', -0.3); circ(c, 6, 3, 2.4, '#f6e9dc'); },
    guacamole(c) {
      c.fillStyle = '#c96f3b'; c.beginPath(); c.arc(0, 0, 12, 0, Math.PI); c.fill();
      elip(c, 0, 0, 12, 4.2, '#8fbf4a');
      for (const [x, y] of [[-5, 0], [3, -1], [6, 1]]) circ(c, x, y, 1.1, '#5d8a2a');
    },
    pasta(c) {
      c.strokeStyle = '#f0cf6a'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, 1, 11 - i * 2, 7 - i * 1.2, i * 0.5, 0.3 + i, 5 + i); c.stroke(); }
    },
    huevo(c) { elip(c, 0, 1, 12, 9, '#fffdf5', 0.2); circ(c, -1, 0, 5, '#f6b21b'); circ(c, -2.5, -1.5, 1.4, '#ffe08a'); },
    parmesano(c) {
      poli(c, [-12, 8, 12, 8, 9, -8, -12, 1], '#f3d36b'); poli(c, [-12, 8, 12, 8, 12, 5, -12, 5], '#dcb84a');
      circ(c, 3, -1, 1.8, '#dcb84a'); circ(c, -4, 2, 1.3, '#dcb84a');
    },
    tiramisu(c) {
      R(c, -11, 4, 22, 6, 1, '#8a5a3a'); R(c, -11, -1, 22, 5, 0, '#f3e6cf'); R(c, -11, -6, 22, 5, 0, '#8a5a3a');
      R(c, -11, -10, 22, 5, 2, '#f3e6cf'); R(c, -11, -11.5, 22, 3, 1.5, '#5a3a22');
    },
    cheesecake(c) {
      poli(c, [-12, 9, 12, 9, 12, -3, -12, 1], '#f7e7b6'); poli(c, [-12, 9, 12, 9, 12, 6, -12, 6], '#c98f4e');
      poli(c, [-12, 1, 12, -3, 12, -6, -12, -2], '#d9304a'); circ(c, 3, -8, 3, '#e23b4e');
    },
    platoNachos(c) {
      plato(c); poli(c, [-10, 6, -2, 6, -7, -6], '#e0a81c'); poli(c, [0, 7, 10, 6, 6, -7], '#f2c230'); poli(c, [-5, 8, 5, 8, 0, -3], '#f7d254');
      circ(c, -2, 2, 2.6, '#8fbf4a'); circ(c, 4, 3, 2.2, '#b5413b'); circ(c, 0, 5, 1.6, '#fff');
    },
    carbonara(c) {
      plato(c); c.save(); c.translate(0, 1); c.scale(0.85, 0.85); ICONOS.pasta(c); c.restore();
      circ(c, 0, 0, 3.2, '#f6b21b'); circ(c, -6, 3, 1.4, '#d4625a'); circ(c, 6, 2, 1.4, '#d4625a');
    },
    barro(c) {
      circ(c, -5, 4, 8, '#6b4a2e'); circ(c, 5, 5, 7, '#6b4a2e'); circ(c, 0, -2, 7, '#7a5636'); R(c, -13, 6, 26, 6, 3, '#5a3d25');
      const o = Math.sin(J.reloj * 5) * 1.5;
      curva(c, -6, -10, -8 + o, -14, -5, -18, 'rgba(120,150,60,.9)', 1.5); curva(c, 4, -10, 2 + o, -14, 5, -18, 'rgba(120,150,60,.9)', 1.5);
    },
    botas(c) {
      for (const dx of [-7, 5]) { R(c, dx - 4, -9, 8, 15, 2, '#b5763a'); R(c, dx - 4, 2, 12, 7, 3, '#b5763a'); R(c, dx - 5, 8, 14, 3, 1, '#f2c230'); }
    },
    panqueques(c) {
      elip(c, 0, 9, 15, 4.5, '#f4f1ea');
      for (let i = 0; i < 3; i++) { elip(c, 0, 6 - i * 4.4, 11.5, 3.6, '#b9793a'); elip(c, 0, 4.8 - i * 4.4, 11.5, 3.4, '#e9b566'); }
      c.fillStyle = '#8a4a1c'; c.beginPath(); c.ellipse(0, -4.2, 8, 2.4, 0, 0, TAU); c.fill(); R(c, 4, -4, 3, 7, 1.5, '#8a4a1c'); R(c, -7, -4, 2.6, 5, 1.3, '#8a4a1c');
      R(c, -2.6, -7.4, 5.2, 3.4, 1, '#ffe27a');
    },
    toalla(c) { R(c, -10, -9, 20, 18, 3, '#fff'); R(c, -10, -4, 20, 3, 0, '#7fb6e6'); R(c, -10, 3, 20, 3, 0, '#7fb6e6'); },
  };
  D.icono = (c, nombre, x, y, esc = 1) => { c.save(); c.translate(x, y); c.scale(esc, esc); ICONOS[nombre](c); c.restore(); };

  // ---------- Retratos para los diálogos ----------
  D.retrato = (c, q, x, y) => {
    c.save(); c.translate(x, y);
    if (q === 'bruce') { c.scale(1.9, 1.9); c.translate(-8, 0); D.cabezaBruce(c, { estado: 'feliz' }); }
    else if (q === 'reina') { c.scale(2.1, 2.1); c.translate(0, 2); D.bustoReina(c); }
    else { c.scale(2.05, 2.05); c.translate(0.5, 4); D.cabezaJad(c); }
    c.restore();
  };
})();
