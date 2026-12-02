# Estrutura de arquivos

```
Zumbi_Gordo/
├── README.md                    como executar, visão geral
├── index.js                     ponto de entrada: reexporta a API pública
│
├── personagem/                  LÓGICA do personagem (sem interface, sem DOM)
│   ├── configuracao.js          ★ TODAS as configurações (dimensões, velocidades, vida, dano, fps, cadáver, cores)
│   ├── aparencia.js             modelo + cor da camisa + cor da calça + tom + desgaste; sorteio; paletas
│   ├── estados.js               estados e transições permitidas
│   └── zumbi_gordo.js           classe ZumbiGordo (estado, animação, vida, morte, desenho) + atualizarLista()
│
├── desenho/                     ARTE 2D em Canvas 2D (puro, sem DOM)
│   ├── utilitarios.js           cores (HSL), curvas suaves, sombreamento cel, interpolação
│   ├── poses.js                 modelo de pose, interpolação entre poses-chave, espelhamento
│   ├── partes.js                torso/barriga, camisa, braços, mãos, pernas/calça, sapatos, cabeça/cabelo
│   ├── contexto.js              paletas + detalhes (manchas, feridas, rasgos) de UMA aparência
│   └── zumbi.js                 compõe um quadro (ordem de pintura) a partir de uma pose
│
├── animacoes/                   UMA definição por animação (identificador, quadros, fps, poses)
│   ├── caminhada.js  corrida.js  ataque.js  mordida.js  dano.js
│   ├── morte.js                 morte_1_tras · morte_2a_esquerda · morte_2b_direita · morte_3_frente
│   ├── indice.js                ANIMACOES (única fonte da verdade, usada pelo jogo e pelo visualizador)
│   └── _comum.js                auxiliares
│
├── sprites/
│   ├── atlas.js                 gera/guarda em cache as folhas de sprites de cada aparência (Canvas 2D)
│   ├── masculino/               PNGs exportados (aparência de referência)
│   │   ├── caminhada/  corrida/  ataque/  mordida/  dano/  morte/
│   │   │     └── <id>.png · <id>.json · quadros/<id>_NN.png
│   └── feminino/                (mesma organização)
│
├── visualizador/                Visualizador de Animações (interface separada)
│   ├── index.html  style.css  visualizador.js  visualizador.d.ts
│
├── ferramentas/                 scripts Node de apoio (opcionais)
│   ├── exportar_spritesheets.mjs   gera os PNGs de sprites/
│   ├── pre_visualizar.mjs          folha de contato PNG para inspeção
│   └── teste_ciclo_de_vida.mjs     teste de fumaça (estados, morte, fade, remoção)
│
└── documentacao/
    ├── animacoes.md  estrutura.md  integracao.md
```

## Responsabilidades e dependências

```
index.js ─► personagem/zumbi_gordo.js ─► sprites/atlas.js ─► desenho/*  ─► personagem/configuracao.js
                         │                      └───────────► animacoes/*
                         └─► personagem/{estados,aparencia,configuracao}.js

visualizador/visualizador.js ─► index.js        (a lógica NUNCA depende do visualizador)
```

* `personagem/` + `animacoes/` + `desenho/` + `sprites/atlas.js` não usam `document`, `window` nem frameworks. A única exceção é o criador
  de canvas padrão do atlas (`document.createElement('canvas')`), substituível por `definirFabricaDeCanvas(fn)` (ex.: `OffscreenCanvas`, Node).
* `visualizador/` é a **única** parte com interface/DOM. Pode ser apagada sem afetar o personagem.
* Nada usa caminhos absolutos: todos os imports são relativos (`./`, `../`). A pasta pode ser copiada para qualquer projeto.

## O que reutilizar e o que adaptar

| Parte | Reutilizar | Adaptar no jogo principal |
|---|---|---|
| `personagem/configuracao.js` | sim, copie e ajuste valores | `escalaJogo`, velocidades, vida, dano, raio de colisão conforme a escala/economia do jogo |
| `personagem/zumbi_gordo.js` | sim (API pronta) | IA (quando caminhar/correr/atacar), aplicação de dano ao jogador no callback `aoImpacto`, colisão |
| `animacoes/`, `desenho/`, `sprites/atlas.js` | sim, sem alterações | – |
| PNGs em `sprites/` | opcional (se o jogo preferir carregar imagens) | recolorir exige o atlas em tempo de execução |
| `visualizador/` | só para testes | descartar na integração |
| `ferramentas/` | só em desenvolvimento | – |

## Onde mexer para…

| Quero… | Arquivo |
|---|---|
| mudar velocidade, vida, dano, tempo do cadáver, fps, duração dos quadros | `personagem/configuracao.js` |
| adicionar/remover cores de camisa ou calça | `CONFIG.aparencia.camisas` / `.calcas` |
| ajustar uma pose de um quadro | `animacoes/<animacao>.js` |
| mudar o desenho (formas, dobras, detalhes) | `desenho/partes.js` |
| mudar proporções do corpo (largura, barriga, braços, cabeça) | `CONFIG.modelos.<modelo>` |
