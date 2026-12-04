/**
 * SPRITES — PRIMITIVAS DE DESENHO 2D
 * ---------------------------------------------------------------------------
 * Funções genéricas usadas pelo desenho do zumbi (nenhuma depende do jogo):
 *  - geometria (vetores, elipses, fecho convexo, curvas)
 *  - perfil orgânico de membros (contorno afilado em volta de uma curva)
 *  - Pincel: pinta o MESMO desenho em 4 modos
 *        'arte'   -> arte colorida (roupas em tons de cinza)
 *        'camisa' -> máscara branca onde há camisa
 *        'calca'  -> máscara branca onde há calça
 *        'sombra' -> silhueta preta (para a sombra de contato)
 *    Assim o desenho das roupas é feito UMA vez e recolorido em tempo de
 *    execução no Canvas 2D (multiply), sem criar personagens novos.
 */

export const PI = Math.PI;
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const suave = (t) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

export function criarRng(semente = 1) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Vetores 2D como arrays [x, y]. */
export const Vec = {
  soma: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, k) => [a[0] * k, a[1] * k],
  dist: (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]),
  ang: (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]),
  polar: (a, ang, r) => [a[0] + Math.cos(ang) * r, a[1] + Math.sin(ang) * r],
  mix: (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)],
  perp: (a) => [-a[1], a[0]],
  norm: (a) => {
    const d = Math.hypot(a[0], a[1]) || 1;
    return [a[0] / d, a[1] / d];
  },
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
};

/* --------------------------------- Pincel --------------------------------- */

/**
 * Materiais: 'pele' | 'camisa' | 'calca' | 'outro' (cabelo, sapatos…) | 'detalhe'.
 * 'detalhe' = sombreamento/sujeira/costuras: só aparece no modo 'arte'.
 */
export class Pincel {
  constructor(ctx, modo) {
    this.ctx = ctx;
    this.modo = modo;
    this.arte = modo === 'arte';
  }

  _estilo(e) {
    return typeof e === 'function' ? e(this.ctx) : e;
  }

  /** Preenche o caminho atual. */
  preencher(mat, estilo) {
    const c = this.ctx;
    if (this.arte) {
      c.fillStyle = this._estilo(estilo);
      c.fill();
      return;
    }
    this._mascara(mat, false);
  }

  /** Contorna o caminho atual. */
  tracar(mat, estilo, largura) {
    const c = this.ctx;
    c.lineWidth = largura;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (this.arte) {
      c.strokeStyle = this._estilo(estilo);
      c.stroke();
      return;
    }
    this._mascara(mat, true);
  }

  _mascara(mat, traco) {
    if (mat === 'detalhe') return;
    const c = this.ctx;
    const pintar = () => (traco ? c.stroke() : c.fill());
    if (this.modo === 'sombra' || mat === this.modo) {
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = c.strokeStyle = this.modo === 'sombra' ? '#000' : '#fff';
      pintar();
    } else {
      // outro material por cima: apaga a máscara (oclusão natural)
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = c.strokeStyle = '#000';
      pintar();
      c.globalCompositeOperation = 'source-over';
    }
  }

  /** Executa `fn(ctx)` apenas no modo arte (dentro de save/restore). */
  detalhe(fn) {
    if (!this.arte) return;
    this.ctx.save();
    fn(this.ctx);
    this.ctx.restore();
  }
}

/* -------------------------------- geometria -------------------------------- */

export function pontosElipse(c, ra, rb, th, n = 28) {
  const cs = Math.cos(th), sn = Math.sin(th);
  const out = [];
  for (let k = 0; k < n; k++) {
    const a = (TAU * k) / n;
    const x = Math.cos(a) * ra, y = Math.sin(a) * rb;
    out.push([c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]);
  }
  return out;
}

export function fechoConvexo(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const low = [];
  for (const q of p) {
    while (low.length >= 2 && cross(low[low.length - 2], low[low.length - 1], q) <= 0) low.pop();
    low.push(q);
  }
  const up = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  up.pop();
  low.pop();
  return low.concat(up);
}

export function tracarPoligono(ctx, pts, fechar = true) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (fechar) ctx.closePath();
}

/** Polígono fechado suavizado por curvas quadráticas (pontos médios). */
export function tracarSuave(ctx, pts) {
  const n = pts.length;
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ini = m(pts[n - 1], pts[0]);
  ctx.beginPath();
  ctx.moveTo(ini[0], ini[1]);
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = m(pts[i], pts[(i + 1) % n]);
    ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]);
  }
  ctx.closePath();
}

