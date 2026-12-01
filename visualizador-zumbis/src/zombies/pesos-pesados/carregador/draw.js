// Carregador (Ariete) — presidiário de macacão laranja com um capacete de aço em forma de
// aríete (cunha com chifres). Corpo inclinado para a frente, braços algemados jogados para
// trás. `lean` (0..1) = inclinação da investida; `charge` (0..1) = olhos em brasa/ tensão.
import { beginBody, endBody, ell, circ, line, limb, poly, rrect, glow, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawCharger(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [1, 4, 18, 16] });
  if (!b) return;
  const ph = z.walk, lean = z.lean, c = z.charge, f = b.flash, sw = z.swing;
  const skin = fl(z, pal.skin), suit = fl(z, pal.suit);
  const hx = 7.4 + lean * 4.2 + sw * 3;

  for (const s of [-1, 1]) {   // pés (aparecem sob o tronco)
    const st = Math.sin(ph + (s > 0 ? Math.PI : 0)) * (4 + 5 * lean);
    ell(ctx, st + 5.4, s * 5.4, 5, 2.8, fl(z, pal.shoe));
  }
  // braços algemados, jogados para trás na investida
  const hands = [];
  for (const s of [-1, 1]) {
    const hxA = 3 - lean * 9 + Math.sin(ph + (s > 0 ? 0 : Math.PI)) * (1.5 + 2.5 * lean) + sw * 12, hyA = s * (13.2 - lean * 1.4);
    limb(ctx, 0, s * 12.4, hxA, hyA, -s * 2.2, 6, suit); circ(ctx, hxA, hyA, 3.6, skin);
    if (!f) { ctx.strokeStyle = pal.chain; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hxA - 1.6, hyA, 2.7, 0, 6.3); ctx.stroke(); }
    hands.push([hxA, hyA]);
  }
  if (!f) { line(ctx, hands[0][0] - 1.6, hands[0][1] + 2, hands[1][0] - 1.6, hands[1][1] - 2, 0.9, pal.chain); }
  // tronco inclinado
  ell(ctx, 1 + lean * 2, 0, 10.6, 15.2, suit);
  if (!f) {
    for (const x of [-7.4, -4.4, -1.4]) line(ctx, x + lean * 2, -11, x + lean * 2, 11, 1.2, pal.stripe, 'butt');  // listras nas costas
    rrect(ctx, -9.6 + lean * 2, -3, 3.6, 6, 0.6, pal.number);
  }
  // capacete-aríete
  poly(ctx, [[hx - 6, -6.6], [hx + 3, -7.6], [hx + 11, -3.6], [hx + 13.6, 0], [hx + 11, 3.6], [hx + 3, 7.6], [hx - 6, 6.6]], fl(z, pal.steel), pal.steelDark, 1);
  if (!f) {
    for (const s of [-1, 1]) {
      line(ctx, hx - 5, s * 3.2, hx + 10, s * 1.5, 0.8, pal.steelDark, 'butt');
      circ(ctx, hx - 3, s * 5.2, 0.7, pal.steelLight);
      ctx.strokeStyle = pal.horn; ctx.lineWidth = 2.4; ctx.lineCap = 'round';                 // chifres curvos
      ctx.beginPath(); ctx.moveTo(hx + 1, s * 7); ctx.quadraticCurveTo(hx + 6, s * 13.4, hx + 12, s * 9.6); ctx.stroke();
      ctx.strokeStyle = '#8a8268'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(hx + 1, s * 7.4); ctx.quadraticCurveTo(hx + 6, s * 13.8, hx + 12, s * 10); ctx.stroke();
      glow(ctx, hx + 9.6, s * 1.7, 3 + c * 4, pal.eye, 0.4 + c * 0.5); circ(ctx, hx + 9.6, s * 1.7, 0.9 + c * 0.3, pal.eye);   // olhos na fresta
    }
    line(ctx, hx - 6, 0, hx + 13, 0, 1, pal.steelLight, 'butt');
    line(ctx, hx + 1, -2, hx + 7, -2.6, 0.4, '#aab');
  }
  endBody(ctx);
}
