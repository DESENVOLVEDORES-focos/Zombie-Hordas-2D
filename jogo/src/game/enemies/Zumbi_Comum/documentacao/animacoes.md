# Animações do Zumbi Comum

Todas as animações existem para os dois modelos (`masculino`, `feminino`) e são **quadro a quadro**
(cada quadro é uma pose 2D desenhada, sem interpolação em tempo de execução).

* **Perspectiva:** Top-Down 90°. **Orientação:** a frente do personagem aponta para a direita (+x) no
  sprite; o jogo gira o sprite com `angulo` (radianos).
* **Ponto de referência (pivô):** centro do quadro `(0.5, 0.5)` = centro do corpo (entre ombros e
  quadril). Desenhe o sprite centrado na posição (x, y) do personagem.
* **Tamanho do quadro:** 84 u (≈ 210 px) nas animações comuns e 98 u (≈ 245 px) nas mortes
  (1 u ≈ 1 px no jogo com escala 1; o sprite é gerado a 2,5 px/u — `CONFIG.sprites`).
* **Localização:** definição em `animacoes/<arquivo>`; spritesheets em
  `sprites/<sexo>/<animacao>/spritesheet_arte.png` (+ máscaras) e gerados em memória por `sprites/atlas.js`.
* **Ordem dos quadros:** `0, 1, 2, …, n-1` da esquerda para a direita no spritesheet.
* Duração do quadro = `1 / fps`. Valores em `personagem/configuracao.js` → `CONFIG.animacoes`.

## Resumo

| Identificador | Nome                              | Arquivo                  | Quadros | fps | Duração total | Loop | Quadro de impacto |
|---------------|-----------------------------------|--------------------------|:------:|:---:|:-------------:|:----:|:----------------:|
| `caminhada`   | Caminhando                        | `animacoes/caminhada.js` | 8      | 8   | 1,00 s        | sim  | —                |
| `corrida`     | Correndo                          | `animacoes/corrida.js`   | 8      | 14  | 0,57 s        | sim  | —                |
| `ataque`      | Atacando                          | `animacoes/ataque.js`    | 6      | 12  | 0,50 s        | não  | 3                |
| `mordida`     | Mordendo                          | `animacoes/mordida.js`   | 8      | 10  | 0,80 s        | não  | 3                |
| `dano`        | Recebendo dano                    | `animacoes/dano.js`      | 4      | 12  | 0,33 s        | não  | —                |
| `morte_1`     | Morrendo 1 — queda para trás      | `animacoes/morte.js`     | 8      | 11  | 0,73 s        | não  | —                |
| `morte_2a`    | Morrendo 2A — queda p/ esquerda   | `animacoes/morte.js`     | 8      | 11  | 0,73 s        | não  | —                |
| `morte_2b`    | Morrendo 2B — queda p/ direita    | `animacoes/morte.js`     | 8      | 11  | 0,73 s        | não  | —                |
| `morte_3`     | Morrendo 3 — queda para a frente  | `animacoes/morte.js`     | 8      | 11  | 0,73 s        | não  | —                |

## Detalhes

### `caminhada` — Caminhando
* **Quadros:** 0–7 (ciclo completo de dois passos: 0 e 4 = pés lado a lado, 2 = direita à frente, 6 = esquerda à frente).
* **Movimento:** pernas e braços alternados (perna direita à frente = braço esquerdo à frente), torção leve
  do tronco, cabeça balançando atrasada, perna esquerda arrastando um pouco (postura irregular).
* **Início:** `caminhar()` ou estado inicial. **Término:** não termina (loop).
* **Transições:** → `corrida`, `ataque`, `mordida`, `dano`, qualquer morte.
* Velocidade de deslocamento combinada: `CONFIG.movimento.velocidadeCaminhada` (55 u/s).

