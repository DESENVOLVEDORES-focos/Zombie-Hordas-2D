/**
 * SPRITES — CABEÇA E CABELO
 * ---------------------------------------------------------------------------
 * Três vistas da mesma cabeça (todas desenhadas em 2D):
 *   'topo'   — em pé / de bruços: couro cabeludo, orelhas, testa e ponta do nariz
 *   'rosto'  — de costas no chão: rosto morto, olhos leitosos, boca
 *   'perfil' — deitado de lado: orelha, olho, nariz, mandíbula
 * Referencial local da cabeça: +x aponta para a frente do rosto (em 'rosto',
 * +x aponta para o queixo).
 */

import { CONFIG } from '../personagem/configuracao.js';
import {
  Vec, PI, TAU, tracarSuave, criarRng, formaIrregular, manchas, ferida,
  amostrarMembro, poligonoDeAmostras, linhaTremida,
} from './primitivas.js';

const VIS = CONFIG.visual;

export function desenharCabeca(P, pose, sexo) {
  const h = pose.cabeca, c = P.ctx;
  c.save();
  c.translate(h.x, h.y);
  c.rotate(h.rot);
  if (h.espelho) c.scale(1, -1);
  if (h.vista === 'rosto') vistaRosto(P, h, sexo);
  else if (h.vista === 'perfil') vistaPerfil(P, h, sexo);
  else vistaTopo(P, h, sexo);
  c.restore();
}

/* ------------------------------ auxiliares ------------------------------ */

function orelha(P, x, y, rot, pele, rx = 1.3, ry = 1.95) {
  const c = P.ctx;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, TAU);
  P.preencher('pele', pele.sombra);
  P.detalhe((k) => {
    k.beginPath();
    k.ellipse(0.1, 0, rx * 0.55, ry * 0.6, 0, 0, TAU);
    k.fillStyle = 'rgba(40,18,22,0.45)';
    k.fill();
  });
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.55);
  c.restore();
}

function olhoMorto(P, x, y, s = 1, aberto = 1) {
  const c = P.ctx;
  c.beginPath();
  c.ellipse(x, y, 1.45 * s, 1.1 * s, 0, 0, TAU);
  P.preencher('pele', '#2c1a20');
  P.detalhe((k) => {
    k.beginPath();
    k.ellipse(x, y + 0.05, 0.98 * s, 0.78 * s * aberto, 0, 0, TAU);
    k.fillStyle = '#cdd0b4';
    k.fill();
    k.beginPath();
    k.arc(x + 0.1, y + 0.05, 0.36 * s, 0, TAU);
    k.fillStyle = '#4b5646';
    k.fill();
    k.strokeStyle = 'rgba(70,24,24,0.55)';
    k.lineWidth = 0.22;
    k.beginPath();
    k.moveTo(x - 0.8 * s, y);
    k.lineTo(x - 0.3 * s, y - 0.2);
    k.moveTo(x + 0.8 * s, y);
    k.lineTo(x + 0.3 * s, y + 0.3);
    k.stroke();
  });
}

function cabeloCapa(P, pts, sexo, rng, centro, raio) {
  const c = P.ctx, cab = VIS.cabelo[sexo];
  tracarSuave(c, pts);
  P.preencher('outro', cab.base);
  P.detalhe((k) => {
    tracarSuave(k, pts);
    k.clip();
    tracarSuave(k, pts);
    k.lineWidth = 3.2;
    k.strokeStyle = 'rgba(0,0,0,0.42)';
    k.stroke();
    // fios (escuros e claros) saindo do redemoinho
    k.lineCap = 'round';
    for (let i = 0; i < 34; i++) {
      const a = rng() * TAU, r0 = 0.8 + rng() * 1.5, r1 = r0 + 1.6 + rng() * 2.6;
      k.strokeStyle = i % 3 ? 'rgba(10,6,4,0.55)' : cab.claro;
      k.globalAlpha = i % 3 ? 1 : 0.55;
      k.lineWidth = 0.32;
      k.beginPath();
      k.moveTo(centro[0] + Math.cos(a) * r0, centro[1] + Math.sin(a) * r0 * 0.95);
      k.quadraticCurveTo(
        centro[0] + Math.cos(a + 0.35) * (r0 + r1) * 0.5,
        centro[1] + Math.sin(a + 0.35) * (r0 + r1) * 0.5,
        centro[0] + Math.cos(a + 0.2) * r1 * 1.1,
        centro[1] + Math.sin(a + 0.2) * r1 * 1.05,
      );
      k.stroke();
    }
    k.globalAlpha = 1;
  });
  tracarSuave(c, pts);
  P.tracar('outro', cab.escuro, 0.7);
}

