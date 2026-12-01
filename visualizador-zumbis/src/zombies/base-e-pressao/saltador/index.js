import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawLeaper } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import landingDust from './assets/effects/landing-dust.js';

export default defineCharacter({
  id: 'saltador', name: 'Saltador (Escalador)', gameId: 'climber', category: 'base-e-pressao', folder: 'base-e-pressao/saltador',
  description: 'Agachado, coxas enormes dobradas, braços longos com garras de escalada e capuz pontudo com presas.',
  clothing: 'Acrobata urbano / trabalhador: moletom laranja com capuz, calça azul, tênis, mochila com corda.',
  palette, draw: drawLeaper, animations, unavailable,
  assets: { effects: [landingDust, bloodStain] },
});
