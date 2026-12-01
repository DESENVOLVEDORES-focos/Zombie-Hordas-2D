// =====================================================================
// compose.js — monta um quadro de cena (corpo + camadas de assets/props) e
// desenha na ordem correta. Usado pelo visualizador e pelas galerias.
// Camada: { kind:'asset'|'draw', x,y,angle,scale,alpha,z, space:'world'|'body' }
// z < 0 desenha abaixo do corpo, z = 0 junto, z > 0 acima (ex.: fumaça).
// =====================================================================
import { makePose, clamp, TAU } from './zombieBase.js';

export function composeFrame(character, animName, t) {
  const a = character.animations[animName];
  const tt = clamp(t);
  const pose = makePose(a.pose(tt));
  const sc = a.scene ? a.scene(tt, pose) || {} : {};
  return { pose, layers: sc.layers || [], cam: sc.cam || a.cam || [0, 0], anim: a };
}

function drawLayer(ctx, l, pose) {
  if (l.show === false || l.alpha <= 0) return;
  ctx.save();
  if (l.space === 'body') { ctx.translate(pose.x, pose.y); ctx.rotate(pose.angle); }
  ctx.translate(l.x, l.y); ctx.rotate(l.angle); ctx.scale(l.scale, l.scale);
  ctx.globalAlpha *= l.alpha;
  if (l.kind === 'asset') {
    const anim = l.asset.animations[l.anim || l.asset.defaultAnim];
    anim.draw(ctx, clamp(l.t), l.params || {});
  } else l.fn(ctx);
  ctx.restore();
}

export function drawComposed(ctx, character, frame) {
  const items = [{ kind: 'body', z: 0, order: -1 }];
  frame.layers.forEach((l, i) => { if (l) items.push({ ...l, order: i }); });
  items.sort((a, b) => a.z - b.z || a.order - b.order);
  for (const it of items) {
    if (it.kind === 'body') { ctx.save(); character.draw(ctx, frame.pose, character.palette); ctx.restore(); }
    else drawLayer(ctx, it, frame.pose);
  }
}

/** Pré-visualização isolada de um asset (centraliza a célula do asset). */
export function drawAssetPreview(ctx, asset, animName, t, params, showBounds = true) {
  const [w, h] = asset.cell, [ox, oy] = asset.origin;
  const anim = asset.animations[animName || asset.defaultAnim];
  ctx.save();
  // posiciona a origem do asset de modo que o centro da célula fique em (0,0)
  ctx.translate(ox - w / 2, oy - h / 2);
  if (showBounds) {
    ctx.strokeStyle = 'rgba(120,200,255,0.35)'; ctx.lineWidth = 0.4; ctx.setLineDash([2, 2]);
    ctx.strokeRect(-ox, -oy, w, h); ctx.setLineDash([]);
  }
  anim.draw(ctx, clamp(t), params || {});
  ctx.restore();
}
export { TAU };
