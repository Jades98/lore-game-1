'use strict';
// Nivel 1 — La obra: plataformas entre vigas esquivando escombros, hasta entregarle las botas a la reina.
J.nivel1 = (op = {}) => {
  const D = J.dibujos, S = J.SUELO, ANCHO = 4400, R = J.rect;
  J.vidas = 3;
  J.chanturria = 0;                 // el título todavía no se ganó

  const piso = (a, b) => ({ x: a, y: S, w: b - a, h: 200 });
  const viga = (x, y, w, mov) => ({ x, y, w, h: 14, unaVia: true, x0: x, y0: y, mov, dx: 0, dy: 0 });
  const pisos = [piso(0, 700), piso(810, 1250), piso(2000, 2500), piso(2650, 3000), piso(3700, ANCHO)];
  const cajas = [{ x: 2290, y: S - 44, w: 60, h: 44 }, { x: 2800, y: S - 50, w: 70, h: 50 }];
  const vigas = [
    viga(340, 400, 120), viga(1090, 395, 110),
    viga(1290, 390, 110), viga(1450, 340, 110), viga(1620, 385, 110), viga(1780, 335, 100, { eje: 'y', amp: 35, vel: 1.6 }), viga(1900, 400, 90),
    viga(2540, 420, 70),
    viga(3040, 400, 100), viga(3260, 365, 100, { eje: 'x', amp: 70, vel: 1.3 }), viga(3470, 335, 100), viga(3600, 380, 90, { eje: 'y', amp: 45, vel: 1.8 }),
  ];
  const solidos = [...pisos, ...cajas, ...vigas];
  const CONTROLES = [40, 830, 2030, 2670, 3720];
  const fuentes = [560, 950, 1180, 1505, 1675, 2200, 2420, 2740, 2920, 3090, 3850].map((x, i) => ({ x, per: 2.4 + (i % 3) * 0.5, reloj: (i * 0.9) % 2.4 }));
  const CONOS = [250, 640, 870, 2060, 2700, 3760, 4020];

  let control = op.control || 40, medio = control >= 2030, entregado = false, huida = 0, t = 0;
  const p = J.crearJugador(control + 20, S - 48);
  const cam = { x: J.limitar(control - 300, 0, ANCHO - J.W) };
  const reina = { x: 4150, vx: 0, fase: 0 };
  let escombros = [];

  if (control === 40) J.dialogo.decir(['Primera misión del día: llevarle sus botas de obra a la Reina.', 'Y rápido, antes de que se lastime esos piecitos talle XXS.']);

  function entregar() {
    entregado = true;
    p.congelado = true;
    J.audio.sfx('agarrar');
    J.dialogo.decir([
      { q: 'reina', t: '¡Jadi! ¿Viniste hasta acá por las botas? ¡Te dije que yo las iba a buscar!' },
      { q: 'reina', t: 'No hacía falta, mi amor... Bueno, gracias. Te ganaste un título de honor: ¡Chanturria!', al: () => { J.chanturria = -1; J.cartel('Título de honor obtenido', '«Chanturria»'); J.audio.sfx('fanfarria'); } },
      'Chanturria... Esto va directo al currículum.',
      { q: 'reina', t: 'Bueno, me voy a correr un ratito. Hablamos después, ¿sí? ¡Besito!' },
    ], () => { huida = 1; J.audio.sfx('zum'); });
  }

  // Fondo de historieta: campos de color plano y siluetas, sin degradados.
  const CIELO = '#f3c84a', LEJOS = '#e9a63a', CERCA = '#d9762f', OBRA = '#96452b';
  function nube(c, x, y, e) {
    c.fillStyle = '#fbeeb8'; c.beginPath(); c.moveTo(x - 30 * e, y + 12 * e);
    for (const [dx, dy] of [[-22, -3], [-10, -2], [-3, -17], [15, -14], [23, -24], [40, -13], [52, -10], [61, 3], [72, 12]]) c.lineTo(x + dx * e, y + dy * e);
    c.closePath(); c.fill();
  }
  // Fila de edificios en silueta; «k» es un azar fijo por edificio para que no parpadeen.
  function edificios(c, cx, par, paso, color, ventana, base) {
    const i0 = Math.floor((cx * par - 200) / paso);
    for (let i = i0; i < i0 + Math.ceil((J.W + 400) / paso); i++) {
      const k = ((i * 7919) % 97 + 97) % 97;
      const x = i * paso - cx * par, w = paso * (0.62 + (k % 5) * 0.07), h = base + (k * 13) % 120;
      c.fillStyle = color; c.fillRect(x, S - h, w, h + 90);
      if (k % 3 === 0) c.fillRect(x + w * 0.2, S - h - 14, w * 0.3, 16);
      if (k % 4 === 1) c.fillRect(x + w * 0.7, S - h - 28, 3, 30);
      if (k % 5 === 2) D.poli(c, [x, S - h, x + w * 0.5, S - h - 18, x + w, S - h], color);
      c.fillStyle = ventana;
      for (let fi = 0; S - h + 16 + fi * 26 < S - 20; fi++) for (let co = 0; 12 + co * 20 < w - 16; co++) if ((co * 3 + fi * 7 + k) % 5 > 2) c.fillRect(x + 12 + co * 20, S - h + 16 + fi * 26, 9, 13);
    }
  }
  function grua(c, x) {
    c.strokeStyle = OBRA; c.lineWidth = 4; c.beginPath();
    c.moveTo(x - 7, S + 8); c.lineTo(x - 7, 96); c.moveTo(x + 7, S + 8); c.lineTo(x + 7, 96);
    c.moveTo(x - 66, 110); c.lineTo(x + 126, 110); c.moveTo(x - 66, 122); c.lineTo(x + 126, 122);
    c.stroke();
    c.lineWidth = 2; c.beginPath();
    for (let y = 124; y < S; y += 14) { c.moveTo(x - 7, y); c.lineTo(x + 7, y + 14); c.moveTo(x + 7, y); c.lineTo(x - 7, y + 14); }
    for (let px = x - 66; px < x + 126; px += 12) { c.moveTo(px, 122); c.lineTo(px + 6, 110); c.lineTo(px + 12, 122); }
    c.moveTo(x, 84); c.lineTo(x + 126, 110); c.moveTo(x, 84); c.lineTo(x - 66, 110);
    c.stroke();
    R(c, x - 5, 80, 10, 32, 0, OBRA); R(c, x - 72, 116, 32, 24, 0, OBRA); R(c, x + 8, 124, 24, 22, 0, OBRA); R(c, x + 13, 129, 12, 9, 0, CIELO);
    D.linea(c, [x + 98, 122, x + 98, 186], OBRA, 2); D.poli(c, [x + 89, 186, x + 107, 186, x + 104, 199, x + 92, 199], OBRA);
  }

  function fondo(c, cx) {
    c.fillStyle = CIELO; c.fillRect(0, 0, J.W, J.H);
    D.circ(c, 800, 100, 70, '#f8dc86'); D.circ(c, 800, 100, 46, '#fdf1c6');                     // sol
    for (let i = 0; i < 5; i++) nube(c, ((i * 410 - cx * 0.04) % 1700 + 1700) % 1700 - 240, 160 + (i % 2) * 40, 0.75);
    for (let i = 0; i < 6; i++) nube(c, ((i * 310 - cx * 0.09) % 1600 + 1600) % 1600 - 220, 66 + (i % 3) * 44, 1.2);
    edificios(c, cx, 0.14, 118, LEJOS, CIELO, 150);
    edificios(c, cx, 0.27, 164, CERCA, '#f0b545', 105);
    for (let i = 0; i < 12; i++) {                      // estructuras a medio hacer y grúas, en silueta
      const x = i * 430 - cx * 0.5 + 80, h = 190 + (i * 71) % 90;
      if (x < -380 || x > J.W + 80) continue;
      if (i % 2 === 0) grua(c, x + 210);
      c.fillStyle = OBRA;
      for (let px = 0; px <= 160; px += 40) c.fillRect(x + px - 3.5, S - h, 7, h + 8);
      for (let py = S - h; py < S; py += 48) c.fillRect(x - 8, py, 176, 7);
      c.strokeStyle = OBRA; c.lineWidth = 2; c.beginPath();
      for (let py = S - h + 7, fi = 0; py < S - 40; py += 48, fi++) { const px = x + ((fi + i) % 4) * 40; c.moveTo(px, py); c.lineTo(px + 40, py + 41); c.moveTo(px + 40, py); c.lineTo(px, py + 41); }
      c.stroke();
      R(c, x + (i % 3) * 40 + 3.5, S - h + 55, 33, 41, 0, '#c2392f');                           // lonas
      R(c, x + ((i + 2) % 4) * 40 + 3.5, S - h + 7, 33, 41, 0, '#3f8a9a');
    }
  }

  function dibujarViga(c, v) {
    if (v.mov) for (const x of [v.x + 12, v.x + v.w - 12]) { D.linea(c, [x, v.y - 4, x, -10], D.OUT, 2.4); D.pieza(c, '#8fa3ad', D.fR(x - 4, v.y - 7, 8, 8, 1), 1.4); }
    else for (const x of [v.x + 8, v.x + v.w - 14]) {
      R(c, x, v.y + 12, 7, J.H - v.y, 0, '#2c3f4e');
      for (let y = v.y + 46; y < J.H; y += 56) R(c, x - 2, y, 11, 5, 0, D.OUT);
    }
    D.pieza(c, '#3f8a9a', D.fR(v.x, v.y, v.w, 14, 1.5), 2);                                    // viga de acero
    c.fillStyle = '#8fd0d2'; c.fillRect(v.x + 2.5, v.y + 1.6, v.w - 5, 2.4);
    c.fillStyle = '#25606e'; c.fillRect(v.x + 1.5, v.y + 9, v.w - 3, 3.6);
    for (let x = v.x + 10; x < v.x + v.w - 4; x += 20) D.circ(c, x, v.y + 6.6, 1.8, D.OUT);
  }

  function valla(c, x) {
    D.pieza(c, '#6b6570', D.fR(x - 3, S - 32, 6, 32, 1.5), 1.2);
    for (let i = 0; i < 3; i++) R(c, x - 9, S - 30 + i * 8, 18, 4, 1, i % 2 ? '#2b2b33' : '#f6c935');
    J.borde(c, x - 9, S - 30, 18, 20, 1.5, D.OUT, 1.2);
  }

  return {
    ref: { p, solidos, cajas, reina },   // para pruebas
    actualizar(dt, enDialogo) {
      if (enDialogo) return;
      t += dt;
      for (const v of vigas) {
        if (!v.mov) continue;
        const s = Math.sin(t * v.mov.vel) * v.mov.amp;
        const nx = v.mov.eje === 'x' ? v.x0 + s : v.x0, ny = v.mov.eje === 'y' ? v.y0 + s : v.y0;
        v.dx = nx - v.x; v.dy = ny - v.y; v.x = nx; v.y = ny;
      }
      J.actualizarJugador(p, solidos, dt, [0, ANCHO]);

      if (huida === 1) {                                 // la reina sale disparada
        reina.vx += 2600 * dt; reina.x += reina.vx * dt; reina.fase += dt * 40;
        J.fx.rafaga(reina.x - 24, S - 6, 2, { color: '#e3d2b4', vmax: 90, vida: 0.5, tam: 7, g: -60 });
        if (reina.x > cam.x + J.W + 200) {
          huida = 2;
          J.dialogo.decir([
            'Sí: crucé una obra entera esquivando ladrillos y ella se fue corriendo.',
            'Pero van a ver que vale la pena.',
            'Un detalle: una reina peluchita promedio corre a 45 km/h.',
            'Voy a precisar ayuda. Ayuda con cuatro patas.',
          ], () => J.irA(() => J.tarjeta(2)));
        }
        return;
      }
      if (entregado) return;

      for (const x of CONTROLES) if (x > control && p.x > x && p.enSuelo) control = x;
      if (p.y > 640) {                                   // se cayó a un pozo
        J.vidas--; J.audio.sfx('daño');
        p.x = control + 20; p.y = S - 48; p.vx = p.vy = 0; p.invuln = 1.6;
      }

      for (const f of fuentes) {
        f.reloj += dt;
        if (f.reloj < f.per) continue;
        f.reloj -= f.per;
        if (Math.abs(f.x - (cam.x + J.W / 2)) < 620) escombros.push({ x: f.x, y: -20, vy: 0, espera: 0.6, rot: 0 });
      }
      for (const e of escombros) {
        if (e.espera > 0) { e.espera -= dt; continue; }
        e.vy = Math.min(560, e.vy + 1100 * dt); e.y += e.vy * dt; e.rot += dt * 6;
        const caja = { x: e.x - 11, y: e.y - 8, w: 22, h: 16 };
        const choca = J.solapan(caja, p) ? J.herir(p, e.x) || true : solidos.some(s => J.solapan(caja, s));
        if (choca || e.y > 620) { e.fuera = true; if (choca) J.fx.rafaga(e.x, e.y, 7, { color: '#c0553a', tam: 4, vida: 0.5 }); }
      }
      escombros = escombros.filter(e => !e.fuera);

      if (J.vidas <= 0) return J.irA(() => J.finDeVidas(() => J.nivel1({ control })));
      if (!medio && p.x > 2110 && p.enSuelo) {
        medio = true;
        J.dialogo.decir(['Sé que parece que estoy haciendo demasiado. Tareas herculeanas, dirán algunos.', 'Pero van a ver que vale la pena.']);
      }
      if (Math.abs(p.x + 12 - reina.x) < 75 && p.enSuelo && J.input.interactuar()) entregar();
      J.seguir(cam, p.x + 12, ANCHO, dt);
    },

    dibujar(c) {
      fondo(c, cam.x);
      const d = J.desvio();
      c.save(); c.translate(-cam.x + d.x, d.y);
      c.fillStyle = '#2a1a26'; c.fillRect(cam.x - 20, S + 8, J.W + 40, 100);                  // el pozo, en negro
      for (const s of pisos) {
        R(c, s.x, S, s.w, 90, 0, '#8a5230');
        c.fillStyle = '#c98845'; c.fillRect(s.x, S, s.w, 9);
        c.fillStyle = D.OUT; c.fillRect(s.x, S - 1, s.w, 2.6); c.fillRect(s.x, S + 9, s.w, 1.6);
        for (let x = s.x + 24; x < s.x + s.w - 30; x += 58) {                                   // rayitas de pincel en la tierra
          const k = (x * 7) % 5;
          D.linea(c, [x, S + 24 + k * 9, x + 13, S + 21 + k * 9], '#5e3520', 2.2); D.linea(c, [x + 26, S + 40 - k * 4, x + 34, S + 38 - k * 4], '#5e3520', 2);
          D.poli(c, [x + 40, S + 18 + k * 6, x + 46, S + 15 + k * 6, x + 49, S + 20 + k * 6], '#b0703c');
        }
        c.fillStyle = '#5e3520';
        if (s.x > 0) { c.fillRect(s.x, S + 1, 6, 90); valla(c, s.x + 6); }
        if (s.x + s.w < ANCHO) { c.fillRect(s.x + s.w - 6, S + 1, 6, 90); valla(c, s.x + s.w - 6); }
      }
      // cartel de obra y conos
      D.linea(c, [110, S, 110, S - 70], '#5c5560', 5);
      c.save(); c.translate(110, S - 92); c.rotate(Math.PI / 4); D.pieza(c, '#f6c935', D.fR(-26, -26, 52, 52, 5), 1.6); J.borde(c, -21, -21, 42, 42, 3, '#2b2b33', 2); c.restore();
      J.texto(c, 'OBRA', 110, S - 92, { tam: 12, negrita: true, color: '#2b2b33' });
      for (const x of CONOS) { D.sombra(c, x, S, 14); D.pieza(c, '#f47c2c', D.fP([x - 9, S - 2, x + 9, S - 2, x + 3, S - 27, x - 3, S - 27])); R(c, x - 6.4, S - 16, 12.8, 4.5, 0, '#fff'); D.pieza(c, '#e56a1e', D.fR(x - 12, S - 4, 24, 4.5, 1.5), 1.2); }
      for (const k of cajas) {
        D.pieza(c, '#d2a063', D.fR(k.x, k.y, k.w, k.h, 3), 1.6);
        c.fillStyle = 'rgba(120,80,40,.28)'; for (let y = k.y + k.h / 4; y < k.y + k.h - 2; y += k.h / 4) c.fillRect(k.x + 2, y, k.w - 4, 1.5);
        D.linea(c, [k.x + 5, k.y + 5, k.x + k.w - 5, k.y + k.h - 5], '#a87a45', 4); D.linea(c, [k.x + k.w - 5, k.y + 5, k.x + 5, k.y + k.h - 5], '#a87a45', 4);
        J.borde(c, k.x + 3, k.y + 3, k.w - 6, k.h - 6, 2, '#a87a45', 3); c.fillStyle = 'rgba(255,240,210,.35)'; c.fillRect(k.x + 2, k.y + 1.5, k.w - 4, 2);
      }
      for (const v of vigas) dibujarViga(c, v);
      J.pista(c, 190, 300, 'Moverse:  ← →  o  A D');
      J.pista(c, 480, 330, 'Saltar:  Espacio');
      // pared a medio levantar donde espera la reina
      for (let f = 0; f < 5; f++) for (let k = 0; k < 4 - Math.floor(f / 2); k++) { const bx = 4230 + k * 34 + (f % 2) * 17, by = S - 16 - f * 16; D.pieza(c, (f + k) % 2 ? '#cf6f4d' : '#dc8059', D.fR(bx, by, 32, 14, 2), 1.1); c.fillStyle = 'rgba(255,225,200,.35)'; c.fillRect(bx + 2, by + 1.5, 28, 2); }

      D.reina(c, reina.x, S, { mira: huida ? 1 : -1, casco: true, botas: entregado, corre: huida === 1, fase: reina.fase });
      if (!entregado && Math.abs(p.x + 12 - reina.x) < 75) J.tecla(c, reina.x, S - 98, 'E');
      for (const e of escombros) {
        if (e.espera > 0) { J.texto(c, '!', e.x, 34, { tam: 26, negrita: true, color: '#e23b3b', borde: '#fff' }); continue; }
        c.save(); c.translate(e.x, e.y); c.rotate(e.rot); D.pieza(c, '#c9593c', D.fR(-11, -8, 22, 16, 2)); R(c, -9.5, -6.5, 19, 3, 1, '#e2836a'); c.restore();
      }
      J.dibujarJugador(c, p, { lleva: entregado ? null : 'botas' });
      J.fx.dibujar(c);
      c.restore();
      D.vineta(c);
      J.hudVidas(c);
    },
  };
};
