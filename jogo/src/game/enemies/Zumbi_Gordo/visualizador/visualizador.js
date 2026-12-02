/**
 * VISUALIZADOR DE ANIMAÇÕES — ZUMBI GORDO
 * ---------------------------------------------------------------------------
 * Ferramenta SOMENTE para visualizar e testar o personagem. Ela não desenha
 * nada por conta própria: usa a classe ZumbiGordo, o atlas de sprites e as
 * animações exatamente como o jogo usa (mesmos quadros, mesmo sistema de
 * estados, mesmos tempos). A lógica do personagem não depende desta interface.
 *
 * Uso:  montarVisualizador(elementoRaiz) -> { destruir() }
 */

import {
  CONFIG, ANIMACOES, ZumbiGordo, Estado, listaDeCamisas, listaDeCalcas, aparenciaAleatoria, duracaoDaAnimacao,
} from '../index.js';

const TAM = 760; // lado do canvas (px internos)

const GRUPOS = [
  { titulo: 'Movimento', ids: ['caminhada', 'corrida'] },
  { titulo: 'Combate', ids: ['ataque', 'mordida', 'dano'] },
  { titulo: 'Morte (queda + cadáver + fade)', ids: ['morte_1_tras', 'morte_2a_esquerda', 'morte_2b_direita', 'morte_3_frente', 'morte_aleatoria'] },
];
const ACOES_PONTUAIS = ['ataque', 'mordida', 'dano'];

const HTML = `
<div class="zg-app">
  <header class="zg-topo">
    <h1>Visualizador de Animações — Zumbi Gordo</h1>
    <p>Vista top-down 90° · Canvas 2D · usa os mesmos sprites, quadros e sistema de animação do jogo</p>
  </header>
  <div class="zg-corpo">
    <aside class="zg-painel">
      <section>
        <h2>Animações</h2>
        <div data-lista></div>
      </section>
      <section>
        <h2>Modelo</h2>
        <div class="zg-seg" data-modelo>
          <button data-v="masculino">Masculino</button>
          <button data-v="feminino">Feminino</button>
        </div>
      </section>
    </aside>

    <main class="zg-palco">
      <div class="zg-canvas-wrap"><canvas width="${TAM}" height="${TAM}" aria-label="Zumbi Gordo (vista de cima)"></canvas></div>
      <div class="zg-fases" data-fases></div>
      <div class="zg-transporte">
        <button data-acao="reiniciar" title="Reiniciar (R)">⏮ Reiniciar</button>
        <button data-acao="quadro-" title="Quadro anterior (←) — com a animação pausada">◀ Quadro</button>
        <button data-acao="play" class="zg-destaque" title="Reproduzir (Espaço)">▶ Reproduzir</button>
        <button data-acao="pause" title="Pausar (Espaço)">⏸ Pausar</button>
        <button data-acao="quadro+" title="Próximo quadro (→) — com a animação pausada">Quadro ▶</button>
      </div>
      <label class="zg-linha zg-velocidade">
        <span>Velocidade <b data-rot-vel>1,00×</b></span>
        <input type="range" data-vel min="0.1" max="2" step="0.05" value="1" />
      </label>
      <div class="zg-info" data-info></div>
    </main>

    <aside class="zg-painel">
      <section>
        <h2>Camisa <small data-nome-camisa></small></h2>
        <div class="zg-cores" data-camisas></div>
      </section>
      <section>
        <h2>Calça <small data-nome-calca></small></h2>
        <div class="zg-cores" data-calcas></div>
      </section>
      <section>
        <h2>Tonalidade e desgaste</h2>
        <div class="zg-rotulo">Tonalidade</div>
        <div class="zg-seg" data-tom>
          <button data-v="-1">Escura</button><button data-v="0">Normal</button><button data-v="1">Clara</button>
        </div>
        <div class="zg-rotulo">Desgaste</div>
        <div class="zg-seg" data-desgaste>
          <button data-v="0">Leve</button><button data-v="1">Médio</button><button data-v="2">Forte</button>
        </div>
        <button class="zg-largo" data-acao="sortear">🎲 Sortear combinação</button>
      </section>
      <section>
        <h2>Exibição</h2>
        <label class="zg-linha"><span>Direção <b data-rot-dir>0°</b></span><input type="range" data-dir min="0" max="359" step="1" value="0" /></label>
        <label class="zg-linha"><span>Zoom <b data-rot-zoom>3,3×</b></span><input type="range" data-zoom min="1.5" max="4.2" step="0.1" value="3.3" /></label>
        <label class="zg-check"><input type="checkbox" data-repetir checked /> Repetir automaticamente</label>
        <label class="zg-check"><input type="checkbox" data-girar /> Girar continuamente</label>
        <label class="zg-check"><input type="checkbox" data-guia checked /> Mostrar pivô, direção e colisão</label>
      </section>
    </aside>
  </div>
</div>`;

