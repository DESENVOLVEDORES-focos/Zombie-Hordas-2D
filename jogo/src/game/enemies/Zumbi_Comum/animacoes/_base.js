/**
 * ANIMAÇÕES — FÁBRICA DE DEFINIÇÕES
 * ---------------------------------------------------------------------------
 * Cada animação é um objeto com:
 *   id, nome, descricao, arquivo
 *   quadros, fps, duracaoQuadro, duracaoTotal, loop, quadroImpacto (config central)
 *   ordemQuadros  : índices na ordem de reprodução
 *   pivo          : ponto de referência dentro do quadro (0.5, 0.5 = centro do corpo)
 *   celula        : lado do quadro em unidades "u"
 *   condicaoInicio / condicaoTermino / transicoes (documentação + lógica)
 *   gerarPose(i, sexo) : pose 2D do quadro i (usada para assar o spritesheet)
 */

import { CONFIG } from '../personagem/configuracao.js';

export function definirAnimacao(def) {
  const cfg = CONFIG.animacoes[def.id];
  if (!cfg) throw new Error(`Animação sem configuração: ${def.id}`);
  const ehMorte = def.id.startsWith('morte');
  return Object.freeze({
    ...def,
    ...cfg,
    quadroImpacto: cfg.quadroImpacto ?? null,
    duracaoQuadro: 1 / cfg.fps,
    duracaoTotal: cfg.quadros / cfg.fps,
    celula: ehMorte ? CONFIG.sprites.celulaMorte : CONFIG.sprites.celulaPadrao,
    pivo: Object.freeze({ x: 0.5, y: 0.5 }),
    ordemQuadros: Object.freeze(Array.from({ length: cfg.quadros }, (_, i) => i)),
  });
}
