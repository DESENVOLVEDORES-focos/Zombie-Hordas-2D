/**
 * Teste de fumaça (Node) do ciclo de vida: estados, ataque/mordida, dano, morte aleatória,
 * cadáver 3-5 s, fade e remoção da lista. Uso: node Zumbi_Gordo/ferramentas/teste_ciclo_de_vida.mjs
 */
import { createCanvas } from '@napi-rs/canvas';
import { definirFabricaDeCanvas, criarZumbiGordo, atualizarLista, Estado } from '../index.js';
definirFabricaDeCanvas((w, h) => createCanvas(w, h));
const tela = createCanvas(300, 300); const ctx = tela.getContext('2d');
const lista = [];
let removidos = 0;
for (let i = 0; i < 6; i++) lista.push(criarZumbiGordo({ x: 50 + i * 40, y: 100, aoRemover: () => removidos++ }));
const z = lista[0];
z.caminhar(); z.atualizar(0.5); console.log('estado', z.estado, 'anim', z.animacaoAtual(), 'q', z.quadroAtual());
z.correr(); z.atualizar(0.2); console.log('estado', z.estado, 'anim', z.animacaoAtual());
let impactos = 0; z.aoImpacto = (d) => { impactos++; console.log('impacto', d.tipo, d.dano); };
console.log('atacar', z.atacar()); for (let t = 0; t < 2; t += 0.05) z.atualizar(0.05); console.log('depois do ataque', z.estado, 'impactos', impactos);
console.log('morder', z.morder()); for (let t = 0; t < 2; t += 0.05) z.atualizar(0.05); console.log('depois mordida', z.estado, impactos);
z.receberDano(10); console.log('dano ->', z.estado, z.vida.toFixed(1)); for (let t = 0; t < 1; t += 0.05) z.atualizar(0.05); console.log('após dano', z.estado);
// morte
const mortes = {};
for (const zz of lista) { zz.receberDano(9999); mortes[zz.varianteDeMorte] = (mortes[zz.varianteDeMorte] || 0) + 1; }
console.log('mortes sorteadas', mortes, 'vivo?', z.estaVivo(), 'morrendo?', z.estaMorrendo());
let t = 0; let ultimo = '';
while (lista.length && t < 20) {
  const antes = lista.length; atualizarLista(lista, 0.05); t += 0.05;
  const e = z.estado; if (e !== ultimo) { console.log(t.toFixed(2) + 's', e, 'alfa', z.alfa.toFixed(2), 'permanencia', z.info().permanenciaCadaver.toFixed(2)); ultimo = e; }
  if (lista.length !== antes) console.log('  removidos da lista ->', lista.length);
}
console.log('removidos callback', removidos, 'lista final', lista.length, 'removido?', z.foiRemovido(), z.estadoDeVida());
// desenho
const z2 = criarZumbiGordo({ x: 150, y: 150, aparencia: { modelo: 'feminino', camisa: 'vinho', calca: 'caqui', desgaste: 2 } });
z2.correr(); z2.atualizar(0.3); z2.desenhar(ctx, { escala: 1.2 });
console.log('desenhou ok');
