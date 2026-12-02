/**
 * ZUMBI GORDO — APARÊNCIA (modelo + cores das roupas + desgaste)
 * ---------------------------------------------------------------------------
 * A aparência é só DADOS: { modelo, camisa, calca, tom, desgaste }.
 *  - camisa / calca : id da lista em CONFIG.aparencia (ou um hex "#rrggbb")
 *  - tom            : -1 (mais escuro) | 0 | 1 (mais claro) — variação natural de tonalidade
 *  - desgaste       : 0 leve | 1 médio | 2 forte (manchas, rasgos, desbotado)
 *
 * O MESMO desenho das roupas é reutilizado: apenas a paleta muda. A camisa e a
 * calça são sorteadas de forma independente.
 */

import { CONFIG, MODELOS } from './configuracao.js';
import { ajustarHsl, paletaDeTecido, clamp } from '../desenho/utilitarios.js';

const { camisas, calcas } = CONFIG.aparencia;

function sorteio(rng, lista) {
  return lista[Math.floor(rng() * lista.length) % lista.length];
}

/** Procura uma cor pelo id (ou aceita um hex). Retorna {id,nome,hex}. */
export function resolverCor(lista, valor) {
  if (typeof valor === 'string' && valor.startsWith('#')) return { id: valor.toLowerCase(), nome: valor, hex: valor };
  const achada = lista.find((c) => c.id === valor);
  return achada || lista[0];
}

/** Normaliza qualquer entrada parcial numa aparência completa e válida. */
export function normalizarAparencia(a = {}) {
  const modelo = MODELOS.includes(a.modelo) ? a.modelo : 'masculino';
  return {
    modelo,
    camisa: resolverCor(camisas, a.camisa ?? camisas[0].id).id,
    calca: resolverCor(calcas, a.calca ?? calcas[0].id).id,
    tom: CONFIG.aparencia.tons.includes(a.tom) ? a.tom : 0,
    desgaste: clamp(Math.round(a.desgaste ?? 0), 0, CONFIG.aparencia.niveisDesgaste - 1),
  };
}

/**
 * Sorteia uma aparência. Camisa e calça são independentes entre si.
 * @param {Function} [rng=Math.random]  função que retorna 0..1
 * @param {object}   [fixar]            campos a manter (ex.: { modelo: 'feminino' })
 */
export function aparenciaAleatoria(rng = Math.random, fixar = {}) {
  const tonsPossiveis = CONFIG.aparencia.tons;
  return normalizarAparencia({
    modelo: fixar.modelo ?? (rng() < 0.5 ? 'masculino' : 'feminino'),
    camisa: fixar.camisa ?? sorteio(rng, camisas).id,
    calca: fixar.calca ?? sorteio(rng, calcas).id,
    tom: fixar.tom ?? sorteio(rng, tonsPossiveis),
    desgaste: fixar.desgaste ?? Math.floor(rng() * CONFIG.aparencia.niveisDesgaste),
  });
}

/** Chave única usada no cache de atlas. */
export function chaveDaAparencia(a) {
  const n = normalizarAparencia(a);
  return `${n.modelo}|${n.camisa}|${n.calca}|${n.tom}|${n.desgaste}`;
}

/** Aplica tom e desbotamento (desgaste) a uma cor de roupa. */
function corDaRoupa(hex, tom, desgaste) {
  const { passoDeTom } = CONFIG.aparencia;
  return ajustarHsl(hex, {
    l: tom * passoDeTom + desgaste * 0.012,
    s: -desgaste * 0.035 + tom * 0.01,
  });
}

/**
 * Converte a aparência nas paletas de sombreamento usadas pelo desenho.
 * Retorna { camisa, calca, pele, cabelo, sapato, sangue, sujeira }.
 */
export function resolverPaleta(aparencia) {
  const a = normalizarAparencia(aparencia);
  const camisa = resolverCor(camisas, a.camisa);
  const calca = resolverCor(calcas, a.calca);
  const { cores } = CONFIG;
  return {
    camisa: paletaDeTecido(corDaRoupa(camisa.hex, a.tom, a.desgaste)),
    calca: paletaDeTecido(corDaRoupa(calca.hex, a.tom, a.desgaste)),
    pele: cores.pele,
    cabelo: cores.cabelo[a.modelo],
    sapato: cores.sapato,
    sangue: cores.sangue,
    sujeira: cores.sujeira,
  };
}

export const listaDeCamisas = () => camisas.map((c) => ({ ...c }));
export const listaDeCalcas = () => calcas.map((c) => ({ ...c }));
