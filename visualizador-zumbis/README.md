# Visualizador de Zumbis 2D

Visualizador independente de **26 personagens** de um jogo 2D top-down, com todas as animações,
projéteis, criaturas e efeitos como **assets separados**, código-fonte modular por personagem e
spritesheets PNG + JSON prontos para integração. **Só visual**: não há IA, pathfinding, dano, vida,
combate real nem economia — habilidades e ataques são apenas animações demonstrativas.

## Como abrir o visualizador

| Jeito | Passos |
| --- | --- |
| **Arquivo pronto** | `npm install && npm run build` → abra **`dist/index.html`** (arquivo único, funciona direto no navegador, sem servidor). |
| Desenvolvimento | `npm install && npm run dev` → abra o endereço mostrado (Vite). |

Na tela: **categoria → zumbi** (barra da esquerda) → **animação daquele zumbi** (abas acima do palco; o nome do
personagem aparece no cabeçalho, no palco e na ficha). Animações que não existem aparecem riscadas como **N/A**
e, ao clicar, mostram o motivo. À direita ficam a ficha, a paleta, a lista de animações, os **assets separados**
(clique para ver cada projétil/criatura/efeito isolado) e o botão para baixar o spritesheet. A aba
**“Comparar todos”** mostra os 26 lado a lado (parada / andar / ataque / dano) para conferir a identidade visual.

Controles: reproduzir/pausar (espaço), quadro a quadro (← →), barra de tempo, velocidade, zoom, direção
(0–360°, o sprite nasce virado para **+X / →**), referência 32×32, quadro do sprite e origem.

## Estrutura

```text
├── index.html                 (entrada Vite; o build gera dist/index.html)
├── README.md
├── src/
│   ├── App.tsx                interface do visualizador (React + Tailwind)
│   ├── viewer/
│   │   ├── main.js            motor do palco Canvas 2D, miniaturas, exportação no navegador
│   │   └── viewer.css
│   ├── shared/
│   │   ├── zombieBase.js      ferramentas de desenho, pose, fábricas de animação (idle/walk/attack…)
│   │   ├── assetBase.js       defineAsset + gerador de mancha de sangue
│   │   ├── fx.js              fogo, fumaça, faíscas, raios, explosão paramétrica
│   │   ├── compose.js         monta o quadro (corpo + camadas de assets/props)
│   │   ├── props.js           alvo, torreta, jogador e aliados figurantes (demonstrativos)
│   │   ├── motion.js          trajetória de criaturas liberadas (nunca voltam)
│   │   ├── exporter.js        spritesheet PNG + JSON (navegador e Node)
│   │   └── defineCharacter.js tamanhos de quadro e montagem do personagem
│   └── zombies/
│       ├── categories.js      ordem oficial das categorias e dos 26 personagens
│       ├── registry.js        registro para o visualizador (Vite)
│       ├── base-e-pressao/                      comum, corredor, rastejante, saltador, incendiario, kamikaze
│       ├── controle-e-suporte/
│       │   ├── ataque-a-distancia/              cuspidor, puxador, fungico
│       │   └── suporte-e-invocacao/             parasita, incubador, transportador, curandeiro, inspirador, gritador
│       ├── anti-torreta-e-caos/                 explosivo, cegante, eletrico
│       ├── pesos-pesados/                       punho-de-pedra, tanque, escudo, demolidor, blindado, carregador, carapaca
│       └── boss/                                devorador
├── exports/                   espelha src/zombies (spritesheets PNG + JSON) + _comparativo/lado-a-lado.png
└── tools/                     export.mjs · verify.mjs · preview.mjs · smoke-ssr.mjs · readme-table.mjs
```

Cada pasta de personagem:

```text
<personagem>/
├── index.js          junta tudo: defineCharacter({ id, name, palette, draw, animations, assets… })
├── draw.js           desenho do corpo (Canvas 2D). Frente = +X. draw(ctx, pose, palette)
├── animations.js     animações EXCLUSIVAS deste personagem + `unavailable` (o que não existe e por quê)
├── palette.js        cores
├── manifest.json     gerado por tools/export.mjs (metadados, animações, assets, caminhos)
└── assets/           só as subpastas necessárias
    ├── projectiles/  projéteis (ex.: fire-projectile, acid-spit, acid-lob)
    ├── creatures/    criaturas independentes (parasite-worm, egg, hatchling, critter)
    └── effects/      manchas de sangue, auras, fumaça, explosões, áreas de impacto, etc.
```

Cada asset é um arquivo `assets/<tipo>/<id>.js` com `defineAsset({ cell, origin, animations:{ nome:{ duration, frames, loop, draw(ctx,t,params) } } })`.
Projéteis, criaturas, ovos, **manchas de sangue**, fumaça, auras, áreas de impacto e explosões são **independentes** do corpo.