### `corrida` — Correndo
* **Quadros:** 0–7, passada mais longa, tronco inclinado, braços bombeando, fase de voo.
* **Início:** `correr()`. **Término:** loop. **Transições:** → `caminhada`, `ataque`, `mordida`, `dano`, mortes.
* Velocidade combinada: `CONFIG.movimento.velocidadeCorrida` (115 u/s).

### `ataque` — Atacando
* **Quadros:** 0 preparação · 1 pico (braços erguidos) · 2 golpe · **3 impacto** · 4 continuação · 5 recuperação.
* **Início:** `atacar()` (alvo no alcance). **Término:** ao fim do quadro 5 → volta ao estado anterior
  (caminhando/correndo/parado). **Transições:** → `dano`, qualquer morte (interrompem).
* No quadro 3 dispara `aoImpacto(zumbi, 'ataque', CONFIG.combate.danoAtaque)`.

### `mordida` — Mordendo
* **Quadros:** 0 aproximação · 1 bote · 2 boca aberta · **3 impacto** (mandíbula fecha) · 4–5 sacudida ·
  6 recuo · 7 recuperação. O corpo avança em direção à vítima, as mãos agarram e a cabeça avança.
* **Início:** `morder()`. **Término:** fim do quadro 7 → estado anterior. **Transições:** como `ataque`.
* No quadro 3 dispara `aoImpacto(zumbi, 'mordida', CONFIG.combate.danoMordida)`.

### `dano` — Recebendo dano
* **Quadros:** 0 impacto · 1 pico (tronco recuado, cabeça estala, braços abertos) · 2 recuperação · 3 quase normal.
* **Início:** `receberDano(n)` com vida restante > 0 (reinicia se já estiver em `dano`).
* **Término:** fim do quadro 3 → estado anterior. **Transições:** qualquer estado vivo ou morte.

### Mortes — `morte_1`, `morte_2a`, `morte_2b`, `morte_3`
Quatro identificadores independentes; `iniciarMorte()` sorteia uma delas (uniforme,
`CONFIG.morte.variantes`) ou aceita o identificador desejado.

| id         | Queda            | Posição final (quadro 7)                                       |
|------------|------------------|-----------------------------------------------------------------|
| `morte_1`  | para trás        | de costas, rosto para cima, braços abertos, pernas estendidas  |
| `morte_2a` | para a esquerda  | de lado sobre o lado esquerdo, joelhos dobrados (perfil)       |
| `morte_2b` | para a direita   | espelho da 2A (sobre o lado direito)                           |
| `morte_3`  | para a frente    | de bruços, mãos à frente, solas dos sapatos para cima          |

* **Quadros:** 0 reação ao golpe fatal · 1–4 queda · 5 impacto no chão · 6 acomodação · **7 repouso**.
* O corpo deitado usa vistas próprias (rosto / costas / perfil) — não é o desenho em pé girado.
* **Início:** `iniciarMorte()` (ou `receberDano()` que zera a vida). **Término da animação:** ao fim do quadro 7.
* **Sequência completa (tratada por `ZumbiComum`):**

| Estado          | Duração                                               | O que acontece                                  |
|-----------------|-------------------------------------------------------|-------------------------------------------------|
| `morrendo`      | 0,73 s                                                | animação de queda                               |
| `cadaver`       | aleatória entre 3 e 5 s (`permanenciaMinima/Maxima`)  | quadro 7 fica visível no chão                   |
| `desaparecendo` | 1,8 s (`tempoDesaparecer`)                            | fade de transparência (suave)                   |
| `removido`      | —                                                     | `foiRemovido() === true`; `aoRemover` é chamado; canvas de composição liberado. O jogo deve tirar o objeto da lista. |

* **Transições:** a morte é linear e **não pode ser interrompida** (`morrendo → cadaver → desaparecendo → removido`).

## Aparência consistente

A aparência (modelo, cor da camisa, cor da calça, desgaste, variação tonal) é guardada na instância e é
aplicada a **todos** os quadros de **todas** as animações: trocar de animação nunca muda as roupas.
