/**
 * SPRITES — BRAÇOS, MÃOS, PERNAS E PÉS
 * ---------------------------------------------------------------------------
 * Membros são contornos orgânicos afilados que seguem uma curva suave
 * (ombro→cotovelo→punho / quadril→joelho→tornozelo). O cotovelo é
 * resolvido com cinemática 2D simples de dois segmentos (apenas geometria
 * plana, sem rig 3D).
 */

import { CONFIG } from '../personagem/configuracao.js';
import {
  Vec, PI, TAU, tracarSuave, criarRng, amostrarMembro, poligonoDeAmostras, amostraEm,
  manchas, ferida, linhaTremida,
} from './primitivas.js';

const VIS = CONFIG.visual;

const BRACO = {
  masculino: { L1: 12.2, L2: 11.6, w: [6.4, 5.3, 4.0], manga: 0.56 },
  feminino: { L1: 11.4, L2: 10.9, w: [5.8, 4.7, 3.5], manga: 0.5 },
};
const PERNA = {
  masculino: { w: [9.8, 8.0, 6.8] },
  feminino: { w: [9.0, 7.4, 6.2] },
};

/* ------------------------------------------------------------------------ */
/* BRAÇO                                                                    */
/* ------------------------------------------------------------------------ */

export function pontosDoBraco(pose, lado, g, sexo) {
  const b = lado < 0 ? pose.bracoE : pose.bracoD;
  const t = pose.tronco;
  const cfg = BRACO[sexo];
  const ombro = b.ombro || Vec.soma(t.S, Vec.mul(g.right, lado * (t.Ws / 2 - 2.4)));
  let punho = b.mao;
  let d = Vec.dist(ombro, punho);
  const dir = Vec.norm(Vec.sub(punho, ombro));
  const dmax = (cfg.L1 + cfg.L2) * 0.992;
  if (d > dmax) { punho = Vec.soma(ombro, Vec.mul(dir, dmax)); d = dmax; }
  d = Math.max(d, 5);
  let cot = b.cot;
  if (!cot) {
    // Vista de cima: dobrar o cotovelo "para baixo" encurta o braço em vez de
    // abri-lo para o lado. Por isso o desvio lateral é limitado (hmax) e o
    // braço fica mais curto quando a mão está perto do ombro.
    const hmax = b.bulbo ?? 2.2 + 2.6 * Math.min(1.4, b.z || 0);
    const a0 = (cfg.L1 * cfg.L1 - cfg.L2 * cfg.L2 + d * d) / (2 * d);
    const h0 = Math.sqrt(Math.max(0, cfg.L1 * cfg.L1 - a0 * a0));
    let a = a0, h = h0;
    if (h0 > hmax) { a = (d * cfg.L1) / (cfg.L1 + cfg.L2); h = hmax; }
    const base = Vec.soma(ombro, Vec.mul(dir, a));
    const n = Vec.perp(dir);
    const pref = [-0.35, lado * (b.cotovelo ?? 1)];
    const sgn = Vec.dot(n, pref) >= 0 ? 1 : -1;
    cot = Vec.soma(base, Vec.mul(n, h * sgn));
  }
  return { ombro, cot, punho, b, cfg };
}

