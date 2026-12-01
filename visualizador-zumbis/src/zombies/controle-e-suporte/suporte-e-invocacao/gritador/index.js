import { defineCharacter } from '../../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawScreamer } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import screamWave from './assets/effects/scream-wave.js';
import reinforcementCall from './assets/effects/reinforcement-call.js';

export default defineCharacter({
  id: 'gritador', name: 'Gritador (Raro)', gameId: 'screamer', category: 'suporte-e-invocacao', folder: 'controle-e-suporte/suporte-e-invocacao/gritador',
  description: 'Pose de grito: peito estufado, braços abertos, cabelo selvagem, olhos fechados com força e boca enorme com a garganta brilhando.',
  clothing: 'Civil urbano: blusa rosa rasgada.',
  palette, draw: drawScreamer, animations, unavailable,
  assets: { effects: [screamWave, reinforcementCall, bloodStain] },
});
