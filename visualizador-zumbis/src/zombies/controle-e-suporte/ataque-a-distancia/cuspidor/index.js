import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawSpitter } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import acidPuddle from './assets/effects/acid-puddle.js';
import acidSpit from './assets/projectiles/acid-spit.js';
import acidLob from './assets/projectiles/acid-lob.js';

export default defineCharacter({
  id: 'cuspidor', name: 'Cuspidor', gameId: 'spitter', category: 'ataque-a-distancia', folder: 'controle-e-suporte/ataque-a-distancia/cuspidor',
  description: 'Cabeça larga com bochechas inchadas, boca em funil escorrendo ácido, olhos esbugalhados e bolsa de ácido na garganta.',
  clothing: 'Operário de indústria química: avental de borracha laranja queimado pelo ácido, luvas verdes, óculos de proteção na testa.',
  palette, draw: drawSpitter, animations, unavailable,
  assets: { projectiles: [acidSpit, acidLob], effects: [acidPuddle, bloodStain] },
});
