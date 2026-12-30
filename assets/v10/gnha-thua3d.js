/* Gnhà – mô-đun «3D thửa đất» nhẹ (bản tạm, cùng API GnhaThua3D.mount để thay bằng mô-đun chuẩn sau).
   Vẽ khối địa hình từ DEM SRTM 30 m (lưới mẫu quanh thửa), tô màu theo cao độ, đường đồng mức,
   ranh thửa + khối nhà, thước độ cao dựng đứng, tự quay 360°, kéo để xoay, thanh «Phóng đại độ nổi».
   Không hiện lớp quy hoạch / lộ giới (phần trả phí). */
(function () {
  "use strict";
  if (window.GnhaThua3D && window.GnhaThua3D.__full) return;
  var DATA_URL = (function () {
    var s = document.currentScript && document.currentScript.src;
    try { return new URL("./data/mau_thua.json", s).href; } catch (e) { return "./assets/v10/data/mau_thua.json"; }
  })();
  var cache = null;
  function loadData() {
    if (!cache) cache = fetch(DATA_URL).then(function (r) { return r.json(); });
    return cache;
  }
  function fmt(n, d) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString("vi-VN", { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }); }

  var STOPS = [[0, [46, 125, 70]], [0.25, [124, 179, 66]], [0.5, [222, 205, 110]], [0.75, [196, 146, 84]], [1, [140, 98, 70]]];
  function hypso(t) {
    t = Math.max(0, Math.min(1, t));
    for (var i = 1; i < STOPS.length; i++) {
      if (t <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0] || 1);
        return [0, 1, 2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * k); });
      }
    }
    return STOPS[STOPS.length - 1][1];
  }

  function mount(el, opt) {
    opt = opt || {};
    if (!el) return null;
    if (el.__t3d) { return el.__t3d; }
    var id = opt.parcelId || "lvs";
    el.classList.add("t3d");
    el.innerHTML =
      '<div class="t3d-stage"><canvas class="t3d-cv" aria-label="Mô hình 3D địa hình thửa đất, kéo để xoay"></canvas>' +
      '<div class="t3d-badge">3D · MIỄN PHÍ</div>' +
      '<div class="t3d-compass"><i></i><b>B</b></div>' +
      '<div class="t3d-load">Đang dựng mô hình 3D…</div></div>' +
      '<div class="t3d-ctl"><button type="button" class="t3d-spin" aria-pressed="true">⏸ Dừng xoay</button>' +
      '<label class="t3d-ex">Phóng đại độ nổi <input type="range" min="1" max="8" step="0.5" value="1.2"></label></div>';
    var stage = el.querySelector(".t3d-stage"), cv = el.querySelector("canvas"), ctx = cv.getContext("2d");
    var loadEl = el.querySelector(".t3d-load");
    var st = { yaw: -0.6, ex: 1.2, autoEx: true, spin: true, drag: null, raf: 0, data: null, last: 0, visible: true };
    var api = { el: el, state: st, destroy: function () { cancelAnimationFrame(st.raf); } };
    el.__t3d = api;

    loadData().then(function (all) {
      var L = (all.listings || []).filter(function (x) { return x.id === id; })[0] || all.listings[0];
      st.data = prep(L, opt);
      // phóng đại độ nổi tự động theo chênh cao cục bộ: vùng phẳng (dưới ~5 m) giữ 1–1,5x
      var rng = st.data.hmax - st.data.hmin;
      st.ex = rng < 5 ? 1.2 : rng < 15 ? 1.5 : rng < 60 ? 2 : 1.2;
      var exIn = el.querySelector(".t3d-ex input"); if (exIn) exIn.value = st.ex;
      loadEl.hidden = true;
      api.info = st.data.info;
      if (opt.onReady) opt.onReady(st.data.info);
      draw();
      loop(0);
    }).catch(function () { loadEl.textContent = "Chưa tải được mô hình 3D. Anh/chị tải lại trang giúp Gnhà."; });

    function prep(L, opt) {
      var d = L.dem, n = d.n;
      /* Cửa sổ quanh thửa ~±75 m (thửa lớn: ~±450 m), nội suy song tuyến lên lưới mịn để thửa và khối nhà nhìn rõ */
      var big = L.area && L.area > 1500;
      var halfM = opt.windowM || (big ? 450 : 75);
      var F = big ? 2 : 6;
      var cx0 = L.center[0], cy0 = L.center[1];
      var dlonM = d.dlon * 111320 * Math.cos(cy0 * Math.PI / 180), dlatM = d.dlat * 110574;
      function raw(i, j) { i = Math.max(0, Math.min(n - 1, i)); j = Math.max(0, Math.min(n - 1, j)); return d.h[j * n + i]; }
      function bilin(lon, lat) {
        var fi = (lon - d.lonW) / d.dlon, fj = (d.latN - lat) / d.dlat;
        var i = Math.floor(fi), j = Math.floor(fj), tx = fi - i, ty = fj - j;
        return (raw(i, j) * (1 - tx) + raw(i + 1, j) * tx) * (1 - ty) + (raw(i, j + 1) * (1 - tx) + raw(i + 1, j + 1) * tx) * ty;
      }
      var cells = Math.round(2 * halfM / 30), m = cells * F + 1;
      var stepLon = (2 * halfM / cells / F) / (111320 * Math.cos(cy0 * Math.PI / 180)), stepLat = (2 * halfM / cells / F) / 110574;
      var gLonW = cx0 - halfM / (111320 * Math.cos(cy0 * Math.PI / 180)), gLatN = cy0 + halfM / 110574;
      var H = [], hmin = Infinity, hmax = -Infinity;
      for (var j = 0; j < m; j++) for (var i = 0; i < m; i++) {
        var v = bilin(gLonW + i * stepLon, gLatN - j * stepLat);
        H.push(v); if (v < hmin) hmin = v; if (v > hmax) hmax = v;
      }
      var i0 = 0, j0 = 0;
      var cx = L.center[0], cy = L.center[1];
      var mx = 111320 * Math.cos(cy * Math.PI / 180), my = 110574;
      function toXY(lon, lat) { return [(lon - cx) * mx, (lat - cy) * my]; }
      // toạ độ lưới (mét) của điểm (i,j)
      function gxy(i, j) {
        var lon = gLonW + i * stepLon, lat = gLatN - j * stepLat;
        return toXY(lon, lat);
      }
      function sample(x, y) { // nội suy song tuyến theo mét
        var lon = cx + x / mx, lat = cy + y / my;
        var fi = (lon - gLonW) / stepLon, fj = (gLatN - lat) / stepLat;
        fi = Math.max(0, Math.min(m - 1.001, fi)); fj = Math.max(0, Math.min(m - 1.001, fj));
        var i0 = Math.floor(fi), j0 = Math.floor(fj), tx = fi - i0, ty = fj - j0;
        var a = H[j0 * m + i0], b = H[j0 * m + i0 + 1], c = H[(j0 + 1) * m + i0], e = H[(j0 + 1) * m + i0 + 1];
        return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + e * tx) * ty;
      }
      var ring = (L.rings && L.rings[0] ? L.rings[0] : []).map(function (p) { return toXY(p[0], p[1]); });
      if (ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) ring.pop();
      if (!ring.length) { var s = 12; ring = [[-s, -s], [s, -s], [s, s], [-s, s]]; }
      var ground = L.stats && L.stats.center != null ? L.stats.center : sample(0, 0);
      var nb = L.stats && L.stats.nb150 ? L.stats.nb150[2] : null;
      // kích thước cạnh để tính chiều cao nhà mẫu
      var floors = opt.floors || 0;
      return { L: L, H: H, m: m, hmin: hmin, hmax: hmax, gxy: gxy, sample: sample, ring: ring, ground: ground, nb: nb, floors: floors,
        info: { id: L.id, ground: ground, nbMean: nb, hmin: hmin, hmax: hmax, area: L.area, src: L.demSrc } };
    }

    function size() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(200, Math.round(r.width)), h = Math.max(160, Math.round(r.height));
      if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return [w, h];
    }

    function draw() {
      if (!st.data) return;
      var D = st.data, wh = size(), W = wh[0], Hh = wh[1];
      ctx.clearRect(0, 0, W, Hh);
      var g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, "#dfeef8"); g.addColorStop(1, "#f7f3ee");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      var m = D.m, pitch = 0.92; // góc nhìn nghiêng
      var yaw = st.yaw, cy_ = Math.cos(yaw), sy_ = Math.sin(yaw);
      // phạm vi để canh tỉ lệ
      var xs = [], ys = [];
      var corners = [D.gxy(0, 0), D.gxy(m - 1, 0), D.gxy(0, m - 1), D.gxy(m - 1, m - 1)];
      var span = Math.max.apply(null, corners.map(function (c) { return Math.max(Math.abs(c[0]), Math.abs(c[1])); }));
      var vScale = st.ex * (span > 600 ? 1 : 1);
      function proj(x, y, z) {
        var rx = x * cy_ - y * sy_, ry = x * sy_ + y * cy_;
        return [rx, ry * Math.cos(pitch) - (z - D.hmin) * vScale * Math.sin(pitch), ry];
      }
      // tính khung
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      var P = [];
      for (var j = 0; j < m; j++) { P.push([]); for (var i = 0; i < m; i++) {
        var p = D.gxy(i, j), q = proj(p[0], p[1], D.H[j * m + i]); P[j].push(q);
        if (q[0] < minX) minX = q[0]; if (q[0] > maxX) maxX = q[0]; if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1];
      } }
      var sc = Math.min((W - 56) / (maxX - minX), (Hh - 40) / (maxY - minY));
      var ox = W / 2 - (minX + maxX) / 2 * sc + 10, oy = Hh / 2 - (minY + maxY) / 2 * sc;
      function S(q) { return [ox + q[0] * sc, oy + q[1] * sc]; }
      function SP(x, y, z) { return S(proj(x, y, z)); }

      // đáy khối
      var base = D.hmin - (D.hmax - D.hmin) * 0.18 - 1.5 / Math.max(1, vScale) * 2;
      // các mặt bên
      var quads = [];
      for (j = 0; j < m - 1; j++) for (i = 0; i < m - 1; i++) {
        var c0 = P[j][i], c1 = P[j][i + 1], c2 = P[j + 1][i + 1], c3 = P[j + 1][i];
        var hv = (D.H[j * m + i] + D.H[j * m + i + 1] + D.H[(j + 1) * m + i + 1] + D.H[(j + 1) * m + i]) / 4;
        quads.push({ pts: [c0, c1, c2, c3], depth: (c0[2] + c1[2] + c2[2] + c3[2]) / 4, h: hv, i: i, j: j });
      }
      quads.sort(function (a, b) { return a.depth - b.depth; });
      // vách bên của khối (vẽ trước mặt trên): duyệt cạnh biên
      function wall(p1, p2, h1, h2, x1, y1, x2, y2) {
        var a = SP(x1, y1, h1), b = SP(x2, y2, h2), c = SP(x2, y2, base), d = SP(x1, y1, base);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
        ctx.fillStyle = "#8a6a4a"; ctx.fill(); ctx.strokeStyle = "rgba(60,40,25,.35)"; ctx.stroke();
      }
      var edges = [];
      for (i = 0; i < m - 1; i++) {
        edges.push([i, 0, i + 1, 0]); edges.push([i, m - 1, i + 1, m - 1]);
      }
      for (j = 0; j < m - 1; j++) { edges.push([0, j, 0, j + 1]); edges.push([m - 1, j, m - 1, j + 1]); }
      edges = edges.map(function (e) { var a = P[e[1]][e[0]], b = P[e[3]][e[2]]; return { e: e, d: (a[2] + b[2]) / 2 }; }).sort(function (a, b) { return b.d - a.d; });
      // vẽ vách phía xa trước, mặt trên, rồi vách phía gần: đơn giản hoá – vẽ tất cả vách có trung điểm xa hơn tâm trước
      function drawWalls(far) {
        edges.forEach(function (o) {
          if ((o.d < 0) !== far) return;
          var e = o.e, p1 = D.gxy(e[0], e[1]), p2 = D.gxy(e[2], e[3]);
          wall(null, null, D.H[e[1] * m + e[0]], D.H[e[3] * m + e[2]], p1[0], p1[1], p2[0], p2[1]);
        });
      }
      drawWalls(true);
      var range = (D.hmax - D.hmin) || 1;
      quads.forEach(function (q) {
        var col = hypso((q.h - D.hmin) / range);
        // đổ bóng nhẹ theo độ dốc
        var i = q.i, j = q.j;
        var dzx = D.H[j * m + i + 1] - D.H[j * m + i], dzy = D.H[(j + 1) * m + i] - D.H[j * m + i];
        var sh = Math.max(-28, Math.min(28, (dzx - dzy) * 3));
        col = col.map(function (c) { return Math.max(0, Math.min(255, c + sh)); });
        ctx.beginPath();
        q.pts.forEach(function (p, k) { var s = S(p); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); });
        ctx.closePath();
        ctx.fillStyle = "rgb(" + col.join(",") + ")"; ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      });
      // đường đồng mức
      var stepC = range > 200 ? 50 : range > 40 ? 10 : range > 12 ? 2 : 1;
      ctx.strokeStyle = "rgba(70,45,25,.38)"; ctx.lineWidth = 0.8;
      for (var lv = Math.ceil(D.hmin / stepC) * stepC; lv <= D.hmax; lv += stepC) {
        for (j = 0; j < m - 1; j++) for (i = 0; i < m - 1; i++) {
          var vs = [D.H[j * m + i], D.H[j * m + i + 1], D.H[(j + 1) * m + i + 1], D.H[(j + 1) * m + i]];
          var ps = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
          var hits = [];
          for (var k = 0; k < 4; k++) {
            var a1 = vs[k], b1 = vs[(k + 1) % 4];
            if ((a1 < lv) !== (b1 < lv)) { var t = (lv - a1) / (b1 - a1); hits.push([ps[k][0] + (ps[(k + 1) % 4][0] - ps[k][0]) * t, ps[k][1] + (ps[(k + 1) % 4][1] - ps[k][1]) * t]); }
          }
          if (hits.length >= 2) { var s1 = S(hits[0]), s2 = S(hits[1]); ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke(); }
        }
      }
      drawWalls(false);

      // ranh thửa + khối nhà
      var ring = D.ring, top = Math.max.apply(null, ring.map(function (p) { return D.sample(p[0], p[1]); }));
      var baseZ = Math.max(top, D.ground);
      ctx.beginPath();
      ring.forEach(function (p, k) { var s = SP(p[0], p[1], D.sample(p[0], p[1]) + 0.15); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); });
      ctx.closePath();
      ctx.fillStyle = "rgba(251,95,61,.45)"; ctx.fill();
      ctx.strokeStyle = "#FB5F3D"; ctx.lineWidth = 2.5; ctx.stroke();
      // khối nhà: thu ranh vào 18%
      var ccx = 0, ccy = 0; ring.forEach(function (p) { ccx += p[0]; ccy += p[1]; }); ccx /= ring.length; ccy /= ring.length;
      var house = ring.map(function (p) { return [ccx + (p[0] - ccx) * 0.78, ccy + (p[1] - ccy) * 0.78]; });
      var floors = D.floors || 3, hgt = floors * 3.4;
      var faces = [];
      for (k = 0; k < house.length; k++) {
        var a = house[k], b = house[(k + 1) % house.length];
        var pa = proj(a[0], a[1], 0), pb = proj(b[0], b[1], 0);
        faces.push({ a: a, b: b, d: (pa[2] + pb[2]) / 2, k: k });
      }
      faces.sort(function (x, y) { return x.d - y.d; });
      faces.forEach(function (f, idx) {
        var p1 = SP(f.a[0], f.a[1], baseZ), p2 = SP(f.b[0], f.b[1], baseZ), p3 = SP(f.b[0], f.b[1], baseZ + hgt), p4 = SP(f.a[0], f.a[1], baseZ + hgt);
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
        ctx.fillStyle = idx >= faces.length / 2 ? "#f4efe6" : "#ddd3c4"; ctx.fill(); ctx.strokeStyle = "#8d8175"; ctx.lineWidth = 1; ctx.stroke();
        // tầng
        for (var fl = 1; fl < floors; fl++) {
          var z = baseZ + fl * 3.4, q1 = SP(f.a[0], f.a[1], z), q2 = SP(f.b[0], f.b[1], z);
          ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.strokeStyle = "rgba(120,105,90,.5)"; ctx.stroke();
        }
      });
      ctx.beginPath();
      house.forEach(function (p, k) { var s = SP(p[0], p[1], baseZ + hgt); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); });
      ctx.closePath(); ctx.fillStyle = "#c9503a"; ctx.fill(); ctx.strokeStyle = "#8d3a28"; ctx.stroke();

      // thước độ cao dựng đứng cạnh nhà
      var rx = ccx, ry = ccy, best = -1, rp = null;
      ring.forEach(function (p) { var dd = Math.hypot(p[0] - ccx, p[1] - ccy); if (dd > best) { best = dd; rp = p; } });
      rx = ccx + (rp[0] - ccx) * 1.45; ry = ccy + (rp[1] - ccy) * 1.45;
      var rTop = baseZ + hgt + 1.5;
      var b0 = SP(rx, ry, D.hmin - 0.5), b1 = SP(rx, ry, rTop);
      ctx.strokeStyle = "#1f2a44"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
      var tickStep = hgt > 12 ? 5 : 2;
      ctx.font = "600 11px Inter, system-ui, sans-serif"; ctx.fillStyle = "#1f2a44"; ctx.textAlign = "left";
      for (var tv = 0; tv <= hgt + 1; tv += tickStep) {
        var tp = SP(rx, ry, baseZ + tv);
        ctx.beginPath(); ctx.moveTo(tp[0] - 4, tp[1]); ctx.lineTo(tp[0] + 4, tp[1]); ctx.stroke();
        ctx.fillText(tv + " m", tp[0] + 6, tp[1] + 4);
      }
      // vạch cao độ nền
      var gp = SP(rx, ry, baseZ);
      ctx.strokeStyle = "#FB5F3D"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gp[0] - 9, gp[1]); ctx.lineTo(gp[0] + 9, gp[1]); ctx.stroke();
      var lab = "Nền " + fmt(D.ground) + " m";
      ctx.font = "700 12px Inter, system-ui, sans-serif";
      var tw = ctx.measureText(lab).width;
      var lx = Math.min(W - tw - 12, gp[0] + 12), ly = gp[1] + 16;
      ctx.fillStyle = "#FB5F3D"; ctx.fillRect(lx - 4, ly - 13, tw + 8, 18);
      ctx.fillStyle = "#fff"; ctx.fillText(lab, lx, ly);

      // la bàn
      var cp = el.querySelector(".t3d-compass i");
      if (cp) cp.style.transform = "rotate(" + (-yaw) + "rad)";
    }

    function loop(ts) {
      if (st.spin && !st.drag && st.visible) {
        var dt = st.last ? Math.min(64, ts - st.last) : 16;
        st.yaw += dt * 0.00022;
        draw();
      }
      st.last = ts;
      st.raf = requestAnimationFrame(loop);
    }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { st.visible = es[0].isIntersecting; }).observe(stage);
    if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe(stage);

    cv.style.touchAction = "pan-y";
    cv.addEventListener("pointerdown", function (e) { st.drag = { x: e.clientX, yaw: st.yaw }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", function (e) { if (!st.drag) return; st.yaw = st.drag.yaw + (e.clientX - st.drag.x) * 0.01; draw(); });
    cv.addEventListener("pointerup", function () { st.drag = null; });
    cv.addEventListener("pointercancel", function () { st.drag = null; });
    var sb = el.querySelector(".t3d-spin");
    sb.addEventListener("click", function () { st.spin = !st.spin; sb.textContent = st.spin ? "⏸ Dừng xoay" : "▶ Quay 360°"; sb.setAttribute("aria-pressed", String(st.spin)); });
    el.querySelector(".t3d-ex input").addEventListener("input", function () { st.ex = Number(this.value); draw(); });
    api.canvas = cv;
    api.redraw = draw;
    return api;
  }
  window.GnhaThua3D = window.GnhaThua3D || { mount: mount, loadData: loadData, fmt: fmt, __lite: true };
})();
