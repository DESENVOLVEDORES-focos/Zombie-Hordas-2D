/**
 * ZUMBI COMUM — CLASSE PRINCIPAL (INTERFACE DE INTEGRAÇÃO)
 * ---------------------------------------------------------------------------
 * Esta é a ÚNICA classe que o jogo precisa conhecer. Ela guarda posição,
 * direção, aparência, vida e estado; controla a animação e o ciclo de morte;
 * e desenha o personagem num Canvas 2D (CanvasRenderingContext2D).
 *
 * Resumo da API (tudo em português):
 *   criar ............ new ZumbiComum({ x, y, angulo, sexo, aparencia })
 *   atualizar ........ z.atualizar(dt)                (dt em segundos)
 *   animação ......... z.reproduzirAnimacao('ataque') | z.caminhar() | z.correr()
 *                      z.atacar() | z.morder() | z.parar() | z.receberDano(n)
 *   direção .......... z.definirDirecao(rad) | z.olharPara(x, y)
 *   posição .......... z.definirPosicao(x, y) | z.mover(dx, dy)
 *   aparência ........ z.definirAparencia({camisa, calca, desgaste}) | z.definirSexo()
 *                      z.sortearAparencia()
 *   desenhar ......... z.desenhar(ctx)
 *   morte ............ z.iniciarMorte() | z.iniciarMorte('morte_2a')
 *   consultas ........ z.estaVivo() | z.estaMorrendo() | z.foiRemovido() | z.faseDeVida()
 */

import { CONFIG } from './configuracao.js';
import {
  ESTADO, ANIMACAO, ANIMACOES_DE_MORTE, ANIMACAO_DO_ESTADO, ESTADO_DA_ANIMACAO,
  FASE_VIDA, transicaoPermitida, faseDeVidaDoEstado,
} from './estados.js';
import { criarAparencia, mesclarAparencia } from './aparencia.js';
import { obterAnimacao } from '../animacoes/indice.js';
import { obterAtlas, comporQuadro, criarCanvasDeQuadro } from '../sprites/atlas.js';
import { perseguir } from './comportamento.js';

let proximoId = 1;

const LOCOMOCAO = [ESTADO.PARADO, ESTADO.CAMINHANDO, ESTADO.CORRENDO];
const ACOES = [ESTADO.ATACANDO, ESTADO.MORDENDO, ESTADO.DANO];

export class ZumbiComum {
  /**
   * @param {object} [opcoes]
   * @param {number} [opcoes.x] @param {number} [opcoes.y]
   * @param {number} [opcoes.angulo]   radianos (0 = para a direita da tela)
   * @param {number} [opcoes.escala]   multiplicador extra de tamanho
   * @param {'masculino'|'feminino'} [opcoes.sexo]  (omitido = sorteia)
   * @param {object} [opcoes.aparencia] aparência completa ou parcial {camisa, calca, desgaste, semente}
   * @param {string} [opcoes.estado]   estado inicial (padrão: caminhando)
   * @param {Function} [opcoes.aoImpacto]  (zumbi, 'ataque'|'mordida', dano) no quadro de impacto
   * @param {Function} [opcoes.aoMorrer]   (zumbi, idAnimacaoDeMorte) ao iniciar a morte
   * @param {Function} [opcoes.aoRemover]  (zumbi) quando o cadáver some e é removido
   * @param {Function} [opcoes.rng]        gerador 0..1 (padrão Math.random) — útil em testes
   */
  constructor(opcoes = {}) {
    this.id = opcoes.id ?? proximoId++;
    this.x = opcoes.x ?? 0;
    this.y = opcoes.y ?? 0;
    this.angulo = opcoes.angulo ?? 0;
    this.escala = opcoes.escala ?? 1;
    this._rng = opcoes.rng || Math.random;

    const base = opcoes.aparencia || {};
    if (base.chave && (!opcoes.sexo || opcoes.sexo === base.sexo)) {
      this.aparencia = base; // aparência completa já pronta
    } else {
      this.aparencia = criarAparencia({
        ...base,
        sexo: opcoes.sexo ?? base.sexo,
        camisa: base.camisa ?? base.camisaId ?? base.camisaBase,
        calca: base.calca ?? base.calcaId ?? base.calcaBase,
        semente: base.semente ?? Math.floor(this._rng() * 2 ** 31),
      });
    }

    this.aoImpacto = opcoes.aoImpacto || null;
    this.aoMorrer = opcoes.aoMorrer || null;
    this.aoRemover = opcoes.aoRemover || null;

    this.velocidadeAnim = CONFIG.velocidadeAnimacao.padrao;
    this.pausado = false;
    /** Se verdadeiro, ações (ataque/mordida/dano) param no último quadro em vez de voltar à locomoção. */
    this.manterUltimoQuadro = false;
    this.recarga = 0;
    this._canvas = null;
    this._chave = '';

    this._reiniciarEstadoVivo();
    this.definirEstado(opcoes.estado || ESTADO.CAMINHANDO, { forcar: true });
  }

