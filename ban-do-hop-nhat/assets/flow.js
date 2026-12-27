(function () {
"use strict";
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function f(n, d) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString("vi-VN", { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 1 : d }); }
function toast(m) { if (window.GNHA) GNHA.toast(m); }

var META = {
  lvs: { title: "Nhà phố hẻm 453KA/42 Lê Văn Sỹ, phường Nhiêu Lộc", short: "Lê Văn Sỹ · TP.HCM", kind: "Thửa mẫu kết quả gnha.vn", tag: "Đô thị · hẻm", desc: "Thửa mẫu 69, tờ 11 theo kết quả gnha.vn." },
  kb: { title: "Đất tại xã Khánh Bình, Cà Mau", short: "Khánh Bình · Cà Mau", kind: "Thửa đất thật",
    tag: "Đồng bằng thấp · ven sông",
    desc: "Thửa thật trên lớp ranh thửa, chồng 3 vùng quy hoạch: chưa có ký hiệu, đất ở nông thôn và đường giao thông." },
  ln: { title: "Vùng đất ở nông thôn tại xã Lộc Ninh (cũ), Bạc Liêu", short: "Lộc Ninh cũ · Bạc Liêu", kind: "Vùng quy hoạch (chưa có ranh thửa)",
    tag: "Đồng bằng thấp · vùng trũng xen kẽ",
    desc: "Xã chưa có lớp ranh thửa; tin gắn vào một vùng quy hoạch đất ở nông thôn có thật, kèm số Quyết định." },
  dl: { title: "Đất đồi dốc tại xã Tà Nung, Đà Lạt", short: "Đồi dốc · Đà Lạt", kind: "Điểm địa hình (chưa có ranh thửa)",
    tag: "Đồi dốc cao nguyên",
    desc: "Điểm mẫu địa hình đồi dốc trên lưới DEM SRTM 30 m của Lâm Đồng; chưa có lớp ranh thửa và quy hoạch trong kho." }
};
// fix titles to correct Vietnamese names


var DATA = null, LIST = {}, cur = null;
var VS = { yaw: -0.65, pitch: 0.92, zoom: 1, exag: 1, contour: true, bound: true, qh: false, spin: false, lun: 0, nuoc: 0, hover: null, mode3d: "sat", contourSat: false };

function load() {
  if (DATA) return Promise.resolve(DATA);
  return fetch("./data/tin_dang.json").then(function (r) { return r.json(); }).then(function (d) {
    DATA = d.listings; DATA.forEach(function (x) { LIST[x.id] = x; smoothGrid(x.dem); });
    var ADDR = {
      kb: { moi: "Xã Khánh Bình, tỉnh Cà Mau", cu: "Xã Khánh Bình, huyện Trần Văn Thời, tỉnh Cà Mau", qd: "1852/QĐ-UBND", qdTen: "Đồ án điều chỉnh quy hoạch sử dụng đất đến năm 2030 của huyện Trần Văn Thời" },
      ln: { moi: "Xã Hồng Dân, tỉnh Cà Mau", cu: "Xã Lộc Ninh, huyện Hồng Dân, tỉnh Bạc Liêu", qd: "556/QĐ-UBND", qdTen: "Đồ án quy hoạch sử dụng đất đến năm 2030 của huyện Hồng Dân" },
      dl: { moi: "Phường Cam Ly – Đà Lạt, tỉnh Lâm Đồng", cu: "Xã Tà Nung, thành phố Đà Lạt, tỉnh Lâm Đồng", qd: null, qdTen: null }
    };
    DATA.forEach(function (x) { var a = ADDR[x.id] || { moi: "453KA/42 Đ. Lê Văn Sỹ, phường Nhiêu Lộc, TP. Hồ Chí Minh", cu: "453KA/42 Lê Văn Sỹ, Phường 12, Quận 3, TP. Hồ Chí Minh", qd: null, qdTen: null }; x.dcMoi = a.moi; x.dcCu = a.cu; x.qd = a.qd; x.qdTen = a.qdTen; x.kttText = x.kttTxt; });
    return DATA;
  });
}

/* ---------- DEM helpers ---------- */
function Hraw(g, r, c) { return g.h[r * g.n + c]; }
function H(g, r, c) { return (g.hs || g.h)[r * g.n + c]; }
function smoothGrid(g) {
  if (g.hs) return;
  var n = g.n, out = new Array(n * n);
  for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
    var s = 0, w = 0;
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      var k = (dr === 0 && dc === 0) ? 4 : (dr === 0 || dc === 0) ? 2 : 1;
      s += Hraw(g, rr, cc) * k; w += k;
    }
    out[r * n + c] = s / w;
  }
  g.hs = out;
}
function sample(g, lon, lat) {
  var c = (lon - g.lonW) / g.dlon, r = (g.latN - lat) / g.dlat;
  c = Math.max(0, Math.min(g.n - 1.0001, c)); r = Math.max(0, Math.min(g.n - 1.0001, r));
  var c0 = Math.floor(c), r0 = Math.floor(r), fc = c - c0, fr = r - r0;
  var a = H(g, r0, c0), b = H(g, r0, c0 + 1), d = H(g, r0 + 1, c0), e = H(g, r0 + 1, c0 + 1);
  return (a * (1 - fc) + b * fc) * (1 - fr) + (d * (1 - fc) + e * fc) * fr;
}
function toLocal(g, lon, lat) {
  var mlon = 111320 * Math.cos(g.latN * Math.PI / 180);
  return [(lon - g.lonW) * mlon, -(g.latN - lat) * 110574 * -1 * -1];
}
function localXY(g, lon, lat) {
  var mlon = 111320 * Math.cos(((g.latN + (g.latN - g.n * g.dlat)) / 2) * Math.PI / 180);
  var cx0 = (g.n - 1) / 2;
  return [(lon - g.lonW) * mlon - cx0 * g.cellX, -(g.latN - lat) * 110574 + cx0 * g.cellY];
}
function pip(pt, ring) {
  var x = pt[0], y = pt[1], inside = false;
  for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function hexRgb(h) { h = (h || "#e5e7eb").replace("#", ""); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function ramp(t) {
  t = Math.max(0, Math.min(1, t));
  var stops = [[37, 99, 160], [56, 160, 120], [190, 205, 90], [214, 170, 90], [150, 100, 60], [235, 230, 222]];
  var x = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x));
  return mix(stops[i], stops[i + 1], x - i);
}

/* water reference: lowland = absolute DEM elevation; highland = rise above lowest point of the view */
function waterInfo(Ls) {
  var st = Ls.stats, highland = st.gridMin > 50;
  if (highland) return { base: st.gridMin, max: Math.min(60, Math.max(10, Math.round((st.gridMax - st.gridMin) / 4))), highland: true, label: "Nước dâng so với điểm thấp nhất khung nhìn" };
  return { base: 0, max: 3, highland: false, label: "Mực nước theo cao độ DEM (m)" };
}
function waterLevel(Ls) { var w = waterInfo(Ls); return w.base + VS.nuoc; }

/* share of listing footprint below a level, after subsidence */
function footprintStats(Ls, level, lun) {
  var g = Ls.dem, n = g.n, below = 0, tot = 0, ring = Ls.rings && Ls.rings[0];
  var N = 40;
  if (ring) {
    var xs = ring.map(function (p) { return p[0]; }), ys = ring.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    for (var i = 0; i <= N; i++) for (var j = 0; j <= N; j++) {
      var lon = x0 + (x1 - x0) * i / N, lat = y0 + (y1 - y0) * j / N;
      if (!pip([lon, lat], ring)) continue;
      tot++; if (sample(g, lon, lat) - lun < level) below++;
    }
  }
  if (!tot) {
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { tot++; if (H(g, r, c) - lun < level) below++; }
    return { pct: below / tot * 100, scope: "khung" };
  }
  return { pct: below / tot * 100, scope: "thua" };
}


