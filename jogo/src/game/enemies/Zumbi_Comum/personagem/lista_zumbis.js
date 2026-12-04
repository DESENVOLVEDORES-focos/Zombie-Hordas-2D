/**
 * ZUMBI COMUM — LISTA DE OBJETOS ATIVOS (opcional)
 * ---------------------------------------------------------------------------
 * Se o jogo já tem a sua própria lista de entidades, basta copiar a ideia:
 * após atualizar(dt), remova todo zumbi com foiRemovido() === true.
 */

import { ZumbiComum } from './zumbi_comum.js';

/** Atualiza e remove (in-place) os zumbis já removidos. Retorna o próprio array. */
export function atualizarERemoverZumbis(lista, dt) {
  let j = 0;
  for (let i = 0; i < lista.length; i++) {
    const z = lista[i];
    z.atualizar(dt);
    if (z.foiRemovido()) z.destruir();
    else lista[j++] = z;
  }
  lista.length = j;
  return lista;
}

export class ListaZumbis {
  constructor() {
    this.itens = [];
  }

  criar(opcoes) {
    return this.adicionar(new ZumbiComum(opcoes));
  }

  adicionar(zumbi) {
    this.itens.push(zumbi);
    return zumbi;
  }

  get quantidade() {
    return this.itens.length;
  }

  atualizar(dt) {
    atualizarERemoverZumbis(this.itens, dt);
  }

  /** Cadáveres são desenhados primeiro (ficam por baixo dos vivos). */
  desenhar(ctx) {
    for (const z of this.itens) if (!z.estaVivo()) z.desenhar(ctx);
    for (const z of this.itens) if (z.estaVivo()) z.desenhar(ctx);
  }
}
