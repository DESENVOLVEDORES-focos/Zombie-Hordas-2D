/**
 * ZUMBI COMUM — ESTADOS, IDENTIFICADORES DE ANIMAÇÃO E TRANSIÇÕES
 * ---------------------------------------------------------------------------
 * Este arquivo define o vocabulário usado pelo personagem:
 *  - ESTADO     : o que o zumbi está fazendo (lógica)
 *  - ANIMACAO   : identificador de cada animação (sprites)
 *  - FASE_VIDA  : vivo / morrendo / removido (consulta rápida para o jogo)
 *  - TRANSICOES : quais estados podem ser iniciados a partir de quais
 */

export const ESTADO = Object.freeze({
  PARADO: 'parado', // usa o 1º quadro da caminhada, sem avançar
  CAMINHANDO: 'caminhando',
  CORRENDO: 'correndo',
  ATACANDO: 'atacando',
  MORDENDO: 'mordendo',
  DANO: 'dano',
  MORRENDO: 'morrendo', // animação de queda em andamento
  CADAVER: 'cadaver', // corpo no chão (3–5 s)
  DESAPARECENDO: 'desaparecendo', // fade de transparência
  REMOVIDO: 'removido', // pronto para sair da lista de objetos ativos
});

export const ANIMACAO = Object.freeze({
  CAMINHADA: 'caminhada',
  CORRIDA: 'corrida',
  ATAQUE: 'ataque',
  MORDIDA: 'mordida',
  DANO: 'dano',
  MORTE_1: 'morte_1', // queda para trás
  MORTE_2A: 'morte_2a', // queda para a esquerda
  MORTE_2B: 'morte_2b', // queda para a direita
  MORTE_3: 'morte_3', // queda para a frente
});

export const ANIMACOES_DE_MORTE = Object.freeze([
  ANIMACAO.MORTE_1,
  ANIMACAO.MORTE_2A,
  ANIMACAO.MORTE_2B,
  ANIMACAO.MORTE_3,
]);

export const FASE_VIDA = Object.freeze({
  VIVO: 'vivo',
  MORRENDO: 'morrendo',
  REMOVIDO: 'removido',
});

/** Animação usada por cada estado "vivo". */
export const ANIMACAO_DO_ESTADO = Object.freeze({
  [ESTADO.PARADO]: ANIMACAO.CAMINHADA,
  [ESTADO.CAMINHANDO]: ANIMACAO.CAMINHADA,
  [ESTADO.CORRENDO]: ANIMACAO.CORRIDA,
  [ESTADO.ATACANDO]: ANIMACAO.ATAQUE,
  [ESTADO.MORDENDO]: ANIMACAO.MORDIDA,
  [ESTADO.DANO]: ANIMACAO.DANO,
});

/** Estado lógico correspondente a cada animação. */
export const ESTADO_DA_ANIMACAO = Object.freeze({
  [ANIMACAO.CAMINHADA]: ESTADO.CAMINHANDO,
  [ANIMACAO.CORRIDA]: ESTADO.CORRENDO,
  [ANIMACAO.ATAQUE]: ESTADO.ATACANDO,
  [ANIMACAO.MORDIDA]: ESTADO.MORDENDO,
  [ANIMACAO.DANO]: ESTADO.DANO,
  [ANIMACAO.MORTE_1]: ESTADO.MORRENDO,
  [ANIMACAO.MORTE_2A]: ESTADO.MORRENDO,
  [ANIMACAO.MORTE_2B]: ESTADO.MORRENDO,
  [ANIMACAO.MORTE_3]: ESTADO.MORRENDO,
});

const VIVOS = [
  ESTADO.PARADO,
  ESTADO.CAMINHANDO,
  ESTADO.CORRENDO,
  ESTADO.ATACANDO,
  ESTADO.MORDENDO,
  ESTADO.DANO,
];

/**
 * Tabela de transições permitidas (de → lista de destinos).
 * - Atacar/Morder/Dano terminam sozinhos e voltam ao estado anterior de locomoção.
 * - Qualquer estado vivo pode ir para MORRENDO.
 * - A sequência de morte é linear e NÃO pode ser interrompida.
 */
export const TRANSICOES = Object.freeze({
  [ESTADO.PARADO]: [...VIVOS, ESTADO.MORRENDO],
  [ESTADO.CAMINHANDO]: [...VIVOS, ESTADO.MORRENDO],
  [ESTADO.CORRENDO]: [...VIVOS, ESTADO.MORRENDO],
  [ESTADO.ATACANDO]: [ESTADO.PARADO, ESTADO.CAMINHANDO, ESTADO.CORRENDO, ESTADO.DANO, ESTADO.MORRENDO],
  [ESTADO.MORDENDO]: [ESTADO.PARADO, ESTADO.CAMINHANDO, ESTADO.CORRENDO, ESTADO.DANO, ESTADO.MORRENDO],
  [ESTADO.DANO]: [...VIVOS, ESTADO.MORRENDO],
  [ESTADO.MORRENDO]: [ESTADO.CADAVER],
  [ESTADO.CADAVER]: [ESTADO.DESAPARECENDO],
  [ESTADO.DESAPARECENDO]: [ESTADO.REMOVIDO],
  [ESTADO.REMOVIDO]: [],
});

export function transicaoPermitida(de, para) {
  if (de === para) return true;
  return (TRANSICOES[de] || []).includes(para);
}

export function faseDeVidaDoEstado(estado) {
  if (estado === ESTADO.REMOVIDO) return FASE_VIDA.REMOVIDO;
  if (estado === ESTADO.MORRENDO || estado === ESTADO.CADAVER || estado === ESTADO.DESAPARECENDO) {
    return FASE_VIDA.MORRENDO;
  }
  return FASE_VIDA.VIVO;
}