## Convenções de tamanho e origem

* Unidade = unidade do mundo (o Zumbi Comum ocupa ~32 × 32). **Direção inicial: +X (→, ângulo 0).**
* **Origem = centro do quadro = centro do tronco (0,0)**; a sombra faz parte do quadro. Corpos são exportados sem efeitos.
* Quadros: **normal** 48×48 u → 192×192 px (4 px/u) · **grande** (pesos pesados e Explosivo) 64×64 u → 256×256 px ·
  **boss** (O Devorador) 120×120 u → 360×360 px (3 px/u). Exceções documentadas em cada JSON (`frameClass`).
* Assets têm quadro e origem próprios (`cellUnits`, `originPx`, `pixelsPerUnit` no JSON); a origem do efeito é o ponto onde ele é ancorado
  (boca para a língua/cone de sucção/ondas do grito, ponto de impacto para ondas de choque, centro para auras e manchas).

## Exportações (`exports/`)

`exports/<mesma pasta do código>/<id>.png` + `<id>.json` (corpo) e `assets/<tipo>/<asset>.png|json`.
Linhas = animações (ordem em `animationOrder`), colunas = quadros; o JSON traz nome, ordem dos quadros,
`frameRects`, duração total e por quadro, loop, direção inicial e ponto de origem. Fundo transparente.

```bash
node tools/export.mjs            # regenera tudo (exports/ + manifest.json de cada personagem)
node tools/export.mjs tanque     # só um personagem
node tools/verify.mjs            # conferência final automática (lista, pastas, sangue, silhuetas, execução)
node tools/preview.mjs incubador:special cegante:special --cols=5 --out=.preview/x.png   # quadros do palco em PNG
```

O botão “Baixar spritesheet” da interface gera o mesmo PNG/JSON direto no navegador.

## Integração com um jogo

```js
import comum from './src/zombies/base-e-pressao/comum/index.js';
comum.draw(ctx, { x, y, angle, walk, swing, hitFlash, alive, deathT, spawnT, /* ...campos opcionais */ });   // pose = makePose({...})
const anim = comum.animations.attack;           // { duration, frames, loop, pose(t), scene(t) }
const pose = makePose({ ...anim.pose(0.4), x: 100, y: 80 });
```

`pose(t)` (t = 0..1) devolve os campos de pose; `scene(t)` devolve camadas de assets (projéteis, efeitos, criaturas) com posição, ângulo e `t` próprios.
Ou use só os spritesheets de `exports/`.

## Personagens, animações e assets

