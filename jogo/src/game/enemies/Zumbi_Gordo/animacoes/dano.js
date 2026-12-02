/**
 * ANIMAÇÃO: dano  (id: "dano")
 * Reação ao impacto respeitando o peso: o corpo é empurrado só alguns pixels
 * para trás, a barriga comprime e balança, a cabeça é jogada para trás, os
 * braços se abrem e o zumbi firma os pés e volta devagar à postura.
 */
import { pose } from '../desenho/poses.js';
import { definirAnimacao, bracos } from './_comum.js';

const POSES = [
  {
    torso: { x: -3, sx: 0.97, sy: 1.03, barriga: 1.1 }, cabeca: { x: -5, rot: -0.1, boca: 0.2 }, ...bracos(0.7, -0.2, 1, 1, 1.03, 0.8),
  },
  {
    torso: { x: -7, y: 1.5, rot: 0.06, sx: 0.94, sy: 1.05, barriga: 0.9 }, cabeca: { x: -9, y: 1, rot: -0.22, boca: 0.5 },
    ...bracos(0.8, 0.3, 0.92, 0.92, 1.06, 1), pernaE: { x: 5, y: -22 }, pernaD: { x: -6, y: 22 },
  },
  {
    torso: { x: -6, y: 2.2, rot: 0.08, sx: 0.96, sy: 1.04, barriga: 1.08 }, cabeca: { x: -8, y: 2, rot: -0.16, boca: 0.35 },
    ...bracos(0.75, 0.15, 0.95, 0.95, 1.05, 0.9), pernaE: { x: 5, y: -22 }, pernaD: { x: -6, y: 22 },
  },
  {
    torso: { x: -3, y: 1.4, rot: 0.05, barriga: 0.97 }, cabeca: { x: -4, y: 1, rot: -0.08, boca: 0.15 },
    ...bracos(0.65, -0.2, 1, 1, 1.02, 0.7), pernaE: { x: 3, y: -21 }, pernaD: { x: -3, y: 21 },
  },
  {
    torso: { x: -1, y: 0.5, rot: 0.02, barriga: 1.03 }, cabeca: { x: -2.5, y: 0.5, rot: -0.03 },
    ...bracos(0.55, -0.3, 1, 1, 1.01, 0.55), pernaE: { x: 1 }, pernaD: { x: -1 },
  },
  { torso: { x: 0 }, cabeca: { x: -2 }, ...bracos(0.55, -0.35, 1, 1, 1, 0.5) },
];

export const dano = definirAnimacao('dano', {
  descricao: 'Reação de impacto: corpo empurrado, barriga balançando, cabeça para trás e retorno lento.',
  inicio: 'Estado DANO (comando receberDano()).',
  termino: 'Ao fim dos 6 quadros: volta ao estado anterior.',
  transicoes: ['morte_* (se a vida zerar)', 'caminhada', 'corrida', 'ataque', 'mordida'],
  gerarPose: (i) => pose(POSES[i]),
});
