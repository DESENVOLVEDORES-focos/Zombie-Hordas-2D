/**
 * SPRITES — ATLAS (SPRITESHEETS EM CANVAS 2D)
 * ---------------------------------------------------------------------------
 * Para cada (modelo, animação) é gerado UM spritesheet horizontal com os
 * quadros, em 3 camadas com transparência (exatamente o mesmo spritesheet é
 * usado pelo jogo e pelo visualizador):
 *     arte   — pele, cabelo, sapatos, sombra e as roupas em tons de cinza
 *              (com dobras, costuras, sujeira e sangue desenhados)
 *     camisa — máscara (branca) de onde há camisa
 *     calca  — máscara (branca) de onde há calça
 * Para colorir, a camada "arte" é copiada e as roupas recebem a cor por
 * multiplicação (globalCompositeOperation = 'multiply') restrita à máscara.
 * Assim o desenho das roupas é reaproveitado para qualquer combinação de cores.
 *
 * Os spritesheets são gerados sob demanda (lazy) e guardados em cache.
 * Funciona em qualquer ambiente com Canvas 2D (navegador, OffscreenCanvas,
 * Node com @napi-rs/canvas via definirFabricaCanvas).
 */

import { CONFIG } from '../personagem/configuracao.js';
import { obterAnimacao, LISTA_ANIMACOES } from '../animacoes/indice.js';
import { Pincel } from './primitivas.js';
import { desenharZumbi } from './desenho_zumbi.js';

let fabrica = null;

/** Permite trocar a criação de canvas (ex.: Node, OffscreenCanvas, worker). */
export function definirFabricaCanvas(fn) {
  fabrica = fn;
}

export function criarCanvas(w, h) {
  if (fabrica) return fabrica(w, h);
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
}

const cache = new Map();

/**
 * Retorna o atlas {arte, camisa, calca, quadros, celula(px), escala, anim}.
 * @param {'masculino'|'feminino'} sexo
 * @param {string} animId  identificador da animação
 */
export function obterAtlas(sexo, animId) {
  const chave = `${sexo}/${animId}`;
  let a = cache.get(chave);
  if (!a) {
    a = assar(sexo, animId);
    cache.set(chave, a);
  }
  return a;
}

/** Gera antecipadamente todos os spritesheets (evita travadas no 1º uso). */
export function precarregarAtlas(sexos = ['masculino', 'feminino'], ids = LISTA_ANIMACOES.map((a) => a.id)) {
  for (const s of sexos) for (const id of ids) obterAtlas(s, id);
}

export function liberarAtlas() {
  cache.clear();
}

function assar(sexo, animId) {
  const anim = obterAnimacao(animId);
  const esc = CONFIG.sprites.escalaBake;
  const cel = Math.round(anim.celula * esc);
  const n = anim.quadros;

  const nova = () => criarCanvas(cel * n, cel);
  const arte = nova(), camisa = nova(), calca = nova();
  const sil = criarCanvas(cel, cel);
  const pq = Math.ceil(cel / 4);
  const pequeno = criarCanvas(pq, pq);

  for (let i = 0; i < n; i++) {
    const pose = anim.gerarPose(i, sexo);

    // silhueta -> sombra de contato suave (reduz e amplia a silhueta)
    const sc = sil.getContext('2d');
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.clearRect(0, 0, cel, cel);
    sc.save();
    sc.translate(cel / 2, cel / 2);
    sc.scale(esc, esc);
    desenharZumbi(new Pincel(sc, 'sombra'), pose, sexo);
    sc.restore();
    const pc = pequeno.getContext('2d');
    pc.clearRect(0, 0, pq, pq);
    pc.imageSmoothingEnabled = true;
    pc.imageSmoothingQuality = 'high';
    pc.drawImage(sil, 0, 0, pq, pq);

    for (const [cv, modo] of [[arte, 'arte'], [camisa, 'camisa'], [calca, 'calca']]) {
      const c = cv.getContext('2d');
      c.save();
      c.beginPath();
      c.rect(i * cel, 0, cel, cel);
      c.clip();
      if (modo === 'arte') {
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'high';
        c.globalAlpha = 0.5;
        c.drawImage(pequeno, i * cel, 0, cel, cel);
        c.globalAlpha = 1;
      }
      c.translate(i * cel + cel / 2, cel / 2);
      c.scale(esc, esc);
      desenharZumbi(new Pincel(c, modo), pose, sexo);
      c.restore();
    }
  }
  return { arte, camisa, calca, quadros: n, celula: cel, escala: esc, anim, sexo };
}

const temporarios = new Map();
function temporario(cel) {
  let t = temporarios.get(cel);
  if (!t) {
    t = criarCanvas(cel, cel);
    temporarios.set(cel, t);
  }
  return t;
}

/** Cria um canvas do tamanho de um quadro do atlas (para compor). */
export function criarCanvasDeQuadro(atlas) {
  return criarCanvas(atlas.celula, atlas.celula);
}

/**
 * Compõe o quadro `quadro` do atlas com as cores da aparência em `saida`.
 * @param {object} atlas
 * @param {number} quadro
 * @param {{corCamisa:string, corCalca:string}} aparencia
 * @param {HTMLCanvasElement} saida  canvas do tamanho do quadro
 */
export function comporQuadro(atlas, quadro, aparencia, saida) {
  const cel = atlas.celula;
  quadro = Math.max(0, Math.min(atlas.quadros - 1, Math.floor(quadro) || 0));
  const sx = quadro * cel;
  const c = saida.getContext('2d');
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.clearRect(0, 0, cel, cel);
  c.drawImage(atlas.arte, sx, 0, cel, cel, 0, 0, cel, cel);

  const tmp = temporario(cel);
  const t = tmp.getContext('2d');
  const camadas = [
    [atlas.camisa, aparencia.corCamisa],
    [atlas.calca, aparencia.corCalca],
  ];
  for (const [mascara, cor] of camadas) {
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, cel, cel);
    t.fillStyle = cor;
    t.fillRect(0, 0, cel, cel);
    t.globalCompositeOperation = 'destination-in';
    t.drawImage(mascara, sx, 0, cel, cel, 0, 0, cel, cel);
    c.globalCompositeOperation = 'multiply';
    c.drawImage(tmp, 0, 0);
  }
  c.globalCompositeOperation = 'source-over';
}