<!-- TABELA:INICIO -->
| Categoria | Zumbi · pasta | Animações | Não existem (N/A) | Assets separados |
| --- | --- | --- | --- | --- |
| Base e pressão | **Comum** · `base-e-pressao/comum` | `idle` `walk` `attack` `hurt` `death` | `run` `special` | `blood-stain` (efeito) |
| Base e pressão | **Corredor** · `base-e-pressao/corredor` | `idle` `walk` `run` `attack` `hurt` `death` | `special` | `speed-lines` (efeito), `blood-stain` (efeito) |
| Base e pressão | **Rastejante** · `base-e-pressao/rastejante` | `idle` `walk` `attack` `hurt` `death` | `run` `special` | `blood-stain` (efeito) |
| Base e pressão | **Saltador (Escalador)** · `base-e-pressao/saltador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `landing-dust` (efeito), `blood-stain` (efeito) |
| Base e pressão | **Incendiário** · `base-e-pressao/incendiario` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `fire-projectile` (projétil), `flame-trail` (efeito), `blood-stain` (efeito) |
| Base e pressão | **Kamikaze (Velocista Bomba)** · `base-e-pressao/kamikaze` | `idle` `walk` `run` `hurt` `special` | `attack` `death` | `explosion` (efeito), `blood-stain` (efeito) |
| Ataque à distância e controle | **Cuspidor** · `controle-e-suporte/ataque-a-distancia/cuspidor` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `acid-spit` (projétil), `acid-lob` (projétil), `acid-puddle` (efeito), `blood-stain` (efeito) |
| Ataque à distância e controle | **Puxador (Arremessador)** · `controle-e-suporte/ataque-a-distancia/puxador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `tongue` (efeito), `blood-stain` (efeito) |
| Ataque à distância e controle | **Fúngico** · `controle-e-suporte/ataque-a-distancia/fungico` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `spore-cloud` (efeito), `fungus-growth` (efeito), `blood-stain` (efeito) |
| Suporte e invocação | **Parasita (Ninho)** · `controle-e-suporte/suporte-e-invocacao/parasita` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `parasite-worm` (criatura), `nest-burst` (efeito), `blood-stain` (efeito) |
| Suporte e invocação | **Incubador** · `controle-e-suporte/suporte-e-invocacao/incubador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `egg` (criatura), `hatchling` (criatura), `blood-stain` (efeito) |
| Suporte e invocação | **Transportador** · `controle-e-suporte/suporte-e-invocacao/transportador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `critter` (criatura), `blood-stain` (efeito) |
| Suporte e invocação | **Curandeiro** · `controle-e-suporte/suporte-e-invocacao/curandeiro` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `heal-aura` (efeito), `heal-sparkle` (efeito), `blood-stain` (efeito) |
| Suporte e invocação | **Inspirador** · `controle-e-suporte/suporte-e-invocacao/inspirador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `inspire-aura` (efeito), `fury-mark` (efeito), `blood-stain` (efeito) |
| Suporte e invocação | **Gritador (Raro)** · `controle-e-suporte/suporte-e-invocacao/gritador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `scream-wave` (efeito), `reinforcement-call` (efeito), `blood-stain` (efeito) |
| Anti-torreta e caos | **Explosivo** · `anti-torreta-e-caos/explosivo` | `idle` `walk` `hurt` `special` | `run` `attack` `death` | `volatile-explosion` (efeito), `blood-stain` (efeito) |
| Anti-torreta e caos | **Cegante (Fumaceiro)** · `anti-torreta-e-caos/cegante` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `smoke-cloud` (efeito), `blood-stain` (efeito) |
| Anti-torreta e caos | **Elétrico (EMP)** · `anti-torreta-e-caos/eletrico` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `emp-pulse` (efeito), `electric-arc` (efeito), `blood-stain` (efeito) |
| Pesos pesados | **Punho de Pedra** · `pesos-pesados/punho-de-pedra` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `ground-impact` (efeito), `blood-stain` (efeito) |
| Pesos pesados | **Tanque** · `pesos-pesados/tanque` | `idle` `walk` `attack` `hurt` `death` | `run` `special` | `blood-stain` (efeito) |
| Pesos pesados | **Escudo (Falange)** · `pesos-pesados/escudo` | `idle` `walk` `attack` `shove` `hurt` `death` | `run` `special` | `blood-stain` (efeito) |
| Pesos pesados | **Demolidor (Colosso)** · `pesos-pesados/demolidor` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `slam-shockwave` (efeito), `rubble` (efeito), `blood-stain` (efeito) |
| Pesos pesados | **Blindado (Juggernaut)** · `pesos-pesados/blindado` | `idle` `walk` `attack` `hurt` `death` | `run` `special` | `armor-sparks` (efeito), `blood-stain` (efeito) |
| Pesos pesados | **Carregador (Ariete)** · `pesos-pesados/carregador` | `idle` `walk` `run` `attack` `hurt` `death` `charge-prep` `charge-dash` `charge-impact` `special` | — | `dust-trail` (efeito), `impact-burst` (efeito), `blood-stain` (efeito) |
| Pesos pesados | **Carapaça** · `pesos-pesados/carapaca` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `armor-regrowth` (efeito), `plate-shard` (efeito), `blood-stain` (efeito) |
| Boss | **O Devorador** · `boss/devorador` | `idle` `walk` `attack` `hurt` `death` `special` | `run` | `suction-cone` (efeito), `blood-stain` (efeito) |
<!-- TABELA:FIM -->

### Regras visuais atendidas

* Cada zumbi tem cabeça, rosto, cabelo/silhueta, roupa, proporções e acessórios próprios (compare em **Comparar todos** ou em `exports/_comparativo/lado-a-lado.png`).
* **Mancha de sangue**: todo zumbi deixa uma mancha (asset `blood-stain`, diferente em cada um) que permanece depois que o corpo some.
  Kamikaze e Explosivo não têm `death`: a explosão (`special`) é a animação final e deixa a mancha.
* **Incubador**: ovo (`release` → `hatch`) com eclosão completa (2,2 s, não cíclica) e filhote (`hatchling`) como criatura independente que segue andando/atacando.
* **Parasita / Transportador**: minhocas e criaturas liberadas são personagens pequenos separados que andam e atacam; nenhuma volta ao dono.
* **Cegante**: nuvens de fumaça densas e opacas ocultam os zumbis que passam atrás.
* **Devorador**: cone de sucção entre alvo e boca; projéteis de outros personagens (fogo e ácido) também são sugados.
* Núcleo, Guardião e Soberano **não** existem; nenhum personagem além dos 26 da lista.
