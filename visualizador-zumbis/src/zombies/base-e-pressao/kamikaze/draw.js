// Kamikaze (Velocista Bomba) — magro, com tanque explosivo vermelho amarrado nas costas.
// Cabeça careca costurada, olhos esbugalhados com pupilas vermelhas minúsculas,
// grito escancarado. Na mão, um detonador. `special` (0..1) infla e acende o tanque.
import { beginBody, endBody, ell, circ, line, limb, rrect, glow, mix, fl } from '../../../shared/zombieBase.js';
import { palette } from './palette.js';

export function drawKamikaze(ctx, z, pal = palette) {
  const b = beginBody(ctx, z, { shadow: [-1, 3, 11, 8] });
  if (!b) return;
  const ph = z.walk, sp = z.special, lean = z.lean, amp = 1 + lean * 0.8;
  const skin = fl(z, pal.skin), tee = fl(z, pal.tee);
  const blink = Math.sin(z.time * (6 + sp * 30)) > 0 ? 1 : 0.25;

  // braços finos: o direito pende, o esquerdo segura o detonador
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? 0 : Math.PI));
    const hx = 4 + z.swing * 10 + sw * 6 * amp, hy = s * 10;
    limb(ctx, 0.5, s * 5.4, hx, hy, -s * 2.8, 2.6, skin);
    circ(ctx, hx, hy, 1.6, skin);
    if (s < 0 && !b.flash) { rrect(ctx, hx - 0.5, hy - 1.6, 4, 3.2, 0.8, '#2b2f36'); circ(ctx, hx + 2.8, hy, 0.9, pal.pupil); }
  }
  // tronco estreito de camiseta
  ell(ctx, 0.8 + lean, 0, 5.4, 9, tee);
  // tanque explosivo (cápsula transversal nas costas)
  const swell = 1 + sp * 0.28, tc = mix(pal.tank, '#ffb347', sp * 0.8);
  if (sp > 0.05) glow(ctx, -7.5, 0, 14 * swell, '#ff7a1a', 0.55 * sp);
  rrect(ctx, -11 * swell, -8.6 * swell, 7.4 * swell, 17.2 * swell, 3.4 * swell, fl(z, tc), '#6b1d14', 0.7);
  if (!b.flash) {
    line(ctx, -7.3, -8.2 * swell, -7.3, 8.2 * swell, 1.1, pal.band, 'butt');                // faixa branca
    for (let i = -2; i <= 2; i++) line(ctx, -10.4 * swell, i * 2.8 + 1, -9 * swell, i * 2.8 - 0.4, 1, pal.hazard); // listras de perigo
    circ(ctx, -7.4, 0, 1.5, pal.metal);                                                   // válvula
    line(ctx, -7.4, 8.4 * swell, -5.6, 11.8 * swell, 0.8, '#d8c9a0');                     // pavio
    circ(ctx, -5.6, 11.8 * swell, 1.3 + sp * 1.2, pal.fuse);
    glow(ctx, -5.6, 11.8 * swell, 4 + sp * 6, '#ffd36b', 0.8);
    circ(ctx, -8.6, -5.4, 1.2, `rgba(255,50,40,${blink})`);                               // luz piscando
    line(ctx, -1, -9, 1.5, -5.5, 0.9, pal.strap); line(ctx, -1, 9, 1.5, 5.5, 0.9, pal.strap);
    line(ctx, -4.5, -8.4, 4.6, -4, 1.1, pal.strap); line(ctx, -4.5, 8.4, 4.6, 4, 1.1, pal.strap); // alças
  }
  // cabeça careca costurada
  const hx = 4.6 + lean * 1.2;
  ell(ctx, hx, 0, 5, 5.8, skin);
  if (!b.flash) {
    for (const s of [-1, 1]) circ(ctx, hx - 0.5, s * 5.9, 1.2, mix(pal.skin, '#000000', 0.2)); // orelhas grandes
    line(ctx, hx - 4, 0, hx + 1.2, 0, 0.8, pal.stitch);                                       // costura no couro cabeludo
    for (let i = 0; i < 4; i++) line(ctx, hx - 3.4 + i * 1.5, -1.2, hx - 3.4 + i * 1.5, 1.2, 0.7, pal.stitch);
    for (const s of [-1, 1]) { circ(ctx, hx + 2.6, s * 2.5, 1.8, pal.eye); circ(ctx, hx + 3.2, s * 2.5, 0.65, pal.pupil); }
    ell(ctx, hx + 4.4, 0, 1.3 + z.mouth * 1.2, 2.6, pal.mouth);                               // grito
    line(ctx, hx + 3.7, -1.6, hx + 3.7, 1.6, 0.7, pal.eye, 'butt');
  }
  endBody(ctx);
}
