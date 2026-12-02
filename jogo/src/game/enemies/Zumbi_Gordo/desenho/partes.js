/**
 * PARTES DO CORPO — Zumbi Gordo (Canvas 2D, vista TOP-DOWN 90°)
 * ---------------------------------------------------------------------------
 * Cada função desenha UMA parte já na posição final (coordenadas do sprite).
 * Todas as formas são silhuetas orgânicas (curvas Catmull-Rom) com contorno,
 * sombreamento cel 2D, dobras e costuras. Nada de modelo 3D: é pintura 2D.
 *
 * As cores vêm de `C.pal` (paleta da aparência) — o desenho da roupa é o mesmo
 * para qualquer combinação de cores.
 */

import {
  PI2, lerp, rgba, capsula, transformarPts, girar, suavizar, pintarCel, manchaSombra,
} from './utilitarios.js';

/* ================================ auxiliares ================================ */

/** Espelha em Y uma meia-silhueta (pontos y>=0, de trás para frente). */
function metade(d) {
  const e = d.slice(1, -1).reverse().map(([x, y]) => [x, -y]);
  return [...d, ...e];
}

function linhaCurva(c, x0, y0, cx, cy, x1, y1, w, cor, alfa) {
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx, cy, x1, y1);
  c.lineWidth = w;
  c.strokeStyle = rgba(cor, alfa);
  c.stroke();
}

function costuraEm(c, x0, y0, cx, cy, x1, y1, cor) {
  c.save();
  c.setLineDash([3, 2.4]);
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx, cy, x1, y1);
  c.lineWidth = 0.95;
  c.strokeStyle = rgba(cor, 0.85);
  c.stroke();
  c.restore();
}

function desenharForma(c, pts, x, y, r, preench, alfa = 1) {
  c.beginPath();
  suavizar(c, pts.map(([px, py]) => [x + px * r, y + py * r]), true);
  c.fillStyle = preench;
  c.globalAlpha = alfa;
  c.fill();
  c.globalAlpha = 1;
}

/* ================================== SOMBRAS ================================== */

export function desenharSombras(ctx, C, p, G) {
  const t = p.torso;
  const cx = t.x + lerp(5, -5, t.inv) * t.sx;
  manchaSombra(ctx, cx, t.y + 3, 44 * Math.max(0.95, t.sx), 49 * Math.max(0.95, t.sy), 0, 0.4);
  manchaSombra(ctx, p.cabeca.x + 1, p.cabeca.y + 2, 23, 23, 0, 0.32);
  for (const lado of ['E', 'D']) {
    const g = G['perna' + lado];
    const dx = g.foot[0] - g.hip[0];
    const dy = g.foot[1] - g.hip[1];
    manchaSombra(ctx, (g.hip[0] + g.foot[0]) / 2 + 3, (g.hip[1] + g.foot[1]) / 2 + 3, Math.hypot(dx, dy) / 2 + 24, 22, Math.atan2(dy, dx), 0.3);
    const b = G['braco' + lado];
    const bx = b.wr[0] - b.sh[0];
    const by = b.wr[1] - b.sh[1];
    manchaSombra(ctx, (b.sh[0] + b.wr[0]) / 2 + 2, (b.sh[1] + b.wr[1]) / 2 + 3, Math.hypot(bx, by) / 2 + 15, 14, Math.atan2(by, bx), 0.2);
  }
}

/* =================================== TORSO =================================== */

export function pontosTorso(m, barriga = 1, inv = 0) {
  const { costas: cb, frente: cf, ombro: so, largura: lg } = m.torso;
  const bx = (barriga - 1) * 9;
  const meio = [
    [cb, 0],
    [cb + 1.5, so * 0.37],
    [cb + 7, so * 0.74],
    [cb + 16, so * 0.93],
    [cb + 28, lg],
    [cb + 38, lg * 0.97],
    [cf - 8 + bx * 0.5, lg * 0.7],
    [cf - 2.5 + bx * 0.8, lg * 0.38],
    [cf + bx, 0],
  ];
  return metade(meio).map(([x, y]) => [lerp(x, -x, inv), y]);
}

/** Barriga (pele) que aparece por baixo da barra da camisa, no sentido `hem`. */
const BARRIGA_PELE = [[7, 0], [13, -16], [23, -21], [31, -14.5], [36.5, -5], [37.5, 0], [36.5, 5], [31, 14.5], [23, 21], [13, 16]];

function manchasCamisa(c, C) {
  const { pele } = C.pal;
  for (const it of C.det.camisa) {
    c.save();
    if (it.k === 'sujeira') {
      desenharForma(c, it.forma, it.x, it.y, it.r, C.pal.sujeira, 0.24);
      desenharForma(c, it.forma, it.x + 0.6, it.y + 0.6, it.r * 0.55, C.pal.sujeira, 0.22);
    } else if (it.k === 'desbotado') {
      desenharForma(c, it.forma, it.x, it.y, it.r, C.pal.camisa.luz, 0.3);
    } else if (it.k === 'sangue') {
      desenharForma(c, it.forma, it.x, it.y, it.r, C.pal.sangue, 0.55);
      desenharForma(c, it.forma, it.x + 0.5, it.y + 0.5, it.r * 0.6, '#3a0f0c', 0.55);
      for (const [gx, gy, gr] of it.gotas) {
        c.beginPath();
        c.arc(it.x + gx * it.r * 1.5, it.y + gy * it.r * 1.5, gr * 1.4, 0, PI2);
        c.fillStyle = rgba(C.pal.sangue, 0.6);
        c.fill();
      }
    } else if (it.k === 'rasgo') {
      // furo na camisa: mostra a pele ferida por baixo
      c.beginPath();
      suavizar(c, it.forma.map(([px, py]) => [it.x + px * it.r, it.y + py * it.r]), true);
      c.fillStyle = pele.sombra;
      c.fill();
      desenharForma(c, it.forma, it.x + 0.7, it.y + 0.9, it.r * 0.62, pele.carneViva, 0.85);
      desenharForma(c, it.forma, it.x + 1, it.y + 1.2, it.r * 0.3, pele.sangueSeco, 0.9);
      c.beginPath();
      suavizar(c, it.forma.map(([px, py]) => [it.x + px * it.r, it.y + py * it.r]), true);
      c.lineWidth = 1.3;
      c.strokeStyle = C.pal.camisa.contorno;
      c.stroke();
      // fiapos
      c.lineWidth = 1;
      c.strokeStyle = rgba(C.pal.camisa.luz, 0.8);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.27 + it.x;
        c.beginPath();
        c.moveTo(it.x + Math.cos(a) * it.r * 1.0, it.y + Math.sin(a) * it.r * 1.0);
        c.lineTo(it.x + Math.cos(a) * it.r * 1.35, it.y + Math.sin(a) * it.r * 1.35);
        c.stroke();
      }
    }
    c.restore();
  }
}

