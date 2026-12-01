import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawStoneFist } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import groundImpact from './assets/effects/ground-impact.js';

export default defineCharacter({
  id: 'punho-de-pedra', name: 'Punho de Pedra', gameId: 'stonefist', category: 'pesos-pesados', folder: 'pesos-pesados/punho-de-pedra',
  description: 'Um braço mutante de rocha muito maior que o outro; cabeça pequena de testa pesada, crista e presas.',
  clothing: 'Mutante sem camisa: tronco nu assimétrico, calça de moletom preta.',
  palette, draw: drawStoneFist, animations, unavailable, size: 'large',
  assets: { effects: [groundImpact, bloodStain] },
});
