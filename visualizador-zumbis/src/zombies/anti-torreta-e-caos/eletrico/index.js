import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawElectric } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import electricArc from './assets/effects/electric-arc.js';
import empPulse from './assets/effects/emp-pulse.js';

export default defineCharacter({
  id: 'eletrico', name: 'Elétrico (EMP)', gameId: 'emp', category: 'anti-torreta-e-caos', folder: 'anti-torreta-e-caos/eletrico',
  description: 'Bobinas de cobre nos ombros soltando arcos, cabelo arrepiado, olhos ciano e dentes cerrados.',
  clothing: 'Eletricista/técnico: macacão azul, colete amarelo refletivo, capacete com lanterna, luvas isolantes laranja.',
  palette, draw: drawElectric, animations, unavailable,
  assets: { effects: [empPulse, electricArc, bloodStain] },
});