function colarinho(c, C, cu, rx, ry) {
  const cam = C.pal.camisa;
  const pele = C.pal.pele;
  c.save();
  c.translate(cu, 0);
  c.beginPath();
  c.ellipse(0, 0, rx + 3, ry + 3, 0, 0, PI2);
  c.fillStyle = cam.sombra;
  c.fill();
  c.lineWidth = 1.3;
  c.strokeStyle = cam.contorno;
  c.stroke();
  c.beginPath();
  c.ellipse(-0.8, -0.8, rx + 1.4, ry + 1.4, 0, Math.PI * 0.95, Math.PI * 1.65);
  c.lineWidth = 1.4;
  c.strokeStyle = rgba(cam.luz, 0.8);
  c.stroke();
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI2);
  c.fillStyle = pele.sombra;
  c.fill();
  c.beginPath();
  c.ellipse(1, 1.2, rx * 0.7, ry * 0.7, 0, 0, PI2);
  c.fillStyle = rgba(pele.profunda, 0.7);
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = rgba(pele.contorno, 0.8);
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI2);
  c.stroke();
  c.restore();
}

function detalhesCamisa(c, C, p) {
  const t = p.torso;
  const cam = C.pal.camisa;
  c.translate(t.x, t.y);
  c.rotate(t.rot);
  c.scale(t.sx, t.sy);
  manchasCamisa(c, C);
  c.rotate(t.hem);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const costura = (...a) => costuraEm(c, ...a);
  const dobra = (x0, y0, cx, cy, x1, y1, w = 1.5, a = 0.5) => {
    linhaCurva(c, x0 + 0.7, y0 + 0.9, cx + 0.7, cy + 0.9, x1 + 0.7, y1 + 0.9, w * 0.8, cam.luz, 0.35);
    linhaCurva(c, x0, y0, cx, cy, x1, y1, w, cam.profunda, a);
  };
  const v = t.vista;
  const F = C.m.torso.frente - 33;
  const uf = C.m.torso.frente - 4;
  if (v === 'sup') {
    // barriga: volume iluminado + vinco entre peito e barriga
    c.beginPath();
    c.ellipse(22 + F * 0.8, -3, 11, 16, 0.1, 0, PI2);
    c.fillStyle = rgba(cam.luz, 0.36);
    c.fill();
    dobra(5, -29, 14 + F * 0.7, -13, 13 + F, 0, 2.8, 0.72);
    dobra(13 + F, 0, 14 + F * 0.7, 13, 5, 29, 2.8, 0.72);
    // rugas de tensão do tecido esticado sobre a barriga
    for (const k of [-16, -8, 0, 8, 16]) {
      const f = Math.abs(k) * 0.1;
      dobra(uf - f * 3, k * 0.85, uf - 6, k * 0.98, uf - 13, k * 1.2, 1.3, 0.5);
    }
    // dobras de gordura nas laterais
    dobra(2, -39, 12, -37, 22, -31, 1.5, 0.55);
    dobra(2, 39, 12, 37, 22, 31, 1.5, 0.55);
    dobra(-14, -24, -9, -30, -3, -31.5, 1.4, 0.5);
    dobra(-14, 24, -9, 30, -3, 31.5, 1.4, 0.5);
    dobra(-17, -9, -13, -5, -9, -3, 1.2, 0.4);
    dobra(-17, 9, -13, 5, -9, 3, 1.2, 0.4);
    costura(-3, -13, -5, -24, -7, -32, cam.costura);
    costura(-3, 13, -5, 24, -7, 32, cam.costura);
    colarinho(c, C, t.colar, 11, 13.5);
  } else if (v === 'peito') {
    colarinho(c, C, t.colar, 9.5, 13.5);
    dobra(-6, -29, 3, 0, -6, 29, 2.2, 0.55);
    c.beginPath();
    c.ellipse(14 + F * 0.6, -1, 12, 22, 0, 0, PI2);
    c.fillStyle = rgba(cam.luz, 0.26);
    c.fill();
    dobra(5, -33, 11, -16, 11, 0, 2.2, 0.55);
    dobra(11, 0, 11, 16, 5, 33, 2.2, 0.55);
    for (const k of [-18, -9, 0, 9, 18]) dobra(uf - 1, k * 0.85, uf - 6, k * 0.98, uf - 13, k * 1.1, 1.3, 0.5);
    costura(-20, -30, 0, -35, 22, -29, cam.costura);
    costura(-20, 30, 0, 35, 22, 29, cam.costura);
    dobra(-14, -20, -9, -14, -9, -9, 1.2, 0.4);
    dobra(-14, 20, -9, 14, -9, 9, 1.2, 0.4);
  } else if (v === 'costas') {
    colarinho(c, C, t.colar, 8, 12.5);
    costura(-23, 0, 0, 1.2, 25, 0, cam.costura);
    dobra(-14, -22, -7, -15, -14, -8, 1.8, 0.5);
    dobra(-14, 22, -7, 15, -14, 8, 1.8, 0.5);
    dobra(4, -33, 12, -17, 8, 0, 2.2, 0.55);
    dobra(8, 0, 12, 17, 4, 33, 2.2, 0.55);
    costura(-20, -30, 0, -35, 22, -29, cam.costura);
    costura(-20, 30, 0, 35, 22, 29, cam.costura);
    for (const k of [-18, -8, 8, 18]) dobra(uf, k * 0.85, uf - 5, k * 0.98, uf - 11, k * 1.1, 1.3, 0.45);
  } else {
    // 'lado': corpo deitado de lado — v positivo = lado oposto à barriga
    const bs = t.hem >= 0 ? -1 : 1;
    colarinho(c, C, t.colar, 9, 13);
    costura(-22, 0, 0, 1.8, 24, 0, cam.costura);
    c.beginPath();
    c.ellipse(0, bs * 20, 20, 9, 0, 0, PI2);
    c.fillStyle = rgba(cam.luz, 0.25);
    c.fill();
    for (const k of [-16, -5, 6, 17]) dobra(k, bs * 30, k * 1.1 - 1, bs * 24, k * 1.2, bs * 15, 1.4, 0.5);
    dobra(-12, bs * 10, -3, bs * 13, 8, bs * 10, 1.6, 0.4);
    dobra(-12, -bs * 12, -2, -bs * 16, 10, -bs * 12, 1.6, 0.4);
  }
}

