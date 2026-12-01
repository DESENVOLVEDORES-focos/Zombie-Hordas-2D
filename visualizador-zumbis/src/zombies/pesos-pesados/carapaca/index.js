import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawCarapace } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import armorRegrowth from './assets/effects/armor-regrowth.js';
import plateShard from './assets/effects/plate-shard.js';

export default defineCharacter({
  id: 'carapaca', name: 'Carapaça', gameId: 'carapace', category: 'pesos-pesados', folder: 'pesos-pesados/carapaca',
  description: 'Armadura orgânica: placas de quitina marrom que nascem da carne, cabeça de besouro com mandíbulas e quatro olhos âmbar.',
  clothing: 'Sem roupas: placas externas orgânicas (quitina), espinhos nos ombros, antebraços encouraçados.',
  palette, draw: drawCarapace, animations, unavailable, size: 'large',
  assets: { effects: [armorRegrowth, plateShard, bloodStain] },
});