/* -------------------------------- vista TOPO -------------------------------- */

function vistaTopo(P, h, sexo) {
  const c = P.ctx, pele = VIS.pele[sexo], cab = VIS.cabelo[sexo];
  const rng = criarRng(sexo === 'feminino' ? 61 : 43);
  const rx = 5.8, ry = 5.0;

  orelha(P, -0.7, -(ry - 0.15), 0.1, pele);
  orelha(P, -0.7, ry - 0.15, -0.1, pele);

  // crânio
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, TAU);
  P.preencher('pele', pele.base);
  P.detalhe((k) => {
    k.beginPath();
    k.ellipse(0, 0, rx, ry, 0, 0, TAU);
    k.clip();
    k.beginPath();
    k.ellipse(0, 0, rx, ry, 0, 0, TAU);
    k.lineWidth = 2.6;
    k.strokeStyle = 'rgba(28,40,20,0.42)';
    k.stroke();
    manchas(k, rng, 6, 2, -4, 6, 4, ['rgba(52,66,36,0.22)', 'rgba(104,86,126,0.24)', 'rgba(190,204,150,0.15)'], 0.6, 1.4);
  });

  // mandíbula aberta (mordida): aparece à frente do nariz
  if (h.boca > 0.02) {
    const b = h.boca;
    c.beginPath();
    c.ellipse(6.0 + b * 1.6, 0, 2.5, 2.7 + b * 0.8, 0, 0, TAU);
    P.preencher('pele', pele.sombra);
    c.beginPath();
    c.ellipse(6.6 + b * 1.9, 0, 0.9 + b * 1.0, 1.3 + b * 1.2, 0, 0, TAU);
    P.preencher('pele', '#2a0b0b');
    P.detalhe((k) => {
      k.fillStyle = '#cfc7a2';
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.42;
        k.beginPath();
        k.ellipse(6.0 + b * 1.4 + Math.cos(a) * (0.95 + b), Math.sin(a) * (1.4 + b * 1.1), 0.42, 0.3, a, 0, TAU);
        k.fill();
      }
      k.strokeStyle = 'rgba(110,20,18,0.8)';
      k.lineWidth = 0.5;
      k.beginPath();
      k.arc(6.6 + b * 1.9, 0, 1.4 + b * 1.4, -1.2, 1.2);
      k.stroke();
    });
    c.beginPath();
    c.ellipse(6.0 + b * 1.6, 0, 2.5, 2.7 + b * 0.8, 0, 0, TAU);
    P.tracar('pele', VIS.contorno, 0.55);
  }

  // nariz e arcada (testa visível à frente da linha do cabelo)
  c.beginPath();
  c.ellipse(6.0, 0.1, 1.5, 1.25, 0, 0, TAU);
  P.preencher('pele', pele.claro);
  P.detalhe((k) => {
    k.fillStyle = 'rgba(30,18,22,0.5)';
    for (const s of [-1, 1]) {
      k.beginPath();
      k.ellipse(5.3, s * 1.95, 1.15, 0.7, s * 0.3, 0, TAU);
      k.fill();
    }
    k.strokeStyle = 'rgba(30,42,22,0.6)';
    k.lineWidth = 0.55;
    k.beginPath();
    k.arc(0.6, 0, 5.0, -0.5, 0.5);
    k.stroke();
  });
  c.beginPath();
  c.ellipse(6.0, 0.1, 1.5, 1.25, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.5);

  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.65);

  // cabelo (touca irregular com entradas e falhas)
  const pts = formaIrregular(-1.3, 0, 5.2, 5.0, rng, 0.07, 26).map((p) => {
    const a = Math.atan2(p[1], p[0] + 1.3);
    const bico = 1 - 0.2 * Math.exp(-(a * a) / 0.35);
    const entrada = 1 - 0.1 * Math.exp(-((Math.abs(a) - 0.95) ** 2) / 0.06);
    return [-1.3 + (p[0] + 1.3) * bico * entrada, p[1] * bico];
  });
  cabeloCapa(P, pts, sexo, rng, [-2.6, 0], 5);

  // falha no couro cabeludo (pele apodrecida aparecendo)
  const fy = sexo === 'masculino' ? -2.5 : 2.7;
  const fx = sexo === 'masculino' ? -2.4 : -3.0;
  tracarSuave(c, formaIrregular(fx, fy, 1.2, 0.95, rng, 0.25, 9));
  P.preencher('pele', pele.sombra);
  P.detalhe((k) => ferida(k, fx, fy, 0.62, rng, VIS));
}