/* ---------- Ảnh vệ tinh thật ---------- */
var SAT = {};
function satImage(Ls, cb) {
  if (!Ls.sat) return null;
  var k = Ls.id;
  if (!SAT[k]) {
    var im = new Image();
    SAT[k] = { img: im, ok: false };
    im.onload = function () { SAT[k].ok = true; redrawAll3D(); };
    im.src = "./" + Ls.sat.file;
  }
  return SAT[k].ok ? SAT[k].img : null;
}
function redrawAll3D() {
  var cv = document.getElementById("v3");
  if (cv && cur) render3D(cv, cur);
  document.querySelectorAll("canvas[data-thumb]").forEach(function (c) { if (LIST[c.dataset.thumb]) render3D(c, LIST[c.dataset.thumb], { thumb: true }); });
}
function texTri(ctx, img, dpr, s0, s1, s2, d0, d1, d2) {
  // expand dest triangle slightly to hide seams
  var cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3;
  function ex(p) { var dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 1.6, p[1] + dy / l * 1.6]; }
  var e0 = ex(d0), e1 = ex(d1), e2 = ex(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.closePath(); ctx.clip();
  var x0 = s0[0], y0 = s0[1], x1 = s1[0], y1 = s1[1], x2 = s2[0], y2 = s2[1];
  var u0 = d0[0], v0 = d0[1], u1 = d1[0], v1 = d1[1], u2 = d2[0], v2 = d2[1];
  var det = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
  if (Math.abs(det) < 1e-9) { ctx.restore(); return; }
  var a = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / det;
  var c = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / det;
  var e = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / det;
  var b = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / det;
  var d = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / det;
  var f = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / det;
  ctx.setTransform(a * dpr, b * dpr, c * dpr, d * dpr, e * dpr, f * dpr);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/* ---------- 3D renderer ---------- */
function render3D(cv, Ls, opt) {
  opt = opt || {};
  var g = Ls.dem, n = g.n;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = cv.clientWidth, Hh = cv.clientHeight;
  if (!W || !Hh) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
  var ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, Hh);
  var bg = ctx.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, "#E8F1FB"); bg.addColorStop(1, "#F8FAFC");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh);

  var mlon = 111320 * Math.cos(Ls.center[1] * Math.PI / 180);
  var widthM = (n - 1) * g.cellX;
  var lun = opt.thumb ? 0 : VS.lun / 100;
  var exag = opt.thumb ? (Ls.stats.gridMax - Ls.stats.gridMin > 100 ? 1.3 : 14) : VS.exag;
  var yaw = opt.thumb ? -0.6 : VS.yaw, pitch = opt.thumb ? 0.95 : VS.pitch, zoom = opt.thumb ? 1 : VS.zoom;
  var hmin = Ls.stats.gridMin, hmax = Ls.stats.gridMax;
  var relief = Math.max(1, hmax - hmin);
  var base = hmin - relief * 0.18 - 0.5;
  var cx0 = (n - 1) / 2;

  function P(x, y, z) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp;
    return [x1, z2, y2];
  }
  // fit
  var ext = widthM / 2;
  var corners = [];
  [[-ext, -ext], [ext, -ext], [ext, ext], [-ext, ext]].forEach(function (c) {
    corners.push(P(c[0], c[1], 0)); corners.push(P(c[0], c[1], relief * exag));
  });
  var minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
  corners.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
  var scale = Math.min(W * 0.86 / (maxx - minx), Hh * 0.80 / (maxy - miny)) * zoom;
  var ox = W / 2 - (minx + maxx) / 2 * scale, oy = Hh / 2 + (miny + maxy) / 2 * scale + (opt.thumb ? 0 : Hh * 0.02);
  function S(x, y, h) { var p = P(x, y, (h - base) * exag); return [ox + p[0] * scale, oy - p[1] * scale, p[2]]; }
  function gx(c) { return (c - cx0) * g.cellX; }
  function gy(r) { return -(r - cx0) * g.cellY; }
  function hz(r, c) { return H(g, r, c) - lun; }

  // planning colour per cell
  var qhOn = opt.thumb ? false : (VS.mode3d === "qh" || VS.qh);
  var cellQh = null;
  if (qhOn && Ls.qh && Ls.qh.length) {
    cellQh = new Array(n * n);
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var lon = g.lonW + c * g.dlon, lat = g.latN - r * g.dlat, col = null;
      for (var k = 0; k < Ls.qh.length; k++) { if (pip([lon, lat], Ls.qh[k].ring)) { col = Ls.qh[k].mau; break; } }
      cellQh[r * n + c] = col;
    }
  }
  var wl = opt.thumb ? -1e9 : waterLevel(Ls);
  var faces = [];
  var light = [-0.45, 0.55, 0.7];
  for (var r = 0; r < n - 1; r++) for (var c = 0; c < n - 1; c++) {
    var h00 = hz(r, c), h01 = hz(r, c + 1), h10 = hz(r + 1, c), h11 = hz(r + 1, c + 1);
    var hm = (h00 + h01 + h10 + h11) / 4;
    var t = (hm + lun - hmin) / relief;
    var col = ramp(t);
    if (cellQh) {
      var qc = cellQh[r * n + c] || cellQh[r * n + c + 1];
      if (qc) col = mix(col, hexRgb(qc), 0.62);
    }
    var wet = (!opt.thumb && VS.nuoc > 0) && hm < wl;
    if (wet) col = mix(col, [29, 111, 216], 0.55);
    // normal shading
    var dzdx = ((h01 + h11) - (h00 + h10)) / 2 / g.cellX * exag, dzdy = -((h10 + h11) - (h00 + h01)) / 2 / g.cellY * exag;
    var nx = -dzdx, ny = -dzdy, nz = 1, nl = Math.hypot(nx, ny, nz);
    var sh = Math.max(0, (nx * light[0] + ny * light[1] + nz * light[2]) / nl);
    var shade = 0.62 + 0.42 * sh;
    var pts = [S(gx(c), gy(r), h00), S(gx(c + 1), gy(r), h01), S(gx(c + 1), gy(r + 1), h11), S(gx(c), gy(r + 1), h10)];
    var depth = (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4;
    faces.push({ pts: pts, depth: depth, fill: "rgb(" + col.map(function (v) { return Math.round(Math.min(255, v * shade)); }).join(",") + ")", r: r, c: c, wet: wet, shade: shade });
  }
  faces.sort(function (a, b) { return b.depth - a.depth; });

  // skirts: draw side walls first (behind), simple approach: draw all skirts then faces sorted is hard; draw skirts before faces
  function skirt(edge) {
    ctx.beginPath();
    var first = true, bottom = [];
    edge.forEach(function (e) {
      var p = S(gx(e[1]), gy(e[0]), hz(e[0], e[1]));
      if (first) { ctx.moveTo(p[0], p[1]); first = false; } else ctx.lineTo(p[0], p[1]);
      bottom.push(S(gx(e[1]), gy(e[0]), base + 0.0));
    });
    for (var i = bottom.length - 1; i >= 0; i--) ctx.lineTo(bottom[i][0], bottom[i][1]);
    ctx.closePath();
    var grd = ctx.createLinearGradient(0, oy - Hh * 0.3, 0, oy + Hh * 0.3);
    grd.addColorStop(0, "#8B6A4A"); grd.addColorStop(1, "#4A3526");
    ctx.fillStyle = grd; ctx.fill();
    ctx.strokeStyle = "rgba(60,40,25,.35)"; ctx.lineWidth = 1; ctx.stroke();
    // địa tầng: các lớp đất cắt lát trên vách
    ctx.save(); ctx.clip();
    for (var b = 1; b <= 3; b++) {
      ctx.beginPath();
      edge.forEach(function (e, idx) {
        var top = S(gx(e[1]), gy(e[0]), hz(e[0], e[1]));
        var bot = S(gx(e[1]), gy(e[0]), base);
        var t = b / 4;
        var x = top[0] + (bot[0] - top[0]) * t, y = top[1] + (bot[1] - top[1]) * t;
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = b % 2 ? "rgba(255,236,200,.28)" : "rgba(30,18,10,.28)"; ctx.lineWidth = b === 2 ? 2.2 : 1.2; ctx.stroke();
    }
    ctx.restore();
  }
  var edges = { N: [], S: [], W: [], E: [] };
  for (var i = 0; i < n; i++) { edges.N.push([0, i]); edges.S.push([n - 1, i]); edges.W.push([i, 0]); edges.E.push([i, n - 1]); }
  // draw far skirts first: a skirt is visible if its outward normal faces camera. Simpler: draw all four, then terrain faces cover the back ones partially.
  // Determine visibility by comparing projected outward direction.
  var vis = [];
  [["N", 0, 1], ["S", 0, -1], ["W", -1, 0], ["E", 1, 0]].forEach(function (e) {
    var a = P(0, 0, 0), b = P(e[1], e[2], 0);
    // screen y increases downward; a face whose outward points toward viewer has projected outward going downward? use depth
    var d0 = a[2], d1 = b[2];
    vis.push({ k: e[0], front: d1 < d0 });
  });
  vis.filter(function (v) { return !v.front; }).forEach(function (v) { skirt(edges[v.k]); });

  var mode = opt.thumb ? "sat" : VS.mode3d;
  var sat = (mode === "sat" || mode === "qh") ? satImage(Ls) : null;
  if ((mode === "sat" || mode === "qh") && !sat) satImage(Ls);
  var iw = sat ? sat.naturalWidth : 0, ih = sat ? sat.naturalHeight : 0;
  function tp(r, c) { return [(c + 0.5) / n * iw, (r + 0.5) / n * ih]; }
  faces.forEach(function (fc) {
    var r = fc.r, c = fc.c;
    if (sat) {
      var P0 = fc.pts[0], P1 = fc.pts[1], P2 = fc.pts[2], P3 = fc.pts[3];
      var T0 = tp(r, c), T1 = tp(r, c + 1), T2 = tp(r + 1, c + 1), T3 = tp(r + 1, c);
      texTri(ctx, sat, dpr, T0, T1, T2, P0, P1, P2);
      texTri(ctx, sat, dpr, T0, T2, T3, P0, P2, P3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (fc.wet) {
        ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.lineTo(P1[0], P1[1]); ctx.lineTo(P2[0], P2[1]); ctx.lineTo(P3[0], P3[1]); ctx.closePath();
        ctx.fillStyle = "rgba(29,111,216,.38)"; ctx.fill();
      }
      // light hillshade over satellite
      if (fc.shade < 0.97 || fc.shade > 1.03) {
        ctx.beginPath(); ctx.moveTo(P0[0], P0[1]); ctx.lineTo(P1[0], P1[1]); ctx.lineTo(P2[0], P2[1]); ctx.lineTo(P3[0], P3[1]); ctx.closePath();
        ctx.fillStyle = fc.shade < 1 ? "rgba(0,0,0," + Math.min(0.35, (1 - fc.shade) * 0.8) + ")" : "rgba(255,255,255," + Math.min(0.22, (fc.shade - 1) * 0.6) + ")";
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(fc.pts[0][0], fc.pts[0][1]);
      for (var q = 1; q < 4; q++) ctx.lineTo(fc.pts[q][0], fc.pts[q][1]);
      ctx.closePath();
      ctx.fillStyle = fc.fill; ctx.fill();
      ctx.strokeStyle = fc.fill; ctx.lineWidth = 0.6; ctx.stroke();
    }
  });
  vis.filter(function (v) { return v.front; }).forEach(function (v) { skirt(edges[v.k]); });


  if (sat && mode === "qh" && Ls.qh && Ls.qh.length) {
    var gw = g.lonW - g.dlon / 2, ge = g.lonW + (n - 0.5) * g.dlon;
    var gn = g.latN + g.dlat / 2, gs = g.latN - (n - 0.5) * g.dlat;
    Ls.qh.forEach(function (q) {
      var ring = q.ring;
      if (!ring || ring.length < 3) return;
      ctx.beginPath();
      var started = false;
      for (var i = 0; i < ring.length - 1; i++) {
        var a = ring[i], b = ring[i + 1];
        var steps = Math.max(2, Math.ceil(Math.hypot((b[0] - a[0]) / g.dlon, (b[1] - a[1]) / g.dlat) * 2));
        for (var s2 = 0; s2 < steps; s2++) {
          var lon = a[0] + (b[0] - a[0]) * s2 / steps, lat = a[1] + (b[1] - a[1]) * s2 / steps;
          lon = Math.max(gw, Math.min(ge, lon)); lat = Math.max(gs, Math.min(gn, lat));
          var xy = localXY(g, lon, lat);
          var sp = S(xy[0], xy[1], sample(g, lon, lat) - lun + 0.05);
          if (!started) { ctx.moveTo(sp[0], sp[1]); started = true; } else ctx.lineTo(sp[0], sp[1]);
        }
      }
      ctx.closePath();
      var rgb = hexRgb(q.mau || "#e5e7eb");
      ctx.fillStyle = "rgba(" + rgb.join(",") + ",.46)";
      ctx.fill();
      ctx.strokeStyle = "rgba(" + rgb.join(",") + ",.85)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });
  }
  // contours
  var contourOn = opt.thumb ? false : (VS.mode3d === "dem" ? VS.contour : VS.contourSat);
  if (contourOn) {
    var interval = relief > 150 ? 20 : relief > 40 ? 10 : 2;
    ctx.strokeStyle = "rgba(255,255,255,.78)"; ctx.lineWidth = opt.thumb ? 0.8 : 1.1;
    var start = Math.ceil((hmin) / interval) * interval;
    for (var lv = start; lv <= hmax; lv += interval) {
      ctx.beginPath();
      for (var r = 0; r < n - 1; r++) for (var c = 0; c < n - 1; c++) {
        var v = [hz(r, c), hz(r, c + 1), hz(r + 1, c + 1), hz(r + 1, c)];
        var xy = [[gx(c), gy(r)], [gx(c + 1), gy(r)], [gx(c + 1), gy(r + 1)], [gx(c), gy(r + 1)]];
        var cross = [];
        for (var e = 0; e < 4; e++) {
          var a = v[e], b = v[(e + 1) % 4];
          if ((a < lv) !== (b < lv)) { var tt = (lv - a) / (b - a); var pa = xy[e], pb = xy[(e + 1) % 4]; cross.push([pa[0] + (pb[0] - pa[0]) * tt, pa[1] + (pb[1] - pa[1]) * tt]); }
        }
        if (cross.length >= 2) {
          var s0 = S(cross[0][0], cross[0][1], lv), s1 = S(cross[1][0], cross[1][1], lv);
          ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]);
          if (cross.length === 4) { var s2 = S(cross[2][0], cross[2][1], lv), s3 = S(cross[3][0], cross[3][1], lv); ctx.moveTo(s2[0], s2[1]); ctx.lineTo(s3[0], s3[1]); }
        }
      }
      ctx.stroke();
    }
  }

  // water surface
  if (!opt.thumb && VS.nuoc > 0 || (!opt.thumb && wl > hmin - lun && VS.nuoc > 0)) {
    ctx.save();
    ctx.globalAlpha = 0.38; ctx.fillStyle = "#1D6FD8";
    for (var r = 0; r < n - 1; r++) for (var c = 0; c < n - 1; c++) {
      var hs = [hz(r, c), hz(r, c + 1), hz(r + 1, c + 1), hz(r + 1, c)];
      if (Math.min.apply(null, hs) >= wl) continue;
      var q = [S(gx(c), gy(r), wl), S(gx(c + 1), gy(r), wl), S(gx(c + 1), gy(r + 1), wl), S(gx(c), gy(r + 1), wl)];
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (var z = 1; z < 4; z++) ctx.lineTo(q[z][0], q[z][1]); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // boundary
  var boundOn = opt.thumb ? true : VS.bound;
  if (boundOn && Ls.rings && Ls.rings.length) {
    Ls.rings.forEach(function (ring) {
      ctx.beginPath();
      var dense = [];
      for (var i = 0; i < ring.length - 1; i++) {
        var a = ring[i], b = ring[i + 1];
        var steps = 8;
        for (var s = 0; s < steps; s++) dense.push([a[0] + (b[0] - a[0]) * s / steps, a[1] + (b[1] - a[1]) * s / steps]);
      }
      dense.push(ring[ring.length - 1]);
      dense.forEach(function (p, idx) {
        var xy = localXY(g, p[0], p[1]);
        var hh = sample(g, p[0], p[1]) - lun + relief * 0.004;
        var sp = S(xy[0], xy[1], hh);
        if (idx === 0) ctx.moveTo(sp[0], sp[1]); else ctx.lineTo(sp[0], sp[1]);
      });
      ctx.closePath();
      ctx.lineJoin = "round";
      ctx.save();
      ctx.shadowColor = "#FDBA74"; ctx.shadowBlur = opt.thumb ? 6 : 16;
      ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = opt.thumb ? 4 : 7; ctx.stroke();
      ctx.strokeStyle = Ls.kind === "thua" ? "#FB923C" : "#F87171"; ctx.lineWidth = opt.thumb ? 2 : 3.2; ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "rgba(234,88,12,.18)"; ctx.fill();
    });
  }

  if (false && !opt.thumb && VS.bound && Ls.rings && Ls.rings.length) {
    var xyP = localXY(g, Ls.center[0], Ls.center[1]);
    var hhP = sample(g, Ls.center[0], Ls.center[1]) - lun;
    var q0 = S(xyP[0], xyP[1], hhP), q1 = S(xyP[0], xyP[1], hhP + relief * 0.16);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
    ctx.strokeStyle = "#EA580C"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(q1[0], q1[1] - 7, 7, 0, Math.PI * 2); ctx.fillStyle = "#EA580C"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  }
  // center pin for point listing
  if (false && (!Ls.rings || !Ls.rings.length)) {
    var xy = localXY(g, Ls.center[0], Ls.center[1]);
    var hh = sample(g, Ls.center[0], Ls.center[1]) - lun;
    var p0 = S(xy[0], xy[1], hh), p1 = S(xy[0], xy[1], hh + relief * 0.12);
    ctx.strokeStyle = "#EA580C"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    ctx.fillStyle = "#EA580C"; ctx.beginPath(); ctx.arc(p1[0], p1[1] - 6, opt.thumb ? 5 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
  }

  if (!opt.thumb && VS.mode3d === "qh") {
    var xyL = localXY(g, Ls.center[0], Ls.center[1]);
    var hhL = sample(g, Ls.center[0], Ls.center[1]) - lun;
    var b0 = S(xyL[0], xyL[1], hhL), b1 = S(xyL[0], xyL[1], hhL + relief * 0.22);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
    var lines = [];
    lines.push(Ls.area ? f(Ls.area, 1) + " m²" : "Điểm địa hình");
    var kindTxt = Ls.kind === "thua" ? "Thửa đất" : Ls.kind === "qhpk" ? "Vùng quy hoạch đất ở" : "Đồi dốc";
    if (Ls.parts && Ls.parts.length) {
      var top = Ls.parts.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
      kindTxt = (top.loai || "Đang cập nhật ký hiệu") + " " + f(top.pct, 0) + "%";
    }
    lines.push(kindTxt);
    lines.push(Ls.qd ? "QĐ " + Ls.qd : "Chưa có số QĐ");
    ctx.font = "700 12px Inter, sans-serif";
    var tw = Math.max.apply(null, lines.map(function (t) { return ctx.measureText(t).width; })) + 18;
    var th = 16 * lines.length + 10;
    var lx = b1[0] - tw / 2, ly = b1[1] - th - 8;
    ctx.fillStyle = "rgba(15,39,68,.92)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx, ly, tw, th, 9) : ctx.rect(lx, ly, tw, th); ctx.fill();
    ctx.strokeStyle = "#FB923C"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    lines.forEach(function (t, i) { ctx.fillStyle = i === 0 ? "#FDBA74" : "#fff"; ctx.fillText(t, b1[0], ly + 17 + i * 16); });
  }
  // house / BDS block standing on the parcel
  if (VS.bound !== false || opt.thumb) {
    var ringH = (Ls.rings && Ls.rings.length) ? Ls.rings[0] : null;
    var ptsLL = [];
    if (ringH && ringH.length >= 4) {
      var cxL = 0, cyL = 0, cnt = ringH.length - 1;
      for (var i = 0; i < cnt; i++) { cxL += ringH[i][0]; cyL += ringH[i][1]; }
      cxL /= cnt; cyL /= cnt;
      var shrink = Ls.id === "lvs" ? 0.86 : 0.46;
      for (var i = 0; i < cnt; i++) ptsLL.push([cxL + (ringH[i][0] - cxL) * shrink, cyL + (ringH[i][1] - cyL) * shrink]);
    } else {
      var dlon = 9 / (111320 * Math.cos(Ls.center[1] * Math.PI / 180)), dlat = 12 / 111132;
      ptsLL = [[Ls.center[0] - dlon, Ls.center[1] - dlat], [Ls.center[0] + dlon, Ls.center[1] - dlat], [Ls.center[0] + dlon, Ls.center[1] + dlat], [Ls.center[0] - dlon, Ls.center[1] + dlat]];
    }
    if (ptsLL.length >= 3 && ptsLL.length <= 8) {
      var baseHs = ptsLL.map(function (q) { var xy = localXY(g, q[0], q[1]); return { xy: xy, h: sample(g, q[0], q[1]) - lun }; });
      var topBase = Math.max.apply(null, baseHs.map(function (b) { return b.h; })) + 0.3;
      var floors = Ls.id === "lvs" ? 10.5 : Ls.id === "dl" ? 6.5 : 7.2;
      var roofH = floors * 0.38;
      var bot = baseHs.map(function (b) { return S(b.xy[0], b.xy[1], Math.min(b.h, topBase)); });
      var top = baseHs.map(function (b) { return S(b.xy[0], b.xy[1], topBase + floors); });
      var cxm = 0, cym = 0; baseHs.forEach(function (b) { cxm += b.xy[0]; cym += b.xy[1]; }); cxm /= baseHs.length; cym /= baseHs.length;
      var roof = S(cxm, cym, topBase + floors + roofH);
      var facesH = [];
      for (var i = 0; i < bot.length; i++) { var j = (i + 1) % bot.length; facesH.push({ i: i, j: j, d: (bot[i][2] + bot[j][2]) / 2 }); }
      facesH.sort(function (a, b) { return b.d - a.d; });
      var wallA = Ls.id === "lvs" ? ["#F6CFC4", "#E9B5A8", "#FBE3DB", "#E3AA9C"] : ["#F8FAFC", "#E2E8F0", "#F1F5F9", "#CBD5E1"];
      facesH.forEach(function (fc, k) {
        ctx.beginPath();
        ctx.moveTo(bot[fc.i][0], bot[fc.i][1]); ctx.lineTo(bot[fc.j][0], bot[fc.j][1]); ctx.lineTo(top[fc.j][0], top[fc.j][1]); ctx.lineTo(top[fc.i][0], top[fc.i][1]); ctx.closePath();
        ctx.fillStyle = wallA[fc.i % wallA.length]; ctx.fill();
        ctx.strokeStyle = "#475569"; ctx.lineWidth = opt.thumb ? 0.6 : 1.1; ctx.stroke();
        if (!opt.thumb && floors > 6) {
          var nf = Ls.id === "lvs" ? 4 : 3;
          ctx.strokeStyle = Ls.id === "lvs" ? "rgba(30,41,59,.75)" : "rgba(37,99,235,.55)"; ctx.lineWidth = Ls.id === "lvs" ? 1.6 : 1;
          for (var fl = 1; fl < nf; fl++) {
            var yy1 = bot[fc.i][1] + (top[fc.i][1] - bot[fc.i][1]) * fl / nf;
            var yy2 = bot[fc.j][1] + (top[fc.j][1] - bot[fc.j][1]) * fl / nf;
            ctx.beginPath(); ctx.moveTo(bot[fc.i][0], yy1); ctx.lineTo(bot[fc.j][0], yy2); ctx.stroke();
          }
        }
      });
      // roof: pyramid-like from edges to center, plus flat top tint
      ctx.beginPath(); top.forEach(function (q, i) { if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }); ctx.closePath();
      ctx.fillStyle = "#C2410C"; ctx.fill(); ctx.strokeStyle = "#7C2D12"; ctx.lineWidth = 1.2; ctx.stroke();
      for (var i = 0; i < top.length; i++) {
        var j = (i + 1) % top.length;
        ctx.beginPath(); ctx.moveTo(top[i][0], top[i][1]); ctx.lineTo(top[j][0], top[j][1]); ctx.lineTo(roof[0], roof[1]); ctx.closePath();
        ctx.fillStyle = i % 2 ? "#EA580C" : "#F97316"; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = "#9A3412"; ctx.lineWidth = 0.8; ctx.stroke();
      }
      if (!opt.thumb) {
        var lab = S(cxm, cym, topBase + floors + roofH + relief * 0.02);
        ctx.font = "800 12px Inter, sans-serif";
        var txt = "BĐS trên thửa";
        var tw = ctx.measureText(txt).width + 16;
        ctx.fillStyle = "rgba(255,255,255,.94)";
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lab[0] - tw / 2, lab[1] - 28, tw, 20, 6); else ctx.rect(lab[0] - tw / 2, lab[1] - 28, tw, 20); ctx.fill();
        ctx.fillStyle = "#9A3412"; ctx.textAlign = "center"; ctx.fillText(txt, lab[0], lab[1] - 14);
      }
    }
  }

  // north arrow
  if (!opt.thumb) {
    var na = S(0, 0, 0), nb = P(0, 40, 0), nc = P(0, 0, 0);
    var dx = nb[0] - nc[0], dy = -(nb[1] - nc[1]);
    var dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    var ax = W - 34, ay = 64;
    ctx.strokeStyle = "#0F2744"; ctx.fillStyle = "#0F2744"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax - dx * 14, ay - dy * 14); ctx.lineTo(ax + dx * 14, ay + dy * 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax + dx * 18, ay + dy * 18); ctx.lineTo(ax + dx * 8 - dy * 5, ay + dy * 8 + dx * 5); ctx.lineTo(ax + dx * 8 + dy * 5, ay + dy * 8 - dx * 5); ctx.closePath(); ctx.fill();
    ctx.font = "700 11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("B", ax - dx * 24, ay - dy * 24 + 4);
    var deg = ((-yaw * 180 / Math.PI) % 360 + 360) % 360;
    ctx.font = "600 10px Inter, sans-serif"; ctx.fillText(Math.round(deg) + "°", ax, ay + 30);
  }
  cv._scale = scale;
  var ru = document.getElementById("vruler");
  if (ru && !opt.thumb && cv.id === "v3") {
    var marks = [];
    for (var q = 0; q <= 4; q++) marks.push(hmin + (hmax - hmin) * q / 4);
    ru.innerHTML = '<b>Cao độ</b>' + marks.reverse().map(function (v) { return '<span>' + f(v, Math.abs(v) >= 100 ? 0 : 1) + ' m</span>'; }).join('') + '<i></i>';
  }
}
window.__render3D = render3D;

/* ---------- profiles ---------- */
function profile(Ls, dir) {
  var g = Ls.dem, n = g.n, out = [];
  var c0 = (Ls.center[0] - g.lonW) / g.dlon, r0 = (g.latN - Ls.center[1]) / g.dlat;
  var widthM = (n - 1) * (dir === "we" ? g.cellX : g.cellY);
  var steps = 160;
  for (var i = 0; i <= steps; i++) {
    var t = i / steps, lon, lat, dist;
    if (dir === "we") { lon = g.lonW + t * (n - 1) * g.dlon; lat = g.latN - r0 * g.dlat; dist = t * widthM; }
    else { lat = g.latN - t * (n - 1) * g.dlat; lon = g.lonW + c0 * g.dlon; dist = t * widthM; }
    var inside = false;
    if (Ls.rings && Ls.rings[0]) inside = pip([lon, lat], Ls.rings[0]);
    else inside = Math.abs(dist - widthM / 2) < 15;
    out.push({ d: dist, h: sample(g, lon, lat), inside: inside });
  }
  return out;
}
function drawProfile(cv, Ls, dir) {
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = cv.clientWidth, Hh = cv.clientHeight;
  if (!W) return;
  cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
  var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, Hh);
  var pts = profile(Ls, dir);
  var lun = VS.lun / 100;
  var wl = waterLevel(Ls);
  var hs = pts.map(function (p) { return p.h; });
  var lo = Math.min(Math.min.apply(null, hs) - lun, VS.nuoc > 0 ? wl : Infinity), hi = Math.max.apply(null, hs);
  var pad = Math.max(0.6, (hi - lo) * 0.18); lo -= pad; hi += pad;
  var m = { l: 44, r: 10, t: 14, b: 26 };
  var pw = W - m.l - m.r, ph = Hh - m.t - m.b;
  var dmax = pts[pts.length - 1].d;
  function X(d) { return m.l + d / dmax * pw; }
  function Y(h) { return m.t + (hi - h) / (hi - lo) * ph; }
  // grid
  ctx.strokeStyle = "#EEF2F7"; ctx.fillStyle = "#64748B"; ctx.font = "11px Inter, sans-serif"; ctx.textAlign = "right"; ctx.lineWidth = 1;
  for (var k = 0; k <= 4; k++) {
    var hv = lo + (hi - lo) * k / 4, y = Y(hv);
    ctx.beginPath(); ctx.moveTo(m.l, y); ctx.lineTo(W - m.r, y); ctx.stroke();
    ctx.fillText(f(hv, hv > 100 ? 0 : 1), m.l - 6, y + 4);
  }
  // parcel band
  var ins = pts.filter(function (p) { return p.inside; });
  if (ins.length) {
    ctx.fillStyle = "rgba(234,88,12,.10)";
    ctx.fillRect(X(ins[0].d), m.t, Math.max(2, X(ins[ins.length - 1].d) - X(ins[0].d)), ph);
  }
  // terrain fill
  ctx.beginPath(); ctx.moveTo(X(0), Y(lo));
  pts.forEach(function (p) { ctx.lineTo(X(p.d), Y(p.h - lun)); });
  ctx.lineTo(X(dmax), Y(lo)); ctx.closePath();
  var grd = ctx.createLinearGradient(0, m.t, 0, m.t + ph); grd.addColorStop(0, "#B9D68A"); grd.addColorStop(1, "#F1F5E6");
  ctx.fillStyle = grd; ctx.fill();
  if (lun > 0) {
    ctx.beginPath(); pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(X(p.d), Y(p.h)); else ctx.lineTo(X(p.d), Y(p.h)); });
    ctx.setLineDash([4, 3]); ctx.strokeStyle = "#94A3B8"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.beginPath(); pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(X(p.d), Y(p.h - lun)); else ctx.lineTo(X(p.d), Y(p.h - lun)); });
  ctx.strokeStyle = "#3F6212"; ctx.lineWidth = 2; ctx.stroke();
  // water
  if (VS.nuoc > 0) {
    ctx.fillStyle = "rgba(37,99,235,.22)";
    ctx.beginPath(); ctx.moveTo(X(0), Y(wl));
    pts.forEach(function (p) { ctx.lineTo(X(p.d), Y(wl)); });
    ctx.lineTo(X(dmax), Y(lo)); ctx.lineTo(X(0), Y(lo)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2563EB"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(0), Y(wl)); ctx.lineTo(X(dmax), Y(wl)); ctx.stroke();
    ctx.fillStyle = "#1D4ED8"; ctx.textAlign = "left"; ctx.fillText("nước " + f(wl, 2) + " m", m.l + 6, Y(wl) - 4);
  }
  // center marker
  var mid = pts[Math.round(pts.length / 2)];
  ctx.fillStyle = "#EA580C"; ctx.beginPath(); ctx.arc(X(mid.d), Y(mid.h - lun), 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#9A3412"; ctx.textAlign = "center"; ctx.font = "700 11px Inter, sans-serif";
  ctx.fillText("tâm " + f(mid.h - lun, 2) + " m", X(mid.d), Y(mid.h - lun) - 9);
  ctx.fillStyle = "#64748B"; ctx.font = "11px Inter, sans-serif";
  ctx.textAlign = "left"; ctx.fillText(dir === "we" ? "Tây" : "Bắc", m.l, Hh - 8);
  ctx.textAlign = "right"; ctx.fillText(dir === "we" ? "Đông · " + f(dmax / 1000, 2) + " km" : "Nam · " + f(dmax / 1000, 2) + " km", W - m.r, Hh - 8);
  cv._prof = { pts: pts, X: X, Y: Y, m: m, W: W, lun: lun, dmax: dmax };
}
function bindProfileHover(cv) {
  var tip = null;
  cv.addEventListener("mousemove", function (e) {
    var P = cv._prof; if (!P) return;
    var rc = cv.getBoundingClientRect(); var x = e.clientX - rc.left;
    var best = null, bd = 1e9;
    P.pts.forEach(function (p) { var d = Math.abs(P.X(p.d) - x); if (d < bd) { bd = d; best = p; } });
    if (!best) return;
    if (!tip) { tip = document.createElement("div"); tip.className = "prof-tip"; tip.style.cssText = "position:absolute;pointer-events:none;background:#0F2744;color:#fff;font:600 11.5px Inter,sans-serif;padding:4px 7px;border-radius:7px;transform:translate(-50%,-130%);white-space:nowrap;z-index:3"; cv.parentNode.style.position = "relative"; cv.parentNode.appendChild(tip); }
    tip.style.display = "block";
    tip.style.left = (cv.offsetLeft + P.X(best.d)) + "px"; tip.style.top = (cv.offsetTop + P.Y(best.h - P.lun)) + "px";
    tip.textContent = f(best.d, 0) + " m · " + f(best.h - P.lun, 2) + " m" + (P.lun ? " (đã trừ lún " + Math.round(P.lun * 100) + " cm)" : "");
  });
  cv.addEventListener("mouseleave", function () { if (tip) tip.style.display = "none"; });
}

/* ---------- views ---------- */
var viewTin, viewHs, mapTin, pinLayer;

function ensureViews() {
  if (viewTin) return;
  viewTin = document.createElement("section"); viewTin.className = "flowview"; viewTin.id = "viewTin";
  viewTin.innerHTML = '<div class="tin-layout"><aside class="tin-list" id="tinList"></aside><div class="tin-map"><div id="tinMap"></div><div class="tin-legend"></div></div></div>';
  viewHs = document.createElement("section"); viewHs.className = "flowview"; viewHs.id = "viewHs";
  document.body.appendChild(viewTin); document.body.appendChild(viewHs);
}

function addrNew(Ls) { return Ls.dcMoi; }
function qdText(Ls) { return Ls.qd ? Ls.qd : "Chưa có số QĐ trong kho"; }

function cardHtml(Ls) {
  var m = META[Ls.id];
  var chips = [];
  chips.push('<span class="chip o">' + esc(m.kind) + "</span>");
  chips.push('<span class="chip ' + (Ls.qd ? "g" : "") + '">' + (Ls.qd ? "QĐ " + esc(Ls.qd) : "Chưa có số QĐ") + "</span>");
  chips.push('<span class="chip b">Cao độ tâm ' + f(Ls.stats.center, Ls.stats.center > 100 ? 0 : 2) + " m</span>");
  chips.push('<span class="chip">Dốc ' + f(Ls.stats.centerSlopeDeg, 1) + "°</span>");
  return '<article class="card" data-open="' + Ls.id + '" tabindex="0"><div class="thumb"><canvas data-thumb="' + Ls.id + '"></canvas><span class="tag">' + esc(m.tag) + '</span><span class="tag3d">3D xoay được</span></div><div class="bd"><h3>' + esc(m.title) + '</h3><div class="addr">' + esc(Ls.dcMoi) + '<br>' + esc(Ls.dcCu) + '</div><div class="chips">' + chips.join("") + '</div><div class="more"><span>' + (Ls.area ? f(Ls.area, 1) + " m²" : "Chưa có diện tích thửa") + '</span><b>Xem hồ sơ tin →</b></div></div></article>';
}

function renderList() {
  var el = $("#tinList");
  el.innerHTML = '<h1>Tin đăng BĐS gắn dữ liệu GIS</h1><p class="lead">Mỗi tin mở ra hồ sơ gồm pháp lý – quy hoạch, địa hình 3D xoay được, mặt cắt cao độ và kịch bản độ lún / ngập.</p><span class="illu">Tin đăng minh họa · đặt trên dữ liệu GIS thật</span>' +
    '<div class="filters"><button type="button" class="on" data-filter="all">Tất cả</button><button type="button" data-filter="low">Đồng bằng thấp</button><button type="button" data-filter="hill">Đồi dốc</button></div>' +
    '<div id="cards">' + DATA.map(cardHtml).join("") + "</div>" +
    '<p class="note2">Giá rao, người đăng và liên hệ không có trong dữ liệu nên không hiển thị số giả. Tên tin chỉ mô tả vị trí.</p>';
  $$("canvas[data-thumb]", el).forEach(function (cv) { render3D(cv, LIST[cv.dataset.thumb], { thumb: true }); });
}

function initTinMap() {
  if (mapTin) { setTimeout(function () { mapTin.invalidateSize(); }, 60); return; }
  mapTin = L.map("tinMap", { zoomControl: false }).setView([9.6, 105.6], 8);
  L.tileLayer("https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}", { maxZoom: 20, attribution: "© Google · Dữ liệu GIS Gnhà" }).addTo(mapTin);
  L.control.zoom({ position: "topright" }).addTo(mapTin);
  pinLayer = L.layerGroup().addTo(mapTin);
  var bounds = [];
  DATA.forEach(function (Ls) {
    if (Ls.rings && Ls.rings.length) {
      L.polygon(Ls.rings.map(function (r) { return r.map(function (p) { return [p[1], p[0]]; }); }), { color: "#EA580C", weight: 2, fillOpacity: 0.25 }).addTo(pinLayer);
    }
    var icon = L.divIcon({ className: "pin", html: '<span class="pb" data-pin="' + Ls.id + '"><i></i>' + esc(META[Ls.id].short) + "</span>", iconSize: [0, 0] });
    L.marker([Ls.center[1], Ls.center[0]], { icon: icon }).addTo(pinLayer).on("click", function () { openHs(Ls.id); });
    bounds.push([Ls.center[1], Ls.center[0]]);
  });
  mapTin.fitBounds(bounds, { padding: [60, 60] });
  $(".tin-legend").innerHTML = "<b>Ghim tin đăng minh họa</b> đặt đúng vị trí thửa / vùng / điểm có dữ liệu GIS thật. Bấm ghim để mở hồ sơ tin.";
  setTimeout(function () { mapTin.invalidateSize(); mapTin.fitBounds(bounds, { padding: [60, 60] }); }, 120);
}

function legalBlock(Ls) {
  var m = META[Ls.id];
  var rows = (Ls.parts || []).map(function (p) {
    var name = p.loai || "Đang cập nhật ký hiệu";
    return "<tr><td><i style=\"background:" + esc(p.mau || "#e5e7eb") + "\"></i>" + esc(p.kh || "—") + "</td><td>" + esc(name) + "<div class=\"bar\"><i style=\"width:" + Math.max(2, p.pct) + "%\"></i></div></td><td>" + esc(p.tt16 || "—") + "</td><td style=\"text-align:right;font-weight:700\">" + f(p.pct, 1) + "%</td></tr>";
  }).join("");
  var areaLabel = Ls.kind === "thua" ? "Diện tích thửa (tính từ ranh)" : Ls.kind === "qhpk" ? "Diện tích vùng quy hoạch" : "Diện tích thửa";
  var h = '<div class="blk"><div class="bh"><span class="num">1</span><h3>Pháp lý &amp; quy hoạch của vị trí tin đăng</h3><small>Điều khách mua quan tâm trước tiên</small></div><div class="bb">';
  h += '<div class="legal-cols"><div><div class="kv">';
  h += '<div class="it full"><span>Địa chỉ mới (2 cấp)</span><b>' + esc(Ls.dcMoi) + "</b></div>";
  h += '<div class="it full"><span>Địa chỉ cũ (3 cấp)</span><b>' + esc(Ls.dcCu) + "</b></div>";
  h += '<div class="it"><span>' + areaLabel + "</span><b>" + (Ls.area ? f(Ls.area, 1) + " m²" : "Chưa có ranh thửa") + "</b></div>";
  h += '<div class="it"><span>Số tờ / số thửa</span><b>' + (Ls.kind === "thua" ? "Chưa gắn số tờ, số thửa" : "Không áp dụng") + "</b></div>";
  h += '<div class="it"><span>Số Quyết định quy hoạch</span><b>' + (Ls.qd ? esc(Ls.qd) : "Chưa có số QĐ trong kho") + "</b></div>";
  h += '<div class="it"><span>Loại đối tượng gắn tin</span><b>' + esc(m.kind) + "</b></div>";
  h += '<div class="it full"><span>Tọa độ tâm · VN-2000 (KTT ' + esc(Ls.kttText) + ")</span><b>X " + f(Ls.vn2000[0], 2) + " · Y " + f(Ls.vn2000[1], 2) + "<br><small>WGS84: " + Ls.center[1].toFixed(6) + ", " + Ls.center[0].toFixed(6) + "</small></b></div>";
  h += "</div>";
  h += '</div><div>';
  if (rows) h += '<table class="parts" style="margin-top:0"><thead><tr><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Mã TT16</th><th style="text-align:right">Tỷ lệ</th></tr></thead><tbody>' + rows + "</tbody></table>";
  else h += '<p class="note2">Kho chưa có lớp quy hoạch phân khu cho điểm này, nên không hiển thị ký hiệu hay tỷ lệ loại đất.</p>';
  if (Ls.qdTen) h += '<p class="note2">Theo: ' + esc(Ls.qdTen) + ".</p>";
  h += '<div class="six">' +
    '<div class="' + (rows ? "ok" : "") + '"><b>1 · Quy hoạch</b>' + (rows ? "Có lớp quy hoạch + tỷ lệ" : "Chưa có trong kho") + "</div>" +
    '<div><b>2 · Ngăn chặn</b>Chưa có dữ liệu</div>' +
    '<div><b>3 · Định giá</b>Chưa có bảng giá</div>' +
    '<div><b>4 · Giá tính thuế</b>Chưa có dữ liệu</div>' +
    '<div><b>5 · Bảng giá đất</b>Chưa có dữ liệu</div>' +
    '<div><b>6 · Chỉ giới xây dựng</b>Chưa có dữ liệu</div></div>';
  h += '<div class="actrow"><button type="button" class="abtn n" data-bigmap="' + Ls.id + '">Xem trên bản đồ lớn</button><a class="abtn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + Ls.center[1] + "," + Ls.center[0] + '">Chỉ đường</a><button type="button" class="abtn" data-report="' + Ls.id + '">Xuất Báo cáo TTQH</button><button type="button" class="abtn o" data-msg="1">Nhắn tin người đăng</button></div>';
  h += '<p class="note2">Tin đăng minh họa trên dữ liệu GIS thật. Thông tin quy hoạch chỉ để tham khảo, cần đối chiếu hồ sơ pháp lý trước khi đặt cọc.</p>';
  h += "</div></div>";
  h += "</div></div>";
  return h;
}

function terrainBlock(Ls) {
  var st = Ls.stats, w = waterInfo(Ls);
  var h = '<div class="blk"><div class="bh"><span class="num">2</span><h3>Bộ Khảo sát 3D GIS riêng của Gnhà</h3><small>Kéo để xoay · lăn chuột để phóng to</small></div><div class="bb">';
  h += '<div class="v3wrap"><canvas id="v3"></canvas><div class="v3hint">Kéo ngang: xoay 360° · Kéo dọc: nghiêng · Lăn chuột / chụm 2 ngón: phóng to</div><div class="v3badge"><span class="real">Ảnh vệ tinh thật</span><span class="real">DEM SRTM 30 m thật</span></div><div class="v3modes" role="tablist"><button type="button" data-m3="sat" class="on">Ảnh vệ tinh thật 3D</button><button type="button" data-m3="qh">Vệ tinh + Quy hoạch &amp; Ranh 3D</button><button type="button" data-m3="dem">Địa hình DEM + Ngập/Lún 3D</button></div><div class="vruler" id="vruler"></div><div class="v3scale"><i></i><span>Thấp → cao · ' + f(st.gridMin, st.gridMin > 100 ? 0 : 1) + " m → " + f(st.gridMax, st.gridMax > 100 ? 0 : 1) + " m</span></div></div>";
  h += '<div class="ctl"><button type="button" data-v3="spin">Tự xoay 360°</button><button type="button" data-v3="contour">Đường đồng mức</button><button type="button" class="on" data-v3="bound">' + (Ls.kind === "thua" ? "Ranh thửa" : Ls.kind === "qhpk" ? "Ranh vùng QH" : "Ghim vị trí") + '</button><button type="button" data-v3="reset">Đặt lại góc nhìn</button>' +
    '<span class="exbtns">Phóng đại địa hình <button type="button" data-ex="1">1×</button><button type="button" data-ex="3">3×</button><button type="button" data-ex="6">6×</button><button type="button" data-ex="12">12×</button></span>' +
    '<label>Tùy chỉnh <input type="range" id="exag" min="1" max="30" step="0.5" value="' + VS.exag + '"> <b id="exagV">' + f(VS.exag, 1) + "×</b></label></div>";
  h += "</div></div>";

  h += '<div class="blk"><div class="bh"><span class="num">3</span><h3>Độ lún, ngập &amp; mặt cắt địa hình</h3><small>Kéo thanh trượt để xem thay đổi trên 3D và mặt cắt</small></div><div class="bb">';
  h += '<div class="simgrid">';
  h += '<div class="simbox lun"><h4>Độ lún nền <span class="sim">Mô phỏng kịch bản</span></h4><p>Hạ toàn bộ mặt địa hình theo mức lún giả định để xem nền còn cao hơn mực nước bao nhiêu. Không phải số quan trắc lún.</p><div class="simval" id="lunV">0 cm</div><input type="range" id="lunR" min="0" max="100" step="5" value="' + VS.lun + '" aria-label="Độ lún nền"><div class="rng"><span>0 cm</span><span>100 cm</span></div><div class="simout" id="lunOut"></div></div>';
  h += '<div class="simbox ngap"><h4>Mực nước / ngập <span class="sim">Mô phỏng kịch bản</span></h4><p>' + (w.highland ? "Vùng đồi: nước dâng tính từ điểm thấp nhất của khung nhìn, để thấy khe trũng bị ngập trước." : "Vùng đồng bằng: mực nước tính theo cao độ DEM (mốc cao độ của dữ liệu SRTM).") + '</p><div class="simval" id="nuocV">+0,0 m</div><input type="range" id="nuocR" min="0" max="' + w.max + '" step="' + (w.highland ? 1 : 0.1) + '" value="' + VS.nuoc + '" aria-label="Mực nước"><div class="rng"><span>0 m</span><span>+' + f(w.max, w.highland ? 0 : 1) + " m</span></div><div class=\"simout\" id=\"nuocOut\"></div></div>";
  h += "</div>";
  h += '<div class="profiles"><div class="prof"><h4>Mặt cắt Tây → Đông qua tâm <small>DEM 30 m</small></h4><canvas id="profWE"></canvas></div><div class="prof"><h4>Mặt cắt Bắc → Nam qua tâm <small>DEM 30 m</small></h4><canvas id="profNS"></canvas></div></div>';
  h += '<div class="demstats">' +
    "<div>Cao độ tại tâm<b>" + f(st.center, 2) + " m</b></div>" +
    "<div>" + (Ls.rings && Ls.rings.length ? "Thấp nhất – cao nhất trong ranh" : "Thấp nhất – cao nhất quanh 150 m") + "<b>" + (st.inMin != null ? f(st.inMin, 2) + " – " + f(st.inMax, 2) + " m" : f(st.nb150[0], 0) + " – " + f(st.nb150[1], 0) + " m") + "</b></div>" +
    "<div>Độ dốc tại tâm<b>" + f(st.centerSlopeDeg, 1) + "°</b></div>" +
    "<div>So với xung quanh 150–450 m<b>" + (st.center - st.ringMean >= 0 ? "Cao hơn " : "Thấp hơn ") + f(Math.abs(st.center - st.ringMean), 2) + " m</b></div>" +
    "</div>";
  h += '<p class="note2">Nguồn cao độ: ' + esc(Ls.demSrc) + " · lưới ~30 m. DEM vệ tinh có sai số, không thay đo đạc hiện trạng. " + (Ls.kind !== "thua" ? "Vị trí này chưa có ranh thửa trong kho nên " + (Ls.kind === "qhpk" ? "đường viền là ranh vùng quy hoạch." : "chỉ đánh dấu điểm.") : "") + "</p>";
  h += "</div></div>";
  return h;
}

function updateSim(Ls) {
  var lun = VS.lun / 100, wl = waterLevel(Ls), st = Ls.stats;
  $("#lunV").textContent = Math.round(VS.lun) + " cm";
  $("#nuocV").textContent = "+" + f(VS.nuoc, 1) + " m";
  var remain = st.center - lun;
  var fp = footprintStats(Ls, wl, lun);
  var margin = remain - wl;
  var ton = Math.max(0, wl - remain);
  $("#lunOut").innerHTML = "<div>Cao độ tâm sau lún<b>" + f(remain, 2) + " m</b></div><div>Chênh với mực nước<b>" + (margin >= 0 ? "+" : "−") + f(Math.abs(margin), 2) + " m</b></div>";
  var scope = fp.scope === "thua" ? (Ls.kind === "thua" ? "diện tích thửa" : "diện tích vùng QH") : "khung nhìn";
  var cls = fp.pct < 1 ? "ok" : fp.pct < 50 ? "mid" : "bad";
  var txt = fp.pct < 1 ? "Chưa bị ngập theo kịch bản này" : fp.pct < 50 ? "Ngập một phần" : "Ngập phần lớn";
  $("#nuocOut").innerHTML = "<div>Mực nước kịch bản<b>" + f(wl, 2) + " m</b></div><div>Tôn nền để vượt nước<b>" + f(ton, 2) + " m</b></div><div style=\"grid-column:1/-1\" class=\"warn " + cls + "\">" + txt + " · " + f(fp.pct, 0) + "% " + scope + " thấp hơn mực nước</div>";
  var cv = $("#v3"); if (cv) render3D(cv, Ls);
  var a = $("#profWE"), b = $("#profNS");
  if (a) drawProfile(a, Ls, "we");
  if (b) drawProfile(b, Ls, "ns");
}

function openHs(id) {
  cur = LIST[id];
  VS.lun = 0; VS.nuoc = 0; VS.spin = false; VS.yaw = -0.65; VS.pitch = 0.92; VS.zoom = 1.28;
  VS.exag = cur.stats.gridMax - cur.stats.gridMin > 100 ? 1.6 : 12;
  VS.contour = true; VS.bound = true; VS.qh = false; VS.mode3d = "sat"; VS.contourSat = false;
  setMode("hs");
  var m = META[id];
  viewHs.innerHTML = '<div class="hoso"><div class="hs-top"><button type="button" class="back" data-back="1">← Danh sách tin</button><h2>' + esc(m.title) + '</h2><div class="acts"><button type="button" data-bigmap="' + id + '">Bản đồ lớn</button><button type="button" class="o" data-msg="1">Nhắn tin</button></div></div><div class="hs-wrap"><div class="hs-head"><div><span class="illu">Tin đăng minh họa · đặt trên dữ liệu GIS thật</span><h1>' + esc(m.title) + '</h1><div class="addr">' + esc(cur.dcMoi) + " · <span style=\"color:#64748B\">cũ: " + esc(cur.dcCu) + "</span></div><p class=\"note2\" style=\"margin-top:4px\">" + esc(m.desc) + '</p></div></div><div class="hs-stack">' + legalBlock(cur) + terrainBlock(cur) + "</div></div></div>";
  bindV3($("#v3"), cur);
  bindProfileHover($("#profWE")); bindProfileHover($("#profNS"));
  updateSim(cur);
  $(".hoso").scrollTop = 0;
}

/* pointer interaction */
function bindV3(cv, Ls) {
  var drag = null, pinch = null;
  cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, yaw: VS.yaw, pitch: VS.pitch }; VS.spin = false; var b = $('[data-v3="spin"]'); if (b) b.classList.remove("on"); });
  cv.addEventListener("pointermove", function (e) {
    if (!drag) return;
    VS.yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
    VS.pitch = Math.max(0.25, Math.min(1.45, drag.pitch + (e.clientY - drag.y) * 0.006));
    render3D(cv, Ls);
  });
  function end() { drag = null; }
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("wheel", function (e) { e.preventDefault(); VS.zoom = Math.max(0.6, Math.min(40, VS.zoom * (e.deltaY < 0 ? 1.08 : 0.92))); render3D(cv, Ls); }, { passive: false });
  cv.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); drag = null; } }, { passive: true });
  cv.addEventListener("touchmove", function (e) { if (pinch && e.touches.length === 2) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); VS.zoom = Math.max(0.6, Math.min(40, VS.zoom * d / pinch)); pinch = d; render3D(cv, Ls); } }, { passive: true });
  cv.addEventListener("touchend", function () { pinch = null; });
}

