/**
 * ZUMBI COMUM — COMPORTAMENTO OPCIONAL: PERSEGUIR
 * ---------------------------------------------------------------------------
 * Ajuda simples para o zumbi comum perseguir um alvo (o jogador) de forma
 * convencional: gira até o alvo, anda/corre e ataca quando está ao alcance.
 * NÃO cria mecânicas novas. O jogo pode ignorar este arquivo e controlar o
 * zumbi com seu próprio código (definirDirecao, definirPosicao, atacar…).
 */

import { CONFIG } from './configuracao.js';
import { ESTADO } from './estados.js';

const TAU = Math.PI * 2;

function diferencaAngular(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/**
 * @param {import('./zumbi_comum.js').ZumbiComum} z
 * @param {{x:number,y:number}} alvo
 * @param {number} dt segundos
 * @param {{correr?:boolean, morder?:boolean}} [opcoes]
 * @returns {number} distância até o alvo
 */
export function perseguir(z, alvo, dt, opcoes = {}) {
  if (!z.estaVivo()) return Infinity;
  const m = CONFIG.movimento, c = CONFIG.combate;
  const dx = alvo.x - z.x, dy = alvo.y - z.y;
  const dist = Math.hypot(dx, dy);

  // gira em direção ao alvo (velocidade de giro limitada)
  const d = diferencaAngular(z.angulo, Math.atan2(dy, dx));
  const passo = m.velocidadeGiro * dt;
  z.definirDirecao(z.angulo + Math.max(-passo, Math.min(passo, d)));

  const ocupado =
    z.estado === ESTADO.ATACANDO || z.estado === ESTADO.MORDENDO || z.estado === ESTADO.DANO;
  const alcance = opcoes.morder ? c.alcanceMordida : c.alcanceAtaque;

  if (dist <= alcance) {
    if (!ocupado && z.recarga <= 0) {
      if (opcoes.morder) z.morder();
      else z.atacar();
      z.recarga = c.intervaloEntreAtaques;
    } else if (!ocupado) {
      z.parar();
    }
  } else if (!ocupado) {
    if (opcoes.correr) z.correr();
    else z.caminhar();
    const v = z.velocidadeAtual() * dt;
    z.mover(Math.cos(z.angulo) * v, Math.sin(z.angulo) * v);
  }
  return dist;
}
