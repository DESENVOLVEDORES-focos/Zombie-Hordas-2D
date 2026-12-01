import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawJuggernaut } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import armorSparks from './assets/effects/armor-sparks.js';

export default defineCharacter({
  id: 'blindado', name: 'Blindado (Juggernaut)', gameId: 'juggernaut', category: 'pesos-pesados', folder: 'pesos-pesados/blindado',
  description: 'Armadura pesada de placas sobrepostas, ombreiras enormes e capacete com viseira brilhante em fenda.',
  clothing: 'SWAT em armadura de assalto: placas cinza-chumbo, faixas amarelas nas costas, manoplas blindadas.',
  palette, draw: drawJuggernaut, animations, unavailable, size: 'large',
  assets: { effects: [armorSparks, bloodStain] },
});
