import { defineCharacter } from '../../../shared/defineCharacter.js';
import { palette } from './palette.js';
import { drawIncendiary } from './draw.js';
import { animations, unavailable } from './animations.js';
import bloodStain from './assets/effects/blood-stain.js';
import fireProjectile from './assets/projectiles/fire-projectile.js';
import flameTrail from './assets/effects/flame-trail.js';

export default defineCharacter({
  id: 'incendiario', name: 'Incendiário', gameId: 'incendiary', category: 'base-e-pressao', folder: 'base-e-pressao/incendiario',
  description: 'Aparência chamuscada: pele carbonizada com rachaduras brilhantes, ombros e mãos em chamas, boca com fogo.',
  clothing: 'Frentista de posto: macacão azul queimado com logo, boné virado para trás chamuscado.',
  palette, draw: drawIncendiary, animations, unavailable,
  assets: { projectiles: [fireProjectile], effects: [flameTrail, bloodStain] },
});
