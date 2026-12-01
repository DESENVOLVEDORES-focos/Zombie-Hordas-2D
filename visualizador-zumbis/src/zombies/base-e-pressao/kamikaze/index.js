import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawKamikaze } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import explosion from './assets/effects/explosion.js';

export default defineCharacter({
  id: 'kamikaze', name: 'Kamikaze (Velocista Bomba)', gameId: 'kamikaze', category: 'base-e-pressao', folder: 'base-e-pressao/kamikaze',
  description: 'Magro, com tanque explosivo vermelho visível nas costas; cabeça careca costurada e grito escancarado.',
  clothing: 'Civil: camiseta cáqui suja, alças de couro prendendo o tanque, detonador na mão.',
  palette, draw: drawKamikaze, animations, unavailable,
  assets: { effects: [explosion, bloodStain] },
});
