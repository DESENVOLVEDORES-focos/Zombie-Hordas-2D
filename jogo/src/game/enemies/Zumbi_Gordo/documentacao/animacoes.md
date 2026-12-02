# Animações do Zumbi Gordo

Todas as animações são **spritesheets horizontais PNG com transparência** (quadro 160 × 160 px) geradas pelo mesmo
código de desenho usado em tempo de execução. Valores abaixo vêm de `personagem/configuracao.js` (fonte única).

## Convenções comuns

* **Ponto de referência (pivô):** `(80, 80)` dentro do quadro = **centro do corpo** (centro do torso). Posicione o sprite
  no mundo com `translate(x, y)` e desenhe a imagem em `(-80, -80)` (a classe já faz isso).
* **Direção:** o personagem é desenhado **olhando para a direita (+X)**. Para apontar para um ângulo `θ`, use
  `ctx.rotate(θ)`. Direções "esquerda/direita" das mortes são relativas ao personagem (esquerda = lado esquerdo dele = −Y quando olha para +X).
* **Perspectiva:** top-down 90° em todos os quadros. Aparência (modelo, cores, desgaste) é idêntica em todas as animações.
* **Ordem dos quadros:** crescente, `0 … N-1`, da esquerda para a direita na folha (`quadros/<id>_00.png … `).
* **Tempo de cada quadro:** `duracoes[i] / fps` segundos. Quadros "pesados" (pisada, impacto) duram mais.
* **Escala sugerida no jogo:** `CONFIG.render.escalaJogo = 0.45` (torso ≈ 34 unidades de largura).
* **Arquivos:** `sprites/<modelo>/<pasta>/<id>.png` (+ `<id>.json` com metadados e `quadros/` com PNGs individuais),
  onde `<modelo>` = `masculino` | `feminino`. Código de cada animação: `animacoes/<arquivo>.js`.
  Os PNGs exportados usam a aparência de referência (camisa azul acinzentada, calça jeans escura, desgaste médio);
  para outras cores use o atlas em tempo de execução ou rode `ferramentas/exportar_spritesheets.mjs --camisa=… --calca=…`.

## Tabela geral

| Identificador | Nome | Quadros | fps | Duração total | Loop | Código |
|---|---|---:|---:|---:|:--:|---|
| `caminhada` | Caminhando | 8 | 8 | 1,07 s | sim | `animacoes/caminhada.js` |
| `corrida` | Correndo | 8 | 12 | 0,70 s | sim | `animacoes/corrida.js` |
| `ataque` | Atacando | 8 | 10 | 0,99 s | não | `animacoes/ataque.js` |
| `mordida` | Mordendo | 8 | 10 | 0,83 s | não | `animacoes/mordida.js` |
| `dano` | Recebendo dano | 6 | 12 | 0,59 s | não | `animacoes/dano.js` |
| `morte_1_tras` | Morrendo 1 — queda para trás | 12 | 10 | 1,37 s | não | `animacoes/morte.js` |
| `morte_2a_esquerda` | Morrendo 2A — queda para a esquerda | 12 | 10 | 1,37 s | não | `animacoes/morte.js` |
| `morte_2b_direita` | Morrendo 2B — queda para a direita | 12 | 10 | 1,37 s | não | `animacoes/morte.js` |
| `morte_3_frente` | Morrendo 3 — queda para a frente | 12 | 10 | 1,37 s | não | `animacoes/morte.js` |

---

## `caminhada` — Caminhando
* **Arquivos:** `sprites/{masculino,feminino}/caminhada/caminhada.png` (1280 × 160) · quadros em `…/caminhada/quadros/caminhada_00…07.png`
* **Quadros:** 8 · **Ordem:** 0→7 · **Taxa:** 8 fps · **Duração de cada quadro (ms):** `125, 113, 175, 125, 125, 113, 175, 125`
* **Conteúdo:** ciclo de 2 passos. Os pés "pisam" nos quadros **2 e 6** (mantidos mais tempo = passo pesado); tronco balança de lado, barriga balança com atraso, cabeça acompanha com folga, braços estendidos oscilam.
* **Início:** `caminhar()` (estado CAMINHANDO). **Término:** nenhum (loop) — até outro comando.
* **Parado:** o estado PARADO congela o **quadro 0** desta animação.
* **Transições:** → `corrida` (mantém a fase do passo), `ataque`, `mordida`, `dano`, `morte_*`, PARADO.

## `corrida` — Correndo
* **Arquivos:** `sprites/{masculino,feminino}/corrida/corrida.png` (1280 × 160) · `…/corrida/quadros/corrida_00…07.png`
* **Quadros:** 8 · **Ordem:** 0→7 · **Taxa:** 12 fps · **Duração (ms):** `83, 83, 100, 83, 83, 83, 100, 83`
* **Conteúdo:** tronco projetado para a frente, passada assimétrica (esquerda mais longa), braços balançando sem coordenação, boca aberta rosnando, balanço intenso de barriga/cabeça.
* **Início:** `correr()`. **Término:** loop. **Transições:** → `caminhada`, `ataque`, `mordida`, `dano`, `morte_*`, PARADO.

