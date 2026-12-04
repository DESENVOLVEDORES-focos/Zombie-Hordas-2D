# Guia de integração (para quem vai colocar o Zumbi Comum no jogo)

Não presume nada sobre a estrutura do seu jogo. O módulo só precisa de **Canvas 2D** e de
**módulos ES**. Não há dependências, bundler ou caminhos locais.

## 1. Importar

```js
import { ZumbiComum, ESTADO, ANIMACAO, CONFIG } from './Zumbi_Comum/index.js';
```
* Com bundler (Vite, webpack…): importe normalmente.
* Sem bundler: use `<script type="module">` e sirva por HTTP.
* TypeScript: o código é JavaScript; declare o módulo (`declare module '*/index.js';`) ou use `allowJs`.

## 2. Criar, atualizar e desenhar

```js
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const zumbis = [];
zumbis.push(new ZumbiComum({
  x: 300, y: 200,
  angulo: 0,                 // radianos; 0 = olhando para a direita da tela
  sexo: 'masculino',         // omitido = sorteia
  // aparencia: { camisa: 'azul_marinho', calca: 'caqui', desgaste: 0.5 }  // omitido = sorteia
  aoImpacto: (z, tipo, dano) => { /* 'ataque' | 'mordida' — aplique o dano no jogador */ },
  aoRemover: (z) => { /* opcional */ },
}));

let ultimo = performance.now();
function loop(agora) {
  const dt = Math.min(0.05, (agora - ultimo) / 1000);   // segundos
  ultimo = agora;

  for (const z of zumbis) z.atualizar(dt);
  // remove os que terminaram a sequência de morte (evita acúmulo de objetos)
  for (let i = zumbis.length - 1; i >= 0; i--) if (zumbis[i].foiRemovido()) zumbis.splice(i, 1);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const z of zumbis) if (!z.estaVivo()) z.desenhar(ctx);   // cadáveres por baixo
  for (const z of zumbis) if (z.estaVivo()) z.desenhar(ctx);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```
Atalho: `ListaZumbis` (`criar`, `atualizar(dt)`, `desenhar(ctx)`) já faz a remoção automática.

Se o seu canvas usa transformação de câmera, aplique-a antes de chamar `desenhar(ctx)`:
o personagem é desenhado em coordenadas de mundo `(x, y)`. Escala extra: `z.escala = 1.2` ou
`CONFIG.dimensoes.escalaJogo` (editar em `configuracao.js`).

## 3. API (todos os métodos de `ZumbiComum`)

| Necessidade                      | Chamada                                                                 |
|----------------------------------|--------------------------------------------------------------------------|
| **Criar instância**              | `new ZumbiComum({ x, y, angulo, sexo, aparencia, escala, estado, … })`    |
| **Atualizar estado**             | `z.atualizar(dt)` (dt em segundos, 1× por quadro do jogo)                |
| **Reproduzir animação**          | `z.reproduzirAnimacao(ANIMACAO.ATAQUE)` · atalhos: `caminhar()`, `correr()`, `parar()`, `atacar()`, `morder()` |
| **Alterar direção**              | `z.definirDirecao(rad)` · `z.olharPara(x, y)`                             |
| **Atualizar posição**            | `z.definirPosicao(x, y)` · `z.mover(dx, dy)`                              |
| **Selecionar aparência**         | `z.definirAparencia({ camisa, calca, desgaste, semente })` · `z.definirSexo('feminino')` · `z.sortearAparencia()` |
| **Desenhar**                     | `z.desenhar(ctx)`                                                        |
| **Sequência de morte**           | `z.iniciarMorte()` (sorteia entre as 4) · `z.iniciarMorte('morte_2a')` · `z.receberDano(n)` |
| **Consultar vida**               | `z.estaVivo()` · `z.estaMorrendo()` · `z.foiRemovido()` · `z.faseDeVida()` (`'vivo' \| 'morrendo' \| 'removido'`) |
| Outros                           | `z.estado`, `z.vida`, `z.quadro`, `z.obterInfo()`, `z.velocidadeAtual()`, `z.definirVelocidadeAnimacao(v)`, `z.pausar()/retomar()`, `z.perseguir(alvo, dt, {correr})` |

