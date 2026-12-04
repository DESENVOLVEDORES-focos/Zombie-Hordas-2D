/**
 * ZUMBI COMUM — APARÊNCIA (modelo + cores das roupas)
 * ---------------------------------------------------------------------------
 * A aparência é um objeto simples e serializável:
 *   { sexo, camisaId, calcaId, corCamisa, corCalca, desgaste, semente, chave }
 *
 * - O DESENHO das roupas é único (reutilizado). Só a COR muda, aplicada
 *   diretamente no Canvas 2D por multiplicação (veja sprites/atlas.js).
 * - Camisa e calça são sorteadas de forma independente.
 * - Cada instância recebe pequenas variações de tom + um nível de desgaste.
 * - A aparência NUNCA muda durante as animações (os quadros apenas a leem).
 */

import { CONFIG, SEXOS } from './configuracao.js';

/* ---------------------------- utilidades de cor ---------------------------- */

function hexParaRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbParaHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hslParaRgb([h, s, l]) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

const rgbParaHex = (rgb) =>
  '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Gerador pseudo-aleatório determinístico (mulberry32). */
export function criarRng(semente = 1) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Aplica variação tonal + desgaste a uma cor base.
 * @param {string} hex       cor base da peça
 * @param {{l:number,s:number,h:number}} variacao deslocamentos (-1..1)
 * @param {number} desgaste  0..1
 */
export function resolverCor(hex, variacao = { l: 0, s: 0, h: 0 }, desgaste = 0) {
  const t = CONFIG.variacoes.variacaoTonal;
  const [h, s, l] = rgbParaHsl(hexParaRgb(hex));
  const rgb = hslParaRgb([
    h + variacao.h * t.matiz,
    clamp(s + variacao.s * t.saturacao - desgaste * 0.22 * s, 0, 1),
    clamp(l + variacao.l * t.luminosidade - desgaste * 0.05, 0.04, 0.96),
  ]);
  // mistura com a cor de sujeira (roupa encardida)
  const suj = hexParaRgb(CONFIG.variacoes.corSujeira);
  const k = desgaste * 0.2;
  return rgbParaHex(rgb.map((v, i) => v * (1 - k) + suj[i] * k));
}

/* ------------------------------- aparência -------------------------------- */

function acharPeca(lista, ref) {
  if (typeof ref === 'number') return lista[((ref % lista.length) + lista.length) % lista.length];
  if (typeof ref === 'string') {
    const porId = lista.find((p) => p.id === ref);
    if (porId) return porId;
    if (/^#[0-9a-f]{3,6}$/i.test(ref)) return { id: 'personalizada', nome: 'Personalizada', cor: ref };
  }
  return null;
}

/**
 * Cria (ou completa) uma aparência.
 * @param {object} [opcoes]
 * @param {'masculino'|'feminino'} [opcoes.sexo]
 * @param {string|number} [opcoes.camisa] id, índice ou cor hex  (omitido = sorteia)
 * @param {string|number} [opcoes.calca]  id, índice ou cor hex  (omitido = sorteia)
 * @param {number} [opcoes.desgaste]  0..1 (omitido = sorteia)
 * @param {number} [opcoes.semente]   semente da variação tonal (omitido = sorteia)
 */
export function criarAparencia(opcoes = {}) {
  const semente = (opcoes.semente ?? Math.floor(Math.random() * 2 ** 31)) >>> 0;
  const rnd = criarRng(semente);
  // consumo SEMPRE na mesma ordem: a mesma semente gera a mesma variação tonal
  const rSexo = rnd(), rCamisa = rnd(), rCalca = rnd(), rDesgaste = rnd();
  const vCamisa = { l: rnd() * 2 - 1, s: rnd() * 2 - 1, h: rnd() * 2 - 1 };
  const vCalca = { l: rnd() * 2 - 1, s: rnd() * 2 - 1, h: rnd() * 2 - 1 };

  const sexo = SEXOS.includes(opcoes.sexo) ? opcoes.sexo : rSexo < 0.5 ? 'masculino' : 'feminino';
  const { camisas, calcas, desgaste: dz } = CONFIG.variacoes;

  const camisa = acharPeca(camisas, opcoes.camisa) || camisas[Math.floor(rCamisa * camisas.length)];
  const calca = acharPeca(calcas, opcoes.calca) || calcas[Math.floor(rCalca * calcas.length)];
  const desgaste = clamp(opcoes.desgaste ?? dz.minimo + rDesgaste * (dz.maximo - dz.minimo), 0, 1);

  const corCamisa = resolverCor(camisa.cor, vCamisa, desgaste);
  const corCalca = resolverCor(calca.cor, vCalca, desgaste * 0.9);

  return Object.freeze({
    sexo,
    camisaId: camisa.id,
    calcaId: calca.id,
    camisaBase: camisa.cor,
    calcaBase: calca.cor,
    corCamisa,
    corCalca,
    desgaste,
    semente,
    /** Chave de cache (muda sempre que alguma cor muda). */
    chave: `${sexo}|${corCamisa}|${corCalca}`,
  });
}

/**
 * Cria uma nova aparência a partir de uma existente, alterando só o que for
 * informado (sexo, camisa, calca, desgaste, semente).
 */
export function mesclarAparencia(atual, mudancas = {}) {
  const ref = (id, base) => (id && id !== 'personalizada' ? id : base);
  return criarAparencia({
    sexo: mudancas.sexo ?? atual.sexo,
    camisa: mudancas.camisa ?? ref(atual.camisaId, atual.camisaBase),
    calca: mudancas.calca ?? ref(atual.calcaId, atual.calcaBase),
    desgaste: mudancas.desgaste ?? atual.desgaste,
    semente: mudancas.semente ?? atual.semente,
  });
}

/** Sorteia uma aparência completa (camisa e calça independentes). */
export function aparenciaAleatoria(sexo) {
  return criarAparencia({ sexo });
}

/** Garante que um objeto parcial vire uma aparência completa. */
export function normalizarAparencia(ap) {
  if (ap && ap.corCamisa && ap.corCalca && ap.chave && SEXOS.includes(ap.sexo)) return ap;
  return criarAparencia(ap || {});
}
