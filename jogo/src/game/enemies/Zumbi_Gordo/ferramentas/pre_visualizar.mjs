/**
 * Ferramenta de desenvolvimento (Node): gera uma "folha de contato" PNG com os
 * quadros de uma ou mais animações, para inspecionar o desenho sem navegador.
 *
 * Uso:
 *   node Zumbi_Gordo/ferramentas/pre_visualizar.mjs [modelo] [animacoes,separadas,por,virgula] [escala] [saida.png]
 * Ex.: node Zumbi_Gordo/ferramentas/pre_visualizar.mjs masculino caminhada,corrida 1.2 /tmp/x.png
 */
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { definirFabricaDeCanvas, Atlas } from '../sprites/atlas.js';
import { ANIMACOES } from '../animacoes/indice.js';

definirFabricaDeCanvas((w, h) => createCanvas(w, h));

const [modelo = 'masculino', lista = 'caminhada', escalaTxt = '1', saida = '.preview/contato.png', camisa, calca, desgaste] = process.argv.slice(2);
const escala = parseFloat(escalaTxt);
const ids = lista === 'todas' ? Object.keys(ANIMACOES) : lista.split(',');
const atlas = new Atlas({ modelo, camisa: camisa || 'azul_acinzentado', calca: calca || 'jeans_escuro', desgaste: parseInt(desgaste ?? '1', 10), tom: 0 });

const W = 160 * escala;
const colunas = Math.max(...ids.map((id) => ANIMACOES[id].quadros));
const tela = createCanvas(Math.min(colunas, parseInt(process.env.COLUNAS || '6', 10)) * W, 0);
const porLinha = Math.min(colunas, parseInt(process.env.COLUNAS || '6', 10));
const filtro = process.env.QUADROS ? process.env.QUADROS.split(',').map(Number) : null;
const contar = (id) => (filtro ? filtro.length : ANIMACOES[id].quadros);
const linhas = ids.reduce((s, id) => s + Math.ceil(contar(id) / porLinha), 0);
tela.height = linhas * W;
const ctx = tela.getContext('2d');
ctx.fillStyle = '#4a4d52';
ctx.fillRect(0, 0, tela.width, tela.height);
ctx.imageSmoothingQuality = 'high';
let y = 0;
for (const id of ids) {
  const folha = atlas.folha(id);
  const lista2 = filtro || Array.from({ length: folha.quadros }, (_, k) => k);
  lista2.forEach((i, n) => {
    const cx = (n % porLinha) * W;
    const cy = y + Math.floor(n / porLinha) * W;
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.strokeRect(cx, cy, W, W);
    ctx.drawImage(folha.canvas, i * 160, 0, 160, 160, cx, cy, W, W);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${id} ${i}`, cx + 4, cy + 12);
  });
  y += Math.ceil(lista2.length / porLinha) * W;
}
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, tela.toBuffer('image/png'));
console.log('ok ->', saida, `${tela.width}x${tela.height}`);
