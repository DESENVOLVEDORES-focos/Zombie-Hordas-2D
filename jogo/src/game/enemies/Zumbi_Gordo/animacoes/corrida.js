/**
 * ANIMAÇÃO: corrida  (id: "corrida")
 * Corrida desajeitada e pesada: tronco projetado para a frente, passada
 * assimétrica (perna esquerda mais longa), braços balançando sem coordenação,
 * barriga e cabeça com balanço mais intenso e a boca aberta rosnando.
 */
import { pose } from '../desenho/poses.js';
import { definirAnimacao, PI2 } from './_comum.js';

export const corrida = definirAnimacao('corrida', {
  descricao: 'Corrida pesada e desajeitada, passada assimétrica e balanço intenso.',
  inicio: 'Estado CORRENDO (comando correr()).',
  termino: 'Em loop, até outro comando.',
  transicoes: ['caminhada', 'ataque', 'mordida', 'dano', 'morte_*'],

  gerarPose(i) {
    const f = (i / this.quadros) * PI2;
    const s = Math.sin(f);
    const c = Math.cos(f);
    const levE = Math.max(0, c);
    const levD = Math.max(0, -c);
    const bob = 1 + 0.04 * Math.cos(2 * f);
    const a1E = -0.7 - 0.45 * s;
    const a1D = 0.6 - 0.4 * s;
    return pose({
      torso: {
        x: 3 + 1.5 * Math.sin(2 * f), y: 5.2 * c + 1.6 * Math.sin(2 * f), rot: -0.15 * s + 0.04,
        sx: bob, sy: bob, barriga: 1 + 0.11 * Math.cos(2 * f + 0.9),
      },
      cabeca: { x: 5 + 2.5 * Math.sin(2 * f + 0.6), y: -4 * c, rot: 0.14 * s, s: bob, boca: 0.35 + 0.25 * Math.sin(2 * f) },
      bracoE: { a1: a1E, a2: a1E + 0.95 + 0.25 * Math.sin(f - 0.6), l1: 1.04, l2: 1.05, mao: 0.85 },
      bracoD: { a1: a1D, a2: a1D - 0.9 - 0.22 * Math.sin(f + 2.1), l1: 1.02, l2: 1.04, mao: 0.85 },
      pernaE: { x: 36 * s + 2, y: -20 + 2 * c, rot: -0.12, esc: 1 + 0.14 * levE, jy: -3 - 3 * levE },
      pernaD: { x: -30 * s + 2, y: 20 + 2 * c, rot: 0.1, esc: 1 + 0.14 * levD, jy: 3 + 3 * levD },
    });
  },
});
