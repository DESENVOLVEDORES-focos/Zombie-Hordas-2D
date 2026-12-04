# Estrutura de arquivos

```
Zumbi_Comum/
├── index.js                      Ponto de entrada. Reexporta a API pública.
│
├── personagem/                   LÓGICA (nada de interface do visualizador aqui)
│   ├── configuracao.js           TODAS as configurações (tamanho, velocidades, vida, dano,
│   │                             fps das animações, tempo de cadáver, paletas de cores…)
│   ├── estados.js                ESTADO, ANIMACAO, FASE_VIDA e tabela de transições
│   ├── aparencia.js              modelo + cores da camisa/calça, variação tonal, desgaste
│   ├── zumbi_comum.js            classe ZumbiComum (a interface de integração)
│   ├── comportamento.js          perseguir() — comportamento opcional
│   └── lista_zumbis.js           ListaZumbis / atualizarERemoverZumbis() — opcional
│
├── animacoes/                    UMA definição por animação
│   ├── _base.js                  fábrica (junta config + metadados)
│   ├── _ciclo.js                 ciclo de passada compartilhado (caminhada/corrida)
│   ├── caminhada.js   corrida.js   ataque.js   mordida.js   dano.js
│   ├── morte.js                  as 4 mortes: morte_1, morte_2a, morte_2b, morte_3
│   └── indice.js                 ANIMACOES / LISTA_ANIMACOES / obterAnimacao(id)
│
├── sprites/                      DESENHO 2D e SPRITESHEETS
│   ├── primitivas.js             geometria, Pincel (arte/máscaras/sombra), feridas, texturas
│   ├── modelo_pose.js            formato de pose, mesclar/interpolar/espelhar
│   ├── tronco.js                 camisa, gola, pescoço, quadril
│   ├── membros.js                braços, mangas, mãos, pernas, calça, sapatos
│   ├── cabeca.js                 cabeça (vistas topo/rosto/perfil) e cabelo longo
│   ├── desenho_zumbi.js          monta um quadro completo na ordem de camadas
│   ├── atlas.js                  gera/cacheia spritesheets e compõe as cores
│   ├── masculino/<animacao>/     PNGs exportados (ver abaixo)
│   └── feminino/<animacao>/      PNGs exportados
│       └── morte/morte_1|morte_2a|morte_2b|morte_3/
│
├── visualizador/                 PÁGINA INDEPENDENTE
│   ├── index.html   style.css   visualizador.js
│
├── ferramentas/exportar_png.mjs  grava os spritesheets em PNG (opcional)
└── documentacao/                 animacoes.md · estrutura.md · integracao.md
```

## Sobre a pasta `sprites/`

A estrutura sugerida no briefing previa `sprites/<sexo>/<animacao>/` com os quadros. Foi mantida, com
uma adaptação técnica: os quadros são **gerados por código** (Canvas 2D) a partir das poses de
`animacoes/` — não são imagens desenhadas à mão — e por isso o código gerador mora em `sprites/*.js`.
As pastas `masculino/` e `feminino/` guardam a **exportação em PNG exatamente desses spritesheets**.

Cada pasta de animação contém:

| arquivo                | conteúdo                                                                 |
|------------------------|---------------------------------------------------------------------------|
| `spritesheet_arte.png` | quadros lado a lado (pele, cabelo, sapatos, sombra; roupas em cinza)      |
| `mascara_camisa.png`   | máscara (branco) da camisa                                                |
| `mascara_calca.png`    | máscara (branco) da calça                                                 |
| `animacao.json`        | quadros, fps, loop, tamanho do quadro em px, pivô, pixels por unidade     |

## O que é reutilizável e o que deve ser adaptado

| Parte                              | Dependências                | Reutilizar?                                   |
|------------------------------------|-----------------------------|-----------------------------------------------|
| `index.js` + `personagem/` + `animacoes/` + `sprites/*.js` | só Canvas 2D (nenhum framework) | **Sim, a pasta inteira**                       |
| `personagem/configuracao.js`       | —                           | **Adaptar** valores (velocidade, vida, dano…)  |
| `personagem/comportamento.js`, `lista_zumbis.js` | `zumbi_comum.js`  | Opcionais — troque pela IA/lista do seu jogo   |
| `sprites/<sexo>/**.png`            | —                           | Só se seu motor preferir PNG (veja integracao) |
| `visualizador/`                    | `index.js`                  | Ferramenta de teste; não precisa ir para o jogo |
| `ferramentas/exportar_png.mjs`     | `@napi-rs/canvas` (Node)    | Opcional                                       |