var spinRAF = null, lastT = 0;
function spinLoop(t) {
  if (!VS.spin) { spinRAF = null; return; }
  var dt = lastT ? t - lastT : 16; lastT = t;
  VS.yaw += dt * 0.00035;
  var cv = $("#v3"); if (cv && cur) render3D(cv, cur);
  spinRAF = requestAnimationFrame(spinLoop);
}

/* ecosystem */
function ecoHtml() {
  return '<div class="scroll"><div class="eco"><h1>Một lõi dữ liệu GIS — ba nơi khách hàng sử dụng</h1><p class="lead">Cùng một bộ dữ liệu thửa đất, quy hoạch, số Quyết định, địa giới cũ/mới và cao độ DEM được dùng lại ở ba nơi. Khách chỉ học một cách tra cứu, còn môi giới Hội viên có website mang tên miền riêng.</p>' +
    '<div class="core"><h3>Lõi dữ liệu dùng chung · chuẩn Thông tư 16/2025/TT-BXD</h3><div class="row"><span>Ranh thửa</span><span>Quy hoạch phân khu + tỷ lệ loại đất</span><span>Số Quyết định</span><span>Địa giới 2 cấp mới ↔ 3 cấp cũ</span><span>Tọa độ VN-2000</span><span>Cao độ &amp; độ dốc DEM 30 m</span><span>Địa hình 3D</span><span>Mặt cắt · kịch bản lún / ngập</span></div></div>' +
    '<h2>Hai nhóm gói khác nhau — không dùng lẫn</h2><div class="pk"><div class="col"><span class="k" style="font-size:12px;font-weight:800;color:var(--o)">NHÓM 1 · GÓI TRA CỨU</span><h3>Gói Tra cứu — khách tra cứu &amp; dùng trọn Bộ công cụ</h3><p class="sub">Dành cho khách hàng tra cứu quy hoạch và sử dụng đầy đủ các bộ công cụ GIS trên gnha.vn. Đây không phải Gói Hội viên.</p><div class="items"><div class="it"><b>Gói 1 lượt · 99.000 đ</b><span>Tra một lượt thông tin quy hoạch của thửa.</span></div><div class="it"><b>Gói Tháng / Quý / Năm</b><span>Tra cứu nhiều lần trong thời hạn gói, dùng trọn Bộ công cụ.</span></div><div class="it"><b>Gói Chuyên viên 1-1</b><span>Chuyên viên Gnhà hỗ trợ tra và giải thích kết quả.</span></div><div class="it"><b>Gói Trọn gói 6 thông tin</b><span>Quy hoạch, định giá, giá tính thuế, bảng giá đất, xây dựng, ngăn chặn.</span></div></div></div><div class="col hv"><span class="k" style="font-size:12px;font-weight:800;color:var(--o)">NHÓM 2 · GÓI HỘI VIÊN</span><h3>Gói Hội viên — dành riêng cho Môi giới</h3><p class="sub">Không phải gói giảm giá hay gói mua nhiều lượt tra cứu. Dành cho môi giới có website / trang riêng trên tên miền riêng, cùng các giá trị dành riêng cho Hội viên.</p><div class="items"><div class="it"><b>Website tên miền riêng</b><span>Trang riêng mang thương hiệu của môi giới, dùng chung lõi dữ liệu Gnhà.</span></div><div class="it"><b>Giá trị riêng cho Hội viên</b><span>Công cụ và quyền lợi dành cho môi giới Hội viên.</span></div><div class="it"><b>Thêm mới: Tin đăng BĐS 3D GIS đầy đủ</b><span>Quay 3D phủ ảnh vệ tinh thật, xem độ lún / ngập, quy hoạch chuẩn TT16, địa chỉ cũ ↔ mới.</span></div></div><div class="actrow"><button type="button" class="abtn o" data-flow="tin">Xem tin đăng 3D GIS</button></div></div></div>' + '<div class="tiers">' +
    '<div class="tier"><span class="k">Nơi 1 · gnha.vn</span><h3>Tra cứu trên Gnhà</h3><p>Người mua, người bán tự tra thửa trên bản đồ quy hoạch của Gnhà.</p><div class="mock"><div class="mb"><i></i><i></i><i></i> gnha.vn</div><div class="mc">Bản đồ quy hoạch · 3 tầng zoom · Quét Sổ đỏ · Báo cáo TTQH · Tin đăng có 3D</div></div><ul><li>Xem quy hoạch, lộ giới, số Quyết định của thửa</li><li>So địa chỉ cũ và mới</li><li>Xem địa hình 3D, độ dốc, nguy cơ ngập</li><li>Nhận Báo cáo TTQH hoặc nhờ Luật sư Gnhà kiểm tra</li></ul><div class="who">Dành cho: người mua, người bán, nhà đầu tư</div><button type="button" class="abtn o go" data-flow="bando">Mở bản đồ quy hoạch</button></div>' +
    '<div class="tier"><span class="k">Nơi 2 · API dữ liệu</span><h3>API dùng chung</h3><p>Cùng dữ liệu được cấp qua API để website Hội viên và đối tác gọi về, không phải số hóa lại.</p><div class="mock"><div class="mb"><i></i><i></i><i></i> api.gnha.vn · minh họa</div><div class="mc" style="font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.6">GET /v1/thua?lat=…&amp;lng=…<br>{ ranh, quy_hoach[], so_qd,<br>dia_chi_moi, dia_chi_cu,<br>vn2000, cao_do_dem, do_doc }</div></div><ul><li>Một nguồn, cập nhật một lần cho mọi nơi</li><li>Phân quyền theo gói Hội viên</li><li>Giữ nguyên chuẩn ký hiệu TT16</li></ul><div class="who">Dành cho: đội kỹ thuật, đối tác, website Hội viên</div><button type="button" class="abtn go" data-flow="tin">Xem tin đăng dùng lõi này</button></div>' +
    '<div class="tier"><span class="k">Nơi 3 · Tên miền riêng</span><h3>Website của môi giới Hội viên</h3><p>Môi giới có website mang thương hiệu riêng, dữ liệu quy hoạch và 3D lấy từ lõi Gnhà.</p><div class="mock"><div class="mb"><i></i><i></i><i></i> tenmien-moigioi.vn · minh họa</div><div class="mc">Logo môi giới · tin đăng của môi giới · bản đồ quy hoạch Gnhà · địa hình 3D · nút liên hệ riêng</div></div><ul><li>Giữ khách trên thương hiệu của môi giới</li><li>Tin đăng có đủ thông tin GIS như trên Gnhà</li><li>Không cần tự xây kho dữ liệu</li></ul><div class="who">Dành cho: môi giới, sàn Hội viên</div><button type="button" class="abtn go" data-flow="tin">Xem hồ sơ tin đăng 3D</button></div>' +
    "</div>" +
    '<h2>Giá trị khách nhận theo thứ tự quan tâm</h2><div class="steps9">' +
    "<div><b>1 · Thửa này có dính quy hoạch không?</b><span>Lớp quy hoạch, tỷ lệ từng loại đất, lộ giới nếu có.</span></div>" +
    "<div><b>2 · Quy hoạch theo Quyết định nào?</b><span>Số Quyết định thật trong kho; nếu chưa có thì ghi rõ chưa có.</span></div>" +
    "<div><b>3 · Địa chỉ cũ hay mới?</b><span>Hiện song song địa chỉ 2 cấp mới và 3 cấp cũ.</span></div>" +
    "<div><b>4 · Đất cao hay thấp, có dốc không?</b><span>Cao độ, độ dốc, so với xung quanh từ DEM 30 m.</span></div>" +
    "<div><b>5 · Nhìn địa hình thế nào?</b><span>Khối 3D xoay 360°, đường đồng mức, mặt cắt qua tâm.</span></div>" +
    "<div><b>6 · Nếu nền lún hoặc nước dâng?</b><span>Kịch bản mô phỏng độ lún và mực nước, tỷ lệ diện tích bị ngập.</span></div>" +
    "</div>" +
    '<p class="note2" style="margin-top:14px">Các ô tên miền, API và giá trong trang này chỉ minh họa cách dùng chung dữ liệu. Số liệu GIS hiển thị trên bản đồ và tin đăng lấy từ kho dữ liệu thật của Gnhà.</p>' +
    "</div></div>";
}


