# Zumbi Gordo — personagem 2D top-down + Visualizador de Animações

Inimigo comum de grande porte para um jogo de zumbis 2D. **Vista TOP-DOWN 90° absoluta (de cima)**,
arte 100 % 2D desenhada em **Canvas 2D** (nenhum modelo, malha ou rig 3D), modelos **masculino** e **feminino**,
variações de **cor/desgaste das roupas** e 9 animações (caminhar, correr, atacar, morder, dano e 4 mortes).

> Este diretório é **autossuficiente**: não depende de nenhuma estrutura do jogo principal. Para integrar, leia
> [`documentacao/integracao.md`](documentacao/integracao.md).

## Como executar

### A) Neste projeto (Vite + React)
O `index.html` da raiz do projeto hospeda o visualizador.

```bash
npm install
npm run dev      # abre o Visualizador de Animações com recarga automática
npm run build    # gera dist/index.html (arquivo único, com tudo embutido)
```

### B) Independente (HTML + JS puros, sem build)
O código usa **módulos ES**, que os navegadores só carregam via `http://` (não via `file://`).
Sirva a pasta `Zumbi_Gordo/` com qualquer servidor estático e abra `/visualizador/`:

```bash
cd Zumbi_Gordo
npx serve .                 # ou:  python -m http.server 8080
# abra  http://localhost:3000/visualizador/   (serve)   ou   http://localhost:8080/visualizador/
```

Nenhum pacote é necessário em tempo de execução. As cores, o desenho e as animações são gerados pelo Canvas 2D ao carregar.

### C) Ferramentas de desenvolvimento (Node, opcionais)
Precisam de `@napi-rs/canvas` (já está em `devDependencies` deste projeto).

```bash
# Regenera os PNGs (folhas + quadros) em sprites/
node Zumbi_Gordo/ferramentas/exportar_spritesheets.mjs [--camisa=vinho --calca=caqui --desgaste=2 --modelo=feminino]

# Folha de contato para inspecionar quadros sem navegador
node Zumbi_Gordo/ferramentas/pre_visualizar.mjs masculino caminhada,corrida 1.2 saida.png

# Teste de fumaça do ciclo de vida (estados, morte, cadáver, fade, remoção)
node Zumbi_Gordo/ferramentas/teste_ciclo_de_vida.mjs
```

## O Visualizador de Animações

Página independente (`visualizador/index.html`) com **canvas 2D centralizado**, fundo neutro e:

| Controle | Função |
|---|---|
| Lista de animações | caminhada, corrida, ataque, mordida, dano, morte 1 / 2A / 2B / 3 e "morte aleatória" |
| Reproduzir / Pausar / Reiniciar | também `Espaço` e `R`; `←` `→` avançam quadro com a animação pausada |
| Velocidade | 0,1× a 2× (afeta também o tempo do cadáver e do fade) |
| Modelo | Masculino / Feminino |
| Camisa e Calça | grades de cores independentes (19 camisas × 16 calças) + tonalidade + desgaste + "sortear" |
| Direção, zoom, guias | gira o corpo (0–359°), amplia, mostra pivô/direção/círculo de colisão |

As animações de **morte** mostram o ciclo completo: queda → cadáver no chão (3–5 s) → desaparecimento com
transparência → removido da lista de objetos ativos (com opção de repetir automaticamente).

**O visualizador não tem sprites ou animações próprias.** Ele instancia a mesma classe `ZumbiGordo`
(`personagem/zumbi_gordo.js`), usa o mesmo atlas (`sprites/atlas.js`) e as mesmas animações (`animacoes/`) que o jogo.

## Uso rápido no seu jogo

```js
import { criarZumbiGordo, atualizarLista } from './Zumbi_Gordo/index.js';

const zumbis = [criarZumbiGordo({ x: 300, y: 200 })];   // aparência aleatória

function loop(dt) {                  // dt em segundos
  atualizarLista(zumbis, dt);        // atualiza e remove cadáveres já desaparecidos
  for (const z of zumbis) z.desenhar(ctx);
}

zumbis[0].caminhar();                // .correr() .atacar() .morder() .receberDano(40) .morrer()
zumbis[0].olharPara(jogador.x, jogador.y);
```

## Estrutura (resumo)

```
Zumbi_Gordo/
├── index.js                  ponto de entrada (reexporta a API)
├── personagem/               configuracao.js · aparencia.js · estados.js · zumbi_gordo.js
├── desenho/                  Canvas 2D: utilitarios · poses · partes (corpo) · zumbi (compõe o quadro) · contexto
├── animacoes/                caminhada · corrida · ataque · mordida · dano · morte · indice
├── sprites/                  atlas.js (gera/guarda os quadros)  +  PNGs exportados masculino/ e feminino/
├── visualizador/             index.html · style.css · visualizador.js
├── ferramentas/              exportação de PNG, folha de contato, teste de ciclo de vida (Node)
└── documentacao/             animacoes.md · estrutura.md · integracao.md
```

Detalhes em [`documentacao/estrutura.md`](documentacao/estrutura.md).

## Como a arte é feita (resumo)

* **2D de verdade**: cada quadro é pintado com formas orgânicas (curvas Catmull-Rom), contorno, sombreamento "cel"
  (faixa de luz e de sombra desenhadas), dobras, costuras, pele infectada (feridas, veias, manchas) e sombras de contato 2D.
* **Quadro a quadro**: cada quadro de cada animação é uma *pose própria* (dados em `animacoes/*.js`); o conjunto vira uma
  folha horizontal de sprites (160 × 160 px, fundo transparente, pivô em 80,80).
* **Cores das roupas**: o desenho da camisa e da calça é **o mesmo** para qualquer cor — só a paleta muda
  (`personagem/aparencia.js` deriva luz/sombra/contorno/costura a partir de uma cor base). Camisa e calça são
  escolhidas independentemente; tonalidade (3 níveis) e desgaste (3 níveis) completam as variações.
  Manchas, rasgos e feridas usam semente fixa, então a roupa é **idêntica em todas as animações**.
* **Perspectiva**: câmera exatamente acima do personagem. Em pé vemos cabeça, ombros/mangas, barriga e pontas dos pés;
  caído, vemos o corpo de costas (face visível), de bruços (nuca), ou de lado (perfil).
