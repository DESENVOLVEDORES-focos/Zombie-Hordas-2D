import { defineAsset } from '../../../../../../shared/assetBase.js';
import { TAU, glow, bump, circ } from '../../../../../../shared/zombieBase.js';

// Marca de chamado de reforços no chão: anéis pulsantes, clarão e raios. Indica o ponto
// por onde os reforços chegam (os reforços em si são figurantes da cena).
export default defineAsset({
  id: 'reinforcement-call', kind: 'effect', label: 'Chamado de reforços (marcador)',
  description: 'Anéis vermelhos pulsantes com raios; surge, pulsa e some.',
  cell: [64, 64], duration: 1.6, frames: 10, loop: false,
  draw(ctx, t) {
    const a = bump(t, 0, 1) ** 0.6;
    glow(ctx, 0, 0, 24, '#ff3a30', 0.55 * a);
    for (let i = 0; i < 3; i++) {
      const k = (t * 2.2 + i / 3) % 1;
      ctx.strokeStyle = `rgba(255,90,70,${(1 - k) * a})`; ctx.lineWidth = 1.6 * (1 - k) + 0.5;
      ctx.beginPath(); ctx.arc(0, 0, 4 + k * 24, 0, TAU); ctx.stroke();
    }
    ctx.strokeStyle = `rgba(255,200,160,${0.8 * a})`; ctx.lineWidth = 0.9;
    for (let i = 0; i < 10; i++) { const r = (i / 10) * TAU + t * 2; ctx.beginPath(); ctx.moveTo(Math.cos(r) * 5, Math.sin(r) * 5); ctx.lineTo(Math.cos(r) * (11 + (i % 2) * 5), Math.sin(r) * (11 + (i % 2) * 5)); ctx.stroke(); }
    circ(ctx, 0, 0, 3 * a, '#fff2e0');
  },
});
