/**
 * Utilitários de desenho 2D (sem dependências, funcionam em navegador e Node).
 * Tudo aqui é Canvas 2D "puro": curvas, cores e sombreamento estilo cel-shading.
 */

export const PI2 = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (t) => t * t * (3 - 2 * t);

/** Direção da luz (aponta PARA a luz). Fixa em todos os sprites. */
export const LUZ = [-0.68, -0.73];

/* ------------------------------ aleatoriedade ------------------------------ */

/** Gerador pseudo-aleatório determinístico (mulberry32). */
export function criarRNG(semente) {
  let a = semente >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashTexto(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ---------------------------------- cores ---------------------------------- */

export function hexParaRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbParaHex(r, g, b) {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}

function rgbParaHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  let h = 0;
  let s = 0;
  if (d) {
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

function hslParaRgb(h, s, l) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Ajusta matiz (voltas), saturação e luminosidade (somados). */
export function ajustarHsl(hex, { h = 0, s = 0, l = 0 } = {}) {
  const [hh, ss, ll] = rgbParaHsl(...hexParaRgb(hex));
  return rgbParaHex(...hslParaRgb(((hh + h) % 1 + 1) % 1, clamp(ss + s, 0, 1), clamp(ll + l, 0.02, 0.97)));
}

export function luminosidade(hex) {
  return rgbParaHsl(...hexParaRgb(hex))[2];
}

export function misturar(a, b, t) {
  const A = hexParaRgb(a);
  const B = hexParaRgb(b);
  return rgbParaHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
}

export function rgba(hex, alfa) {
  const [r, g, b] = hexParaRgb(hex);
  return `rgba(${r},${g},${b},${alfa})`;
}

/** Gera a paleta de sombreamento (base/luz/sombra/contorno...) de um tecido. */
export function paletaDeTecido(hex) {
  const lum = luminosidade(hex);
  return {
    base: hex,
    luz: ajustarHsl(hex, { l: 0.085, s: 0.02, h: 0.006 }),
    sombra: ajustarHsl(hex, { l: -0.12, s: 0.04, h: -0.01 }),
    profunda: ajustarHsl(hex, { l: -0.22, s: 0.05, h: -0.018 }),
    contorno: ajustarHsl(hex, { l: -Math.min(0.34, lum - 0.045), s: -0.06, h: -0.02 }),
    costura: ajustarHsl(hex, { l: lum > 0.5 ? -0.2 : 0.17 }),
  };
}

/* -------------------------------- geometria -------------------------------- */

/** Aplica {x,y,rot,sx,sy} a uma lista de pontos [x,y]. */
export function transformarPts(pts, T) {
  const { x = 0, y = 0, rot = 0, sx = 1, sy = 1 } = T;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return pts.map(([px, py]) => {
    const a = px * sx;
    const b = py * sy;
    return [x + a * c - b * s, y + a * s + b * c];
  });
}

export function aplicarT(T, [px, py]) {
  const c = Math.cos(T.rot);
  const s = Math.sin(T.rot);
  const a = px * T.sx;
  const b = py * T.sy;
  return [T.x + a * c - b * s, T.y + a * s + b * c];
}

/** Gira pontos em torno da origem. */
export function girar(pts, ang) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}

/**
 * Traça uma curva suave (Catmull-Rom -> Bézier) passando pelos pontos.
 * Não faz beginPath: use junto de ctx.beginPath().
 */
export function suavizar(ctx, pts, fechado = true, ox = 0, oy = 0) {
  const n = pts.length;
  if (n < 3) return;
  const P = (i) => {
    if (fechado) return pts[((i % n) + n) % n];
    return pts[Math.max(0, Math.min(n - 1, i))];
  };
  ctx.moveTo(pts[0][0] + ox, pts[0][1] + oy);
  const total = fechado ? n : n - 1;
  for (let i = 0; i < total; i++) {
    const p0 = P(i - 1);
    const p1 = P(i);
    const p2 = P(i + 1);
    const p3 = P(i + 2);
    ctx.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6 + ox, p1[1] + (p2[1] - p0[1]) / 6 + oy,
      p2[0] - (p3[0] - p1[0]) / 6 + ox, p2[1] - (p3[1] - p1[1]) / 6 + oy,
      p2[0] + ox, p2[1] + oy,
    );
  }
  if (fechado) ctx.closePath();
}

/** Contorno orgânico de uma "cápsula" afilada entre dois pontos com raios. */
export function capsula(ax, ay, ar, bx, by, br, inchaco = 0) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const mr = (ar + br) / 2 + inchaco;
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  return [
    [ax + nx * ar, ay + ny * ar],
    [mx + nx * mr, my + ny * mr],
    [bx + nx * br, by + ny * br],
    [bx + ux * br * 0.88 + nx * br * 0.55, by + uy * br * 0.88 + ny * br * 0.55],
    [bx + ux * br, by + uy * br],
    [bx + ux * br * 0.88 - nx * br * 0.55, by + uy * br * 0.88 - ny * br * 0.55],
    [bx - nx * br, by - ny * br],
    [mx - nx * mr, my - ny * mr],
    [ax - nx * ar, ay - ny * ar],
    [ax - ux * ar * 0.88 - nx * ar * 0.55, ay - uy * ar * 0.88 - ny * ar * 0.55],
    [ax - ux * ar, ay - uy * ar],
    [ax - ux * ar * 0.88 + nx * ar * 0.55, ay - uy * ar * 0.88 + ny * ar * 0.55],
  ];
}

