/**
 * ZUMBI GORDO — PERSONAGEM (lógica + API de integração)
 * ---------------------------------------------------------------------------
 * Esta classe NÃO conhece o jogo principal nem o visualizador. Ela só cuida de:
 *   posição/direção, estado, animação, vida, sequência de morte e desenho.
 * A IA (quando perseguir, atacar...) fica por conta do jogo, que chama os
 * métodos abaixo. Veja documentacao/integracao.md.
 *
 * API principal
 *   criarZumbiGordo(opcoes)            cria uma instância (aparência aleatória por padrão)
 *   z.atualizar(dt)                    avança estado/animação/timers (dt em segundos)
 *   z.tocarAnimacao(id)                reproduz uma animação específica (por identificador)
 *   z.definirDirecao(rad) / olharPara  direção do corpo (0 = olhando para +X)
 *   z.definirPosicao(x, y)             posição (pivô = centro do corpo)
 *   z.definirAparencia({...})          modelo, camisa, calça, tom, desgaste
 *   z.desenhar(ctx, opcoes)            desenha no Canvas 2D
 *   z.morrer(variante?)                executa a sequência de morte
 *   z.estaVivo() / estaMorrendo() / foiRemovido() / estadoDeVida()
 *   atualizarLista(lista, dt)          atualiza e REMOVE os cadáveres já desaparecidos
 */

import { CONFIG } from './configuracao.js';
import {
  Estado, ANIMACAO_DO_ESTADO, ESTADOS_VIVOS, ESTADOS_MORRENDO, ESTADOS_PONTUAIS,
} from './estados.js';
import { aparenciaAleatoria, normalizarAparencia } from './aparencia.js';
import { ANIMACOES } from '../animacoes/indice.js';
import { obterAtlas } from '../sprites/atlas.js';

/* ------------------------- tempo de cada quadro ------------------------- */

const cacheTempos = {};
function temposDe(id) {
  if (!cacheTempos[id]) {
    const a = ANIMACOES[id];
    let acc = 0;
    const inicios = [];
    const fins = [];
    for (let i = 0; i < a.quadros; i++) {
      inicios.push(acc);
      acc += (a.duracoes?.[i] ?? 1) / a.fps;
      fins.push(acc);
    }
    cacheTempos[id] = { inicios, fins, total: acc };
  }
  return cacheTempos[id];
}

/** Retorna { quadro, terminou } para o instante `t` (s) de uma animação. */
export function quadroNoTempo(id, t, loop) {
  const { fins, total } = temposDe(id);
  if (loop) t = ((t % total) + total) % total;
  else if (t >= total) return { quadro: fins.length - 1, terminou: true };
  let q = 0;
  while (q < fins.length - 1 && t >= fins[q]) q++;
  return { quadro: q, terminou: false };
}

export const duracaoDaAnimacao = (id) => temposDe(id).total;

/* ---------------------------------- classe ---------------------------------- */

export class ZumbiGordo {
  /**
   * @param {object} [o]
   * @param {number} [o.x=0] @param {number} [o.y=0] posição do centro do corpo
   * @param {number} [o.direcao=0] ângulo em rad (0 = para a direita)
   * @param {'masculino'|'feminino'} [o.modelo] se omitido, sorteia
   * @param {object} [o.aparencia] { modelo, camisa, calca, tom, desgaste } (omitido = aleatória)
   * @param {number} [o.escala] escala de desenho (padrão CONFIG.render.escalaJogo)
   * @param {number} [o.vidaMaxima]
   * @param {Function} [o.rng] gerador 0..1 (padrão Math.random)
   * @param {boolean} [o.moverAutomaticamente=false] avança sozinho conforme o estado
   * @param {Function} [o.aoImpacto] callback({tipo,dano,alcance,zumbi}) no instante do golpe/mordida
   * @param {Function} [o.aoRemover] callback(zumbi) quando o cadáver some
   */
  constructor(o = {}) {
    this.rng = o.rng || Math.random;
    this.x = o.x ?? 0;
    this.y = o.y ?? 0;
    this.direcao = o.direcao ?? 0;
    this.escala = o.escala ?? CONFIG.render.escalaJogo;
    this.aparencia = o.aparencia
      ? normalizarAparencia(o.aparencia)
      : aparenciaAleatoria(this.rng, o.modelo ? { modelo: o.modelo } : {});
    this.vidaMaxima = o.vidaMaxima ?? CONFIG.resistencia.vidaMaxima;
    this.moverAutomaticamente = !!o.moverAutomaticamente;
    this.aoImpacto = o.aoImpacto || null;
    this.aoRemover = o.aoRemover || null;
    this.raioColisao = CONFIG.dimensoes.raioColisao;
    this.reiniciarTudo();
  }