function openGuide() {
  var box = document.getElementById("infoBox");
  box.classList.remove("sm");
  box.innerHTML = '<div class="mh"><h3>Video hướng dẫn cách tra cứu &amp; Minh họa kết quả khách hàng nhận được</h3><button type="button" class="x" data-close="infoModal">×</button></div>' +
    '<div class="gmodal"><p class="note2" style="margin-top:0">Khung minh họa quy trình tra cứu. Chưa gắn file video thật — nội dung bên dưới là các bước và kết quả mẫu từ dữ liệu GIS thật của xã Khánh Bình.</p>' +
    '<div class="steps3"><div><b>Bước 1 · Chọn cách tra</b><br>Số tờ / số thửa, địa chỉ, tọa độ VN-2000 hoặc Quét Sổ đỏ.</div><div><b>Bước 2 · Xem thửa trên bản đồ</b><br>Bản đồ phóng tới thửa, hiện ranh thửa và lớp quy hoạch phủ lên.</div><div><b>Bước 3 · Nhận kết quả</b><br>Xem tỷ lệ quy hoạch, số Quyết định, cao độ, rồi xuất Báo cáo TTQH.</div></div>' +
    '<h4 style="margin:8px 0 6px">Khách nhận được sau khi tra</h4><div class="recv">' +
    '<div><b>Ranh thửa</b><br>Thửa mẫu Khánh Bình, diện tích 615,8 m²</div>' +
    '<div><b>Tỷ lệ quy hoạch</b><br>Đang cập nhật ký hiệu 38,3% · Đất ở nông thôn 31,6% · Đường giao thông 30,1%</div>' +
    '<div><b>Số Quyết định</b><br>1852/QĐ-UBND</div>' +
    '<div><b>Cao độ DEM</b><br>Cao độ tại tâm 1,79 m · độ dốc 2,1°</div>' +
    '<div><b>Địa chỉ cũ ↔ mới</b><br>Mới: Xã Khánh Bình, tỉnh Cà Mau<br>Cũ: Xã Khánh Bình, huyện Trần Văn Thời, tỉnh Cà Mau</div>' +
    '<div><b>Báo cáo TTQH</b><br>Xem trước, in hoặc lưu PDF, xuất Excel / KML</div>' +
    '</div><div class="actrow"><button type="button" class="abtn o" data-guide-parcel="1">Mở thửa mẫu trên bản đồ</button><button type="button" class="abtn" data-flow="tin">Xem tin đăng có khảo sát 3D</button></div></div>';
  document.getElementById("infoModal").classList.add("on");
}

