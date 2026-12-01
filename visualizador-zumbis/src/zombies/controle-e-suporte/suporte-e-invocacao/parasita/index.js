import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawParasite } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import nestBurst from './assets/effects/nest-burst.js';
import parasiteWorm from './assets/creatures/parasite-worm.js';

export default defineCharacter({
  id: 'parasita', name: 'Parasita (Ninho)', gameId: 'nest', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/parasita',
  description: 'Costas viradas em ninho rosado cheio de buracos com minhocas; crânio rachado, óculos quebrado e vermes na órbita e na boca.',
  clothing: 'Cientista: jaleco branco manchado de verde, crachá azul, óculos.',
  palette, draw: drawParasite, animations, unavailable,
  assets: { creatures: [parasiteWorm], effects: [nestBurst, bloodStain] },
});
