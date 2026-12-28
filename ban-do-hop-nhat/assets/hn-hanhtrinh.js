/* Khối 4 tầng khi bấm bất kỳ thửa đất nào · Hành trình 1 chạm đầu đường → tận cổng · Gnhà tự viết, chạy 100% trên trình duyệt, 0 token */
(function () {
  "use strict";
  var V = "2812";
  var S = { ngang: "4,10", dai: "11,95", dt: "48,99", lg: "5,14", an: "43,84", hem: "2,6", sau: "36,98", lui: "1,25", tang: 4, cao: "13,6", lat: 10.7877868, lon: 106.6730796 };
  var IMG = { g17: "./assets/gnha-tile-mosaic-z17.jpg", g19: "./assets/gnha-tile-mosaic-z19.jpg", s19: "./assets/sat-mosaic-z19.jpg?v=z20", hem: "./data/streetview-1046-17-hem.jpg?v=" + V, cong: "./data/streetview-1046-17-cong.jpg?v=" + V };
  var CHUA = "Chưa có dữ liệu chính thức — chờ đồng bộ nguồn BNNMT";
  var MIEN = "Miễn trừ trách nhiệm: Thông tin do Gnhà tổng hợp từ dữ liệu thửa đất, bản đồ Gnhà và nguồn mở để khách hình dung ban đầu; hình 3D và hành trình mang tính trực quan, không thay thế văn bản, bản vẽ hay kết quả của cơ quan nhà nước có thẩm quyền. Hotline Gnhà 1900 58 88 57.";
  var CACHE = {};
  function img(k) { if (!CACHE[k]) { var i = new Image(); i.decoding = "async"; i.src = IMG[k]; CACHE[k] = i; } return CACHE[k]; }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function vi(n, d) { return Number(n).toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 2 : d }); }

  /* ---------- Toạ độ ô ảnh bản đồ (mosaic 4×4 ô quanh toạ độ gốc kho Gnhà) ---------- */
  function mos(z) { var N = Math.pow(2, z), r = S.lat * Math.PI / 180, fx = (S.lon + 180) / 360 * N, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N; return { fx: fx, fy: fy, x0: Math.round(fx) - 2, y0: Math.round(fy) - 2, tm: 40075016.686 * Math.cos(r) / N }; }
  var M19 = mos(19), M17 = mos(17);
  function p19(e, n) { return [(M19.fx + e / M19.tm - M19.x0) * 256, (M19.fy - n / M19.tm - M19.y0) * 256]; }
  var MPX = M19.tm / 256; /* mét mỗi điểm ảnh z19 */
  function geo() { return (window.GNHA3D && GNHA3D.GEO) || { hem: [[-10.22, -33.87], [0.57, -1.38], [-0.92, 0.92]], truongSa: [], tienIch: [], kenh: [] }; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function along(pts, t) { var L = [], tot = 0, i; for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } var s = t * tot; for (i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { var k = L[i] ? Math.min(1, s / L[i]) : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; } return pts[0]; }

  /* ---------- Trình chạy Hành trình 4 chặng ---------- */
  var STG = [
    { t: "Chặng 1 · Đầu đường Trường Sa", d: "Mặt tiền đường chính · toạ độ gốc kho Gnhà 10.7877868, 106.6730796 (không dùng nhãn Google dễ lệch)", ms: 5200 },
    { t: "Chặng 2 · Rẽ vào miệng hẻm 2,6 m", d: "Đi sâu 36,98 m dọc hẻm 1046 trên nền ảnh vệ tinh + bản đồ Gnhà", ms: 6200 },
    { t: "Chặng 3 · Vào sát hẻm tới trước cổng", d: "Ảnh đường phố thật trong hẻm, sát cổng nhà", ms: 5200 },
    { t: "Chặng 4 · Xoay chính diện trước cổng 1046/17", d: "Đích đến: Thửa 69, Tờ 11 · 48,99 m² · Lộ giới 5,14 m²", ms: 6400 }
  ];
  var TOTAL = STG.reduce(function (a, s) { return a + s.ms; }, 0);
  var PLAYERS = [];
  function Player(root) {
    var cv = $(".hnht-cv", root), ctx = cv.getContext("2d"), ih = $(".hnht-ph", root), ic = $(".hnht-pc", root), fh = $(".hnht-f3", root), fc = $(".hnht-f4", root);
    var el = 0, playing = false, last = 0, stage = -1, raf = 0, self = this;
    function stageAt(ms) { var a = 0; for (var i = 0; i < 4; i++) { if (ms < a + STG[i].ms || i === 3) return [i, Math.min(1, (ms - a) / STG[i].ms)]; a += STG[i].ms; } }
    function startOf(i) { var a = 0; for (var k = 0; k < i; k++) a += STG[k].ms; return a; }
    function size() { var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return dpr; }
    function drawMap(i, t) {
      var dpr = size(), W = cv.width, H = cv.height, G = geo(), hem = G.hem.map(function (q) { return p19(q[0], q[1]); }), ts = G.truongSa.map(function (q) { return p19(q[0], q[1]); });
      var anc = p19(0, 0), start = hem[0], cx, cy, k, dot = null, e2 = 0;
      if (i === 0) { var e = ease(t), far = ts.length > 4 ? ts[4] : [start[0] + 120, start[1] - 60]; cx = lerp(far[0], start[0], e); cy = lerp(far[1], start[1], e); k = lerp(.45, 1.1, e) * dpr; }
      else { e2 = ease(t); dot = along(hem, e2); cx = lerp(start[0], anc[0], e2 * .85); cy = lerp(start[1], anc[1], e2 * .85); k = lerp(1.1, 2.6, e2) * dpr; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#E8EEF5"; ctx.fillRect(0, 0, W, H);
      ctx.setTransform(k, 0, 0, k, W / 2 - cx * k, H / 2 - cy * k);
      var g17 = img("g17"), g19 = img("g19"), s19 = img("s19"), ox = (M17.x0 * 256) * 4 - M19.x0 * 256, oy = (M17.y0 * 256) * 4 - M19.y0 * 256;
      if (i === 0) {
        if (g17.complete && g17.naturalWidth) ctx.drawImage(g17, ox, oy, 4096, 4096);
        if (g19.complete && g19.naturalWidth) { ctx.globalAlpha = Math.min(1, Math.max(0, (t - .35) / .4)); ctx.drawImage(g19, 0, 0, 1024, 1024); ctx.globalAlpha = 1; }
      } else {
        if (s19.complete && s19.naturalWidth) ctx.drawImage(s19, 0, 0, 1024, 1024);
        if (g19.complete && g19.naturalWidth) { ctx.globalAlpha = .38; ctx.drawImage(g19, 0, 0, 1024, 1024); ctx.globalAlpha = 1; }
      }
      function line(pts, col, w, dash) { if (pts.length < 2) return; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }
      line(ts, "rgba(251,65,20,.55)", 16 / MPX * .35, null);
      line(ts, "#FFFFFF", 1.6 / k * dpr, [6 / k * dpr, 6 / k * dpr]);
      var hw = 2.6 / MPX; line(hem, "rgba(253,109,65,.55)", Math.max(hw, 3 / k * dpr));
      if (dot) { var tr = [hem[0]], cum = 0, tot = 0, q; for (q = 1; q < hem.length; q++) tot += Math.hypot(hem[q][0] - hem[q - 1][0], hem[q][1] - hem[q - 1][1]); for (q = 1; q < hem.length; q++) { cum += Math.hypot(hem[q][0] - hem[q - 1][0], hem[q][1] - hem[q - 1][1]); if (cum / tot < e2) tr.push(hem[q]); } tr.push(dot); line(tr, "#FB4114", Math.max(hw * .6, 3 / k * dpr)); }
      /* ranh thửa minh hoạ 4,10 × 11,95 m, mặt tiền hướng Tây Bắc (trực quan, không phải bản vẽ đo đạc) */
      ctx.save(); ctx.translate(anc[0], anc[1]); ctx.rotate(-45 * Math.PI / 180); var w = 4.1 / MPX, d = 11.95 / MPX;
      ctx.fillStyle = "rgba(253,109,65,.35)"; ctx.strokeStyle = "#FB4114"; ctx.lineWidth = 2.2 / k * dpr; ctx.fillRect(-w / 2, -d * .15, w, d); ctx.strokeRect(-w / 2, -d * .15, w, d); ctx.restore();
      function pin(p, r, col) { ctx.beginPath(); ctx.arc(p[0], p[1], r / k * dpr, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5 / k * dpr; ctx.strokeStyle = "#fff"; ctx.stroke(); }
      pin(start, 7, "#241F1F"); pin(anc, 7, "#FB4114"); if (dot) pin(dot, 8, "#FD6D41");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      function tag(p, txt, bg) { var x = (p[0] - cx) * k + W / 2, y = (p[1] - cy) * k + H / 2; ctx.font = "700 " + Math.round(11.5 * dpr) + "px Inter,system-ui,sans-serif"; var tw = ctx.measureText(txt).width + 14 * dpr; x = Math.max(4 * dpr, Math.min(W - tw - 4 * dpr, x + 10 * dpr)); y = Math.max(4 * dpr, Math.min(H - 26 * dpr, y - 30 * dpr)); ctx.fillStyle = bg; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, tw, 22 * dpr, 6 * dpr); else ctx.rect(x, y, tw, 22 * dpr); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(txt, x + 7 * dpr, y + 15 * dpr); }
      tag(start, i === 0 ? "Đầu đường Trường Sa → hẻm 1046" : "Miệng hẻm 2,6 m", "#241F1F");
      tag(anc, "Thửa 69 · Tờ 11 (toạ độ gốc Gnhà)", "#FB4114");
      if (dot) tag(dot, "Đã đi " + vi(36.98 * ease(t), 1) + " / 36,98 m", "#FD6D41");
    }
    function render() {
      var a = stageAt(el), i = a[0], t = a[1];
      if (i !== stage) {
        stage = i; root.dataset.stage = String(i + 1);
        [].forEach.call(root.querySelectorAll(".hnht-seg"), function (b, ix) { b.classList.toggle("on", ix === i); b.classList.toggle("done", ix < i); });
        $(".hnht-st b", root).textContent = STG[i].t; $(".hnht-st span", root).textContent = STG[i].d;
        cv.classList.toggle("on", i < 2); fh.classList.toggle("on", i === 2); fc.classList.toggle("on", i === 3);
      }
      [].forEach.call(root.querySelectorAll(".hnht-seg i"), function (x, ix) { x.style.width = (ix < i ? 100 : ix === i ? Math.round(t * 100) : 0) + "%"; });
      if (i < 2) drawMap(i, t);
      if (i === 2) ih.style.transform = "scale(" + (1.04 + .16 * ease(t)) + ") translate(" + (-2 * t) + "%," + (-3 * t) + "%)";
      if (i === 3) { var e = ease(Math.min(1, t * 1.6)); ic.style.transform = "perspective(900px) rotateY(" + (14 * (1 - e)) + "deg) scale(" + (1.22 - .16 * e) + ")"; fc.classList.toggle("pin", t > .3); }
    }
    function loop(ts) { if (!root.isConnected) { playing = false; return; } if (playing) { el += Math.min(100, ts - (last || ts)); last = ts; if (el >= TOTAL) { el = TOTAL - 1; playing = false; ui(); } render(); } raf = playing ? requestAnimationFrame(loop) : 0; }
    function ui() { var p = $('[data-hnht="pause"]', root); p.textContent = playing ? "⏸ Tạm dừng" : (el >= TOTAL - 1 ? "✓ Đã tới cổng" : "▶ Chạy tiếp"); p.disabled = el >= TOTAL - 1 && !playing; root.classList.toggle("playing", playing); }
    this.play = function (on) { playing = on; last = 0; if (on && !raf) raf = requestAnimationFrame(loop); ui(); };
    this.restart = function () { el = 0; stage = -1; render(); self.play(true); };
    this.jump = function (i) { el = startOf(i) + 1; stage = -1; render(); if (!playing) self.play(true); };
    this.state = function () { var a = stageAt(el); return { stage: a[0] + 1, t: a[1], playing: playing }; };
    ["g17", "g19", "s19", "hem", "cong"].forEach(function (k) { var m = img(k); if (!m.complete) m.addEventListener("load", function () { if (!playing && stage < 2) { stage = -1; render(); } }, { once: true }); });
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hnht]"); if (!b || !root.contains(b)) return; var a = b.dataset.hnht;
      if (a === "go" || a === "again") self.restart();
      else if (a === "pause") self.play(!playing);
      else if (a === "seg") self.jump(+b.dataset.i);
      else if (a === "to3d") open3d(root);
    });
    render(); ui(); root.__p = this; PLAYERS.push(this);
  }

  /* ---------- Chuyển 1 chạm sang Khối 3D pháp lý ---------- */
  function open3d(from) {
    var box = from.closest(".hnht"), slot = box && $(".hnht-3d", box); if (!slot) return;
    mount3d(slot); if (slot.__v && slot.__v.setMode) slot.__v.setMode("block");
    slot.scrollIntoView({ behavior: "smooth", block: "center" }); box.classList.add("hnht-flash"); setTimeout(function () { box.classList.remove("hnht-flash"); }, 1600);
  }
  function mount3d(slot) {
    if (!slot || slot.classList.contains("g3n") || !window.GNHA3D) return;
    try { slot.__v = GNHA3D.viewer(slot, { block: Object.assign({}, GNHA3D.SAMPLE.block), photos: GNHA3D.SAMPLE.photos, badge: "Khối 3D pháp lý · Thửa 69, Tờ 11 · nền bản đồ Gnhà + ảnh hiện trạng" }); } catch (e) { slot.innerHTML = '<img src="./assets/gnha-tile-mosaic-z19.jpg" alt="Bản đồ Gnhà quanh thửa" style="width:100%;height:100%;object-fit:cover">'; }
  }

  /* ---------- HTML 4 tầng ---------- */
  function info(key) {
    if (key === "tin") return { sample: true, area: null, xa: "" };
    var pb = $("#panelBody"), G = window.GNHA, sample = true, area = null, xa = "";
    if (G && G.S && G.S.sel != null && G.S.xa && G.DATA && G.DATA[G.S.xa] && !(pb && /1046\/17|Thửa 69/.test(pb.textContent))) {
      var f = G.DATA[G.S.xa].thuaByFid[G.S.sel]; if (f && f._p) { sample = false; area = f._p.area_geom_m2; xa = (G.XA[G.S.xa] || {}).ten || (G.XA[G.S.xa] || {}).name || ""; }
    }
    return { sample: sample, area: area, xa: xa };
  }
  function t1(I) {
    var chips = I.sample
      ? '<span><small>Ngang × dài</small><b>' + S.ngang + ' × ' + S.dai + ' m</b></span><span><small>Diện tích thửa</small><b>' + S.dt + ' m²</b></span><span><small>Dính lộ giới</small><b>' + S.lg + ' m²</b></span><span><small>Đất ở an toàn</small><b>' + S.an + ' m²</b></span>'
      : '<span><small>Diện tích theo ranh</small><b>' + (I.area ? vi(I.area) + " m²" : "—") + '</b></span><span><small>Ngang × dài</small><b>—</b></span><span><small>Lộ giới</small><b>—</b></span><span><small>Đất ở an toàn</small><b>—</b></span>';
    return '<section class="hnht-t hnht-t1"><h4><em>Tầng 1</em> Nhìn trực quan thửa đất tìm được</h4>' +
      '<div class="hnht-3d" aria-label="Khối 3D pháp lý trên nền bản đồ Gnhà"></div>' +
      '<div class="hnht-chips">' + chips + '</div>' +
      '<p class="hnht-s">' + (I.sample ? "Thửa 69, Tờ 11 · 1046/17 Trường Sa, P. Nhiêu Lộc · nền bản đồ Gnhà (tiles.gnha.vn) là lớp chính, khối 3D dựng theo số đo Sổ, mang tính trực quan." : "Diện tích lấy từ ranh thửa trong kho Gnhà" + (I.xa ? " (" + esc(I.xa) + ")" : "") + ". Thửa này chờ đồng bộ số đo Sổ (ngang × dài, lộ giới) — khối 3D phía trên là mẫu dựng theo Thửa 69, Tờ 11 để khách hình dung cách hiển thị.") + '</p>' + NS1 + '</section>';
  }
  function t2(I) {
    return '<section class="hnht-t hnht-t2"><h4><em>Tầng 2</em> Hình ảnh trực quan vị trí thực tế</h4>' +
      '<button type="button" class="hnht-go" data-hnht="go">▶ Đi tự động từ đầu đường → tận BĐS</button>' +
      '<div class="hnht-pl"><div class="hnht-stage"><canvas class="hnht-cv on"></canvas>' +
      '<figure class="hnht-f3"><img class="hnht-ph" src="' + IMG.hem + '" alt="Ảnh đường phố thật hẻm trước cổng 1046/17 Trường Sa"><figcaption>Ảnh đường phố Google 04/2019 — hệ thống tự định vị đúng toạ độ thửa Gnhà</figcaption></figure>' +
      '<figure class="hnht-f4"><img class="hnht-pc" src="' + IMG.cong + '" alt="Cổng nhà 1046/17 Trường Sa nhìn chính diện"><div class="hnht-pin"><b>📍 Đích đến: Thửa 69, Tờ 11 · 48,99 m² · Lộ giới 5,14 m²</b><i></i></div>' +
      '<figcaption>Ảnh đường phố Google 04/2019 — hệ thống tự định vị đúng toạ độ thửa Gnhà · Cổng 1046/17</figcaption><button type="button" class="hnht-to3d" data-hnht="to3d">🧊 Xem Khối 3D pháp lý &amp; hiện trạng 2026</button></figure>' +
      '<div class="hnht-st"><b></b><span></span></div></div>' +
      '<div class="hnht-segs">' + STG.map(function (s, i) { return '<button type="button" class="hnht-seg" data-hnht="seg" data-i="' + i + '" title="' + esc(s.t) + '"><i></i><span>' + (i + 1) + ". " + ["Đầu đường", "Dọc hẻm", "Sát cổng", "Cổng 1046/17"][i] + '</span></button>'; }).join("") + '</div>' +
      '<div class="hnht-ctl"><button type="button" data-hnht="pause">▶ Chạy tiếp</button><button type="button" data-hnht="again">↻ Chạy lại</button></div></div>' +
      routeHtml() + (I.sample ? "" : '<p class="hnht-s">Hành trình mẫu tại thửa đã đồng bộ ảnh đường phố (1046/17 Trường Sa). Thửa đang xem chờ đồng bộ panorama theo đặc tả StreetViewService bên dưới.</p>') + NS2 + '</section>';
  }
  function cen() { return (window.GNHA3D && GNHA3D.centroid) ? GNHA3D.centroid() : { lat: 10.7877486, lng: 106.6731182, dauHem: { lat: 10.7874805, lng: 106.6729861 }, heading: 135 }; }
  function routeHtml() {
    var c = cen(), G = geo(), ti = (G.tienIch || []).slice().sort(function (a, b) { return a.d - b.d; }).slice(0, 4);
    var sv = "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + c.lat.toFixed(7) + "," + c.lng.toFixed(7) + "&heading=" + c.heading + "&pitch=0";
    var ic = function (l) { return /school|kindergarten/.test(l) ? "🏫" : /hospital|clinic/.test(l) ? "🏥" : /park/.test(l) ? "🌳" : "🛒"; };
    return '<div class="hnht-route"><div class="hnht-rt"><span><small>📍 Đầu Hẻm 1046 · Đường Trường Sa</small><b>' + c.dauHem.lat.toFixed(7) + ", " + c.dauHem.lng.toFixed(7) + '</b></span><span class="ar">→ 36,98 m →</span><span><small>🎯 Tâm ranh thửa 69, Tờ 11</small><b>' + c.lat.toFixed(7) + ", " + c.lng.toFixed(7) + '</b></span></div>' +
      '<div class="hnht-4cs"><span><small>Đầu đường → BĐS</small><b>36,98 m</b></span><span><small>Hẻm khúc nhỏ nhất</small><b>1,69 m</b><em>mẫu · chờ đo thực địa</em></span><span><small>Hẻm hiện hữu trước nhà</small><b>2,6 m</b></span><span><small>Lộ giới hẻm quy hoạch</small><b>5 m</b><em>dữ liệu quy hoạch mẫu Gnhà</em></span></div>' +
      '<div class="hnht-tiq">' + ti.map(function (t) { return '<span>' + ic(t.loai) + " " + esc(t.ten) + " · " + vi(t.d, 0) + ' m</span>'; }).join("") + '</div>' +
      '<a class="hnht-sv" href="' + sv + '" target="_blank" rel="noopener">📍 Mở Street View tại tâm ranh thửa · hướng ' + c.heading + '° nhìn thẳng mặt tiền</a>' + COORD + '</div>';
  }
  function t3() {
    var G = geo(), ti = (G.tienIch || []).slice().sort(function (a, b) { return a.d - b.d; }).slice(0, 5);
    var kenh = (G.kenh || []).reduce(function (b, q) { return !b || Math.hypot(q[0], q[1]) < Math.hypot(b[0], b[1]) ? q : b; }, null);
    var ic = function (l) { return /school|kindergarten/.test(l) ? "🏫" : /hospital|clinic/.test(l) ? "🏥" : /park/.test(l) ? "🌳" : "🛒"; };
    var li = ti.map(function (t) { return '<li>' + ic(t.loai) + " " + esc(t.ten) + ' <b>' + vi(t.d, 0) + ' m</b></li>'; }).join("") +
      (kenh ? '<li>🌊 Kênh Nhiêu Lộc <b>' + vi(Math.hypot(kenh[0], kenh[1]), 0) + ' m</b></li>' : "") + '<li>🛣️ Đường Trường Sa (mặt tiền đường chính) <b>' + S.sau + ' m</b></li>';
    var gis = [["🌊 Độ ngập", "TT 14/2021/TT-BTNMT · TCVN 14288:2024"], ["⬇️ Độ lún", "TCVN 9360:2012"], ["⛰️ Độ cao nền", "TT 14/2021/TT-BTNMT · QCVN 01:2021/BXD"]];
    var six = ["Quy hoạch", "Định giá", "Giá khai thuế", "Bảng giá đất Nhà nước", "Xây dựng", "Ngăn chặn"];
    return '<section class="hnht-t hnht-t3"><h4><em>Tầng 3</em> Giá trị GIS tham khảo · xem trước miễn phí</h4>' +
      '<div class="hnht-gis">' + gis.map(function (g) { return '<div class="hnht-g" data-gis="1"><small>' + g[0] + '</small><b>—</b><span>' + CHUA + '</span><em>Căn cứ: ' + g[1] + '</em></div>'; }).join("") +
      '<div class="hnht-g hnht-ti" data-gis="1"><small>🏫 Tiện ích xung quanh</small><ul>' + li + '</ul><em>Nguồn: OpenStreetMap quanh toạ độ gốc Gnhà · khoảng cách đường chim bay</em></div></div>' +
      '<h5>Bộ công cụ 6 thông tin pháp lý · phần trả phí</h5><div class="hnht-six">' + six.map(function (s, i) { return '<a href="#hnht-t4" class="hnht-lk" data-lock="1" data-hnht4="1"><small>(' + (i + 1) + ") " + s + '</small><b>🔒 Đang khóa · Thanh toán để mở kết quả</b></a>'; }).join("") + '</div>' +
      '<button type="button" class="hnht-down" data-hnht4="1">↓ Xem dịch vụ mở khóa ở Tầng 4</button>' +
      '<details class="hnht-cc"><summary>⚖️ Căn cứ pháp lý &amp; nguồn dữ liệu</summary><ul><li>Bản đồ nền, toạ độ, đo vẽ: QĐ 05/2007/QĐ-BTNMT · TT 26/2024/TT-BTNMT · TT 24/2025/TT-BNNMT</li><li>Thửa đất, quy hoạch, lộ giới, khối 3D: Luật Đất đai 31/2024/QH15 · TT 16/2025/TT-BXD · QCVN 01:2021/BXD</li><li>Ngập lụt, độ cao nền, độ lún: TT 14/2021/TT-BTNMT · TCVN 14288:2024 · TCVN 9360:2012 — lớp chưa có dữ liệu chính thức để trống «—»</li><li>Nguồn: kho dữ liệu thửa Gnhà, bản đồ Gnhà (tiles.gnha.vn), ảnh vệ tinh nguồn mở, ảnh đường phố Google 04/2019, OpenStreetMap.</li></ul></details>' +
      '<details class="hnht-cc hnht-spec"><summary>⚙️ Đặc tả kỹ thuật StreetViewService (bàn giao đội Dev anh Nam)</summary><ol>' +
      '<li><b>Backend lấy tâm ranh thửa (centroid đa giác thửa) từ kho GIS Gnhà</b> (mẫu: toạ độ gốc 10.7877868, 106.6730796 → tâm ranh ≈ ' + cen().lat.toFixed(7) + ", " + cen().lng.toFixed(7) + ') và <b>điểm nút giao đầu đường gần nhất</b> trên lớp giao thông Gnhà (mẫu: đầu hẻm 1046 trên đường Trường Sa ≈ ' + cen().dauHem.lat.toFixed(7) + ", " + cen().dauHem.lng.toFixed(7) + ') — nối thành 1 tuyến cố định, khách không cần biết khu vực, không dùng tìm kiếm tên đường Google vì dễ lệch nhãn hẻm.</li>' +
      '<li>Gọi <code>StreetViewService.getPanorama({location, radius: 50, source: OUTDOOR, preference: NEAREST})</code> tìm điểm đầu đường lớn gần nhất (Trường Sa).</li>' +
      '<li>Nội suy theo tuyến hẻm trong kho Gnhà, gọi nối chuỗi panorama mỗi 8–12 m dọc hẻm tới sát thửa (dừng khi khoảng cách &lt; 6 m).</li>' +
      '<li>Tính <code>computeHeading(panoPos, parcelFrontPos)</code> (google.maps.geometry.spherical) rồi <code>setPov({heading, pitch: 0})</code> để camera tự xoay chính diện vào cổng; gắn nhãn ghim «Đích đến: Thửa … Tờ …».</li>' +
      '<li>Link Street View ngoài: <code>viewpoint=&lt;centroid_lat&gt;,&lt;centroid_lng&gt;&amp;heading=&lt;heading&gt;&amp;pitch=0</code>, heading = góc từ điểm đứng trong hẻm tới mặt tiền (mẫu ' + cen().heading + '°).</li><li>Nguyên tắc chọn nguồn dữ liệu (anh Thắng chốt): ưu tiên kho dữ liệu Gnhà → mã nguồn mở &amp; miễn phí → chỉ dùng API trả phí khi mở rộng quy mô.</li><li class="hnht-coord-li"><b>⚠️ Lưu ý toạ độ cho anh Nam:</b> bản mẫu đang dùng <b>toạ độ ước lượng từ OSM (10.7877868, 106.6730796)</b> nên khi mở Google Street View ngoài có thể có <b>sai số vài chục mét</b>. Khi triển khai lên <b>web thật gnha.vn</b>, sẽ nối thẳng <b>toạ độ tâm thửa chính xác từ DB/PostGIS của Gnhà</b> vào tham số Street View / Google Maps để khách bấm <b>1 chạm dừng đúng ngay trước cổng nhà</b>.</li><li class="hnht-coord-li"><b>Kiến trúc 2 lớp cho Trợ lý dẫn hành trình («💬 Vướng chỗ nào? Hỏi trợ lý Gnhà dẫn tiếp»):</b> <b>90% kịch bản rule-based tại client (0 đ)</b> — nhận diện thửa đang xem và tầng đang đứng, trả lời theo từ khoá (lộ giới, hẻm/xe hơi, ngập/lún, quy hoạch/tranh chấp, giá gói, mẫu biểu/Hội viên) kèm nút 1 chạm dẫn tới đúng tầng; <b>10% lớp hỏi sâu nối hạ tầng chat Gnhà</b> khi khách hỏi ngoài kịch bản (bản mẫu chỉ ghi nhận và hướng dẫn hotline 1900 58 88 57, chưa gửi dữ liệu đi đâu).</li><li>Dự phòng: thửa chưa có panorama thì chạy chặng 1–2 trên bản đồ Gnhà + vệ tinh và ghi rõ «chưa có ảnh đường phố».</li></ol></details>' +
      '<p class="hnht-mien">' + MIEN + '</p>' + NS3 + '</section>';
  }
  function t4() {
    return '<section class="hnht-t hnht-t4" id="hnht-t4"><h4><em>Tầng 4</em> Dịch vụ đáp ứng · mở 6 thông tin pháp lý chuyên sâu</h4>' +
      '<div class="hnht-goi"><div data-goi="p99"><small>Mở theo lượt</small><b>99.000 đ/lượt</b></div><div><small>Gói Tháng / Quý / Năm</small><b>300k – 1,5tr</b></div><div><small>Chuyên gia 1–1</small><b>1tr</b></div><div data-goi="p3tr"><small>Trọn gói có Luật sư</small><b>3tr</b></div></div>' +
      '<div class="hnht-acts"><a class="hnht-cta" href="https://gnha.vn" target="_blank" rel="noopener">🔓 Mở 6 thông tin pháp lý chuyên sâu</a><a class="hnht-cta2" href="tel:1900588857">📞 Hotline 1900 58 88 57</a><a class="hnht-cta2" href="../bo-gia-tri-mien-phi-gnha.html">🧭 Dịch vụ theo nhóm khách (Bộ giá trị)</a></div>' +
      '<p class="hnht-s">Kết quả 6 thông tin: Quy hoạch · Định giá · Giá khai thuế · Bảng giá đất Nhà nước · Xây dựng · Ngăn chặn — chỉ hiện sau khi thanh toán lượt hoặc gói.</p></section>';
  }

  /* ---------- 28/12 15:36 + 15:41 · Gợi ý bước tiếp theo + Trợ lý dẫn hành trình (kịch bản tại client, 0 đ) ---------- */
  function nsBar(ctx, btns) {
    return '<div class="hnht-ns" data-nsctx="' + ctx + '"><div class="hnht-ns-row"><b class="hnht-ns-t">💡 Gnhà gợi ý bước tiếp theo cho bạn:</b><div class="hnht-ns-b">' +
      btns.map(function (x) { return '<button type="button" class="hnht-nsb-i" data-ns="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div></div>' +
      '<button type="button" class="hnht-ask" data-ask="' + ctx + '">💬 Vướng chỗ nào? Hỏi trợ lý Gnhà dẫn tiếp</button></div>';
  }
  var NS1 = nsBar("t1", [["hem", "🚗 Xem đoạn hẻm nhỏ nhất &amp; lối vào"], ["t3", "🌊 Kiểm tiếp độ ngập, độ lún &amp; tiện ích quanh đây"], ["t4", "🔒 Mở 6 thông tin pháp lý trước khi đặt cọc"]]);
  var NS2 = nsBar("t2", [["t3", "🌊 Kiểm tiếp độ ngập, độ lún &amp; tiện ích quanh đây"], ["t4", "🔒 Mở 6 thông tin pháp lý trước khi đặt cọc"], ["t1", "📐 Quay lại xem 3D &amp; 3 thước đo hẻm"]]);
  var NS3 = nsBar("t3", [["p99", "⚖️ Kiểm tra Quy hoạch &amp; Ngăn chặn tranh chấp (99.000 đ)"], ["p3tr", "💰 Xem trọn gói 6 thông tin có Luật sư Gnhà (3.000.000 đ)"], ["bgv", "📋 Mở mẫu form đúng nhu cầu của bạn"]]);
  var COORD = '<p class="hnht-coord"><b>⚠️ Lưu ý toạ độ:</b> bản mẫu đang dùng <b>toạ độ ước lượng từ OSM (10.7877868, 106.6730796)</b> nên khi mở Google Street View ngoài có thể có <b>sai số vài chục mét</b>. Khi triển khai lên <b>web thật gnha.vn</b>, sẽ nối thẳng <b>toạ độ tâm thửa chính xác từ DB/PostGIS của Gnhà</b> vào tham số Street View / Google Maps để khách bấm <b>1 chạm dừng đúng ngay trước cổng nhà</b>.</p>';
  function flash(el) { if (!el) return; el.classList.remove("hnht-flash"); void el.offsetWidth; el.classList.add("hnht-flash"); setTimeout(function () { el.classList.remove("hnht-flash"); }, 1700); }
  function go(el, block) { if (!el) return false; try { el.scrollIntoView({ behavior: "smooth", block: block || "start" }); } catch (e) { el.scrollIntoView(); } flash(el); return true; }
  function visibleBox() { var all = [].slice.call(document.querySelectorAll(".hnht:not(.hnht-t4w)")); return all.filter(function (b) { return b.offsetParent && b.querySelector(".hnht-t1"); })[0] || all[0] || null; }
  function hostOf(el) { var b = el && el.closest && el.closest(".hnht"); if (b && b.classList.contains("hnht-t4w")) { var pv = b.previousElementSibling; while (pv && !(pv.classList.contains("hnht") && !pv.classList.contains("hnht-t4w"))) pv = pv.previousElementSibling; b = pv; } if (!b || !b.querySelector(".hnht-t1")) b = visibleBox(); return b ? b.parentNode : null; }
  function tier(host, sel) { var box = host && host.querySelector(":scope > .hnht:not(.hnht-t4w)"); return (box && box.querySelector(sel)) || (host && host.querySelector(sel)) || document.querySelector(sel); }
  function t4Of(host) { return (host && host.querySelector(":scope > .hnht-t4w")) || document.querySelector(".hnht-t4w"); }
  function openBgv() {
    var fp = document.getElementById("freepanel");
    if (fp && !fp.classList.contains("on")) { var fb = document.getElementById("freebtn"); if (fb) fb.click(); if (!fp.classList.contains("on")) fp.classList.add("on"); }
    setTimeout(function () { var box = document.querySelector("#freepanel .bgvf-mapbox") || fp; if (box) { try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} flash(box); } }, 450);
  }
  function act(k, from) {
    var host = hostOf(from);
    if (k === "hem") { var t2 = tier(host, ".hnht-t2"); go(t2); var pl = t2 && t2.__p; if (pl && pl.jump) pl.jump(1); var sg = t2 && t2.querySelector('.hnht-seg[data-i="1"]'); flash(sg); return; }
    if (k === "t1") { var t1 = tier(host, ".hnht-t1"); go(t1); var v = t1 && t1.querySelector('[data-g3v="tren"]'); if (v) setTimeout(function () { v.click(); }, 600); return; }
    if (k === "t2") { go(tier(host, ".hnht-t2")); return; }
    if (k === "t3") { go(tier(host, ".hnht-t3")); return; }
    if (k === "t4" || k === "p99" || k === "p3tr") {
      var w4 = t4Of(host); go(w4);
      if (w4 && (k === "p99" || k === "p3tr")) { var g = w4.querySelector('[data-goi="' + k + '"]'); if (g) { [].forEach.call(w4.querySelectorAll(".hnht-goi-hi"), function (x) { x.classList.remove("hnht-goi-hi"); }); g.classList.add("hnht-goi-hi"); setTimeout(function () { g.classList.remove("hnht-goi-hi"); }, 3200); } }
      return;
    }
    if (k === "bgv") { openBgv(); return; }
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ns]"); if (!b) return; e.preventDefault(); act(b.dataset.ns, b);
  });

  /* Trợ lý dẫn hành trình */
  var STEP = { t1: "Tầng 1 · xem 3D & hẻm", t2: "Tầng 2 · Hành trình đường vào", t3: "Tầng 3 · Ngập, lún & tiện ích (miễn phí)", t4: "Tầng 4 · Pháp lý & thanh toán", bgv: "Bộ giá trị 7 đối tượng" };
  var QUICK = {
    t1: ["Hẻm 2,6 m xe hơi vào được không?", "Dính lộ giới 5,14 m² có được bồi thường/xây dựng không?", "3 thước đo ngang lòng hẻm nghĩa là gì?"],
    t2: ["Từ đầu đường vào tới nhà bao xa?", "Hẻm 2,6 m xe hơi vào được không?", "Vì sao Street View có thể lệch vài chục mét?"],
    t3: ["Độ ngập, độ lún ở đây thế nào?", "Gói 99.000 đ và 3.000.000 đ khác nhau gì?", "Dính lộ giới 5,14 m² có được bồi thường/xây dựng không?"],
    t4: ["Gói 99.000 đ và 3.000.000 đ khác nhau gì?", "Hội viên 1.990.000 đ/năm có gồm 6 thông tin pháp lý không?", "Tôi cần mẫu biểu nào?"],
    bgv: ["Tôi cần mẫu biểu nào?", "Gói 99.000 đ và 3.000.000 đ khác nhau gì?", "Hẻm 2,6 m xe hơi vào được không?"]
  };
  function noDia(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  function answer(q) {
    var k = noDia(q);
    var has = function () { for (var i = 0; i < arguments.length; i++) if (k.indexOf(arguments[i]) >= 0) return true; return false; };
    if (has("hoi vien", "1.990", "1990", "1,990")) return { t: "Gói Hội viên Môi giới là gói riêng, thanh toán qua Ví Gnhà: 990.000 đ năm đầu (áp dụng đến hết 31/12/2026), từ 01/01/2027 là 1.990.000 đ/năm. Gói này không thay cho các gói mở 6 thông tin pháp lý (99.000 đ/lượt · 300k–1,5tr · Chuyên gia 1–1 1.000.000 đ · Trọn gói Luật sư 3.000.000 đ).", go: [["t4", "Xem Tầng 4 · Dịch vụ"]] };
    if (has("99", "3.000", "3 tr", "3tr", "300", "1,5", "1.5", "gia goi", "goi nao", "bao nhieu tien", "chi phi", "khac nhau")) return { t: "Các gói mở 6 thông tin pháp lý ở Tầng 4: mở theo lượt 99.000 đ/lượt (phù hợp kiểm nhanh Quy hoạch & Ngăn chặn trước khi đặt cọc) · Gói Tháng/Quý/Năm 300k–1,5tr · Chuyên gia 1–1 1.000.000 đ · Trọn gói 6 thông tin có Luật sư Gnhà 3.000.000 đ. Kết quả 6 thông tin chỉ hiện sau khi thanh toán.", go: [["p99", "Xem gói 99.000 đ"], ["p3tr", "Xem gói 3.000.000 đ"]] };
    if (has("lo gioi", "boi thuong", "chi gioi", "5,14", "5.14")) return { t: "Thửa 69, Tờ 11 có dải lộ giới 5,14 m² (sâu khoảng 1,25 m) phía trước mặt tiền; phần đất ở an toàn còn 43,84 m². Khối nhà 3D được dựng gọn trong phần đất ở an toàn, không chồng lên dải lộ giới. Việc bồi thường hay được xây dựng thế nào phải đối chiếu hồ sơ quy hoạch và cơ quan có thẩm quyền — nội dung này nằm trong 6 thông tin pháp lý đang khóa ở Tầng 4.", go: [["t1", "Xem 3D & dải lộ giới"], ["t4", "Mở khóa ở Tầng 4"]] };
    if (has("hem", "xe hoi", "xe may", "o to", "oto", "loi vao", "thuoc do")) return { t: "Hẻm hiện hữu ngay trước nhà 2,6 m; từ đầu đường Trường Sa vào tới BĐS 36,98 m; lộ giới hẻm quy hoạch 5 m (dữ liệu quy hoạch mẫu Gnhà). Khúc hẻm nhỏ nhất 1,69 m chỉ là vị trí minh họa, chờ đo thực địa. Vì vậy Gnhà chưa kết luận xe hơi vào được hay không khi chưa có số đo thực địa; anh/chị xem 3 thước đo ngang trên khung 3D hoặc đi thử hành trình ở Tầng 2.", go: [["t1", "Xem 3 thước đo hẻm"], ["hem", "Đi hành trình dọc hẻm"]] };
    if (has("ngap", "lun", "do cao", "tien ich")) return { t: "Độ ngập (TT 14/2021), độ lún (TCVN 9360), độ cao nền hiện để «—»: Chưa có dữ liệu chính thức — chờ đồng bộ nguồn BNNMT. Tiện ích xung quanh lấy từ OpenStreetMap, khoảng cách đường chim bay.", go: [["t3", "Xem Tầng 3"]] };
    if (has("quy hoach", "tranh chap", "ngan chan", "the chap", "dinh gia", "khai thue", "xay dung", "6 thong tin", "phap ly")) return { t: "6 thông tin pháp lý (Quy hoạch, Định giá, Giá khai thuế, Bảng giá đất Nhà nước, Xây dựng, Ngăn chặn) đang khóa 🔒 và chỉ mở sau khi thanh toán ở Tầng 4. Tầng 3 chỉ xem trước miễn phí ngập, lún, độ cao nền và tiện ích.", go: [["t4", "Xem dịch vụ ở Tầng 4"]] };
    if (has("mau bieu", "mau form", "docx", "bieu mau", "tai file", "form")) return { t: "Bộ giá trị Gnhà có 7 mẫu form riêng cho 7 nhóm đối tượng (Người đầu tư, Người mua nhà, Môi giới, Chủ nhà pháp lý, Công ty đo vẽ, Ngân hàng, Thẩm định giá), mỗi mẫu có file .docx để tải.", go: [["bgv", "Mở Bộ giá trị 7 đối tượng"]] };
    if (has("toa do", "street view", "lech", "tam thua", "dinh vi")) return { t: "Bản mẫu đang dùng toạ độ ước lượng từ OSM (10.7877868, 106.6730796) nên khi mở Google Street View ngoài có thể sai số vài chục mét. Khi lên web thật gnha.vn sẽ nối thẳng toạ độ tâm thửa chính xác từ DB/PostGIS của Gnhà để bấm 1 chạm dừng đúng trước cổng.", go: [["t2", "Xem hành trình Tầng 2"]] };
    if (has("bao xa", "khoang cach", "36")) return { t: "Từ đầu đường Trường Sa vào tới BĐS 1046/17 là 36,98 m dọc hẻm 1046. Bấm «▶ Đi tự động từ đầu đường → tận BĐS» ở Tầng 2 để xem hành trình.", go: [["t2", "Xem hành trình Tầng 2"]] };
    return { t: "Câu này nằm ngoài kịch bản mẫu tại trình duyệt. Khi lên web thật, câu hỏi sâu sẽ được nối sang hạ tầng chat Gnhà. Anh/chị có thể gọi hotline Gnhà 1900 58 88 57 hoặc chọn một gợi ý bên dưới.", go: [["t3", "Xem Tầng 3 miễn phí"], ["t4", "Xem Tầng 4"]] };
  }
  var chat = null, chatCtx = "t1", chatFrom = null;
  function ensureChat() {
    if (chat) return chat;
    chat = document.createElement("div"); chat.className = "hnht-chat"; chat.hidden = true; chat.setAttribute("role", "dialog"); chat.setAttribute("aria-label", "Trợ lý Gnhà dẫn tiếp");
    chat.innerHTML = '<div class="hnht-chat-h"><b>💬 Trợ lý Gnhà dẫn tiếp</b><button type="button" class="hnht-chat-x" data-chat-x aria-label="Đóng">×</button></div>' +
      '<div class="hnht-chat-ctx" data-chat-ctx></div><div class="hnht-chat-log" data-chat-log aria-live="polite"></div>' +
      '<div class="hnht-chat-q" data-chat-q></div>' +
      '<form class="hnht-chat-f" data-chat-f><input type="text" data-chat-in placeholder="Gõ câu hỏi mẫu, ví dụ: độ ngập thế nào?" aria-label="Câu hỏi mẫu" autocomplete="off"><button type="submit">Gửi</button></form>' +
      '<div class="hnht-chat-ft">Kịch bản tại trình duyệt · 0 đ · Hotline Gnhà 1900 58 88 57</div>';
    document.body.appendChild(chat);
    chat.addEventListener("click", function (e) {
      if (e.target.closest("[data-chat-x]")) { chat.hidden = true; return; }
      var q = e.target.closest("[data-chat-ask]"); if (q) { ask(q.textContent); return; }
      var g = e.target.closest("[data-chat-go]"); if (g) { if (window.innerWidth <= 720) chat.hidden = true; act(g.dataset.chatGo, chatFrom); }
    });
    chat.querySelector("[data-chat-f]").addEventListener("submit", function (e) { e.preventDefault(); var i = chat.querySelector("[data-chat-in]"); if (i.value.trim()) { ask(i.value.trim()); i.value = ""; } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && chat && !chat.hidden) chat.hidden = true; });
    return chat;
  }
  function bubble(cls, html) { var log = chat.querySelector("[data-chat-log]"); var d = document.createElement("div"); d.className = "hnht-chat-m " + cls; d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; }
  function ask(q) {
    bubble("me", esc(q));
    var a = answer(q);
    bubble("bot", esc(a.t) + (a.go && a.go.length ? '<div class="hnht-chat-go">' + a.go.map(function (g) { return '<button type="button" data-chat-go="' + g[0] + '">' + esc(g[1]) + " →</button>"; }).join("") + "</div>" : ""));
    /* Cuộn để câu hỏi vừa gửi nằm đầu khung, không cắt ngang tin cũ phía trên */
    var log = chat.querySelector("[data-chat-log]"), mes = log.querySelectorAll(".hnht-chat-m.me"), last = mes[mes.length - 1];
    if (last) {
      /* Chừa khoảng trống cuối khung để câu hỏi vừa gửi cuộn được lên đầu, không lộ mẩu tin cũ */
      var sp = log.querySelector("[data-chat-sp]");
      if (!sp) { sp = document.createElement("div"); sp.setAttribute("data-chat-sp", "1"); sp.setAttribute("aria-hidden", "true"); sp.style.flex = "0 0 auto"; }
      sp.style.height = Math.max(0, log.clientHeight - 12) + "px";
      log.appendChild(sp);
      var top = last.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 6;
      log.scrollTop = Math.max(0, top);
    }
  }
  function openChat(ctx, from) {
    ensureChat(); chatCtx = STEP[ctx] ? ctx : "t1"; chatFrom = from || chatFrom;
    chat.querySelector("[data-chat-ctx]").innerHTML = "📍 Đang xem: <b>1046/17 Trường Sa</b> (Thửa 69, Tờ 11)<br>🧭 Đang ở: <b>" + STEP[chatCtx] + "</b>";
    chat.querySelector("[data-chat-q]").innerHTML = QUICK[chatCtx].map(function (q) { return '<button type="button" data-chat-ask="1">' + esc(q) + "</button>"; }).join("");
    var log = chat.querySelector("[data-chat-log]");
    if (!log.children.length) bubble("bot", "Chào anh/chị! Gnhà đang dẫn anh/chị xem thửa 1046/17 Trường Sa. Anh/chị vướng chỗ nào thì bấm câu hỏi nhanh hoặc gõ câu hỏi bên dưới nhé.");
    chat.hidden = false;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ask]"); if (!b) return; e.preventDefault();
    openChat(b.dataset.ask, b.closest(".hnht"));
  });
  window.HNHT_NS = { act: act, answer: answer, openChat: openChat };

  function build(I) { return t1(I) + t2(I) + t3(); }

  /* ---------- Gắn mặc định vào mọi khung thửa đất ---------- */
  var busy = false;
  function place(host, before, after, key) {
    var I = info(key), sig = key + "|" + (I.sample ? "s" : "p" + I.area);
    var box = host.querySelector(":scope > .hnht");
    if (box && box.dataset.sig !== sig) { box.remove(); box = null; var o4 = host.querySelector(":scope > .hnht-t4w"); if (o4) o4.remove(); var ol = host.querySelector(":scope > .hnht-qhlock"); if (ol) ol.remove(); }
    if (!box) {
      box = document.createElement("div"); box.className = "hnht"; box.dataset.sig = sig; box.innerHTML = '<div class="hnht-hd">🏠 Xem trước thửa đất · 4 tầng giá trị Gnhà</div>' + build(I);
      if (after && after.parentNode === host) after.insertAdjacentElement("afterend", box); else host.insertBefore(box, host.firstChild);
      new Player($(".hnht-t2", box)); mount3d($(".hnht-3d", box));
    }
    if (key === "panel") {
      var lk = host.querySelector(":scope > .hnht-qhlock");
      if (!lk) { lk = document.createElement("div"); lk.className = "hnht-qhlock"; lk.innerHTML = '<b>🔒 Kết quả quy hoạch chi tiết nằm trong 6 thông tin pháp lý trả phí — xem &amp; mở khóa tại Tầng 4</b><span>Loại đất, ký hiệu TT16, tỷ lệ % quy hoạch, số Quyết định, định giá, xây dựng, ngăn chặn chỉ hiện sau khi thanh toán lượt hoặc gói.</span><button type="button" data-hnht4="1">↓ Xem dịch vụ mở khóa ở Tầng 4</button>'; box.insertAdjacentElement("afterend", lk); }
      var past = false; [].forEach.call(host.children, function (el) { if (el === box) { past = true; return; } if (!past || el === lk || el.classList.contains("hnht-t4w")) return; if (!el.classList.contains("hnht-hid")) el.classList.add("hnht-hid"); });
    }
    var w4 = host.querySelector(":scope > .hnht-t4w");
    if (!w4) { w4 = document.createElement("div"); w4.className = "hnht hnht-t4w"; w4.innerHTML = t4(); host.appendChild(w4); }
    else if (host.lastElementChild !== w4) host.appendChild(w4);
  }
  function ensure() {
    if (busy) return; busy = true;
    try {
      var pb = $("#panelBody"), G = window.GNHA;
      if (pb) {
        var isRes = pb.querySelector(".rhead") || (G && G.S && G.S.sel != null && G.S.view !== "search");
        if (isRes) { var anchor = pb.querySelector(":scope > .addr") || pb.querySelector(":scope > .rhead") || pb.querySelector(":scope > .back"); place(pb, null, anchor, "panel"); }
        else { [].forEach.call(pb.querySelectorAll(":scope > .hnht, :scope > .hnht-qhlock"), function (n) { n.remove(); }); [].forEach.call(pb.querySelectorAll(":scope > .hnht-hid"), function (n) { n.classList.remove("hnht-hid"); }); }
      }
      var tin = $("#v6tin .inner");
      if (tin) place(tin, null, tin.querySelector(":scope > .v6-back"), "tin");
    } catch (e) { if (window.console) console.warn("hnht", e && e.message); }
    busy = false;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hnht4]"); if (!b) return; e.preventDefault();
    var box = b.closest(".hnht"), host = box && box.parentNode, t4 = host && host.querySelector(":scope > .hnht-t4w");
    if (t4) { t4.scrollIntoView({ behavior: "smooth", block: "start" }); t4.classList.add("hnht-flash"); setTimeout(function () { t4.classList.remove("hnht-flash"); }, 1600); }
  });
  function start() {
    ["g17", "g19", "s19"].forEach(img);
    new MutationObserver(function () { ensure(); }).observe(document.body, { childList: true, subtree: true });
    ensure();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.HNHT = { ensure: ensure, players: PLAYERS, STG: STG };
})();
