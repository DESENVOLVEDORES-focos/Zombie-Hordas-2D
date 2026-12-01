import { defineAsset } from '../../../../../shared/assetBase.js';
import { TAU, rng, glow, circ } from '../../../../../shared/zombieBase.js';

// Cone de sucção do Devorador: setor/triângulo entre o alvo e a boca (origem = boca,
// abre para +X). Chevrons e partículas fluem EM DIREÇÃO À BOCA em espiral.
export default defineAsset({
  id: 'suction-cone', kind: 'effect', label: 'Cone de sucção',
  description: 'Triângulo/cone translúcido com chevrons e partículas convergindo para a boca.',
  cell: [170, 170], origin: [8, 85], duration: 0.8, frames: 10, loop: true,
  draw(ctx, t, p = {}) {
    const L = p.len ?? 156, H = 0.5, R = rng(88);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, L);
    g.addColorStop(0, 'rgba(255,74,90,0.55)'); g.addColorStop(0.5, 'rgba(180,40,90,0.22)'); g.addColorStop(1, 'rgba(120,30,120,0.07)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, L, -H, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,170,0.85)'; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]); ctx.lineDashOffset = t * 20;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-H) * L, Math.sin(-H) * L); ctx.arc(0, 0, L, -H, H); ctx.lineTo(0, 0); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {    // chevrons fluindo para a boca
      const k = 1 - ((t + i / 7) % 1), r = 14 + k * (L - 20), w = H * 0.8 * (r / L) + 0.1;
      ctx.strokeStyle = `rgba(255,190,200,${0.15 + 0.7 * (1 - k)})`; ctx.lineWidth = 2.2 * (1 - k * 0.5) + 0.6;
      ctx.beginPath(); ctx.moveTo(r + 5, -Math.sin(w) * r * 0.9); ctx.lineTo(r - 4, 0); ctx.lineTo(r + 5, Math.sin(w) * r * 0.9); ctx.stroke();
    }
    for (let j = 0; j < 26; j++) {   // partículas em espiral
      const k = 1 - ((t * 1.2 + R()) % 1), r = 8 + k * (L - 10), an = (R() - 0.5) * 2 * H * (r / L) + Math.sin(k * 9 + j) * 0.12;
      circ(ctx, Math.cos(an) * r, Math.sin(an) * r, 0.9 + R() * 1.4, `rgba(255,${190 + (j % 3) * 20},200,${0.3 + 0.6 * (1 - k)})`);
    }
    glow(ctx, 0, 0, 18, '#ff4a5a', 0.6);
  },
});
