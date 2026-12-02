/**
 * Exporta os sprites do Zumbi Gordo como PNG com transparência (Node).
 * Usa EXATAMENTE o mesmo código de desenho do jogo e do visualizador
 * (sprites/atlas.js), portanto os PNGs são idênticos aos quadros em memória.
 *
 * Requer o pacote de desenvolvimento  @napi-rs/canvas  (npm install -D @napi-rs/canvas).
 *
 * Uso:
 *   node Zumbi_Gordo/ferramentas/exportar_spritesheets.mjs [opções]
 *
 * Opções:
 *   --modelo=masculino|feminino   (padrão: os dois)
 *   --camisa=<id ou #hex>         (padrão: azul_acinzentado)
 *   --calca=<id ou #hex>          (padrão: jeans_escuro)
 *   --tom=-1|0|1                  (padrão: 0)
 *   --desgaste=0|1|2              (padrão: 1)
 *   --saida=<pasta>               (padrão: Zumbi_Gordo/sprites)
 *   --sem-quadros                 não grava os quadros individuais
 *
 * Saída:  <saida>/<modelo>/<pasta_da_animacao>/<id>.png        (folha horizontal)
 *         <saida>/<modelo>/<pasta_da_animacao>/<id>.json       (metadados)
 *         <saida>/<modelo>/<pasta_da_animacao>/quadros/<id>_00.png ...
 */
import { createCanvas } from '@napi-rs/canvas';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { definirFabricaDeCanvas, Atlas } from '../sprites/atlas.js';
import { CONFIG, MODELOS } from '../personagem/configuracao.js';
import { ANIMACOES } from '../animacoes/indice.js';

definirFabricaDeCanvas((w, h) => createCanvas(w, h));

const aqui = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);

const saida = resolve(args.saida || join(aqui, '..', 'sprites'));
const modelos = args.modelo ? [args.modelo] : MODELOS;
const aparenciaBase = {
  camisa: args.camisa || 'azul_acinzentado',
  calca: args.calca || 'jeans_escuro',
  tom: parseInt(args.tom ?? '0', 10),
  desgaste: parseInt(args.desgaste ?? '1', 10),
};
const { largura: W, altura: H, pivoX, pivoY } = CONFIG.quadro;

let arquivos = 0;
for (const modelo of modelos) {
  const atlas = new Atlas({ ...aparenciaBase, modelo });
  const pastaModelo = CONFIG.modelos[modelo].pastaSprites;
  for (const id of Object.keys(ANIMACOES)) {
    const anim = ANIMACOES[id];
    const dir = join(saida, pastaModelo, anim.pasta);
    mkdirSync(join(dir, 'quadros'), { recursive: true });
    const folha = atlas.folha(id);
    writeFileSync(join(dir, `${id}.png`), folha.canvas.toBuffer('image/png'));
    arquivos++;
    const meta = {
      id,
      nome: anim.nome,
      modelo,
      arquivo: `${id}.png`,
      quadros: anim.quadros,
      largura: W,
      altura: H,
      pivo: [pivoX, pivoY],
      fps: anim.fps,
      loop: anim.loop,
      duracaoDeCadaQuadroMs: Array.from({ length: anim.quadros }, (_, i) => Math.round(((anim.duracoes?.[i] ?? 1) / anim.fps) * 1000)),
      ordemDosQuadros: Array.from({ length: anim.quadros }, (_, i) => i),
      aparencia: atlas.aparencia,
    };
    writeFileSync(join(dir, `${id}.json`), JSON.stringify(meta, null, 2));
    if (!args['sem-quadros']) {
      for (let i = 0; i < anim.quadros; i++) {
        const c = createCanvas(W, H);
        c.getContext('2d').drawImage(folha.canvas, i * W, 0, W, H, 0, 0, W, H);
        writeFileSync(join(dir, 'quadros', `${id}_${String(i).padStart(2, '0')}.png`), c.toBuffer('image/png'));
        arquivos++;
      }
    }
  }
  console.log(`✔ ${modelo}: ${Object.keys(ANIMACOES).length} animações exportadas`);
}
console.log(`Concluído: ${arquivos} arquivos PNG em ${saida}`);
