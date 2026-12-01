import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawRunner } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import speedLines from './assets/effects/speed-lines.js';

export default defineCharacter({
  id: 'corredor', name: 'Corredor', gameId: 'frenetic', category: 'base-e-pressao', folder: 'base-e-pressao/corredor',
  description: 'Magro e veloz: inclinado para a frente, cabeça alongada, cabelo espetado jogado para trás e boca escancarada.',
  clothing: 'Esportista: camisa de corrida azul com faixas e número, short escuro, tênis claros, bandana vermelha.',
  palette, draw: drawRunner, animations, unavailable,
  assets: { effects: [speedLines, bloodStain] },
});
