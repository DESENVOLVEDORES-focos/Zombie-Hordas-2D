/**
 * ZUMBI GORDO — ponto de entrada do módulo (para outro projeto importar).
 *
 *   import { criarZumbiGordo, atualizarLista, CONFIG } from './Zumbi_Gordo/index.js';
 */
export { CONFIG, ID_ANIMACOES, MODELOS } from './personagem/configuracao.js';
export { ZumbiGordo, criarZumbiGordo, atualizarLista, quadroNoTempo, duracaoDaAnimacao } from './personagem/zumbi_gordo.js';
export { Estado, TRANSICOES, podeTransicionar } from './personagem/estados.js';
export {
  aparenciaAleatoria, normalizarAparencia, listaDeCamisas, listaDeCalcas, chaveDaAparencia, resolverPaleta,
} from './personagem/aparencia.js';
export { ANIMACOES, obterAnimacao, listarAnimacoes } from './animacoes/indice.js';
export { obterAtlas, Atlas, limparCache, definirFabricaDeCanvas } from './sprites/atlas.js';
