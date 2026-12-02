/**
 * ZUMBI GORDO — CONFIGURAÇÃO CENTRAL
 * ---------------------------------------------------------------------------
 * Todos os valores importantes do personagem ficam NESTE arquivo.
 * Nenhum outro arquivo deve conter "números mágicos" de jogabilidade.
 *
 * Unidades:
 *  - "px de sprite"  : pixels do quadro desenhado (quadro = 160 x 160).
 *  - "unidades de jogo": pixels de tela quando o sprite é desenhado com
 *                       `render.escalaJogo` (ajuste ao seu jogo).
 *  - tempos em SEGUNDOS, ângulos em RADIANOS.
 *
 * Convenção de direção: o sprite é desenhado OLHANDO PARA A DIREITA (+X),
 * direção = 0 rad. Ângulos crescem no sentido horário (eixo Y da tela
 * aponta para baixo), igual ao Math.atan2(dy, dx) do Canvas.
 */

export const CONFIG = {
  id: 'zumbi_gordo',
  nome: 'Zumbi Gordo',
  versao: '1.0.0',

  /** Quadro de cada sprite. O pivô é o centro do corpo (ponto de referência). */
  quadro: { largura: 160, altura: 160, pivoX: 80, pivoY: 80 },

  /** Renderização */
  render: {
    /** Escala usada ao desenhar no jogo (px de tela por px de sprite). */
    escalaJogo: 0.45,
    /** Suavização ao desenhar o atlas (true = suave, false = pixelado). */
    suavizar: true,
    /** Sombra de contato desenhada dentro do sprite (2D, sem deslocamento). */
    sombraNoSprite: true,
  },

  /** Dimensões do personagem em unidades de jogo (com escalaJogo padrão). */
  dimensoes: {
    raioColisao: 16, // círculo de colisão sugerido
    larguraCorpo: 34, // ombro a ombro (aprox.)
    profundidadeCorpo: 25, // costas até a barriga (aprox.)
    alturaDeslocamentoCabeca: 0,
  },

  /** Movimento (unidades de jogo por segundo). Zumbi lento e pesado. */
  movimento: {
    velocidadeCaminhada: 34,
    velocidadeCorrida: 88,
    /** Giro máximo ao perseguir (rad/s) — pesado, gira devagar. */
    velocidadeGiro: 3.2,
  },

  /** Resistência */
  resistencia: {
    vidaMaxima: 150, // ~3x um zumbi frágil (50)
    reducaoDeDano: 0.1, // 10% do dano recebido é absorvido pela gordura
    /** Tempo mínimo entre duas reações de dano (evita "stun-lock"). */
    recargaReacaoDano: 0.45,
    /** Se true, um golpe recebido interrompe ataque/mordida em andamento. */
    danoInterrompeAtaque: true,
  },

  /** Ataques corpo a corpo (sem projéteis, sem habilidades especiais). */
  combate: {
    ataque: {
      dano: 20,
      alcance: 30, // da borda do corpo, em unidades de jogo
      /** fração (0..1) da animação em que o golpe "acerta" */
      instanteDoImpacto: 0.5,
      recarga: 1.5,
    },
    mordida: {
      dano: 28,
      alcance: 26,
      instanteDoImpacto: 0.5,
      recarga: 2.0,
    },
  },

  /**
   * Animações. `quadros` = nº de quadros desenhados; `fps` = quadros/segundo;
   * `duracoes` = multiplicador de tempo de cada quadro (1 = normal, 2 = fica o
   * dobro do tempo). Usado para dar PESO (segurar o impacto, o pisão...).
   */
  animacoes: {
    caminhada: {
      id: 'caminhada', nome: 'Caminhando', pasta: 'caminhada',
      quadros: 8, fps: 8, loop: true,
      duracoes: [1, 0.9, 1.4, 1, 1, 0.9, 1.4, 1],
    },
    corrida: {
      id: 'corrida', nome: 'Correndo', pasta: 'corrida',
      quadros: 8, fps: 12, loop: true,
      duracoes: [1, 1, 1.2, 1, 1, 1, 1.2, 1],
    },
    ataque: {
      id: 'ataque', nome: 'Atacando', pasta: 'ataque',
      quadros: 8, fps: 10, loop: false,
      duracoes: [1, 1.3, 1.6, 0.6, 1.8, 1.4, 1.2, 1],
    },
    mordida: {
      id: 'mordida', nome: 'Mordendo', pasta: 'mordida',
      quadros: 8, fps: 10, loop: false,
      duracoes: [1, 1.1, 0.8, 1, 1.6, 0.8, 0.8, 1.2],
    },
    dano: {
      id: 'dano', nome: 'Recebendo dano', pasta: 'dano',
      quadros: 6, fps: 12, loop: false,
      duracoes: [0.7, 1, 1.2, 1.3, 1.4, 1.5],
    },
    morte_1_tras: {
      id: 'morte_1_tras', nome: 'Morrendo 1 — queda para trás', pasta: 'morte',
      quadros: 12, fps: 10, loop: false, morte: true,
      duracoes: [1, 1, 1.2, 1, 0.9, 0.8, 0.8, 1, 1.2, 1.4, 1.6, 1.8],
    },
    morte_2a_esquerda: {
      id: 'morte_2a_esquerda', nome: 'Morrendo 2A — queda para a esquerda', pasta: 'morte',
      quadros: 12, fps: 10, loop: false, morte: true,
      duracoes: [1, 1, 1.2, 1, 0.9, 0.8, 0.8, 1, 1.2, 1.4, 1.6, 1.8],
    },
    morte_2b_direita: {
      id: 'morte_2b_direita', nome: 'Morrendo 2B — queda para a direita', pasta: 'morte',
      quadros: 12, fps: 10, loop: false, morte: true,
      duracoes: [1, 1, 1.2, 1, 0.9, 0.8, 0.8, 1, 1.2, 1.4, 1.6, 1.8],
    },
    morte_3_frente: {
      id: 'morte_3_frente', nome: 'Morrendo 3 — queda para a frente', pasta: 'morte',
      quadros: 12, fps: 10, loop: false, morte: true,
      duracoes: [1, 1, 1.2, 1, 0.9, 0.8, 0.8, 1, 1.2, 1.4, 1.6, 1.8],
    },
  },

  /** Quadro usado quando o zumbi está parado (índice da animação de caminhada). */
  quadroParado: 0,

  /** As 4 mortes sorteadas aleatoriamente quando o zumbi é derrotado. */
  mortes: ['morte_1_tras', 'morte_2a_esquerda', 'morte_2b_direita', 'morte_3_frente'],

  /** Cadáver: fica visível no chão e depois some com fade. */
  cadaver: {
    permanenciaMin: 3.0, // s visível no chão (sorteado entre min e max)
    permanenciaMax: 5.0,
    desaparecer: 1.6, // s de fade (transparência 1 -> 0)
  },

  /** Transição entre animações (dissolve curto do último quadro anterior). */
  transicao: { fusao: 0.09 },

  /** Cache de atlas (cada aparência ocupa ~5–8 MB com todas as animações). */
  cache: { maxAparencias: 24 },

  /** Variações visuais: somente CORES e DESGASTE das roupas. */
  aparencia: {
    /** níveis de desgaste: 0 leve, 1 médio, 2 forte */
    niveisDesgaste: 3,
    /** variação de tonalidade (claro/escuro) aplicada à roupa */
    tons: [-1, 0, 1],
    /** passo de luminosidade (HSL) de cada nível de tom */
    passoDeTom: 0.055,
    camisas: [
      { id: 'branco_encardido', nome: 'Branco encardido', hex: '#cdc7b6' },
      { id: 'creme', nome: 'Creme', hex: '#cbbd99' },
      { id: 'cinza_claro', nome: 'Cinza claro', hex: '#a2a6a7' },
      { id: 'cinza_chumbo', nome: 'Cinza chumbo', hex: '#5b5f64' },
      { id: 'preto_desbotado', nome: 'Preto desbotado', hex: '#35363b' },
      { id: 'azul_marinho', nome: 'Azul marinho', hex: '#2f4062' },
      { id: 'azul_acinzentado', nome: 'Azul acinzentado', hex: '#627c93' },
      { id: 'azul_petroleo', nome: 'Azul petróleo', hex: '#3d6674' },
      { id: 'verde_oliva', nome: 'Verde oliva', hex: '#66714a' },
      { id: 'verde_musgo', nome: 'Verde musgo', hex: '#4a5c3c' },
      { id: 'verde_garrafa', nome: 'Verde garrafa', hex: '#2f5a49' },
      { id: 'vermelho_tijolo', nome: 'Vermelho tijolo', hex: '#8c3d35' },
      { id: 'vinho', nome: 'Vinho', hex: '#6b2d3c' },
      { id: 'mostarda', nome: 'Mostarda', hex: '#b39447' },
      { id: 'laranja_queimado', nome: 'Laranja queimado', hex: '#b0683a' },
      { id: 'marrom_cafe', nome: 'Marrom café', hex: '#6e4d39' },
      { id: 'bege_areia', nome: 'Bege areia', hex: '#bba98d' },
      { id: 'rosa_antigo', nome: 'Rosa antigo', hex: '#b58b90' },
      { id: 'roxo_acinzentado', nome: 'Roxo acinzentado', hex: '#66577a' },
    ],
    calcas: [
      { id: 'jeans_claro', nome: 'Jeans claro', hex: '#66829f' },
      { id: 'jeans_medio', nome: 'Jeans médio', hex: '#46627f' },
      { id: 'jeans_escuro', nome: 'Jeans escuro', hex: '#2a3a55' },
      { id: 'preta', nome: 'Preta', hex: '#26272b' },
      { id: 'grafite', nome: 'Grafite', hex: '#494c52' },
      { id: 'cinza_claro', nome: 'Cinza claro', hex: '#868a8e' },
      { id: 'caqui', nome: 'Caqui', hex: '#aa9a72' },
      { id: 'bege', nome: 'Bege', hex: '#bcab8c' },
      { id: 'marrom', nome: 'Marrom', hex: '#5f4833' },
      { id: 'marrom_escuro', nome: 'Marrom escuro', hex: '#3d2e24' },
      { id: 'verde_oliva', nome: 'Verde oliva', hex: '#59623f' },
      { id: 'verde_escuro', nome: 'Verde escuro', hex: '#34432f' },
      { id: 'azul_marinho', nome: 'Azul marinho', hex: '#2c3652' },
      { id: 'vinho_escuro', nome: 'Vinho escuro', hex: '#4b2833' },
      { id: 'areia', nome: 'Areia', hex: '#c2b28c' },
      { id: 'cinza_azulado', nome: 'Cinza azulado', hex: '#5c6872' },
    ],
  },

  /** Cores fixas de pele, cabelo e calçado (não variam entre instâncias). */
  cores: {
    pele: {
      base: '#8ba67b', luz: '#a9c391', sombra: '#68825f', profunda: '#4a6045', contorno: '#1d2a1d',
      mancha: '#6c6b84', ferida: '#7e2a24', feridaBorda: '#b95a4c', sangueSeco: '#4a1612',
      carneViva: '#a8483f', pus: '#cbc983', veia: '#4f5f7e', olho: '#d9dbac', boca: '#2b0b0c', dente: '#cfc8a0',
    },
    cabelo: {
      masculino: { base: '#3b2d23', luz: '#654e3c', sombra: '#21180f', contorno: '#100b08' },
      feminino: { base: '#51331f', luz: '#7c5236', sombra: '#2e1b10', contorno: '#150d09' },
    },
    sapato: { base: '#3b3129', luz: '#5d4e41', sombra: '#221c18', contorno: '#0e0c0a', sola: '#17130f' },
    sangue: '#5b1a15',
    sujeira: '#3a2e22',
  },

  /** Geometria base de cada modelo (px de sprite). Usada pelo desenho. */
  modelos: {
    masculino: {
      id: 'masculino', nome: 'Masculino', pastaSprites: 'masculino',
      torso: { costas: -25, frente: 40, ombro: 32, largura: 43 },
      cabeca: { raio: 14.8 },
      braco: { raio: 12, l1: 27, l2: 24 },
      perna: { raio: 14 },
      cabelo: 'curto',
    },
    feminino: {
      id: 'feminino', nome: 'Feminino', pastaSprites: 'feminino',
      torso: { costas: -24, frente: 37, ombro: 30, largura: 44 },
      cabeca: { raio: 13.8 },
      braco: { raio: 11, l1: 26, l2: 23 },
      perna: { raio: 14.6 },
      cabelo: 'longo',
    },
  },
};

export const ID_ANIMACOES = Object.keys(CONFIG.animacoes);
export const MODELOS = Object.keys(CONFIG.modelos);
