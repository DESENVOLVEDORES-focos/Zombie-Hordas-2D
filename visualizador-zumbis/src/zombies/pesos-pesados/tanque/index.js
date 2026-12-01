import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawTank } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';

export default defineCharacter({
  id: 'tanque', name: 'Tanque', gameId: 'tank', category: 'pesos-pesados', folder: 'pesos-pesados/tanque',
  description: 'Grande e robusto: tronco largo, ombreiras enormes, braços grossos e capacete com grade.',
  clothing: 'Jogador de futebol americano: camisa vermelha numerada, ombreiras brancas, capacete azul com listra.',
  palette, draw: drawTank, animations, unavailable, size: 'large',
  assets: { effects: [bloodStain] },
});
