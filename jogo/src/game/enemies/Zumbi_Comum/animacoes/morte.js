/**
 * ANIMAÇÕES: MORRENDO 1 / 2A / 2B / 3
 * ---------------------------------------------------------------------------
 *   morte_1  — queda para TRÁS     (acaba deitado de costas, rosto para cima)
 *   morte_2a — queda para a ESQUERDA (acaba de lado, sobre o lado esquerdo)
 *   morte_2b — queda para a DIREITA  (espelho da 2A)
 *   morte_3  — queda para a FRENTE  (acaba de bruços, solas para cima)
 *
 * Cada uma tem 8 quadros, sem loop:
 *   0 reação ao golpe fatal · 1–4 queda · 5 impacto no chão
 *   6 acomodação · 7 corpo em repouso (quadro que fica no chão)
 * O corpo deitado é desenhado com vistas próprias (rosto, costas, perfil):
 * não é o desenho em pé "rodado".
 *
 * Depois da animação o corpo fica no chão (3–5 s) e some com fade — isso é
 * tratado por personagem/zumbi_comum.js usando personagem/configuracao.js.
 */

import { definirAnimacao } from './_base.js';
import {
  poseBase, mesclar, interpolarPoses, espelharPose, easeInOut,
} from '../sprites/modelo_pose.js';
import { geometriaTronco } from '../sprites/tronco.js';
import { pontosDaPerna } from '../sprites/membros.js';
import { poseDano } from './dano.js';

const PI = Math.PI;

/** progresso da queda por quadro e intensidade do "espalhar" no impacto */
const T = [0, 0.14, 0.32, 0.54, 0.76, 1, 1, 1];
const ESPALHAR = [0, 0, 0, 0, 0, 1, 0.45, 0];

/** Fixa ombros, quadris e joelhos explícitos (para interpolar sem saltos). */
function completar(p) {
  const g = geometriaTronco(p);
  const t = p.tronco;
  const k = t.Ws / 2 - 2.4;
  if (!p.bracoE.ombro) p.bracoE.ombro = [t.S[0] - g.right[0] * k, t.S[1] - g.right[1] * k];
  if (!p.bracoD.ombro) p.bracoD.ombro = [t.S[0] + g.right[0] * k, t.S[1] + g.right[1] * k];
  for (const [lado, perna] of [[-1, p.pernaE], [1, p.pernaD]]) {
    const q = pontosDaPerna(p, lado, g);
    if (!perna.quadril) perna.quadril = q.hip;
    if (!perna.joelho) perna.joelho = q.joelho;
  }
  return p;
}

/* ---------------------------- poses finais (no chão) --------------------------- */

function finalTras(sexo) {
  const m = sexo === 'masculino';
  return completar(mesclar(poseBase(sexo), {
    tronco: { S: [-20.5, 0.4], P: [1.5, 0], Ws: m ? 25 : 22.5, Wp: m ? 21.5 : 21, prof: 9.5, rot: 0, hem: 0.86, vista: 'frente' },
    cabeca: { x: -33, y: 1.0, rot: 0.15, vista: 'rosto', boca: 0 },
    cabelo: { dir: PI, comp: 7, onda: 1.5, abre: 0.9 },
    bracoE: { mao: [-3.5, -21], z: 0, forma: 'relax', abertura: 0.3 },
    bracoD: { mao: [-8.5, 24], z: 0, forma: 'relax', abertura: 0.5 },
    pernaE: { pe: [38.5, -8], joelho: [19.5, -6], z: 0, rotPe: -0.2, alongPe: 0.55 },
    pernaD: { pe: [37.5, 6.5], joelho: [18.5, 9], z: 0, rotPe: 0.25, alongPe: 0.55 },
  }));
}

function finalFrente(sexo) {
  const m = sexo === 'masculino';
  return completar(mesclar(poseBase(sexo), {
    tronco: { S: [23, -0.4], P: [1, 0], Ws: m ? 25 : 22.5, Wp: m ? 21.5 : 21, prof: 9.5, rot: 0, hem: 0.86, vista: 'costas' },
    cabeca: { x: 35.5, y: -1, rot: 0.5, vista: 'topo', boca: 0 },
    cabelo: { dir: PI, comp: 11, onda: 1, abre: 0.6 },
    bracoE: { mao: [38, -20], z: 0, forma: 'garra', abertura: 0.8 },
    bracoD: { mao: [33, 18], z: 0, forma: 'garra', abertura: 0.6 },
    pernaE: { pe: [-36, -7.5], joelho: [-17, -9], z: 0, rotPe: PI - 0.15, alongPe: 0.9, sola: true },
    pernaD: { pe: [-35, 7], joelho: [-16, 9], z: 0, rotPe: PI + 0.2, alongPe: 0.9, sola: true },
  }));
}

function finalEsquerda(sexo) {
  const m = sexo === 'masculino';
  return completar(mesclar(poseBase(sexo), {
    tronco: { S: [0.8, -19], P: [-0.5, 2], Ws: m ? 15 : 14, Wp: 14, prof: 9, rot: 0, hem: 0.86, vista: 'lado' },
    cabeca: { x: 2.5, y: -28.5, rot: 0, vista: 'perfil', boca: 0, espelho: false },
    cabelo: { dir: -PI / 2, comp: 8, onda: 1.2, abre: 0.8 },
    bracoD: { ombro: [2.2, -18], mao: [17, -22], z: 0, forma: 'relax', abertura: 0.4, ordem: 'acima' },
    bracoE: { ombro: [-1.2, -19], mao: [13, -11], z: 0, forma: 'relax', abertura: 0.3, ordem: 'abaixo' },
    pernaD: { quadril: [1, 2], joelho: [10.5, 17], pe: [-1, 35], z: 0, rotPe: 0.1, alongPe: 1 },
    pernaE: { quadril: [-1.5, 2], joelho: [6.5, 18], pe: [-3.5, 37], z: 0, rotPe: 0.05, alongPe: 1 },
  }));
}

