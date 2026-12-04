/**
 * ANIMAÇÕES — ÍNDICE
 * Reúne todas as definições, indexadas pelo identificador da animação.
 */

import { CAMINHADA } from './caminhada.js';
import { CORRIDA } from './corrida.js';
import { ATAQUE } from './ataque.js';
import { MORDIDA } from './mordida.js';
import { DANO } from './dano.js';
import { MORTE_1, MORTE_2A, MORTE_2B, MORTE_3 } from './morte.js';

export const ANIMACOES = Object.freeze({
  [CAMINHADA.id]: CAMINHADA,
  [CORRIDA.id]: CORRIDA,
  [ATAQUE.id]: ATAQUE,
  [MORDIDA.id]: MORDIDA,
  [DANO.id]: DANO,
  [MORTE_1.id]: MORTE_1,
  [MORTE_2A.id]: MORTE_2A,
  [MORTE_2B.id]: MORTE_2B,
  [MORTE_3.id]: MORTE_3,
});

export const LISTA_ANIMACOES = Object.freeze(Object.values(ANIMACOES));

export function obterAnimacao(id) {
  const a = ANIMACOES[id];
  if (!a) throw new Error(`Animação desconhecida: "${id}". Disponíveis: ${Object.keys(ANIMACOES).join(', ')}`);
  return a;
}
