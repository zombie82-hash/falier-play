// PROTOTYPE - NOT FOR PRODUCTION
// The world chart: projection, the land grid, distances and the autopilot's route finder.
// Chart coordinates are Mercator degrees: x is longitude, y is minus the Mercator latitude (north is
// up, as on the canvas). Mercator keeps angles true, so one unit of x or y is the same distance at a
// given latitude: kmPerUnit(lat). Reads window.WORLD (assets/world.js). No randomness, no time.
(function () {
  'use strict';
  const G = window.WORLD.grid, GW = G.w, GH = G.h, RES = G.res, LON0 = G.lon0, LAT0 = G.lat0;
  const N = GW * GH, D2R = Math.PI / 180;
  // the land grid, one byte a cell: 1 land, 0 sea
  const land = new Uint8Array(N);
  G.rle.split(',').forEach((row, j) => {
    let i = 0, v = 0;
    for (const s of row.split('.')) { const n = parseInt(s, 16); if (v) land.fill(1, j * GW + i, j * GW + i + n); i += n; v ^= 1; }
  });
  // cells within two steps of land, so routes keep a little sea room off the coast
  const near = new Uint8Array(N);
  {
    const q = new Int32Array(N); let h = 0, t = 0;
    for (let k = 0; k < N; k++) if (land[k]) { near[k] = 9; q[t++] = k; }
    const dist = new Uint8Array(N);
    while (h < t) {
      const k = q[h++], d = dist[k]; if (d >= 2) continue;
      const j = (k / GW) | 0, i = k - j * GW;
      for (const nk of [j * GW + (i + 1) % GW, j * GW + (i + GW - 1) % GW, k + GW, k - GW]) {
        if (nk < 0 || nk >= N || land[nk] || near[nk]) continue;
        near[nk] = d + 1; dist[nk] = d + 1; q[t++] = nk;
      }
    }
  }
  const mercY = lat => Math.log(Math.tan(Math.PI / 4 + lat * D2R / 2)) / D2R;
  const latOf = y => (2 * Math.atan(Math.exp(-y * D2R)) - Math.PI / 2) / D2R;
  const wrap = x => ((x + 180) % 360 + 360) % 360 - 180;
  const kmPerUnit = lat => 111.32 * Math.cos(lat * D2R);
  const cellI = lon => ((Math.floor((lon - LON0) / RES) % GW) + GW) % GW;
  const cellJ = lat => Math.floor((LAT0 - lat) / RES);
  /** True where the chart point (x, y) is land, or off the chart's north and south edges. */
  function landAt(x, y) {
    const j = cellJ(latOf(y)); if (j < 0 || j >= GH) return true;
    return land[j * GW + cellI(wrap(x))] === 1;
  }
  /** Great-circle distance in km. */
  function km(lat1, lon1, lat2, lon2) {
    const a = Math.sin((lat2 - lat1) * D2R / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin((lon2 - lon1) * D2R / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  /** Sea is clear along the chart's straight line from a to b (both chart points). */
  function clear(ax, ay, bx, by) {
    // fine steps: a coarse one can slip past the corner of a land cell the ship then runs into
    const dx = wrap(bx - ax), dy = by - ay, n = Math.max(2, Math.ceil(Math.hypot(dx, dy) / 0.012));
    for (let s = 1; s < n; s++) if (landAt(ax + dx * s / n, ay + dy * s / n)) return false;
    return true;
  }
  // A* over the grid, eight ways, no corner cutting; weighted to search less on long ocean crossings
  const gS = new Float32Array(N), par = new Int32Array(N), stamp = new Int32Array(N), shut = new Int32Array(N);
  let run = 0;
  function seaCell(i, j) { // the nearest sea cell to (i, j), searched outward
    for (let r = 0; r < 30; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const jj = j + dj; if (jj < 0 || jj >= GH) continue;
      const k = jj * GW + (i + di + GW) % GW; if (!land[k]) return k;
    }
    return j * GW + i;
  }
  const cosRow = new Float32Array(GH); for (let j = 0; j < GH; j++) cosRow[j] = Math.max(0.05, Math.cos((LAT0 - (j + 0.5) * RES) * D2R));
  /**
   * A sea route between two chart points: { pts: [{x, y}...] chart waypoints ending at b, km }.
   * Null when no route exists.
   */
  function route(ax, ay, bx, by) {
    run++;
    const s = seaCell(cellI(wrap(ax)), clamp(cellJ(latOf(ay)))), g = seaCell(cellI(wrap(bx)), clamp(cellJ(latOf(by))));
    const gj = (g / GW) | 0, gi = g - gj * GW;
    const hfun = k => { const j = (k / GW) | 0, i = k - j * GW; let di = Math.abs(i - gi); di = Math.min(di, GW - di); const c = (cosRow[j] + cosRow[gj]) / 2; return Math.hypot(di * c, j - gj); };
    // a binary heap of (f, k)
    let hk = new Int32Array(1 << 16), hf = new Float32Array(1 << 16), hn = 0;
    const push = (k, f) => {
      if (hn === hk.length) { const nk = new Int32Array(hn * 2), nf = new Float32Array(hn * 2); nk.set(hk); nf.set(hf); hk = nk; hf = nf; }
      let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hk[i] = hk[p]; hf[i] = hf[p]; i = p; } hk[i] = k; hf[i] = f;
    };
    const pop = () => {
      const top = hk[0], lk = hk[--hn], lf = hf[hn]; let i = 0;
      for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hf[c + 1] < hf[c]) c++; if (hf[c] >= lf) break; hk[i] = hk[c]; hf[i] = hf[c]; i = c; }
      hk[i] = lk; hf[i] = lf; return top;
    };
    stamp[s] = run; gS[s] = 0; par[s] = -1; push(s, hfun(s));
    let found = false, guard = 0;
    while (hn && guard++ < 6e6) {
      const k = pop(); if (shut[k] === run) continue; shut[k] = run;
      if (k === g) { found = true; break; }
      const j = (k / GW) | 0, i = k - j * GW, c = cosRow[j];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const jj = j + dj; if (jj < 0 || jj >= GH) continue;
        const ii = (i + di + GW) % GW, nk = jj * GW + ii; if (land[nk] || shut[nk] === run) continue;
        if (di && dj && (land[j * GW + ii] || land[jj * GW + i])) continue; // no slipping between two land corners
        const step = di && dj ? Math.hypot(c, 1) : di ? c : 1;
        const ng = gS[k] + step * (near[nk] === 1 ? 2.2 : near[nk] === 2 ? 1.4 : 1);
        if (stamp[nk] !== run || ng < gS[nk]) { stamp[nk] = run; gS[nk] = ng; par[nk] = k; push(nk, ng + 1.5 * hfun(nk)); }
      }
    }
    if (!found) return null;
    const cells = []; for (let k = g; k !== -1; k = par[k]) cells.push(k); cells.reverse();
    const at = k => { const j = (k / GW) | 0, i = k - j * GW; return { x: wrap(LON0 + (i + 0.5) * RES), y: -mercY(LAT0 - (j + 0.5) * RES) }; };
    // pull the string: keep only the turns the coast forces
    const pts = []; let anchor = { x: ax, y: ay }, last = anchor;
    for (let n = 1; n < cells.length; n++) {
      const p = at(cells[n]);
      if (!clear(anchor.x, anchor.y, p.x, p.y)) { pts.push(last); anchor = last; }
      last = p;
    }
    if (clear(anchor.x, anchor.y, bx, by)) pts.push({ x: bx, y: by }); else { pts.push(last); pts.push({ x: bx, y: by }); }
    let total = 0, px = ax, py = ay;
    for (const p of pts) { total += km(latOf(py), px, latOf(p.y), p.x); px = p.x; py = p.y; }
    return { pts, km: total };
  }
  function clamp(j) { return Math.max(0, Math.min(GH - 1, j)); }
  window.SEA = { mercY, latOf, wrap, kmPerUnit, landAt, km, clear, route, land, GW, GH, RES, LON0, LAT0 };
})();