/* ----------------------------------- queda ------------------------------------ */

function queda(A, F, i, o) {
  const t = T[i];
  const p = interpolarPoses(A, F, easeInOut(t));
  p.tronco.vista = t >= o.limiarTronco ? F.tronco.vista : A.tronco.vista;
  p.cabeca.vista = t >= o.limiarCabeca ? F.cabeca.vista : A.cabeca.vista;
  p.bracoE.ordem = t >= o.limiarTronco ? F.bracoE.ordem : A.bracoE.ordem;
  p.bracoD.ordem = t >= o.limiarTronco ? F.bracoD.ordem : A.bracoD.ordem;

  // braços se debatem durante a queda
  const w = Math.sin(PI * t);
  p.bracoE.mao = [p.bracoE.mao[0] + o.debateX * w, p.bracoE.mao[1] - o.debateY * w];
  p.bracoD.mao = [p.bracoD.mao[0] + o.debateX * w, p.bracoD.mao[1] + o.debateY * w];

  // impacto: braços e cabeça "quicam" para fora
  const k = ESPALHAR[i];
  if (k > 0) {
    p.bracoE.mao = [p.bracoE.mao[0] + o.quicaX * k, p.bracoE.mao[1] - o.quicaY * k];
    p.bracoD.mao = [p.bracoD.mao[0] + o.quicaX * k, p.bracoD.mao[1] + o.quicaY * k];
    p.cabeca.x += o.cabecaX * k;
    p.cabeca.y += o.cabecaY * k;
  }
  return p;
}

const OPCOES_TRAS = { limiarTronco: 0.45, limiarCabeca: 0.5, debateX: -4, debateY: 6, quicaX: -2, quicaY: 3.5, cabecaX: -1.2, cabecaY: 0 };
const OPCOES_FRENTE = { limiarTronco: 0.4, limiarCabeca: 2, debateX: 3, debateY: 3, quicaX: 2.5, quicaY: 3, cabecaX: 1.2, cabecaY: 0 };
const OPCOES_LADO = { limiarTronco: 0.5, limiarCabeca: 0.5, debateX: 1, debateY: 2, quicaX: 1.5, quicaY: 1.5, cabecaX: 0, cabecaY: -1.2 };

function poseTras(i, sexo) {
  return queda(completar(poseDano(sexo, 1)), finalTras(sexo), i, OPCOES_TRAS);
}

function poseFrente(i, sexo) {
  const inicio = completar(mesclar(poseBase(sexo), {
    tronco: { S: [3.2, 0.3], P: [0, 0] },
    cabeca: { x: 7, y: 0.4, rot: 0.05 },
    bracoE: { mao: [26, -8], z: 0.5 },
    bracoD: { mao: [25, 8], z: 0.5 },
    pernaE: { pe: [-8, -5.6] }, pernaD: { pe: [8, 5.8] },
  }));
  return queda(inicio, finalFrente(sexo), i, OPCOES_FRENTE);
}

function poseEsquerda(i, sexo) {
  return queda(completar(poseDano(sexo, 0)), finalEsquerda(sexo), i, OPCOES_LADO);
}

const comum = {
  condicaoInicio: 'iniciarMorte() — vida chegou a zero (variante sorteada entre as 4 mortes).',
  condicaoTermino:
    'Ao exibir o último quadro. O corpo permanece nesse quadro 3–5 s (estado "cadaver"), ' +
    'some com fade ("desaparecendo") e é marcado como "removido".',
  transicoes: ['(cadaver → desaparecendo → removido) — a morte não pode ser interrompida'],
};

export const MORTE_1 = definirAnimacao({
  id: 'morte_1',
  nome: 'Morrendo 1 — queda para trás',
  descricao: 'Cai para trás e fica deitado de costas (rosto para cima).',
  arquivo: 'animacoes/morte.js',
  ...comum,
  gerarPose: poseTras,
});

export const MORTE_2A = definirAnimacao({
  id: 'morte_2a',
  nome: 'Morrendo 2A — queda para a esquerda',
  descricao: 'Cai para o lado esquerdo do personagem e fica deitado de lado.',
  arquivo: 'animacoes/morte.js',
  ...comum,
  gerarPose: poseEsquerda,
});

export const MORTE_2B = definirAnimacao({
  id: 'morte_2b',
  nome: 'Morrendo 2B — queda para a direita',
  descricao: 'Cai para o lado direito do personagem (espelho da 2A).',
  arquivo: 'animacoes/morte.js',
  ...comum,
  gerarPose: (i, sexo) => espelharPose(poseEsquerda(i, sexo)),
});

export const MORTE_3 = definirAnimacao({
  id: 'morte_3',
  nome: 'Morrendo 3 — queda para a frente',
  descricao: 'Cai de cara no chão e fica de bruços (solas dos sapatos para cima).',
  arquivo: 'animacoes/morte.js',
  ...comum,
  gerarPose: poseFrente,
});
