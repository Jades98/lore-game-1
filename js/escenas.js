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
      'Hoy les voy a contar de la mujer más importante de este mundo: la Reina Peluchita.',
      'Es compacta, abrazable y corre como misil. Y no hay nada que no haría por ella.',
      'Así que acompáñenme en mis travesías, coloreadas con una pequeña pizca, apenas notable, de exageración.',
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
    const PIEL_R = '#f3cdaf';
    return {
      actualizar(dt, enDialogo) {
        if (enDialogo) return;
        t += dt;
        if (paso === 0 && t > 3.3) { paso = 1; J.audio.sfx('corazon'); J.fx.corazones(486, 236, 10); }
        if (paso === 1 && t > 5) { paso = 2; J.dialogo.decir(['Yo les dije que valía la pena.'], () => { paso = 3; J.audio.sfx('final'); }); }
        if (paso === 3) {
          tfin += dt;
          if (Math.random() < dt * 5) J.fx.emitir({ x: J.azar(0, J.W), y: -10, vy: J.azar(40, 90), vida: 8, tipo: 'corazon', tam: J.azar(5, 10), color: '#ff7a96' });
          if (tfin > 2.5 && J.input.avanzar()) J.irA(J.titulo);
        }
      },
      dibujar(c) {
        const manta = Math.min(1, t / 1.6), abrazo = J.limitar((t - 1.8) / 1.2, 0, 1), beso = paso >= 1;
        c.fillStyle = '#1d2348'; c.fillRect(0, 0, J.W, J.H);
        c.fillStyle = '#2a2140'; c.fillRect(0, 470, J.W, 70);
        R(c, 96, 76, 166, 146, 10, '#3a3560'); R(c, 104, 84, 150, 130, 6, '#0f1433');
        D.circ(c, 200, 130, 22, '#fff6c9'); D.circ(c, 209, 124, 19, '#0f1433');
        for (let i = 0; i < 8; i++) D.circ(c, 112 + (i * 37) % 134, 92 + (i * 53) % 110, 1.2, '#fff');
        for (let x = 40; x < J.W; x += 62) {                              // lucecitas
          const y = 34 + Math.sin(x * 0.012) * 12, a = 0.18 + 0.08 * Math.sin(J.reloj * 3 + x);
          D.circ(c, x, y, 16, `rgba(255,220,130,${a})`); D.circ(c, x, y, 4, '#ffe9a8');
        }
        R(c, 300, 120, 360, 160, 26, '#7a5236'); R(c, 314, 134, 332, 130, 18, '#8d6242');
        R(c, 290, 228, 380, 280, 18, '#f4efe6');
        R(c, 316, 192, 160, 70, 28, '#fff'); R(c, 484, 192, 160, 70, 28, '#fff');
        // Sir Jad
        R(c, 392, 268, 84, 130, 26, '#e8806a');
        c.save(); c.translate(436, 240); c.scale(3, 3); D.cabezaJad(c, { ojosCerrados: true, sonrojo: beso }); c.restore();
        // Reina Peluchita, abrazada
        const rx = 548 - abrazo * 30 - (beso ? 8 : 0), ry = 250 + abrazo * 8;
        R(c, rx - 34, ry + 26, 66, 110, 22, '#a9c9e8');
        c.save(); c.translate(rx, ry); c.rotate(-0.22 * abrazo); c.scale(-2.8, 2.8);
        D.bustoReina(c, { ojosCerrados: true });
        c.restore();
        // manta
        const y = 500 - manta * 196;
        R(c, 284, y, 392, 520 - y, 16, '#8fb8e0'); R(c, 284, y, 392, 18, 9, '#b9d6f0');
        for (let i = 0; i < 12; i++) { const hx = 310 + (i * 97) % 340, hy = y + 40 + (i * 61) % 170; if (hy < 500) J.corazon(c, hx, hy, 5, 'rgba(255,255,255,.35)'); }
        if (abrazo > 0) { c.globalAlpha = abrazo; R(c, 418, 318, 98, 18, 9, PIEL_R); c.globalAlpha = 1; }
        D.bruceDormido(c, 600, 478);
        if (Math.floor(J.reloj * 0.8) % 2) J.texto(c, 'z', 652, 430, { tam: 16, negrita: true, color: '#c9d3ff' });
        J.texto(c, 'z', 664, 412, { tam: 12, negrita: true, color: '#c9d3ff' });
        if (beso) J.corazon(c, 490, 196 - Math.min(20, (t - 3.3) * 14), 13 + Math.sin(J.reloj * 6) * 2, '#ff5a7a');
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