  /** Volta ao estado inicial (vivo, vida cheia, parado). Útil para pool de objetos. */
  reiniciarTudo() {
    this.vida = this.vidaMaxima;
    this.estado = Estado.PARADO;
    this.alfa = 1;
    this.removido = false;
    this.varianteDeMorte = null;
    this._retorno = Estado.PARADO;
    this._anim = null;
    this._quadro = 0;
    this._fusao = null;
    this._tempoCadaver = 0;
    this._permanenciaCadaver = 0;
    this._tempoFade = 0;
    this._recargaDano = 0;
    this._recargaAtaque = 0;
    this._impactoDisparado = false;
    this._iniciarAnimacao('caminhada', { congelada: true });
  }

  /* ------------------------------ consultas ------------------------------ */

  estaVivo() { return ESTADOS_VIVOS.includes(this.estado); }
  estaMorrendo() { return ESTADOS_MORRENDO.includes(this.estado); }
  foiRemovido() { return this.removido; }
  /** 'vivo' | 'morrendo' | 'removido' */
  estadoDeVida() {
    if (this.removido) return 'removido';
    return this.estaVivo() ? 'vivo' : 'morrendo';
  }
  animacaoAtual() { return this._anim.id; }
  quadroAtual() { return this._quadro; }
  /** Velocidade de deslocamento (unid./s) do estado atual. */
  velocidadeDeMovimento() {
    if (this.estado === Estado.CAMINHANDO) return CONFIG.movimento.velocidadeCaminhada;
    if (this.estado === Estado.CORRENDO) return CONFIG.movimento.velocidadeCorrida;
    return 0;
  }
  /** Dados prontos para HUD/depuração (usado pelo visualizador). */
  info() {
    const a = ANIMACOES[this._anim.id];
    return {
      estado: this.estado, estadoDeVida: this.estadoDeVida(), animacao: a.id, nomeAnimacao: a.nome,
      quadro: this._quadro, quadros: a.quadros, fps: a.fps, vida: this.vida, alfa: this.alfa,
      tempoCadaver: this._tempoCadaver, permanenciaCadaver: this._permanenciaCadaver,
      tempoFade: this._tempoFade, duracaoFade: CONFIG.cadaver.desaparecer, variante: this.varianteDeMorte,
    };
  }

  /* ---------------------- posição, direção, aparência ---------------------- */

  definirPosicao(x, y) { this.x = x; this.y = y; return this; }
  definirDirecao(rad) { this.direcao = rad; return this; }
  /** Vira o corpo na direção de um ponto do mundo. */
  olharPara(x, y) { this.direcao = Math.atan2(y - this.y, x - this.x); return this; }
  /** Gira em direção ao alvo respeitando o giro lento (rad/s). */
  girarPara(x, y, dt) {
    const alvo = Math.atan2(y - this.y, x - this.x);
    let d = alvo - this.direcao;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const passo = CONFIG.movimento.velocidadeGiro * dt;
    this.direcao += Math.max(-passo, Math.min(passo, d));
    return this;
  }
  /** Altera a aparência (parcial). A roupa permanece a mesma em TODAS as animações. */
  definirAparencia(parcial) {
    this.aparencia = normalizarAparencia({ ...this.aparencia, ...parcial });
    return this;
  }
  /** Sorteia uma nova aparência (opcionalmente fixando campos). */
  sortearAparencia(fixar = {}) {
    this.aparencia = aparenciaAleatoria(this.rng, fixar);
    return this;
  }

  /* ----------------------------- comandos de estado ----------------------------- */

