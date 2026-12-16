// The hero laptop, a 14" machine modelled in three.js: the lid opens, the
// screen types code and runs a small embedding model, the visitor can drag
// to turn it and click to take it apart. Loaded with import() after the page
// is interactive, so it never delays the first paint.
// Material and canvas colours are hex because WebGL can't read CSS tokens;
// they mirror the tokens in styles/tokens.css.
import * as T from 'three';

const CODE = `from fastapi import FastAPI, Depends
from pydantic import BaseModel
from db import session, Vendor
from embed import encoder

app = FastAPI(title="t-vendor")

class MatchQuery(BaseModel):
    source_lang: str
    target_lang: str
    service: str
    brief: str
    limit: int = 10

@app.post("/vendors/match")
async def match(q: MatchQuery, db=Depends(session)):
    # embed the project brief once
    vec = encoder.encode(q.brief, normalize=True)
    rows = await db.fetch(
        """
        SELECT id, name, rating,
               1 - (profile_vec <=> $1) AS score
        FROM vendors
        WHERE $2 = ANY(languages)
          AND $3 = ANY(languages)
          AND $4 = ANY(services)
        ORDER BY profile_vec <=> $1
        LIMIT $5
        """,
        vec, q.source_lang, q.target_lang,
        q.service, q.limit,
    )
    return [Vendor.from_row(r) for r in rows]

@app.websocket("/tasks/live")
async def live(ws):
    await ws.accept()
    async for event in redis.subscribe("tasks"):
        await ws.send_json(event)
`.split('\n');

const OUT = '1. Legal translator, ar→en · score 0.91  2. Contract reviewer, ar→en · score 0.88  3. Certified translator, ar→en · score 0.86 ';

