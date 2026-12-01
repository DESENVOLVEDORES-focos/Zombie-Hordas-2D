import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawPuller } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import tongue from './assets/effects/tongue.js';

export default defineCharacter({
  id: 'puxador', name: 'Puxador (Arremessador)', gameId: 'puller', category: 'ataque-a-distancia', folder: 'controle-e-suporte/ataque-a-distancia/puxador',
  description: 'Cabeça alta e estreita com crina escura, olhos de sapo laterais e uma boca-fenda enorme de onde sai uma língua longa.',
  clothing: 'Pescador: colete cáqui com bolsos, corda atravessada no peito com anzol, camisa azul rasgada.',
  palette, draw: drawPuller, animations, unavailable,
  assets: { effects: [tongue, bloodStain] },
});
