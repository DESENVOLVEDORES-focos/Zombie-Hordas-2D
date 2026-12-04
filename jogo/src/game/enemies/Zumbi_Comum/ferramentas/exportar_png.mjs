/**
 * FERRAMENTA OPCIONAL — EXPORTA OS SPRITESHEETS EM PNG (com transparência)
 * ---------------------------------------------------------------------------
 * O personagem NÃO depende destes arquivos: o jogo e o visualizador geram os
 * mesmos spritesheets em memória (sprites/atlas.js) com Canvas 2D. Esta
 * ferramenta apenas grava esses MESMOS spritesheets em disco, para quem
 * preferir carregar PNGs (ou usar outro motor de jogo).
 *
 * Uso (Node 18+):
 *   npm install @napi-rs/canvas          # só para esta ferramenta
 *   node Zumbi_Comum/ferramentas/exportar_png.mjs [pasta_de_saida]
 *
 * Saída (padrão: Zumbi_Comum/sprites):
 *   sprites/<masculino|feminino>/<animacao>/
 *       spritesheet_arte.png          quadros lado a lado (pele, cabelo, sapatos, sombra,
 *                                     roupas em tons de cinza)
 *       mascara_camisa.png            branco onde há camisa (alfa = máscara)
 *       mascara_calca.png             branco onde há calça
 *       animacao.json                 quadros, fps, loop, tamanho do quadro, pivô, escala
 * Para colorir: copie a arte e aplique a cor com "multiply" apenas dentro das
 * máscaras (veja documentacao/integracao.md).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';

import { definirFabricaCanvas, obterAtlas } from '../sprites/atlas.js';
import { LISTA_ANIMACOES } from '../animacoes/indice.js';
import { SEXOS } from '../personagem/configuracao.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.resolve(process.argv[2] || path.join(aqui, '..', 'sprites'));

definirFabricaCanvas((w, h) => createCanvas(w, h));

/** pasta de cada animação (as 4 mortes ficam dentro de "morte/") */
const pasta = (id) => (id.startsWith('morte_') ? path.join('morte', id) : id);

let total = 0;
for (const sexo of SEXOS) {
  for (const anim of LISTA_ANIMACOES) {
    const atlas = obterAtlas(sexo, anim.id);
    const dir = path.join(saida, sexo, pasta(anim.id));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'spritesheet_arte.png'), atlas.arte.toBuffer('image/png'));
    fs.writeFileSync(path.join(dir, 'mascara_camisa.png'), atlas.camisa.toBuffer('image/png'));
    fs.writeFileSync(path.join(dir, 'mascara_calca.png'), atlas.calca.toBuffer('image/png'));
    fs.writeFileSync(
      path.join(dir, 'animacao.json'),
      JSON.stringify(
        {
          id: anim.id,
          nome: anim.nome,
          sexo,
          quadros: anim.quadros,
          ordemQuadros: anim.ordemQuadros,
          fps: anim.fps,
          duracaoQuadroSegundos: anim.duracaoQuadro,
          loop: anim.loop,
          quadroImpacto: anim.quadroImpacto,
          larguraQuadroPx: atlas.celula,
          alturaQuadroPx: atlas.celula,
          pixelsPorUnidade: atlas.escala,
          pivo: anim.pivo,
          orientacao: 'frente do personagem aponta para a direita (+x); vista de cima',
          arquivos: ['spritesheet_arte.png', 'mascara_camisa.png', 'mascara_calca.png'],
        },
        null,
        2,
      ),
    );
    total += 4;
  }
}
console.log(`${total} arquivos gravados em ${saida}`);
