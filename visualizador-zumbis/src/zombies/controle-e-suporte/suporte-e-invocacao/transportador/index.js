import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawCarrier } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import critter from './assets/creatures/critter.js';

export default defineCharacter({
  id: 'transportador', name: 'Transportador', gameId: 'carrier', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/transportador',
  description: 'Carrega uma gaiola de arame nas costas com pequenas criaturas. Gorro de lã com pompom, barba por fazer e olhos vermelhos.',
  clothing: 'Entregador/técnico: jaqueta laranja com faixas refletivas, luvas pretas, gorro de lã azul.',
  palette, draw: drawCarrier, animations, unavailable,
  assets: { creatures: [critter], effects: [bloodStain] },
});