export function desenharTorso(ctx, C, p) {
  const t = p.torso;
  const T = { x: t.x, y: t.y, rot: t.rot, sx: t.sx, sy: t.sy };
  const camisaPts = transformarPts(pontosTorso(C.m, t.barriga, t.inv), T);
  const k = (0.7 + 0.3 * t.pele) * (C.m.torso.largura / 39) * 1.12;
  const ku = (C.m.torso.frente + 7.5 - 7) / 30.5;
  const peleBarriga = transformarPts(
    girar(BARRIGA_PELE.map(([u, v]) => [7 + (u - 7) * ku * (0.8 + 0.2 * t.pele) * (t.barriga * 0.15 + 0.85), v * k]), t.hem), T,
  );
  const pele = C.pal.pele;
  // barriga exposta por baixo da barra rasgada da camisa
  pintarCel(ctx, peleBarriga, pele, {
    sombra: 3, luz: 2, contorno: 2,
    detalhes: (c) => {
      c.beginPath();
      suavizar(c, camisaPts, true);
      c.lineWidth = 11;
      c.strokeStyle = 'rgba(24,34,20,0.5)';
      c.stroke();
      const [bx, by] = transformarPts(girar([[C.m.torso.frente - 2, 4]], t.hem), T)[0];
      c.beginPath();
      c.arc(bx, by, 4.2, 0, PI2);
      c.fillStyle = rgba(pele.mancha, 0.35);
      c.fill();
    },
  });
  // camisa
  pintarCel(ctx, camisaPts, C.pal.camisa, {
    sombra: 6, luz: 3.4, contorno: 2.6,
    detalhes: (c) => detalhesCamisa(c, C, p),
  });
}

/* ==================================== PELE ==================================== */

