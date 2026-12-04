# Zumbi Comum — personagem 2D Top-Down + Visualizador de Animações

Inimigo básico e equilibrado para um jogo de zumbis 2D. Vista **Top-Down 90° absoluto** (câmera
exatamente acima do personagem), desenhado em **2D de verdade** com **Canvas 2D** — sem modelos,
malhas, rigs ou renders 3D. Dois modelos (masculino e feminino), roupas recoloríveis, nove animações
e um visualizador para testá-las.

```
Zumbi_Comum/
├── README.md                 ← você está aqui
├── index.js                  ← ponto de entrada do módulo (importe tudo daqui)
├── personagem/               ← lógica do personagem (API de integração)
├── animacoes/                ← definição de cada animação (quadros, fps, poses)
├── sprites/                  ← desenho 2D, gerador de spritesheets e PNGs exportados
├── visualizador/             ← página independente "Visualizador de Animações — Zumbi Comum"
├── ferramentas/              ← exportador opcional de PNG
└── documentacao/             ← animacoes.md · estrutura.md · integracao.md
```

## Como executar o visualizador

O código usa módulos ES (`import`), então precisa ser servido por HTTP (abrir o arquivo com
`file://` é bloqueado pelos navegadores). Qualquer servidor estático serve:

```bash
# dentro da pasta Zumbi_Comum
npx serve .                       # ou:  python3 -m http.server 8080
# abra  http://localhost:3000/visualizador/   (ou http://localhost:8080/visualizador/)
```

Não há dependências, build ou caminhos absolutos: copie a pasta `Zumbi_Comum/` para qualquer lugar.

### Neste projeto (Vite + React)
O mesmo visualizador está embutido na página inicial:

```bash
npm run dev      # desenvolvimento
npm run build    # gera dist/index.html (arquivo único, abre direto no navegador)
```

## O que o visualizador faz

* Canvas 2D centralizado sobre fundo neutro (cinza com grade discreta).
* Seleção de animação: caminhando, correndo, atacando, mordendo, recebendo dano, morrendo 1 / 2A / 2B / 3
  e **morte aleatória** (sorteio como no jogo).
* **Reproduzir / Pausar / Reiniciar**, passo de quadro (◀ ▶) e controle de **velocidade** (0,1× a 3×).
* Modelos **masculino** e **feminino**.
* **Camisa** (26 cores) e **calça** (18 cores) escolhidas separadamente, “sortear combinação”,
  “novo tom” (variação tonal) e controle de **desgaste** das roupas.
* Direção (0–359°) e zoom — somente para observar.
* Nas mortes mostra o ciclo inteiro: **queda → corpo no chão (3–5 s) → desaparecimento gradual →
  removido da lista de objetos ativos**, com barras de progresso.
* Atalhos: `Espaço` reproduz/pausa · `←` `→` quadro a quadro · `R` reinicia.

O visualizador **não** tem ferramentas de desenho/edição/linha do tempo e **não** possui animações
próprias: ele instancia a mesma classe `ZumbiComum` usada no jogo e desenha com o mesmo
spritesheet/sistema de animação (`personagem/zumbi_comum.js` + `sprites/atlas.js`).

## Uso rápido no jogo

```js
import { ZumbiComum } from './Zumbi_Comum/index.js';

const z = new ZumbiComum({ x: 300, y: 200, sexo: 'feminino' }); // aparência sorteada
function quadro(dt) {            // dt em segundos
  z.atualizar(dt);
  z.desenhar(ctx);               // ctx = canvas.getContext('2d')
}
```

Guia completo: [`documentacao/integracao.md`](documentacao/integracao.md).

## Como o personagem é feito (resumo)

1. **Poses 2D por quadro** (`animacoes/*.js`): posições de ombros, quadril, cabeça, mãos e pés vistos de
   cima, desenhadas quadro a quadro.
2. **Desenho orgânico** (`sprites/*.js`): contornos afilados para braços e pernas, mãos com dedos,
   sapatos com sola e cadarço, cabeça com cabelo/orelhas/nariz, camisa com gola, costuras, dobras,
   rasgos e sangue; pele deteriorada (manchas, veias, feridas); sombras e volume desenhados em 2D.
   O corpo deitado nas mortes tem **vistas próprias** (rosto, costas, perfil), não é o desenho em pé “girado”.
3. **Spritesheets** gerados em Canvas 2D (arte + máscara de camisa + máscara de calça) e guardados em cache.
4. **Cores das roupas**: o desenho das roupas é único (em tons de cinza); a cor é aplicada em tempo de
   execução com `multiply` dentro das máscaras — qualquer combinação, sem desenhar de novo.

## Exportar os sprites como PNG (opcional)

`sprites/<sexo>/<animacao>/` já contém os spritesheets PNG (com transparência) gerados por
`ferramentas/exportar_png.mjs`. Para regenerar: `npm i @napi-rs/canvas` e
`node ferramentas/exportar_png.mjs`. O jogo **não** precisa desses arquivos.
