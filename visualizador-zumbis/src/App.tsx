// @ts-nocheck — a lógica de desenho vive em módulos JS (src/shared, src/zombies, src/viewer)
// pensados para serem reutilizados por um jogo; esta tela só controla o visualizador.
import { useEffect, useMemo, useRef, useState } from 'react';
import './viewer/viewer.css';
import { groups, allZombies } from './zombies/registry.js';
import { StagePlayer, drawZombieThumb, drawAssetThumb, drawBody, downloadCharacterSheet, downloadAssetSheet } from './viewer/main.js';
import { allAssets } from './shared/defineCharacter.js';
import { STD_ANIMS } from './shared/zombieBase.js';

const SHORT = { idle: 'Parada', walk: 'Andar', run: 'Correr', attack: 'Ataque', hurt: 'Dano', death: 'Morte', special: 'Especial' };
const KIND = { projectile: 'Projétil', creature: 'Criatura', effect: 'Efeito' };
const KIND_CLS = { projectile: 'bg-orange-500/15 text-orange-300', creature: 'bg-fuchsia-500/15 text-fuchsia-300', effect: 'bg-sky-500/15 text-sky-300' };
const SIZE_LABEL = { normal: 'Normal · quadro 48×48 u (192 px)', large: 'Grande · quadro 64×64 u (256 px)', boss: 'Boss · quadro 120×120 u (360 px)' };
const totalAssets = allZombies.reduce((n, z) => n + allAssets(z).length, 0);

const animTabs = (ch) => {
  const tabs = STD_ANIMS.map((id) => ({ id, ok: !!ch.animations[id], short: SHORT[id], reason: ch.unavailable?.[id] ?? 'Esta animação não se aplica a este personagem.' }));
  Object.keys(ch.animations).filter((k) => !STD_ANIMS.includes(k)).forEach((id) => tabs.push({ id, ok: true, extra: true, short: ch.animations[id].label }));
  return tabs;
};

function ZombieThumb({ ch }) {
  const ref = useRef(null);
  useEffect(() => { drawZombieThumb(ref.current, ch, 48); }, [ch]);
  return <canvas ref={ref} style={{ width: 48, height: 48 }} className="vz-thumb shrink-0" />;
}

