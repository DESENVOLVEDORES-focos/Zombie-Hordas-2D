import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawFungal } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import sporeCloud from './assets/effects/spore-cloud.js';
import fungusGrowth from './assets/effects/fungus-growth.js';

export default defineCharacter({
  id: 'fungico', name: 'Fúngico', gameId: 'fungal', category: 'ataque-a-distancia', folder: 'controle-e-suporte/ataque-a-distancia/fungico',
  description: 'Corpo coberto de fungos: grande cogumelo brotando da cabeça, olhos ciano desiguais, boca com micélio, cogumelos nas costas.',
  clothing: 'Civil: jaqueta de pântano apodrecida, manchas de mofo, fungos "orelha-de-pau" nos braços.',
  palette, draw: drawFungal, animations, unavailable,
  assets: { effects: [sporeCloud, fungusGrowth, bloodStain] },
});
