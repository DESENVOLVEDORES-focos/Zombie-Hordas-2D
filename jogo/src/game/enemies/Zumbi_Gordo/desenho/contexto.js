/**
 * Contexto de desenho do Zumbi Gordo.
 * Reúne tudo o que o desenho precisa para UMA aparência: geometria do modelo,
 * paletas de cor e a lista de detalhes (manchas, feridas, rasgos).
 *
 * Os detalhes são gerados com semente fixa (modelo + desgaste), portanto são
 * IDÊNTICOS em todos os quadros e animações: a roupa nunca "muda" sozinha.
 */

import { CONFIG } from '../personagem/configuracao.js';
import { normalizarAparencia, resolverPaleta } from '../personagem/aparencia.js';
import { criarRNG, hashTexto, blob, PI2 } from './utilitarios.js';

export function gerarDetalhes(a) {
  const w = a.desgaste;
  const rng = criarRNG(hashTexto(a.modelo) ^ (w * 7919 + 13));
  const R = (lo, hi) => lo + rng() * (hi - lo);
  const forma = (pontos = 10, irregular = 0.45) => blob(0, 0, 1, rng, pontos, irregular);

  /* ---- camisa (coordenadas locais do torso, sem rotação de barra) ---- */
  const camisa = [];
  for (let i = 0; i < 2 + w; i++) camisa.push({ k: 'desbotado', x: R(-14, 24), y: R(-30, 30), r: R(7, 13), forma: forma() });
  for (let i = 0; i < 3 + w * 3; i++) camisa.push({ k: 'sujeira', x: R(-18, 28), y: R(-32, 32), r: R(3, 8), forma: forma() });
  for (let i = 0; i < 1 + w; i++) {
    camisa.push({
      k: 'sangue', x: R(2, 24), y: R(-24, 24), r: R(5, 8.5 + w * 2.5), forma: forma(11, 0.55),
      gotas: Array.from({ length: 3 + w }, () => [R(-1.5, 1.5), R(-1.5, 1.5), R(0.5, 1.4)]),
    });
  }
  for (let i = 0; i < w; i++) {
    const lado = i % 2 ? 1 : -1;
    camisa.push({ k: 'rasgo', x: R(-8, 14), y: lado * R(21, 29), r: R(4.5, 6) + w * 1.7, forma: forma(12, 0.75) });
  }

  /* ---- pele dos braços ---- */
  const veia = () => {
    const pts = [[0, 0]];
    let x = 0;
    let y = 0;
    for (let i = 0; i < 4; i++) {
      x += R(0.8, 1.6);
      y += R(-1, 1);
      pts.push([x, y]);
    }
    return pts;
  };
  const pele = {};
  for (const lado of ['E', 'D']) {
    pele['braco' + lado] = [
      { seg: 'f', t: R(0.2, 0.5), s: R(-0.4, 0.4), k: 'ferida', r: R(3.2, 4.6), forma: forma(9, 0.5) },
      { seg: 'f', t: R(0.6, 0.85), s: R(-0.5, 0.5), k: 'mancha', r: R(4.5, 6) },
      { seg: 'u', t: R(0.55, 0.9), s: R(-0.5, 0.5), k: 'mancha', r: R(4, 6) },
      { seg: 'f', t: R(0.1, 0.35), s: R(-0.4, 0.4), k: 'veia', r: R(6, 8), ang: R(0, PI2), pts: veia() },
      { seg: 'u', t: R(0.6, 0.9), s: R(-0.3, 0.3), k: 'veia', r: R(5, 7), ang: R(0, PI2), pts: veia() },
      { seg: 'f', t: R(0.5, 0.7), s: R(-0.5, 0.5), k: 'arranhao', r: R(3.5, 4.5), ang: R(-0.5, 0.5) },
      { seg: 'u', t: R(0.7, 0.95), s: R(-0.3, 0.3), k: 'pus', r: R(1.6, 2.4) },
    ];
  }

  /* ---- calça ---- */
  const calca = { E: [], D: [] };
  for (const lado of ['E', 'D']) {
    const L = calca[lado];
    L.push({ k: 'joelho', faixa: 1, t: 0.1, s: 0, r: 7 });
    for (let i = 0; i < 3 + w * 2; i++) L.push({ k: 'sujeira', faixa: i % 2, t: R(0.1, 0.9), s: R(-0.7, 0.7), r: R(3, 7), forma: forma() });
    for (let i = 0; i < 2 + w; i++) L.push({ k: 'desbotado', faixa: i % 2, t: R(0.1, 0.9), s: R(-0.6, 0.6), r: R(5, 9), forma: forma() });
    if (w >= 1 && (lado === 'E' || w === 2)) L.push({ k: 'rasgo', faixa: 0, t: R(0.45, 0.65), s: R(-0.4, 0.4), r: 3.8 + w * 1.4, forma: forma(11, 0.7) });
    if (w >= 1) L.push({ k: 'sangue', faixa: lado === 'E' ? 1 : 0, t: R(0.3, 0.7), s: R(-0.4, 0.4), r: R(3.5, 6), forma: forma(10, 0.55), gotas: [] });
  }

  return { camisa, pele, calca };
}

/** Cria o contexto de desenho de uma aparência. */
export function criarContextoDesenho(aparencia) {
  const a = normalizarAparencia(aparencia);
  return {
    a,
    m: CONFIG.modelos[a.modelo],
    pal: resolverPaleta(a),
    det: gerarDetalhes(a),
    sombra: CONFIG.render.sombraNoSprite,
  };
}