export function desenharBraco(P, pose, lado, g, sexo) {
  const c = P.ctx;
  const { ombro, cot, punho, b, cfg } = pontosDoBraco(pose, lado, g, sexo);
  const pele = VIS.pele[sexo];
  const rng = criarRng((sexo === 'feminino' ? 500 : 300) + (lado > 0 ? 1 : 2));

  const S = amostrarMembro([ombro, cot, punho], cfg.w, 8);
  const poli = poligonoDeAmostras(S);

  c.save();
  const esc = 1 + 0.07 * (b.z || 0);
  c.translate(ombro[0], ombro[1]);
  c.scale(esc, esc);
  c.translate(-ombro[0], -ombro[1]);

  /* ---- pele do braço */
  tracarSuave(c, poli);
  P.preencher('pele', pele.base);
  P.detalhe((k) => {
    tracarSuave(k, poli);
    k.clip();
    // sombra de borda + realce central (volume 2D)
    tracarSuave(k, poli);
    k.lineWidth = 2.6;
    k.strokeStyle = 'rgba(28,40,20,0.42)';
    k.stroke();
    k.beginPath();
    S.forEach((s, i) => (i ? k.lineTo(s.x, s.y) : k.moveTo(s.x, s.y)));
    k.lineWidth = 1.5;
    k.strokeStyle = 'rgba(214,226,176,0.20)';
    k.lineCap = 'round';
    k.stroke();
    // pele deteriorada: manchas
    for (let i = 0; i < 12; i++) {
      const s = S[Math.floor(rng() * S.length)];
      const o = (rng() - 0.5) * s.w * 0.6;
      const cores = ['rgba(52,66,36,0.20)', 'rgba(190,204,150,0.13)', 'rgba(104,86,126,0.22)', 'rgba(70,52,34,0.16)'];
      k.fillStyle = cores[Math.floor(rng() * cores.length)];
      k.beginPath();
      k.ellipse(s.x + s.nx * o, s.y + s.ny * o, 0.7 + rng() * 1.3, 0.5 + rng() * 0.9, rng() * PI, 0, TAU);
      k.fill();
    }
    // veias escuras no antebraço
    k.strokeStyle = pele.veia ?? VIS.pele.veia;
    k.lineWidth = 0.4;
    const fa = S.filter((s) => s.u >= 1.15 && s.u <= 1.9);
    if (fa.length > 3) {
      for (const off of [-0.7, 0.6]) {
        k.beginPath();
        fa.forEach((s, i) => {
          const wob = Math.sin(i * 1.7 + off * 5) * 0.35 + off;
          const x = s.x + s.nx * wob, y = s.y + s.ny * wob;
          i ? k.lineTo(x, y) : k.moveTo(x, y);
        });
        k.stroke();
      }
    }
    // ferida: mordida no antebraço (direito do masculino / esquerdo do feminino)
    const ferido = (sexo === 'masculino' && lado > 0) || (sexo === 'feminino' && lado < 0);
    const sf = amostraEm(S, ferido ? 1.38 : 1.62);
    if (ferido) {
      ferida(k, sf.x + sf.nx * 0.5, sf.y + sf.ny * 0.5, 2.0, rng, VIS, Math.atan2(sf.dy, sf.dx));
      k.strokeStyle = 'rgba(74,14,12,0.5)';
      k.lineWidth = 0.5;
      k.beginPath();
      k.moveTo(sf.x + sf.dx * 1.5, sf.y + sf.dy * 1.5);
      k.lineTo(sf.x + sf.dx * 4.2, sf.y + sf.dy * 4.2 + 0.6);
      k.stroke();
    } else {
      // hematoma + arranhões
      k.fillStyle = 'rgba(104,82,126,0.36)';
      k.beginPath();
      k.ellipse(sf.x, sf.y, 2.2, 1.5, Math.atan2(sf.dy, sf.dx), 0, TAU);
      k.fill();
      k.strokeStyle = 'rgba(110,26,22,0.6)';
      k.lineWidth = 0.35;
      for (let i = 0; i < 3; i++) {
        linhaTremida(k, rng, sf.x - 1.5 + i * 1.1, sf.y - 1.4, sf.x - 0.6 + i * 1.1, sf.y + 1.5, 0.3, 3);
      }
    }
    // sombra projetada pela manga na pele
    const sc = amostraEm(S, cfg.manga);
    k.strokeStyle = 'rgba(14,20,8,0.40)';
    k.lineWidth = 1.8;
    k.beginPath();
    k.moveTo(sc.x + sc.dx * 0.8 + sc.nx * sc.w, sc.y + sc.dy * 0.8 + sc.ny * sc.w);
    k.lineTo(sc.x + sc.dx * 0.8 - sc.nx * sc.w, sc.y + sc.dy * 0.8 - sc.ny * sc.w);
    k.stroke();
  });
  tracarSuave(c, poli);
  P.tracar('pele', VIS.contorno, 0.7);

  /* ---- manga (camisa) */
  const SS = S.filter((s) => s.u <= cfg.manga).map((s) => ({ ...s, w: s.w + 0.6 }));
  const poliM = poligonoDeAmostras(SS, { capIni: true, capFim: false });
  const fim = SS[SS.length - 1];
  poliM.splice(SS.length, 0, [fim.x + fim.dx * 0.9, fim.y + fim.dy * 0.9]);
  tracarSuave(c, poliM);
  P.preencher('camisa', VIS.roupaBase);
  P.detalhe((k) => {
    tracarSuave(k, poliM);
    k.clip();
    tracarSuave(k, poliM);
    k.lineWidth = 3.2;
    k.strokeStyle = 'rgba(0,0,0,0.30)';
    k.stroke();
    // volume do ombro: gradiente ao longo da manga
    const gr = k.createLinearGradient(SS[0].x, SS[0].y, fim.x, fim.y);
    gr.addColorStop(0, 'rgba(0,0,0,0.0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.12)');
    k.fillStyle = gr;
    k.fillRect(Math.min(SS[0].x, fim.x) - 8, Math.min(SS[0].y, fim.y) - 8, 40, 40);
    // dobras
    k.strokeStyle = 'rgba(0,0,0,0.20)';
    k.lineWidth = 0.5;
    k.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const s = SS[Math.floor(SS.length * (0.35 + i * 0.2))];
      k.beginPath();
      k.moveTo(s.x + s.nx * s.w * 0.45, s.y + s.ny * s.w * 0.45);
      k.quadraticCurveTo(s.x + s.dx * 1.3, s.y + s.dy * 1.3, s.x - s.nx * s.w * 0.45, s.y - s.ny * s.w * 0.45);
      k.stroke();
    }
    // bainha da manga
    k.strokeStyle = 'rgba(0,0,0,0.34)';
    k.lineWidth = 0.4;
    k.setLineDash([0.8, 0.7]);
    k.beginPath();
    k.moveTo(fim.x - fim.dx * 1.2 + fim.nx * fim.w * 0.48, fim.y - fim.dy * 1.2 + fim.ny * fim.w * 0.48);
    k.lineTo(fim.x - fim.dx * 1.2 - fim.nx * fim.w * 0.48, fim.y - fim.dy * 1.2 - fim.ny * fim.w * 0.48);
    k.stroke();
    k.setLineDash([]);
    // sujeira na barra
    manchas(k, rng, 4, fim.x - 3, fim.y - 3, fim.x + 3, fim.y + 3, ['rgba(70,52,34,0.22)'], 0.8, 1.8);
  });
  tracarSuave(c, poliM);
  P.tracar('camisa', VIS.contornoRoupa, 0.75);

  /* ---- mão */
  const angMao = Vec.ang(cot, punho);
  desenharMao(P, b, lado, sexo, punho, angMao, rng);

  c.restore();
}