function decorarPele(c, C, itens, seg, a, b, ra, rb) {
  const pele = C.pal.pele;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (const it of itens) {
    if (it.seg !== seg) continue;
    const r = lerp(ra, rb, it.t);
    const px = a[0] + dx * it.t + nx * it.s * r * 0.7;
    const py = a[1] + dy * it.t + ny * it.s * r * 0.7;
    c.save();
    if (it.k === 'mancha') {
      const g = c.createRadialGradient(px, py, 0, px, py, it.r * 1.5);
      g.addColorStop(0, rgba(pele.mancha, 0.6));
      g.addColorStop(1, rgba(pele.mancha, 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py, it.r * 1.5, 0, PI2);
      c.fill();
    } else if (it.k === 'ferida') {
      desenharForma(c, it.forma, px, py, it.r * 1.15, pele.feridaBorda, 0.75);
      desenharForma(c, it.forma, px, py, it.r * 0.85, pele.carneViva, 0.95);
      desenharForma(c, it.forma, px + 0.5, py + 0.6, it.r * 0.45, pele.sangueSeco, 0.95);
    } else if (it.k === 'veia') {
      c.translate(px, py);
      c.rotate(it.ang + Math.atan2(dy, dx));
      c.beginPath();
      it.pts.forEach(([vx, vy], i) => (i ? c.lineTo(vx * it.r * 0.7, vy * it.r * 0.7) : c.moveTo(0, 0)));
      c.lineWidth = 1.1;
      c.lineCap = 'round';
      c.strokeStyle = rgba(pele.veia, 0.65);
      c.stroke();
      c.beginPath();
      c.moveTo(it.pts[2][0] * it.r * 0.7, it.pts[2][1] * it.r * 0.7);
      c.lineTo(it.pts[2][0] * it.r * 0.7 + 2.2, it.pts[2][1] * it.r * 0.7 + 3);
      c.stroke();
    } else if (it.k === 'arranhao') {
      c.translate(px, py);
      c.rotate(it.ang + Math.atan2(dy, dx) + Math.PI / 2);
      c.lineWidth = 1;
      c.strokeStyle = rgba(pele.sangueSeco, 0.85);
      for (let i = -1; i <= 1; i++) {
        c.beginPath();
        c.moveTo(i * 1.8, -it.r);
        c.lineTo(i * 1.8 + 0.5, it.r);
        c.stroke();
      }
    } else if (it.k === 'pus') {
      c.beginPath();
      c.arc(px, py, it.r, 0, PI2);
      c.fillStyle = pele.pus;
      c.fill();
      c.lineWidth = 0.8;
      c.strokeStyle = rgba(pele.contorno, 0.6);
      c.stroke();
    }
    c.restore();
  }
}

/* ==================================== MÃOS ==================================== */

export function desenharMao(ctx, C, wr, ang, abertura, esc, lado) {
  const pele = C.pal.pele;
  const ab = Math.max(0, Math.min(1, abertura));
  const T = { x: wr[0] + Math.cos(ang) * 5 * esc, y: wr[1] + Math.sin(ang) * 5 * esc, rot: ang, sx: esc, sy: esc };
  const F = (pts) => transformarPts(pts, T);
  const dedo = (bx, by, a, len, r0, r1) => {
    const tx = bx + Math.cos(a) * len;
    const ty = by + Math.sin(a) * len;
    const pts = capsula(bx, by, r0, tx, ty, r1, 0.2);
    pintarCel(ctx, F(pts), pele, { sombra: 1.2, luz: 0.9, contorno: 1.4 });
    const [ux, uy] = F([[tx - Math.cos(a) * 0.6, ty - Math.sin(a) * 0.6]])[0];
    ctx.beginPath();
    ctx.ellipse(ux, uy, 1.5 * esc, 1.1 * esc, ang + a, 0, PI2);
    ctx.fillStyle = '#c9b985';
    ctx.fill();
  };
  const f = 0.55 + 0.6 * ab;
  const lens = [6.6, 8.4, 8.2, 6.4].map((l) => l * f);
  const ang4 = [-0.4, -0.13, 0.13, 0.4].map((a) => a * (0.35 + ab));
  const bases = [[6, -5], [7.4, -1.7], [7.4, 1.7], [6, 5]];
  // polegar (lado de dentro)
  const sp = -lado;
  dedo(1.5, sp * 6, sp * (0.55 + 0.5 * ab), 6.8 * f + 1, 2.9, 2.2);
  for (let i = 0; i < 4; i++) dedo(bases[i][0], bases[i][1], ang4[i], lens[i], 2.6, 2);
  const palma = [[-5, -6.2], [2, -7.4], [6.8, -5.6], [8.2, 0], [6.8, 5.6], [2, 7.4], [-5, 6.2], [-7.2, 0]];
  pintarCel(ctx, F(palma), pele, {
    sombra: 1.8, luz: 1.2, contorno: 1.6,
    detalhes: (c) => {
      c.save();
      c.translate(T.x, T.y);
      c.rotate(T.rot);
      c.scale(esc, esc);
      c.strokeStyle = rgba(pele.veia, 0.6);
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(-3, -2.5);
      c.lineTo(2, -1.5);
      c.lineTo(5, -3);
      c.moveTo(2, -1.5);
      c.lineTo(4, 1.5);
      c.stroke();
      c.fillStyle = rgba(pele.sombra, 0.9);
      for (const [kx, ky] of bases) {
        c.beginPath();
        c.arc(kx - 0.5, ky, 1.2, 0, PI2);
        c.fill();
      }
      c.restore();
    },
  });
}

/* ==================================== BRAÇOS ==================================== */

export function desenharBraco(ctx, C, g, lado) {
  const { sh, el, wr, B } = g;
  const rb = C.m.braco.raio * B.esc;
  const pele = C.pal.pele;
  const itens = C.det.pele['braco' + lado];
  const cam = C.pal.camisa;
  // sombra projetada do braço sobre o corpo/chão
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,10,0.26)';
  ctx.beginPath();
  suavizar(ctx, capsula(sh[0] + 2.5, sh[1] + 3.2, rb * 1.05, wr[0] + 2.5, wr[1] + 3.2, rb * 0.7, 0.6), true);
  ctx.fill();
  ctx.restore();
  // braço (pele)
  pintarCel(ctx, capsula(sh[0], sh[1], rb, el[0], el[1], rb * 0.96, 0.6), pele, {
    sombra: 3, luz: 2, contorno: 2.1,
    detalhes: (c) => decorarPele(c, C, itens, 'u', sh, el, rb, rb * 0.96),
  });
  // antebraço
  pintarCel(ctx, capsula(el[0], el[1], rb * 0.94, wr[0], wr[1], rb * 0.78, 0.7), pele, {
    sombra: 2.6, luz: 1.8, contorno: 2,
    detalhes: (c) => decorarPele(c, C, itens, 'f', el, wr, rb * 0.94, rb * 0.78),
  });
  desenharMao(ctx, C, wr, B.a2, B.mao, B.esc * 1.2, lado === 'E' ? -1 : 1);
  // manga curta da camisa
  const fim = [lerp(sh[0], el[0], 0.6), lerp(sh[1], el[1], 0.6)];
  const dx = fim[0] - sh[0];
  const dy = fim[1] - sh[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  pintarCel(ctx, capsula(sh[0], sh[1], rb * 1.06, fim[0], fim[1], rb * 1.0, 0.5), cam, {
    sombra: 3.2, luz: 2.1, contorno: 2.3,
    detalhes: (c) => {
      c.lineCap = 'round';
      // barra da manga
      c.beginPath();
      c.moveTo(fim[0] - ux * 5 + nx * rb * 1.2, fim[1] - uy * 5 + ny * rb * 1.2);
      c.lineTo(fim[0] - ux * 5 - nx * rb * 1.2, fim[1] - uy * 5 - ny * rb * 1.2);
      c.lineWidth = 3.4;
      c.strokeStyle = rgba(cam.profunda, 0.5);
      c.stroke();
      c.save();
      c.setLineDash([2.8, 2.2]);
      c.beginPath();
      c.moveTo(fim[0] - ux * 7.6 + nx * rb * 1.2, fim[1] - uy * 7.6 + ny * rb * 1.2);
      c.lineTo(fim[0] - ux * 7.6 - nx * rb * 1.2, fim[1] - uy * 7.6 - ny * rb * 1.2);
      c.lineWidth = 0.9;
      c.strokeStyle = rgba(cam.costura, 0.85);
      c.stroke();
      c.restore();
      // dobras da manga
      for (const tt of [0.3, 0.6]) {
        const mx = lerp(sh[0], fim[0], tt);
        const my = lerp(sh[1], fim[1], tt);
        linhaCurva(c, mx + nx * rb, my + ny * rb, mx + ux * 3, my + uy * 3, mx - nx * rb * 0.7, my - ny * rb * 0.7, 1.4, cam.profunda, 0.45);
      }
      // emenda do ombro
      linhaCurva(c, sh[0] + ux * 4 + nx * rb * 1.1, sh[1] + uy * 4 + ny * rb * 1.1, sh[0] + ux * 8, sh[1] + uy * 8, sh[0] + ux * 4 - nx * rb * 1.1, sh[1] + uy * 4 - ny * rb * 1.1, 1.2, cam.costura, 0.7);
    },
  });
}

/* ================================ PERNAS E PÉS ================================ */

const SAPATO = [[-9, -6], [-4, -8], [6, -8.5], [14, -8], [20, -5.5], [23, -1.5], [23, 2], [20, 5.8], [14, 8], [6, 8.5], [-4, 8], [-9, 6], [-10.5, 0]];

export function desenharSapato(ctx, C, foot, rot, esc) {
  const sap = C.pal.sapato;
  const T = { x: foot[0], y: foot[1], rot, sx: esc, sy: esc };
  const grande = SAPATO.map(([x, y]) => [x * 1.07 + 0.5, y * 1.1]);
  pintarCel(ctx, transformarPts(grande, T), { base: sap.sola, luz: null, sombra: sap.sola, contorno: sap.contorno }, { sombra: 0, luz: 0, contorno: 2 });
  pintarCel(ctx, transformarPts(SAPATO, T), sap, {
    sombra: 2.6, luz: 1.8, contorno: 1.8,
    detalhes: (c) => {
      c.save();
      c.translate(T.x, T.y);
      c.rotate(rot);
      c.scale(esc, esc);
      linhaCurva(c, 14.5, -7.5, 19, 0, 14.5, 7.5, 1.3, sap.contorno, 0.7);
      for (const x of [-1, 3.5, 8]) linhaCurva(c, x, -4.2, x + 0.8, 0, x, 4.2, 1.5, sap.luz, 0.5);
      c.beginPath();
      c.ellipse(19, -2.2, 2.2, 1.3, 0, 0, PI2);
      c.fillStyle = rgba(sap.luz, 0.5);
      c.fill();
      c.restore();
    },
  });
}

function decorarCalca(c, C, lado, a, b, ra, rb, faixa) {
  const pal = C.pal.calca;
  const pele = C.pal.pele;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const P = (t, s) => {
    const r = lerp(ra, rb, t);
    return [a[0] + dx * t + nx * s * r, a[1] + dy * t + ny * s * r];
  };
  c.lineCap = 'round';
  // dobras de tecido
  for (const t of [0.32, 0.68]) {
    const p1 = P(t, -0.95);
    const p2 = P(t, 0.95);
    const cp = P(t + 0.12, 0);
    linhaCurva(c, p1[0] + 0.8, p1[1] + 0.8, cp[0] + 0.8, cp[1] + 0.8, p2[0] + 0.8, p2[1] + 0.8, 1.2, pal.luz, 0.3);
    linhaCurva(c, p1[0], p1[1], cp[0], cp[1], p2[0], p2[1], 1.5, pal.profunda, 0.45);
  }
  // costura lateral
  const s0 = P(0.02, lado === 'E' ? -0.62 : 0.62);
  const s1 = P(0.98, lado === 'E' ? -0.62 : 0.62);
  costuraEm(c, s0[0], s0[1], (s0[0] + s1[0]) / 2, (s0[1] + s1[1]) / 2, s1[0], s1[1], pal.costura);
  if (faixa === 1) {
    // barra (bainha) da calça
    const q1 = P(0.86, -1);
    const q2 = P(0.86, 1);
    c.beginPath();
    c.moveTo(q1[0], q1[1]);
    c.lineTo(q2[0], q2[1]);
    c.lineWidth = 3.6;
    c.strokeStyle = rgba(pal.profunda, 0.55);
    c.stroke();
  }
  for (const it of C.det.calca[lado]) {
    if (it.faixa !== faixa) continue;
    const [px, py] = P(it.t, it.s);
    if (it.k === 'sujeira') desenharForma(c, it.forma, px, py, it.r, C.pal.sujeira, 0.26);
    else if (it.k === 'desbotado') desenharForma(c, it.forma, px, py, it.r, pal.luz, 0.28);
    else if (it.k === 'sangue') {
      desenharForma(c, it.forma, px, py, it.r, C.pal.sangue, 0.55);
      desenharForma(c, it.forma, px + 0.4, py + 0.4, it.r * 0.55, '#3a0f0c', 0.55);
    } else if (it.k === 'joelho') {
      c.beginPath();
      c.ellipse(px, py, it.r, it.r * 0.85, 0, 0, PI2);
      c.fillStyle = rgba(pal.luz, 0.26);
      c.fill();
      linhaCurva(c, px - it.r * 0.9, py - 1, px, py - 3.5, px + it.r * 0.9, py - 1, 1.2, pal.profunda, 0.4);
    } else if (it.k === 'rasgo') {
      c.beginPath();
      suavizar(c, it.forma.map(([qx, qy]) => [px + qx * it.r, py + qy * it.r]), true);
      c.fillStyle = pele.sombra;
      c.fill();
      desenharForma(c, it.forma, px + 0.5, py + 0.7, it.r * 0.55, pele.carneViva, 0.85);
      c.beginPath();
      suavizar(c, it.forma.map(([qx, qy]) => [px + qx * it.r, py + qy * it.r]), true);
      c.lineWidth = 1.2;
      c.strokeStyle = pal.contorno;
      c.stroke();
    }
  }
}

export function desenharPerna(ctx, C, g, lado, rot, esc) {
  const r = C.m.perna.raio;
  const [hx, hy] = g.hip;
  const [kx, ky] = g.knee;
  const [fx, fy] = g.foot;
  desenharSapato(ctx, C, g.foot, rot, esc);
  pintarCel(ctx, capsula(hx, hy, r, kx, ky, r * 0.93, 1), C.pal.calca, {
    sombra: 3.4, luz: 2.2, contorno: 2.3,
    detalhes: (c) => decorarCalca(c, C, lado, g.hip, g.knee, r, r * 0.93, 0),
  });
  pintarCel(ctx, capsula(kx, ky, r * 0.92, fx, fy, r * 0.7, 0.6), C.pal.calca, {
    sombra: 3, luz: 2, contorno: 2.3,
    detalhes: (c) => decorarCalca(c, C, lado, g.knee, g.foot, r * 0.92, r * 0.7, 1),
  });
}

/* ==================================== CABEÇA ==================================== */

const CRANIO = metade([[-15.5, 0], [-14.6, 8], [-10, 13.8], [-1, 15.8], [8, 14.4], [14, 9.8], [16.8, 4], [17.4, 0]]);
const ORELHA = [[-3.4, -2.2], [0, -4.2], [3, -2.6], [3.6, 1], [0.5, 3.8], [-2.8, 2.4]];
const MASSA_LONGA = [
  [-4, -17], [-13, -20], [-22, -22], [-30, -19], [-36, -12], [-35, -6.5], [-43, -2],
  [-37, 3], [-41, 9], [-32, 15], [-23, 21.5], [-12, 20], [-3, 17],
];
const CABELO_CURTO_SUP = [
  [-16.6, 0], [-15.6, -9], [-11, -14.9], [-1, -16.9], [4.4, -15.8], [5.6, -11], [1.6, -7.4], [4.8, -3.2],
  [3.4, 2.6], [6.4, 7.2], [2.8, 11.8], [4.6, 15.4], [-1, 16.9], [-11, 14.9], [-15.6, 9],
];
const CABELO_LONGO_SUP = [
  [-16.5, 0], [-15.6, -9.5], [-11, -15.5], [-1, -17.4], [7, -16.2], [10.5, -11.5], [8.8, -6], [9.4, 0],
  [8.8, 6], [10.5, 11.5], [7, 16.2], [-1, 17.4], [-11, 15.5], [-15.6, 9.5],
];
const CABELO_CURTO_ROSTO = [
  [-19, 0], [-18, -9], [-15, -15.5], [-8, -17], [-8.2, -12], [-10.5, -7], [-8, -1.5], [-10.2, 4], [-8, 9], [-8.5, 15.5], [-15, 15.5], [-18, 9],
];
const CABELO_LONGO_ROSTO = [
  [-19, 0], [-18, -9], [-15, -15.5], [-6.5, -17.5], [-6, -12], [-8, -6], [-6.5, 0], [-8, 6], [-6, 12], [-6.5, 17.5], [-15, 15.5], [-18, 9],
];
const CABELO_PERFIL = [
  [-16.5, 2], [-15.5, -9], [-10, -15], [0, -17], [9, -15.5], [14.5, -10], [13, -5.5], [7, -3], [1, 0.5], [-6, 3.5], [-11, 5.5], [-15.5, 6],
];

function fios(c, cab, cx, cy, n, r0, r1, rotacao, curva) {
  c.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const a = rotacao + (k / n) * PI2;
    const x0 = cx + Math.cos(a) * r0;
    const y0 = cy + Math.sin(a) * r0;
    const x1 = cx + Math.cos(a + curva) * r1;
    const y1 = cy + Math.sin(a + curva) * r1;
    const mx = cx + Math.cos(a + curva * 0.4) * (r0 + r1) * 0.55;
    const my = cy + Math.sin(a + curva * 0.4) * (r0 + r1) * 0.55;
    linhaCurva(c, x0, y0, mx, my, x1, y1, 1.1, cab.sombra, 0.6);
    linhaCurva(c, x0 + 0.8, y0 + 0.8, mx + 0.8, my + 0.8, x1 + 0.6, y1 + 0.6, 0.8, cab.luz, 0.45);
  }
}

