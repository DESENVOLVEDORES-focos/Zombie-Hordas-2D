/**
 * VISUALIZADOR DE ANIMAÇÕES — ZUMBI COMUM
 * ---------------------------------------------------------------------------
 * Ferramenta SOMENTE para visualizar e testar o personagem. Ela usa a mesma
 * classe ZumbiComum, os mesmos spritesheets e o mesmo sistema de animação que
 * o jogo usa (nada de animações "de demonstração").
 *
 * Uso:
 *   - página independente:  visualizador/index.html  (ver README.md)
 *   - embutido em outra página:  montarVisualizador(elementoRaiz)
 */

import {
  ZumbiComum, CONFIG, ESTADO, ANIMACAO, LISTA_ANIMACOES, SEXOS, obterAtlas,
} from '../index.js';

const NOMES_MODELO = { masculino: 'Masculino', feminino: 'Feminino' };
const ORDEM_FASES = [ESTADO.MORRENDO, ESTADO.CADAVER, ESTADO.DESAPARECENDO, ESTADO.REMOVIDO];

const HTML = `
<div class="zc-app">
  <header class="zc-topo">
    <div>
      <h1>Visualizador de Animações — Zumbi Comum</h1>
      <p>Vista Top-Down 90° · Canvas 2D · mesmos sprites e animações usados no jogo</p>
    </div>
    <span class="zc-selo">Somente visualização</span>
  </header>

  <div class="zc-corpo">
    <aside class="zc-painel zc-esq">
      <h2>Animações</h2>
      <div class="zc-lista" data-anims></div>
      <p class="zc-dica">As 4 mortes são sorteadas no jogo. Use “Morte aleatória” para ver o sorteio, a queda, o corpo no chão e o desaparecimento.</p>
    </aside>

    <main class="zc-centro">
      <div class="zc-palco" data-palco><canvas data-canvas></canvas></div>

      <div class="zc-barra">
        <div class="zc-grupo">
          <button class="zc-btn zc-primario" data-acao="tocar" title="Reproduzir (Espaço)">▶ Reproduzir</button>
          <button class="zc-btn" data-acao="pausar" title="Pausar (Espaço)">⏸ Pausar</button>
          <button class="zc-btn" data-acao="reiniciar" title="Reiniciar (R)">⟲ Reiniciar</button>
          <button class="zc-btn zc-mini" data-acao="quadro-" title="Quadro anterior (←)">◀</button>
          <button class="zc-btn zc-mini" data-acao="quadro+" title="Próximo quadro (→)">▶</button>
        </div>
        <label class="zc-campo zc-velocidade">
          <span>Velocidade <b data-lbl-vel>1,00×</b></span>
          <input type="range" min="0.1" max="3" step="0.05" value="1" data-vel />
        </label>
        <label class="zc-check"><input type="checkbox" data-repetir checked /> Repetir automaticamente</label>
      </div>

      <div class="zc-info" data-info></div>

      <div class="zc-fases" data-fases>
        <div class="zc-fase" data-fase="morrendo"><span>1 · Queda</span><i><b></b></i><em></em></div>
        <div class="zc-fase" data-fase="cadaver"><span>2 · Corpo no chão</span><i><b></b></i><em></em></div>
        <div class="zc-fase" data-fase="desaparecendo"><span>3 · Desaparecendo</span><i><b></b></i><em></em></div>
        <div class="zc-fase" data-fase="removido"><span>4 · Removido</span><i><b></b></i><em></em></div>
      </div>
    </main>

    <aside class="zc-painel zc-dir">
      <h2>Modelo</h2>
      <div class="zc-seg" data-modelos></div>

      <h2>Camisa <small data-lbl-camisa></small></h2>
      <div class="zc-cores" data-camisas></div>

      <h2>Calça <small data-lbl-calca></small></h2>
      <div class="zc-cores" data-calcas></div>

      <div class="zc-linha">
        <button class="zc-btn zc-primario" data-acao="sortear">🎲 Sortear combinação</button>
        <button class="zc-btn" data-acao="variar" title="Muda só a variação de tom">Novo tom</button>
      </div>
      <label class="zc-campo">
        <span>Desgaste das roupas <b data-lbl-desgaste></b></span>
        <input type="range" min="0" max="100" step="1" data-desgaste />
      </label>

      <h2>Visualização</h2>
      <label class="zc-campo">
        <span>Direção <b data-lbl-dir>0°</b></span>
        <input type="range" min="0" max="359" step="1" value="0" data-dir />
      </label>
      <label class="zc-campo">
        <span>Zoom <b data-lbl-zoom>6×</b></span>
        <input type="range" min="2" max="9" step="0.25" value="6" data-zoom />
      </label>
      <p class="zc-dica">O visualizador não permite editar sprites nem criar animações: apenas observar e testar.</p>
    </aside>
  </div>
</div>`;

