/**
 * ZUMBI GORDO — ESTADOS E TRANSIÇÕES
 * ---------------------------------------------------------------------------
 * Máquina de estados simples. Cada estado "toca" uma animação; estados de
 * morte seguem uma sequência fixa: MORRENDO -> CADAVER -> DESAPARECENDO -> REMOVIDO.
 */

export const Estado = Object.freeze({
  PARADO: 'parado',
  CAMINHANDO: 'caminhando',
  CORRENDO: 'correndo',
  ATACANDO: 'atacando',
  MORDENDO: 'mordendo',
  DANO: 'dano',
  MORRENDO: 'morrendo', // animação de queda em andamento
  CADAVER: 'cadaver', // corpo imóvel no chão (3 a 5 s)
  DESAPARECENDO: 'desaparecendo', // fade de transparência
  REMOVIDO: 'removido', // pronto para sair da lista de objetos ativos
});

/** Estado -> animação que ele reproduz (null = definido pela morte sorteada). */
export const ANIMACAO_DO_ESTADO = Object.freeze({
  [Estado.PARADO]: 'caminhada', // congelada em CONFIG.quadroParado
  [Estado.CAMINHANDO]: 'caminhada',
  [Estado.CORRENDO]: 'corrida',
  [Estado.ATACANDO]: 'ataque',
  [Estado.MORDENDO]: 'mordida',
  [Estado.DANO]: 'dano',
  [Estado.MORRENDO]: null,
  [Estado.CADAVER]: null,
  [Estado.DESAPARECENDO]: null,
  [Estado.REMOVIDO]: null,
});

/** Transições permitidas (de -> lista de destinos). */
export const TRANSICOES = Object.freeze({
  [Estado.PARADO]: [Estado.CAMINHANDO, Estado.CORRENDO, Estado.ATACANDO, Estado.MORDENDO, Estado.DANO, Estado.MORRENDO],
  [Estado.CAMINHANDO]: [Estado.PARADO, Estado.CORRENDO, Estado.ATACANDO, Estado.MORDENDO, Estado.DANO, Estado.MORRENDO],
  [Estado.CORRENDO]: [Estado.PARADO, Estado.CAMINHANDO, Estado.ATACANDO, Estado.MORDENDO, Estado.DANO, Estado.MORRENDO],
  [Estado.ATACANDO]: [Estado.PARADO, Estado.CAMINHANDO, Estado.CORRENDO, Estado.DANO, Estado.MORRENDO],
  [Estado.MORDENDO]: [Estado.PARADO, Estado.CAMINHANDO, Estado.CORRENDO, Estado.DANO, Estado.MORRENDO],
  [Estado.DANO]: [Estado.PARADO, Estado.CAMINHANDO, Estado.CORRENDO, Estado.ATACANDO, Estado.MORDENDO, Estado.MORRENDO],
  [Estado.MORRENDO]: [Estado.CADAVER],
  [Estado.CADAVER]: [Estado.DESAPARECENDO],
  [Estado.DESAPARECENDO]: [Estado.REMOVIDO],
  [Estado.REMOVIDO]: [],
});

export function podeTransicionar(de, para) {
  return de === para || (TRANSICOES[de] || []).includes(para);
}

/** Estados em que o zumbi ainda está vivo (pode agir). */
export const ESTADOS_VIVOS = Object.freeze([
  Estado.PARADO, Estado.CAMINHANDO, Estado.CORRENDO, Estado.ATACANDO, Estado.MORDENDO, Estado.DANO,
]);

/** Estados de "morte em curso" (ainda ocupa a lista de objetos ativos). */
export const ESTADOS_MORRENDO = Object.freeze([Estado.MORRENDO, Estado.CADAVER, Estado.DESAPARECENDO]);

/** Estados cujas animações são de uma só execução (voltam sozinhos ao terminar). */
export const ESTADOS_PONTUAIS = Object.freeze([Estado.ATACANDO, Estado.MORDENDO, Estado.DANO]);
