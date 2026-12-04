/**
 * ZUMBI COMUM — CONFIGURAÇÃO CENTRAL
 * ---------------------------------------------------------------------------
 * TODOS os valores importantes do personagem ficam neste arquivo.
 * Quem for integrar o personagem em outro jogo só precisa mexer aqui
 * (velocidades, vida, dano, tempos de cadáver, cores e paletas).
 *
 * Unidades:
 *  - "u"  = unidade de desenho do personagem (1 u ≈ 1 pixel no jogo com escala 1).
 *  - tempos em SEGUNDOS, velocidades em u/s (pixels por segundo com escala 1).
 *  - ângulos em RADIANOS (0 = olhando para a direita, +π/2 = para baixo na tela).
 */

const congelar = (o) => {
  Object.values(o).forEach((v) => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) congelar(v);
  });
  return Object.freeze(o);
};

export const CONFIG = congelar({
  nome: 'Zumbi Comum',
  versao: '1.0.0',

  /* ------------------------------------------------------------------ */
  /* Dimensões                                                          */
  /* ------------------------------------------------------------------ */
  dimensoes: {
    /** Multiplicador global de tamanho no jogo (1 = ombros com ~25 u de largura). */
    escalaJogo: 1,
    /** Raio de colisão sugerido (u, já considerando escalaJogo = 1). */
    raioColisao: 11,
    /** Largura aproximada do corpo (ombro a ombro, sem braços) — informativo. */
    larguraOmbros: 25,
    /** Profundidade aproximada do tronco visto de cima — informativo. */
    profundidadeTronco: 13.5,
  },

  /* ------------------------------------------------------------------ */
  /* Movimento                                                          */
  /* ------------------------------------------------------------------ */
  movimento: {
    velocidadeCaminhada: 55, // u/s
    velocidadeCorrida: 115, // u/s (corrida convencional, sem exagero)
    velocidadeGiro: 5.5, // rad/s ao perseguir
  },

  /* ------------------------------------------------------------------ */
  /* Combate (apenas números — a lógica de dano é do jogo)              */
  /* ------------------------------------------------------------------ */
  combate: {
    resistencia: 100, // pontos de vida (intermediária)
    danoAtaque: 10, // golpe corpo a corpo convencional
    danoMordida: 16,
    alcanceAtaque: 24, // u medidos do centro do zumbi
    alcanceMordida: 18,
    intervaloEntreAtaques: 1.2, // s (usado por perseguir())
  },

  /* ------------------------------------------------------------------ */
  /* Reprodução das animações                                           */
  /*  quadros     : quantidade de quadros desenhados                    */
  /*  fps         : quadros por segundo (duração do quadro = 1/fps)     */
  /*  loop        : repete até receber outra ordem                      */
  /*  quadroImpacto: quadro em que o golpe "acerta" (callback aoImpacto)*/
  /* ------------------------------------------------------------------ */
  animacoes: {
    caminhada: { quadros: 8, fps: 8, loop: true },
    corrida: { quadros: 8, fps: 14, loop: true },
    ataque: { quadros: 6, fps: 12, loop: false, quadroImpacto: 3 },
    mordida: { quadros: 8, fps: 10, loop: false, quadroImpacto: 3 },
    dano: { quadros: 4, fps: 12, loop: false },
    morte_1: { quadros: 8, fps: 11, loop: false },
    morte_2a: { quadros: 8, fps: 11, loop: false },
    morte_2b: { quadros: 8, fps: 11, loop: false },
    morte_3: { quadros: 8, fps: 11, loop: false },
  },
  velocidadeAnimacao: { minima: 0.1, maxima: 4, padrao: 1 },

  /* ------------------------------------------------------------------ */
  /* Morte e cadáver                                                    */
  /* ------------------------------------------------------------------ */
  morte: {
    permanenciaMinima: 3, // s com o corpo visível no chão (após a queda)
    permanenciaMaxima: 5,
    tempoDesaparecer: 1.8, // s de fade (transparência) até sumir
    variantes: ['morte_1', 'morte_2a', 'morte_2b', 'morte_3'], // sorteio uniforme
  },

  /* ------------------------------------------------------------------ */
  /* Geração dos sprites (Canvas 2D)                                    */
  /* ------------------------------------------------------------------ */
  sprites: {
    /** pixels de sprite por unidade de desenho (qualidade x memória). */
    escalaBake: 2.5,
    /** lado do quadro (em u) das animações de locomoção/ataque/dano. */
    celulaPadrao: 84,
    /** lado do quadro (em u) das animações de morte (corpo deitado é maior). */
    celulaMorte: 98,
  },

  /* ------------------------------------------------------------------ */
  /* Visual (cores fixas do corpo; roupas ficam em "variacoes")         */
  /* ------------------------------------------------------------------ */
  visual: {
    contorno: '#27301f',
    contornoRoupa: '#4d4d4d', // cinza: é multiplicado pela cor da roupa
    roupaBase: '#f4f4f4', // base clara que recebe a cor (multiply)
    pele: {
      masculino: {
        base: '#8c9e73', claro: '#a9b98e', sombra: '#66774d', escuro: '#445238',
      },
      feminino: {
        base: '#97a87f', claro: '#b3c295', sombra: '#6f8056', escuro: '#4a5a3d',
      },
      hematoma: '#6c5a7d',
      ferida: '#78201c',
      feridaViva: '#b44a40',
      sangue: '#4a0e0d',
      unha: '#2c2420',
      veia: 'rgba(78,66,112,0.45)',
    },
    cabelo: {
      masculino: { base: '#2b201a', claro: '#4a392d', escuro: '#150f0c' },
      feminino: { base: '#4a3525', claro: '#6e5238', escuro: '#25190f' },
    },
    sapato: {
      masculino: { cima: '#3c3731', sola: '#8f887b', detalhe: '#6a645a' },
      feminino: { cima: '#4b4b54', sola: '#d2ccbf', detalhe: '#8b8b96' },
    },
  },

  /* ------------------------------------------------------------------ */
  /* Variações de aparência (somente cores e desgaste das roupas)       */
  /* ------------------------------------------------------------------ */
  variacoes: {
    /** Variação tonal aleatória aplicada por instância. */
    variacaoTonal: { luminosidade: 0.07, saturacao: 0.08, matiz: 5 },
    /** Desgaste (0 = roupa conservada, 1 = muito suja/desbotada). */
    desgaste: { minimo: 0.15, maximo: 0.85 },
    corSujeira: '#5b4e3d',
    camisas: [
      { id: 'branco_encardido', nome: 'Branco encardido', cor: '#d6d2c4' },
      { id: 'creme', nome: 'Creme', cor: '#cfc3a2' },
      { id: 'cinza_claro', nome: 'Cinza claro', cor: '#a3a7ab' },
      { id: 'cinza_chumbo', nome: 'Cinza chumbo', cor: '#5a5e63' },
      { id: 'preto_desbotado', nome: 'Preto desbotado', cor: '#383a3f' },
      { id: 'azul_marinho', nome: 'Azul-marinho', cor: '#2f3f60' },
      { id: 'azul_jeans', nome: 'Azul médio', cor: '#44648f' },
      { id: 'azul_claro', nome: 'Azul claro', cor: '#86a3c2' },
      { id: 'azul_petroleo', nome: 'Azul-petróleo', cor: '#326270' },
      { id: 'turquesa', nome: 'Turquesa desbotado', cor: '#609b99' },
      { id: 'verde_oliva', nome: 'Verde-oliva', cor: '#666d45' },
      { id: 'verde_musgo', nome: 'Verde-musgo', cor: '#4c5f42' },
      { id: 'verde_garrafa', nome: 'Verde-garrafa', cor: '#33503f' },
      { id: 'verde_salvia', nome: 'Verde-sálvia', cor: '#92a584' },
      { id: 'mostarda', nome: 'Mostarda', cor: '#bb9a3e' },
      { id: 'amarelo_palido', nome: 'Amarelo pálido', cor: '#d3c47c' },
      { id: 'laranja_queimado', nome: 'Laranja queimado', cor: '#b86a35' },
      { id: 'tijolo', nome: 'Tijolo', cor: '#8f4332' },
      { id: 'vermelho_desbotado', nome: 'Vermelho desbotado', cor: '#a9483f' },
      { id: 'vinho', nome: 'Vinho', cor: '#6f2d38' },
      { id: 'rosa_antigo', nome: 'Rosa antigo', cor: '#c28f94' },
      { id: 'lilas', nome: 'Lilás acinzentado', cor: '#8d7e9e' },
      { id: 'roxo_escuro', nome: 'Roxo escuro', cor: '#4e4161' },
      { id: 'marrom', nome: 'Marrom', cor: '#6b4b36' },
      { id: 'bege', nome: 'Bege', cor: '#c0aa88' },
      { id: 'caqui', nome: 'Caqui', cor: '#a5976a' },
    ],
    calcas: [
      { id: 'jeans_escuro', nome: 'Jeans escuro', cor: '#2f3f5e' },
      { id: 'jeans_medio', nome: 'Jeans médio', cor: '#4a668f' },
      { id: 'jeans_claro', nome: 'Jeans claro', cor: '#7f9abb' },
      { id: 'preto', nome: 'Preto', cor: '#2a2b2f' },
      { id: 'grafite', nome: 'Cinza grafite', cor: '#4f5359' },
      { id: 'cinza', nome: 'Cinza', cor: '#85888d' },
      { id: 'caqui', nome: 'Caqui', cor: '#a99a6e' },
      { id: 'bege', nome: 'Bege', cor: '#bba98a' },
      { id: 'marrom', nome: 'Marrom', cor: '#5e4734' },
      { id: 'marrom_escuro', nome: 'Marrom escuro', cor: '#443428' },
      { id: 'verde_militar', nome: 'Verde-militar', cor: '#4f5a3a' },
      { id: 'oliva_escuro', nome: 'Oliva escuro', cor: '#3c4332' },
      { id: 'azul_marinho', nome: 'Azul-marinho', cor: '#2a3650' },
      { id: 'vinho_escuro', nome: 'Vinho escuro', cor: '#4b2c33' },
      { id: 'cinza_azulado', nome: 'Cinza azulado', cor: '#51606e' },
      { id: 'off_white', nome: 'Off-white', cor: '#cdc7b6' },
      { id: 'terracota', nome: 'Terracota', cor: '#8b5c40' },
      { id: 'azul_acinzentado', nome: 'Azul acinzentado', cor: '#66788c' },
    ],
  },
});

/** Lista dos sexos (modelos) disponíveis. */
export const SEXOS = ['masculino', 'feminino'];