/* ------------------------------------------------------------------------ */
/* MÃO (vista de cima, dorso da mão)                                        */
/* ------------------------------------------------------------------------ */

function desenharMao(P, b, lado, sexo, punho, ang, rng) {
  const c = P.ctx;
  const pele = VIS.pele[sexo];
  const ts = -lado; // lado do polegar (para dentro do corpo)
  const forma = b.forma || 'garra';
  const curl = forma === 'garra' ? 0.55 : forma === 'relax' ? 0.3 : 0.05;
  const spread = 0.1 + 0.2 * (b.abertura ?? 0.4);
  const alturas = [4.0, 4.5, 4.1, 3.2];

  c.save();
  c.translate(punho[0], punho[1]);
  c.rotate(ang);

  const dedo = (bx, by, a, len, bend) => {
    const m = [bx + Math.cos(a) * len * 0.55, by + Math.sin(a) * len * 0.55];
    const t = [m[0] + Math.cos(a + bend) * len * 0.45, m[1] + Math.sin(a + bend) * len * 0.45];
    return [[bx, by], m, t];
  };

  const dedos = [];
  for (let i = 0; i < 4; i++) {
    const by = ts * (1.65 - i * 1.1);
    const a = ts * (1.5 - i) * spread;
    const bend = -Math.sign(by) * curl * 0.55;
    dedos.push(dedo(4.1, by, a, alturas[i] * (1 - 0.28 * curl), bend));
  }
  const polegar = dedo(1.3, ts * 2.0, ts * 0.7, 3.5, -ts * curl * 0.5);

  const tracarDedo = (d, larg, estilo) => {
    c.beginPath();
    c.moveTo(d[0][0], d[0][1]);
    c.lineTo(d[1][0], d[1][1]);
    c.lineTo(d[2][0], d[2][1]);
    P.tracar('pele', estilo, larg);
  };
  // contorno, depois preenchimento dos dedos
  [...dedos, polegar].forEach((d) => tracarDedo(d, 1.55 + 0.7, VIS.contorno));
  [...dedos, polegar].forEach((d, i) => tracarDedo(d, i === 4 ? 1.6 : 1.5, pele.base));
  P.detalhe((k) => {
    // sombreamento nos dedos (parte de baixo) e juntas
    k.lineCap = 'round';
    [...dedos, polegar].forEach((d) => {
      k.strokeStyle = 'rgba(28,40,20,0.28)';
      k.lineWidth = 0.5;
      k.beginPath();
      k.moveTo(d[1][0] - 0.5, d[1][1] - 0.5);
      k.lineTo(d[1][0] + 0.5, d[1][1] + 0.5);
      k.stroke();
    });
  });

  // palma / dorso da mão
  const palma = () => {
    c.beginPath();
    c.moveTo(-0.9, -1.6);
    c.bezierCurveTo(0.8, -2.3, 3.2, -2.7, 4.6, -2.3);
    c.bezierCurveTo(5.0, -1, 5.0, 1, 4.6, 2.3);
    c.bezierCurveTo(3.2, 2.7, 0.8, 2.3, -0.9, 1.6);
    c.closePath();
  };
  palma();
  P.preencher('pele', pele.base);
  P.detalhe((k) => {
    palma();
    k.clip();
    palma();
    k.lineWidth = 2;
    k.strokeStyle = 'rgba(28,40,20,0.38)';
    k.stroke();
    // tendões do dorso da mão
    k.strokeStyle = 'rgba(40,52,30,0.38)';
    k.lineWidth = 0.35;
    for (let i = 0; i < 4; i++) {
      const by = ts * (1.65 - i * 1.1);
      k.beginPath();
      k.moveTo(-0.3, by * 0.6);
      k.lineTo(3.9, by);
      k.stroke();
    }
    // veias e manchas
    k.strokeStyle = pele.veia ?? VIS.pele.veia;
    k.lineWidth = 0.35;
    linhaTremida(k, rng, 0, -0.4 * ts, 3.8, 0.9 * ts, 0.4, 4);
    manchas(k, rng, 4, 0, -2, 4.5, 2, ['rgba(52,66,36,0.2)', 'rgba(104,86,126,0.22)'], 0.5, 1.1);
    // ferida na mão (direita do masculino)
    if (sexo === 'masculino' && lado > 0) ferida(k, 2.0, ts * 0.6, 1.1, rng, VIS);
  });
  palma();
  P.tracar('pele', VIS.contorno, 0.6);

  // unhas escuras / pontas sujas de sangue
  c.beginPath();
  [...dedos, polegar].forEach((d) => {
    const t = d[2];
    c.moveTo(t[0] + 0.45, t[1]);
    c.arc(t[0], t[1], 0.45, 0, TAU);
  });
  P.preencher('pele', VIS.pele.unha);
  c.restore();
}

