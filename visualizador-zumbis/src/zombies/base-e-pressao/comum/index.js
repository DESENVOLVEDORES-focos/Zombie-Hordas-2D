import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawCommon } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';

export default defineCharacter({
  id: 'comum', name: 'Comum', gameId: 'common', category: 'base-e-pressao', folder: 'base-e-pressao/comum',
  description: 'Modelo-base do jogo: sombra, tronco oval, braços estendidos, cabeça pequena e rosto escuro. Serve de referência de escala (~32 × 32).',
  clothing: 'Civil urbano: camisa cinza-azulada com gola, manga rasgada e mancha escura.',
  palette, draw: drawCommon, animations, unavailable,
  assets: { effects: [bloodStain] },
});
