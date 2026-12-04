/**
 * ZUMBI COMUM — PONTO DE ENTRADA DO MÓDULO
 * Importe tudo o que o jogo precisa a partir deste arquivo:
 *
 *   import { ZumbiComum, ESTADO, ANIMACAO } from './Zumbi_Comum/index.js';
 */

export { ZumbiComum } from './personagem/zumbi_comum.js';
export { ListaZumbis, atualizarERemoverZumbis } from './personagem/lista_zumbis.js';
export { perseguir } from './personagem/comportamento.js';
export { CONFIG, SEXOS } from './personagem/configuracao.js';
export {
  ESTADO, ANIMACAO, ANIMACOES_DE_MORTE, FASE_VIDA, TRANSICOES, transicaoPermitida,
} from './personagem/estados.js';
export {
  criarAparencia, aparenciaAleatoria, mesclarAparencia, normalizarAparencia,
} from './personagem/aparencia.js';
export { ANIMACOES, LISTA_ANIMACOES, obterAnimacao } from './animacoes/indice.js';
export {
  obterAtlas, precarregarAtlas, liberarAtlas, comporQuadro, criarCanvasDeQuadro, definirFabricaCanvas,
} from './sprites/atlas.js';