/* navigation */
var mode = "bando";
function show(m) {
  ensureViews();
  mode = m;
  viewTin.classList.toggle("on", m === "tin");
  viewHs.classList.toggle("on", m === "hs");
  var eco = $("#viewEco");
  if (m === "hs2") {}
  if (eco) eco.classList.remove("on");
  if (m === "eco") { eco.classList.add("on"); }
  $$(".flowbar [data-flow]").forEach(function (b) { b.classList.toggle("on", b.dataset.flow === (m === "hs" ? "tin" : m === "eco" ? "hs" : m)); });
  if (m === "tin") { renderList(); initTinMap(); }
  if (m === "bando" && window.GNHA) setTimeout(function () { GNHA.map.invalidateSize(); }, 80);
  var hash = m === "bando" ? "" : m === "tin" ? "#tin" : m === "hs" ? "#tin/" + (cur ? cur.id : "") : "#he-sinh-thai";
  if (location.hash !== hash) history.replaceState(null, "", location.pathname + location.search + hash);
}
// The eco view uses id viewEco; mapping above is messy because I reused names. Fix by explicit function.
function setMode(m) {
  ensureViews();
  var eco = $("#viewEco");
  if (!eco) { eco = document.createElement("section"); eco.className = "flowview"; eco.id = "viewEco"; document.body.appendChild(eco); }
  if (m === "eco" && !eco.dataset.ready) { eco.innerHTML = ecoHtml(); eco.dataset.ready = "1"; }
  mode = m;
  viewTin.classList.toggle("on", m === "tin");
  viewHs.classList.toggle("on", m === "hs");
  eco.classList.toggle("on", m === "eco");
  $$(".flowbar [data-flow]").forEach(function (b) {
    var want = m === "hs" ? "tin" : m === "eco" ? "hs" : m;
    b.classList.toggle("on", b.dataset.flow === want);
  });
  if (m === "tin") load().then(function () { renderList(); initTinMap(); });
  if (m === "bando" && window.GNHA) setTimeout(function () { GNHA.map.invalidateSize(); }, 80);
  var hash = m === "bando" ? "" : m === "tin" ? "#tin" : m === "hs" ? "#tin/" + (cur ? cur.id : "") : "#he-sinh-thai";
  if ((location.hash || "") !== hash) history.replaceState(null, "", location.pathname + location.search + hash);
}

