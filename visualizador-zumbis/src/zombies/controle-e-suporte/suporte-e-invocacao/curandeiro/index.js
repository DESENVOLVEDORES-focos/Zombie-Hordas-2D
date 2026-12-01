import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawHealer } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import healAura from './assets/effects/heal-aura.js';
import healSparkle from './assets/effects/heal-sparkle.js';

export default defineCharacter({
  id: 'curandeiro', name: 'Curandeiro', gameId: 'healer', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/curandeiro',
  description: 'Aparência de suporte: touca cirúrgica, máscara pendurada, olhos verdes suaves e uma cruz luminosa verde nas costas.',
  clothing: 'Médico/paramédico: jaleco branco com costura, estetoscópio, luvas azul-turquesa, seringa na mão.',
  palette, draw: drawHealer, animations, unavailable,
  assets: { effects: [healAura, healSparkle, bloodStain] },
});