const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');

export function montarVisualizador(raiz) {
  raiz.innerHTML = HTML;
  const $ = (s) => raiz.querySelector(s);
  const $$ = (s) => [...raiz.querySelectorAll(s)];
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');

  const camisas = listaDeCamisas();
  const calcas = listaDeCalcas();
  const S = {
    anim: 'caminhada',
    modelo: 'masculino',
    camisa: 'azul_acinzentado',
    calca: 'jeans_escuro',
    tom: 0,
    desgaste: 1,
    velocidade: 1,
    zoom: 3.3,
    direcao: 0,
    tocando: true,
    espera: 0,
  };
  let zumbi = null;
  let raf = 0;
  let ultimo = 0;

  const aparenciaAtual = () => ({ modelo: S.modelo, camisa: S.camisa, calca: S.calca, tom: S.tom, desgaste: S.desgaste });

  /* ----------------------------- construção da UI ----------------------------- */

  const lista = $('[data-lista]');
  for (const g of GRUPOS) {
    const h = document.createElement('div');
    h.className = 'zg-grupo';
    h.textContent = g.titulo;
    lista.appendChild(h);
    for (const id of g.ids) {
      const b = document.createElement('button');
      b.className = 'zg-anim';
      b.dataset.anim = id;
      const nome = id === 'morte_aleatoria' ? 'Morte aleatória (sorteia uma das 4)' : ANIMACOES[id].nome;
      b.innerHTML = `<span>${nome}</span><code>${id === 'morte_aleatoria' ? 'morrer()' : id}</code>`;
      lista.appendChild(b);
    }
  }

  const montarCores = (alvo, itens, campo) => {
    for (const c of itens) {
      const b = document.createElement('button');
      b.className = 'zg-cor';
      b.style.background = c.hex;
      b.title = c.nome;
      b.dataset.id = c.id;
      b.setAttribute('aria-label', c.nome);
      alvo.appendChild(b);
    }
    alvo.addEventListener('click', (e) => {
      const b = e.target.closest('.zg-cor');
      if (!b) return;
      S[campo] = b.dataset.id;
      aplicarAparencia();
    });
  };
  montarCores($('[data-camisas]'), camisas, 'camisa');
  montarCores($('[data-calcas]'), calcas, 'calca');

  /* ------------------------------ controle do zumbi ------------------------------ */

  function iniciarAnimacao() {
    if (!zumbi) {
      zumbi = new ZumbiGordo({ x: TAM / 2, y: TAM / 2, direcao: 0, aparencia: aparenciaAtual() });
    } else {
      zumbi.reviver();
      zumbi.definirAparencia(aparenciaAtual());
    }
    zumbi.parar();
    if (S.anim === 'morte_aleatoria') zumbi.morrer();
    else zumbi.tocarAnimacao(S.anim);
    S.espera = 0;
  }

  function aplicarAparencia() {
    if (!zumbi) return;
    zumbi.definirAparencia(aparenciaAtual());
    if (zumbi.foiRemovido()) iniciarAnimacao(); // cadáver já sumiu: recomeça para mostrar a roupa
    atualizarUI();
  }

  function atualizarUI() {
    $$('.zg-anim').forEach((b) => b.classList.toggle('ativo', b.dataset.anim === S.anim));
    $$('[data-modelo] button').forEach((b) => b.classList.toggle('ativo', b.dataset.v === S.modelo));
    $$('[data-tom] button').forEach((b) => b.classList.toggle('ativo', Number(b.dataset.v) === S.tom));
    $$('[data-desgaste] button').forEach((b) => b.classList.toggle('ativo', Number(b.dataset.v) === S.desgaste));
    $$('[data-camisas] .zg-cor').forEach((b) => b.classList.toggle('ativo', b.dataset.id === S.camisa));
    $$('[data-calcas] .zg-cor').forEach((b) => b.classList.toggle('ativo', b.dataset.id === S.calca));
    $('[data-nome-camisa]').textContent = camisas.find((c) => c.id === S.camisa)?.nome || '';
    $('[data-nome-calca]').textContent = calcas.find((c) => c.id === S.calca)?.nome || '';
    $('[data-acao="play"]').classList.toggle('zg-destaque', !S.tocando);
    $('[data-acao="pause"]').classList.toggle('zg-destaque', S.tocando);
  }

  /* ---------------------------------- eventos ---------------------------------- */

  lista.addEventListener('click', (e) => {
    const b = e.target.closest('.zg-anim');
    if (!b) return;
    S.anim = b.dataset.anim;
    S.tocando = true;
    iniciarAnimacao();
    atualizarUI();
  });
  $('[data-modelo]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.modelo = b.dataset.v;
    aplicarAparencia();
  });
  $('[data-tom]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.tom = Number(b.dataset.v);
    aplicarAparencia();
  });
  $('[data-desgaste]').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.desgaste = Number(b.dataset.v);
    aplicarAparencia();
  });

  const acoes = {
    play: () => { S.tocando = true; },
    pause: () => { S.tocando = false; },
    reiniciar: () => {
      S.tocando = true;
      S.espera = 0;
      if (zumbi.foiRemovido() || zumbi.estaMorrendo()) zumbi.reiniciarAnimacao();
      else if (S.anim === 'morte_aleatoria') iniciarAnimacao();
      else iniciarAnimacao();
    },
    'quadro+': () => { S.tocando = false; zumbi.irParaQuadro(zumbi.quadroAtual() + 1); },
    'quadro-': () => { S.tocando = false; zumbi.irParaQuadro(zumbi.quadroAtual() - 1); },
    sortear: () => {
      const a = aparenciaAleatoria(Math.random, { modelo: S.modelo });
      Object.assign(S, { camisa: a.camisa, calca: a.calca, tom: a.tom, desgaste: a.desgaste });
      aplicarAparencia();
    },
  };
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]');
    if (!b || !acoes[b.dataset.acao]) return;
    acoes[b.dataset.acao]();
    atualizarUI();
  });

  const lig = (sel, fn) => $(sel).addEventListener('input', (e) => fn(e.target));
  lig('[data-vel]', (el) => { S.velocidade = Number(el.value); $('[data-rot-vel]').textContent = fmt(S.velocidade) + '×'; });
  lig('[data-dir]', (el) => { S.direcao = Number(el.value); $('[data-rot-dir]').textContent = S.direcao + '°'; });
  lig('[data-zoom]', (el) => { S.zoom = Number(el.value); $('[data-rot-zoom]').textContent = fmt(S.zoom, 1) + '×'; });

  const aoTeclar = (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
    if (e.code === 'Space') { e.preventDefault(); S.tocando = !S.tocando; atualizarUI(); }
    else if (e.key === 'r' || e.key === 'R') acoes.reiniciar();
    else if (e.key === 'ArrowRight') acoes['quadro+']();
    else if (e.key === 'ArrowLeft') acoes['quadro-']();
    atualizarUI();
  };
  window.addEventListener('keydown', aoTeclar);

  /* ---------------------------------- desenho ---------------------------------- */

  function fundo() {
    ctx.fillStyle = '#3c3f44';
    ctx.fillRect(0, 0, TAM, TAM);
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    const passo = 40;
    ctx.beginPath();
    for (let p = 0; p <= TAM; p += passo) {
      ctx.moveTo(p + 0.5, 0); ctx.lineTo(p + 0.5, TAM);
      ctx.moveTo(0, p + 0.5); ctx.lineTo(TAM, p + 0.5);
    }
    ctx.stroke();
    const g = ctx.createRadialGradient(TAM / 2, TAM / 2, TAM * 0.1, TAM / 2, TAM / 2, TAM * 0.75);
    g.addColorStop(0, 'rgba(255,255,255,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TAM, TAM);
  }

  function guias() {
    const cx = TAM / 2;
    const cy = TAM / 2;
    const rad = (S.direcao * Math.PI) / 180;
    const rColisao = (CONFIG.dimensoes.raioColisao / CONFIG.render.escalaJogo) * S.zoom; // raio em px de sprite x zoom
    ctx.save();
    ctx.strokeStyle = 'rgba(160,220,130,0.55)';
    ctx.fillStyle = 'rgba(160,220,130,0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, rColisao, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9);
    ctx.stroke();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.beginPath();
    ctx.moveTo(rColisao + 14, 0); ctx.lineTo(rColisao + 34, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rColisao + 40, 0); ctx.lineTo(rColisao + 30, -5); ctx.lineTo(rColisao + 30, 5); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render() {
    fundo();
    zumbi.escala = S.zoom;
    zumbi.definirPosicao(TAM / 2, TAM / 2).definirDirecao((S.direcao * Math.PI) / 180);
    if ($('[data-guia]').checked) guias();
    zumbi.desenhar(ctx);
    if (zumbi.foiRemovido()) {
      ctx.fillStyle = 'rgba(230,232,235,0.8)';
      ctx.font = '600 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Cadáver removido da lista de objetos ativos', TAM / 2, TAM / 2 - 6);
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(230,232,235,0.6)';
      ctx.fillText('Reiniciar (R) ou ative “Repetir automaticamente”', TAM / 2, TAM / 2 + 22);
    }
  }

  const CHIPS = [
    { estado: Estado.MORRENDO, rotulo: 'Queda' },
    { estado: Estado.CADAVER, rotulo: 'Cadáver no chão' },
    { estado: Estado.DESAPARECENDO, rotulo: 'Desaparecendo' },
    { estado: Estado.REMOVIDO, rotulo: 'Removido da lista' },
  ];

  function atualizarInfo() {
    const i = zumbi.info();
    const a = ANIMACOES[i.animacao];
    const duracao = duracaoDaAnimacao(a.id);
    const morte = !!a.morte;
    const chips = $('[data-fases]');
    if (!morte) {
      chips.innerHTML = '<span class="zg-dica">Selecione uma animação de morte para ver o ciclo completo: queda → cadáver (3–5 s) → fade → remoção.</span>';
    } else {
      chips.innerHTML = CHIPS.map((c) => {
        const ativo = zumbi.estado === c.estado;
        let txt = c.rotulo;
        if (ativo && c.estado === Estado.CADAVER) txt += ` · ${fmt(Math.max(0, i.permanenciaCadaver - i.tempoCadaver), 1)} s`;
        if (ativo && c.estado === Estado.DESAPARECENDO) txt += ` · ${Math.round(i.alfa * 100)}%`;
        return `<span class="zg-chip${ativo ? ' ativo' : ''}">${txt}</span>`;
      }).join('<span class="zg-seta">›</span>');
    }
    const nomeVariante = morte && i.variante ? ` (${i.variante})` : '';
    $('[data-info]').innerHTML = `
      <div><b>${a.nome}</b> <code>${a.id}</code></div>
      <div>Quadro <b>${i.quadro + 1}/${i.quadros}</b> · ${a.fps} fps · duração ${fmt(duracao)} s · ${a.loop ? 'em loop' : 'execução única'}</div>
      <div>Estado: <b>${i.estado}</b>${nomeVariante} · vida ${Math.max(0, Math.round(i.vida))}/${zumbi.vidaMaxima}</div>`;
  }

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (ts - (ultimo || ts)) / 1000);
    ultimo = ts;
    if ($('[data-girar]').checked) {
      S.direcao = (S.direcao + 40 * dt * (S.tocando ? S.velocidade : 0)) % 360;
      $('[data-dir]').value = String(Math.round(S.direcao));
      $('[data-rot-dir]').textContent = Math.round(S.direcao) + '°';
    }
    if (S.tocando) {
      if (S.espera > 0) S.espera -= dt;
      else {
        zumbi.atualizar(dt * S.velocidade);
        const repetir = $('[data-repetir]').checked;
        if (repetir) {
          if (ACOES_PONTUAIS.includes(S.anim) && zumbi.estado === Estado.PARADO) {
            S.espera = 0.45 / S.velocidade;
            zumbi.tocarAnimacao(S.anim);
            zumbi.atualizar(0);
          } else if (zumbi.foiRemovido()) {
            S.espera = 1.0;
            iniciarAnimacao();
          }
        }
      }
    }
    render();
    atualizarInfo();
  }

  iniciarAnimacao();
  atualizarUI();
  raf = requestAnimationFrame(tick);

  return {
    zumbi: () => zumbi,
    destruir() {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', aoTeclar);
      raiz.innerHTML = '';
    },
  };
}
