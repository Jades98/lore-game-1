'use strict';
// Escenas que no son niveles: título, intro, tarjetas, cabalgata, final y pantalla sin vidas.
(() => {
  const D = J.dibujos, R = J.rect;
  const TITULO = ['El desafío', 'de la Reina Peluchita'];
  const SUBTITULO = 'Una historia real (con una pequeña pizca de exageración)';
  const NIVELES = {
    1: ['Nivel 1', 'La obra', () => J.nivel1()],
    2: ['Nivel 2', 'La ofrenda', () => J.nivel2()],
    3: ['Nivel 3', 'El castillo', () => J.nivel3()],
  };

  function estrellas(c, n, alto) {
    for (let i = 0; i < n; i++) { c.globalAlpha = 0.35 + 0.3 * Math.sin(J.reloj * 1.5 + i); D.circ(c, (i * 197.3) % J.W, (i * 91.7) % alto, 1 + (i % 3) * 0.5, '#fff'); }
    c.globalAlpha = 1;
  }

  J.titulo = () => ({
    actualizar() { if (J.input.avanzar()) J.irA(J.intro); },
    dibujar(c) {
      c.fillStyle = '#1b1438'; c.fillRect(0, 0, J.W, J.H);
      estrellas(c, 60, 400);
      D.resplandor(c, 480, 370, 330, 'rgba(255,140,170,.18)');
      D.elip(c, 480, 486, 470, 68, '#221739'); D.elip(c, 480, 492, 440, 62, '#2b1d47');
      D.corona(c, 480, 92, 3);
      J.texto(c, TITULO[0], 480, 150, { tam: 64, negrita: true, cursiva: true, fuente: J.SERIF, color: '#ffd95a' });
      J.texto(c, TITULO[1], 480, 212, { tam: 40, cursiva: true, fuente: J.SERIF, color: '#ffe9a8' });
      J.texto(c, SUBTITULO, 480, 250, { tam: 15, color: '#b9aed0' });
      D.circ(c, 462, 356, 96, '#ffe2a6');                                    // luna de fondo: recorta a los personajes
      D.dentro(c, D.fC(462, 356, 96), () => { c.fillStyle = D.trama(c, 'rgba(240,130,120,.55)', 5, 1.5); c.fillRect(350, 372, 230, 100); });
      D.jad(c, 404, 426, { esc: 2 });
      D.reina(c, 518, 426, { esc: 2, mira: -1 });
      J.corazon(c, 462, 326 + Math.sin(J.reloj * 3) * 4, 12 + Math.sin(J.reloj * 6) * 1.5, '#ff5a7a');
      D.bruce(c, 660, 424, { mira: -1, estado: 'feliz' });
      if (Math.sin(J.reloj * 4) > -0.5) J.texto(c, 'Presioná Enter para empezar', 480, 468, { tam: 20, negrita: true });
      J.texto(c, 'Moverse: ← → o A D   ·   Saltar: Espacio   ·   Interactuar: E   ·   Sonido: M', 480, 512, { tam: 13, color: '#8d83a3' });
    },
  });

  J.intro = () => {
    const L = [
      'Bienvenidos a nuestra historia.',
      'Hoy les voy a contar sobre la mujer más importante del mundo: la Reina Peluchita.',
      'Es compacta, abrazable y corre como un misil.',
      'No hay nada que yo no haría por ella. Nada. Ya lo van a comprobar.',
      'Así que acompáñenme en mis travesías, contadas con una pizca, apenas perceptible, de exageración.',
    ];
    let i = 0, n = 0;
    return {
      actualizar(dt) {
        const antes = Math.floor(n);
        n = Math.min(L[i].length, n + dt * 38);
        if (Math.floor(n) > antes && antes % 3 === 0) J.audio.sfx('texto');
        if (!J.input.avanzar()) return;
        if (n < L[i].length) n = L[i].length;
        else if (i < L.length - 1) { i++; n = 0; }
        else J.irA(() => J.tarjeta(1));
      },
      dibujar(c) {
        c.fillStyle = '#000'; c.fillRect(0, 0, J.W, J.H);
        c.font = `italic 28px ${J.SERIF}`;
        const lineas = J.envolver(c, L[i], 700);
        let quedan = Math.floor(n);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f3ecff';
        lineas.forEach((s, k) => {
          if (quedan > 0) c.fillText(s.slice(0, quedan), 480, 270 - (lineas.length - 1) * 20 + k * 40);
          quedan -= s.length + 1;
        });
        if (n >= L[i].length && Math.sin(J.reloj * 5) > -0.3) J.texto(c, 'Espacio ▸', 480, 480, { tam: 14, color: '#8d83a3' });
      },
    };
  };

  J.tarjeta = num => {
    const [nivel, nombre, crear] = NIVELES[num];
    let t = 0;
    return {
      actualizar(dt) { t += dt; if (t > 2.4 || (t > 0.5 && J.input.avanzar())) J.irA(crear); },
      dibujar(c) {
        c.fillStyle = '#0b0914'; c.fillRect(0, 0, J.W, J.H);
        estrellas(c, 40, J.H);
        J.texto(c, nivel.toUpperCase(), 480, 220, { tam: 18, negrita: true, color: '#b9aed0' });
        J.texto(c, nombre, 480, 276, { tam: 60, negrita: true, cursiva: true, fuente: J.SERIF, color: '#ffd95a' });
        R(c, 400, 322, 160, 3, 1.5, '#ffd95a');
      },
    };
  };

  J.finDeVidas = reintentar => {
    let t = 0;
    return {
      actualizar(dt) { t += dt; if (t > 0.6 && J.input.avanzar()) J.irA(reintentar); },
      dibujar(c) {
        c.fillStyle = '#0b0914'; c.fillRect(0, 0, J.W, J.H);
        D.circ(c, 470, 262, 150, '#4b2f63');                                  // foco: recorta el pelo negro
        D.dentro(c, D.fC(470, 262, 150), () => { c.fillStyle = D.trama(c, 'rgba(255,150,170,.4)', 6, 1.8); c.fillRect(320, 290, 300, 130); });
        D.sombra(c, 470, 326, 120);
        D.jad(c, 450, 300, { esc: 3, rot: -1.45, boca: 'triste', ojosCerrados: true });
        D.icono(c, 'panqueques', 640, 250 + Math.sin(J.reloj * 3) * 6, 2.6);
        J.texto(c, '¡Ay!', 480, 110, { tam: 52, negrita: true, cursiva: true, fuente: J.SERIF, color: '#ff8fa5' });
        J.texto(c, 'Sir Jad necesita un panqueque para continuar', 480, 370, { tam: 24, negrita: true });
        if (Math.sin(J.reloj * 4) > -0.5) J.texto(c, 'Enter para darle un panqueque y reintentar', 480, 420, { tam: 17, color: '#b9aed0' });
      },
    };
  };

  J.cabalgata = () => {
    let t = 0;
    const loma = (c, base, amp, k, vel, color) => {
      c.fillStyle = color; c.beginPath(); c.moveTo(0, J.H);
      for (let x = 0; x <= J.W; x += 16) c.lineTo(x, base + Math.sin((x + t * vel) * k) * amp + Math.sin((x + t * vel) * k * 2.3) * amp * 0.4);
      c.lineTo(J.W, J.H); c.fill();
    };
    return {
      cine: true,
      actualizar(dt) { t += dt; if (t > 5.4) J.irA(() => J.tarjeta(3)); },
      dibujar(c) {
        c.fillStyle = '#f0906c'; c.fillRect(0, 0, J.W, J.H);                                   // atardecer en franjas planas
        c.fillStyle = '#3a2f6e'; c.fillRect(0, 0, J.W, 110); c.fillStyle = '#7a4a82'; c.fillRect(0, 110, J.W, 70); c.fillStyle = '#c46a7c'; c.fillRect(0, 180, J.W, 56);
        D.circ(c, 700, 330, 92, '#f7b487');
        D.circ(c, 700, 330, 60, '#ffe9b0');
        estrellas(c, 30, 180);
        loma(c, 350, 30, 0.006, 120, '#8a5a86'); loma(c, 400, 22, 0.011, 320, '#5d3f70');
        c.fillStyle = '#3a2a4a'; c.fillRect(0, 452, J.W, 90);
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const x = J.W - ((t * 900 + i * 173) % 1200), y = 200 + (i * 61) % 240; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.stroke(); }
        for (let i = 0; i < 6; i++) { const k = (t * 2 + i / 6) % 1; D.circ(c, 380 - k * 120, 446 - k * 14, 6 + k * 10, `rgba(230,215,240,${0.5 * (1 - k)})`); }
        D.bruce(c, 450 + Math.sin(t * 2) * 10, 452, { corre: true, fase: t * 22, estado: 'feliz', jinete: true });
        const v = Math.min(46, Math.floor(t * 13));
        J.texto(c, `${v} km/h`, 480, 90, { tam: 50, negrita: true, cursiva: true, fuente: J.SERIF, color: '#fff', borde: 'rgba(43,47,110,.6)' });
        if (v >= 46) J.texto(c, '(una reina peluchita promedio: 45 km/h)', 480, 132, { tam: 16, color: '#fff' });
      },
    };
  };

  J.final = () => {
    let t = 0, paso = 0, tfin = 0;
    const PIEL_R = '#f3cba6', PIJAMA_R = '#c9a8ff';
    const K = [470, 244];                                 // el cachete de Sir Jad, donde cae el besito
    const suave = k => k * k * (3 - 2 * k);
    return {
      get cine() { return paso < 3; },
      actualizar(dt, enDialogo) {
        if (enDialogo) return;
        t += dt;
        if (paso === 0 && t > 3.3) {
          paso = 1; J.audio.sfx('corazon'); J.fx.corazones(K[0] + 8, K[1] - 34, 10);
          J.fx.texto(K[0] + 6, K[1] - 62, '¡muac!', { tam: 20, color: '#ff8fa5', vida: 1.6 });
        }
        if (paso === 1 && t > 5.2) { paso = 2; J.dialogo.decir(['Esto. Todo era por esto.', 'Yo les dije que valía la pena.'], () => { paso = 3; J.audio.sfx('final'); }); }
        if (paso === 3) {
          tfin += dt;
          if (Math.random() < dt * 5) J.fx.emitir({ x: J.azar(0, J.W), y: -10, vy: J.azar(40, 90), vida: 8, tipo: 'corazon', tam: J.azar(5, 10), color: '#ff7a96' });
          if (tfin > 2.5 && J.input.avanzar()) J.irA(J.titulo);
        }
      },
      dibujar(c) {
        const manta = suave(Math.min(1, t / 1.6)), abrazo = suave(J.limitar((t - 1.8) / 1.2, 0, 1)), beso = paso >= 1;
        const acerca = suave(J.limitar((t - 3.05) / 0.25, 0, 1));
        // cuarto, de noche
        c.fillStyle = '#232a62'; c.fillRect(0, 0, J.W, J.H);
        c.fillStyle = '#171a40'; c.fillRect(0, 470, J.W, 70); c.fillStyle = D.OUT; c.fillRect(0, 468, J.W, 2.6);
        D.pieza(c, '#fbf3d6', D.fR(96, 76, 166, 146, 0), 2.2); D.pieza(c, '#141636', D.fR(108, 88, 142, 122, 0), 1.6);
        D.circ(c, 200, 132, 22, '#fbf0c0'); D.circ(c, 209, 126, 19, '#141636');
        for (let i = 0; i < 8; i++) D.circ(c, 116 + (i * 37) % 126, 96 + (i * 53) % 104, 1.2, '#fbf3d6');
        c.fillStyle = D.OUT; c.fillRect(176.5, 88, 5, 122); c.fillRect(108, 146.5, 142, 5);
        c.strokeStyle = D.OUT; c.lineWidth = 2; c.beginPath();
        for (let x = 0; x <= J.W; x += 12) { const y = 70 + Math.sin(x * 0.012) * 9; x ? c.lineTo(x, y) : c.moveTo(x, y); }
        c.stroke();
        for (let x = 40; x < J.W; x += 62) {                              // lucecitas
          const y = 76 + Math.sin(x * 0.012) * 9, a = 0.26 + 0.1 * Math.sin(J.reloj * 3 + x);
          D.circ(c, x, y, 11, `rgba(255,220,130,${a})`); D.pieza(c, '#fff0bd', D.fC(x, y, 4.2), 1.2);
        }
        // cama
        D.pieza(c, '#8a5230', D.fR(300, 120, 360, 170, 22), 2.6); D.pieza(c, '#a5673c', D.fR(316, 136, 328, 130, 14), 1.6);
        D.pieza(c, '#f4efe6', D.fR(290, 228, 380, 300, 16), 2.6);
        D.pieza(c, '#ffffff', D.fR(312, 190, 166, 74, 28), 2); D.pieza(c, '#ffffff', D.fR(482, 190, 166, 74, 28), 2);
        // Sir Jad, boca arriba y feliz
        D.pieza(c, '#e8806a', D.fR(374, 272, 108, 140, 28), 2.2);
        c.save(); c.translate(424, 238); c.scale(3, 3); D.cabezaJad(c, { ojosCerrados: true }); c.restore();
        // Reina Peluchita: se arrima, lo abraza y le da un besito en el cachete
        const ang = -0.2 * abrazo, bx = -2.8 * 13.6, by = 2.8 * 5.6;                 // el piquito, medido desde su cabeza
        const rx = K[0] + (1 - abrazo) * 50 + (1 - acerca) * 16 - (Math.cos(ang) * bx - Math.sin(ang) * by);
        const ry = K[1] - (Math.sin(ang) * bx + Math.cos(ang) * by) - (1 - abrazo) * 6;
        D.pieza(c, PIJAMA_R, D.fR(rx - 34, ry + 30, 76, 120, 26), 2.2);
        c.save(); c.translate(rx, ry); c.rotate(ang); c.scale(-2.8, 2.8);
        D.bustoReina(c, { ojosCerrados: true, boca: acerca > 0.5 ? 'beso' : undefined });
        c.restore();
        // manta
        const y = 506 - manta * 174, colcha = D.fR(284, y, 392, 560 - y, 16);
        D.pieza(c, '#8fb8e0', colcha, 2.6);
        D.dentro(c, colcha, () => {
          c.fillStyle = '#bcd8f2'; c.fillRect(284, y, 392, 20); c.fillStyle = D.OUT; c.fillRect(284, y + 20, 392, 1.8);
          for (let i = 0; i < 12; i++) J.corazon(c, 310 + (i * 97) % 340, y + 52 + (i * 61) % 170, 5, 'rgba(255,255,255,.4)');
        });
        // el brazo de ella, por arriba de la manta y de Sir Jad
        if (abrazo > 0.02) {
          const x1 = rx - 16, y1 = ry + 58, x2 = x1 + (392 - x1) * abrazo, y2 = y1 + 34 * abrazo, mx = (x1 + x2) / 2 + 6, my = y1 - 6;
          D.curva(c, x1, y1, mx, my, x2, y2, D.OUT, 27); D.curva(c, x1, y1, mx, my, x2, y2, PIEL_R, 23);
          D.curva(c, x1, y1, (x1 + mx) / 2, (y1 + my) / 2, (x1 + 2 * mx + x2) / 4, (y1 + 2 * my + y2) / 4, PIJAMA_R, 23);   // manga: la primera mitad
          D.pieza(c, PIEL_R, D.fC(x2 - 1, y2 + 1, 13), 2);
          for (const d of [-5, 0, 5]) D.linea(c, [x2 - 8, y2 + 1 + d, x2 - 13.5, y2 + 2 + d], D.OUT, 1.3);                  // deditos
        }
        D.bruceDormido(c, 600, 466);
        if (Math.floor(J.reloj * 0.8) % 2) J.texto(c, 'z', 652, 418, { tam: 16, negrita: true, color: '#c9d3ff' });
        J.texto(c, 'z', 664, 400, { tam: 12, negrita: true, color: '#c9d3ff' });
        if (beso) J.corazon(c, K[0] + 8, K[1] - 44 - Math.min(20, (t - 3.3) * 14), 13 + Math.sin(J.reloj * 6) * 2, '#ff5a7a');
        if (paso === 3) {
          c.fillStyle = `rgba(11,9,20,${Math.min(0.3, tfin * 0.2)})`; c.fillRect(0, 0, J.W, J.H);
          J.texto(c, 'Fin', 480, 76, { tam: 70, negrita: true, cursiva: true, fuente: J.SERIF, color: '#ffd95a', borde: 'rgba(11,9,20,.7)', grosor: 6 });
          J.texto(c, 'The End', 480, 126, { tam: 20, cursiva: true, fuente: J.SERIF, color: '#ffe9a8' });
          if (tfin > 2.5 && Math.sin(J.reloj * 4) > -0.5) J.texto(c, 'Enter para volver al inicio', 480, 520, { tam: 14, color: '#fff' });
        }
        J.fx.dibujar(c);
      },
    };
  };

  // Arranque. ?nivel=… salta a una parte para probar.
  const ATAJOS = {
    1: () => J.nivel1(), 2: () => J.nivel2(), 3: () => J.nivel3(),
    jefe2: () => J.nivel2({ jefe: true }), jefe3: () => J.nivel3({ jefe: true }),
    cabalgata: J.cabalgata, final: J.final, intro: J.intro,
  };
  J.irA(ATAJOS[new URLSearchParams(location.search).get('nivel')] || J.titulo);
  J.arrancar();
})();