function AssetThumb({ asset }) {
  const ref = useRef(null);
  useEffect(() => {
    let raf = 0;
    const a = asset.animations[asset.defaultAnim];
    const loop = (now) => {
      const cyc = a.loop ? a.duration : a.duration + 0.8, tt = ((now / 1000) % cyc) / a.duration;
      drawAssetThumb(ref.current, asset, asset.defaultAnim, Math.min(1, tt), 44);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [asset]);
  return <canvas ref={ref} style={{ width: 44, height: 44 }} className="vz-checker shrink-0 rounded-md" />;
}

function StageCanvas({ playerRef, opts, onProgress }) {
  const wrap = useRef(null), cv = useRef(null);
  useEffect(() => {
    const p = new StagePlayer(cv.current);
    playerRef.current = p;
    const fit = () => { const r = wrap.current.getBoundingClientRect(); p.resize(Math.max(200, r.width), Math.max(200, r.height), Math.min(2, window.devicePixelRatio || 1)); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(wrap.current);
    p.onProgress = onProgress;
    p.set(opts);
    p.start();
    return () => { p.stop(); ro.disconnect(); };
  }, []);
  useEffect(() => { playerRef.current && playerRef.current.set(opts); });
  return <div ref={wrap} className="absolute inset-0"><canvas ref={cv} className="vz-canvas" /></div>;
}

function Gallery({ onPick, current }) {
  const [anim, setAnim] = useState('idle');
  const refs = useRef({});
  useEffect(() => {
    let raf = 0; const dpr = Math.min(2, window.devicePixelRatio || 1), W = 156, H = 132;
    const loop = (now) => {
      for (const ch of allZombies) {
        const c = refs.current[ch.id]; if (!c) continue;
        if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr; }
        const name = ch.animations[anim] ? anim : 'idle', a = ch.animations[name];
        const cyc = a.loop ? a.duration : a.duration + (a.hold || 0.6), tt = Math.min(1, ((now / 1000) % cyc) / a.duration);
        const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        drawBody(ctx, ch, name, tt, W / 2, H / 2 - 4, 3.3);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  return (
    <div className="vz-scroll flex-1 overflow-y-auto p-4">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-zinc-100">Comparação lado a lado — todos os {allZombies.length} personagens</h2>
        <span className="text-xs text-zinc-500">confira silhueta, cabeça, rosto, cabelo, roupa e proporções</span>
        <div className="ml-auto flex gap-1">
          {['idle', 'walk', 'attack', 'hurt'].map((k) => (
            <button key={k} onClick={() => setAnim(k)} className={`rounded-md px-2.5 py-1 text-xs ${anim === k ? 'bg-emerald-500 text-black' : 'bg-white/5 hover:bg-white/10'}`}>{SHORT[k]}</button>
          ))}
        </div>
      </div>
      {groups.map((g) => (
        <section key={g.id} className="mb-6">
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-300/80">{g.label}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(156px,1fr))] gap-3">
            {g.zombies.map((z) => (
              <button key={z.id} onClick={() => onPick(z.id)} className={`group overflow-hidden rounded-xl border text-left transition ${current === z.id ? 'border-emerald-400/70' : 'border-white/10 hover:border-white/30'} bg-[#141d18]`}>
                <canvas ref={(el) => (refs.current[z.id] = el)} style={{ width: '100%', height: 132 }} className="vz-thumb block rounded-none" />
                <div className="px-2.5 py-1.5"><div className="truncate text-xs font-medium text-zinc-100">{z.name}</div><div className="truncate text-[10px] text-zinc-500">{z.clothing.split(':')[0]}</div></div>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Btn({ on, children, ...p }) {
  return <button {...p} className={`rounded-md border px-2 py-1 text-xs transition ${on ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200' : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'}`}>{children}</button>;
}
function Check({ v, set, label }) {
  return <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-300"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} className="accent-emerald-400" />{label}</label>;
}

export default function App() {
  const [mode, setMode] = useState('viewer');
  const [zid, setZid] = useState('comum');
  const ch = useMemo(() => allZombies.find((z) => z.id === zid), [zid]);
  const group = useMemo(() => groups.find((g) => g.zombies.includes(ch)), [ch]);
  const assets = useMemo(() => allAssets(ch), [ch]);
  const tabs = useMemo(() => animTabs(ch), [ch]);
  const [anim, setAnim] = useState('idle');
  const [asset, setAsset] = useState(null);
  const [assetAnim, setAssetAnim] = useState(null);
  const [na, setNa] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [angle, setAngle] = useState(0);
  const [repeat, setRepeat] = useState(true);
  const [showRef, setShowRef] = useState(true);
  const [showFrame, setShowFrame] = useState(false);
  const [showOrigin, setShowOrigin] = useState(true);
  const [progress, setProgress] = useState(0);
  const playerRef = useRef(null);

  const pickZombie = (id) => { setZid(id); setAnim('idle'); setAsset(null); setAssetAnim(null); setNa(null); setMode('viewer'); setPlaying(true); };
  const pickAnim = (t) => { if (!t.ok) { setNa(t); return; } setNa(null); setAnim(t.id); setAsset(null); setAssetAnim(null); setPlaying(true); };
  const pickAsset = (a) => { setAsset(a); setAssetAnim(a.defaultAnim); setNa(null); setPlaying(true); };

  const cur = asset ? asset.animations[assetAnim || asset.defaultAnim] : ch.animations[anim];
  const frames = cur.frames, frameNo = Math.min(frames, Math.floor(progress * frames) + 1);
  const opts = { character: ch, anim, asset, assetAnim, zoom, angle, playing, speed, repeat, showRef, showFrame, showOrigin };

  const step = (d) => {
    const p = playerRef.current; if (!p) return;
    const c = p.current(), u = p.progress(), n = Math.round(u * c.frames) + d;
    const nu = c.loop ? ((n % c.frames) + c.frames) % c.frames / c.frames : Math.max(0, Math.min(1, n / (c.frames - 1 || 1)));
    setPlaying(false); p.set({ playing: false }); p.seek(nu); setProgress(nu);
  };
  useEffect(() => {
    const k = (e) => {
      if (mode !== 'viewer' || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); setPlaying((v) => !v); }
      if (e.code === 'ArrowRight') step(1);
      if (e.code === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  return (
    <div className="vz-root flex min-h-screen flex-col bg-[#0e1410] text-zinc-200 lg:h-screen">
      <header className="flex flex-wrap items-center gap-3 border-b border-white/10 bg-[#121a15] px-4 py-2">
        <span className="text-xl">🧟</span>
        <h1 className="text-base font-semibold tracking-tight">Visualizador de Zumbis 2D</h1>
        <span className="hidden text-xs text-zinc-500 md:inline">{allZombies.length} personagens · {totalAssets} assets separados · apenas visual, sem gameplay</span>
        <nav className="ml-auto flex gap-1">
          <Btn on={mode === 'viewer'} onClick={() => setMode('viewer')}>Visualizador</Btn>
          <Btn on={mode === 'gallery'} onClick={() => setMode('gallery')}>Comparar todos</Btn>
        </nav>
      </header>

      {mode === 'gallery' ? <Gallery onPick={pickZombie} current={zid} /> : (
        <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
          {/* 1. CATEGORIA → ZUMBI */}
          <aside className="vz-scroll max-h-64 shrink-0 overflow-y-auto border-b border-white/10 bg-[#101712] lg:max-h-none lg:w-64 lg:border-b-0 lg:border-r">
            {groups.map((g) => (
              <section key={g.id}>
                <h3 className="sticky top-0 z-10 bg-[#121a15] px-3 py-1.5 text-[10.5px] font-semibold uppercase leading-tight tracking-wide text-emerald-300/80">{g.label}</h3>
                {g.zombies.map((z) => (
                  <button key={z.id} onClick={() => pickZombie(z.id)} className={`flex w-full items-center gap-2.5 px-3 py-1.5 text-left transition ${z.id === zid ? 'bg-emerald-400/10 shadow-[inset_3px_0_0_#34d399]' : 'hover:bg-white/5'}`}>
                    <ZombieThumb ch={z} />
                    <span className="min-w-0"><span className="block truncate text-[13px] text-zinc-100">{z.name}</span><span className="block truncate text-[10px] text-zinc-500">{Object.keys(z.animations).length} animações · {allAssets(z).length} assets</span></span>
                  </button>
                ))}
              </section>
            ))}
          </aside>

          {/* 2. ANIMAÇÃO + PALCO */}
          <main className="flex min-w-0 flex-1 flex-col lg:min-h-0">
            <div className="border-b border-white/10 bg-[#111913] px-3 pt-2">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
                <span>{group.label}</span><span>›</span><b className="text-zinc-100">{ch.name}</b><span>›</span>
                <span className="text-emerald-300">{asset ? `asset: ${asset.label}` : cur.label}</span>
              </div>
              <div className="vz-scroll flex gap-1 overflow-x-auto pb-2">
                <span className="mr-1 self-center whitespace-nowrap text-[10px] uppercase tracking-wide text-zinc-500">Animações de {ch.name.split(' ')[0]}:</span>
                {tabs.map((t) => (
                  <button key={t.id} onClick={() => pickAnim(t)} title={t.ok ? t.short : `N/A — ${t.reason}`}
                    className={`whitespace-nowrap rounded-md border px-2.5 py-1 text-xs transition ${!t.ok ? 'vz-tab-na border-white/5 text-zinc-600 line-through' : !asset && anim === t.id ? 'border-emerald-400 bg-emerald-400 font-medium text-black' : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10'} ${na && na.id === t.id ? 'ring-1 ring-amber-400/60' : ''}`}>
                    {t.short}{!t.ok && <span className="ml-1 text-[9px] no-underline">N/A</span>}
                  </button>
                ))}
              </div>
            </div>
            {na && <div className="vz-pop border-b border-amber-400/20 bg-amber-400/10 px-4 py-2 text-xs text-amber-200">⚠ <b>{ch.name}</b> não possui a animação “{SHORT[na.id]}” ({na.id}). {na.reason}</div>}
            {asset && (
              <div className="vz-pop flex flex-wrap items-center gap-2 border-b border-sky-400/20 bg-sky-400/10 px-4 py-2 text-xs text-sky-100">
                Asset separado de <b>{ch.name}</b>: <b>{asset.label}</b> ({KIND[asset.kind]}) — preview isolado.
                {Object.keys(asset.animations).length > 1 && Object.entries(asset.animations).map(([k, a]) => <Btn key={k} on={(assetAnim || asset.defaultAnim) === k} onClick={() => setAssetAnim(k)}>{a.label}</Btn>)}
                <button onClick={() => { setAsset(null); setAssetAnim(null); }} className="ml-auto rounded-md bg-white/10 px-2 py-1 hover:bg-white/20">← voltar ao personagem</button>
              </div>
            )}

            <div className="relative h-[420px] overflow-hidden lg:h-auto lg:min-h-0 lg:flex-1">
              <StageCanvas playerRef={playerRef} opts={opts} onProgress={setProgress} />
              <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/55 px-3 py-1.5 text-xs backdrop-blur">
                <div className="font-semibold text-white">{ch.name}</div>
                <div className="text-emerald-300">{asset ? asset.id : `${cur.label}`}</div>
              </div>
              <div className="pointer-events-none absolute right-3 top-3 rounded-lg bg-black/55 px-2.5 py-1 font-mono text-[11px] text-zinc-300 backdrop-blur">quadro {frameNo}/{frames} · {cur.duration.toFixed(2)}s · {cur.loop ? 'loop' : 'uma vez'}</div>
              {!asset && cur.description && <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-lg bg-black/60 px-3 py-2 text-xs leading-relaxed text-zinc-200 backdrop-blur">{cur.description}</div>}
            </div>

            {/* controles */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 bg-[#111913] px-3 py-2">
              <div className="flex items-center gap-1">
                <Btn onClick={() => step(-1)} title="Quadro anterior (←)">⏮</Btn>
                <Btn on={playing} onClick={() => setPlaying((v) => !v)} title="Reproduzir/pausar (espaço)">{playing ? '⏸ Pausar' : '▶ Reproduzir'}</Btn>
                <Btn onClick={() => step(1)} title="Próximo quadro (→)">⏭</Btn>
              </div>
              <input type="range" min={0} max={1000} value={Math.round(progress * 1000)} className="vz-range min-w-[140px] flex-1"
                onChange={(e) => { const u = +e.target.value / 1000; setPlaying(false); playerRef.current && (playerRef.current.set({ playing: false }), playerRef.current.seek(u)); setProgress(u); }} />
              <label className="flex items-center gap-1.5 text-xs text-zinc-400">Velocidade
                <select value={speed} onChange={(e) => setSpeed(+e.target.value)} className="rounded border border-white/10 bg-[#0e1410] px-1.5 py-1 text-xs">
                  {[0.1, 0.25, 0.5, 1, 1.5, 2].map((s) => <option key={s} value={s}>{s}×</option>)}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-xs text-zinc-400">Zoom<input type="range" min={0.4} max={2.5} step={0.05} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="vz-range w-24" /></label>
              <label className="flex items-center gap-1.5 text-xs text-zinc-400">Direção
                <input type="range" min={0} max={360} step={5} value={angle} onChange={(e) => setAngle(+e.target.value)} className="vz-range w-24" disabled={!!asset} />
                <span className="w-9 font-mono text-[11px] text-zinc-300">{angle}°</span>
              </label>
              <div className="flex gap-1">{[['→', 0], ['↘', 45], ['↓', 90], ['↙', 135], ['←', 180], ['↖', 225], ['↑', 270], ['↗', 315]].map(([l, a]) => <button key={a} onClick={() => setAngle(a)} className={`h-6 w-6 rounded text-xs ${angle === a ? 'bg-emerald-400 text-black' : 'bg-white/5 hover:bg-white/10'}`}>{l}</button>)}</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <Check v={repeat} set={setRepeat} label="repetir" />
                <Check v={showRef} set={setShowRef} label="ref. 32×32" />
                <Check v={showFrame} set={setShowFrame} label="quadro do sprite" />
                <Check v={showOrigin} set={setShowOrigin} label="origem/direção" />
              </div>
            </div>
          </main>

          {/* 3. FICHA / ASSETS / EXPORTAÇÃO */}
          <aside className="vz-scroll shrink-0 overflow-y-auto border-t border-white/10 bg-[#101712] p-4 lg:w-80 lg:border-l lg:border-t-0">
            <h2 className="text-lg font-semibold leading-tight text-white">{ch.name}</h2>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[10px]"><span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-300">{group.label}</span>{ch.gameId && <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-zinc-300">id: {ch.gameId}</span>}</div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-300">{ch.description}</p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400"><b className="text-zinc-300">Roupa:</b> {ch.clothing}</p>

            <h3 className="mb-1.5 mt-4 text-[10.5px] font-semibold uppercase tracking-wide text-zinc-500">Paleta</h3>
            <div className="flex flex-wrap gap-1">{Object.entries(ch.palette).filter(([, v]) => typeof v === 'string' && v[0] === '#').map(([k, v]) => <span key={k} title={`${k}: ${v}`} className="h-5 w-5 rounded border border-white/20" style={{ background: v }} />)}</div>

            <h3 className="mb-1.5 mt-4 text-[10.5px] font-semibold uppercase tracking-wide text-zinc-500">Animações de {ch.name.split(' ')[0]}</h3>
            <ul className="space-y-1 text-xs">
              {tabs.map((t) => (
                <li key={t.id} className="flex items-baseline gap-2">
                  <span className={`w-14 shrink-0 font-mono text-[11px] ${t.ok ? 'text-emerald-300' : 'text-zinc-600'}`}>{t.id.replace('charge-', 'c-')}</span>
                  {t.ok ? <span className="text-zinc-300">{ch.animations[t.id].frames} quadros · {ch.animations[t.id].duration.toFixed(2)}s · {ch.animations[t.id].loop ? 'loop' : 'uma vez'}</span> : <span className="text-amber-300/70">não existe — {t.reason}</span>}
                </li>
              ))}
            </ul>

            <h3 className="mb-1.5 mt-4 text-[10.5px] font-semibold uppercase tracking-wide text-zinc-500">Assets separados ({assets.length})</h3>
            <div className="space-y-1.5">
              {assets.map((a) => (
                <div key={a.folder + a.id} className={`flex items-center gap-2.5 rounded-lg border p-1.5 transition ${asset && asset.id === a.id ? 'border-sky-400/60 bg-sky-400/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.07]'}`}>
                  <button onClick={() => pickAsset(a)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                    <AssetThumb asset={a} />
                    <span className="min-w-0"><span className="block truncate text-xs text-zinc-100">{a.label}</span><span className="flex items-center gap-1.5"><span className={`rounded px-1 text-[9px] ${KIND_CLS[a.kind]}`}>{KIND[a.kind]}</span><span className="truncate font-mono text-[9px] text-zinc-500">assets/{a.folder}/{a.id}.js</span></span></span>
                  </button>
                  <button onClick={() => downloadAssetSheet(a)} title="Baixar spritesheet PNG + JSON deste asset" className="rounded bg-white/10 px-1.5 py-1 text-[10px] hover:bg-white/20">PNG</button>
                </div>
              ))}
            </div>

            <h3 className="mb-1.5 mt-4 text-[10.5px] font-semibold uppercase tracking-wide text-zinc-500">Ficha técnica</h3>
            <dl className="space-y-1 text-[11px] text-zinc-400">
              <div><dt className="inline text-zinc-500">Tamanho: </dt><dd className="inline">{SIZE_LABEL[ch.size]}</dd></div>
              <div><dt className="inline text-zinc-500">Origem: </dt><dd className="inline">centro do quadro = centro do tronco ({ch.frame.cell * ch.frame.ppu / 2}, {ch.frame.cell * ch.frame.ppu / 2}) px</dd></div>
              <div><dt className="inline text-zinc-500">Direção inicial: </dt><dd className="inline">+X (→, ângulo 0)</dd></div>
              <div><dt className="inline text-zinc-500">Código: </dt><dd className="inline font-mono text-[10px]">src/zombies/{ch.folder}/</dd></div>
              <div><dt className="inline text-zinc-500">Exportações: </dt><dd className="inline font-mono text-[10px]">exports/{ch.folder}/</dd></div>
            </dl>
            <button onClick={() => downloadCharacterSheet(ch)} className="mt-4 w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-black transition hover:bg-emerald-400">⬇ Baixar spritesheet PNG + JSON de {ch.name.split(' ')[0]}</button>
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">Atalhos: espaço = reproduzir/pausar · ← → = quadro a quadro. O spritesheet contém só o corpo; efeitos, projéteis e criaturas têm sheets próprios.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