  /* ------------------------------ consultas ------------------------------ */

  get sexo() { return this.aparencia.sexo; }
  get animacao() { return obterAnimacao(this.animacaoId); }

  faseDeVida() { return faseDeVidaDoEstado(this.estado); }
  estaVivo() { return this.faseDeVida() === FASE_VIDA.VIVO; }
  /** Morrendo = animação de queda, cadáver no chão ou desaparecendo. */
  estaMorrendo() { return this.faseDeVida() === FASE_VIDA.MORRENDO; }
  foiRemovido() { return this.estado === ESTADO.REMOVIDO; }
  /** true enquanto o objeto deve permanecer na lista do jogo. */
  estaAtivo() { return !this.foiRemovido(); }

  velocidadeAtual() {
    if (this.estado === ESTADO.CAMINHANDO) return CONFIG.movimento.velocidadeCaminhada;
    if (this.estado === ESTADO.CORRENDO) return CONFIG.movimento.velocidadeCorrida;
    return 0;
  }

  /** Instantâneo do estado interno (usado pelo visualizador e para depuração). */
  obterInfo() {
    const a = this.animacao;
    return {
      id: this.id,
      estado: this.estado,
      fase: this.faseDeVida(),
      animacao: this.animacaoId,
      nomeAnimacao: a.nome,
      quadro: this.quadro,
      totalQuadros: a.quadros,
      fps: a.fps,
      loop: a.loop,
      terminou: this.terminou,
      vida: this.vida,
      alpha: this.alpha,
      progressoAnimacao: Math.min(1, this.tempoAnim / a.duracaoTotal),
      tempoCadaver: this.tempoCadaver,
      duracaoCadaver: this.duracaoCadaver,
      tempoFade: this.tempoFade,
      duracaoFade: CONFIG.morte.tempoDesaparecer,
      varianteMorte: this.varianteMorte,
    };
  }

  /* ------------------------------ estado/animação ------------------------------ */

  _reiniciarEstadoVivo() {
    this.vida = CONFIG.combate.resistencia;
    this.estado = ESTADO.PARADO;
    this.estadoRetorno = ESTADO.CAMINHANDO;
    this.alpha = 1;
    this.tempoCadaver = 0;
    this.duracaoCadaver = 0;
    this.tempoFade = 0;
    this.varianteMorte = null;
    this.animacaoId = ANIMACAO.CAMINHADA;
    this._iniciarAnimacao(ANIMACAO.CAMINHADA);
  }

  _iniciarAnimacao(id) {
    this.animacaoId = id;
    this.tempoAnim = 0;
    this.quadro = 0;
    this.terminou = false;
    this._impactoDisparado = false;
  }

  /**
   * Muda o estado lógico (e a animação correspondente).
   * Respeita a tabela de transições (personagem/estados.js), exceto com `forcar`.
   * Pedidos de locomoção durante ataque/mordida/dano NÃO interrompem a ação:
   * apenas definem para qual estado o zumbi voltará ao terminar.
   * @returns {boolean} true se o estado foi alterado
   */
  definirEstado(estado, { forcar = false } = {}) {
    if (this.foiRemovido()) return false;
    if (estado === ESTADO.MORRENDO) return this.iniciarMorte();
    if (!ANIMACAO_DO_ESTADO[estado]) return false;
    if (!this.estaVivo()) return false;

    const atual = this.estado;
    if (!forcar) {
      if (LOCOMOCAO.includes(estado) && ACOES.includes(atual)) {
        this.estadoRetorno = estado === ESTADO.PARADO ? ESTADO.PARADO : estado;
        return false;
      }
      if (atual === estado) {
        if (estado === ESTADO.DANO) {
          this._iniciarAnimacao(ANIMACAO.DANO);
          return true;
        }
        return false;
      }
      if (!transicaoPermitida(atual, estado)) return false;
    }

    if (LOCOMOCAO.includes(atual) && ACOES.includes(estado)) this.estadoRetorno = atual === ESTADO.PARADO ? ESTADO.PARADO : atual;
    if (LOCOMOCAO.includes(estado)) this.estadoRetorno = estado;

    this.estado = estado;
    this._iniciarAnimacao(ANIMACAO_DO_ESTADO[estado]);
    return true;
  }

