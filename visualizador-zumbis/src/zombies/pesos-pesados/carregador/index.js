import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawCharger } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import dustTrail from './assets/effects/dust-trail.js';
import impactBurst from './assets/effects/impact-burst.js';

export default defineCharacter({
  id: 'carregador', name: 'Carregador (Ariete)', gameId: 'charger', category: 'pesos-pesados', folder: 'pesos-pesados/carregador',
  description: 'Corpo inclinado para a frente, braços algemados para trás e capacete de aço em forma de aríete com chifres.',
  clothing: 'Presidiário: macacão laranja listrado nas costas, tênis claros, algemas, capacete de aço improvisado.',
  palette, draw: drawCharger, animations, unavailable, size: 'large',
  assets: { effects: [dustTrail, impactBurst, bloodStain] },
});
