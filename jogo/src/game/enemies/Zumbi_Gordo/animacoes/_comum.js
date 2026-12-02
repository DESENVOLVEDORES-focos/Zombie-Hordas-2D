/**
 * Auxiliares compartilhados pelas animações.
 */
import { CONFIG } from '../personagem/configuracao.js';

export const PI = Math.PI;
export const PI2 = Math.PI * 2;

/**
 * Braços simétricos. (a1,a2) são os ângulos do lado DIREITO (+Y);
 * o esquerdo recebe os ângulos invertidos.
 */
export function bracos(a1, a2, l1 = 1, l2 = 1, esc = 1, mao = 0.5) {
  return {
    bracoE: { a1: -a1, a2: -a2, l1, l2, esc, mao },
    bracoD: { a1, a2, l1, l2, esc, mao },
  };
}

/** Base de uma definição de animação (vem de CONFIG.animacoes). */
export function definirAnimacao(id, extra) {
  return { ...CONFIG.animacoes[id], ...extra };
}

/** Duração total (s) de uma animação, considerando o multiplicador de cada quadro. */
export function duracaoTotal(anim) {
  const mult = anim.duracoes || [];
  let total = 0;
  for (let i = 0; i < anim.quadros; i++) total += (mult[i] ?? 1) / anim.fps;
  return total;
}
