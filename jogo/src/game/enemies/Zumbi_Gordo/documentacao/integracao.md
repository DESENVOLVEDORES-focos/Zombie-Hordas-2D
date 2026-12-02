# Guia de integração — Zumbi Gordo

Este guia explica como **outro projeto** (outro jogo, outra IA) pode importar e controlar o Zumbi Gordo.
Não presume que o jogo use esta estrutura: o personagem é um módulo ES independente, em JavaScript puro + Canvas 2D.

## 1. Requisitos

* Navegador moderno (ou bundler: Vite, Webpack, esbuild…). Módulos ES (`import`/`export`).
* Um `CanvasRenderingContext2D` para desenhar. Nenhuma biblioteca externa.
* Copie a pasta `Zumbi_Gordo/` para o seu projeto (os PNGs de `sprites/*/` são opcionais, veja o item 8).

## 2. Importar

```js
import {
  criarZumbiGordo, atualizarLista, Estado, CONFIG, ANIMACOES,
} from './Zumbi_Gordo/index.js';
```

Em uma página sem bundler: `<script type="module" src="meu_jogo.js"></script>` servido por HTTP.
Se o seu jogo não usa módulos, carregue assim: `const ZG = await import('./Zumbi_Gordo/index.js');`.

## 3. Criar uma instância

```js
const z = criarZumbiGordo({
  x: 400, y: 300,              // posição do centro do corpo (unidades do seu mundo)
  direcao: 0,                  // radianos; 0 = olhando para +X (direita)
  // modelo: 'feminino',       // omitido = sorteia masculino/feminino
  // aparencia: { modelo: 'masculino', camisa: 'vinho', calca: 'caqui', tom: 0, desgaste: 1 },
  // escala: 0.45,             // padrão CONFIG.render.escalaJogo
  moverAutomaticamente: false, // true = avança sozinho conforme caminhar()/correr()
  aoImpacto: ({ tipo, dano, alcance, zumbi }) => { /* acertou o jogador? aplique o dano */ },
  aoRemover: (zumbi) => { /* cadáver sumiu */ },
});
```

Sem `aparencia`, cada instância recebe uma **combinação aleatória e independente** de camisa, calça, tonalidade e desgaste,
que **permanece idêntica em todas as animações e estados**.

## 4. Atualizar (a cada frame)

```js
const zumbis = [z, /* ... */];

function atualizar(dt) {                 // dt em SEGUNDOS
  atualizarLista(zumbis, dt);            // atualiza TODOS e remove os já "REMOVIDO" (in-place)
}
```

`z.atualizar(dt)` avança animação, timers de recarga, cadáver, fade e disparos de `aoImpacto`.
Se preferir gerenciar a lista, use `if (z.foiRemovido()) lista.splice(i, 1)` — **sempre remova** os removidos
para evitar acúmulo de objetos.

## 5. Controlar estado e animação

```js
z.definirPosicao(x, y);                  // posição
z.definirDirecao(Math.PI / 2);           // direção em radianos
z.olharPara(jogador.x, jogador.y);       // vira instantaneamente para um ponto
z.girarPara(jogador.x, jogador.y, dt);   // gira respeitando a velocidade de giro (zumbi pesado)

z.parar();                               // PARADO (quadro 0 da caminhada congelado)
z.caminhar();                            // CAMINHANDO
z.correr();                              // CORRENDO
z.atacar();                              // ATACANDO   -> false se em recarga/ação/morrendo
z.morder();                              // MORDENDO
z.receberDano(40);                       // DANO (ou morte, se a vida zerar). Retorna o dano efetivo
z.morrer();                              // sorteia 1 das 4 mortes  |  z.morrer('morte_3_frente')

z.tocarAnimacao('corrida');              // reproduz uma animação específica por identificador
```

Identificadores: `caminhada`, `corrida`, `ataque`, `mordida`, `dano`, `morte_1_tras`, `morte_2a_esquerda`,
`morte_2b_direita`, `morte_3_frente` (lista em `ID_ANIMACOES`).

* `atacar()` / `morder()` / `receberDano()` são **pontuais**: ao terminar, o zumbi volta sozinho ao estado de locomoção anterior.
  Chamar `caminhar()`/`correr()` durante uma ação apenas troca o estado de retorno.