/* ------------------------------------------------------------------------ */
/* PERNA                                                                    */
/* ------------------------------------------------------------------------ */

export function pontosDaPerna(pose, lado, g) {
  const l = lado < 0 ? pose.pernaE : pose.pernaD;
  const hip = l.quadril || Vec.soma(g.Pc, Vec.mul(g.right, lado * 4.4));
  const ank = l.pe;
  const e = Vec.sub(ank, hip);
  const dd = Math.hypot(e[0], e[1]) || 1;
  const n0 = [-e[1] / dd, e[0] / dd];
  const n = Vec.dot(n0, [-0.2, lado]) >= 0 ? n0 : [-n0[0], -n0[1]];
  const joelho = l.joelho || Vec.soma(Vec.mix(hip, ank, 0.5), Vec.mul(n, l.curva ?? 1.4));
  return { l, hip, joelho, ank };
}

export function desenharPerna(P, pose, lado, g, sexo) {
  const c = P.ctx;
  const { l, hip, joelho, ank } = pontosDaPerna(pose, lado, g);
  const pele = VIS.pele[sexo];
  const rng = criarRng((sexo === 'feminino' ? 700 : 900) + (lado > 0 ? 1 : 2));
  const w = PERNA[sexo].w;

  c.save();
  const esc = 1 + 0.07 * (l.z || 0);
  c.translate(hip[0], hip[1]);
  c.scale(esc, esc);
  c.translate(-hip[0], -hip[1]);

  desenharPe(P, l, sexo, ank);

  const S = amostrarMembro([hip, joelho, ank], w, 8);
  const poli = poligonoDeAmostras(S);
  tracarSuave(c, poli);
  P.preencher('calca', VIS.roupaBase);

  // rasgo no joelho: masculino = perna esquerda, feminino = perna direita (coxa)
  const rasga = (sexo === 'masculino' && lado < 0) || (sexo === 'feminino' && lado > 0);
  const sr = amostraEm(S, sexo === 'masculino' ? 1.05 : 0.8);

  P.detalhe((k) => {
    tracarSuave(k, poli);
    k.clip();
    tracarSuave(k, poli);
    k.lineWidth = 2.4;
    k.strokeStyle = 'rgba(0,0,0,0.22)';
    k.stroke();
    // vinco central e costuras laterais
    k.lineCap = 'round';
    for (const off of [-0.34, 0, 0.34]) {
      k.beginPath();
      S.forEach((s, i) => {
        const x = s.x + s.nx * s.w * off, y = s.y + s.ny * s.w * off;
        i ? k.lineTo(x, y) : k.moveTo(x, y);
      });
      k.strokeStyle = off === 0 ? 'rgba(0,0,0,0.10)' : 'rgba(0,0,0,0.20)';
      k.lineWidth = off === 0 ? 0.6 : 0.4;
      if (off !== 0) k.setLineDash([0.9, 0.8]);
      k.stroke();
      k.setLineDash([]);
    }
    // dobras do joelho
    const sk = amostraEm(S, 1.0);
    k.strokeStyle = 'rgba(0,0,0,0.24)';
    k.lineWidth = 0.55;
    for (const off of [-2.0, -0.4, 1.3]) {
      const cx = sk.x + sk.dx * off, cy = sk.y + sk.dy * off;
      k.beginPath();
      k.moveTo(cx + sk.nx * sk.w * 0.46, cy + sk.ny * sk.w * 0.46);
      k.quadraticCurveTo(cx + sk.dx * 1.2, cy + sk.dy * 1.2, cx - sk.nx * sk.w * 0.46, cy - sk.ny * sk.w * 0.46);
      k.stroke();
    }
    // barra da calça (bainha) + dobra
    const sb = amostraEm(S, 1.86);
    k.setLineDash([0.9, 0.8]);
    k.strokeStyle = 'rgba(0,0,0,0.34)';
    k.lineWidth = 0.4;
    k.beginPath();
    k.moveTo(sb.x + sb.nx * sb.w * 0.5, sb.y + sb.ny * sb.w * 0.5);
    k.lineTo(sb.x - sb.nx * sb.w * 0.5, sb.y - sb.ny * sb.w * 0.5);
    k.stroke();
    k.setLineDash([]);
    // sujeira: joelhos, barra
    for (const u of [0.95, 1.4, 1.8]) {
      const s = amostraEm(S, u);
      manchas(k, rng, 3, s.x - 3, s.y - 3, s.x + 3, s.y + 3, ['rgba(74,56,36,0.20)', 'rgba(30,26,20,0.16)'], 1.2, 3.2);
    }
    const sbar = amostraEm(S, 1.95);
    manchas(k, rng, 4, sbar.x - 3, sbar.y - 3, sbar.x + 3, sbar.y + 3, ['rgba(60,44,28,0.28)'], 1.4, 2.6);
  });

  if (rasga) {
    const rot = Math.atan2(sr.dy, sr.dx);
    c.save();
    c.translate(sr.x + sr.nx * 0.6, sr.y + sr.ny * 0.6);
    c.rotate(rot);
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12;
      const r = (i % 2 ? 1.9 : 2.7) * (0.85 + rng() * 0.3);
      pts.push([Math.cos(a) * r * 1.15, Math.sin(a) * r]);
    }
    tracarSuave(c, pts.map((p) => [p[0] * 0.9, p[1] * 0.9]));
    P.preencher('pele', pele.sombra);
    P.detalhe((k) => ferida(k, 0, 0, 1.5, rng, VIS));
    tracarSuave(c, pts.map((p) => [p[0] * 0.9, p[1] * 0.9]));
    P.tracar('calca', VIS.contornoRoupa, 0.45);
    c.restore();
  }

  tracarSuave(c, poli);
  P.tracar('calca', VIS.contornoRoupa, 0.8);
  c.restore();
}

