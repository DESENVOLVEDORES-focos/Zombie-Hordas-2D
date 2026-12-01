// Rastejante — executivo que perdeu uma perna e se arrasta pelo chão.
// Corpo baixo e comprido, coluna exposta, cabelo longo e ensebado cobrindo o rosto,
// um olho leitoso e uma órbita vazia.
import { beginBody, endBody, ell, circ, line, limb, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawCrawler(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [-2, 3, 17, 9], tilt: 0.35 });
  if (!b) return;
  const ph = z.walk, sl = Math.sin(ph);
  const skin = fl(z, pal.skin), jacket = fl(z, pal.jacket), pants = fl(z, pal.pants), shirt = fl(z, pal.shirt);

  // pernas arrastadas: uma inteira e outra amputada
  limb(ctx, -8, -3, -19 - sl * 1.5, -5 + sl * 2, 2.5, 4, pants);
  ell(ctx, -20.5 - sl * 1.5, -5 + sl * 2, 2.7, 1.7, fl(z, pal.shoe));
  limb(ctx, -8, 3.5, -14 + sl * 1.5, 5 - sl * 2, -2, 4, pants);
  circ(ctx, -15.2 + sl * 1.5, 5 - sl * 2, 2.1, fl(z, pal.blood));
  // braços puxando o corpo, dedos em garra
  for (const s of [-1, 1]) {
    const p = Math.sin(ph + (s > 0 ? Math.PI : 0));
    const hx = 12 + z.swing * 8 + p * 4.5, hy = s * 8.8;
    limb(ctx, 3, s * 5.5, hx, hy, s * 2.5, 3.2, skin);
    if (!b.flash) for (const k of [-1, 0, 1]) line(ctx, hx, hy, hx + 2.8, hy + k * 1.5, 0.9, pal.nail);
  }
  // tronco: paletó rasgado, camisa e coluna à mostra
  ell(ctx, -1, 0, 10.5, 6.2, jacket);
  ell(ctx, -2.5, 0, 6.2, 2.7, shirt);
  if (!b.flash) {
    for (let i = 0; i < 6; i++) circ(ctx, -7.5 + i * 2.3, 0, 0.9, pal.bone);
    ell(ctx, 2, -3.6, 2.2, 1.2, pal.blood, 0.4);
  }
  ell(ctx, 6.6, 0, 2.2, 4.8, shirt); // gola da camisa
  // cabeça baixa, grande para o corpo
  ell(ctx, 11, 0, 5.2, 5.4, skin);
  if (!b.flash) {
    ell(ctx, 15.7, 0, 1.4 + z.mouth * 1.4, 2.3, pal.mouth); // mandíbula caída
    circ(ctx, 14.3, -2.4, 1.3, pal.eye);                   // olho leitoso
    circ(ctx, 14.3, 2.4, 1.4, '#140c0c');                  // órbita vazia
    ctx.strokeStyle = pal.hair; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {   // cabelo longo e ralo caído sobre o rosto
      ctx.beginPath(); ctx.moveTo(7.5, i * 1.4);
      ctx.quadraticCurveTo(12.5, i * 2.1 + Math.sin(ph + i) * 0.8, 16.8 + (i % 2) * 1.6, i * 2.8 + Math.sin(ph + i) * 0.6);
      ctx.stroke();
    }
  }
  endBody(ctx);
}