/** Blob orgânico irregular (para manchas, feridas, sujeira). */
export function blob(cx, cy, r, rng, pontos = 9, irregular = 0.35, esticar = 1) {
  const pts = [];
  const rot = rng() * PI2;
  for (let i = 0; i < pontos; i++) {
    const a = rot + (i / pontos) * PI2;
    const rr = r * (1 - irregular / 2 + rng() * irregular);
    pts.push([cx + Math.cos(a) * rr * esticar, cy + Math.sin(a) * rr]);
  }
  return pts;
}

/* ------------------------------ sombreamento 2D ------------------------------ */

const GRANDE = 400;

/**
 * Pinta uma forma com sombreamento "cel" desenhado em 2D:
 * base + faixa de sombra (lado oposto à luz) + faixa de luz + contorno.
 * `detalhes(ctx)` é executado DENTRO do recorte da forma (dobras, manchas...).
 */
export function pintarCel(ctx, pts, c, o = {}) {
  const ds = o.sombra ?? 3;
  const dl = o.luz ?? 2;
  const lw = o.contorno ?? 2.2;
  const [lx, ly] = LUZ;
  ctx.save();
  ctx.beginPath();
  suavizar(ctx, pts, true);
  ctx.clip();
  ctx.fillStyle = c.sombra;
  ctx.fillRect(-GRANDE, -GRANDE, GRANDE * 2, GRANDE * 2);
  ctx.beginPath();
  suavizar(ctx, pts, true, lx * ds, ly * ds);
  ctx.fillStyle = c.base;
  ctx.fill();
  if (dl > 0 && c.luz) {
    ctx.save();
    ctx.beginPath();
    suavizar(ctx, pts, true);
    suavizar(ctx, pts, true, -lx * dl, -ly * dl);
    ctx.clip('evenodd');
    ctx.fillStyle = c.luz;
    ctx.fillRect(-GRANDE, -GRANDE, GRANDE * 2, GRANDE * 2);
    ctx.restore();
  }
  if (o.detalhes) {
    ctx.save();
    o.detalhes(ctx);
    ctx.restore();
  }
  ctx.restore();
  if (lw > 0) {
    ctx.beginPath();
    suavizar(ctx, pts, true);
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = c.contorno;
    ctx.stroke();
  }
}

/** Mancha de sombra de contato (gradiente radial achatado). */
export function manchaSombra(ctx, x, y, rx, ry, rot = 0, alfa = 0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx);
  g.addColorStop(0, `rgba(10,12,8,${alfa})`);
  g.addColorStop(0.6, `rgba(10,12,8,${alfa * 0.55})`);
  g.addColorStop(1, 'rgba(10,12,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, PI2);
  ctx.fill();
  ctx.restore();
}

/* ------------------------------ interpolação de poses ------------------------------ */

/** Mistura recursivamente números/arrays/objetos (strings pegam o valor mais próximo). */
export function mesclar(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mesclar(v, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mesclar(a[k], b[k], t);
    return o;
  }
  return t < 0.5 ? a : b;
}

/** Mescla profunda de sobreposições sobre uma base (retorna cópia). */
export function sobrepor(base, ...overs) {
  const out = JSON.parse(JSON.stringify(base));
  const aplicar = (dest, src) => {
    for (const k of Object.keys(src)) {
      const v = src[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && dest[k] && typeof dest[k] === 'object') aplicar(dest[k], v);
      else dest[k] = Array.isArray(v) ? v.slice() : v;
    }
  };
  for (const o of overs) if (o) aplicar(out, o);
  return out;
}
