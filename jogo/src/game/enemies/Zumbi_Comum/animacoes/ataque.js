/**
 * ANIMAÇÃO: ATACANDO  (id: 'ataque')
 * 6 quadros, sem loop. Golpe corpo a corpo convencional com os dois braços:
 *   0 preparação (braços sobem) · 1 pico da preparação · 2 golpe
 *   3 IMPACTO (quadroImpacto) · 4 continuação · 5 recuperação
 */

import { definirAnimacao } from './_base.js';
import { poseBase, mesclar } from '../sprites/modelo_pose.js';

const PI = Math.PI;

const QUADROS = [
  // 0 — preparação: braços sobem, tronco recua um pouco
  {
    tronco: { S: [0.4, 0.2], P: [-1.0, 0], rot: -0.08 },
    cabeca: { x: 3.0, y: 0.6, rot: 0.15 },
    bracoE: { mao: [14, -12], z: 0.9, abertura: 0.8 },
    bracoD: { mao: [14, 12], z: 0.9, abertura: 0.8 },
    pernaE: { pe: [-5, -6] }, pernaD: { pe: [5, 6.2] },
  },
  // 1 — pico: braços erguidos e afastados
  {
    tronco: { S: [-0.6, 0.2], P: [-1.4, 0], rot: -0.16 },
    cabeca: { x: 2.2, y: 0.8, rot: 0.3 },
    bracoE: { mao: [7, -15], z: 1.4, abertura: 1 },
    bracoD: { mao: [8, 15], z: 1.4, abertura: 1 },
    pernaE: { pe: [-7, -6.4] }, pernaD: { pe: [6, 6.4] },
    cabelo: { onda: -1.5 },
  },
  // 2 — golpe: os braços descem e avançam
  {
    tronco: { S: [2.6, 0.2], P: [-0.4, 0], rot: 0.12 },
    cabeca: { x: 5.6, y: 0.4, rot: 0.05 },
    bracoE: { mao: [23, -10.5], z: 0.9, abertura: 0.9 },
    bracoD: { mao: [23, 10], z: 0.9, abertura: 0.9 },
    pernaE: { pe: [-8, -6] }, pernaD: { pe: [9.5, 6], z: 0.5 },
    cabelo: { onda: 2 },
  },
  // 3 — IMPACTO: braços esticados à frente, dedos em garra
  {
    tronco: { S: [3.8, 0.0], P: [0.4, 0], rot: 0.2 },
    cabeca: { x: 7.2, y: 0.2, rot: 0.0 },
    bracoE: { mao: [28, -6], z: 0.45, abertura: 0.7 },
    bracoD: { mao: [28, 6.5], z: 0.45, abertura: 0.7 },
    pernaE: { pe: [-9.5, -6] }, pernaD: { pe: [11, 6] },
    cabelo: { onda: 1 },
  },
  // 4 — continuação: braços abrindo, ainda inclinado
  {
    tronco: { S: [3.0, 0.2], P: [0.1, 0], rot: 0.1 },
    cabeca: { x: 6.5, y: 0.5, rot: 0.1 },
    bracoE: { mao: [25, -11], z: 0.25, abertura: 0.8 },
    bracoD: { mao: [25, 11], z: 0.25, abertura: 0.8 },
    pernaE: { pe: [-8, -6] }, pernaD: { pe: [9.5, 6] },
    cabelo: { onda: -1 },
  },
  // 5 — recuperação: volta à postura de caminhada
  {
    tronco: { S: [1.8, 0.4], P: [-0.6, 0], rot: 0.04 },
    cabeca: { x: 4.2, y: 0.8, rot: 0.18 },
    bracoE: { mao: [23, -9], z: 0.35, abertura: 0.6 },
    bracoD: { mao: [21, 8.5], z: 0.25, abertura: 0.4 },
    pernaE: { pe: [-4, -5.8] }, pernaD: { pe: [5, 5.8] },
    cabelo: { onda: 0.5 },
  },
];

export const ATAQUE = definirAnimacao({
  id: 'ataque',
  nome: 'Atacando',
  descricao: 'Golpe corpo a corpo convencional com os dois braços.',
  arquivo: 'animacoes/ataque.js',
  condicaoInicio: 'atacar() — alvo dentro do alcance de ataque.',
  condicaoTermino: 'Ao exibir o último quadro; volta ao estado anterior de locomoção.',
  transicoes: ['caminhada', 'corrida', 'dano', 'morte_1', 'morte_2a', 'morte_2b', 'morte_3'],
  gerarPose: (i, sexo) => {
    const b = poseBase(sexo);
    const p = mesclar(b, { cabelo: { dir: PI } });
    return mesclar(p, QUADROS[i]);
  },
});
