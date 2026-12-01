import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawShieldbearer } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';

export default defineCharacter({
  id: 'escudo', name: 'Escudo (Falange)', gameId: 'phalanx', category: 'pesos-pesados', folder: 'pesos-pesados/escudo',
  description: 'Porta de metal enferrujada protegendo toda a frente do corpo; capacete de panela e ombreiras de pneu.',
  clothing: 'Sobrevivente usando sucata: jaqueta oliva, correias, panela como capacete, pneus nos ombros, porta de aço como escudo.',
  palette, draw: drawShieldbearer, animations, unavailable, size: 'large',
  assets: { effects: [bloodStain] },
});