  parar() { return this._locomocao(Estado.PARADO); }
  caminhar() { return this._locomocao(Estado.CAMINHANDO); }
  correr() { return this._locomocao(Estado.CORRENDO); }

  podeAtacar() { return this.estaVivo() && !ESTADOS_PONTUAIS.includes(this.estado) && this._recargaAtaque <= 0; }

  /** Ataque pesado com os braços. Retorna false se não puder iniciar. */
  atacar(forcar = false) {
    if (!(forcar ? this.estaVivo() : this.podeAtacar())) return false;
    this._comecarAcao(Estado.ATACANDO, CONFIG.combate.ataque.recarga);
    return true;
  }

  /** Mordida (o corpo se projeta sobre a vítima). */
  morder(forcar = false) {
    if (!(forcar ? this.estaVivo() : this.podeAtacar())) return false;
    this._comecarAcao(Estado.MORDENDO, CONFIG.combate.mordida.recarga);
    return true;
  }

  /**
   * Aplica dano. Retorna o dano efetivo. Se a vida zerar, inicia a morte.
   * @param {number} valor dano bruto (a gordura absorve `reducaoDeDano`)
   */
  receberDano(valor) {
    if (!this.estaVivo()) return 0;
    const real = Math.max(0, valor * (1 - CONFIG.resistencia.reducaoDeDano));
    this.vida -= real;
    if (this.vida <= 0) {
      this.morrer();
      return real;
    }
    const emAcao = ESTADOS_PONTUAIS.includes(this.estado);
    const permitido = this._recargaDano <= 0 && this.estado !== Estado.DANO && (!emAcao || CONFIG.resistencia.danoInterrompeAtaque);
    if (permitido) {
      if (this.estado === Estado.ATACANDO || this.estado === Estado.MORDENDO) this._retorno = Estado.PARADO;
      else if (this.estado !== Estado.DANO) this._retorno = this.estado;
      this._recargaDano = CONFIG.resistencia.recargaReacaoDano;
      this.estado = Estado.DANO;
      this._iniciarAnimacao('dano');
    }
    return real;
  }

  /**
   * Executa a sequência de morte: queda (4 variantes) -> cadáver 3-5 s -> fade -> removido.
   * @param {string} [variante] 'morte_1_tras' | 'morte_2a_esquerda' | 'morte_2b_direita' | 'morte_3_frente'
   *                            (omitido = sorteio entre as quatro)
   */
  morrer(variante) {
    if (this.estaMorrendo()) return false;
    const lista = CONFIG.mortes;
    const escolhida = lista.includes(variante) ? variante : lista[Math.floor(this.rng() * lista.length) % lista.length];
    this.vida = 0;
    this.varianteDeMorte = escolhida;
    this.estado = Estado.MORRENDO;
    const { permanenciaMin, permanenciaMax } = CONFIG.cadaver;
    this._permanenciaCadaver = permanenciaMin + this.rng() * (permanenciaMax - permanenciaMin);
    this._tempoCadaver = 0;
    this._tempoFade = 0;
    this.alfa = 1;
    this._iniciarAnimacao(escolhida);
    return true;
  }

  /**
   * Reproduz uma animação específica pelo identificador (ver ID_ANIMACOES).
   * Mapeia para o estado correspondente; as de morte chamam morrer(id).
   */
  tocarAnimacao(id) {
    if (!ANIMACOES[id]) throw new Error(`Animação desconhecida: ${id}`);
    if (this.estaMorrendo() || this.removido) this.reviver();
    if (CONFIG.animacoes[id].morte) return this.morrer(id);
    switch (id) {
      case 'caminhada': return this.caminhar();
      case 'corrida': return this.correr();
      case 'ataque': return this.atacar(true);
      case 'mordida': return this.morder(true);
      case 'dano': this._recargaDano = 0; this._forcarDano(); return true;
      default: return false;
    }
  }

  /** Reinicia a animação atual do começo (morte: recomeça a sequência inteira). */
  reiniciarAnimacao() {
    if (this.removido || this.estaMorrendo()) {
      const v = this.varianteDeMorte;
      this.reviver();
      if (v) this.morrer(v);
      return;
    }
    this._anim.tempo = 0;
    this._fusao = null;
    this._impactoDisparado = false;
    this._quadro = 0;
  }

