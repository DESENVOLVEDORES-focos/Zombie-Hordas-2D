/**
 * ANIMAÇÃO: CORRENDO  (id: 'corrida')
 * Ciclo de 8 quadros em loop. Corrida humana convencional: passada mais
 * longa, tronco inclinado para a frente, braços bombeando em oposição às
 * pernas e fase de voo (os dois pés elevados) entre as passadas.
 */

import { definirAnimacao } from './_base.js';
import { poseCiclo } from './_ciclo.js';
import { CONFIG } from '../personagem/configuracao.js';

const N = CONFIG.animacoes.corrida.quadros;

const PARAMETROS = {
  passoX: 1.5, passada: 16.5, fatorE: 0.92, elev: 1.5,
  torcao: 0.22, inclina: 3, bob: 1.6,
  bracoX: 21, bracoSwing: 6.5, bracoY: 11.5,
};

export const CORRIDA = definirAnimacao({
  id: 'corrida',
  nome: 'Correndo',
  descricao: 'Corrida convencional (sem velocidade exagerada), em loop.',
  arquivo: 'animacoes/corrida.js',
  condicaoInicio: 'Zumbi vivo perseguindo ou se deslocando rápido (correr()).',
  condicaoTermino: 'Não termina sozinha (loop). Termina ao receber outro estado.',
  transicoes: ['caminhada', 'ataque', 'mordida', 'dano', 'morte_1', 'morte_2a', 'morte_2b', 'morte_3'],
  gerarPose: (i, sexo) => poseCiclo(sexo, (2 * Math.PI * i) / N, PARAMETROS),
});
