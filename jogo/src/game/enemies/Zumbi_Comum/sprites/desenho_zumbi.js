/**
 * SPRITES — MONTAGEM DE UM QUADRO
 * ---------------------------------------------------------------------------
 * desenharZumbi(Pincel, pose, sexo) desenha o personagem completo, de cima,
 * na ordem correta de camadas:
 *   pernas (a mais baixa primeiro) → quadril → braços "abaixo" → tronco
 *   → cabelo comprido → braços "acima" → cabeça
 * A mesma função é chamada para a arte e para as máscaras das roupas.
 */

import { geometriaTronco, desenharQuadril, desenharTronco, desenharPescoco } from './tronco.js';
import { desenharBraco, desenharPerna } from './membros.js';
import { desenharCabeca, desenharCabeloLongo } from './cabeca.js';

export function desenharZumbi(P, pose, sexo) {
  const g = geometriaTronco(pose);

  const pernas = [[-1, pose.pernaE], [1, pose.pernaD]].sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
  for (const [lado] of pernas) desenharPerna(P, pose, lado, g, sexo);

  desenharQuadril(P, pose, g);

  const bracos = [[-1, pose.bracoE], [1, pose.bracoD]].sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
  for (const [lado, b] of bracos) if (b.ordem === 'abaixo') desenharBraco(P, pose, lado, g, sexo);

  desenharTronco(P, pose, sexo, g);
  desenharPescoco(P, pose, sexo, g);
  desenharCabeloLongo(P, pose, sexo);

  for (const [lado, b] of bracos) if (b.ordem !== 'abaixo') desenharBraco(P, pose, lado, g, sexo);

  desenharCabeca(P, pose, sexo);
}