document.addEventListener("click", function (e) {
  var t = e.target.closest("[data-flow],[data-open],[data-back],[data-v3],[data-bigmap],[data-report],[data-msg],[data-filter],[data-m3],[data-ex],[data-guide],[data-guide-parcel]");
  if (!t) return;
  if (t.dataset.flow) {
    e.preventDefault();
    var k = t.dataset.flow;
    load().then(function () { setMode(k === "tin" ? "tin" : k === "hs" ? "eco" : "bando"); });
    var d = $("#drawer"); if (d) d.classList.remove("on");
    return;
  }
  if (t.dataset.open) { openHs(t.dataset.open); return; }
  if (t.dataset.back) { setMode("tin"); return; }
  if (t.dataset.filter) {
    $$("[data-filter]").forEach(function (b) { b.classList.toggle("on", b === t); });
    $$("#cards .card").forEach(function (c) {
      var id = c.dataset.open, hill = id === "dl";
      c.style.display = t.dataset.filter === "all" || (t.dataset.filter === "hill") === hill ? "" : "none";
    });
    return;
  }

  if (t.dataset.m3) {
    VS.mode3d = t.dataset.m3;
    $$("[data-m3]").forEach(function (b) { b.classList.toggle("on", b === t); });
    if (VS.mode3d === "dem") VS.contour = true;
    var cb = $('[data-v3="contour"]'); if (cb) cb.classList.toggle("on", VS.mode3d === "dem" ? VS.contour : VS.contourSat);
    render3D($("#v3"), cur);
    return;
  }
  if (t.dataset.ex) {
    VS.exag = +t.dataset.ex;
    var ex = $("#exag"); if (ex) ex.value = VS.exag;
    var ev = $("#exagV"); if (ev) ev.textContent = f(VS.exag, 1) + "×";
    $$("[data-ex]").forEach(function (b) { b.classList.toggle("on", b === t); });
    render3D($("#v3"), cur);
    return;
  }
  if (t.dataset.guide) { openGuide(); return; }
  if (t.dataset.guideParcel) { document.getElementById("infoModal").classList.remove("on"); goBigMap("kb"); return; }
  if (t.dataset.v3) {
    var k = t.dataset.v3;
    if (k === "spin") { VS.spin = !VS.spin; t.classList.toggle("on", VS.spin); lastT = 0; if (VS.spin && !spinRAF) spinRAF = requestAnimationFrame(spinLoop); }
    if (k === "contour") { if (VS.mode3d === "dem") { VS.contour = !VS.contour; t.classList.toggle("on", VS.contour); } else { VS.contourSat = !VS.contourSat; t.classList.toggle("on", VS.contourSat); } }
    if (k === "bound") { VS.bound = !VS.bound; t.classList.toggle("on", VS.bound); }
    if (k === "qh") { VS.qh = !VS.qh; t.classList.toggle("on", VS.qh); }
    if (k === "reset") { VS.yaw = -0.65; VS.pitch = 0.92; VS.zoom = 1.28; }
    render3D($("#v3"), cur);
    return;
  }
  if (t.dataset.bigmap) { goBigMap(t.dataset.bigmap); return; }
  if (t.dataset.report) { goReport(t.dataset.report); return; }
  if (t.dataset.msg) { toast("Tin đăng minh họa — chưa gắn người đăng thật nên chưa gửi tin."); return; }
});
document.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.dataset && e.target.dataset.open) openHs(e.target.dataset.open); });
document.addEventListener("input", function (e) {
  var t = e.target;
  if (t.id === "lunR") { VS.lun = +t.value; updateSim(cur); }
  if (t.id === "nuocR") { VS.nuoc = +t.value; updateSim(cur); }
  if (t.id === "exag") { VS.exag = +t.value; $("#exagV").textContent = f(VS.exag, 1) + "×"; render3D($("#v3"), cur); }
});