/* -------------------------------- vista ROSTO -------------------------------- */

function caminhoCranioRosto(c) {
  c.beginPath();
  c.moveTo(-5.9, 0);
  c.bezierCurveTo(-5.9, -3.6, -3.2, -5.0, -0.6, -5.0);
  c.bezierCurveTo(2.6, -5.0, 4.8, -3.4, 6.2, -1.2);
  c.bezierCurveTo(6.9, -0.4, 6.9, 0.4, 6.2, 1.2);
  c.bezierCurveTo(4.8, 3.4, 2.6, 5.0, -0.6, 5.0);
  c.bezierCurveTo(-3.2, 5.0, -5.9, 3.6, -5.9, 0);
  c.closePath();
}

function vistaRosto(P, h, sexo) {
  const c = P.ctx, pele = VIS.pele[sexo];
  const rng = criarRng(sexo === 'feminino' ? 83 : 71);

  orelha(P, -0.4, -4.95, 0.1, pele);
  orelha(P, -0.4, 4.95, -0.1, pele);

  caminhoCranioRosto(c);
  P.preencher('pele', pele.base);
  P.detalhe((k) => {
    caminhoCranioRosto(k);
    k.clip();
    caminhoCranioRosto(k);
    k.lineWidth = 2.8;
    k.strokeStyle = 'rgba(28,40,20,0.42)';
    k.stroke();
    // bochechas fundas, olheiras e manchas
    for (const s of [-1, 1]) {
      k.fillStyle = 'rgba(34,46,24,0.30)';
      k.beginPath();
      k.ellipse(3.0, s * 3.3, 1.9, 1.2, s * 0.4, 0, TAU);
      k.fill();
      k.fillStyle = 'rgba(88,64,110,0.40)';
      k.beginPath();
      k.ellipse(-1.9, s * 2.2, 2.0, 1.5, 0, 0, TAU);
      k.fill();
    }
    manchas(k, rng, 8, -3, -4, 6, 4, ['rgba(52,66,36,0.22)', 'rgba(104,86,126,0.22)', 'rgba(190,204,150,0.14)'], 0.5, 1.2);
    ferida(k, 2.6, sexo === 'masculino' ? 2.9 : -2.9, 1.0, rng, VIS);
  });

  // olhos leitosos
  olhoMorto(P, -1.9, -2.1, 1, 0.8);
  olhoMorto(P, -1.9, 2.1, 1, 0.9);
  P.detalhe((k) => {
    k.strokeStyle = 'rgba(30,18,18,0.8)';
    k.lineWidth = 0.55;
    k.lineCap = 'round';
    for (const s of [-1, 1]) {
      k.beginPath();
      k.moveTo(-3.7, s * 3.0);
      k.quadraticCurveTo(-3.0, s * 1.3, -2.3, s * 1.2);
      k.stroke();
    }
  });

  // nariz
  c.beginPath();
  c.ellipse(1.5, 0, 1.7, 1.15, 0, 0, TAU);
  P.preencher('pele', pele.claro);
  P.detalhe((k) => {
    k.fillStyle = 'rgba(24,12,14,0.8)';
    for (const s of [-1, 1]) {
      k.beginPath();
      k.ellipse(2.5, s * 0.6, 0.38, 0.28, 0, 0, TAU);
      k.fill();
    }
    k.strokeStyle = 'rgba(30,42,22,0.55)';
    k.lineWidth = 0.4;
    k.beginPath();
    k.moveTo(-0.8, -0.5);
    k.lineTo(0.2, -0.9);
    k.moveTo(-0.8, 0.5);
    k.lineTo(0.2, 0.9);
    k.stroke();
  });
  c.beginPath();
  c.ellipse(1.5, 0, 1.7, 1.15, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.4);

  // boca entreaberta com dentes e sangue
  c.beginPath();
  c.ellipse(4.2, 0, 0.95, 2.25, 0, 0, TAU);
  P.preencher('pele', '#2a0b0b');
  P.detalhe((k) => {
    k.fillStyle = '#c9c19c';
    for (let i = -3; i <= 3; i++) {
      k.fillRect(3.55, i * 0.55 - 0.22, 0.5, 0.42);
    }
    k.strokeStyle = 'rgba(120,70,70,0.7)';
    k.lineWidth = 0.5;
    k.beginPath();
    k.ellipse(4.2, 0, 1.1, 2.4, 0, 0, TAU);
    k.stroke();
    k.strokeStyle = VIS.pele.sangue;
    k.lineWidth = 0.9;
    k.beginPath();
    k.moveTo(4.4, 1.7);
    k.quadraticCurveTo(5.4, 2.8, 5.9, 4.0);
    k.stroke();
    k.fillStyle = 'rgba(74,14,12,0.55)';
    k.beginPath();
    k.ellipse(5.1, 0.2, 1.1, 1.3, 0, 0, TAU);
    k.fill();
  });
  c.beginPath();
  c.ellipse(4.2, 0, 0.95, 2.25, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.4);

  caminhoCranioRosto(c);
  P.tracar('pele', VIS.contorno, 0.7);

  // cabelo na testa (puxado para trás, rente à linha do cabelo)
  const pts = formaIrregular(-5.3, 0, 3.1, 5.1, rng, 0.1, 22).map((p) => {
    const a = Math.atan2(p[1], p[0] + 5.3);
    return [p[0] + (Math.cos(a) > 0.2 ? 0.4 * Math.sin(a * 5) : 0), p[1]];
  });
  cabeloCapa(P, pts, sexo, rng, [-7.2, 0], 5);
}

