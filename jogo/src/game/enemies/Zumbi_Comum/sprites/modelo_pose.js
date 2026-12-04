/**
 * SPRITES — MODELO DE POSE
 * ---------------------------------------------------------------------------
 * Uma POSE descreve onde cada parte do corpo está num quadro (coordenadas
 * locais em "u", vistas de cima; +x = frente do personagem, +y = lado direito
 * do personagem, origem = centro do corpo).
 *
 * Cada quadro de cada animação é uma pose desenhada à mão (por código) e
 * "assada" num spritesheet — NÃO há rig 3D, malha ou esqueleto 3D: são
 * apenas posições 2D que alimentam o desenho 2D (formas orgânicas).
 *
 * pose = {
 *   tronco: { S, P, Ws, Wp, prof, rot, hem, vista }
 *       S = centro da linha dos ombros, P = centro do quadril,
 *       Ws/Wp = largura nos ombros / quadril, prof = profundidade (peito–costas),
 *       rot = torção dos ombros (rad), hem = onde termina a camisa (0..1 de S→P),
 *       vista = 'topo' | 'frente' | 'costas' | 'lado'
 *   cabeca: { x, y, rot, vista, boca, espelho }   vista = 'topo' | 'rosto' | 'perfil'
 *   cabelo: { dir, comp, onda, abre }            (cabelo comprido — modelo feminino)
 *   bracoE / bracoD: { mao:[x,y], ombro?, cot?, z, forma, abertura, cotovelo, ordem }
 *   pernaE / pernaD: { pe:[x,y], joelho?, quadril?, z, rotPe, alongPe, sola, curva }
 * }
 */

import { PI } from './primitivas.js';

export function poseBase(sexo = 'masculino') {
  const f = sexo === 'feminino';
  return {
    tronco: {
      S: [1.0, 0], P: [-1.0, 0],
      Ws: f ? 22.5 : 25, Wp: f ? 21 : 21.5, prof: f ? 12.2 : 13.6,
      rot: 0, hem: 0.85, vista: 'topo',
    },
    cabeca: { x: 3.4, y: 0.5, rot: 0.1, vista: 'topo', boca: 0, espelho: false },
    cabelo: { dir: PI, comp: f ? 15 : 0, onda: 0, abre: 0 },
    bracoE: { mao: [25, -10.8], z: 0.3, forma: 'garra', abertura: 0.5, cotovelo: 1, ordem: 'acima' },
    bracoD: { mao: [24.4, 10.4], z: 0.2, forma: 'garra', abertura: 0.3, cotovelo: 1, ordem: 'acima' },
    pernaE: { pe: [-3, -5.6], z: 0, rotPe: -0.1, alongPe: 1, sola: false },
    pernaD: { pe: [3, 5.6], z: 0, rotPe: 0.1, alongPe: 1, sola: false },
  };
}

const clonar = (o) => JSON.parse(JSON.stringify(o));

function aplicar(dst, src) {
  for (const k of Object.keys(src)) {
    const v = src[k];
    if (Array.isArray(v)) dst[k] = v.slice();
    else if (v && typeof v === 'object') {
      dst[k] = dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k]) ? dst[k] : {};
      aplicar(dst[k], v);
    } else dst[k] = v;
  }
}

/** Copia `base` aplicando `patch` (mescla profunda). */
export function mesclar(base, patch) {
  const out = clonar(base);
  aplicar(out, patch);
  return out;
}

/** Interpolação profunda entre duas poses (números e arrays numéricos). */
export function interpolarPoses(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => interpolarPoses(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      out[k] = k in a && k in b ? interpolarPoses(a[k], b[k], t) : k in b ? b[k] : a[k];
    }
    return out;
  }
  return t < 0.5 ? a : b;
}

/** Espelha a pose no eixo do personagem (esquerda <-> direita). */
export function espelharPose(p) {
  const my = (v) => (v ? [v[0], -v[1]] : v);
  const braco = (b) => ({ ...b, mao: my(b.mao), ombro: my(b.ombro), cot: my(b.cot) });
  const perna = (l) => ({ ...l, pe: my(l.pe), joelho: my(l.joelho), quadril: my(l.quadril), rotPe: -l.rotPe });
  const limpar = (o) => JSON.parse(JSON.stringify(o)); // remove undefined
  return limpar({
    tronco: { ...p.tronco, S: my(p.tronco.S), P: my(p.tronco.P), rot: -p.tronco.rot },
    cabeca: { ...p.cabeca, y: -p.cabeca.y, rot: -p.cabeca.rot, espelho: !p.cabeca.espelho },
    cabelo: { ...p.cabelo, dir: -p.cabelo.dir, onda: -(p.cabelo.onda || 0) },
    bracoE: braco(p.bracoD),
    bracoD: braco(p.bracoE),
    pernaE: perna(p.pernaD),
    pernaD: perna(p.pernaE),
  });
}

export const easeIn = (t) => t * t;
export const easeOut = (t) => 1 - (1 - t) * (1 - t);
export const easeInOut = (t) => t * t * (3 - 2 * t);