## `ataque` — Atacando
* **Arquivos:** `sprites/{masculino,feminino}/ataque/ataque.png` (1280 × 160) · `…/ataque/quadros/ataque_00…07.png`
* **Quadros:** 8 · **Ordem:** 0→7 · **Taxa:** 10 fps · **Duração (ms):** `100, 130, 160, 60, 180, 140, 120, 100`
* **Conteúdo:** arma o golpe recuando o tronco e levando os braços para trás (1-2, segurados), desce rápido (3), **impacto no quadro 4** (~50 % da animação, `quadroDeImpacto`), peso do golpe (5), recupera (6-7).
* **Início:** `atacar()` (respeita recarga `combate.ataque.recarga`). **Término:** ao fim do quadro 7 volta ao estado anterior (caminhando / correndo / parado).
* **Evento:** callback `aoImpacto({tipo:'ataque', dano, alcance})` dispara ao entrar no quadro 4.
* **Transições:** → `dano` (interrompe se `resistencia.danoInterrompeAtaque`), `morte_*`; ao terminar → `caminhada` / `corrida` / PARADO.

## `mordida` — Mordendo
* **Arquivos:** `sprites/{masculino,feminino}/mordida/mordida.png` (1280 × 160) · `…/mordida/quadros/mordida_00…07.png`
* **Quadros:** 8 · **Ordem:** 0→7 · **Taxa:** 10 fps · **Duração (ms):** `100, 110, 80, 100, 160, 80, 80, 120`
* **Conteúdo:** o corpo avança sobre a vítima: braços agarram (1-2), a cabeça investe com a mandíbula aberta (2-3), **fecha a mordida no quadro 4 (impacto)**, sacode de lado a lado (5) e recua (6-7).
* **Início:** `morder()`. **Término:** fim do quadro 7 → estado anterior. **Evento:** `aoImpacto({tipo:'mordida', …})` no quadro 4.
* **Transições:** iguais às do `ataque`.

## `dano` — Recebendo dano
* **Arquivos:** `sprites/{masculino,feminino}/dano/dano.png` (960 × 160) · `…/dano/quadros/dano_00…05.png`
* **Quadros:** 6 · **Ordem:** 0→5 · **Taxa:** 12 fps · **Duração (ms):** `58, 83, 100, 108, 117, 125`
* **Conteúdo:** corpo empurrado poucos pixels para trás (peso), barriga comprime e balança, cabeça jogada para trás, braços se abrem, pés se firmam; retorno lento à postura.
* **Início:** `receberDano(valor)` se a vida não zerar e a recarga (`recargaReacaoDano` = 0,45 s) permitir. **Término:** fim do quadro 5 → estado anterior.
* **Transições:** → `morte_*` (se a vida zerar), `caminhada`, `corrida`, `ataque`, `mordida`, PARADO.

## Mortes — `morte_1_tras`, `morte_2a_esquerda`, `morte_2b_direita`, `morte_3_frente`
* **Arquivos:** `sprites/{masculino,feminino}/morte/<id>.png` (1920 × 160) · `…/morte/quadros/<id>_00…11.png`
* **Quadros:** 12 · **Ordem:** 0→11 · **Taxa:** 10 fps · **Duração (ms):** `100, 100, 120, 100, 90, 80, 80, 100, 120, 140, 160, 180` (total 1,37 s)
* **Estrutura:** tropeço (0-2) · queda (3-6) · impacto com balanço da barriga (7) · acomodação (8-11). O quadro 11 é mantido durante todo o período do cadáver.

| Id | Queda | Pose final (vista de cima) |
|---|---|---|
| `morte_1_tras` | para trás | de costas, **rosto visível**, cabeça atrás (−X), pernas à frente, braços abertos |
| `morte_2a_esquerda` | para a esquerda | de lado sobre o lado esquerdo, cabeça em −Y (perfil), joelhos dobrados, braço direito sobre o corpo |
| `morte_2b_direita` | para a direita | espelho **desenhado** da 2A (esquerda↔direita trocados, luz mantida) |
| `morte_3_frente` | para a frente | de bruços, **nuca** visível, cabeça à frente (+X), pernas atrás, braços à frente |

* **Início:** `morrer()` (sorteia uma das 4 com `rng`) ou `morrer('morte_2a_esquerda')` / `receberDano()` com vida ≤ 0.
* **Término e ciclo completo:**
  1. **MORRENDO** — toca os 12 quadros (1,37 s);
  2. **CADAVER** — mantém o quadro 11 por um tempo sorteado entre `cadaver.permanenciaMin` e `permanenciaMax` (**3,0 a 5,0 s**);
  3. **DESAPARECENDO** — `alfa` cai de 1 a 0 em `cadaver.desaparecer` (**1,6 s**);
  4. **REMOVIDO** — `foiRemovido() === true`; `aoRemover(z)` é chamado e `atualizarLista()` retira o objeto da lista.
* **Transições:** nenhuma para estados vivos (somente `reviver()`, usado pelo visualizador/pool de objetos).

---

## Modelo de pose (como cada quadro é definido)

Cada quadro é uma **pose** (`desenho/poses.js`): transformação e volume do torso, posição/rotação/vista da cabeça
(`sup`, `rosto`, `nuca`, `perfil`), ângulos dos braços (braço, antebraço, abertura da mão), posição dos pés e vistas da camisa
(`sup`, `peito`, `costas`, `lado`). `desenho/zumbi.js` converte a pose em pixels (sombras → pernas → braços por baixo → barriga e camisa →
braços → cabeça). Isso são **desenhos 2D de partes** (formas orgânicas), não um rig 3D: as partes não têm profundidade, só ordem de pintura.
As animações de caminhada/corrida são geradas por fórmulas de ciclo; ataque, mordida, dano e mortes são poses-chave escritas à mão e interpoladas.