/** Contorno irregular (cabelo, buracos, manchas). */
export function formaIrregular(cx, cy, rx, ry, rng, ruido = 0.12, n = 22, rot = 0) {
  const pts = [];
  const cs = Math.cos(rot), sn = Math.sin(rot);
  for (let k = 0; k < n; k++) {
    const a = (TAU * k) / n;
    const r = 1 + (rng() * 2 - 1) * ruido;
    const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r;
    pts.push([cx + x * cs - y * sn, cy + x * sn + y * cs]);
  }
  return pts;
}

/* ------------------------------ perfil de membro ----------------------------- */

/**
 * Amostra uma curva Catmull-Rom que passa pelos pontos de controle e calcula
 * largura e normal em cada amostra. `u` = índice fracionário do controle.
 */
export function amostrarMembro(pts, ws, porSeg = 7) {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const S = [];
  for (let i = 1; i < P.length - 2; i++) {
    const p0 = P[i - 1], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2];
    for (let k = 0; k < porSeg; k++) {
      const t = k / porSeg, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      S.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]), w: lerp(ws[i - 1], ws[i], t), u: i - 1 + t });
    }
  }
  const last = pts.length - 1;
  S.push({ x: pts[last][0], y: pts[last][1], w: ws[last], u: last });
  for (let j = 0; j < S.length; j++) {
    const a = S[Math.max(0, j - 1)], b = S[Math.min(S.length - 1, j + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    S[j].dx = dx / d;
    S[j].dy = dy / d;
    S[j].nx = -dy / d;
    S[j].ny = dx / d;
  }
  return S;
}

/** Polígono em volta das amostras (com tampas redondas opcionais). */
export function poligonoDeAmostras(S, { capIni = true, capFim = true, n = 7 } = {}) {
  const L = S.map((s) => [s.x + (s.nx * s.w) / 2, s.y + (s.ny * s.w) / 2]);
  const R = S.map((s) => [s.x - (s.nx * s.w) / 2, s.y - (s.ny * s.w) / 2]);
  const pts = [...L];
  if (capFim) {
    const s = S[S.length - 1], a0 = Math.atan2(s.ny, s.nx);
    for (let k = 1; k < n; k++) {
      const a = a0 - (PI * k) / n;
      pts.push([s.x + (Math.cos(a) * s.w) / 2, s.y + (Math.sin(a) * s.w) / 2]);
    }
  }
  for (let j = R.length - 1; j >= 0; j--) pts.push(R[j]);
  if (capIni) {
    const s = S[0], a0 = Math.atan2(s.ny, s.nx);
    for (let k = 1; k < n; k++) {
      const a = a0 + PI - (PI * k) / n;
      pts.push([s.x + (Math.cos(a) * s.w) / 2, s.y + (Math.sin(a) * s.w) / 2]);
    }
  }
  return pts;
}

/** Amostra mais próxima do parâmetro `u`. */
export function amostraEm(S, u) {
  let best = S[0], bd = Infinity;
  for (const s of S) {
    const d = Math.abs(s.u - u);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

/* ---------------------------- texturas e feridas ---------------------------- */

/** Manchas suaves (pele deteriorada, sujeira). Só use em modo arte. */
export function manchas(c, rng, n, x0, y0, x1, y1, cores, rmin, rmax) {
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rng()), y = lerp(y0, y1, rng());
    const r = lerp(rmin, rmax, rng());
    c.fillStyle = cores[Math.floor(rng() * cores.length)];
    c.beginPath();
    c.ellipse(x, y, r, r * lerp(0.55, 1, rng()), rng() * PI, 0, TAU);
    c.fill();
  }
}

/** Ferida aberta irregular com borda de carne e coágulo. */
export function ferida(c, x, y, r, rng, vis, rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const pts = formaIrregular(0, 0, r, r * 0.72, rng, 0.32, 9);
  tracarSuave(c, pts);
  c.fillStyle = vis.pele.feridaViva;
  c.fill();
  tracarSuave(c, pts.map((p) => [p[0] * 0.68, p[1] * 0.66]));
  c.fillStyle = vis.pele.ferida;
  c.fill();
  tracarSuave(c, pts.map((p) => [p[0] * 0.3 - 0.1, p[1] * 0.3]));
  c.fillStyle = vis.pele.sangue;
  c.fill();
  c.strokeStyle = 'rgba(58,18,14,0.55)';
  c.lineWidth = 0.3;
  tracarSuave(c, pts);
  c.stroke();
  c.restore();
}

/** Linha tremida (veias, rachaduras). */
export function linhaTremida(c, rng, x0, y0, x1, y1, tremor = 0.7, passos = 6) {
  c.beginPath();
  c.moveTo(x0, y0);
  const nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny) || 1;
  for (let i = 1; i <= passos; i++) {
    const t = i / passos;
    const o = (rng() * 2 - 1) * tremor * (i === passos ? 0 : 1);
    c.lineTo(lerp(x0, x1, t) + (nx / d) * o, lerp(y0, y1, t) + (ny / d) * o);
  }
  c.stroke();
}