export function desenharCabeca(ctx, C, p) {
  const h = p.cabeca;
  const s = h.s * (C.m.cabeca.raio / 16);
  const T = { x: h.x, y: h.y, rot: h.rot, sx: s, sy: s };
  const F = (pts) => transformarPts(pts, T);
  const pele = C.pal.pele;
  const cab = C.pal.cabelo;
  const longo = C.m.cabelo === 'longo';
  const v = h.vista;
  const loc = (c, fn, extra = 0) => {
    c.save();
    c.translate(T.x, T.y);
    c.rotate(T.rot + extra);
    c.scale(s, s);
    fn(c);
    c.restore();
  };

  /* --- 1) massa de cabelo longo (atrás do crânio) --- */
  if (longo) {
    const extra = v === 'perfil' ? 1.25 : 0;
    const massa = transformarPts(MASSA_LONGA, { ...T, rot: T.rot + extra, sx: s * (v === 'perfil' ? 0.78 : v === 'rosto' ? 0.75 : 1) });
    pintarCel(ctx, massa, cab, {
      sombra: 4, luz: 2.4, contorno: 2.2,
      detalhes: (c) => loc(c, (q) => {
        for (let k = 0; k < 10; k++) {
          const y0 = -15 + k * 3.3;
          const x1 = -31 - (k % 3) * 3.4;
          const y1 = y0 * 1.3 + (k % 2 ? 2.5 : -2.5);
          linhaCurva(q, -6, y0, -18, y0 * 1.12 + (k % 2 ? 1.5 : -1.5), x1, y1, 1.3, cab.sombra, 0.8);
          linhaCurva(q, -6, y0 + 1, -18, y0 * 1.12 + 1, x1 + 1, y1 + 1, 0.9, cab.luz, 0.4);
        }
      }, extra),
    });
  }

  /* --- 2) orelhas --- */
  if (v !== 'perfil') {
    const yo = v === 'rosto' ? 16.4 : 16.8;
    for (const sg of [-1, 1]) {
      const pts = F(ORELHA.map(([x, y]) => [x - 1.2, y * sg + sg * yo]));
      pintarCel(ctx, pts, pele, {
        sombra: 1.4, luz: 1, contorno: 1.7,
        detalhes: (c) => {
          c.beginPath();
          c.arc(...F([[-1.2, sg * (yo - 0.2)]])[0], 1.3 * s, 0, PI2);
          c.fillStyle = rgba(pele.profunda, 0.7);
          c.fill();
        },
      });
    }
  }

  /* --- 3) mandíbula aberta (mordida) --- */
  if (v === 'sup' && h.boca > 0.02) {
    const b = h.boca;
    const ext = 9 * b;
    loc(ctx, (c) => {
      const mand = [[6, -9.5], [13, -10.5], [19 + ext, -7.5], [24 + ext * 1.2, 0], [19 + ext, 7.5], [13, 10.5], [6, 9.5]];
      pintarCel(c, mand, pele, { sombra: 2.2, luz: 1.4, contorno: 1.9 });
      const interior = [[12, -6.5], [17 + ext, -5], [20.5 + ext, 0], [17 + ext, 5], [12, 6.5]];
      c.beginPath();
      suavizar(c, interior, true);
      c.fillStyle = pele.boca;
      c.fill();
      c.fillStyle = pele.dente;
      for (let i = -2; i <= 2; i++) {
        const tx = 17.4 + ext - Math.abs(i) * 0.8;
        c.beginPath();
        c.moveTo(tx - 1.6, i * 2.1 - 0.9);
        c.lineTo(tx + 1.2, i * 2.1);
        c.lineTo(tx - 1.6, i * 2.1 + 0.9);
        c.fill();
      }
    });
  }

  /* --- 4) crânio --- */
  const crani = F(CRANIO);
  pintarCel(ctx, crani, pele, {
    sombra: 3.2, luz: 2.2, contorno: 2.3,
    detalhes: (c) => loc(c, (q) => {
      q.lineCap = 'round';
      if (v === 'sup') {
        q.beginPath();
        q.arc(0, 0, 13.2, -1.1, 1.1);
        q.lineWidth = 2.8;
        q.strokeStyle = rgba(pele.profunda, 0.5);
        q.stroke();
        desenharForma(q, [[0, -1], [0.9, -0.3], [1, 0.7], [0, 1], [-1, 0.2]], 9, -6, 1.9, pele.carneViva, 0.9);
        const g = q.createRadialGradient(10, 7.5, 0, 10, 7.5, 4);
        g.addColorStop(0, rgba(pele.mancha, 0.6));
        g.addColorStop(1, rgba(pele.mancha, 0));
        q.fillStyle = g;
        q.beginPath();
        q.arc(10, 7.5, 4, 0, PI2);
        q.fill();
      } else if (v === 'rosto') {
        const g = q.createRadialGradient(8, 10, 0, 8, 10, 5);
        g.addColorStop(0, rgba(pele.mancha, 0.6));
        g.addColorStop(1, rgba(pele.mancha, 0));
        q.fillStyle = g;
        q.beginPath();
        q.arc(8, 10, 5, 0, PI2);
        q.fill();
        desenharForma(q, [[0, -1], [0.9, -0.3], [1, 0.7], [0, 1], [-1, 0.2]], 6, -11, 2.8, pele.feridaBorda, 0.8);
        desenharForma(q, [[0, -1], [0.9, -0.3], [1, 0.7], [0, 1], [-1, 0.2]], 6.3, -10.8, 1.8, pele.carneViva, 0.95);
        desenharForma(q, [[0, -1], [0.9, -0.3], [1, 0.7], [0, 1], [-1, 0.2]], 6.5, -10.6, 0.9, pele.sangueSeco, 0.95);
      }
    }),
  });

  /* --- 5) traços do rosto --- */
  if (v === 'sup') {
    // nariz (aparece à frente da testa, indica a direção do olhar)
    const nariz = F([[14.5, -3.8], [18.6, -3], [21.3, 0], [18.6, 3], [14.5, 3.8]]);
    pintarCel(ctx, nariz, pele, { sombra: 1.6, luz: 1.2, contorno: 1.6 });
    loc(ctx, (c) => {
      for (const sg of [-1, 1]) {
        c.beginPath();
        c.ellipse(14.2, sg * 6.4, 1.8, 1.2, sg * 0.4, 0, PI2);
        c.fillStyle = pele.olho;
        c.fill();
        c.beginPath();
        c.arc(14.7, sg * 6.5, 0.6, 0, PI2);
        c.fillStyle = '#2b2a22';
        c.fill();
        linhaCurva(c, 11.8, sg * 9.6, 13.5, sg * 6, 12.4, sg * 3.8, 1.6, pele.contorno, 0.85);
      }
    });
  } else if (v === 'rosto') {
    loc(ctx, (c) => {
      c.lineCap = 'round';
      for (const sg of [-1, 1]) {
        c.beginPath();
        c.ellipse(-2.6, sg * 6.4, 4.6, 3.4, sg * 0.25, 0, PI2);
        c.fillStyle = rgba(pele.profunda, 0.8);
        c.fill();
        c.beginPath();
        c.ellipse(-2.4, sg * 6.4, 2.8, 2.1, sg * 0.25, 0, PI2);
        c.fillStyle = pele.olho;
        c.fill();
        c.lineWidth = 0.8;
        c.strokeStyle = rgba(pele.contorno, 0.7);
        c.stroke();
        c.beginPath();
        c.arc(-2.2, sg * 6.5, 1.05, 0, PI2);
        c.fillStyle = '#2b2a22';
        c.fill();
        linhaCurva(c, -4.8, sg * 4.3, -2.6, sg * 3.9, -0.2, sg * 4.4, 1.4, pele.contorno, 0.8);
        linhaCurva(c, -7.2, sg * 11, -6, sg * 6.8, -5.6, sg * 2.8, 1.9, cab.sombra, 0.9);
      }
      // nariz visto de cima
      c.beginPath();
      c.ellipse(5.4, 0, 3.4, 3.8, 0, 0, PI2);
      c.fillStyle = rgba(pele.luz, 0.8);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = rgba(pele.contorno, 0.75);
      c.stroke();
      for (const sg of [-1, 1]) {
        linhaCurva(c, -0.5, sg * 2.3, 2.2, sg * 3, 3.6, sg * 3.2, 1.2, pele.profunda, 0.6);
        c.beginPath();
        c.ellipse(6.6, sg * 1.8, 1.1, 0.8, 0, 0, PI2);
        c.fillStyle = pele.boca;
        c.fill();
      }
      // boca aberta
      c.beginPath();
      c.ellipse(11.4, 0, 3.6, 6.3, 0, 0, PI2);
      c.fillStyle = pele.boca;
      c.fill();
      c.lineWidth = 1.2;
      c.strokeStyle = rgba(pele.contorno, 0.9);
      c.stroke();
      c.fillStyle = pele.dente;
      for (let i = -2; i <= 2; i++) {
        c.fillRect(8.4, i * 2.1 - 0.8, 1.7, 1.6);
        if (Math.abs(i) < 2) c.fillRect(13.2, i * 2.1 + 0.2, 1.5, 1.4);
      }
      // sangue escorrendo
      c.beginPath();
      c.moveTo(12.8, 5.2);
      c.quadraticCurveTo(15.5, 8, 16.2, 6);
      c.lineWidth = 2;
      c.strokeStyle = rgba(pele.sangueSeco, 0.9);
      c.stroke();
    });
  } else if (v === 'perfil') {
    loc(ctx, (c) => {
      c.lineCap = 'round';
      // olho semicerrado
      c.beginPath();
      c.ellipse(11, 2.5, 3.4, 2.5, 0.1, 0, PI2);
      c.fillStyle = rgba(pele.profunda, 0.8);
      c.fill();
      c.beginPath();
      c.ellipse(11.2, 2.6, 2.2, 1.6, 0.1, 0, PI2);
      c.fillStyle = pele.olho;
      c.fill();
      c.beginPath();
      c.arc(11.8, 2.7, 0.9, 0, PI2);
      c.fillStyle = '#2b2a22';
      c.fill();
      linhaCurva(c, 7.6, 1, 11, -0.4, 14.4, 1.2, 1.5, pele.contorno, 0.85);
      // nariz
      const nar = [[15.5, -0.5], [20.5, 3.5], [21.3, 6.2], [16.5, 7.8]];
      pintarCel(c, nar, pele, { sombra: 1.4, luz: 1, contorno: 1.5 });
      // boca entreaberta
      linhaCurva(c, 10.5, 12.6, 14, 12.2, 17.2, 9.8, 1.8, pele.boca, 0.95);
      linhaCurva(c, 17.2, 9.8, 17.8, 10.6, 17, 11.6, 1, pele.contorno, 0.8);
    });
  }

  /* --- 6) cabelo (sobre o crânio) --- */
  let cabeloPts;
  if (v === 'sup') cabeloPts = longo ? CABELO_LONGO_SUP : CABELO_CURTO_SUP;
  else if (v === 'rosto') cabeloPts = longo ? CABELO_LONGO_ROSTO : CABELO_CURTO_ROSTO;
  else if (v === 'perfil') cabeloPts = longo ? CABELO_PERFIL.map(([x, y]) => [x * 1.02, y * 1.02 - 0.8]) : CABELO_PERFIL;
  else cabeloPts = CRANIO.map(([x, y]) => [x * 1.07 - 0.2, y * 1.07]);
  const fundirNaMassa = longo && v === 'sup';
  pintarCel(ctx, F(cabeloPts), cab, {
    sombra: 2.8, luz: 2, contorno: fundirNaMassa ? 0 : 2.1,
    detalhes: (c) => loc(c, (q) => {
      if (v === 'sup') {
        fios(q, cab, -3, 1, longo ? 12 : 9, 3, 15, 0, 0.45);
        if (longo) linhaCurva(q, 11, 0, 3, 0, -8, 0, 1.5, cab.contorno, 0.8);
        else {
          // falha no couro cabeludo (infecção)
          desenharForma(q, [[-1, -0.4], [-0.2, -1], [1, -0.6], [0.9, 0.5], [-0.3, 1]], -7, 6.5, 4.4, pele.sombra, 1);
          desenharForma(q, [[-1, -0.4], [-0.2, -1], [1, -0.6], [0.9, 0.5], [-0.3, 1]], -6.5, 7, 2.2, pele.mancha, 0.8);
          q.beginPath();
          q.arc(-8, 5.4, 0.9, 0, PI2);
          q.fillStyle = pele.sangueSeco;
          q.fill();
        }
      } else if (v === 'nuca') {
        fios(q, cab, 3, 0, longo ? 14 : 10, 2, 16, 0.3, 0.9);
        if (!longo) desenharForma(q, [[-1, -0.4], [-0.2, -1], [1, -0.6], [0.9, 0.5], [-0.3, 1]], -4, 4.5, 4.6, pele.sombra, 1);
        if (!longo) desenharForma(q, [[-1, -0.4], [-0.2, -1], [1, -0.6], [0.9, 0.5], [-0.3, 1]], -3.7, 4.8, 2.6, pele.carneViva, 0.8);
      } else if (v === 'rosto') {
        for (let k = 0; k < 7; k++) {
          const y0 = -14 + k * 4.6;
          linhaCurva(q, -9, y0, -14, y0 * 1.1, -19.5, y0 * 1.2, 1.1, cab.sombra, 0.8);
        }
      } else {
        fios(q, cab, -4, -5, longo ? 12 : 9, 2, 14, 0.5, 0.5);
      }
    }),
  });

  if (fundirNaMassa) {
    ctx.beginPath();
    suavizar(ctx, F(cabeloPts.slice(3, 12)), false);
    ctx.lineWidth = 2.1;
    ctx.strokeStyle = cab.contorno;
    ctx.stroke();
  }

  /* --- 7) orelha de perfil (sobre o cabelo e o crânio) --- */
  if (v === 'perfil') {
    const orelha = F(ORELHA.map(([x, y]) => [x * 1.35 - 2.5, y * 1.35 + 3]));
    pintarCel(ctx, orelha, pele, {
      sombra: 1.4, luz: 1, contorno: 1.7,
      detalhes: (c) => {
        c.beginPath();
        c.arc(...F([[-2.2, 3.2]])[0], 1.6 * s, 0, PI2);
        c.fillStyle = rgba(pele.profunda, 0.8);
        c.fill();
      },
    });
  }

  /* --- 8) dentes superiores durante a mordida --- */
  if (v === 'sup' && h.boca > 0.25) {
    loc(ctx, (c) => {
      c.fillStyle = pele.dente;
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(17.2, i * 2.1 - 0.9);
        c.lineTo(19.4, i * 2.1);
        c.lineTo(17.2, i * 2.1 + 0.9);
        c.fill();
      }
    });
  }
}
