/**
 * ANIMAÇÃO: caminhada  (id: "caminhada")
 * Passos lentos e pesados. Ciclo de 8 quadros (2 passos): o pé "pisa" nos
 * quadros 2 e 6 (mantidos mais tempo), o corpo balança de lado, a barriga
 * balança com atraso e a cabeça acompanha com folga.
 */
import { pose } from '../desenho/poses.js';
import { definirAnimacao, PI2 } from './_comum.js';

export const caminhada = definirAnimacao('caminhada', {
  descricao: 'Caminhada lenta e pesada, com balanço lateral do corpo e da barriga.',
  inicio: 'Estado CAMINHANDO (comando caminhar()) ou PARADO (usa o quadro 0 congelado).',
  termino: 'Em loop, até outro comando.',
  transicoes: ['corrida', 'ataque', 'mordida', 'dano', 'morte_*'],

  gerarPose(i) {
    const f = (i / this.quadros) * PI2;
    const s = Math.sin(f);
    const c = Math.cos(f);
    const passo = 25;
    const levE = Math.max(0, c);
    const levD = Math.max(0, -c);
    const bob = 1 + 0.022 * Math.cos(2 * f);
    const a1E = -0.55 - 0.2 * s;
    const a1D = 0.55 - 0.2 * s;
    return pose({
      torso: { x: 0.8 * Math.sin(2 * f), y: 3.2 * c, rot: -0.075 * s, sx: bob, sy: bob, barriga: 1 + 0.055 * Math.cos(2 * f + 0.9) },
      cabeca: { x: -2 + 1.6 * Math.sin(2 * f + 0.6), y: -2.4 * c, rot: 0.07 * s, s: bob },
      bracoE: { a1: a1E, a2: a1E + 0.9 + 0.12 * Math.sin(f - 0.8), l1: 1 - 0.05 * s, l2: 1 - 0.04 * s, mao: 0.45 },
      bracoD: { a1: a1D, a2: a1D - 0.9 - 0.12 * Math.sin(f + 2.3), l1: 1 + 0.05 * s, l2: 1 + 0.04 * s, mao: 0.45 },
      pernaE: { x: passo * s, y: -20 + 1.2 * c, rot: -0.08, esc: 1 + 0.1 * levE, jy: -3 - 2 * levE },
      pernaD: { x: -passo * s, y: 20 + 1.2 * c, rot: 0.08, esc: 1 + 0.1 * levD, jy: 3 + 2 * levD },
    });
  },
});
