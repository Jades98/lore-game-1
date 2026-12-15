'use strict';
// Nivel 3 — El castillo: echar a los invitados a toallazos y vencer al mosquito gigante.
J.nivel3 = (op = {}) => {
  const D = J.dibujos, S = J.SUELO, R = J.rect;
  const ANCHO = 2180, CASA = 900, PUERTA = 2080, SILLON = 1095;
  J.vidas = 3;
  J.chanturria = J.chanturria || 1e-9;   // título ya ganado (también al entrar por atajo)

  const solidos = [{ x: -200, y: S, w: ANCHO + 400, h: 200 }];
  const FRASES = ['bla, bla, bla', 'jajaja', '¿hay hielo?', '¿y la torta?', '¡qué linda casa!', '¿quién trajo fernet?', 'yo me quedo un ratito más'];
  const DESPEDIDAS = ['¡Ya me iba!', '¡Gracias por todo!', '¡Chau, chau!', '¡Riquísima la torta!', '¡Nos vemooos!', '¡Me llevo un táper!'];

  // llegada → echar → vacia → alPatio → jefe → victoria → reina
  let fase = op.jefe ? 'alPatio' : 'llegada', t = 0, tf = 0, toallaVuelo = 0;
  const p = J.crearJugador(op.jefe ? 760 : 130, S - 48);
  p.toalla = !!op.jefe;
  const cam = { x: 0 };
  const perro = { x: op.jefe ? SILLON : 220, fase: 0, dormido: !!op.jefe };
  const invitados = op.jefe ? [] : [230, 400, 580, 760, 1010, 1250, 1400, 1620, 1790, 1930].map((x, n) => ({
    x, y: S, n, casa: x, destino: x, mira: n % 2 ? 1 : -1, fase: 0, espera: J.azar(0.5, 2.5), estado: 'pasea', vx: 0, vy: 0, rot: 0, frase: null, tfrase: 0,
  }));
  const VIDA_M = 10;
  const m = { x: 480, y: -120, hp: VIDA_M, estado: 'oculto', tt: 0, tm: 0, obj: null, golpes: 0, flash: 0, rot: 0, vx: 0, vy: 0, mira: 1, barrida: false, vuelta: false };
  const RASANTE = S - 30;   // altura de la embestida de costado: hay que saltarla
  const reina = { x: -50, fase: 0 };
  const quedan = () => invitados.filter(g => g.estado === 'pasea').length;

  if (!op.jefe) J.dialogo.decir(['Llegamos al castillo de la Reina justo a tiempo. Gracias, Bruce.', 'Hay... bastante gente. Vamos al cuarto de trono.']);

  function distSegmento(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, k = J.limitar(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(px - ax - dx * k, py - ay - dy * k);
  }

  function atacar(ang) {
    p.ataque = 0.22; p.enfriar = 0.38; p.ang = ang; p.mira = Math.cos(ang) >= 0 ? 1 : -1;
    J.audio.sfx('latigo');
    const ax = p.x + 12, ay = p.y + 20, bx = ax + Math.cos(ang) * 88, by = ay + Math.sin(ang) * 88;
    for (const g of invitados) {
      if (g.estado !== 'pasea' || distSegmento(g.x, g.y - 28, ax, ay, bx, by) > 30) continue;
      g.estado = 'vuela'; g.vx = (g.x >= ax ? 1 : -1) * J.azar(480, 640); g.vy = -J.azar(560, 700); g.frase = null;
      J.audio.sfx('golpe'); J.sacudir(3, 0.12);
      J.fx.texto(g.x, g.y - 70, '¡PAF!', { tam: 24, color: '#ffd95a' });
      J.fx.texto(g.x, g.y - 96, J.elegir(DESPEDIDAS), { tam: 14, vida: 1.8 });
      J.fx.rafaga(g.x, g.y - 30, 6, { tipo: 'estrella', color: '#fff', tam: 5, vida: 0.5 });
      if (!quedan()) { fase = 'vacia'; J.audio.sfx('fanfarria'); J.cartel('¡Casa vacía!', 'Volvé a la puerta del cuarto de trono'); }
    }
    if (['vuela', 'baja', 'apunta', 'pica', 'clavado'].includes(m.estado) && m.flash <= 0 && distSegmento(m.x, m.y, ax, ay, bx, by) < 44) {
      m.hp--; m.flash = 0.3; m.golpes++;
      J.audio.sfx('golpe'); J.sacudir(4, 0.15);
      J.fx.texto(m.x, m.y - 40, '¡PAF!', { tam: 24, color: '#ffd95a' });
      J.fx.rafaga(m.x, m.y, 8, { tipo: 'estrella', color: '#fff', tam: 6, vida: 0.5 });
      if (m.hp === VIDA_M / 2) J.fx.texto(m.x, m.y - 70, '¡Se enojó!', { tam: 18, color: '#ff6b5a', vida: 1.6 });
      if (m.hp <= 0) { m.estado = 'derrotado'; m.vx = p.mira * 380; m.vy = -760; J.audio.sfx('zum'); }
    }
  }

  function puerta() {
    const R_ = t => ({ q: 'reina', t });
    if (fase === 'llegada') {
      J.dialogo.decir([R_('Jadi, amor... perdón que te moleste. ¿Me hacés un favorcito?'), R_('Necesito que eches a todos, porfi. Quiero un poquito de paz y privacidad.'), R_('Tomá, usá esto. Es la toalla buena, eh. No me la arruines.'), 'Una toalla. Contra diez invitados. Bueno.'], () => {
        fase = 'echar'; p.toalla = true; toallaVuelo = 0.8;
        J.audio.sfx('fanfarria');
        J.cartel('Nueva acción: ¡Toallazo!', 'Click para chicotear la toalla hacia donde apuntes (o tecla F)', 7);
      });
    } else if (fase === 'echar') J.dialogo.decir([R_('Gordi... todavía escucho gente. ¿Los estás echando o te quedaste charlando?')]);
    else if (fase === 'vacia') J.dialogo.decir([R_('¡Ay, gracias, gordi! Perdón por el lío.'), R_('Pero... «todos» te incluye a vos, eh.'), R_('Andá al patio y esperame ahí, porfi. Ya voy.'), 'Ah. Yo también. Entendido.'], () => { fase = 'alPatio'; });
    else if (fase === 'alPatio') J.dialogo.decir([R_('Al patio, gordi, porfi. Ya voy, ya voy.')]);
  }

  function actualizarInvitados(dt) {
    for (const g of invitados) {
      if (g.estado === 'vuela') {
        g.x += g.vx * dt; g.y += g.vy * dt; g.vy += 500 * dt; g.rot += dt * 14;
        if (g.y < -120 || g.y > 700 || g.x < cam.x - 120 || g.x > cam.x + J.W + 120) g.estado = 'fuera';
        continue;
      }
      if (g.estado !== 'pasea') continue;
      if (g.frase && (g.tfrase -= dt) <= 0) g.frase = null;
      if (!g.frase && Math.random() < dt * 0.12) { g.frase = J.elegir(FRASES); g.tfrase = 2; }
      if (g.espera > 0) { g.espera -= dt; g.andando = false; continue; }
      const dx = g.destino - g.x;
      if (Math.abs(dx) < 3) {
        g.espera = J.azar(1, 3);
        g.destino = J.limitar(g.casa + J.azar(-70, 70), g.casa < CASA ? 60 : CASA + 60, g.casa < CASA ? CASA - 60 : 1970);
      } else { g.mira = Math.sign(dx); g.x += g.mira * 45 * dt; g.fase += dt * 8; g.andando = true; }
    }
  }

  function actualizarMosquito(dt) {
    const px = p.x + 12;
    m.tt -= dt; m.tm += dt; m.flash = Math.max(0, m.flash - dt);
    if (m.estado === 'entra') {
      m.y += (232 - m.y) * Math.min(1, dt * 2.5);        // baja hasta quedar a la vista, por debajo del cuadro de diálogo
      if (m.y > 218) {                                   // ya se lo ve: recién ahí Sir Jad lo comenta
        m.estado = 'presenta';
        J.dialogo.decir(['Un mosquito gigante. Ya sé, ya sé: parece demasiado.', 'Pero van a ver que vale la pena.'], () => {
          m.estado = 'vuela'; m.tt = 1.6;
          J.cartel('Mosquito Gigante', 'Esquivá las picadas, saltá las embestidas y dale con la toalla cuando quede clavado', 7);
        });
      }
    } else if (m.estado === 'vuela') {
      const tx = J.limitar(px + Math.sin(m.tm * 1.1) * 220, 70, 880), ty = 150 + Math.sin(m.tm * 2.7) * 35;
      m.x += (tx - m.x) * Math.min(1, dt * 2.2); m.y += (ty - m.y) * Math.min(1, dt * 3);
      m.mira = px > m.x ? 1 : -1; m.rot = 0;
      if (m.tt <= 0) {
        m.barrida = Math.random() < (m.barrida ? 0.3 : 0.65);          // alterna, sin ser del todo previsible
        if (m.barrida) { m.estado = 'baja'; m.obj = { x: px > 480 ? 60 : 900, y: RASANTE }; }   // baja al costado más lejano
        else { m.estado = 'apunta'; m.tt = m.hp <= VIDA_M / 2 ? 0.36 : 0.45; m.obj = { x: J.limitar(px, 50, 900), y: S - 34 }; }
      }
    } else if (m.estado === 'baja') {
      const dx = m.obj.x - m.x, dy = m.obj.y - m.y, dist = Math.hypot(dx, dy), avance = 560 * dt;
      m.mira = m.obj.x < 480 ? 1 : -1; m.rot = 0;
      if (dist <= avance) { m.x = m.obj.x; m.y = m.obj.y; m.estado = 'apunta'; m.tt = 0.5; m.obj = { x: m.x < 480 ? 900 : 60, y: RASANTE }; }
      else { m.x += dx / dist * avance; m.y += dy / dist * avance; }
    } else if (m.estado === 'apunta') {
      m.mira = m.obj.x > m.x ? 1 : -1; m.rot = m.mira * (m.barrida ? -0.27 : 0.5);
      if (m.tt <= 0) { m.estado = 'pica'; J.audio.sfx('zum'); }
    } else if (m.estado === 'pica') {
      const dx = m.obj.x - m.x, dy = m.obj.y - m.y, dist = Math.hypot(dx, dy), avance = 760 * dt;
      if (dist <= avance && m.barrida && !m.vuelta && m.hp <= VIDA_M / 2) {      // enojado: la embestida es de ida y vuelta
        m.x = m.obj.x; m.vuelta = true; m.estado = 'apunta'; m.tt = 0.35; m.obj = { x: m.x < 480 ? 900 : 60, y: RASANTE };
      } else if (dist <= avance) {
        m.x = m.obj.x; m.y = m.obj.y; m.estado = 'clavado'; m.tt = 1.5; m.golpes = 0; m.vuelta = false;
        J.sacudir(5, 0.2); J.fx.rafaga(m.x, S - 4, 8, { color: '#6b8f5a', tam: 5, vida: 0.5 });
      } else { m.x += dx / dist * avance; m.y += dy / dist * avance; }
      if (J.solapan(p, { x: m.x - 30, y: m.y - 22, w: 60, h: 44 })) J.herir(p, m.x);
    } else if (m.estado === 'clavado') {
      if (m.tt <= 0 || m.golpes >= 2) { m.estado = 'vuela'; m.tt = 1.5; }
    } else if (m.estado === 'derrotado') {
      m.x += m.vx * dt; m.y += m.vy * dt; m.rot += dt * 16;
      if (m.y < -160) {
        m.estado = 'oculto'; fase = 'victoria'; tf = 0;
        J.fx.rafaga(m.x, 30, 10, { tipo: 'estrella', color: '#fff6c9', tam: 8, vida: 1 });
        J.audio.sfx('fanfarria'); J.cartel('¡Mosquito derrotado!', 'Paz en el castillo');
      }
    }
  }

  // ---------- Dibujo del escenario ----------
  function luces(c, x1, x2, y, caida) {
    c.strokeStyle = D.OUT; c.lineWidth = 2; c.beginPath();
    for (let x = x1; x <= x2; x += 10) { const k = (x - x1) / (x2 - x1), yy = y + Math.sin(k * Math.PI) * caida; x === x1 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
    c.stroke();
    for (let x = x1 + 20; x < x2; x += 44) {
      const k = (x - x1) / (x2 - x1), yy = y + Math.sin(k * Math.PI) * caida + 5, a = 0.2 + 0.08 * Math.sin(t * 3 + x);
      D.circ(c, x, yy, 9.5, `rgba(255,214,120,${a + 0.12})`); D.circ(c, x, yy, 4.2, '#fff0bd'); D.circ(c, x, yy - 4, 1.8, '#2b2233');
    }
  }
  // Muebles: color plano con línea de tinta, más fina que la silueta de los personajes.
  const SUAVE = D.OUT, NOCHE = '#232a62';
  const mueble = (c, x, y, w, h, r, col) => { R(c, x, y, w, h, r, col); J.borde(c, x, y, w, h, r, SUAVE, 1.5); };
  function arbol(c, x, r) {
    D.pieza(c, '#3a2430', k => { k.moveTo(x - 14, S); k.quadraticCurveTo(x - 7, 310, x - 11, 200); k.lineTo(x + 11, 200); k.quadraticCurveTo(x + 7, 310, x + 15, S); k.closePath(); }, 2);
    D.union(c, '#2f6044', [D.fC(x, 168, r), D.fC(x - r * 0.68, 200, r * 0.7), D.fC(x + r * 0.68, 196, r * 0.72), D.fC(x - r * 0.35, 128, r * 0.6), D.fC(x + r * 0.42, 134, r * 0.56)], 2);
    for (const [dx, dy, k] of [[-0.3, 140, 0.44], [0.5, 182, 0.36], [-0.62, 196, 0.3]]) D.circ(c, x + dx * r, dy, r * k, '#44855a');
  }

  function escenario(c) {
    c.fillStyle = NOCHE; c.fillRect(cam.x, 0, J.W, J.H);
    for (let i = 0; i < 46; i++) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 1.5 + i); D.circ(c, (i * 197.3) % 1000, (i * 91.7) % 300, 1 + (i % 3) * 0.5, '#fbf3d6'); }
    c.globalAlpha = 1;
    D.circ(c, 760, 84, 52, '#343c80'); D.circ(c, 760, 84, 32, '#fbf0c0'); D.circ(c, 774, 74, 27, '#343c80');           // luna
    // casas vecinas a lo lejos, en silueta
    for (let i = 0; i < 6; i++) {
      const x = -30 + i * 170, w = 120 + (i * 37) % 40, h = 110 + (i * 53) % 70;
      R(c, x, S - h, w, h, 0, '#141636'); D.poli(c, [x - 8, S - h, x + w / 2, S - h - 34, x + w + 8, S - h], '#141636');
      for (let k = 0; k < 3; k++) if ((i + k) % 2) R(c, x + 16 + k * 34, S - h + 22, 16, 20, 0, '#f3c84a');
    }
    // patio
    arbol(c, 110, 70); arbol(c, 640, 60);
    for (let x = 250, i = 0; x < CASA - 20; x += 34, i++) D.pieza(c, i % 2 ? '#7a4a34' : '#693d2b', D.fP([x, S, x, S - 62, x + 12, S - 77, x + 24, S - 62, x + 24, S]), 1.5);   // cerco
    c.fillStyle = D.OUT; c.fillRect(246, S - 49, CASA - 262, 8); c.fillRect(246, S - 23, CASA - 262, 8);
    c.fillStyle = '#56301f'; c.fillRect(246, S - 47.6, CASA - 262, 5.2); c.fillRect(246, S - 21.6, CASA - 262, 5.2);
    for (const [x, r] of [[262, 22], [300, 16], [386, 18], [560, 20], [596, 15], [742, 19]]) { D.pieza(c, '#2f6044', D.fC(x, S - 6, r), 1.8); D.circ(c, x - r * 0.3, S - 10, r * 0.5, '#44855a'); }
    for (const [x, col] of [[268, '#f08aa0'], [296, '#f3c84a'], [392, '#f08aa0'], [566, '#c9a8ff'], [740, '#f3c84a']]) D.circ(c, x, S - 16, 2.8, col);
    luces(c, 0, 470, 120, 34); luces(c, 470, CASA, 126, 30);
    mueble(c, 426, S - 48, 98, 9, 0, '#b9702c'); mueble(c, 436, S - 39, 7, 39, 0, '#7a4a34'); mueble(c, 507, S - 39, 7, 39, 0, '#7a4a34');
    mueble(c, 446, S - 65, 11, 17, 1, '#f08aa0'); mueble(c, 468, S - 60, 24, 12, 3, '#fbf3d6'); mueble(c, 498, S - 65, 11, 17, 1, '#3f8a9a'); D.circ(c, 480, S - 62, 3, '#c8452f');
    D.resplandor(c, 826, S - 26, 70, 'rgba(255,214,120,.5)');
    mueble(c, 812, S - 44, 28, 40, 1, '#fbf3d6'); R(c, 818, S - 36, 16, 26, 0, '#f3c84a'); D.pieza(c, '#d9762f', D.fP([806, S - 43, 826, S - 61, 846, S - 43]), 1.5);
    R(c, cam.x, S, CASA - cam.x, 80, 0, '#2a1c26'); c.fillStyle = '#3f7d55'; c.fillRect(cam.x, S, CASA - cam.x, 11);
    for (let x = 14; x < CASA; x += 23) D.poli(c, [x, S + 1, x + 3 + (x % 5), S - 6 - (x % 4), x + 7, S + 1], x % 2 ? '#56a06c' : '#3f7d55');
    c.fillStyle = D.OUT; c.fillRect(cam.x, S + 10, CASA - cam.x, 1.8);
    for (let x = 40; x < CASA; x += 90) D.linea(c, [x + (x % 3) * 9, S + 28 + (x % 4) * 6, x + 14 + (x % 3) * 9, S + 26 + (x % 4) * 6], '#4a2f3a', 2.4);
    // casa: monoambiente
    c.fillStyle = '#f3e4ae'; c.fillRect(CASA, 44, ANCHO - CASA + 40, S - 44);
    c.fillStyle = '#e3c57c'; c.fillRect(CASA, 360, ANCHO - CASA + 40, S - 360);                // friso
    c.fillStyle = '#c9a552'; for (let x = CASA + 46; x < 1990; x += 92) c.fillRect(x, 366, 2, S - 372);
    c.fillStyle = '#b9702c'; c.fillRect(CASA, 354, ANCHO - CASA + 40, 7); c.fillStyle = D.OUT; c.fillRect(CASA, 352.6, ANCHO - CASA + 40, 1.8); c.fillRect(CASA, 360.4, ANCHO - CASA + 40, 1.8);
    c.fillStyle = '#8a5230'; c.fillRect(CASA, S - 9, ANCHO - CASA + 40, 9);
    for (let x = CASA, i = 0; x < ANCHO + 40; x += 90, i++) { c.fillStyle = i % 2 ? '#b97f48' : '#ad7340'; c.fillRect(x, S, 90, 80); c.fillStyle = '#5e3520'; c.fillRect(x, S, 2, 80); }
    c.fillStyle = D.OUT; c.fillRect(CASA, S - 1, ANCHO - CASA + 40, 2.6); c.fillRect(CASA, S - 10.4, ANCHO - CASA + 40, 1.6);
    mueble(c, CASA - 18, 20, ANCHO - CASA + 70, 26, 0, '#3a2430');                             // viga del techo
    mueble(c, CASA - 10, 44, 20, S - 44 - 100, 0, '#c9a552');                                  // pared con abertura al patio
    // ventana con cortinas
    mueble(c, 1226, 126, 118, 128, 0, '#fbf3d6'); mueble(c, 1238, 138, 94, 104, 0, NOCHE);
    for (let i = 0; i < 7; i++) D.circ(c, 1246 + (i * 37) % 80, 148 + (i * 53) % 84, 1.2, '#fbf3d6');
    D.circ(c, 1302, 170, 12, '#fbf0c0'); R(c, 1282, 138, 5, 104, 0, D.OUT); R(c, 1238, 188, 94, 5, 0, D.OUT);
    mueble(c, 1214, 118, 142, 8, 0, '#b9702c');
    for (const [x, d] of [[1218, 1], [1352, -1]]) { D.pieza(c, '#c8452f', k => { k.moveTo(x, 124); k.lineTo(x + d * 30, 124); k.quadraticCurveTo(x + d * 26, 190, x + d * 8, 236); k.lineTo(x, 262); k.closePath(); }, 1.2); D.curva(c, x + d * 14, 126, x + d * 14, 190, x + d * 4, 244, 'rgba(150,50,50,.3)', 2); }
    luces(c, CASA + 20, 1990, 62, 22);
    mueble(c, 1700, 150, 70, 60, 4, '#8a5a3a'); R(c, 1706, 156, 58, 48, 2, '#fff6ea'); J.corazon(c, 1735, 180, 12, '#ff5a7a');
    mueble(c, 1800, 186, 44, 52, 4, '#8a5a3a'); R(c, 1805, 191, 34, 42, 2, '#dff0ea'); D.circ(c, 1822, 208, 8, '#f2b04f'); D.poli(c, [1805, 233, 1816, 218, 1826, 226, 1839, 214, 1839, 233], '#7cc4a4');
    D.elip(c, 1700, S + 7, 174, 13, '#b85f66'); D.elip(c, 1700, S + 7, 160, 10.5, '#cf7880'); D.elip(c, 1700, S + 7, 120, 7, '#dc8f93');           // alfombra
    // sillón gris
    mueble(c, 1004, S - 98, 184, 72, 14, '#4f6f78');
    mueble(c, 1010, S - 54, 86, 26, 8, '#7fa9ae'); mueble(c, 1096, S - 54, 86, 26, 8, '#7fa9ae');
    mueble(c, 992, S - 34, 208, 24, 7, '#6a929a'); mueble(c, 984, S - 74, 24, 64, 9, '#5d838c'); mueble(c, 1184, S - 74, 24, 64, 9, '#5d838c');
    R(c, 1000, S - 11, 9, 11, 2, '#6b4226'); R(c, 1183, S - 11, 9, 11, 2, '#6b4226');
    mueble(c, 1150, S - 80, 30, 26, 6, '#c8452f');
    // mesita y cajas
    mueble(c, 1226, S - 66, 64, 66, 4, '#9a6640'); mueble(c, 1232, S - 52, 52, 18, 3, '#7d5033'); D.circ(c, 1258, S - 43, 3, '#e0a92a'); mueble(c, 1232, S - 28, 52, 18, 3, '#7d5033'); D.circ(c, 1258, S - 19, 3, '#e0a92a');
    mueble(c, 1232, S - 104, 54, 38, 2, '#cfac7c'); D.poli(c, [1232, S - 104, 1222, S - 116, 1250, S - 110], '#b8935f'); R(c, 1254, S - 104, 8, 38, 0, 'rgba(255,240,210,.4)');
    mueble(c, 1240, S - 126, 40, 22, 2, '#dcbc8c'); R(c, 1256, S - 126, 7, 22, 0, 'rgba(255,240,210,.4)');
    // cocinita
    mueble(c, 1400, S - 84, 124, 84, 4, '#f0eadf'); mueble(c, 1394, S - 91, 136, 9, 3, '#9a6640');
    mueble(c, 1410, S - 70, 48, 58, 4, '#dcd4c5'); mueble(c, 1466, S - 70, 48, 58, 4, '#dcd4c5'); R(c, 1450, S - 48, 4, 14, 2, '#a59c8c'); R(c, 1470, S - 48, 4, 14, 2, '#a59c8c');
    mueble(c, 1422, S - 114, 26, 23, 7, '#de5852'); R(c, 1428, S - 119, 14, 6, 3, '#8a3532'); D.curva(c, 1448, S - 108, 1458, S - 104, 1448, S - 98, SUAVE, 2.5);
    mueble(c, 1396, 250, 132, 9, 3, '#9a6640'); mueble(c, 1410, 231, 15, 19, 3, '#7cc4a4'); mueble(c, 1432, 231, 15, 19, 3, '#f2b04f'); mueble(c, 1454, 236, 12, 14, 3, '#ef7f9a');
    D.union(c, '#3f8f5a', [D.fC(1499, 212, 13), D.fC(1489, 220, 8), D.fC(1509, 219, 8)], 1.2); D.circ(c, 1495, 208, 5, '#55a86f'); mueble(c, 1489, 226, 20, 24, 4, '#cf7650');
    // cama
    mueble(c, 1558, S - 124, 18, 124, 7, '#7a4c2c'); mueble(c, 1566, S - 40, 292, 40, 6, '#9a6640'); mueble(c, 1572, S - 66, 282, 30, 10, '#fffaf0');
    mueble(c, 1582, S - 84, 66, 25, 12, '#ffffff'); mueble(c, 1656, S - 72, 198, 38, 12, '#8fb8e0'); R(c, 1658, S - 71, 194, 9, 5, '#bcd8f2');
    for (let i = 0; i < 5; i++) J.corazon(c, 1680 + i * 38, S - 50 + (i % 2) * 6, 4, 'rgba(255,255,255,.4)');
    // fachada del cuarto de trono
    c.fillStyle = '#7fb9b0'; c.fillRect(1990, 44, ANCHO - 1990 + 40, S - 44);
    for (let x = 1990, i = 0; x < ANCHO + 40; x += 30, i++) for (let y = 44, k = 0; y < S; y += 30, k++) if ((i + k) % 2) { c.fillStyle = '#9bcec4'; c.fillRect(x, y, 30, Math.min(30, S - y)); }
    c.strokeStyle = '#4f8f88'; c.lineWidth = 1.6; c.beginPath();
    for (let x = 1990; x < ANCHO + 40; x += 30) { c.moveTo(x, 44); c.lineTo(x, S); }
    for (let y = 74; y < S; y += 30) { c.moveTo(1990, y); c.lineTo(ANCHO + 40, y); }
    c.stroke();
    mueble(c, 1982, 44, 10, S - 44, 0, '#c9a552');
    D.resplandor(c, PUERTA, S - 50, 130, 'rgba(255,236,160,.6)');
    D.pieza(c, '#8a5a3a', D.fR(PUERTA - 43, S - 134, 86, 134, [8, 8, 0, 0]), 1.6); D.pieza(c, '#fbf5ea', D.fR(PUERTA - 36, S - 127, 72, 127, [5, 5, 0, 0]), 1.4);
    J.borde(c, PUERTA - 26, S - 115, 52, 44, 3, '#e0d5c0', 2.5); J.borde(c, PUERTA - 26, S - 61, 52, 48, 3, '#e0d5c0', 2.5);
    D.pieza(c, '#f0b93a', D.fC(PUERTA + 26, S - 64, 4.2), 1.2);
    D.pieza(c, '#3a2530', D.fR(PUERTA - 62, S - 176, 124, 30, 8), 1.4); J.borde(c, PUERTA - 59, S - 173, 118, 24, 6, '#f5c842', 1.6);
    J.texto(c, 'CUARTO DE TRONO', PUERTA, S - 160, { tam: 11, negrita: true, color: '#ffd95a' });
    D.corona(c, PUERTA, S - 180, 1.5);
  }

  function dibujarToalla(c) {
    if (!p.toalla) return;
    const ax = p.x + 12, ay = p.y + 20;
    if (p.ataque <= 0) { D.icono(c, 'toalla', ax - p.mira * 9, p.y + 30, 0.55); return; }
    const k = 1 - p.ataque / 0.22, largo = 30 + Math.sin(k * Math.PI) * 58;
    c.save(); c.translate(ax, ay); c.rotate(p.ang);
    c.lineCap = 'round';
    for (const [col, w] of [['#fff', 9], ['#7fb6e6', 3]]) {
      c.strokeStyle = col; c.lineWidth = w;
      c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(largo * 0.5, -22 * (1 - k), largo, 0); c.stroke();
    }
    if (k > 0.3 && k < 0.8) J.estrella(c, largo + 4, 0, 11, '#ffd95a', k * 3);
    c.restore();
  }

  return {
    ref: { p, m, invitados, estado: () => fase },   // para pruebas
    actualizar(dt, enDialogo) {
      if (enDialogo) return;
      t += dt; tf += dt;
      toallaVuelo = Math.max(0, toallaVuelo - dt);
      const peleando = fase === 'jefe' || fase === 'victoria' || fase === 'reina';
      p.congelado = fase === 'reina';
      J.actualizarJugador(p, solidos, dt, peleando ? [0, 930] : [0, ANCHO - 20]);
      const cx = p.x + 12;

      p.ataque = Math.max(0, p.ataque - dt); p.enfriar = Math.max(0, p.enfriar - dt);
      if (p.toalla && p.enfriar <= 0 && !p.congelado) {
        if (J.input.mouse.click) atacar(Math.atan2(J.input.mouse.y - (p.y + 20), J.input.mouse.x + cam.x - cx));
        else if (J.input.golpe()) atacar(p.mira > 0 ? 0 : Math.PI);
      }
      if (!peleando && Math.abs(cx - PUERTA) < 60 && J.input.interactuar()) puerta();

      if (!perro.dormido) { perro.x += 150 * dt; perro.fase += dt * 14; if (perro.x >= SILLON) perro.dormido = true; }
      actualizarInvitados(dt);

      if (fase === 'alPatio' && cx < 640) {
        fase = 'jefe'; m.estado = 'entra'; m.x = 480; m.y = -120;
        J.dialogo.decir(['¿Y ese zumbido?']);
      }
      if (fase === 'jefe') {
        actualizarMosquito(dt);
        if (J.vidas <= 0) return J.irA(() => J.finDeVidas(() => J.nivel3({ jefe: true })));
      } else if (fase === 'victoria' && tf > 1.6) { fase = 'reina'; p.mira = -1; }
      else if (fase === 'reina') {
        const hasta = Math.max(40, Math.min(180, p.x - 70));
        if (reina.x < hasta) { reina.x += 95 * dt; reina.fase += dt * 9; }
        else if (!reina.hablo) {
          reina.hablo = true;
          J.dialogo.decir([{ q: 'reina', t: '¿Qué fue todo ese ruido? ¿Te estabas peleando con un mosquito?' }, { q: 'reina', t: 'Espero que no me hayas manchado la pared.' }, { q: 'reina', t: 'Bueno, gordi... ¿vamos a dormir?' }], () => J.irA(J.final));
        }
      }
      J.seguir(cam, peleando ? J.W / 2 : cx, ANCHO, dt);
    },

    dibujar(c) {
      const d = J.desvio();
      c.save(); c.translate(-cam.x + d.x, d.y);
      escenario(c);
      if (perro.dormido) D.bruceDormido(c, SILLON, S - 48);
      else D.bruce(c, perro.x, S, { corre: true, fase: perro.fase, estado: 'feliz' });
      if (!['jefe', 'victoria', 'reina'].includes(fase) && Math.abs(p.x + 12 - PUERTA) < 60) J.tecla(c, PUERTA, S - 210, 'E');
      for (const g of invitados) {
        if (g.estado === 'fuera') continue;
        D.invitado(c, g.x, g.y, { n: g.n, mira: g.mira, fase: g.fase, andando: g.andando, rot: g.estado === 'vuela' ? g.rot : 0 });
        if (g.frase) {
          c.font = `12px ${J.FUENTE}`;
          const w = c.measureText(g.frase).width + 16;
          R(c, g.x - w / 2, g.y - 92, w, 22, 9, 'rgba(255,255,255,.92)'); D.poli(c, [g.x - 5, g.y - 71, g.x + 5, g.y - 71, g.x, g.y - 64], 'rgba(255,255,255,.92)');
          J.texto(c, g.frase, g.x, g.y - 81, { tam: 12, color: '#2b2233' });
        }
      }
      if (fase === 'reina') D.reina(c, reina.x, S, { mira: 1, fase: reina.fase, andando: !reina.hablo });
      if (toallaVuelo > 0) { const k = 1 - toallaVuelo / 0.8; D.icono(c, 'toalla', PUERTA + (p.x + 12 - PUERTA) * k, S - 12 - Math.sin(k * Math.PI) * 60, 1.2); }
      const brazo = p.ataque > 0 ? Math.atan2(-p.mira * Math.cos(p.ang), Math.sin(p.ang)) : undefined;
      J.dibujarJugador(c, p, brazo === undefined ? {} : { brazo });
      dibujarToalla(c);
      if (m.estado !== 'oculto') {
        if (m.estado === 'apunta') {
          c.strokeStyle = 'rgba(255,70,70,.8)'; c.lineWidth = 2; c.setLineDash([8, 8]);
          c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.obj.x, m.obj.y); c.stroke(); c.setLineDash([]);
          if (m.barrida) { c.fillStyle = 'rgba(255,70,70,.22)'; c.fillRect(Math.min(m.x, m.obj.x), RASANTE - 22, Math.abs(m.obj.x - m.x), 44); }
          else D.elip(c, m.obj.x, S, 26, 6, 'rgba(255,70,70,.35)');
        }
        const clavado = m.estado === 'clavado' || m.estado === 'pica';
        D.mosquito(c, m.x + (m.estado === 'apunta' ? Math.sin(t * 60) * 2 : 0), m.y, { mira: m.mira, rot: m.estado === 'pica' && m.barrida ? m.mira * -0.27 : clavado ? m.mira * 0.75 : m.rot, flash: m.flash > 0, quieto: m.estado === 'clavado' });
      }
      J.fx.dibujar(c);
      c.restore();

      D.vineta(c);
      J.hudVidas(c);
      if (fase === 'echar') J.texto(c, `Invitados que faltan echar: ${quedan()}`, J.W / 2, 28, { tam: 17, negrita: true, borde: 'rgba(20,14,32,.9)' });
      if (fase === 'alPatio') J.texto(c, '◀ Al patio', 90, 280, { tam: 18, negrita: true, color: '#ffd95a', borde: 'rgba(20,14,32,.9)' });
      if (fase === 'jefe' && m.estado !== 'oculto') {
        J.texto(c, 'Mosquito Gigante', J.W / 2, 22, { tam: 15, negrita: true, borde: 'rgba(20,14,32,.9)' });
        R(c, J.W / 2 - 122, 34, 244, 16, 8, 'rgba(20,14,32,.85)');
        if (m.hp > 0) R(c, J.W / 2 - 120, 36, 240 * m.hp / VIDA_M, 12, 6, '#e23b3b');
      }
    },
  };
};
