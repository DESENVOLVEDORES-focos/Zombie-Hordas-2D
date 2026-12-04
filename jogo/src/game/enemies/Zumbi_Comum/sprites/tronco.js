/**
 * SPRITES — TRONCO (camisa) E QUADRIL (calça)
 * ---------------------------------------------------------------------------
 * O tronco é o contorno convexo de duas elipses (ombros e barra da camisa)
 * orientadas ao longo do eixo ombros→quadril. Vista de cima em pé, as duas
 * elipses quase coincidem (tronco curto e largo); deitado, o tronco se alonga.
 * Todas as costuras, dobras e manchas são desenhadas em um referencial
 * próprio do tronco (x = ao longo do corpo, y = de lado), então acompanham
 * qualquer deformação da pose.
 */

import { CONFIG } from '../personagem/configuracao.js';
import {
  Vec, PI, lerp, clamp, pontosElipse, fechoConvexo, tracarSuave, criarRng,
  manchas, ferida, formaIrregular,
} from './primitivas.js';

const VIS = CONFIG.visual;

/** Geometria derivada do tronco numa pose. */
export function geometriaTronco(pose) {
  const t = pose.tronco;
  const S = t.S, P = t.P;
  const d = Vec.dist(S, P);
  const th = d > 4 ? Vec.ang(S, P) : PI + (t.rot || 0);
  const hem = t.hem ?? 0.85;
  const Hm = Vec.mix(S, P, hem);
  const Wh = lerp(t.Ws, t.Wp, hem);
  const r = t.prof / 2;
  const right = [-Math.sin(t.rot || 0), Math.cos(t.rot || 0)];
  const u = [Math.cos(th), Math.sin(th)];
  const v = [-u[1], u[0]];
  const quir = Vec.dot(v, right) >= 0 ? 1 : -1;
  const hull = fechoConvexo([...pontosElipse(S, r, t.Ws / 2, th, 32), ...pontosElipse(Hm, r, Wh / 2, th, 32)]);
  return { S, P, Hm, Wh, th, u, v, quir, right, hull, r, d, Pc: P, deitado: d > 4, hem };
}

/** Posição do pescoço (centro da gola) em coordenadas locais. */
export function posicaoPescoco(pose, g) {
  if (g.deitado) return Vec.soma(g.S, Vec.mul(g.u, -g.r * 0.35));
  const c = pose.cabeca;
  const n = Vec.polar([c.x, c.y], c.rot + PI, 1.5);
  // o pescoço fica preso ao tronco mesmo quando a cabeça avança (mordida)
  const d = Vec.dist(n, g.S);
  return d > 3.2 ? Vec.soma(g.S, Vec.mul(Vec.sub(n, g.S), 3.2 / d)) : n;
}

/** Pescoço: liga a gola à cabeça quando elas se afastam. */
export function desenharPescoco(P, pose, sexo, g) {
  const nk = posicaoPescoco(pose, g);
  const h = [pose.cabeca.x, pose.cabeca.y];
  const d = Vec.dist(nk, h);
  if (d < 2.4) return;
  const c = P.ctx, pele = VIS.pele[sexo];
  const a = Vec.ang(nk, h), n = [-Math.sin(a), Math.cos(a)], w = 2.7;
  const pts = [
    Vec.soma(nk, Vec.mul(n, w)), Vec.soma(h, Vec.mul(n, w)),
    Vec.soma(h, Vec.mul(n, -w)), Vec.soma(nk, Vec.mul(n, -w)),
  ];
  tracarSuave(c, pts);
  P.preencher('pele', pele.sombra);
  P.detalhe((k) => {
    tracarSuave(k, pts);
    k.fillStyle = 'rgba(20,28,14,0.25)';
    k.fill();
  });
  tracarSuave(c, pts);
  P.tracar('pele', VIS.contorno, 0.6);
}

const DETALHES = {
  masculino: {
    semente: 7,
    rasgo: { f: 0.72, y: 0.46, r: 2.4 },
    sangue: [{ f: 0.5, y: -0.4, r: 2.6 }, { f: 0.86, y: 0.1, r: 1.5 }],
  },
  feminino: {
    semente: 101,
    rasgo: { f: 0.66, y: -0.5, r: 2.1 },
    sangue: [{ f: 0.7, y: 0.3, r: 2.2 }, { f: 0.9, y: -0.2, r: 1.4 }],
  },
};

/** Quadril: base da calça sob a camisa (visível quando o corpo está deitado). */
export function desenharQuadril(P, pose, g) {
  const t = pose.tronco, c = P.ctx;
  const pts = pontosElipse(g.P, Math.max(5.6, g.r * 1.05), t.Wp / 2 - 0.2, g.th, 26);
  tracarSuave(c, pts);
  P.preencher('calca', VIS.roupaBase);
  P.detalhe(() => {
    c.save();
    tracarSuave(c, pts);
    c.clip();
    tracarSuave(c, pts);
    c.lineWidth = 4.5;
    c.strokeStyle = 'rgba(0,0,0,0.22)';
    c.stroke();
    c.restore();
  });
  tracarSuave(c, pts);
  P.tracar('calca', VIS.contornoRoupa, 0.7);
}

