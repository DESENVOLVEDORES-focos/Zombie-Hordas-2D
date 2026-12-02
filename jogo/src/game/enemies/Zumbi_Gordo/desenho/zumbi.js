/**
 * Desenha UM quadro do Zumbi Gordo a partir de uma pose.
 * Ordem de pintura (de baixo para cima):
 *   sombras -> pernas/pés -> braços "por baixo" -> torso (barriga + camisa)
 *   -> braços -> cabeça (cabelo, rosto)
 *
 * O ctx deve estar com a origem no pivô do sprite.
 */

import { aplicarT } from './utilitarios.js';
import { desenharSombras, desenharTorso, desenharBraco, desenharPerna, desenharCabeca } from './partes.js';

/** Calcula as posições finais de ombros, cotovelos, mãos, quadris, joelhos e pés. */
export function calcularGeometria(C, pose) {
  const t = pose.torso;
  const T = { x: t.x, y: t.y, rot: t.rot, sx: t.sx, sy: t.sy };
  const G = {};
  for (const lado of ['E', 'D']) {
    const B = pose['braco' + lado];
    const sh = aplicarT(T, pose['ombro' + lado]);
    const L1 = C.m.braco.l1 * B.l1;
    const L2 = C.m.braco.l2 * B.l2;
    const el = [sh[0] + Math.cos(B.a1) * L1, sh[1] + Math.sin(B.a1) * L1];
    const wr = [el[0] + Math.cos(B.a2) * L2, el[1] + Math.sin(B.a2) * L2];
    G['braco' + lado] = { sh, el, wr, B };
    const P = pose['perna' + lado];
    const hip = aplicarT(T, pose['quadril' + lado]);
    const foot = [P.x, P.y];
    const knee = [(hip[0] + foot[0]) / 2 + P.jx, (hip[1] + foot[1]) / 2 + P.jy];
    G['perna' + lado] = { hip, knee, foot, P };
  }
  return G;
}

export function desenharZumbi(ctx, C, pose) {
  const G = calcularGeometria(C, pose);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (C.sombra) desenharSombras(ctx, C, pose, G);
  for (const lado of ['E', 'D']) {
    const g = G['perna' + lado];
    desenharPerna(ctx, C, g, lado, g.P.rot, g.P.esc);
  }
  for (const lado of ['E', 'D']) if (G['braco' + lado].B.abaixo > 0.5) desenharBraco(ctx, C, G['braco' + lado], lado);
  desenharTorso(ctx, C, pose);
  for (const lado of ['E', 'D']) if (G['braco' + lado].B.abaixo <= 0.5) desenharBraco(ctx, C, G['braco' + lado], lado);
  desenharCabeca(ctx, C, pose);
  ctx.restore();
}