  /** Reproduz uma animação pelo identificador (ver ANIMACAO em estados.js). */
  reproduzirAnimacao(id) {
    if (ANIMACOES_DE_MORTE.includes(id)) return this.iniciarMorte(id);
    const estado = ESTADO_DA_ANIMACAO[id];
    if (!estado) throw new Error(`Animação desconhecida: ${id}`);
    return this.definirEstado(estado, { forcar: true });
  }

  parar() { return this.definirEstado(ESTADO.PARADO); }
  caminhar() { return this.definirEstado(ESTADO.CAMINHANDO); }
  correr() { return this.definirEstado(ESTADO.CORRENDO); }
  atacar() { return this.definirEstado(ESTADO.ATACANDO); }
  morder() { return this.definirEstado(ESTADO.MORDENDO); }

  /**
   * Aplica dano. Se a vida chegar a 0, inicia a morte.
   * @returns {number} vida restante
   */
  receberDano(valor = 0) {
    if (!this.estaVivo()) return this.vida;
    this.vida = Math.max(0, this.vida - valor);
    if (this.vida <= 0) this.iniciarMorte();
    else this.definirEstado(ESTADO.DANO, { forcar: true });
    return this.vida;
  }

  /**
   * Executa a sequência de morte: queda (animação) → cadáver no chão
   * (3–5 s) → desaparecimento com transparência → removido.
   * @param {string} [variante] 'morte_1' | 'morte_2a' | 'morte_2b' | 'morte_3'
   *                            (omitido = sorteia entre as quatro)
   * @returns {boolean}
   */
  iniciarMorte(variante) {
    if (!this.estaVivo()) return false;
    const lista = CONFIG.morte.variantes;
    const id = variante && ANIMACOES_DE_MORTE.includes(variante)
      ? variante
      : lista[Math.min(lista.length - 1, Math.floor(this._rng() * lista.length))];
    this.vida = 0;
    this.estado = ESTADO.MORRENDO;
    this.varianteMorte = id;
    this._iniciarAnimacao(id);
    if (this.aoMorrer) this.aoMorrer(this, id);
    return true;
  }

  /** Volta ao estado vivo (apenas para testes/visualizador; o jogo deve criar outro zumbi). */
  ressuscitar() {
    this._reiniciarEstadoVivo();
    this.estado = ESTADO.CAMINHANDO;
    this._chave = '';
  }

  /* ------------------------------ direção/posição ------------------------------ */

  definirDirecao(angulo) { this.angulo = angulo; }
  olharPara(x, y) { this.angulo = Math.atan2(y - this.y, x - this.x); }
  definirPosicao(x, y) { this.x = x; this.y = y; }
  mover(dx, dy) { this.x += dx; this.y += dy; }

  /** Persegue um alvo {x, y} (comportamento opcional — ver comportamento.js). */
  perseguir(alvo, dt, opcoes) { return perseguir(this, alvo, dt, opcoes); }

  /* ----------------------------------- aparência ----------------------------------- */

  /**
   * Altera a aparência. Aceita um objeto parcial {camisa, calca, desgaste, semente}
   * (camisa/calca = id da paleta, índice ou cor "#rrggbb"). O sexo muda por definirSexo().
   */
  definirAparencia(mudancas = {}) {
    this.aparencia = mesclarAparencia(this.aparencia, { ...mudancas, sexo: undefined });
    return this.aparencia;
  }

  definirSexo(sexo) {
    this.aparencia = mesclarAparencia(this.aparencia, { sexo });
    return this.aparencia;
  }

  /** Sorteia camisa e calça de forma independente (mantém o sexo). */
  sortearAparencia() {
    this.aparencia = criarAparencia({ sexo: this.aparencia.sexo, semente: Math.floor(this._rng() * 2 ** 31) });
    return this.aparencia;
  }

  /* ----------------------------------- reprodução ----------------------------------- */

  definirVelocidadeAnimacao(v) {
    const { minima, maxima } = CONFIG.velocidadeAnimacao;
    this.velocidadeAnim = Math.max(minima, Math.min(maxima, v));
  }
  pausar() { this.pausado = true; }
  retomar() { this.pausado = false; }

  /** Reinicia a animação atual (estado de vida inalterado). */
  reiniciarAnimacao() { this._iniciarAnimacao(this.animacaoId); }