/** Camisa (tronco). */
export function desenharTronco(P, pose, sexo, g) {
  const c = P.ctx, t = pose.tronco;
  const det = DETALHES[sexo];
  const rng = criarRng(det.semente);
  const pele = VIS.pele[sexo];
  const vista = t.vista || 'topo';

  // ---- base
  tracarSuave(c, g.hull);
  P.preencher('camisa', VIS.roupaBase);

  // ---- referencial do tronco
  const Lh = Vec.dist(g.S, g.Hm);
  const xa = -g.r, xb = Lh + g.r, Ltot = xb - xa;
  const hwS = t.Ws / 2, hwH = g.Wh / 2, hwMax = Math.max(hwS, hwH);
  const hw = (x) => lerp(hwS, hwH, clamp(Lh > 0.5 ? x / Lh : 0.5, 0, 1));
  const toFrame = (w) => {
    const dx = w[0] - g.S[0], dy = w[1] - g.S[1];
    return [dx * g.u[0] + dy * g.u[1], (dx * g.v[0] + dy * g.v[1]) * g.quir];
  };
  const pesc = toFrame(posicaoPescoco(pose, g));

  c.save();
  tracarSuave(c, g.hull);
  c.clip();
  c.translate(g.S[0], g.S[1]);
  c.rotate(g.th);
  c.scale(1, g.quir);

  P.detalhe((k) => {
    // sombreamento 2D: bordas mais escuras (volume sem 3D)
    let gr = k.createLinearGradient(0, -hwMax, 0, hwMax);
    gr.addColorStop(0, 'rgba(0,0,0,0.30)');
    gr.addColorStop(0.2, 'rgba(0,0,0,0.07)');
    gr.addColorStop(0.5, 'rgba(0,0,0,0)');
    gr.addColorStop(0.8, 'rgba(0,0,0,0.07)');
    gr.addColorStop(1, 'rgba(0,0,0,0.30)');
    k.fillStyle = gr;
    k.fillRect(xa - 3, -hwMax - 3, Ltot + 6, hwMax * 2 + 6);
    gr = k.createLinearGradient(xa, 0, xb, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0.20)');
    gr.addColorStop(0.28, 'rgba(0,0,0,0)');
    gr.addColorStop(0.72, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.26)');
    k.fillStyle = gr;
    k.fillRect(xa - 3, -hwMax - 3, Ltot + 6, hwMax * 2 + 6);

    // sujeira acumulada na barra e nas bordas
    manchas(k, rng, 9, xb - 10, -hwMax, xb + 1, hwMax, ['rgba(74,56,36,0.17)', 'rgba(36,30,22,0.14)'], 1.4, 4.2);
    manchas(k, rng, 5, xa, -hwMax, xb - 4, hwMax, ['rgba(70,56,40,0.10)'], 1.2, 3);

    // dobras do tecido
    k.lineCap = 'round';
    k.strokeStyle = 'rgba(0,0,0,0.17)';
    k.lineWidth = 0.55;
    for (const s of [-1, 1]) {
      const hx = clamp(Lh * 0.55, 0, Lh);
      // axilas: dobras saindo da manga
      for (let i = 0; i < 2; i++) {
        const y0 = s * (hw(hx) - 1.2 - i * 1.8), x0 = hx - 1.5 + i * 3.2;
        k.beginPath();
        k.moveTo(x0, y0);
        k.quadraticCurveTo(x0 + 2.4, y0 - s * 2.8, x0 + 1.2, y0 - s * (5.2 + i));
        k.stroke();
      }
    }
    // tensão em volta da gola
    if (vista !== 'lado') {
      for (const a of [-2.7, -2.15, -1.55, -1.0, -0.45, 0.45, 1.0, 1.55, 2.15, 2.7]) {
        const r0 = 5.1, r1 = 5.1 + 1.6 + rng() * 1.8;
        k.beginPath();
        k.moveTo(pesc[0] + Math.cos(a) * r0, pesc[1] + Math.sin(a) * r0);
        k.lineTo(pesc[0] + Math.cos(a + 0.1) * r1, pesc[1] + Math.sin(a + 0.1) * r1);
        k.stroke();
      }
    }
    // dobras na barra
    for (let i = 0; i < 3; i++) {
      const y0 = (-0.55 + i * 0.55) * hwH * 1.1, x0 = xb - 3.6 - rng() * 1.2;
      k.beginPath();
      k.moveTo(x0, y0);
      k.quadraticCurveTo(x0 + 1.4, y0 + 1.6, x0 - 0.2, y0 + 3.6);
      k.stroke();
    }

    // costuras
    k.strokeStyle = 'rgba(0,0,0,0.34)';
    k.lineWidth = 0.4;
    for (const s of [-1, 1]) {
      // costura do ombro (gola -> manga)
      k.beginPath();
      k.moveTo(pesc[0] + 0.3, s * 4.2);
      k.quadraticCurveTo(pesc[0] * 0.4, s * 7.2, 0.2, s * (hwS - 2.2));
      k.stroke();
    }
    k.setLineDash([0.9, 0.8]);
    k.strokeStyle = 'rgba(0,0,0,0.26)';
    if (vista !== 'frente') {
      // costura central das costas / lateral
      k.beginPath();
      k.moveTo(pesc[0] - 4.8, 0);
      k.lineTo(xb - 1.3, 0);
      k.stroke();
    }
    // barra (bainha) dupla
    k.beginPath();
    k.ellipse(Lh, 0, Math.max(g.r - 1.3, 1), hwH - 1.4, 0, -PI / 2, PI / 2);
    k.stroke();
    k.setLineDash([]);

    // sangue seco
    for (const b of det.sangue) {
      const bx = xa + b.f * Ltot, by = b.y * hw(bx);
      k.fillStyle = 'rgba(66,8,8,0.55)';
      k.beginPath();
      k.ellipse(bx, by, b.r, b.r * 0.8, rng() * PI, 0, PI * 2);
      k.fill();
      k.beginPath();
      k.ellipse(bx + 1, by + 0.5, b.r * 1.7, b.r * 0.55, rng() * PI, 0, PI * 2);
      k.fillStyle = 'rgba(66,8,8,0.22)';
      k.fill();
      k.strokeStyle = 'rgba(66,8,8,0.5)';
      k.lineWidth = 0.7;
      k.beginPath();
      k.moveTo(bx, by);
      k.lineTo(bx + b.r * 2.2, by + (rng() - 0.5) * 2);
      k.stroke();
    }
  });

  // rasgo no tecido: mostra a pele ferida por baixo (apaga a máscara da camisa)
  {
    const rs = det.rasgo;
    const cx = xa + rs.f * Ltot, cy = rs.y * hw(cx);
    const poly = formaIrregular(cx, cy, rs.r, rs.r * 0.75, rng, 0.38, 11);
    tracarSuave(c, poly);
    P.preencher('pele', pele.sombra);
    P.detalhe((k) => {
      ferida(k, cx, cy, rs.r * 0.62, rng, VIS);
    });
    tracarSuave(c, poly);
    P.tracar('camisa', VIS.contornoRoupa, 0.45);
    // fiapos
    P.detalhe((k) => {
      k.strokeStyle = 'rgba(70,70,70,0.7)';
      k.lineWidth = 0.3;
      for (let i = 0; i < 4; i++) {
        const a = rng() * PI * 2;
        k.beginPath();
        k.moveTo(cx + Math.cos(a) * rs.r * 0.9, cy + Math.sin(a) * rs.r * 0.7);
        k.lineTo(cx + Math.cos(a) * rs.r * 1.6, cy + Math.sin(a) * rs.r * 1.3);
        k.stroke();
      }
    });
  }
  c.restore();

  // ---- contorno da camisa
  tracarSuave(c, g.hull);
  P.tracar('camisa', VIS.contornoRoupa, 0.8);

  // ---- gola
  const nk = posicaoPescoco(pose, g);
  const aberta = vista === 'frente';
  c.save();
  c.translate(nk[0], nk[1]);
  c.rotate(g.th);
  const ra = aberta ? 4.4 : 3.6, rb = aberta ? 4.9 : 4.4;
  const dx = aberta ? 1.2 : 0;
  c.beginPath();
  c.ellipse(dx, 0, ra, rb, 0, 0, PI * 2);
  P.preencher('pele', pele.sombra);
  P.detalhe((k) => {
    k.beginPath();
    k.ellipse(dx, 0, ra, rb, 0, 0, PI * 2);
    k.fillStyle = 'rgba(20,24,14,0.28)';
    k.fill();
    if (aberta) {
      // clavículas e vazio do decote
      k.strokeStyle = 'rgba(40,52,30,0.5)';
      k.lineWidth = 0.45;
      for (const s of [-1, 1]) {
        k.beginPath();
        k.moveTo(dx - 3.2, s * 1.2);
        k.quadraticCurveTo(dx - 1.4, s * 3.4, dx + 0.8, s * 4.1);
        k.stroke();
      }
    }
  });
  c.beginPath();
  c.ellipse(dx, 0, ra + 0.7, rb + 0.7, 0, 0, PI * 2);
  P.tracar('camisa', '#dcdcdc', 1.5);
  P.detalhe((k) => {
    k.strokeStyle = 'rgba(0,0,0,0.38)';
    k.lineWidth = 0.4;
    k.beginPath();
    k.ellipse(dx, 0, ra + 1.45, rb + 1.45, 0, 0, PI * 2);
    k.stroke();
    k.beginPath();
    k.ellipse(dx, 0, ra - 0.05, rb - 0.05, 0, 0, PI * 2);
    k.stroke();
    // canelado da gola
    k.strokeStyle = 'rgba(0,0,0,0.14)';
    k.lineWidth = 0.3;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * PI * 2;
      k.beginPath();
      k.moveTo(dx + Math.cos(a) * (ra + 0.05), Math.sin(a) * (rb + 0.05));
      k.lineTo(dx + Math.cos(a) * (ra + 1.4), Math.sin(a) * (rb + 1.4));
      k.stroke();
    }
  });
  c.restore();
}
