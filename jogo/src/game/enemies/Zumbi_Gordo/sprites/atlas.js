/**
 * ATLAS DE SPRITES — Zumbi Gordo
 * ---------------------------------------------------------------------------
 * Gera (e guarda em cache) as FOLHAS DE SPRITES de uma aparência. Cada animação
 * vira uma folha horizontal: N quadros de 160x160 px com fundo transparente,
 * todos com o mesmo pivô (80,80). É este atlas que o jogo e o Visualizador usam.
 *
 * Os quadros são desenhados com Canvas 2D (desenho/zumbi.js) e ficam em
 * canvases fora da tela (OffscreenCanvas/canvas). A geração é PREGUIÇOSA: uma
 * animação só é desenhada quando é usada pela primeira vez (ou em preAssar()).
 *
 * Para exportar PNGs reais: ferramentas/exportar_spritesheets.mjs
 */

import { CONFIG } from '../personagem/configuracao.js';
import { normalizarAparencia, chaveDaAparencia } from '../personagem/aparencia.js';
import { criarContextoDesenho } from '../desenho/contexto.js';
import { desenharZumbi } from '../desenho/zumbi.js';
import { ANIMACOES } from '../animacoes/indice.js';

let fabricaDeCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Permite trocar a criação de canvas (ex.: Node com @napi-rs/canvas). */
export function definirFabricaDeCanvas(fn) {
  fabricaDeCanvas = fn;
}

export class Atlas {
  constructor(aparencia) {
    this.aparencia = normalizarAparencia(aparencia);
    this.chave = chaveDaAparencia(this.aparencia);
    this.contexto = null;
    this.folhas = new Map();
  }

  /** Folha de uma animação: { id, canvas, quadros, largura, altura } */
  folha(idAnimacao) {
    let f = this.folhas.get(idAnimacao);
    if (!f) {
      f = this._assar(idAnimacao);
      this.folhas.set(idAnimacao, f);
    }
    return f;
  }

  /** Desenha antecipadamente várias animações (por padrão, todas). */
  preAssar(ids = Object.keys(ANIMACOES)) {
    ids.forEach((id) => this.folha(id));
    return this;
  }

  _assar(id) {
    const anim = ANIMACOES[id];
    if (!anim) throw new Error(`Animação desconhecida: ${id}`);
    const { largura: W, altura: H, pivoX, pivoY } = CONFIG.quadro;
    if (!this.contexto) this.contexto = criarContextoDesenho(this.aparencia);
    const canvas = fabricaDeCanvas(W * anim.quadros, H);
    const ctx = canvas.getContext('2d');
    for (let i = 0; i < anim.quadros; i++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(i * W, 0, W, H);
      ctx.clip();
      ctx.translate(i * W + pivoX, pivoY);
      desenharZumbi(ctx, this.contexto, anim.gerarPose(i));
      ctx.restore();
    }
    return { id, canvas, quadros: anim.quadros, largura: W, altura: H };
  }
}

/* ------------------------------- cache (LRU) ------------------------------- */

const cache = new Map();

/** Retorna o atlas (em cache) de uma aparência. */
export function obterAtlas(aparencia) {
  const chave = chaveDaAparencia(aparencia);
  let atlas = cache.get(chave);
  if (atlas) {
    cache.delete(chave);
    cache.set(chave, atlas); // marca como mais recente
    return atlas;
  }
  atlas = new Atlas(aparencia);
  cache.set(chave, atlas);
  while (cache.size > CONFIG.cache.maxAparencias) cache.delete(cache.keys().next().value);
  return atlas;
}

export function limparCache() {
  cache.clear();
}

export function tamanhoDoCache() {
  return cache.size;
}