export function montarVisualizador(raiz) {
  raiz.classList.add('zc-raiz');
  raiz.innerHTML = HTML;
  const $ = (s) => raiz.querySelector(s);
  const $$ = (s) => [...raiz.querySelectorAll(s)];

  const canvas = $('[data-canvas]');
  const palco = $('[data-palco]');
  const ctx = canvas.getContext('2d');

  /* ------------------------------ estado da ferramenta ------------------------------ */
  const ui = { sel: ANIMACAO.CAMINHADA, tocando: true, repetir: true, zoom: 6, graus: 0, espera: 0 };
  const zumbi = new ZumbiComum({ sexo: SEXOS[Math.floor(Math.random() * 2)], estado: ESTADO.CAMINHANDO });
  zumbi.manterUltimoQuadro = true;

  /* ------------------------------ construção da interface ------------------------------ */
  const listaAnims = $('[data-anims]');
  const entradas = [
    ...LISTA_ANIMACOES.map((a) => ({
      id: a.id,
      nome: a.nome,
      meta: `${a.quadros} quadros · ${a.fps} fps · ${a.loop ? 'loop' : 'uma vez'}`,
    })),
    { id: 'aleatoria', nome: 'Morte aleatória (sorteio)', meta: 'sorteia entre morte_1, 2a, 2b e 3' },
  ];
  for (const e of entradas) {
    const b = document.createElement('button');
    b.className = 'zc-anim';
    b.dataset.id = e.id;
    b.innerHTML = `<strong>${e.nome}</strong><small>${e.meta}</small>`;
    listaAnims.appendChild(b);
  }

  const boxModelos = $('[data-modelos]');
  for (const s of SEXOS) {
    const b = document.createElement('button');
    b.className = 'zc-btn';
    b.dataset.sexo = s;
    b.textContent = NOMES_MODELO[s];
    boxModelos.appendChild(b);
  }

  const criarAmostras = (cont, lista, tipo) => {
    for (const p of lista) {
      const b = document.createElement('button');
      b.className = 'zc-amostra';
      b.dataset.tipo = tipo;
      b.dataset.id = p.id;
      b.style.background = p.cor;
      b.title = p.nome;
      b.setAttribute('aria-label', `${tipo}: ${p.nome}`);
      cont.appendChild(b);
    }
  };
  criarAmostras($('[data-camisas]'), CONFIG.variacoes.camisas, 'camisa');
  criarAmostras($('[data-calcas]'), CONFIG.variacoes.calcas, 'calca');

  const nomeDe = (lista, id) => lista.find((p) => p.id === id)?.nome ?? 'Personalizada';

  /* ------------------------------ ações ------------------------------ */
  function iniciar(id) {
    ui.sel = id;
    ui.espera = 0;
    ui.tocando = true;
    zumbi.ressuscitar();
    zumbi.manterUltimoQuadro = true;
    if (id === 'aleatoria') zumbi.iniciarMorte();
    else zumbi.reproduzirAnimacao(id);
    atualizarSelecao();
  }

  function passo(d) {
    ui.tocando = false;
    zumbi.irParaQuadro(zumbi.quadro + d);
    atualizarSelecao();
  }

  function atualizarSelecao() {
    $$('.zc-anim').forEach((b) => b.classList.toggle('ativa', b.dataset.id === ui.sel));
    $$('[data-sexo]').forEach((b) => b.classList.toggle('ativa', b.dataset.sexo === zumbi.sexo));
    const ap = zumbi.aparencia;
    $$('.zc-amostra').forEach((b) => {
      const ativo = b.dataset.tipo === 'camisa' ? b.dataset.id === ap.camisaId : b.dataset.id === ap.calcaId;
      b.classList.toggle('ativa', ativo);
    });
    $('[data-lbl-camisa]').textContent = nomeDe(CONFIG.variacoes.camisas, ap.camisaId);
    $('[data-lbl-calca]').textContent = nomeDe(CONFIG.variacoes.calcas, ap.calcaId);
    $('[data-desgaste]').value = Math.round(ap.desgaste * 100);
    $('[data-lbl-desgaste]').textContent = `${Math.round(ap.desgaste * 100)}%`;
    $('[data-acao="tocar"]').classList.toggle('zc-primario', !ui.tocando);
    $('[data-acao="pausar"]').classList.toggle('zc-primario', ui.tocando);
  }

  const aoClicar = (e) => {
    const alvo = e.target.closest('button');
    if (!alvo || !raiz.contains(alvo)) return;
    if (alvo.classList.contains('zc-anim')) return iniciar(alvo.dataset.id);
    if (alvo.dataset.sexo) {
      zumbi.definirSexo(alvo.dataset.sexo);
      return atualizarSelecao();
    }
    if (alvo.classList.contains('zc-amostra')) {
      zumbi.definirAparencia({ [alvo.dataset.tipo]: alvo.dataset.id });
      return atualizarSelecao();
    }
    switch (alvo.dataset.acao) {
      case 'tocar': ui.tocando = true; break;
      case 'pausar': ui.tocando = false; break;
      case 'reiniciar': iniciar(ui.sel); return;
      case 'quadro-': return passo(-1);
      case 'quadro+': return passo(1);
      case 'sortear': zumbi.sortearAparencia(); break;
      case 'variar': zumbi.definirAparencia({ semente: Math.floor(Math.random() * 2 ** 31) }); break;
      default: return;
    }
    atualizarSelecao();
  };
  raiz.addEventListener('click', aoClicar);

  $('[data-vel]').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    zumbi.definirVelocidadeAnimacao(v);
    $('[data-lbl-vel]').textContent = `${v.toFixed(2).replace('.', ',')}×`;
  });
  $('[data-repetir]').addEventListener('change', (e) => { ui.repetir = e.target.checked; });
  $('[data-desgaste]').addEventListener('input', (e) => {
    zumbi.definirAparencia({ desgaste: parseInt(e.target.value, 10) / 100 });
    $('[data-lbl-desgaste]').textContent = `${e.target.value}%`;
  });
  $('[data-dir]').addEventListener('input', (e) => {
    ui.graus = parseInt(e.target.value, 10);
    $('[data-lbl-dir]').textContent = `${ui.graus}°`;
  });
  $('[data-zoom]').addEventListener('input', (e) => {
    ui.zoom = parseFloat(e.target.value);
    $('[data-lbl-zoom]').textContent = `${ui.zoom}×`;
  });

  const aoTeclar = (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'range') return;
    if (e.code === 'Space') { e.preventDefault(); ui.tocando = !ui.tocando; atualizarSelecao(); }
    else if (e.code === 'ArrowRight') passo(1);
    else if (e.code === 'ArrowLeft') passo(-1);
    else if (e.code === 'KeyR') iniciar(ui.sel);
  };
  window.addEventListener('keydown', aoTeclar);

  /* ------------------------------ canvas ------------------------------ */
  let larg = 800, alt = 600, dpr = 1;
  const ajustar = () => {
    const r = palco.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    larg = Math.max(100, r.width);
    alt = Math.max(100, r.height);
    canvas.width = Math.round(larg * dpr);
    canvas.height = Math.round(alt * dpr);
  };
  const ro = new ResizeObserver(ajustar);
  ro.observe(palco);
  ajustar();

  function desenharCena() {
    const c = ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#6a6e71';
    c.fillRect(0, 0, larg, alt);

    const cx = larg / 2, cy = alt / 2;
    // o zoom nunca ultrapassa o que cabe no palco (corpo caído não é cortado)
    const extensao = zumbi.animacao.id.startsWith('morte') ? 98 : 66;
    const zoom = Math.min(ui.zoom, Math.min(larg, alt) / extensao);
    const tile = 16 * zoom;
    c.strokeStyle = 'rgba(255,255,255,0.055)';
    c.lineWidth = 1;
    c.beginPath();
    for (let x = cx % tile; x < larg; x += tile) { c.moveTo(Math.round(x) + 0.5, 0); c.lineTo(Math.round(x) + 0.5, alt); }
    for (let y = cy % tile; y < alt; y += tile) { c.moveTo(0, Math.round(y) + 0.5); c.lineTo(larg, Math.round(y) + 0.5); }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.13)';
    c.beginPath();
    c.moveTo(cx - 10, cy + 0.5); c.lineTo(cx + 10, cy + 0.5);
    c.moveTo(cx + 0.5, cy - 10); c.lineTo(cx + 0.5, cy + 10);
    c.stroke();

    const g = c.createRadialGradient(cx, cy, Math.min(larg, alt) * 0.3, cx, cy, Math.max(larg, alt) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.28)');
    c.fillStyle = g;
    c.fillRect(0, 0, larg, alt);

    zumbi.definirPosicao(cx, cy);
    zumbi.escala = zoom;
    zumbi.definirDirecao((ui.graus * Math.PI) / 180);
    zumbi.desenhar(c);

    if (zumbi.foiRemovido()) {
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.font = '600 15px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('Cadáver removido da lista de objetos ativos', cx, cy - 6);
      c.font = '13px system-ui, sans-serif';
      c.fillStyle = 'rgba(255,255,255,0.65)';
      c.fillText(ui.repetir ? 'Reiniciando em instantes…' : 'Clique em “Reiniciar” para ver de novo', cx, cy + 16);
      c.textAlign = 'start';
    }
  }

  /* ------------------------------ painel de estado ------------------------------ */
  const infoEl = $('[data-info]');
  const fasesEl = $('[data-fases]');
  let ultimoInfo = '';

  function atualizarStatus() {
    const i = zumbi.obterInfo();
    const html = [
      ['Estado', i.estado],
      ['Animação', i.animacao],
      ['Quadro', `${i.quadro + 1} / ${i.totalQuadros}`],
      ['Taxa', `${i.fps} fps`],
      ['Fase de vida', i.fase],
      ['Direção', `${ui.graus}°`],
    ].map(([k, v]) => `<span><em>${k}</em>${v}</span>`).join('') +
      (i.varianteMorte ? `<span><em>Morte sorteada</em>${i.varianteMorte}</span>` : '');
    if (html !== ultimoInfo) { infoEl.innerHTML = html; ultimoInfo = html; }

    const morte = ORDEM_FASES.includes(i.estado);
    fasesEl.classList.toggle('zc-inativo', !morte);
    const idx = ORDEM_FASES.indexOf(i.estado);
    const prog = [
      i.progressoAnimacao,
      i.duracaoCadaver ? i.tempoCadaver / i.duracaoCadaver : 0,
      i.tempoFade / i.duracaoFade,
      i.estado === ESTADO.REMOVIDO ? 1 : 0,
    ];
    const textos = [
      `quadro ${i.quadro + 1}/${i.totalQuadros}`,
      i.duracaoCadaver ? `${Math.max(0, i.duracaoCadaver - i.tempoCadaver).toFixed(1)} s restantes de ${i.duracaoCadaver.toFixed(1)} s` : '3–5 s',
      `opacidade ${Math.round(i.alpha * 100)}%`,
      i.estado === ESTADO.REMOVIDO ? 'fora da lista de ativos' : 'aguardando',
    ];
    ORDEM_FASES.forEach((f, k) => {
      const el = fasesEl.querySelector(`[data-fase="${f}"]`);
      const feito = morte && k < idx, ativo = morte && k === idx;
      el.classList.toggle('feito', feito);
      el.classList.toggle('ativo', ativo);
      const p = feito ? 1 : ativo ? Math.min(1, prog[k]) : 0;
      el.querySelector('b').style.width = `${(p * 100).toFixed(1)}%`;
      el.querySelector('em').textContent = morte ? (feito ? 'concluído' : textos[k]) : '—';
    });
  }

  /* ------------------------------ laço principal ------------------------------ */
  let raf = 0, ultimo = null;
  function laco(t) {
    raf = requestAnimationFrame(laco);
    if (ultimo === null) ultimo = t;
    const dt = Math.max(0, Math.min(0.05, (t - ultimo) / 1000)); // nunca negativo
    ultimo = t;
    if (ui.tocando) {
      zumbi.atualizar(dt);
      if (ui.repetir) {
        const morte = ui.sel === 'aleatoria' || ui.sel.startsWith('morte');
        const acabou = morte ? zumbi.foiRemovido() : zumbi.terminou;
        if (acabou) {
          ui.espera += dt;
          if (ui.espera > (morte ? 0.9 : 0.4)) iniciar(ui.sel);
        }
      }
    }
    desenharCena();
    atualizarStatus();
  }

  /* gera os spritesheets restantes em segundo plano (sem travar a interface) */
  const fila = [];
  for (const s of [zumbi.sexo, SEXOS.find((x) => x !== zumbi.sexo)]) for (const a of LISTA_ANIMACOES) fila.push([s, a.id]);
  let timer = 0;
  const preparar = () => {
    const item = fila.shift();
    if (!item) return;
    obterAtlas(item[0], item[1]);
    timer = window.setTimeout(preparar, 40);
  };
  timer = window.setTimeout(preparar, 400);

  atualizarSelecao();
  raf = requestAnimationFrame(laco);

  return {
    zumbi,
    destruir() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener('keydown', aoTeclar);
      raiz.removeEventListener('click', aoClicar);
      raiz.innerHTML = '';
    },
  };
}
