# Sprites exportados (PNG com transparência)

Gerados por `ferramentas/exportar_spritesheets.mjs` com o **mesmo código de desenho** usado pelo jogo e pelo visualizador.
Aparência de referência: camisa *azul acinzentada*, calça *jeans escura*, tonalidade normal, desgaste médio.

```
sprites/
├── masculino/ | feminino/
│   ├── caminhada/  caminhada.png  caminhada.json  quadros/caminhada_00..07.png
│   ├── corrida/    corrida.png    corrida.json    quadros/corrida_00..07.png
│   ├── ataque/     ataque.png     ataque.json     quadros/ataque_00..07.png
│   ├── mordida/    mordida.png    mordida.json    quadros/mordida_00..07.png
│   ├── dano/       dano.png       dano.json       quadros/dano_00..05.png
│   └── morte/      morte_1_tras.png · morte_2a_esquerda.png · morte_2b_direita.png · morte_3_frente.png
│                   (cada uma com .json e quadros/<id>_00..11.png)
└── atlas.js        gerador em tempo de execução (permite QUALQUER cor de roupa)
```

* Folhas: quadros 160 × 160 lado a lado (esquerda → direita), pivô em (80, 80), personagem olhando para a direita (+X).
* O `.json` de cada animação traz quadros, fps, duração de cada quadro em ms, ordem, pivô e a aparência usada.
* Para outras combinações de cores: `node Zumbi_Gordo/ferramentas/exportar_spritesheets.mjs --camisa=vinho --calca=caqui --desgaste=2 --saida=./outra_pasta`.