* Velocidades sugeridas: `z.velocidadeDeMovimento()` (0 se parado/atacando) — ou use `CONFIG.movimento`.
* Estados e transições: `personagem/estados.js` (`Estado`, `TRANSICOES`, `podeTransicionar`).

### Consultas

```js
z.estaVivo();        // true em PARADO/CAMINHANDO/CORRENDO/ATACANDO/MORDENDO/DANO
z.estaMorrendo();    // true em MORRENDO/CADAVER/DESAPARECENDO
z.foiRemovido();     // true em REMOVIDO (pronto para sair da lista)
z.estadoDeVida();    // 'vivo' | 'morrendo' | 'removido'
z.estado;            // valor de Estado.*
z.vida; z.vidaMaxima;
z.info();            // objeto com estado, animação, quadro, fps, tempos do cadáver/fade...
```

## 6. Sequência de morte

`z.morrer()` (ou `receberDano()` com vida ≤ 0) executa automaticamente:

1. **MORRENDO** — uma das 4 quedas (sorteada; `z.varianteDeMorte` diz qual), 1,37 s;
2. **CADAVER** — corpo no chão por **3 a 5 s** (sorteado por instância);
3. **DESAPARECENDO** — transparência de 100 % a 0 % em 1,6 s (`z.alfa`; o `desenhar` já aplica);
4. **REMOVIDO** — `foiRemovido()`; `aoRemover` é chamado; `atualizarLista()` retira da lista.

Enquanto morre, o zumbi **não responde** a `atacar()`, `caminhar()` etc. Colisão/alvo: ignore zumbis em que `!z.estaVivo()`.

## 7. Desenhar

```js
function desenhar(ctx) {
  // (opcional) câmera: ctx.save(); ctx.translate(-cam.x, -cam.y);
  for (const z of zumbis) z.desenhar(ctx);
  // ctx.restore();
}
```

`desenhar(ctx, { escala, x, y, direcao, alfa })` aceita sobrescritas. O método usa `translate → rotate(direcao) → scale(escala)`
e `drawImage` do quadro atual (com `globalAlpha` e um dissolve de ~90 ms entre animações). Desenhe os zumbis **ordenados por `y`**
se o seu jogo precisar de ordenação, e **cadáveres antes dos vivos** (o corpo no chão fica por baixo).

Não é necessário desenhar sombra à parte: há uma sombra de contato 2D no próprio sprite (`CONFIG.render.sombraNoSprite`).

### Exemplo completo