export function mountLaptop({ canvas: cv, hero, copybox, nav, tags, onApart, onReady }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.outputEncoding = T.sRGBEncoding;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 100);

  // lights: light studio, one green accent from the screen
  scene.add(new T.HemisphereLight(0xffffff, 0xb8c2bc, 0.85));
  const key = new T.DirectionalLight(0xffffff, 0.9);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new T.DirectionalLight(0xffffff, 0.35);
  rim.position.set(4, 3, -5);
  scene.add(rim);
  const glow = new T.PointLight(0x3fdc95, 0.5, 4);
  glow.position.set(0, 0.9, 0.2);
  scene.add(glow);

  // real-ish 14" laptop: 312 x 221 x 15.5 mm, units are 100 mm
  const W = 3.12, D = 2.21, BH = 0.09, LH = 0.06;
  const rr = (w, h, r) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const slab = (w, d, h, r, bev) => {
    const g = new T.ExtrudeGeometry(rr(w, d, r), { depth: h - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 });
    g.rotateX(-Math.PI / 2); g.translate(0, bev, 0);
    return g;
  };
  const alu = new T.MeshStandardMaterial({ color: 0x8e949a, roughness: 0.5, metalness: 0.4 });
  const dark = new T.MeshStandardMaterial({ color: 0x1a1d1f, roughness: 0.7, metalness: 0.1 });
  const lap = new T.Group();
  scene.add(lap);
  const M = (c, r = 0.6, m = 0.1, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e || 0 });
  const box = (w, h, d, mat, x, y, z, g) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat); o.position.set(x, y + h / 2, z); o.castShadow = true; g.add(o); return o; };
  const cyl = (r, h, mat, x, y, z, g, seg = 28) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), mat); o.position.set(x, y + h / 2, z); o.castShadow = true; g.add(o); return o; };
  const layer = () => { const g = new T.Group(); lap.add(g); return g; };
  const BC = 0.03; // bottom case height; the top case sits on it and hides the internals

  // 1 bottom case: plate, rubber feet, intake slots
  const gBottom = layer();
  const bot = new T.Mesh(slab(W, D, BC, 0.16, 0.01), alu);
  bot.castShadow = bot.receiveShadow = true;
  gBottom.add(bot);
  const rub = M(0x2a2d30, 0.9);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(0.07, 0.012, rub, a * (W / 2 - 0.28), -0.012, b * (D / 2 - 0.26), gBottom));
  for (let i = 0; i < 18; i++) box(0.06, 0.004, 0.012, M(0x3b4045, 0.8), -0.6 + i * 0.07, BC - 0.002, -D / 2 + 0.22, gBottom);

  // 2 internals: logic board, SoC, memory, SSD, fans, heat pipe, battery, speakers
  const gBoard = layer();
  const pcb = M(0x0f3d2b, 0.55, 0.1), chip = M(0x16191b, 0.35, 0.3), gold = M(0xb08a3e, 0.35, 0.7), cell = M(0x30363b, 0.5, 0.2), cop = M(0xb46a3c, 0.3, 0.75);
  box(W * 0.6, 0.012, D * 0.36, pcb, 0, BC, -D * 0.25, gBoard);
  box(0.36, 0.02, 0.36, chip, -0.15, BC + 0.012, -D * 0.26, gBoard);
  box(0.2, 0.008, 0.2, M(0x00a862, 0.35, 0.2, 0x0a4a2c), -0.15, BC + 0.032, -D * 0.26, gBoard);
  for (let i = 0; i < 4; i++) box(0.12, 0.012, 0.08, chip, 0.17 + (i % 2) * 0.15, BC + 0.012, -D * 0.33 + (i >> 1) * 0.12, gBoard);
  box(0.5, 0.01, 0.12, M(0x22262a, 0.4, 0.3), 0.5, BC + 0.012, -D * 0.14, gBoard);
  box(0.08, 0.006, 0.1, gold, 0.78, BC + 0.012, -D * 0.14, gBoard);
  const fans = [-1, 1].map((s) => {
    const f = new T.Group();
    f.position.set(s * 1.05, BC + 0.002, -D * 0.27);
    gBoard.add(f);
    cyl(0.3, 0.045, M(0x1d2124, 0.6, 0.2), 0, 0, 0, f, 40);
    const rot = new T.Group();
    rot.position.y = 0.047;
    f.add(rot);
    for (let i = 0; i < 11; i++) {
      const b = new T.Mesh(new T.BoxGeometry(0.2, 0.004, 0.035), M(0x4b5258, 0.5, 0.2));
      b.position.set(0.13 * Math.cos((i / 11) * 6.283), 0, 0.13 * Math.sin((i / 11) * 6.283));
      b.rotation.y = (-i / 11) * 6.283 + 0.5;
      rot.add(b);
    }
    cyl(0.06, 0.008, M(0x6f767c, 0.4, 0.5), 0, 0, 0, rot);
    return rot;
  });
  const pipe = new T.Mesh(
    new T.TubeGeometry(
      new T.CatmullRomCurve3([
        new T.Vector3(-1.05, BC + 0.036, -D * 0.27 + 0.32),
        new T.Vector3(-0.6, BC + 0.036, -D * 0.17),
        new T.Vector3(-0.15, BC + 0.036, -D * 0.26),
        new T.Vector3(0.4, BC + 0.036, -D * 0.38),
        new T.Vector3(1.05, BC + 0.036, -D * 0.27 + 0.32),
      ]),
      60, 0.016, 10,
    ),
    cop,
  );
  pipe.castShadow = true;
  gBoard.add(pipe);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    box(0.74, 0.04, 0.42, cell, -0.8 + i * 0.8, BC, 0.2 + j * 0.46, gBoard);
    box(0.5, 0.002, 0.08, M(0xd8dcdf, 0.7), -0.8 + i * 0.8, BC + 0.04, 0.2 + j * 0.46, gBoard);
  }
  [-1, 1].forEach((s) => box(0.16, 0.035, 0.62, M(0x26292c, 0.8), s * 1.36, BC, -D * 0.18, gBoard));
  box(0.2, 0.012, 0.06, gold, 0, BC, -0.02, gBoard); // battery connector

  // 3 top case with the keyboard well and trackpad
  const gTop = layer();
  const top = new T.Mesh(slab(W, D, BH - BC, 0.16, 0.016), alu);
  top.position.y = BC;
  top.castShadow = top.receiveShadow = true;
  gTop.add(top);
  const well = new T.Mesh(new T.PlaneGeometry(W * 0.86, D * 0.42), M(0x6f757b, 0.6));
  well.rotation.x = -Math.PI / 2;
  well.position.set(0, BH + 0.001, -D * 0.16);
  gTop.add(well);
  const pad = new T.Mesh(new T.PlaneGeometry(W * 0.36, D * 0.28), M(0x7d838a, 0.4, 0.3));
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, BH + 0.002, D * 0.27);
  gTop.add(pad);
  [-1, 1].forEach((s) => { for (let r = 0; r < 9; r++) for (let c = 0; c < 3; c++) box(0.012, 0.001, 0.012, M(0x2a2e31, 0.9), s * 1.39 + (c - 1) * 0.035, BH, -D * 0.34 + r * 0.045, gTop); });

  // 4 keycaps, instanced: 6 rows x 14
  const gKeys = layer();
  const keyG = new T.BoxGeometry(1, 1, 1);
  keyG.translate(0, 0.5, 0);
  const kw = (W * 0.86) / 14, kd = (D * 0.42) / 6, nk = 84;
  const keys = new T.InstancedMesh(keyG, dark, nk);
  const m4 = new T.Matrix4();
  let n = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
    let sx = kw * 0.82, x = -W * 0.43 + kw * (c + 0.5);
    if (r === 5 && c >= 4 && c <= 9) {
      if (c !== 4) { m4.makeScale(0, 0, 0); keys.setMatrixAt(n++, m4); continue; }
      sx = kw * 6 - kw * 0.18;
      x = -W * 0.43 + kw * 7;
    }
    m4.compose(new T.Vector3(x, BH, -D * 0.16 - D * 0.21 + kd * (r + 0.5)), new T.Quaternion(), new T.Vector3(sx, r === 0 ? 0.012 : 0.016, kd * (r === 0 ? 0.55 : 0.8)));
    keys.setMatrixAt(n++, m4);
  }
  keys.castShadow = true;
  gKeys.add(keys);

  // 5 lid shell + 6 display panel, on a hinge at the back edge
  const hinge = new T.Group();
  hinge.position.set(0, BH + 0.018, -D / 2 + 0.02);
  gTop.add(hinge);
  const lidPiv = new T.Group();
  hinge.add(lidPiv);
  const lid = new T.Mesh(slab(W, D, LH, 0.16, 0.015), alu);
  lid.castShadow = true;
  lid.position.set(0, 0, D / 2);
  lidPiv.add(lid);
  const gPanel = new T.Group();
  lidPiv.add(gPanel);
  const bez = new T.Mesh(new T.PlaneGeometry(W * 0.97, D * 0.95), M(0x0c0e0f, 0.3));
  bez.rotation.x = Math.PI / 2;
  bez.position.set(0, -0.001, D / 2);
  gPanel.add(bez);
  const panelBack = box(W * 0.95, 0.012, D * 0.93, M(0x2a2f33, 0.6, 0.3), 0, 0.0, D / 2, gPanel);
  box(0.5, 0.003, 0.12, gold, 0, 0.004, 0.08, gPanel); // display flex cable
  const SW = 1280, SH = 800, sc = document.createElement('canvas');
  sc.width = SW;
  sc.height = SH;
  const sx = sc.getContext('2d');
  const tex = new T.CanvasTexture(sc);
  tex.encoding = T.sRGBEncoding;
  tex.anisotropy = R.capabilities.getMaxAnisotropy();
  const scr = new T.Mesh(new T.PlaneGeometry(W * 0.92, (W * 0.92 * SH) / SW), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.rotation.x = Math.PI / 2;
  scr.position.set(0, -0.002, D / 2 + 0.03);
  gPanel.add(scr);
  // the panel stack sits inside the lid when assembled: shift its back plate into the lid's thickness
  panelBack.position.y = 0.006;

  // labels for the take-apart view: [name, group, point in that group's space]
  const PARTS = [
    ['Display panel', gPanel, [W * 0.3, -0.002, D * 0.62]],
    ['Keycaps', gKeys, [0.95, BH + 0.016, -D * 0.3]],
    ['Trackpad', gTop, [-0.35, BH, D * 0.3]],
    ['Logic board', gBoard, [0.62, BC + 0.012, -0.2]],
    ['SoC', gBoard, [-0.15, BC + 0.04, -D * 0.26]],
    ['Fans and heat pipe', gBoard, [-1.05, BC + 0.05, -D * 0.27]],
    ['Battery', gBoard, [-0.8, BC + 0.042, 0.66]],
    ['Bottom case', gBottom, [W * 0.44, BC, D * 0.36]],
  ].map(([name, group, p]) => {
    const el = document.createElement('div');
    el.className = 'ptag';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i><span></span>';
    el.lastChild.textContent = name;
    tags.appendChild(el);
    return { el, group, local: new T.Vector3(...p) };
  });

  // contact shadow + shadow catcher
  const gc = document.createElement('canvas');
  gc.width = gc.height = 128;
  const gx = gc.getContext('2d');
  const gr = gx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.35)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  gx.fillStyle = gr;
  gx.fillRect(0, 0, 128, 128);
  const blob = new T.Mesh(new T.PlaneGeometry(W * 1.5, D * 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(gc), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = -0.002;
  scene.add(blob);
  const catcher = new T.Mesh(new T.PlaneGeometry(20, 20), new T.ShadowMaterial({ opacity: 0.12, polygonOffset: true, polygonOffsetFactor: -1 }));
  catcher.rotation.x = -Math.PI / 2;
  catcher.receiveShadow = true;
  scene.add(catcher);

  // ---------- screen content: editor + model running ----------
  const KW = /^(import|from|class|def|return|for|in|async|await|yield|with|as|self|super)$/;
  const toks = CODE.map((l) => {
    const out = [];
    const re = /(#.*$)|("[^"]*")|(@\w+)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|(.)/g;
    let m;
    while ((m = re.exec(l))) {
      let c = '#d7dde0';
      const s = m[0];
      if (m[1]) c = '#6b7a73';
      else if (m[2]) c = '#e6c07b';
      else if (m[3]) c = '#c792ea';
      else if (m[4]) c = '#f78c6c';
      else if (m[5]) { if (KW.test(s)) c = '#3fdc95'; else if (/^[A-Z]/.test(s)) c = '#82aaff'; else if (l[re.lastIndex] === '(') c = '#89ddff'; }
      else if (m[7]) c = '#8fa39a';
      out.push([s, c]);
    }
    return out;
  });
  const total = CODE.reduce((a, l) => a + l.length + 1, 0);
  const outW = OUT.split(/(?<= )/);
  const LAY = [5, 7, 7, 5];
  const mono = '"JetBrains Mono", ui-monospace, monospace';
  function drawScreen(t) {
    const c = sx;
    c.fillStyle = '#0d1110';
    c.fillRect(0, 0, SW, SH);
    // file bar
    c.fillStyle = '#151b19';
    c.fillRect(0, 0, SW, 40);
    c.font = '500 16px ' + mono;
    c.fillStyle = '#9fb2a7';
    c.fillText('t_vendor/api.py', 24, 26);
    c.fillStyle = '#3fdc95';
    c.fillText('● encoder · running', SW - 232, 26);
    // editor
    const EW = 720, lh = 30, top = 58, vis = Math.floor((SH - 90 - top) / lh);
    const cps = 38, cyc = total / cps + 4, ch = reduce ? total : Math.min(total, (((t + 9) % cyc) * cps) | 0);
    let left = ch, lines = 0;
    const shown = [];
    for (let i = 0; i < CODE.length && left > 0; i++) { const take = Math.min(CODE[i].length, left); shown.push([i, take]); left -= CODE[i].length + 1; lines = i; }
    const first = Math.max(0, shown.length - vis);
    c.font = '400 21px ' + mono;
    for (let k = first; k < shown.length; k++) {
      const [i, take] = shown[k], y = top + (k - first) * lh + 20;
      c.fillStyle = '#3a4a43';
      c.textAlign = 'right';
      c.fillText(i + 1, 48, y);
      c.textAlign = 'left';
      let x = 66, used = 0;
      for (const [s, col] of toks[i]) { if (used >= take) break; const part = s.slice(0, take - used); c.fillStyle = col; c.fillText(part, x, y); x += c.measureText(part).width; used += s.length; }
      if (k === shown.length - 1 && ((t * 2) | 0) % 2 === 0) { c.fillStyle = '#3fdc95'; c.fillRect(x + 1, y - 18, 11, 24); }
    }
    c.fillStyle = '#1d2724';
    c.fillRect(EW, 40, 2, SH - 72);
    // right panel: model graph
    const px = EW + 2, pw = SW - px;
    c.fillStyle = '#0a0e0d';
    c.fillRect(px, 40, pw, SH - 72);
    c.font = '600 15px ' + mono;
    c.fillStyle = '#9fb2a7';
    c.fillText('embedding model · 384d', px + 24, 72);
    const gx0 = px + 50, gw = pw - 100, gy0 = 100, gh = 230;
    const pos = LAY.map((nn, L) => Array.from({ length: nn }, (_, j) => [gx0 + (gw * L) / (LAY.length - 1), gy0 + (gh * (j + 0.5)) / nn]));
    const ph = (t * 1.6) % LAY.length;
    for (let L = 0; L < LAY.length - 1; L++) for (const a of pos[L]) for (const b of pos[L + 1]) {
      const on = Math.max(0, 1 - Math.abs(ph - L - 0.5) * 1.6);
      c.strokeStyle = `rgba(63,220,149,${0.06 + on * 0.4 * (0.5 + 0.5 * Math.sin(a[1] * b[1] * 0.001 + t * 3))})`;
      c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
    pos.forEach((col, L) => col.forEach(([x, y], j) => {
      const act = 0.5 + 0.5 * Math.sin(t * 4 + j * 1.7 + L * 2.3), on = Math.max(0, 1 - Math.abs(ph - L) * 1.4);
      c.fillStyle = `rgba(63,220,149,${0.2 + 0.8 * act * on})`;
      c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
      c.strokeStyle = '#2f4a3e'; c.lineWidth = 1.5; c.stroke();
    }));
    // streamed output
    c.font = '600 14px ' + mono;
    c.fillStyle = '#6b7a73';
    c.fillText('> match("ar→en legal contracts")', px + 24, 372);
    const nw = reduce ? outW.length : ((t * 7) | 0) % (outW.length + 14);
    const txt = outW.slice(0, Math.min(nw, outW.length)).join('');
    c.font = '400 19px ' + mono;
    c.fillStyle = '#e8efe9';
    let line = '', ly = 404;
    const maxw = pw - 48;
    for (const w of txt.split(/(?<= )/)) { if (c.measureText(line + w).width > maxw) { c.fillText(line, px + 24, ly); ly += 26; line = ''; } line += w; }
    c.fillText(line, px + 24, ly);
    if (nw <= outW.length) { c.fillStyle = '#3fdc95'; c.fillRect(px + 24 + c.measureText(line).width, ly - 14, 8, 18); }
    // throughput chart
    const cy = SH - 210, chh = 110;
    c.font = '600 14px ' + mono;
    c.fillStyle = '#9fb2a7';
    c.fillText('matches / s', px + 24, cy - 10);
    const tps = 240 + Math.sin(t * 1.3) * 18 + Math.sin(t * 3.1) * 9;
    c.fillStyle = '#3fdc95';
    c.textAlign = 'right';
    c.fillText((tps | 0).toLocaleString('en-US'), SW - 24, cy - 10);
    c.textAlign = 'left';
    c.strokeStyle = '#1d2724';
    c.lineWidth = 1;
    for (let i = 0; i <= 3; i++) { c.beginPath(); c.moveTo(px + 24, cy + (i * chh) / 3); c.lineTo(SW - 24, cy + (i * chh) / 3); c.stroke(); }
    c.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = t - 6 + i * 0.1, v = 0.55 + 0.18 * Math.sin(u * 1.3) + 0.08 * Math.sin(u * 3.1) + 0.05 * Math.sin(u * 7.7);
      const x = px + 24 + ((pw - 48) * i) / 60, y = cy + chh * (1 - v);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.strokeStyle = '#3fdc95';
    c.lineWidth = 2.5;
    c.stroke();
    // status bar
    c.fillStyle = '#00a862';
    c.fillRect(0, SH - 32, SW, 32);
    c.font = '600 14px ' + mono;
    c.fillStyle = '#04140c';
    c.fillText(`Ln ${lines + 1}  ·  Python  ·  FastAPI  ·  PostgreSQL  ·  jobs ${20 + (((t * 3) | 0) % 5)} running`, 18, SH - 11);
    tex.needsUpdate = true;
  }

  // ---------- framing: fills any viewport ----------
  const ctr = new T.Vector3(0, 0.85, 0.1), RAD = 2.05;
  let vw = 1, vh = 1;
  function resize() {
    vw = hero.clientWidth;
    vh = hero.clientHeight;
    R.setPixelRatio(Math.min(devicePixelRatio, vw < 700 ? 1.75 : 2));
    R.setSize(vw, vh, false);
    const a = vw / vh, wide = a > 1.2;
    cam.aspect = a;
    const vf = T.MathUtils.degToRad(cam.fov) / 2, hf = Math.atan(Math.tan(vf) * a);
    // the laptop lives in a box that starts below the nav: right 58% on wide screens, above the copy on tall ones
    const hr = hero.getBoundingClientRect();
    const top = nav.getBoundingClientRect().bottom + 18;
    // on tall screens leave a little air between laptop and copy
    const bottom = wide ? vh - 72 : copybox.getBoundingClientRect().top - hr.top - 24;
    const useW = wide ? 0.58 : 0.94, useH = Math.max(0.2, (bottom - top) / vh);
    const dist = Math.max(RAD / Math.tan(Math.atan(Math.tan(hf) * useW)), RAD / Math.tan(Math.atan(Math.tan(vf) * useH)));
    cam.position.set(ctr.x, ctr.y + dist * 0.42, ctr.z + dist * 0.91);
    cam.lookAt(ctr);
    cam.setViewOffset(vw, vh, wide ? -vw * 0.21 : 0, vh / 2 - (top + bottom) / 2, vw, vh);
    cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(hero);
  resize();

  // ---------- interaction: drag to turn, click to take apart, sway when idle ----------
  let yaw = -0.35, tilt = 0, dragging = false, lx = 0, ly = 0, lastIn = -99, mx = 0, my = 0, downAt = null, apart = 0, ex = 0, clock = 0;
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const setApart = (v) => { apart = v; lastIn = clock; onApart?.(!!v); };
  const onDown = (e) => { dragging = true; lx = e.clientX; ly = e.clientY; downAt = [e.clientX, e.clientY, performance.now()]; cv.setPointerCapture(e.pointerId); lastIn = clock; };
  const onMove = (e) => {
    mx = e.clientX / vw - 0.5;
    my = e.clientY / vh - 0.5;
    if (!dragging) return;
    yaw += (e.clientX - lx) * 0.008;
    tilt = Math.max(-0.25, Math.min(0.35, tilt + (e.clientY - ly) * 0.004));
    lx = e.clientX;
    ly = e.clientY;
    lastIn = clock;
  };
  const onUp = (e) => {
    dragging = false;
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]), quick = performance.now() - downAt[2] < 400;
    downAt = null;
    if (moved > 6 || !quick) return;
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (ray.intersectObject(lap, true).length) setApart(apart ? 0 : 1);
  };
  const onCancel = () => { dragging = false; downAt = null; };
  const onKey = (e) => { if (e.key === 'Escape' && apart) setApart(0); };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onCancel);
  addEventListener('keydown', onKey);

  let prev = performance.now(), visible = true, frame = 0, raf = 0;
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
  io.observe(hero);
  const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 4));
  const inOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const st = (d) => inOut((ex - d) / (1 - 0.45)); // staggered stage of the take-apart
  const pv = new T.Vector3(), lapC = new T.Vector3();
  function placeTags(eAll) {
    const show = Math.max(0, Math.min(1, (eAll - 0.55) / 0.35));
    if (show === 0) { for (const p of PARTS) p.el.style.opacity = 0; return; }
    lap.getWorldPosition(lapC).project(cam);
    const midX = (lapC.x * 0.5 + 0.5) * vw;
    PARTS.forEach((p, i) => {
      pv.copy(p.local);
      p.group.localToWorld(pv).project(cam);
      const x = (pv.x * 0.5 + 0.5) * vw, y = (-pv.y * 0.5 + 0.5) * vh, flip = x < midX;
      p.el.classList.toggle('f', flip);
      p.el.style.transform = `translate(${(x + (flip ? 5 : -5)).toFixed(1)}px, ${y.toFixed(1)}px) translate(${flip ? '-100%' : '0'}, -50%)`;
      p.el.style.opacity = Math.max(0, Math.min(1, show * 1.6 - i * 0.06)).toFixed(3);
    });
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.1, (now - prev) / 1000);
    prev = now;
    if (!visible) return;
    clock += dt;
    const open = reduce ? 1 : ease((clock - 0.4) / 1.8);
    lidPiv.rotation.x = -(Math.PI / 2 + 0.32) * open; // ~108° open
    ex = reduce ? apart : ex + (apart - ex) * (1 - Math.exp(-dt * 2.2));
    if (Math.abs(apart - ex) < 0.001) ex = apart;
    const e0 = st(0), e1 = st(0.1), e2 = st(0.25), e3 = st(0.4), eAll = inOut(ex);
    gBottom.position.set(0, -0.75 * e0, 0.85 * e0);
    gTop.position.set(0, 0.85 * e1, -1.05 * e1);
    gKeys.position.set(0, 0.85 * e1 + 0.55 * e2, -1.05 * e1 + 0.25 * e2);
    gPanel.position.y = -0.55 * e3;
    lap.position.set(0, 0.42 * eAll + (reduce ? 0 : Math.sin(clock * 1.1) * 0.02), 0.1 * eAll);
    lap.scale.setScalar(1 - 0.4 * eAll);
    if (!reduce) fans.forEach((f, i) => (f.rotation.y += dt * (4 + 10 * eAll) * (i ? 1 : -1)));
    const idle = clock - lastIn > (apart ? 12 : 4) && !dragging;
    if (idle && !reduce) { yaw += (-0.35 + Math.sin(clock * 0.25) * 0.32 + mx * 0.25 - yaw) * 0.02; tilt += (my * 0.1 - tilt) * 0.03; }
    lap.rotation.y = yaw;
    lap.rotation.x = tilt * 0.5;
    glow.intensity = (0.35 * open + 0.1 * Math.sin(clock * 4) * open) * (1 - eAll * 0.6);
    if (frame++ % 2 === 0 || reduce) drawScreen(clock);
    R.render(scene, cam);
    placeTags(eAll);
  }

  drawScreen(0);
  raf = requestAnimationFrame(tick);
  onReady?.();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onCancel);
      removeEventListener('keydown', onKey);
      PARTS.forEach((p) => p.el.remove());
      scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); }); });
      R.dispose();
    },
  };
}