`camisa` / `calca` aceitam **id da paleta** (`'azul_marinho'`), **índice** ou **cor `'#rrggbb'`**
(paletas em `CONFIG.variacoes`). Cada peça é sorteada de forma independente quando omitida.

### Estados (`ESTADO`)
`parado · caminhando · correndo · atacando · mordendo · dano · morrendo · cadaver · desaparecendo · removido`
(tabela de transições em `personagem/estados.js`).

* Pedidos de locomoção (`caminhar()`, `correr()`, `parar()`) feitos **durante** ataque/mordida/dano **não
  interrompem** a ação: definem para onde o zumbi volta ao terminar. Use
  `z.definirEstado(ESTADO.X, { forcar: true })` para forçar.
* `receberDano(n)` interrompe qualquer ação com a animação `dano`; com vida 0 inicia a morte.

## 4. Morte e remoção

```js
z.iniciarMorte();                 // 1 das 4 quedas, sorteada
// estados:  morrendo (0,7 s) → cadaver (3–5 s no chão) → desaparecendo (fade) → removido
if (z.foiRemovido()) lista.splice(lista.indexOf(z), 1);
```
Tempos em `CONFIG.morte` (`permanenciaMinima`, `permanenciaMaxima`, `tempoDesaparecer`).
Na remoção, o canvas interno de composição é liberado (`destruir()`).

## 5. Dano, velocidade e alcance (somente números)

Em `CONFIG`: `movimento.velocidadeCaminhada` (55), `velocidadeCorrida` (115), `combate.resistencia` (100),
`danoAtaque` (10), `danoMordida` (16), `alcanceAtaque` (24), `alcanceMordida` (18),
`dimensoes.raioColisao` (11). O módulo **não** faz colisão nem aplica dano: o jogo decide em `aoImpacto`.
`perseguir()` é opcional (gira, anda/corre e ataca ao alcance) — substitua pela IA do seu jogo se preferir.

## 6. Como as cores funcionam (importante para quem quer entender)

Cada spritesheet tem 3 camadas: `arte` (roupas em tons de cinza), `camisa` (máscara) e `calca` (máscara).
`comporQuadro()` copia a arte e aplica a cor da roupa com `globalCompositeOperation = 'multiply'`
restrita à máscara. Cada zumbi mantém **um** canvas pequeno (um quadro) e só recompõe quando o
quadro ou a aparência muda. Nada é redesenhado por combinação de cores.

## 7. Usando os PNGs em vez do gerador (opcional)

`sprites/<sexo>/<animacao>/` tem `spritesheet_arte.png`, `mascara_camisa.png`, `mascara_calca.png`
e `animacao.json` (quadros, fps, tamanho do quadro, pivô, pixels por unidade). Para colorir:

```js
// quadro i, tamanho L (animacao.json → larguraQuadroPx)
tmp.fillStyle = corCamisa; tmp.fillRect(0,0,L,L);
tmp.globalCompositeOperation = 'destination-in';
tmp.drawImage(mascaraCamisa, i*L, 0, L, L, 0, 0, L, L);      // cor recortada pela máscara
saida.drawImage(arte, i*L, 0, L, L, 0, 0, L, L);             // arte
saida.globalCompositeOperation = 'multiply';
saida.drawImage(tmp.canvas, 0, 0);                           // cor multiplicada sobre a arte
// repita para a calça e volte para 'source-over'
```
Desenhe o resultado centrado em `(x, y)`, girado por `angulo`, com escala `1 / pixelsPorUnidade`.

## 8. Checklist de integração

1. Copiar a pasta `Zumbi_Comum/` (o `visualizador/` e `ferramentas/` são opcionais).
2. Ajustar `personagem/configuracao.js` ao seu jogo (velocidades, vida, dano, escala).
3. Criar zumbis, chamar `atualizar(dt)` e `desenhar(ctx)` todo quadro.
4. Implementar `aoImpacto` para aplicar dano ao jogador.
5. Chamar `receberDano(n)` quando o zumbi for atingido; remover da lista quando `foiRemovido()`.
6. (Opcional) `precarregarAtlas()` na tela de carregamento para gerar todos os sprites antes do 1º uso
   (~1–3 s no total; sem isso cada animação é gerada na primeira vez que aparece, ~100 ms).
