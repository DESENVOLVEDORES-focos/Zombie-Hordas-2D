// Corredor (frenetic) — esportista magro, inclinado para a frente, pernas e braços
// bombeando. Cabeça alongada com bandana, cabelo espetado jogado para trás,
// olhos arregalados laranja e boca escancarada.
import { beginBody, endBody, ell, circ, line, limb, poly, rrect, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawRunner(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [0, 3, 10, 7.5] });
  if (!b) return;
  const ph = z.walk, lean = z.lean, amp = 1 + lean * 1.1;
  const skin = fl(z, pal.skin), jersey = fl(z, pal.jersey), shorts = fl(z, pal.shorts);

  // pernas (aparecem à frente/atrás do tronco)
  for (const s of [-1, 1]) {
    const st = Math.sin(ph + (s > 0 ? Math.PI : 0)) * 6 * amp;
    line(ctx, st - 3, s * 3.6, st + 3, s * 3.6, 3.2, shorts);
    ell(ctx, st + 5.2, s * 3.6, 3, 1.8, fl(z, pal.shoe));
  }
  // braços bombeando em direções opostas
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI));
    const hx = 3 + z.swing * 14 + sw * 7.5 * amp;
    limb(ctx, 0.5, s * 5.6, hx, s * 10.5, -s * 3.2, 2.8, skin);
    circ(ctx, hx, s * 10.5, 1.7, skin);
  }
  // tronco estreito com camisa de corrida
  const tx = 0.5 + lean * 1.6;
  ell(ctx, tx, 0, 5.3, 9, jersey);
  if (!b.flash) {
    line(ctx, tx - 4, -2.3, tx + 4, -2.3, 1.1, pal.stripe, 'butt');
    line(ctx, tx - 4, 2.3, tx + 4, 2.3, 1.1, pal.stripe, 'butt');
    rrect(ctx, tx - 4.8, -1.6, 2.6, 3.2, 0.5, pal.stripe); // número nas costas
  }
  // cabeça alongada empurrada para a frente
  const hx = 5.4 + lean * 2.2;
  if (!b.flash) {
    for (let i = -2; i <= 2; i++) { // cabelo espetado para trás
      const tipX = hx - 9 + Math.abs(i) * 1.4, tipY = i * 2.6 + Math.sin(ph * 2 + i) * 0.8;
      poly(ctx, [[hx - 1, i * 1.9 - 1.2], [tipX, tipY], [hx - 1, i * 1.9 + 1.2]], pal.hair);
    }
  }
  ell(ctx, hx, 0, 5.4, 4.3, skin);
  if (!b.flash) {
    ell(ctx, hx + 4.4, 0, 1.5 + z.mouth * 1.3, 2.3, pal.mouth); // boca aberta
    line(ctx, hx + 3.6, -1.4, hx + 3.6, 1.4, 0.8, pal.teeth, 'butt');
    line(ctx, hx - 1.2, -4.3, hx - 1.2, 4.3, 1.7, pal.band, 'butt'); // bandana
    for (const s of [-1, 1]) { // olhos arregalados
      ell(ctx, hx + 2.6, s * 2.1, 1.5, 1.15, '#f6f2e0');
      circ(ctx, hx + 3, s * 2.1, 0.7, pal.eye);
    }
  }
  endBody(ctx);
}
