import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawExplosive } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import volatileExplosion from './assets/effects/volatile-explosion.js';

export default defineCharacter({
  id: 'explosivo', name: 'Explosivo', gameId: 'explosive', category: 'anti-torreta-e-caos', folder: 'anti-torreta-e-caos/explosivo',
  description: 'Corpo inchado e instável, com rachaduras incandescentes e cabeça pequena de olhos esbugalhados.',
  clothing: 'Trabalhador: macacão laranja esticado ao limite, botões prestes a saltar.',
  palette, draw: drawExplosive, animations, unavailable, size: 'large',
  assets: { effects: [volatileExplosion, bloodStain] },
});
