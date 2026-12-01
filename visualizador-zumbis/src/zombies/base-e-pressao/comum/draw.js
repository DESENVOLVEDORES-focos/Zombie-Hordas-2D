// Zumbi Comum — civil urbano. Silhueta idêntica ao código de referência do jogo
// (sombra, tronco oval, braços à frente, cabeça pequena, rosto escuro),
// com detalhes discretos: olhos pálidos, fios de cabelo, ferida e gola.
import { beginBody, endBody, ell, circ, fl, mix } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawCommon(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 3, 12, 10] });
  if (!b) return;
  const phase = z.walk;
  const reach = 7 + z.swing * 9 + (b.dead ? -4 : 0);
  const skin = fl(z, pal.skin, '#ffffff');
  const cloth = fl(z, pal.cloth, '#f0f0f0');

  // Braços
  ctx.strokeStyle = skin;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(reach + Math.sin(phase) * 3, -8);
  ctx.moveTo(0, 8);
  ctx.lineTo(reach - Math.sin(phase) * 3, 8);
  ctx.stroke();

  // Tronco
  ell(ctx, 0, 0, 7, 11.5, cloth);
  // Detalhe da roupa
  circ(ctx, -1, 4, 3, pal.detail);

  if (!b.flash) {
    // gola da camisa e manga rasgada com ferida
    ctx.strokeStyle = pal.collar; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(1.2, 0, 7.4, -1.0, 1.0); ctx.stroke();
    ell(ctx, 0.6, -9.3, 2.1, 1.3, skin);
    circ(ctx, 1.6, -9.6, 0.9, pal.wound);
  }

  // Cabeça
  circ(ctx, 2, 0, 5.6, skin);
  if (!b.flash) {
    // orelhas
    circ(ctx, 1.4, -5.6, 1.1, mix(pal.skin, '#000000', 0.18));
    circ(ctx, 1.4, 5.6, 1.1, mix(pal.skin, '#000000', 0.18));
  }
  // Rosto (meia-lua escura, exatamente como no jogo)
  ctx.fillStyle = z.hitFlash > 0 ? '#ddd' : pal.face;
  ctx.beginPath();
  ctx.arc(0.5, 0, 5.4, Math.PI * 0.55, Math.PI * 1.45);
  ctx.fill();

  if (!b.flash) {
    // fios de cabelo ralo sobre a parte escura
    for (const a of [2.35, 2.85, 3.4, 3.95]) {
      ctx.strokeStyle = pal.hair; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2 + Math.cos(a) * 4.4, Math.sin(a) * 4.4);
      ctx.lineTo(2 + Math.cos(a) * 6.5, Math.sin(a) * 6.5);
      ctx.stroke();
    }
    // olhos pálidos e boca entreaberta na frente da cabeça
    for (const s of [-1, 1]) { circ(ctx, 5.5, s * 2.2, 0.95, pal.eye); circ(ctx, 5.8, s * 2.2, 0.4, pal.face); }
    ctx.strokeStyle = '#4a1f1f'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(7, -1.2); ctx.lineTo(7, 1.2); ctx.stroke();
  }
  endBody(ctx);
}
