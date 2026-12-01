import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawInspirer } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import inspireAura from './assets/effects/inspire-aura.js';
import furyMark from './assets/effects/fury-mark.js';

export default defineCharacter({
  id: 'inspirador', name: 'Inspirador', gameId: 'inspirer', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/inspirador',
  description: 'Aparência de líder: mandíbula quadrada, topete duro, olhos de brasa, capa vermelha, estandarte nas costas e punho erguido.',
  clothing: 'Oficial militar: casaco vinho com faixa, dragonas douradas, capa vermelha.',
  palette, draw: drawInspirer, animations, unavailable,
  assets: { effects: [inspireAura, furyMark, bloodStain] },
});