```js
import { criarZumbiGordo, atualizarLista } from './Zumbi_Gordo/index.js';

const ctx = document.querySelector('canvas').getContext('2d');
const jogador = { x: 600, y: 300 };
const zumbis = Array.from({ length: 5 }, (_, i) =>
  criarZumbiGordo({
    x: 100 + i * 60, y: 100 + (i % 2) * 80, moverAutomaticamente: true,
    aoImpacto: ({ tipo, dano, alcance, zumbi }) => {
      const d = Math.hypot(jogador.x - zumbi.x, jogador.y - zumbi.y);
      if (d <= zumbi.raioColisao + alcance) aplicarDanoAoJogador(dano);
    },
  }));

let t0 = performance.now();
function frame(t) {
  const dt = (t - t0) / 1000; t0 = t;
  for (const z of zumbis) {
    if (!z.estaVivo()) continue;
    z.girarPara(jogador.x, jogador.y, dt);                       // persegue
    const d = Math.hypot(jogador.x - z.x, jogador.y - z.y);
    if (d < 30) z.morder();                                      // perto: morde
    else if (d < 55) z.atacar();                                 // quase perto: ataca
    else if (d < 250) z.correr();                                // vê o jogador: corre
    else z.caminhar();                                           // senão: caminha
  }
  atualizarLista(zumbis, dt);
  ctx.clearRect(0, 0, 800, 600);
  [...zumbis].sort((a, b) => (a.estaVivo() - b.estaVivo()) || a.y - b.y).forEach((z) => z.desenhar(ctx));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

## 8. Aparência e cores

```js
z.definirAparencia({ camisa: 'vinho', calca: 'caqui' });  // parcial; o resto é mantido
z.definirAparencia({ modelo: 'feminino', tom: 1, desgaste: 2 });
z.sortearAparencia({ modelo: 'masculino' });               // novo sorteio, fixando campos
```

* `camisa` / `calca`: id de `CONFIG.aparencia.camisas` / `.calcas` **ou** um hex (`'#7a5c3a'`). Adicione cores editando a configuração.
* `tom`: `-1` (escuro), `0`, `1` (claro). `desgaste`: `0` leve, `1` médio, `2` forte.
* `aparenciaAleatoria(rng, fixar)` e `listaDeCamisas()` / `listaDeCalcas()` estão exportados para menus de personalização.
* Cada combinação gera um atlas (~8–9 MB com todas as animações) **sob demanda e por animação**, guardado em um cache LRU
  (`CONFIG.cache.maxAparencias = 24`). Com muitas combinações distintas na tela, reduza o cache, restrinja as variações
  (ex.: sortear só `camisa` e `calca`, `tom = 0`) ou pré-aqueça com `obterAtlas(aparencia).preAssar()` numa tela de carregamento.

## 9. Usar os PNGs em vez do atlas em tempo de execução (opcional)

Os PNGs de `sprites/` são idênticos aos quadros do atlas, mas **com as cores de referência** (não recoloríveis).
Cada `<id>.json` traz `quadros`, `largura`, `altura`, `pivo`, `fps`, `duracaoDeCadaQuadroMs` e `ordemDosQuadros`.

```js
const img = await carregarImagem('Zumbi_Gordo/sprites/masculino/caminhada/caminhada.png');
const meta = await (await fetch('Zumbi_Gordo/sprites/masculino/caminhada/caminhada.json')).json();
// quadro i:  ctx.drawImage(img, i * meta.largura, 0, meta.largura, meta.altura, -meta.pivo[0], -meta.pivo[1], meta.largura, meta.altura);
```

Para outras cores, gere novos PNGs com `ferramentas/exportar_spritesheets.mjs --camisa=… --calca=…`, ou use o atlas.
A lógica de estados/mortes/fade (`ZumbiGordo`) precisa ser reaproveitada ou reimplementada se você optar só pelos PNGs.

## 10. Configuração (valores centrais em `personagem/configuracao.js`)

| Chave | Significado |
|---|---|
| `quadro` | 160 × 160, pivô (80, 80) |
| `render.escalaJogo` | escala do sprite no jogo (0,45 → torso ≈ 34 unidades) |
| `dimensoes.raioColisao` | círculo de colisão sugerido (16) |
| `movimento.velocidadeCaminhada / velocidadeCorrida / velocidadeGiro` | 34 · 88 unid./s · 3,2 rad/s |
| `resistencia.vidaMaxima / reducaoDeDano / recargaReacaoDano` | 150 · 10 % · 0,45 s |
| `combate.ataque / combate.mordida` | `dano`, `alcance`, `instanteDoImpacto`, `recarga` |
| `animacoes.*` | `quadros`, `fps`, `loop`, `duracoes` por animação |
| `cadaver` | `permanenciaMin/Max` (3–5 s), `desaparecer` (1,6 s) |
| `transicao.fusao` | dissolve entre animações (0,09 s; 0 desliga) |
| `aparencia` | listas de cores, níveis de tom e desgaste |
| `modelos.*` | proporções de torso, cabeça, braços e pernas |

Ajuste os números de combate/velocidade à economia do seu jogo (os valores aqui são relativos: vida ≈ 3× a de um zumbi frágil de 50).

## 11. Regras do personagem (para não quebrar a identidade)

* É um zumbi **comum, grande, lento e resistente**. Não há ataques especiais, projéteis, explosões nem habilidades — não crie nenhum a partir desta base.
* Perspectiva **top-down 90°**: não incline, não aplique rotação 3D; apenas `rotate(direcao)` 2D.
* Não escale de forma não uniforme (as proporções são parte do design).

## 12. Solução de problemas

| Sintoma | Causa provável |
|---|---|
| `Failed to load module` / CORS ao abrir o HTML | abra via servidor HTTP, não `file://` |
| Zumbi "de lado" | seu sistema usa 0 rad = cima; some `-Math.PI/2` ou passe `direcao` ajustada |
| Pequena pausa ao surgir uma aparência nova | o atlas é gerado na 1ª vez; use `preAssar()` |
| Muita memória | reduza `cache.maxAparencias` ou o número de combinações |
| Borrado/serrilhado | ajuste `CONFIG.render.suavizar` e a `escala` (ou `ctx.imageSmoothingQuality`) |