function goBigMap(id) {
  var Ls = LIST[id];
  setMode("bando");
  if (!window.GNHA) return;
  if (Ls.xa && Ls.kind === "thua") GNHA.goXa(Ls.xa, 3, true).then(function () { GNHA.selectParcel(Ls.xa, Ls.fid); });
  else if (Ls.xa) GNHA.goXa(Ls.xa, 2).then(function () { GNHA.selectQh(Ls.xa, Ls.fid); GNHA.map.setView([Ls.center[1], Ls.center[0]], 17); });
  else { GNHA.map.setView([Ls.center[1], Ls.center[0]], 15); toast("Điểm đồi dốc Đà Lạt: kho chưa có lớp ranh thửa / quy hoạch tại đây, chỉ xem được nền bản đồ và vị trí."); }
}
function goReport(id) {
  var Ls = LIST[id];
  if (!(Ls.xa && Ls.kind === "thua")) { toast("Báo cáo TTQH theo thửa chỉ xuất được khi vị trí có ranh thửa. Vị trí này chưa có lớp ranh thửa trong kho."); return; }
  setMode("bando");
  GNHA.goXa(Ls.xa, 3, true).then(function () {
    GNHA.selectParcel(Ls.xa, Ls.fid);
    var html = GNHA.reportHtml();
    if (html) { $("#reportBox").innerHTML = html; $("#reportModal").classList.add("on"); }
  });
}

window.addEventListener("resize", function () {
  var cv = $("#v3"); if (cv && cur && mode === "hs") { render3D(cv, cur); drawProfile($("#profWE"), cur, "we"); drawProfile($("#profNS"), cur, "ns"); }
  if (mode === "tin") { $$("canvas[data-thumb]").forEach(function (c) { render3D(c, LIST[c.dataset.thumb], { thumb: true }); }); if (mapTin) mapTin.invalidateSize(); }
});

function route() {
  var h = location.hash || "";
  load().then(function () {
    setTimeout(addMainPins, 1500);
    if (h.indexOf("#tin/") === 0) { var id = h.slice(5); if (LIST[id]) openHs(id); else setMode("tin"); }
    else if (h === "#tin") setMode("tin");
    else if (h === "#he-sinh-thai") setMode("eco");
  }).catch(function (e) { console.error(e); });
}

/* ghim tin đăng trên bản đồ quy hoạch */
var mainPins = null;
function addMainPins() {
  if (!window.GNHA || !DATA || mainPins) return;
  mainPins = L.layerGroup().addTo(GNHA.map);
  DATA.forEach(function (Ls) {
    
    var icon = L.divIcon({ className: "pin", html: '<span class="pb"><i></i>Tin · ' + esc(META[Ls.id].short) + "</span>", iconSize: [0, 0] });
    L.marker([Ls.center[1], Ls.center[0]], { icon: icon, zIndexOffset: 800 }).addTo(mainPins).on("click", function () { openHs(Ls.id); });
  });
}
window.G3D = { load: load, list: function () { return LIST; }, render: render3D, profile: drawProfile, VS: VS, waterInfo: waterInfo, waterLevel: waterLevel, footprint: footprintStats, meta: META, setMode: setMode, mode: function () { return mode; } };
window.addEventListener("hashchange", route);
route();
})();

