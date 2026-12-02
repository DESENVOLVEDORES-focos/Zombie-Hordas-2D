/**
 * Índice de TODAS as animações do Zumbi Gordo (única fonte da verdade).
 * Tanto o jogo quanto o visualizador leem daqui.
 */
import { caminhada } from './caminhada.js';
import { corrida } from './corrida.js';
import { ataque } from './ataque.js';
import { mordida } from './mordida.js';
import { dano } from './dano.js';
import { morte_1_tras, morte_2a_esquerda, morte_2b_direita, morte_3_frente } from './morte.js';
import { duracaoTotal } from './_comum.js';

export const ANIMACOES = {
  caminhada, corrida, ataque, mordida, dano,
  morte_1_tras, morte_2a_esquerda, morte_2b_direita, morte_3_frente,
};

export const obterAnimacao = (id) => ANIMACOES[id];
export const listarAnimacoes = () => Object.values(ANIMACOES);
export { duracaoTotal };
