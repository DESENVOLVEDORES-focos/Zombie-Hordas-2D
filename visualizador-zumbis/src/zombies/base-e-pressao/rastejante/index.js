import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawCrawler } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';

export default defineCharacter({
  id: 'rastejante', name: 'Rastejante', gameId: 'crawler', category: 'base-e-pressao', folder: 'base-e-pressao/rastejante',
  description: 'Corpo baixo rente ao chão, comprido, com uma perna amputada, coluna exposta e cabelo longo cobrindo o rosto.',
  clothing: 'Executivo: paletó cinza rasgado, camisa branca suja, calça social e sapato.',
  palette, draw: drawCrawler, animations, unavailable,
  assets: { effects: [bloodStain] },
});