/* -------------------------------- vista PERFIL -------------------------------- */

function vistaPerfil(P, h, sexo) {
  const c = P.ctx, pele = VIS.pele[sexo];
  const rng = criarRng(sexo === 'feminino' ? 97 : 59);

  // mandíbula / face
  c.beginPath();
  c.ellipse(3.3, 2.7, 2.9, 2.3, 0.2, 0, TAU);
  P.preencher('pele', pele.base);
  c.beginPath();
  c.ellipse(3.3, 2.7, 2.9, 2.3, 0.2, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.6);

  // crânio
  c.beginPath();
  c.ellipse(0, 0, 5.8, 5.3, 0, 0, TAU);
  P.preencher('pele', pele.base);
  P.detalhe((k) => {
    k.beginPath();
    k.ellipse(0, 0, 5.8, 5.3, 0, 0, TAU);
    k.clip();
    k.beginPath();
    k.ellipse(0, 0, 5.8, 5.3, 0, 0, TAU);
    k.lineWidth = 2.6;
    k.strokeStyle = 'rgba(28,40,20,0.42)';
    k.stroke();
    k.fillStyle = 'rgba(34,46,24,0.28)';
    k.beginPath();
    k.ellipse(3.4, 2.6, 1.8, 1.3, 0, 0, TAU);
    k.fill();
    manchas(k, rng, 6, -1, -4, 6, 4, ['rgba(52,66,36,0.22)', 'rgba(104,86,126,0.22)'], 0.5, 1.2);
    ferida(k, 4.2, 3.0, 0.9, rng, VIS);
  });
  c.beginPath();
  c.ellipse(0, 0, 5.8, 5.3, 0, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.65);

  // nariz
  c.beginPath();
  c.ellipse(5.9, 0.6, 1.6, 1.25, 0.3, 0, TAU);
  P.preencher('pele', pele.claro);
  c.beginPath();
  c.ellipse(5.9, 0.6, 1.6, 1.25, 0.3, 0, TAU);
  P.tracar('pele', VIS.contorno, 0.45);

  // olho leitoso e boca
  olhoMorto(P, 3.7, -0.4, 0.95, 0.85);
  P.detalhe((k) => {
    k.strokeStyle = 'rgba(30,18,18,0.8)';
    k.lineWidth = 0.55;
    k.lineCap = 'round';
    k.beginPath();
    k.moveTo(4.3, 3.2);
    k.quadraticCurveTo(5.0, 3.7, 5.6, 3.4);
    k.stroke();
    k.strokeStyle = VIS.pele.sangue;
    k.lineWidth = 0.9;
    k.beginPath();
    k.moveTo(5.0, 3.6);
    k.quadraticCurveTo(5.4, 4.5, 5.2, 5.4);
    k.stroke();
  });

  orelha(P, -0.8, 0.9, 0.2, pele, 1.2, 1.9);

  // cabelo (cobre o alto e o fundo da cabeça)
  const pts = formaIrregular(-1.5, -1.3, 5.3, 4.5, rng, 0.07, 24);
  cabeloCapa(P, pts, sexo, rng, [-2.4, -1.2], 5);
}

