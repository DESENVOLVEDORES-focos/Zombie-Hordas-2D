/**
 * ANIMAÇÃO: CAMINHANDO  (id: 'caminhada')
 * Ciclo de 8 quadros em loop. Passos de velocidade normal, braços alternando
 * à frente, leve balanço do tronco e perna esquerda arrastando um pouco.
 */

import { definirAnimacao } from './_base.js';
import { poseCiclo } from './_ciclo.js';
import { CONFIG } from '../personagem/configuracao.js';

const N = CONFIG.animacoes.caminhada.quadros;

const PARAMETROS = {
  passoX: 0.5, passada: 12.5, fatorE: 0.82, elev: 1,
  torcao: 0.12, inclina: 0, bob: 1,
  bracoX: 25, bracoSwing: 3.6, bracoY: 10.4,
};

export const CAMINHADA = definirAnimacao({
  id: 'caminhada',
  nome: 'Caminhando',
  descricao: 'Caminhada convencional de infectado, em loop.',
  arquivo: 'animacoes/caminhada.js',
  condicaoInicio: 'Zumbi vivo e em deslocamento normal (caminhar()).',
  condicaoTermino: 'Não termina sozinha (loop). Termina ao receber outro estado.',
  transicoes: ['corrida', 'ataque', 'mordida', 'dano', 'morte_1', 'morte_2a', 'morte_2b', 'morte_3'],
  gerarPose: (i, sexo) => poseCiclo(sexo, (2 * Math.PI * i) / N, PARAMETROS),
});
