import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawBlinder } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import smokeCloud from './assets/effects/smoke-cloud.js';

export default defineCharacter({
  id: 'cegante', name: 'Cegante (Fumaceiro)', gameId: 'blinder', category: 'anti-torreta-e-caos', folder: 'anti-torreta-e-caos/cegante',
  description: 'Coberto de fuligem, com máscara de gás de lentes âmbar e um tanque nas costas que solta fumaça escura.',
  clothing: 'Capa de chuva preta com capuz, luvas pretas, máscara de gás com mangueiras.',
  palette, draw: drawBlinder, animations, unavailable,
  assets: { effects: [smokeCloud, bloodStain] },
});
