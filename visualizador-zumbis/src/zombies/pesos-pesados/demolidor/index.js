import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawDemolisher } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import slamShockwave from './assets/effects/slam-shockwave.js';
import rubble from './assets/effects/rubble.js';

export default defineCharacter({
  id: 'demolidor', name: 'Demolidor (Colosso)', gameId: 'colossus', category: 'pesos-pesados', folder: 'pesos-pesados/demolidor',
  description: 'Força bruta: ombros e braços colossais, punhos enormes, barbão e gorro de lã.',
  clothing: 'Lenhador: camisa xadrez vermelha, suspensórios, antebraços nus, gorro de lã azul-petróleo.',
  palette, draw: drawDemolisher, animations, unavailable, size: 'large',
  assets: { effects: [slamShockwave, rubble, bloodStain] },
});
