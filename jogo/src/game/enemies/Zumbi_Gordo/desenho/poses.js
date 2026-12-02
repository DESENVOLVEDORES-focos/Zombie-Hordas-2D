/**
 * POSES do Zumbi Gordo (2D)
 * ---------------------------------------------------------------------------
 * Uma pose descreve, para UM quadro, onde cada parte desenhada fica e como é
 * apresentada. É só dados — o desenho (desenho/zumbi.js) transforma a pose em
 * pixels no Canvas 2D. Cada quadro de cada animação é uma pose própria.
 *
 * Coordenadas em px de sprite, origem no pivô (centro do corpo), personagem
 * olhando para +X. "E" = lado esquerdo do personagem (-Y), "D" = direito (+Y).
 *
 *  torso   : x,y,rot,sx,sy (transformação), barriga (volume), inv (0 normal | 1 espelhado em X),
 *            vista ('sup' | 'peito' | 'costas' | 'lado'), hem (ângulo da barra da camisa), colar (posição do colarinho)
 *  cabeca  : x,y,rot,s, vista ('sup' | 'rosto' | 'nuca' | 'perfil'), boca (0..1)
 *  ombroE/D, quadrilE/D : âncoras LOCAIS do torso (seguem a transformação do torso)
 *  bracoE/D: a1 (ângulo do braço), a2 (ângulo do antebraço), l1,l2 (alcance), mao (0 punho..1 garra), esc, abaixo (0/1)
 *  pernaE/D: x,y (posição do pé no sprite), rot, esc, jx,jy (deslocamento do joelho)
 */

import { sobrepor, mesclar, suave } from './utilitarios.js';

export function poseBase() {
  return {
    torso: { x: 0, y: 0, rot: 0, sx: 1, sy: 1, barriga: 1, inv: 0, vista: 'sup', hem: 0, colar: 0, pele: 1 },
    cabeca: { x: -2, y: 0, rot: 0, s: 1, vista: 'sup', boca: 0 },
    ombroE: [-6, -35],
    ombroD: [-6, 35],
    quadrilE: [-3, -17],
    quadrilD: [-3, 17],
    bracoE: { a1: -0.55, a2: 0.35, l1: 1, l2: 1, mao: 0.5, esc: 1, abaixo: 0 },
    bracoD: { a1: 0.55, a2: -0.35, l1: 1, l2: 1, mao: 0.5, esc: 1, abaixo: 0 },
    pernaE: { x: 0, y: -19, rot: 0, esc: 1, jx: 0, jy: -3 },
    pernaD: { x: 0, y: 19, rot: 0, esc: 1, jx: 0, jy: 3 },
  };
}

/** Atalho: pose base com sobreposições. */
export function pose(...overs) {
  return sobrepor(poseBase(), ...overs);
}

/**
 * Interpola entre poses-chave. `chaves` = [{ q: nºdoQuadro, p: {sobreposições} }, ...]
 * Retorna a pose do quadro `i` (suavizada entre as chaves vizinhas).
 */
export function interpolarChaves(chaves, i) {
  const completas = chaves.map((k) => ({ q: k.q, p: pose(k.p) }));
  if (i <= completas[0].q) return completas[0].p;
  for (let n = 0; n < completas.length - 1; n++) {
    const A = completas[n];
    const B = completas[n + 1];
    if (i >= A.q && i <= B.q) {
      const t = B.q === A.q ? 1 : (i - A.q) / (B.q - A.q);
      return mesclar(A.p, B.p, suave(t));
    }
  }
  return completas[completas.length - 1].p;
}

const inverterY = ([x, y]) => [x, -y];

/** Espelha uma pose esquerda<->direita (usado para gerar a queda à direita). */
export function espelharPose(p) {
  const q = JSON.parse(JSON.stringify(p));
  q.torso.y *= -1;
  q.torso.rot *= -1;
  q.torso.hem *= -1;
  q.cabeca.y *= -1;
  q.cabeca.rot *= -1;
  const ombroE = inverterY(p.ombroD);
  const ombroD = inverterY(p.ombroE);
  q.ombroE = ombroE;
  q.ombroD = ombroD;
  q.quadrilE = inverterY(p.quadrilD);
  q.quadrilD = inverterY(p.quadrilE);
  const braco = (b) => ({ ...b, a1: -b.a1, a2: -b.a2 });
  q.bracoE = braco(p.bracoD);
  q.bracoD = braco(p.bracoE);
  const perna = (l) => ({ ...l, y: -l.y, rot: -l.rot, jy: -l.jy });
  q.pernaE = perna(p.pernaD);
  q.pernaD = perna(p.pernaE);
  return q;
}
