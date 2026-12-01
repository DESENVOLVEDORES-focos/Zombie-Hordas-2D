import { makeExplosion } from '../../../../../shared/fx.js';

// Explosão do Kamikaze: bola de fogo laranja, onda de choque e estilhaços metálicos do tanque.
export default makeExplosion({
  id: 'explosion', label: 'Explosão do Kamikaze', radius: 46, seed: 14, chunks: 14,
  description: 'Clarão, bola de fogo, onda de choque, estilhaços do tanque e marca de queimado no chão.',
  colors: { scorch: '#120c09', smoke: '#3a3532', ring: '#ffd9a0', outer: '#e8480f', mid: '#ff9a1f', core: '#ffe28a', chunk: '#5b5f66' },
});
