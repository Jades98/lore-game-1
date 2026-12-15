'use strict';
// Motor mínimo: lienzo, entrada, sonido, diálogos, partículas, física, jugador y bucle.
const J = window.J = { W: 960, H: 540, SUELO: 470, vidas: 3, reloj: 0 };

(() => {
  const lienzo = document.getElementById('juego');
  const ctx = lienzo.getContext('2d');
  J.FUENTE = '"Trebuchet MS", "Segoe UI", sans-serif';
  J.SERIF = 'Georgia, "Times New Roman", serif';

  function ajustar() {
    const esc = Math.min(innerWidth / J.W, innerHeight / J.H) || 1;
    const dpr = window.devicePixelRatio || 1;
    lienzo.style.width = Math.floor(J.W * esc) + 'px';
    lienzo.style.height = Math.floor(J.H * esc) + 'px';
    lienzo.width = Math.floor(J.W * esc * dpr);
    lienzo.height = Math.floor(J.H * esc * dpr);
  }
  addEventListener('resize', ajustar);
  ajustar();

  // ---------- Utilidades ----------
  J.limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  J.azar = (a, b) => a + Math.random() * (b - a);
  J.elegir = l => l[Math.floor(Math.random() * l.length)];
  J.solapan = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function ruta(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  J.rect = (c, x, y, w, h, r, color) => { c.fillStyle = color; ruta(c, x, y, w, h, r); c.fill(); };
  J.borde = (c, x, y, w, h, r, color, grosor = 2) => { c.strokeStyle = color; c.lineWidth = grosor; ruta(c, x, y, w, h, r); c.stroke(); };
  J.texto = (c, t, x, y, o = {}) => {
    c.font = `${o.cursiva ? 'italic ' : ''}${o.negrita ? 'bold ' : ''}${o.tam || 16}px ${o.fuente || J.FUENTE}`;
    c.textAlign = o.alin || 'center';
    c.textBaseline = 'middle';
    if (o.borde) { c.lineWidth = o.grosor || 4; c.strokeStyle = o.borde; c.lineJoin = 'round'; c.strokeText(t, x, y); }
    c.fillStyle = o.color || '#fff';
    c.fillText(t, x, y);
  };
  J.envolver = (c, texto, ancho) => {
    const lineas = [];
    let l = '';
    for (const p of texto.split(' ')) {
      const prueba = l ? l + ' ' + p : p;
      if (l && c.measureText(prueba).width > ancho) { lineas.push(l); l = p; } else l = prueba;
    }
    if (l) lineas.push(l);
    return lineas;
  };
  J.corazon = (c, x, y, s, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.25, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.7, y - s * 1.25, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
    c.fill();
  };
  J.estrella = (c, x, y, r, color, rot = 0) => {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, d = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); }
    c.closePath();
    c.fill();
  };

  // ---------- Entrada ----------
  const abajo = {}, recien = {};
  const mouse = { x: 0, y: 0, click: false };
  addEventListener('keydown', e => {
    if (!abajo[e.code]) recien[e.code] = true;
    abajo[e.code] = true;
    if (/^(Space|Arrow|Enter)/.test(e.code)) e.preventDefault();
    J.audio.desbloquear();
    if (e.code === 'KeyM' && !e.repeat) J.audio.mudo = !J.audio.mudo;
  });
  addEventListener('keyup', e => { abajo[e.code] = false; });
  addEventListener('blur', () => { for (const k in abajo) abajo[k] = false; });
  function posMouse(e) {
    const r = lienzo.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * J.W / r.width;
    mouse.y = (e.clientY - r.top) * J.H / r.height;
  }
  lienzo.addEventListener('mousemove', posMouse);
  lienzo.addEventListener('mousedown', e => { posMouse(e); mouse.click = true; J.audio.desbloquear(); e.preventDefault(); });
  const alguna = (...l) => l.some(k => abajo[k]);
  const pulso = (...l) => l.some(k => recien[k]);
  J.input = {
    mouse,
    izq: () => alguna('ArrowLeft', 'KeyA'),
    der: () => alguna('ArrowRight', 'KeyD'),
    saltoMantenido: () => alguna('Space', 'ArrowUp', 'KeyW'),
    salto: () => pulso('Space', 'ArrowUp', 'KeyW'),
    interactuar: () => pulso('KeyE'),
    soltar: () => pulso('KeyQ'),
    golpe: () => pulso('KeyF', 'KeyK', 'KeyX'),
    avanzar: () => pulso('Enter', 'Space', 'KeyE') || mouse.click,
    limpiar() { for (const k in recien) delete recien[k]; mouse.click = false; },
    // Para pruebas automáticas.
    pulsar(k) { abajo[k] = true; recien[k] = true; },
    levantar(k) { abajo[k] = false; },
  };

  // ---------- Sonido ----------
  J.audio = {
    ctx: null, mudo: false,
    desbloquear() {
      try {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        else if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) { /* sin sonido */ }
    },
    tono(f, dur, tipo = 'square', vol = 0.05, hasta = null, retraso = 0) {
      if (!this.ctx || this.mudo) return;
      const t = this.ctx.currentTime + retraso;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = tipo;
      o.frequency.setValueAtTime(f, t);
      if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    sfx(n) {
      const T = (...a) => this.tono(...a);
      switch (n) {
        case 'salto': T(360, 0.13, 'square', 0.03, 640); break;
        case 'agarrar': T(660, 0.08, 'triangle', 0.08); T(990, 0.12, 'triangle', 0.08, null, 0.07); break;
        case 'daño': T(240, 0.25, 'sawtooth', 0.06, 70); break;
        case 'golpe': T(180, 0.09, 'square', 0.06, 60); T(900, 0.05, 'triangle', 0.05, 300); break;
        case 'latigo': T(1200, 0.07, 'triangle', 0.04, 300); break;
        case 'error': T(200, 0.14, 'square', 0.04); T(150, 0.2, 'square', 0.04, null, 0.13); break;
        case 'texto': T(520, 0.025, 'square', 0.01); break;
        case 'corazon': T(880, 0.1, 'sine', 0.08); T(1175, 0.16, 'sine', 0.08, null, 0.09); break;
        case 'ladrido': T(340, 0.09, 'sawtooth', 0.06, 200); T(300, 0.11, 'sawtooth', 0.06, 170, 0.13); break;
        case 'zum': T(200, 0.5, 'sawtooth', 0.05, 1600); break;
        case 'temblor': T(70, 0.7, 'sawtooth', 0.07, 40); break;
        case 'fanfarria': [523, 659, 784, 1047].forEach((f, i) => T(f, 0.16, 'triangle', 0.08, null, i * 0.11)); break;
        case 'final': [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => T(f, 0.32, 'sine', 0.07, null, i * 0.2)); break;
      }
    },
  };

  // ---------- Partículas (en coordenadas del mundo) ----------
  J.fx = {
    l: [],
    emitir(o) { this.l.push(Object.assign({ vx: 0, vy: 0, g: 0, vida: 0.8, t: 0, tam: 4, color: '#fff', tipo: 'punto', rot: 0, vr: 0 }, o)); },
    rafaga(x, y, n, o = {}) {
      for (let i = 0; i < n; i++) {
        const a = J.azar(0, 6.283), v = J.azar(o.vmin || 40, o.vmax || 180);
        this.emitir(Object.assign({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.sube || 0), g: 500 }, o, { tam: (o.tam || 4) * J.azar(0.6, 1.2) }));
      }
    },
    texto(x, y, texto, o = {}) { this.emitir(Object.assign({ x, y, vy: -40, vida: 1.5, tipo: 'texto', texto, tam: 18 }, o)); },
    corazones(x, y, n = 5) {
      for (let i = 0; i < n; i++) this.emitir({ x: x + J.azar(-24, 24), y: y + J.azar(-12, 12), vx: J.azar(-15, 15), vy: J.azar(-80, -30), vida: J.azar(0.9, 1.5), tipo: 'corazon', tam: J.azar(5, 9), color: '#ff5a7a' });
    },
    actualizar(dt) {
      for (const p of this.l) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      this.l = this.l.filter(p => p.t < p.vida);
    },
    dibujar(c) {
      for (const p of this.l) {
        c.globalAlpha = J.limitar((p.vida - p.t) / (p.vida * 0.4), 0, 1);
        if (p.tipo === 'corazon') J.corazon(c, p.x, p.y, p.tam, p.color);
        else if (p.tipo === 'estrella') J.estrella(c, p.x, p.y, p.tam, p.color, p.rot);
        else if (p.tipo === 'texto') J.texto(c, p.texto, p.x, p.y, { tam: p.tam, negrita: true, color: p.color, borde: 'rgba(20,14,32,.85)' });
        else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.tam, 0, 6.2832); c.fill(); }
      }
      c.globalAlpha = 1;
    },
  };

  // ---------- Diálogos ----------
  const QUIEN = {
    jad: { nombre: 'Sir Jad', color: '#f0937d', fondo: '#3a2530' },
    reina: { nombre: 'Reina Peluchita', color: '#9ec8ee', fondo: '#243248' },
    bruce: { nombre: 'Bruce, el Cancerbero', color: '#c9b8a8', fondo: '#2e2833' },
  };
  J.dialogo = {
    cola: [], n: 0, fin: null,
    // Un texto suelto es un pensamiento de Sir Jad. Para hablar: { q: 'reina', t: '...', al: funcion }.
    decir(lineas, fin) {
      this.cola = lineas.map(l => typeof l === 'string' ? { q: 'jad', t: l, pensar: true } : l);
      this.n = 0;
      this.fin = fin || null;
    },
    get activo() { return this.cola.length > 0; },
    actualizar(dt) {
      const l = this.cola[0];
      if (!l.visto) { l.visto = true; if (l.al) l.al(); }
      if (this.n < l.t.length) {
        const antes = Math.floor(this.n);
        this.n = Math.min(l.t.length, this.n + dt * 48);
        if (Math.floor(this.n) > antes && antes % 3 === 0) J.audio.sfx('texto');
      }
      if (!J.input.avanzar()) return;
      if (this.n < l.t.length) { this.n = l.t.length; return; }
      this.cola.shift();
      this.n = 0;
      if (!this.cola.length) { const f = this.fin; this.fin = null; if (f) f(); }
    },
    dibujar(c) {
      if (!this.activo) return;
      const l = this.cola[0], P = QUIEN[l.q] || QUIEN.jad;
      const x = 130, y = 14, w = 800, h = 128;   // arriba: los personajes están abajo
      J.rect(c, x, y, w, h, 18, 'rgba(22,16,36,.94)');
      J.borde(c, x, y, w, h, 18, P.color, 3);
      c.save();
      c.beginPath(); c.arc(x + 64, y + 64, 46, 0, 6.2832); c.clip();
      c.fillStyle = P.fondo; c.fillRect(x, y, 130, h);
      J.dibujos.retrato(c, l.q, x + 64, y + 70);
      c.restore();
      c.strokeStyle = P.color; c.lineWidth = 3; c.beginPath(); c.arc(x + 64, y + 64, 46, 0, 6.2832); c.stroke();
      const rotulo = l.pensar ? '  ·  pensando' : '', est = { tam: 15, negrita: true, color: P.color, alin: 'left' };
      if (l.q === 'jad' && J.chanturria) {               // título de honor: se tacha «Sir» y pasa a ser «Chanturria Jad»
        if (J.chanturria < 0) J.chanturria = J.reloj;
        const k = J.limitar((J.reloj - J.chanturria) / 0.5, 0, 1), lx = x + 128, ly = y + 22;
        c.font = `bold 15px ${J.FUENTE}`;
        const wSir = c.measureText('Sir').width, wEsp = c.measureText('Sir ').width;
        J.texto(c, 'Sir', lx, ly, Object.assign({}, est, { color: 'rgba(240,147,125,.7)' }));
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx - 2, ly + 1.5); c.lineTo(lx - 2 + (wSir + 4) * k, ly - 1.5); c.stroke();
        J.texto(c, (k >= 1 ? 'Chanturria ' : '') + 'Jad' + rotulo, lx + wEsp + 4, ly, est);
      } else J.texto(c, P.nombre + rotulo, x + 128, y + 22, est);
      c.font = `${l.pensar ? 'italic ' : ''}19px ${J.FUENTE}`;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = l.pensar ? '#e6dcff' : '#ffffff';
      let quedan = Math.floor(this.n);
      J.envolver(c, l.t, w - 160).forEach((s, i) => {
        if (quedan > 0) c.fillText(s.slice(0, quedan), x + 128, y + 50 + i * 24);
        quedan -= s.length + 1;
      });
      if (this.n >= l.t.length && Math.sin(J.reloj * 7) > -0.3) J.texto(c, 'Espacio ▸', x + w - 52, y + h - 16, { tam: 12, color: P.color });
    },
  };

  // ---------- Cartel y sacudida ----------
  let cartel = null, sacudida = { m: 0, t: 0 };
  J.cartel = (titulo, sub, dur = 4) => { cartel = { titulo, sub, t: 0, dur }; };
  J.sacudir = (m, t) => { sacudida = { m, t }; };
  J.desvio = () => sacudida.t > 0 ? { x: J.azar(-1, 1) * sacudida.m, y: J.azar(-1, 1) * sacudida.m } : { x: 0, y: 0 };

  // ---------- Física ----------
  // Cuerpos y sólidos son rectángulos {x, y, w, h}. Un sólido «unaVia» solo frena al caer sobre él.
  J.mover = (b, solidos, dt) => {
    b.x += b.vx * dt;
    for (const s of solidos) {
      if (s.unaVia || !J.solapan(b, s)) continue;
      if (b.vx > 0) b.x = s.x - b.w; else if (b.vx < 0) b.x = s.x + s.w;
      b.vx = 0;
    }
    const baseAntes = b.y + b.h;
    b.y += b.vy * dt;
    b.enSuelo = false;
    b.suelo = null;
    for (const s of solidos) {
      if (!J.solapan(b, s)) continue;
      if (s.unaVia) {
        if (b.vy >= 0 && baseAntes <= s.y + 8) { b.y = s.y - b.h; b.vy = 0; b.enSuelo = true; b.suelo = s; }
      } else if (b.vy > 0) { b.y = s.y - b.h; b.vy = 0; b.enSuelo = true; b.suelo = s; }
      else if (b.vy < 0) { b.y = s.y + s.h; b.vy = 0; }
    }
  };

  // ---------- Jugador ----------
  J.crearJugador = (x, y) => ({ x, y, w: 24, h: 48, vx: 0, vy: 0, mira: 1, enSuelo: false, suelo: null, coyote: 0, buffer: 0, invuln: 0, fase: 0, ataque: 0, enfriar: 0, ang: 0, toalla: false, congelado: false });
  J.actualizarJugador = (p, solidos, dt, limites) => {
    p.invuln = Math.max(0, p.invuln - dt);
    let dir = 0;
    if (!p.congelado) { if (J.input.izq()) dir--; if (J.input.der()) dir++; }
    p.vx += J.limitar(dir * 230 - p.vx, -2600 * dt, 2600 * dt);
    if (dir) p.mira = dir;
    p.coyote = p.enSuelo ? 0.1 : p.coyote - dt;
    p.buffer = !p.congelado && J.input.salto() ? 0.12 : p.buffer - dt;
    if (p.buffer > 0 && p.coyote > 0) { p.vy = -640; p.buffer = 0; p.coyote = 0; p.saltando = true; J.audio.sfx('salto'); }
    if (p.saltando && p.vy < -220 && !J.input.saltoMantenido()) p.vy = -220;
    if (p.vy >= 0) p.saltando = false;
    p.vy = Math.min(p.vy + 1900 * dt, 900);
    if (p.suelo && p.suelo.dx !== undefined) { p.x += p.suelo.dx; p.y += p.suelo.dy; }
    J.mover(p, solidos, dt);
    if (limites) p.x = J.limitar(p.x, limites[0], limites[1] - p.w);
    if (p.enSuelo && Math.abs(p.vx) > 25) p.fase += dt * 13;
  };
  J.herir = (p, desdeX) => {
    if (p.invuln > 0) return false;
    J.vidas--;
    p.invuln = 1.6;
    p.vy = -360;
    p.vx = (p.x + p.w / 2 < desdeX ? -1 : 1) * 260;
    p.saltando = false;
    J.audio.sfx('daño');
    J.sacudir(6, 0.25);
    J.fx.rafaga(p.x + 12, p.y + 20, 8, { tipo: 'estrella', color: '#ffd95a', tam: 6, vida: 0.6 });
    return true;
  };
  J.seguir = (cam, objetivo, ancho, dt) => { cam.x += (J.limitar(objetivo - J.W / 2, 0, ancho - J.W) - cam.x) * Math.min(1, dt * 8); };

  // ---------- Interfaz común ----------
  J.hudVidas = c => {
    for (let i = 0; i < 3; i++) {
      J.corazon(c, 34 + i * 36, 34, 13, 'rgba(20,14,32,.8)');
      J.corazon(c, 34 + i * 36, 34, 10.5, i < J.vidas ? '#ff5a7a' : '#5a4f66');
    }
  };
  J.tecla = (c, x, y, letra) => {
    const b = Math.sin(J.reloj * 6) * 3;
    J.rect(c, x - 14, y - 14 + b, 28, 28, 7, 'rgba(20,14,32,.9)');
    J.rect(c, x - 12, y - 13 + b, 24, 23, 6, '#fff');
    J.texto(c, letra, x, y - 1 + b, { tam: 15, negrita: true, color: '#221a33' });
  };
  J.pista = (c, x, y, texto) => {
    c.font = `15px ${J.FUENTE}`;
    const w = c.measureText(texto).width + 24;
    J.rect(c, x - w / 2, y - 15, w, 30, 15, 'rgba(22,16,36,.72)');
    J.texto(c, texto, x, y, { tam: 15, color: '#fff' });
  };

  // ---------- Escenas y bucle ----------
  let escena = { actualizar() {}, dibujar() {} }, pendiente = null, velo = 1;
  // Recibe una función que crea la escena; cambia con un fundido a negro.
  J.irA = fabrica => { if (!pendiente) pendiente = fabrica; };
  J.escena = () => escena;

  function paso(dt) {
    J.reloj += dt;
    if (pendiente) {
      velo += dt / 0.4;
      if (velo >= 1) {
        velo = 1;
        J.dialogo.cola = []; J.dialogo.fin = null; J.fx.l = []; cartel = null; sacudida.t = 0;
        escena = pendiente();
        pendiente = null;
      }
    } else {
      velo = Math.max(0, velo - dt / 0.4);
      const enDialogo = J.dialogo.activo;
      if (enDialogo) J.dialogo.actualizar(dt);
      escena.actualizar(dt, enDialogo);
    }
    J.fx.actualizar(dt);
    cine = J.limitar(cine + (J.dialogo.activo || escena.cine ? dt : -dt) / 0.35, 0, 1);
    if (cartel && (cartel.t += dt) > cartel.dur) cartel = null;
    sacudida.t -= dt;
    J.input.limpiar();
  }

  // Las cinemáticas (diálogos y escenas con «cine: true») achican la imagen con dos franjas negras.
  const FRANJA = 58;
  let cine = 0;
  function dibujar() {
    const c = ctx;
    c.setTransform(lienzo.width / J.W, 0, 0, lienzo.height / J.H, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = '#08060e';
    c.fillRect(0, 0, J.W, J.H);
    escena.dibujar(c);
    if (cine > 0) {                                           // franjas de cine en las cinemáticas
      const h = FRANJA * cine * cine * (3 - 2 * cine);
      c.fillStyle = '#08060e'; c.fillRect(0, 0, J.W, h); c.fillRect(0, J.H - h, J.W, h);
    }
    if (cartel) {
      const a = J.limitar(Math.min(cartel.t / 0.3, (cartel.dur - cartel.t) / 0.4), 0, 1), y = (J.dialogo.activo ? 156 : 86) - (1 - a) * 20;
      c.font = `bold 20px ${J.FUENTE}`;
      let w = c.measureText(cartel.titulo).width;
      c.font = `14px ${J.FUENTE}`;
      w = Math.max(w, c.measureText(cartel.sub || '').width, 220) + 56;
      c.globalAlpha = a;
      J.rect(c, 480 - w / 2, y, w, cartel.sub ? 66 : 44, 14, 'rgba(22,16,36,.92)');
      J.borde(c, 480 - w / 2, y, w, cartel.sub ? 66 : 44, 14, '#f5c842', 2);
      J.texto(c, cartel.titulo, 480, y + 22, { tam: 20, negrita: true, color: '#ffd95a' });
      if (cartel.sub) J.texto(c, cartel.sub, 480, y + 47, { tam: 14, color: '#fff' });
      c.globalAlpha = 1;
    }
    J.dialogo.dibujar(c);
    if (velo > 0) { c.fillStyle = `rgba(8,6,14,${velo})`; c.fillRect(0, 0, J.W, J.H); }
    if (J.audio.mudo) J.texto(c, 'Sonido apagado (M)', J.W - 12, J.H - 12, { tam: 11, color: 'rgba(255,255,255,.6)', alin: 'right' });
  }

  let ultimo = 0;
  function cuadro(ms) {
    paso(Math.min(0.05, Math.max(0, (ms - ultimo) / 1000)));
    ultimo = ms;
    dibujar();
    requestAnimationFrame(cuadro);
  }
  J.arrancar = () => requestAnimationFrame(ms => { ultimo = ms; requestAnimationFrame(cuadro); });
  // Para pruebas: avanza n cuadros a mano.
  J.paso = (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) paso(dt); dibujar(); };
})();