  /** Salta para um quadro da animação atual (usado pelo passo-a-passo do visualizador). */
  irParaQuadro(n) {
    if (this.estado === ESTADO.CADAVER || this.estado === ESTADO.DESAPARECENDO || this.foiRemovido()) return;
    const a = this.animacao;
    const q = ((n % a.quadros) + a.quadros) % a.quadros;
    this.tempoAnim = q * a.duracaoQuadro + a.duracaoQuadro * 0.01;
    this.quadro = q;
    this.terminou = false;
  }

  /* ------------------------------------ atualização ------------------------------------ */

  /** Avança o personagem `dt` segundos. Chame uma vez por quadro do jogo. */
  atualizar(dt) {
    if (this.foiRemovido() || this.pausado) return;
    if (!(dt > 0)) return; // ignora dt negativo/zero/NaN (ex.: 1º quadro do requestAnimationFrame)
    const v = this.velocidadeAnim;
    if (this.recarga > 0) this.recarga = Math.max(0, this.recarga - dt);

    if (this.estado === ESTADO.CADAVER) {
      this.tempoCadaver += dt * v;
      if (this.tempoCadaver >= this.duracaoCadaver) {
        this.estado = ESTADO.DESAPARECENDO;
        this.tempoFade = 0;
      }
      return;
    }
    if (this.estado === ESTADO.DESAPARECENDO) {
      this.tempoFade += dt * v;
      const t = Math.min(1, this.tempoFade / CONFIG.morte.tempoDesaparecer);
      this.alpha = 1 - t * t * (3 - 2 * t);
      if (t >= 1) this._remover();
      return;
    }
    if (this.estado === ESTADO.PARADO) {
      this.quadro = 0;
      return;
    }

    const a = this.animacao;
    this.tempoAnim += dt * v;
    const q = Math.floor(this.tempoAnim / a.duracaoQuadro + 1e-9);
    if (a.loop) {
      this.quadro = q % a.quadros;
      return;
    }
    this.quadro = Math.min(q, a.quadros - 1);
    if (a.quadroImpacto != null && !this._impactoDisparado && this.quadro >= a.quadroImpacto) {
      this._impactoDisparado = true;
      if (this.aoImpacto) {
        const tipo = a.id === ANIMACAO.MORDIDA ? 'mordida' : 'ataque';
        const dano = tipo === 'mordida' ? CONFIG.combate.danoMordida : CONFIG.combate.danoAtaque;
        this.aoImpacto(this, tipo, dano);
      }
    }
    if (q >= a.quadros && !this.terminou) this._aoTerminarAnimacao();
  }

  _aoTerminarAnimacao() {
    this.terminou = true;
    if (this.estado === ESTADO.MORRENDO) {
      const { permanenciaMinima: mn, permanenciaMaxima: mx } = CONFIG.morte;
      this.estado = ESTADO.CADAVER;
      this.duracaoCadaver = mn + this._rng() * (mx - mn);
      this.tempoCadaver = 0;
      return;
    }
    if (ACOES.includes(this.estado) && !this.manterUltimoQuadro) {
      this.terminou = false;
      this.definirEstado(this.estadoRetorno || ESTADO.CAMINHANDO, { forcar: true });
    }
  }

  _remover() {
    this.estado = ESTADO.REMOVIDO;
    this.alpha = 0;
    this.destruir();
    if (this.aoRemover) this.aoRemover(this);
  }

  /** Libera o canvas de composição (chamado automaticamente na remoção). */
  destruir() {
    this._canvas = null;
    this._chave = '';
  }

  /* ----------------------------------- desenho ----------------------------------- */

  /**
   * Desenha o personagem (centrado em x, y, girado por `angulo`).
   * @param {CanvasRenderingContext2D} ctx
   */
  desenhar(ctx) {
    if (this.foiRemovido() || this.alpha <= 0) return;
    const atlas = obterAtlas(this.aparencia.sexo, this.animacaoId);
    if (!this._canvas || this._canvas.width !== atlas.celula) {
      this._canvas = criarCanvasDeQuadro(atlas);
      this._chave = '';
    }
    const chave = `${this.aparencia.sexo}|${this.animacaoId}|${this.quadro}|${this.aparencia.chave}`;
    if (chave !== this._chave) {
      comporQuadro(atlas, this.quadro, this.aparencia, this._canvas);
      this._chave = chave;
    }
    const s = (CONFIG.dimensoes.escalaJogo * this.escala) / atlas.escala;
    const w = atlas.celula * s;
    const piv = atlas.anim.pivo;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angulo);
    if (this.alpha < 1) ctx.globalAlpha *= this.alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(this._canvas, -w * piv.x, -w * piv.y, w, w);
    ctx.restore();
  }
}