  /** Volta à vida (vida cheia, visível, na lista de ativos). */
  reviver() {
    const pos = { x: this.x, y: this.y, d: this.direcao };
    this.reiniciarTudo();
    this.x = pos.x; this.y = pos.y; this.direcao = pos.d;
    return this;
  }

  /** Pula para um quadro específico da animação atual (depuração/visualizador). */
  irParaQuadro(n) {
    const a = ANIMACOES[this._anim.id];
    const q = ((n % a.quadros) + a.quadros) % a.quadros;
    this._anim.tempo = temposDe(a.id).inicios[q] + 1e-6;
    this._quadro = q;
    this._fusao = null;
  }

  /* ----------------------------------- loop ----------------------------------- */

  /** Avança o personagem `dt` segundos. Chame uma vez por frame do jogo. */
  atualizar(dt) {
    if (this.removido) return;
    dt = Math.max(0, Math.min(dt, 0.25));
    this._recargaDano = Math.max(0, this._recargaDano - dt);
    this._recargaAtaque = Math.max(0, this._recargaAtaque - dt);

    if (this.moverAutomaticamente) {
      const v = this.velocidadeDeMovimento();
      if (v) { this.x += Math.cos(this.direcao) * v * dt; this.y += Math.sin(this.direcao) * v * dt; }
    }
    if (this._fusao) {
      this._fusao.t += dt;
      if (this._fusao.t >= CONFIG.transicao.fusao) this._fusao = null;
    }

    const anim = ANIMACOES[this._anim.id];
    if (!this._anim.congelada) this._anim.tempo += dt;
    const { quadro, terminou } = this._anim.congelada
      ? { quadro: CONFIG.quadroParado, terminou: false }
      : quadroNoTempo(anim.id, this._anim.tempo, anim.loop);
    this._quadro = quadro;

    // instante de impacto de ataque/mordida
    if ((this.estado === Estado.ATACANDO || this.estado === Estado.MORDENDO) && !this._impactoDisparado && quadro >= anim.quadroDeImpacto) {
      this._impactoDisparado = true;
      const tipo = this.estado === Estado.ATACANDO ? 'ataque' : 'mordida';
      const c = CONFIG.combate[tipo];
      if (this.aoImpacto) this.aoImpacto({ tipo, dano: c.dano, alcance: c.alcance, zumbi: this });
    }

    switch (this.estado) {
      case Estado.ATACANDO:
      case Estado.MORDENDO:
      case Estado.DANO:
        if (terminou) this._locomocao(this._retorno, true);
        break;
      case Estado.MORRENDO:
        if (terminou) this.estado = Estado.CADAVER;
        break;
      case Estado.CADAVER:
        this._tempoCadaver += dt;
        if (this._tempoCadaver >= this._permanenciaCadaver) {
          this.estado = Estado.DESAPARECENDO;
          this._tempoFade = 0;
        }
        break;
      case Estado.DESAPARECENDO:
        this._tempoFade += dt;
        this.alfa = Math.max(0, 1 - this._tempoFade / CONFIG.cadaver.desaparecer);
        if (this._tempoFade >= CONFIG.cadaver.desaparecer) {
          this.alfa = 0;
          this.estado = Estado.REMOVIDO;
          this.removido = true;
          if (this.aoRemover) this.aoRemover(this);
        }
        break;
      default:
        break;
    }
  }

  /* ---------------------------------- desenho ---------------------------------- */

