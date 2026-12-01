import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawDevourer } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import suctionCone from './assets/effects/suction-cone.js';

export default defineCharacter({
  id: 'devorador', name: 'O Devorador', gameId: 'devourer', category: 'boss', folder: 'boss/devorador',
  description: 'Chefe imponente: colosso de carne roxa com uma boca mutante gigantesca (anéis de dentes que giram, garganta brilhante), quatro olhos e espinhos na coluna.',
  clothing: 'Restos de um avental de açougueiro manchado de sangue.',
  palette, draw: drawDevourer, animations, unavailable, size: 'boss',
  assets: { effects: [suctionCone, bloodStain] },
});