/* ------------------------------------------------------------------------ */
/* PÉ / SAPATO                                                              */
/* ------------------------------------------------------------------------ */

function caminhoSapato(c) {
  c.beginPath();
  c.moveTo(-4.8, -1.6);
  c.bezierCurveTo(-4.6, -2.8, -2.6, -3.0, -0.5, -3.0);
  c.bezierCurveTo(2, -3.0, 4, -3.6, 6.3, -3.7);
  c.bezierCurveTo(9, -3.8, 11.8, -2.6, 11.8, 0);
  c.bezierCurveTo(11.8, 2.6, 9, 3.8, 6.3, 3.7);
  c.bezierCurveTo(4, 3.6, 2, 3.0, -0.5, 3.0);
  c.bezierCurveTo(-2.6, 3.0, -4.6, 2.8, -4.8, 1.6);
  c.bezierCurveTo(-5.3, 0.6, -5.3, -0.6, -4.8, -1.6);
  c.closePath();
}

function desenharPe(P, l, sexo, ank) {
  const c = P.ctx;
  const cor = VIS.sapato[sexo];
  const rng = criarRng(sexo === 'feminino' ? 31 : 17);
  c.save();
  c.translate(ank[0], ank[1]);
  c.rotate(l.rotPe || 0);
  c.scale(l.alongPe ?? 1, 1);

  // sola
  caminhoSapato(c);
  P.preencher('outro', cor.sola);
  P.detalhe((k) => {
    caminhoSapato(k);
    k.clip();
    caminhoSapato(k);
    k.lineWidth = 2.4;
    k.strokeStyle = 'rgba(0,0,0,0.28)';
    k.stroke();
  });
  caminhoSapato(c);
  P.tracar('outro', VIS.contorno, 0.7);

  if (l.sola) {
    // sola virada para cima (corpo caído de bruços): desenho do solado
    P.detalhe((k) => {
      caminhoSapato(k);
      k.clip();
      k.fillStyle = 'rgba(40,36,30,0.55)';
      k.fillRect(-5.5, -4, 4.6, 8);
      k.strokeStyle = 'rgba(30,26,20,0.55)';
      k.lineWidth = 0.55;
      for (let x = 1; x < 11.5; x += 1.5) {
        k.beginPath();
        k.moveTo(x, -3.4);
        k.lineTo(x + 0.7, 0);
        k.lineTo(x, 3.4);
        k.stroke();
      }
      manchas(k, rng, 5, -4, -3, 10, 3, ['rgba(60,44,28,0.35)'], 0.6, 1.5);
    });
  } else {
    // cabedal
    c.save();
    c.translate(3.4, 0);
    c.scale(0.9, 0.84);
    c.translate(-3.4, 0);
    caminhoSapato(c);
    P.preencher('outro', cor.cima);
    P.detalhe((k) => {
      caminhoSapato(k);
      k.clip();
      caminhoSapato(k);
      k.lineWidth = 3;
      k.strokeStyle = 'rgba(0,0,0,0.38)';
      k.stroke();
      // realce no bico
      k.fillStyle = 'rgba(255,255,255,0.10)';
      k.beginPath();
      k.ellipse(7.2, -0.6, 2.6, 1.3, 0, 0, TAU);
      k.fill();
    });
    caminhoSapato(c);
    P.tracar('outro', 'rgba(10,10,8,0.7)', 0.5);
    c.restore();

    P.detalhe((k) => {
      // cadarço e língua
      k.strokeStyle = cor.detalhe;
      k.lineWidth = 0.55;
      k.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const x = 1.2 + i * 1.5;
        k.beginPath();
        k.moveTo(x, -1.5);
        k.lineTo(x + 0.7, 1.5);
        k.stroke();
      }
      k.strokeStyle = 'rgba(0,0,0,0.5)';
      k.lineWidth = 0.4;
      k.beginPath();
      k.moveTo(0.8, -1.8);
      k.lineTo(6.6, -1.8);
      k.moveTo(0.8, 1.8);
      k.lineTo(6.6, 1.8);
      k.stroke();
      // biqueira
      k.beginPath();
      k.arc(5.2, 0, 3.3, -1.0, 1.0);
      k.stroke();
      manchas(k, rng, 6, -3, -2.5, 10, 2.5, ['rgba(70,52,34,0.30)', 'rgba(30,26,20,0.25)'], 0.6, 1.6);
    });
  }
  c.restore();
}