  /**
   * Desenha o zumbi no Canvas 2D (origem no centro do corpo, já rotacionado).
   * @param {CanvasRenderingContext2D} ctx
   * @param {object} [op] { escala, x, y, direcao, alfa }  (sobrescrevem os valores do objeto)
   */
  desenhar(ctx, op = {}) {
    if (this.removido) return;
    const { largura: W, altura: H, pivoX, pivoY } = CONFIG.quadro;
    const atlas = obterAtlas(this.aparencia);
    const folha = atlas.folha(this._anim.id);
    const alfa = (op.alfa ?? 1) * this.alfa;
    if (alfa <= 0) return;
    const e = op.escala ?? this.escala;
    ctx.save();
    ctx.translate(op.x ?? this.x, op.y ?? this.y);
    ctx.rotate(op.direcao ?? this.direcao);
    ctx.scale(e, e);
    ctx.imageSmoothingEnabled = CONFIG.render.suavizar;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = alfa;
    ctx.drawImage(folha.canvas, this._quadro * W, 0, W, H, -pivoX, -pivoY, W, H);
    if (this._fusao) {
      // dissolve curto: o último quadro da animação anterior some por cima
      const k = 1 - this._fusao.t / CONFIG.transicao.fusao;
      ctx.globalAlpha = alfa * Math.max(0, k);
      ctx.drawImage(this._fusao.folha.canvas, this._fusao.quadro * W, 0, W, H, -pivoX, -pivoY, W, H);
    }
    ctx.restore();
  }

  /* -------------------------------- internos -------------------------------- */

  _iniciarAnimacao(id, { congelada = false } = {}) {
    const nova = ANIMACOES[id];
    let tempo = 0;
    if (this._anim) {
      const antiga = ANIMACOES[this._anim.id];
      // caminhada <-> corrida mantêm a fase do passo
      if (antiga.loop && nova.loop && antiga.id !== nova.id) {
        tempo = (this._anim.tempo / temposDe(antiga.id).total % 1) * temposDe(nova.id).total;
      }
      const trocou = antiga.id !== nova.id;
      if (CONFIG.transicao.fusao > 0 && (trocou || !antiga.loop)) {
        const folhaAntiga = obterAtlas(this.aparencia).folha(this._anim.id);
        this._fusao = { folha: folhaAntiga, quadro: this._quadro, t: 0 };
      }
    }
    this._anim = { id, tempo, congelada };
    this._quadro = congelada ? CONFIG.quadroParado : quadroNoTempo(id, tempo, nova.loop).quadro;
    this._impactoDisparado = false;
  }

  _locomocao(estado, forcarSaida = false) {
    if (this.estaMorrendo() || this.removido) return false;
    if (!forcarSaida && ESTADOS_PONTUAIS.includes(this.estado)) {
      this._retorno = estado; // termina a ação atual e só então muda
      return true;
    }
    this._retorno = estado;
    const mudou = this.estado !== estado;
    this.estado = estado;
    const id = ANIMACAO_DO_ESTADO[estado];
    if (estado === Estado.PARADO) {
      if (this._anim.id !== id || !this._anim.congelada) this._iniciarAnimacao(id, { congelada: true });
    } else if (mudou || this._anim.id !== id || this._anim.congelada) {
      this._iniciarAnimacao(id);
    }
    return true;
  }

  _comecarAcao(estado, recarga) {
    if (this.estado === Estado.DANO || !ESTADOS_PONTUAIS.includes(this.estado)) this._retorno = this.estado === Estado.DANO ? this._retorno : this.estado;
    this._recargaAtaque = recarga;
    this.estado = estado;
    this._iniciarAnimacao(ANIMACAO_DO_ESTADO[estado]);
  }

  _forcarDano() {
    if (!this.estaVivo()) return;
    if (!ESTADOS_PONTUAIS.includes(this.estado)) this._retorno = this.estado;
    else this._retorno = Estado.PARADO;
    this.estado = Estado.DANO;
    this._iniciarAnimacao('dano');
  }
}

/* ------------------------------ funções de conveniência ------------------------------ */

/** Cria uma instância do Zumbi Gordo. (Equivale a `new ZumbiGordo(opcoes)`.) */
export function criarZumbiGordo(opcoes) {
  return new ZumbiGordo(opcoes);
}

/**
 * Atualiza todos os zumbis da lista e REMOVE (in-place) os que já foram
 * removidos (cadáver desaparecido). Evita acúmulo de objetos mortos.
 * @returns {number} quantidade removida
 */
export function atualizarLista(lista, dt) {
  let removidos = 0;
  for (let i = lista.length - 1; i >= 0; i--) {
    const z = lista[i];
    z.atualizar(dt);
    if (z.foiRemovido()) {
      lista[i] = lista[lista.length - 1];
      lista.pop();
      removidos++;
    }
  }
  return removidos;
}
