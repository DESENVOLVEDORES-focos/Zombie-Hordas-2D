import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawIncubator } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import egg from './assets/creatures/egg.js';
import hatchling from './assets/creatures/hatchling.js';

export default defineCharacter({
  id: 'incubador', name: 'Incubador', gameId: 'incubator', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/incubador',
  description: 'Careca de cabeça bulbosa e veias azuis, olhos fundos; carrega uma bolsa de ovos nas costas.',
  clothing: 'Paciente: camisola hospitalar azul-clara aberta atrás, pulseira de identificação.',
  palette, draw: drawIncubator, animations, unavailable,
  assets: { creatures: [egg, hatchling], effects: [bloodStain] },
});
