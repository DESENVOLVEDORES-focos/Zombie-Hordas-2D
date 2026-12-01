import { makeExplosion } from '../../../../../shared/fx.js';

// Explosão do Explosivo: nuvem química amarelo-esverdeada, grande onda de choque e grumos
// viscosos do corpo (visualmente diferente da explosão do Kamikaze).
export default makeExplosion({
  id: 'volatile-explosion', label: 'Explosão do Explosivo', radius: 56, seed: 29, chunks: 18, goo: true, duration: 1.1,
  description: 'Clarão, nuvem química, onda de choque ampla, grumos viscosos e marca queimada no chão.',
  colors: { scorch: '#15170a', smoke: '#3f4a2a', ring: '#e8f59a', outer: '#8fb82a', mid: '#e0e84a', core: '#fffde0', chunk: '#c88a2a' },
});