/* ---------- Bộ giá trị miễn phí trên bản đồ ---------- */
(function () {
  var FREE = {
    mua: { ten: "🏠 Người mua ở & Đầu tư", items: [
      ["🗺️", "Kho bản đồ quy hoạch 63 tỉnh / 34 tỉnh mới", "Xem ranh phường/xã và lớp quy hoạch ngay trên bản đồ, nhận diện sớm đất vướng quy hoạch, mở đường, kẹt lộ giới.", "tra cứu quy hoạch", "parcel"],
      ["📸", "Quét ảnh Sổ đỏ định vị đất (4 bước miễn phí)", "Chụp trang tọa độ Sổ đỏ là thấy ranh đất được vẽ lên bản đồ vệ tinh.", "định vị sổ đỏ trên bản đồ", "ocr"],
      ["⛰️", "Độ cao nền đất & cảnh báo ngập úng / độ dốc", "Xem cao độ nền, vùng trũng dễ ngập và đồi dốc ngay trên nền ảnh vệ tinh.", "cao độ nền đất", "dem"],
      ["🛰️", "Địa hình DEM 3D phủ ảnh vệ tinh thật", "Xoay 360°, đổi 3 chế độ xem: vệ tinh thật, vệ tinh + quy hoạch & ranh thửa, DEM + ngập/lún.", "bản đồ 3d địa hình", "3d"],
      ["🔁", "Địa chỉ mới sau sáp nhập", "Xem song song địa chỉ 2 cấp mới và 3 cấp cũ ghi trên Sổ đỏ.", "sáp nhập tỉnh 34 tỉnh", "dvhc"],
      ["🛰️", "So sánh hiện trạng thực tế & lớp quy hoạch", "Bật ảnh vệ tinh để đối chiếu nhà, đường hiện trạng với lớp quy hoạch.", "xem quy hoạch trên ảnh vệ tinh", "sat"]
    ] },
    moigioi: { ten: "🤝 Môi giới BĐS", items: [
      ["🗺️", "Trả lời nhanh khách «đất này quy hoạch gì?»", "Mở thửa mẫu: ranh thửa, tỷ lệ từng loại đất quy hoạch và số Quyết định.", "tra cứu quy hoạch", "parcel"],
      ["📜", "Kho Quyết định phê duyệt đồ án quy hoạch", "Dẫn được số Quyết định và năm ban hành gắn với phường/xã khi khách hỏi căn cứ.", "quyết định quy hoạch", "report"],
      ["🏠", "Tin đăng có đủ thông tin GIS 3D", "Tin gắn thửa thật, có 3D vệ tinh, độ lún / ngập, quy hoạch và địa chỉ cũ – mới.", "tin đăng bất động sản", "tin"],
      ["🔁", "Đổi địa chỉ 63 tỉnh cũ ↔ 34 tỉnh mới", "Đối chiếu địa chỉ cũ và mới khi soạn tin, hợp đồng.", "đổi địa chỉ sau sáp nhập", "dvhc"],
      ["🌐", "Xem trước website tên miền riêng", "Gói Hội viên dành riêng cho môi giới: trang riêng + tin đăng BĐS 3D GIS.", "website môi giới bất động sản", "eco"],
      ["💬", "Cộng đồng Zalo & kho tài liệu thực chiến", "Nhận file bản đồ quy hoạch, Quyết định đồ án, Bảng giá đất Nhà nước.", "bản đồ quy hoạch pdf", "zalo"]
    ] },
    chudat: { ten: "🏡 Chủ đất & Pháp lý", items: [
      ["🔁", "Tra cứu & đổi địa chỉ 34 tỉnh mới ↔ 63 tỉnh cũ", "Địa chỉ trên Sổ đỏ nay thuộc phường/xã nào: khớp song song 2 cấp mới ↔ 3 cấp cũ.", "địa chỉ mới sau sáp nhập", "dvhc"],
      ["📸", "Quét ảnh Sổ đỏ định vị vị trí đất", "Định vị đúng thửa từ Sổ đỏ để phát hiện nhầm lô, lệch ranh trước khi đặt cọc.", "tọa độ sổ đỏ", "ocr"],
      ["📜", "Số Quyết định quy hoạch của khu đất", "Hiện số Quyết định thật trong kho; chưa có thì ghi rõ chưa có.", "quyết định phê duyệt quy hoạch", "report"],
      ["💵", "Bảng giá đất hằng năm của Nhà nước", "Mốc giá chính thức để ước tính thuế, lệ phí trước bạ; khác với giá thị trường.", "bảng giá đất", "gia"],
      ["📄", "Xem trước Báo cáo TTQH", "Báo cáo thông tin quy hoạch của thửa, in hoặc lưu PDF.", "báo cáo thông tin quy hoạch", "report"],
      ["💬", "Nhận tài liệu qua Zalo cộng đồng", "Bản đồ quy hoạch, Quyết định đồ án, Bảng giá đất Nhà nước.", "bản đồ quy hoạch pdf", "zalo"]
    ] },
    kythuat: { ten: "📐 Kỹ thuật GIS & Thẩm định", items: [
      ["📐", "Định vị & đổi hệ tọa độ Sổ đỏ VN2000 → Google Maps", "Nhập X, Y VN2000 theo kinh tuyến trục của tỉnh, xem ngay vị trí trên bản đồ vệ tinh.", "đổi tọa độ vn2000 sang google maps", "coord"],
      ["📏", "Áp ranh Sổ đỏ kiểm tra đất & đo nhanh kích thước", "Đo cạnh, mặt tiền, diện tích để so với số ghi trên Sổ đỏ.", "đo diện tích đất trên bản đồ", "measure"],
      ["🧭", "Kinh tuyến trục VN2000 theo tỉnh", "Cà Mau 104°30′, Bạc Liêu 105°00′, Lâm Đồng 107°45′ — dùng đúng để không lệch vị trí.", "kinh tuyến trục vn2000", "ktt"],
      ["🏷️", "Ký hiệu loại đất theo Thông tư 16", "Bật màu chuẩn TT16/2025/TT-BXD và bảng ký hiệu loại đất.", "thông tư 16 ký hiệu quy hoạch", "tt16"],
      ["⛰️", "Cao độ DEM 30 m, độ dốc & vùng trũng", "Xem cao độ, độ dốc, vùng trũng trên nền vệ tinh và khối 3D.", "dem cao độ địa hình", "dem"],
      ["🗂️", "Kho bản đồ quy hoạch để đối chiếu", "Mở kho bản đồ quy hoạch 63 tỉnh / 34 tỉnh mới.", "dữ liệu quy hoạch gis", "kho"]
    ] }
  };
  var who = "mua";
  function rail(k) { var b = document.querySelector('[data-rail="' + k + '"]'); if (b) b.click(); }
  function act(a) {
    var panel = document.getElementById("freepanel");
    if (window.innerWidth <= 980 && a !== "zalo") panel.classList.remove("on"), document.getElementById("freebtn").style.display = "";
    if (a === "parcel") { if (window.GNHA) GNHA.goXa("kb", 3, true).then(function () { GNHA.selectParcel("kb", 3473); }); }
    else if (a === "ocr") rail("ocr");
    else if (a === "dem") { rail("dem"); var t = document.getElementById("tDem"); if (t && !t.classList.contains("on")) t.click(); }
    else if (a === "dvhc") rail("dvhc");
    else if (a === "measure") rail("kt");
    else if (a === "gia") rail("nn");
    else if (a === "kho") rail("kho");
    else if (a === "sat") { var sb = document.querySelector('[data-base="vetinh"]'); if (sb && !sb.classList.contains("on")) sb.click(); }
    else if (a === "coord") { rail("qh"); if (window.GNHA) { GNHA.S.view = "search"; GNHA.S.tab = "toado"; } var tb = document.querySelector('[data-tab="toado"]'); if (tb) tb.click(); }
    else if (a === "3d") { location.hash = "#tin/kb"; }
    else if (a === "tin") { location.hash = "#tin"; }
    else if (a === "eco") { location.hash = "#he-sinh-thai"; }
    else if (a === "guide") { rail("qh"); var g = document.querySelector("[data-guide]"); if (g) g.click(); }
    else if (a === "report") { if (window.GNHA) GNHA.goXa("kb", 3, true).then(function () { GNHA.selectParcel("kb", 3473); var h = GNHA.reportHtml(); if (h) { document.getElementById("reportBox").innerHTML = h; document.getElementById("reportModal").classList.add("on"); } }); }
    else if (a === "zalo") window.open("https://zalo.me/g/unnppt225", "_blank", "noopener");
    else if (a === "ktt") { var box = document.getElementById("infoBox"); box.innerHTML = '<div class="mh"><h3>Kinh tuyến trục VN2000 theo tỉnh</h3><button type="button" class="x" data-close="infoModal">×</button></div><p style="font-size:13.5px;line-height:1.55">Mỗi tỉnh có kinh tuyến trục riêng. Nhập sai kinh tuyến thì thửa bị lệch vị trí trên bản đồ.</p><table class="parts"><tr><th>Tỉnh</th><th>Kinh tuyến trục</th><th>Dùng trong mẫu</th></tr><tr><td>Cà Mau (cũ và mới)</td><td>104°30′</td><td>Khánh Bình, Hàng Vịnh</td></tr><tr><td>Bạc Liêu (cũ)</td><td>105°00′</td><td>Lộc Ninh</td></tr><tr><td>Lâm Đồng</td><td>107°45′</td><td>Đồi dốc Đà Lạt</td></tr></table><p class="note2">Nguồn: Kho dữ liệu chuẩn Gnhà (theo Quyết định 05/2007/QĐ-BTNMT).</p>'; document.getElementById("infoModal").classList.add("on"); }
    else if (a === "tt16") { var c = document.getElementById("lyTt16"); if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } var lg = document.getElementById("tLegend"); if (lg) lg.click(); if (window.GNHA) GNHA.toast("Đã bật màu ký hiệu theo Thông tư 16"); }
  }
  function render() {
    var p = document.getElementById("freepanel");
    var g = FREE[who];
    p.querySelector(".fp-who").innerHTML = Object.keys(FREE).map(function (k) { return '<button type="button" data-who="' + k + '" class="' + (k === who ? "on" : "") + '">' + FREE[k].ten + "</button>"; }).join("");
    p.querySelector(".fp-body").innerHTML = g.items.map(function (it) {
      var btn = it[4] === "zalo" ? '<a href="https://zalo.me/g/unnppt225" target="_blank" rel="noopener">Mở Zalo</a>' : '<button type="button" data-free="' + it[4] + '">Dùng ngay</button>';
      return '<div class="fp-item"><div class="ic2">' + it[0] + '</div><div class="tx"><b>' + it[1] + '</b><span>' + it[2] + '</span><span class="kw">' + it[3] + '</span></div>' + btn + "</div>";
    }).join("");
  }
  function init() {
    var mw = document.getElementById("mapwrap");
    if (!mw || document.getElementById("freebtn")) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "freebtn"; b.id = "freebtn";
    b.innerHTML = '<span class="gi">🎁</span><span><b>Nhận miễn phí ngay</b><small>10 giá trị miễn phí theo 4 nhóm: quy hoạch, địa chỉ cũ – mới, cao độ, 3D vệ tinh</small></span>';
    var p = document.createElement("div");
    p.className = "freepanel"; p.id = "freepanel";
    p.innerHTML = '<div class="fp-head"><button type="button" class="x" id="freeclose" aria-label="Đóng">×</button><h3>Bộ giá trị miễn phí Gnhà</h3><p>Chọn anh/chị là ai để thấy ngay thứ dùng được liền trên bản đồ. Miễn phí để xem nhanh; cần kết luận chắc chắn mới dùng gói tra cứu.</p></div><div class="fp-who"></div><div class="fp-body"></div><div class="fp-foot">Cần kết luận chắc để đặt cọc, công chứng, vay vốn?<div class="row"><button type="button" class="o" data-flow="hs">Gói Tra cứu chuyên sâu (từ 99.000 đ/lượt)</button><button type="button" data-flow="hs">Hội viên Môi giới: trang riêng + tin 3D</button></div></div>';
    mw.appendChild(b); mw.appendChild(p);
    b.onclick = function () { p.classList.add("on"); b.style.display = "none"; render(); };
    p.querySelector("#freeclose").onclick = function () { p.classList.remove("on"); b.style.display = ""; };
    p.addEventListener("click", function (e) {
      var w = e.target.closest("[data-who]"); if (w) { who = w.dataset.who; render(); return; }
      var f = e.target.closest("[data-free]"); if (f) { act(f.dataset.free); if (window.innerWidth > 980 && ["3d", "tin", "eco"].indexOf(f.dataset.free) < 0) { /* keep panel */ } }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
