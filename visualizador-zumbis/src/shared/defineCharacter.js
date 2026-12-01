// =====================================================================
// defineCharacter — monta o objeto de personagem usado pelo visualizador,
// pelo exportador e (futuramente) pelo jogo.
//
// Tamanho de quadro (padrão do projeto) — origem SEMPRE no centro do quadro,
// que corresponde ao ponto (0,0) do zumbi (centro do tronco). Direção inicial: +X.
//   normal : quadro 48 x 48 unid. (192 x 192 px, 4 px/unid.)
//   large  : quadro 64 x 64 unid. (256 x 256 px, 4 px/unid.)   -> pesos pesados
//   boss   : quadro 120 x 120 unid. (360 x 360 px, 3 px/unid.) -> O Devorador
// =====================================================================
export const FRAME_CLASSES = {
  normal: { cell: 48, ppu: 4, zoom: 6 },
  large: { cell: 64, ppu: 4, zoom: 4.4 },
  boss: { cell: 120, ppu: 3, zoom: 2.3 },
};

export function defineCharacter(c) {
  const f = FRAME_CLASSES[c.size ?? 'normal'];
  return {
    size: 'normal', unavailable: {}, clothing: '', ...c,
    assets: { projectiles: [], creatures: [], effects: [], ...(c.assets || {}) },
    frame: { cell: f.cell, ppu: f.ppu }, viewZoom: f.zoom,
  };
}

export const allAssets = (ch) => [
  ...ch.assets.projectiles.map((a) => ({ ...a, folder: 'projectiles' })),
  ...ch.assets.creatures.map((a) => ({ ...a, folder: 'creatures' })),
  ...ch.assets.effects.map((a) => ({ ...a, folder: 'effects' })),
];