/* ------------------------------- cabelo comprido ------------------------------- */

export function desenharCabeloLongo(P, pose, sexo) {
  const cb = pose.cabelo;
  if (sexo !== 'feminino' || !cb || cb.comp < 0.5) return;
  const c = P.ctx, cab = VIS.cabelo.feminino, h = pose.cabeca;
  const rng = criarRng(211);
  const H = [h.x, h.y];
  const dir = cb.dir, cmp = cb.comp, on = cb.onda || 0, ab = cb.abre || 0;
  const n = [-Math.sin(dir), Math.cos(dir)];
  const p1 = Vec.soma(Vec.polar(H, dir, cmp * 0.35), Vec.mul(n, on * 0.5));
  const p2 = Vec.soma(Vec.polar(H, dir, cmp * 0.68), Vec.mul(n, -on * 0.8));
  const p3 = Vec.soma(Vec.polar(H, dir, cmp), Vec.mul(n, on * 1.4));
  const S = amostrarMembro([H, p1, p2, p3], [9.0, 11 + ab * 3, 10 + ab * 4, 6 + ab * 2], 8);
  const poli = poligonoDeAmostras(S);

  // pontas desiguais (mechas afiladas) — desenhadas antes da massa principal
  const fim = S[S.length - 1];
  for (let i = -1; i <= 1; i++) {
    const a = dir + i * 0.32 + on * 0.03;
    const len = 4.6 + (i === 0 ? 1.8 : i * 0.6);
    const bx = fim.x + n[0] * i * 2.1, by = fim.y + n[1] * i * 2.1;
    const tip = [bx + Math.cos(a) * len, by + Math.sin(a) * len];
    const lado = [-Math.sin(a), Math.cos(a)];
    const mecha = [
      [bx + lado[0] * 2.3, by + lado[1] * 2.3],
      [bx + Math.cos(a) * len * 0.6 + lado[0] * 1.3, by + Math.sin(a) * len * 0.6 + lado[1] * 1.3],
      tip,
      [bx + Math.cos(a) * len * 0.6 - lado[0] * 1.3, by + Math.sin(a) * len * 0.6 - lado[1] * 1.3],
      [bx - lado[0] * 2.3, by - lado[1] * 2.3],
    ];
    tracarSuave(c, mecha);
    P.preencher('outro', cab.base);
    tracarSuave(c, mecha);
    P.tracar('outro', cab.escuro, 0.6);
  }

  tracarSuave(c, poli);
  P.preencher('outro', cab.base);
  P.detalhe((k) => {
    tracarSuave(k, poli);
    k.clip();
    tracarSuave(k, poli);
    k.lineWidth = 3.4;
    k.strokeStyle = 'rgba(0,0,0,0.42)';
    k.stroke();
    k.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const off = (i / 8 - 0.5) * 0.8;
      k.beginPath();
      S.forEach((s, j) => {
        const wob = Math.sin(j * 0.7 + i * 2.1) * 0.35;
        const x = s.x + s.nx * (s.w * off + wob), y = s.y + s.ny * (s.w * off + wob);
        j ? k.lineTo(x, y) : k.moveTo(x, y);
      });
      k.strokeStyle = i % 2 ? 'rgba(14,8,4,0.55)' : cab.claro;
      k.globalAlpha = i % 2 ? 1 : 0.6;
      k.lineWidth = 0.35;
      k.stroke();
    }
    k.globalAlpha = 1;
    manchas(k, rng, 4, p2[0] - 4, p2[1] - 4, p2[0] + 4, p2[1] + 4, ['rgba(60,44,28,0.25)'], 1, 2);
  });
  tracarSuave(c, poli);
  P.tracar('outro', cab.escuro, 0.7);

}
