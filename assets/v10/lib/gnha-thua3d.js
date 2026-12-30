/*! Gnhà Thửa 3D — module dùng chung (Sổ đỏ Pro · trang chủ · tin đăng 3D)
 * GnhaThua3D.mount(el, { geojson, maThua, anh, thongSo, dem, qh, ngap, compact, khoa, api })
 * - 3D địa hình DEM thật (SRTM 30 m / ô 90 m toàn quốc) + phủ bản đồ Gnhà + ranh thửa + khối nhà
 * - Bộ góc quay chuẩn: Toàn cảnh 45° · Từ mặt đường · Quay vòng 360 · Mặt bằng
 * - Lớp cao độ luôn hiện trên khung (kể cả khi quay video)
 * - Ảnh thật: 360 thật (Pannellum tự lưu trữ) · tham quan từ ảnh thường (chế độ 2 gnha3d.js) · khối 3D (chế độ 1)
 * Cách vẽ địa hình theo bản phác thảo Gnhà gn7k3v9p2m5x8q4w (ô màu theo độ cao + bóng đổ + đường đồng mức + đế khối).
 */
(function () {
  'use strict';
  var SCRIPT = document.currentScript && document.currentScript.src || '';
  var BASE = SCRIPT ? SCRIPT.replace(/[^\/]*$/, '') : 'lib/';
  var CFG = {
    tile: 'https://tiles.gnha.vn/services/cover/tiles/{tinh}/{z}/{x}/{y}.png',
    dem90: BASE + '../data/dem90/', demVN: BASE + '../data/dem_vn.png', tinh63: BASE + '../data/tinh_63.geojson',
    pannellum: BASE + 'pannellum/', ngapJs: [BASE + '../ngap/lib/gnha-ngap.js'],
    moKhoaUrl: 'https://gnha.vn/dang-nhap', khoaTraPhi: !(window.GNHA_CONFIG && window.GNHA_CONFIG.freemium === false), api: null
  };
  var KTT = { '89': 104.75, '77': 107.75, '95': 105, '24': 107, '06': 106.5, '27': 105.5, '83': 105.75, '74': 105.75, '52': 108.25, '70': 106.25, '60': 108.5, '96': 104.5, '04': 105.75, '92': 105, '48': 107.75, '66': 108.5, '67': 108.5, '11': 103, '75': 107.75, '87': 104.75, '64': 108.5, '02': 105.5, '35': 105, '01': 105, '42': 105.5, '30': 105.5, '31': 105.75, '93': 105, '17': 106, '33': 105.5, '56': 108.25, '91': 104.5, '62': 107.5, '12': 103, '68': 107.75, '20': 107.25, '10': 104.75, '80': 105.75, '36': 105.5, '40': 104.75, '37': 105, '58': 108.25, '25': 104.75, '54': 108.5, '44': 106, '49': 107.75, '51': 108, '22': 107.75, '45': 106.25, '94': 105.5, '14': 104, '72': 105.5, '34': 105.5, '19': 106.5, '38': 105, '46': 107, '82': 105.75, '79': 105.75, '84': 105.5, '08': 106, '86': 105.5, '26': 105, '15': 104.75 };
  var VN2000 = function (k) { return '+proj=tmerc +lat_0=0 +lon_0=' + k + ' +k=0.9999 +x_0=500000 +y_0=0 +ellps=WGS84 +towgs84=-191.90441429,-39.30318279,-111.45032835,-0.00928836,0.01975479,-0.00427372,0.252906278 +units=m +no_defs'; };

  /* ---------- tiện ích ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function fmt(v, d) { if (v == null || isNaN(v)) return '—'; d = d == null ? 1 : d; return Number(v).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function sg(v, d) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + fmt(Math.abs(v), d); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerpAng(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t; }
  function hexRgb(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ramp(t, R) { t = clamp(t, 0, 1); for (var i = 1; i < R.length; i++) if (t <= R[i][0]) { var a = R[i - 1], b = R[i], u = (t - a[0]) / ((b[0] - a[0]) || 1), A = hexRgb(a[1]), B = hexRgb(b[1]); return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u]; } return hexRgb(R[R.length - 1][1]); }
  function rgb(c, f) { return 'rgb(' + c.map(function (v) { return Math.round(clamp(v * f, 0, 255)); }).join(',') + ')'; }
  var RAMP_THAP = [[0, '#1e3a8a'], [0.3, '#3b82a0'], [0.55, '#7fb069'], [0.8, '#c9d68a'], [1, '#f1e7c0']];
  var RAMP_DOI = [[0, '#1b5e20'], [0.35, '#66a83a'], [0.6, '#c5c04a'], [0.8, '#b07a3a'], [1, '#efe3c8']];
  function loadImg(src) { return new Promise(function (ok, no) { var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('img ' + src)); }; i.src = src; }); }
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function loadCss(href) { if ($('link[href="' + href + '"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  function timeout(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, ms); })]); }
  function getJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  /* ---------- hình học thửa ---------- */
  function ringOf(gj) {
    if (typeof gj === 'string') gj = JSON.parse(gj);
    var g = gj.type === 'FeatureCollection' ? gj.features[0].geometry : gj.type === 'Feature' ? gj.geometry : gj;
    var r = g.type === 'MultiPolygon' ? g.coordinates[0][0] : g.coordinates[0];
    r = r.slice(); var a = r[0], b = r[r.length - 1]; if (a[0] === b[0] && a[1] === b[1]) r.pop();
    var props = gj.type === 'FeatureCollection' ? gj.features[0].properties : gj.properties;
    return { ring: r, props: props || {} };
  }
  function Geo(ring) {
    var lon = 0, lat = 0; ring.forEach(function (p) { lon += p[0]; lat += p[1]; }); lon /= ring.length; lat /= ring.length;
    var mx = 111320 * Math.cos(lat * Math.PI / 180), my = 110574;
    var G = { lat: lat, lon: lon, mx: mx, my: my };
    G.toL = function (lo, la) { return [(lo - lon) * mx, (la - lat) * my]; };
    G.toW = function (x, y) { return [lon + x / mx, lat + y / my]; };
    G.pts = ring.map(function (p) { return G.toL(p[0], p[1]); });
    var A = 0, cx = 0, cy = 0, P = G.pts; for (var i = 0; i < P.length; i++) { var p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; }
    A /= 2; G.area = Math.abs(A); G.c = A ? [cx / (6 * A), cy / (6 * A)] : [0, 0];
    G.ccw = A > 0;
    G.edges = P.map(function (p, i) { var q = P[(i + 1) % P.length]; return { a: p, b: q, len: Math.hypot(q[0] - p[0], q[1] - p[1]), i: i }; });
    var xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    G.size = Math.max(Math.max.apply(0, xs) - Math.min.apply(0, xs), Math.max.apply(0, ys) - Math.min.apply(0, ys));
    G.inside = function (x, y) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var a = P[i], b = P[j]; if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; };
    return G;
  }
  /* cạnh mặt tiền: theo hướng sổ (goc) nếu có; không có thì lấy cạnh ngắn hơn trong các cạnh ≥ 2 m (lô phố) */
  function frontEdge(G, goc) {
    var best = null;
    G.edges.forEach(function (e) {
      var mx = (e.a[0] + e.b[0]) / 2 - G.c[0], my = (e.a[1] + e.b[1]) / 2 - G.c[1], brg = (Math.atan2(mx, my) * 180 / Math.PI + 360) % 360;
      var score = goc != null ? Math.abs(((brg - goc + 540) % 360) - 180) : (e.len >= 2 ? e.len : 999);
      if (!best || score < best.score) best = { e: e, score: score, brg: brg };
    });
    var e = best.e, nx = (e.a[0] + e.b[0]) / 2 - G.c[0], ny = (e.a[1] + e.b[1]) / 2 - G.c[1], l = Math.hypot(nx, ny) || 1;
    return { e: e, mid: [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], n: [nx / l, ny / l], brg: goc != null ? goc : best.brg, uoc: goc == null };
  }

  /* ---------- cao độ ---------- */
  function demFromPatch(d) {
    return { src: d.nguon || 'SRTM 30 m', res: Math.abs(d.dx) * 111320, at: function (lo, la) {
      var fc = (lo - d.lon0) / d.dx - 0.5, fr = (la - d.lat0) / d.dy - 0.5;
      if (fc < 0 || fr < 0 || fc > d.w - 1 || fr > d.h - 1) return null;
      var c0 = Math.floor(fc), r0 = Math.floor(fr), c1 = Math.min(c0 + 1, d.w - 1), r1 = Math.min(r0 + 1, d.h - 1), u = fc - c0, v = fr - r0;
      var z = d.z, g = function (r, c) { var x = z[r * d.w + c]; return x == null ? NaN : x; };
      var a = g(r0, c0) * (1 - u) + g(r0, c1) * u, b = g(r1, c0) * (1 - u) + g(r1, c1) * u, h = a * (1 - v) + b * v; return isNaN(h) ? null : h;
    } };
  }
  function demFromTiles(lat, lon, R) {
    return getJSON(CFG.dem90 + 'index.json').then(function (ix) {
      var st = ix.step, n = ix.n, have = {}; ix.o.forEach(function (o) { have[o[0].toFixed(1) + '_' + o[1].toFixed(1)] = 1; });
      var dl = R / 110574, dn = R / (111320 * Math.cos(lat * Math.PI / 180)), keys = {};
      [lat - dl, lat + dl].forEach(function (a) { [lon - dn, lon + dn].forEach(function (b) { var k = (Math.floor(a / st) * st).toFixed(1) + '_' + (Math.floor(b / st) * st).toFixed(1); if (have[k]) keys[k] = 1; }); });
      var ks = Object.keys(keys); if (!ks.length) throw new Error('ngoài vùng DEM');
      return Promise.all(ks.map(function (k) { return loadImg(CFG.dem90 + k + '.png').then(function (im) {
        var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
        var p = k.split('_'); return { la0: +p[0], lo0: +p[1], d: x.getImageData(0, 0, im.width, im.height).data, w: im.width };
      }); })).then(function (T) {
        function px(la, lo) { for (var i = 0; i < T.length; i++) { var t = T[i]; if (la >= t.la0 && la < t.la0 + st && lo >= t.lo0 && lo < t.lo0 + st) { var c = Math.min(n - 1, Math.floor((lo - t.lo0) / st * n)), r = Math.min(n - 1, Math.floor((t.la0 + st - la) / st * n)), j = (r * t.w + c) * 4; return t.d[j + 2] ? ((t.d[j] << 8) | t.d[j + 1]) - 500 : null; } } return null; }
        var res = st / n;
        return { src: ix.nguon || 'SRTM ~90 m', res: res * 111320, at: function (lo, la) {
          var fc = lo / res - 0.5, fr = la / res - 0.5, c0 = Math.floor(fc), r0 = Math.floor(fr), u = fc - c0, v = fr - r0;
          var a = px((r0 + 0.5) * res, (c0 + 0.5) * res), b = px((r0 + 0.5) * res, (c0 + 1.5) * res), c = px((r0 + 1.5) * res, (c0 + 0.5) * res), d = px((r0 + 1.5) * res, (c0 + 1.5) * res);
          if (a == null || b == null || c == null || d == null) return a != null ? a : b != null ? b : c != null ? c : d;
          return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
        } };
      });
    });
  }
  function demCoarse() {
    var m = window.GNHA_DATA && window.GNHA_DATA.dem; if (!m) m = { lon0: 102.14383769609434, dx: 0.012007575275713, dy: -0.012007153351238, lat0: 23.392668987642743 };
    return loadImg(CFG.demVN).then(function (im) {
      var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); var d = x.getImageData(0, 0, im.width, im.height).data;
      return { src: 'DEM toàn quốc thô (~1,3 km)', res: 1300, tho: true, at: function (lo, la) { var cc = Math.round((lo - m.lon0) / m.dx - 0.5), r = Math.round((la - m.lat0) / m.dy - 0.5); if (cc < 0 || r < 0 || cc >= im.width || r >= im.height) return null; var i = (r * im.width + cc) * 4; return d[i + 2] ? ((d[i] << 8) | d[i + 1]) - 500 : null; } };
    });
  }
  function getDEM(o, G) {
    var p = o.dem ? (typeof o.dem === 'string' ? getJSON(o.dem) : Promise.resolve(o.dem)).then(demFromPatch) : Promise.reject(0);
    return p.catch(function () { return demFromTiles(G.lat, G.lon, 450); }).catch(function () { return demCoarse(); }).catch(function () { return { src: 'không có', res: 30, none: true, at: function () { return 0; } }; });
  }
  function statsDEM(dem, G, front) {
    var at = function (x, y) { var w = G.toW(x, y); return dem.at(w[0], w[1]); };
    var vals = [], step = Math.max(0.5, G.size / 14);
    for (var x = -G.size; x <= G.size; x += step) for (var y = -G.size; y <= G.size; y += step) if (G.inside(G.c[0] + x, G.c[1] + y)) { var h = at(G.c[0] + x, G.c[1] + y); if (h != null) vals.push(h); }
    var hc = at(G.c[0], G.c[1]); if (!vals.length && hc != null) vals.push(hc);
    var mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals), tb = vals.reduce(function (a, b) { return a + b; }, 0) / (vals.length || 1);
    var nb = []; for (var a = -150; a <= 150; a += 15) for (var b = -150; b <= 150; b += 15) if (a * a + b * b <= 22500) { var v = at(G.c[0] + a, G.c[1] + b); if (v != null) nb.push(v); }
    nb.sort(function (p, q) { return p - q; });
    var d = Math.max(15, dem.res || 30), gx = ((at(G.c[0] + d, G.c[1]) || tb) - (at(G.c[0] - d, G.c[1]) || tb)) / (2 * d), gy = ((at(G.c[0], G.c[1] + d) || tb) - (at(G.c[0], G.c[1] - d) || tb)) / (2 * d);
    var road = at(front.mid[0] + front.n[0] * 6, front.mid[1] + front.n[1] * 6);
    return { min: mn, max: mx, tb: tb, nen: hc != null ? hc : tb, nb: { min: nb[0], max: nb[nb.length - 1], tb: nb.reduce(function (a, b) { return a + b; }, 0) / (nb.length || 1), p50: nb[nb.length >> 1] }, doc: Math.atan(Math.hypot(gx, gy)) * 180 / Math.PI, duong: road != null ? road : tb, src: dem.src, tho: dem.tho, none: dem.none };
  }

  /* ---------- tỉnh & bản đồ Gnhà ---------- */
  var T63 = null;
  function tinhAt(lon, lat) {
    T63 = T63 || getJSON(CFG.tinh63).catch(function () { return null; });
    return T63.then(function (fc) {
      if (!fc) return null; function inR(r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j]; if (((a[1] > lat) !== (b[1] > lat)) && (lon < (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]) + a[0])) c = !c; } return c; }
      for (var i = 0; i < fc.features.length; i++) { var f = fc.features[i], g = f.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; for (var k = 0; k < polys.length; k++) if (inR(polys[k][0])) return f.properties; }
      return null;
    });
  }
  function mosaic(G, span, tinh) {
    var lat = G.lat, mpp = span / 900, z = clamp(Math.round(Math.log2(156543.03 * Math.cos(lat * Math.PI / 180) / mpp)), 14, 19);
    var n = Math.pow(2, z), wx = function (lo) { return (lo + 180) / 360 * n; }, wy = function (la) { var r = la * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n; };
    var h = span * 0.75, w0 = G.toW(G.c[0] - h, G.c[1] + h), w1 = G.toW(G.c[0] + h, G.c[1] - h);
    var x0 = Math.floor(wx(w0[0])), y0 = Math.floor(wy(w0[1])), x1 = Math.floor(wx(w1[0])), y1 = Math.floor(wy(w1[1]));
    var cv = document.createElement('canvas'); cv.width = (x1 - x0 + 1) * 256; cv.height = (y1 - y0 + 1) * 256; var ctx = cv.getContext('2d');
    ctx.fillStyle = '#eef1ec'; ctx.fillRect(0, 0, cv.width, cv.height);
    var jobs = [], ok = 0;
    for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) (function (x, y) {
      jobs.push(loadImg(CFG.tile.replace('{tinh}', tinh).replace('{z}', z).replace('{x}', x).replace('{y}', y)).then(function (im) { if (im.width > 2) { ctx.drawImage(im, (x - x0) * 256, (y - y0) * 256); ok++; } }).catch(function () {}));
    })(x, y);
    return Promise.all(jobs).then(function () {
      if (!ok) return null;
      // kiểm tra ô trống (ngoài vùng có bản đồ): nếu gần như một màu -> coi như không có
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data, varc = 0, m = 0, k = 0; for (var i = 0; i < d.length; i += 4 * 97) { m += d[i]; k++; } m /= k; for (i = 0; i < d.length; i += 4 * 97) varc += (d[i] - m) * (d[i] - m); if (varc / k < 6) return null;
      return { cv: cv, uv: function (x, y) { var w = G.toW(x, y); return [(wx(w[0]) - x0) * 256, (wy(w[1]) - y0) * 256]; } };
    });
  }

  /* ---------- bộ vẽ 3D (canvas 2D, chiếu song song như bản phác thảo) ---------- */
  var PRESET = {
    toanCanh: { ten: 'Toàn cảnh 45°', yaw: 0, pitch: 45, zoom: 1 },
    matDuong: { ten: 'Từ mặt đường vào cổng', pitch: 16, zoom: 2.3 },
    quayVong: { ten: 'Quay vòng 360°', pitch: 34, zoom: 1.25, giay: 12 },
    matBang: { ten: 'Mặt bằng', yaw: 0, pitch: 90, zoom: 1.35 }
  };
  function Renderer(M) {
    // M: { G, dem, st, house, front, mos, ngapMuc, facade, rong(span) }
    var R = { cam: { yaw: 0, pitch: 45, zoom: 1, ex: 1.5 }, toanVung: false, contour: true, parcel: true };
    var GR = null;
    function build() {
      var span = R.toanVung ? 720 : M.span, N = R.toanVung ? 25 : 24, c = M.G.c, h = [];
      for (var r = 0; r < N; r++) { var row = []; for (var k = 0; k < N; k++) { var x = c[0] + (k / (N - 1) - 0.5) * span, y = c[1] + (0.5 - r / (N - 1)) * span, w = M.G.toW(x, y), v = M.dem.at(w[0], w[1]); row.push(v == null ? M.st.nen : v); } h.push(row); }
      var mn = Infinity, mx = -Infinity; h.forEach(function (r) { r.forEach(function (v) { if (v < mn) mn = v; if (v > mx) mx = v; }); });
      GR = { N: N, span: span, cell: span / (N - 1), h: h, mn: mn, mx: mx, c: c };
    }
    R.rebuild = build;
    function hAt(x, y) { // nội suy song tuyến tại toạ độ cục bộ
      var g = GR, fc = ((x - g.c[0]) / g.span + 0.5) * (g.N - 1), fr = (0.5 - (y - g.c[1]) / g.span) * (g.N - 1);
      fc = clamp(fc, 0, g.N - 1.0001); fr = clamp(fr, 0, g.N - 1.0001); var c0 = Math.floor(fc), r0 = Math.floor(fr), u = fc - c0, v = fr - r0;
      return (g.h[r0][c0] * (1 - u) + g.h[r0][c0 + 1] * u) * (1 - v) + (g.h[r0 + 1][c0] * (1 - u) + g.h[r0 + 1][c0 + 1] * u) * v;
    }
    R.hAt = function (x, y) { return GR ? hAt(x, y) : M.st.nen; };
    var V = null;
    function setup(W, H) {
      var cam = R.cam, g = GR, relief = Math.max(g.mx - g.mn, 1), base = Math.min(W, H * 1.9);
      var S = base / (g.span * 1.25) * cam.zoom, yaw = cam.yaw * Math.PI / 180, p = cam.pitch * Math.PI / 180;
      // phóng đại độ nổi: địa hình dùng ex, nhà giữ tỉ lệ thật; vùng phẳng thì nâng nhẹ để thấy được
      var ve = R.toanVung ? Math.min(g.span * 0.3 / relief, 6) * cam.ex / 1.5 : cam.ex;
      var tx = cam.tx != null ? cam.tx : g.c[0], ty = cam.ty != null ? cam.ty : g.c[1];
      V = { W: W, H: H, S: S, ca: Math.cos(yaw), sa: Math.sin(yaw), sp: Math.sin(p), cp: Math.cos(p), ve: ve, h0: M.st.nen, tx: tx, ty: ty, cx: W / 2, cy: H * (cam.pitch > 80 ? 0.5 : 0.56) };
    }
    function P(x, y, h, real) { // real: chiều cao thật (nhà) — không nhân phóng đại
      var v = V, dx = x - v.tx, dy = y - v.ty, u = dx * v.ca - dy * v.sa, w = dx * v.sa + dy * v.ca, hz = real != null ? (hAtV(x, y) - v.h0) * v.ve + real : (h - v.h0) * v.ve;
      return { x: v.cx + u * v.S, y: v.cy - w * v.S * v.sp - hz * v.S * v.cp, d: w };
    }
    function hAtV(x, y) { return hAt(x, y); }
    R.project = function (x, y, h) { return P(x, y, h); };
    function tri(ctx, img, s0, s1, s2, d0, d1, d2) {
      // ánh xạ affine tam giác ảnh -> tam giác màn hình (nới 0,6 px để khỏi hở mép)
      var cx = (d0.x + d1.x + d2.x) / 3, cy = (d0.y + d1.y + d2.y) / 3; function gr(p) { var dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy) || 1; return { x: p.x + dx / l * 0.6, y: p.y + dy / l * 0.6 }; }
      var e0 = gr(d0), e1 = gr(d1), e2 = gr(d2);
      ctx.save(); ctx.beginPath(); ctx.moveTo(e0.x, e0.y); ctx.lineTo(e1.x, e1.y); ctx.lineTo(e2.x, e2.y); ctx.closePath(); ctx.clip();
      var x0 = s0[0], y0 = s0[1], x1 = s1[0], y1 = s1[1], x2 = s2[0], y2 = s2[1], den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!den) { ctx.restore(); return; }
      var a = ((d1.x - d0.x) * (y2 - y0) - (d2.x - d0.x) * (y1 - y0)) / den, b = ((d1.y - d0.y) * (y2 - y0) - (d2.y - d0.y) * (y1 - y0)) / den,
        c = ((d2.x - d0.x) * (x1 - x0) - (d1.x - d0.x) * (x2 - x0)) / den, d = ((d2.y - d0.y) * (x1 - x0) - (d1.y - d0.y) * (x2 - x0)) / den;
      ctx.transform(a, b, c, d, d0.x - a * x0 - c * y0, d0.y - b * x0 - d * y0);
      var sx = Math.max(0, Math.floor(Math.min(x0, x1, x2)) - 2), sy = Math.max(0, Math.floor(Math.min(y0, y1, y2)) - 2), sw = Math.min(img.width - sx, Math.ceil(Math.max(x0, x1, x2)) + 2 - sx), shh = Math.min(img.height - sy, Math.ceil(Math.max(y0, y1, y2)) + 2 - sy);
      if (sw > 0 && shh > 0) ctx.drawImage(img, sx, sy, sw, shh, sx, sy, sw, shh); ctx.restore();
    }
    R.draw = function (ctx, W, H, extra) {
      if (!GR) build(); setup(W, H);
      var g = GR, N = g.N, cs = g.cell, X = function (k) { return g.c[0] + (k / (N - 1) - 0.5) * g.span; }, Y = function (r) { return g.c[1] + (0.5 - r / (N - 1)) * g.span; };
      // nền trời
      var sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#e9eff5'); sky.addColorStop(1, '#f7f4ee'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      var lo = g.mn - (g.mx - g.mn) * 0.18 - (R.toanVung ? 3 : 2.5 / V.ve);
      // đế khối (skirt)
      var ed = []; for (var k = 0; k < N - 1; k++) { ed.push([k, 0, k + 1, 0]); ed.push([k + 1, N - 1, k, N - 1]); } for (var r = 0; r < N - 1; r++) { ed.push([0, r + 1, 0, r]); ed.push([N - 1, r, N - 1, r + 1]); }
      ed.map(function (e) { var a = P(X(e[0]), Y(e[1]), g.h[e[1]][e[0]]), b = P(X(e[2]), Y(e[3]), g.h[e[3]][e[2]]); return { e: e, a: a, b: b, d: (a.d + b.d) / 2 }; }).sort(function (p, q) { return q.d - p.d; }).forEach(function (s) {
        if (V.cp < 0.05) return; var e = s.e, a0 = P(X(e[0]), Y(e[1]), lo), b0 = P(X(e[2]), Y(e[3]), lo);
        ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); ctx.lineTo(b0.x, b0.y); ctx.lineTo(a0.x, a0.y); ctx.closePath(); ctx.fillStyle = '#5b4632'; ctx.fill(); ctx.strokeStyle = '#5b4632'; ctx.lineWidth = 0.8; ctx.stroke();
      });
      // ô địa hình
      var cells = []; for (r = 0; r < N - 1; r++) for (k = 0; k < N - 1; k++) { var p = [P(X(k), Y(r), g.h[r][k]), P(X(k + 1), Y(r), g.h[r][k + 1]), P(X(k + 1), Y(r + 1), g.h[r + 1][k + 1]), P(X(k), Y(r + 1), g.h[r + 1][k])]; cells.push({ r: r, k: k, p: p, d: (p[0].d + p[1].d + p[2].d + p[3].d) / 4 }); }
      cells.sort(function (a, b) { return b.d - a.d; });
      var RP = (g.mx > 60 || (g.mx - g.mn) > 25) ? RAMP_DOI : RAMP_THAP, useMos = M.mos && !R.toanVung;
      var Lx = -0.5, Ly = 0.6, Lz = 0.62;
      cells.forEach(function (cl) {
        var r = cl.r, k = cl.k, hh = g.h, dzdx = ((hh[r][k + 1] + hh[r + 1][k + 1]) - (hh[r][k] + hh[r + 1][k])) / (2 * cs) * V.ve, dzdy = ((hh[r][k] + hh[r][k + 1]) - (hh[r + 1][k] + hh[r + 1][k + 1])) / (2 * cs) * V.ve;
        var nx = -dzdx, ny = -dzdy, nz = 1, nl = Math.hypot(nx, ny, nz), lam = Math.max(0, (nx * Lx + ny * Ly + nz * Lz) / nl), f = 0.62 + 0.5 * lam;
        if (useMos) {
          var s = [M.mos.uv(X(k), Y(r)), M.mos.uv(X(k + 1), Y(r)), M.mos.uv(X(k + 1), Y(r + 1)), M.mos.uv(X(k), Y(r + 1))];
          tri(ctx, M.mos.cv, s[0], s[1], s[2], cl.p[0], cl.p[1], cl.p[2]); tri(ctx, M.mos.cv, s[0], s[2], s[3], cl.p[0], cl.p[2], cl.p[3]);
          var sh = f - 1.02; if (Math.abs(sh) > 0.03) { ctx.beginPath(); ctx.moveTo(cl.p[0].x, cl.p[0].y); for (var i = 1; i < 4; i++) ctx.lineTo(cl.p[i].x, cl.p[i].y); ctx.closePath(); ctx.fillStyle = sh < 0 ? 'rgba(20,30,40,' + Math.min(0.4, -sh) + ')' : 'rgba(255,255,255,' + Math.min(0.25, sh) + ')'; ctx.fill(); }
        } else {
          var avg = (hh[r][k] + hh[r][k + 1] + hh[r + 1][k + 1] + hh[r + 1][k]) / 4, col = ramp((avg - g.mn) / ((g.mx - g.mn) || 1), RP);
          ctx.beginPath(); ctx.moveTo(cl.p[0].x, cl.p[0].y); for (var j = 1; j < 4; j++) ctx.lineTo(cl.p[j].x, cl.p[j].y); ctx.closePath(); ctx.fillStyle = rgb(col, f); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.8; ctx.stroke();
        }
      });
      if (R.contour) contours(ctx, useMos);
      if (M.ngapMuc != null && !R.toanVung) waterPlane(ctx);
      if (R.parcel) { parcel(ctx); house(ctx); }
      pin(ctx);
      compass(ctx, W);
      if (extra !== false) hud(ctx, W, H);
    };
    function contours(ctx, onMap) {
      var g = GR, N = g.N, rel = g.mx - g.mn, step = rel > 400 ? 50 : rel > 150 ? 20 : rel > 40 ? 5 : rel > 10 ? 2 : 1, L0 = Math.ceil(g.mn / step) * step;
      var X = function (k) { return g.c[0] + (k / (N - 1) - 0.5) * g.span; }, Y = function (r) { return g.c[1] + (0.5 - r / (N - 1)) * g.span; };
      ctx.lineWidth = onMap ? 0.8 : 1.1; ctx.strokeStyle = onMap ? 'rgba(120,70,20,.3)' : 'rgba(255,255,255,.85)';
      for (var L = L0; L <= g.mx; L += step) { ctx.beginPath();
        for (var r = 0; r < N - 1; r++) for (var c = 0; c < N - 1; c++) { var pts = [[c, r, g.h[r][c]], [c + 1, r, g.h[r][c + 1]], [c + 1, r + 1, g.h[r + 1][c + 1]], [c, r + 1, g.h[r + 1][c]]], cr = [];
          for (var i = 0; i < 4; i++) { var a = pts[i], b = pts[(i + 1) % 4]; if ((a[2] < L) !== (b[2] < L)) { var t = (L - a[2]) / ((b[2] - a[2]) || 1e-9); cr.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
          for (i = 0; i + 1 < cr.length; i += 2) { var p = P(X(cr[i][0]), Y(cr[i][1]), L), q = P(X(cr[i + 1][0]), Y(cr[i + 1][1]), L); ctx.moveTo(p.x, p.y - 0.5); ctx.lineTo(q.x, q.y - 0.5); } }
        ctx.stroke(); }
    }
    function waterPlane(ctx) { // mặt nước ngập ước tính: tô các ô thấp hơn mức nước
      var g = GR, N = g.N, m = M.ngapMuc, X = function (k) { return g.c[0] + (k / (N - 1) - 0.5) * g.span; }, Y = function (r) { return g.c[1] + (0.5 - r / (N - 1)) * g.span; };
      ctx.fillStyle = 'rgba(37,99,235,.28)';
      for (var r = 0; r < N - 1; r++) for (var k = 0; k < N - 1; k++) { var a = (g.h[r][k] + g.h[r][k + 1] + g.h[r + 1][k] + g.h[r + 1][k + 1]) / 4; if (a < m) { var p = [P(X(k), Y(r), m), P(X(k + 1), Y(r), m), P(X(k + 1), Y(r + 1), m), P(X(k), Y(r + 1), m)]; ctx.beginPath(); ctx.moveTo(p[0].x, p[0].y); for (var i = 1; i < 4; i++) ctx.lineTo(p[i].x, p[i].y); ctx.fill(); } }
    }
    function parcel(ctx) {
      var Pp = M.G.pts, dense = [];
      for (var i = 0; i < Pp.length; i++) { var a = Pp[i], b = Pp[(i + 1) % Pp.length]; for (var t = 0; t < 6; t++) { var x = a[0] + (b[0] - a[0]) * t / 6, y = a[1] + (b[1] - a[1]) * t / 6; dense.push(P(x, y, hAt(x, y) + 0.15 / V.ve)); } }
      ctx.beginPath(); dense.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath();
      ctx.fillStyle = 'rgba(251,191,36,.38)'; ctx.fill(); ctx.lineWidth = R.toanVung ? 2.5 : 3; ctx.strokeStyle = '#f59e0b'; ctx.stroke();
      // đường vào / lộ giới phía mặt tiền
      var f = M.front, e = f.e, w = M.house && M.house.hem ? M.house.hem : 4, o1 = 0.3, o2 = o1 + w;
      var q = [[e.a[0] + f.n[0] * o1, e.a[1] + f.n[1] * o1], [e.b[0] + f.n[0] * o1, e.b[1] + f.n[1] * o1], [e.b[0] + f.n[0] * o2, e.b[1] + f.n[1] * o2], [e.a[0] + f.n[0] * o2, e.a[1] + f.n[1] * o2]];
      var ex = 1.8, dx = (e.b[0] - e.a[0]) / (e.len || 1), dy = (e.b[1] - e.a[1]) / (e.len || 1); q[0] = [q[0][0] - dx * ex * 3, q[0][1] - dy * ex * 3]; q[3] = [q[3][0] - dx * ex * 3, q[3][1] - dy * ex * 3]; q[1] = [q[1][0] + dx * ex * 3, q[1][1] + dy * ex * 3]; q[2] = [q[2][0] + dx * ex * 3, q[2][1] + dy * ex * 3];
      ctx.beginPath(); q.forEach(function (p, i) { var s = P(p[0], p[1], hAt(p[0], p[1]) + 0.1 / V.ve); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.closePath(); ctx.fillStyle = 'rgba(203,213,225,.85)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#64748b'; ctx.stroke();
      if (M.loGioiM) { var lg = M.loGioiM; ctx.save(); ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#dc2626'; ctx.beginPath(); [[e.a, -1], [e.b, 1]].forEach(function (pp, i) { var x = pp[0][0] - f.n[0] * (lg / 2 - w / 2 - o1) + dx * pp[1] * 6, y = pp[0][1] - f.n[1] * (lg / 2 - w / 2 - o1) + dy * pp[1] * 6, s = P(x, y, hAt(x, y) + 0.2 / V.ve); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.stroke(); ctx.restore(); }
    }
    function house(ctx) {
      var H = M.house; if (!H || !H.cao) return;
      var Pp = M.G.pts, inset = H.inset || 0.15, c = M.G.c;
      var foot = Pp.map(function (p) { var dx = c[0] - p[0], dy = c[1] - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * inset, p[1] + dy / l * inset]; });
      var base = Math.max.apply(0, foot.map(function (p) { return hAt(p[0], p[1]); })), top = H.cao;
      var bot = foot.map(function (p) { return P(p[0], p[1], 0, 0.02); }), tp = foot.map(function (p) { return P(p[0], p[1], 0, top); });
      var faces = foot.map(function (p, i) { var j = (i + 1) % foot.length; return { i: i, j: j, d: (bot[i].d + bot[j].d) / 2 }; }).sort(function (a, b) { return b.d - a.d; });
      var fi = M.front.e.i;
      faces.forEach(function (f) {
        var a = foot[f.i], b = foot[f.j], nx = b[1] - a[1], ny = -(b[0] - a[0]); if (!M.G.ccw) { nx = -nx; ny = -ny; }
        var yaw = R.cam.yaw * Math.PI / 180, facing = nx * Math.sin(yaw) + ny * Math.cos(yaw); // <0: mặt quay về phía người xem
        if (facing > 0 && V.cp > 0.05) return;
        var lit = 0.75 + 0.25 * Math.abs(nx / (Math.hypot(nx, ny) || 1));
        ctx.beginPath(); ctx.moveTo(bot[f.i].x, bot[f.i].y); ctx.lineTo(bot[f.j].x, bot[f.j].y); ctx.lineTo(tp[f.j].x, tp[f.j].y); ctx.lineTo(tp[f.i].x, tp[f.i].y); ctx.closePath();
        ctx.fillStyle = rgb([232, 196, 150], lit); ctx.fill();
        if (f.i === fi && M.facade) { var im = M.facade, w = im.width, h = im.height; tri(ctx, im, [0, h], [w, h], [w, 0], bot[f.i], bot[f.j], tp[f.j]); tri(ctx, im, [0, h], [w, 0], [0, 0], bot[f.i], tp[f.j], tp[f.i]); }
        else { // vạch tầng
          ctx.strokeStyle = 'rgba(124,45,18,.35)'; ctx.lineWidth = 1; for (var t = 1; t < (H.tang || 1); t++) { var u = t / H.tang, pa = P(a[0], a[1], 0, top * u), pb = P(b[0], b[1], 0, top * u); ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke(); } }
        ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(bot[f.i].x, bot[f.i].y); ctx.lineTo(bot[f.j].x, bot[f.j].y); ctx.lineTo(tp[f.j].x, tp[f.j].y); ctx.lineTo(tp[f.i].x, tp[f.i].y); ctx.closePath(); ctx.stroke();
      });
      ctx.beginPath(); tp.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fillStyle = '#b45309'; ctx.fill(); ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    function label(ctx, x, y, t, color, bg) {
      ctx.font = '700 ' + Math.round(clamp(V.W / 70, 11, 17)) + 'px "Be Vietnam Pro",system-ui,sans-serif'; var w = ctx.measureText(t).width + 12, hh = Math.round(clamp(V.W / 48, 18, 26));
      x = clamp(x, w / 2 + 4, V.W - w / 2 - 4); y = clamp(y, hh, V.H - hh);
      ctx.fillStyle = bg || 'rgba(255,255,255,.92)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - hh / 2, w, hh, 6); else ctx.rect(x - w / 2, y - hh / 2, w, hh); ctx.fill();
      ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 0.5);
    }
    function pin(ctx) {
      var c = M.G.c, top = M.house && M.house.cao ? M.house.cao : 0, p = P(c[0], c[1], 0, top + 0.5);
      ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fillStyle = '#dc2626'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      label(ctx, p.x, p.y - 30, (M.ten || 'Thửa') + ' · nền ' + fmt(M.st.nen, 1) + ' m', '#0f172a');
      if (!R.toanVung && V.cp > 0.05) { var f = M.front, q = P(f.mid[0] + f.n[0] * 7, f.mid[1] + f.n[1] * 7, 0, 0.2); label(ctx, q.x, q.y + 22, (f.uoc ? 'Đường vào (ước tính)' : 'Đường / hẻm vào') + (M.house && M.house.hem ? ' · ' + fmt(M.house.hem, 1) + ' m' : ''), '#b91c1c'); }
    }
    function compass(ctx, W) {
      var x = W - 34, y = 34, a = -R.cam.yaw * Math.PI / 180; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(a); ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.fill(); ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(0, 15); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.fill();
      ctx.rotate(-a); ctx.fillStyle = '#0f172a'; ctx.font = '700 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('B', Math.sin(a) * 26 * 0 , -24 < 0 ? -23 : -23); ctx.restore();
    }
    /* lớp cao độ luôn hiện: thước đứng cạnh nhà + bảng số + nhãn Gnhà */
    function hud(ctx, W, H) {
      var st = M.st, sc = clamp(W / 1280, 0.62, 1.4), c = M.G.c, top = M.house && M.house.cao ? M.house.cao : 0;
      var lv = [{ v: st.nen, t: 'Nền ' + fmt(st.nen, 1) + ' m', c: '#b45309' }, { v: st.duong, t: 'Đường ' + fmt(st.duong, 1) + ' m', c: '#475569' }];
      if (M.ngapMuc != null) lv.push({ v: M.ngapMuc, t: 'Nước triều đỉnh ' + fmt(M.ngapMuc, 2) + ' m · Ước tính tham khảo', c: '#1d4ed8' });
      var vals = lv.map(function (l) { return l.v; }).concat([0]), lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals); var pad = Math.max(1, (hi - lo) * 0.25); lo -= pad; hi += pad;
      var anchor = P(c[0], c[1], 0, top / 2), bx = clamp(anchor.x + 150 * sc, 60, W - 260 * sc), bh = 150 * sc, by0 = clamp(anchor.y + bh / 2, bh + 70 * sc, H - 60 * sc), Y = function (v) { return by0 - (v - lo) / (hi - lo) * bh; };
      ctx.save(); ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.beginPath(); var bw = 12 * sc; if (ctx.roundRect) ctx.roundRect(bx - bw / 2 - 4, by0 - bh - 8, bw + 8, bh + 16, 6); else ctx.rect(bx - bw / 2 - 4, by0 - bh - 8, bw + 8, bh + 16); ctx.fill();
      var grd = ctx.createLinearGradient(0, by0 - bh, 0, by0); grd.addColorStop(0, '#f1e7c0'); grd.addColorStop(0.5, '#7fb069'); grd.addColorStop(1, '#1e3a8a'); ctx.fillStyle = grd; ctx.fillRect(bx - bw / 2, by0 - bh, bw, bh);
      ctx.font = '600 ' + Math.round(10.5 * sc) + 'px system-ui'; ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
      var step = (hi - lo) > 40 ? 10 : (hi - lo) > 12 ? 5 : (hi - lo) > 5 ? 2 : 1; for (var v = Math.ceil(lo / step) * step; v <= hi; v += step) { var yy = Y(v); ctx.fillRect(bx - bw / 2 - 8, yy, 5, 1); ctx.fillText(fmt(v, 0), bx - bw / 2 - 10, yy); }
      // mốc 0 m
      ctx.strokeStyle = '#93c5fd'; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(bx - bw, Y(0)); ctx.lineTo(bx + bw + 6, Y(0)); ctx.stroke(); ctx.setLineDash([]);
      lv.concat([{ v: 0, t: '0 m · mực nước biển (≈ mốc Hòn Dấu)', c: '#0369a1' }]).sort(function (a, b) { return b.v - a.v; }).forEach(function (l, i, arr) {
        var yy = Y(l.v); ctx.fillStyle = l.c; ctx.fillRect(bx - bw / 2 - 2, yy - 1.5, bw + 4, 3);
        ctx.font = '700 ' + Math.round(11.5 * sc) + 'px system-ui'; var t = l.t, w = ctx.measureText(t).width + 10, ly = yy; // tránh chồng nhãn
        if (i > 0 && arr[i - 1]._y != null && ly - arr[i - 1]._y < 17 * sc) ly = arr[i - 1]._y + 17 * sc; l._y = ly;
        ctx.fillStyle = 'rgba(255,255,255,.94)'; ctx.fillRect(bx + bw / 2 + 8, ly - 8 * sc, w, 16 * sc); ctx.fillStyle = l.c; ctx.textAlign = 'left'; ctx.fillText(t, bx + bw / 2 + 13, ly + 0.5);
        ctx.strokeStyle = l.c; ctx.beginPath(); ctx.moveTo(bx + bw / 2 + 2, yy); ctx.lineTo(bx + bw / 2 + 8, ly); ctx.stroke();
      });
      ctx.restore();
      // bảng số góc trái
      var rows = [['Cao độ nền', fmt(st.nen, 1) + ' m'], ['So với đường', sg(st.nen - st.duong, 1) + ' m'], ['So với vùng 150 m', sg(st.nen - st.nb.tb, 1) + ' m'], ['Độ dốc', fmt(st.doc, 1) + '°'],
        ['Ngập', M.ngapTxt || 'Đang cập nhật'], ['Lún', M.lunTxt || 'Đang cập nhật']];
      var fs = Math.round(12 * sc), lh = fs + 7 * sc, pw = 230 * sc, ph = 28 * sc + rows.length * lh;
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(12, 12, pw, ph, 10); else ctx.rect(12, 12, pw, ph); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = '800 ' + Math.round(12.5 * sc) + 'px system-ui'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('📏 Cao độ thửa · ' + (st.tho ? 'DEM thô' : 'DEM SRTM'), 22, 12 + 14 * sc);
      rows.forEach(function (r, i) { var y = 12 + 28 * sc + i * lh + lh / 2 - 2; ctx.font = '500 ' + fs + 'px system-ui'; ctx.fillStyle = '#475569'; ctx.fillText(r[0], 22, y); ctx.font = '800 ' + fs + 'px system-ui'; ctx.fillStyle = i === 4 && M.ngapMuc != null ? '#1d4ed8' : '#0f172a'; ctx.textAlign = 'right'; ctx.fillText(r[1], 12 + pw - 10, y); ctx.textAlign = 'left'; });
      ctx.restore();
      // nhãn góc dưới
      ctx.save(); ctx.font = '700 ' + Math.round(11 * sc) + 'px system-ui'; var tag = 'Gnhà 3D · ' + (R.toanVung ? 'Toàn vùng 720 m' : (M.mos ? 'Bản đồ Gnhà' : 'Địa hình')) + ' · ' + (R.preset ? PRESET[R.preset].ten : 'Tự do');
      var tw = ctx.measureText(tag).width + 16; ctx.fillStyle = 'rgba(15,23,42,.78)'; ctx.fillRect(W - tw - 10, H - 30 * sc, tw, 22 * sc); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(tag, W - tw - 2, H - 19 * sc); ctx.restore();
    }
    /* chuyển góc mượt */
    R.go = function (name, ms) {
      var pr = PRESET[name]; if (!pr) return; R.preset = name; var c = R.cam, f = M.front, c0 = M.G.c, hc = M.G.c;
      var to = { yaw: pr.yaw != null ? pr.yaw : c.yaw, pitch: pr.pitch, zoom: pr.zoom * M.zoomFit, tx: c0[0], ty: c0[1] };
      if (name === 'matDuong') { to.yaw = (f.brg + 180) % 360; to.tx = hc[0] + f.n[0] * M.G.size * 0.15; to.ty = hc[1] + f.n[1] * M.G.size * 0.15; to.zoom = pr.zoom * M.zoomFit * 1.15; }
      if (name === 'quayVong') to.yaw = c.yaw;
      var from = { yaw: c.yaw, pitch: c.pitch, zoom: c.zoom, tx: c.tx != null ? c.tx : c0[0], ty: c.ty != null ? c.ty : c0[1] }, t0 = performance.now(), dur = ms == null ? 1200 : ms;
      R.tween = { from: from, to: to, t0: t0, dur: dur };
      R.spin = name === 'quayVong';
    };
    R.tick = function (now, dt) {
      var tw = R.tween, c = R.cam; if (tw) { var k = clamp((now - tw.t0) / (tw.dur || 1), 0, 1), e = ease(k); c.yaw = lerpAng(tw.from.yaw, tw.to.yaw, e); c.pitch = tw.from.pitch + (tw.to.pitch - tw.from.pitch) * e; c.zoom = tw.from.zoom + (tw.to.zoom - tw.from.zoom) * e; c.tx = tw.from.tx + (tw.to.tx - tw.from.tx) * e; c.ty = tw.from.ty + (tw.to.ty - tw.from.ty) * e; if (k >= 1) R.tween = null; return true; }
      if (R.spin) { c.yaw = (c.yaw + dt * 360 / PRESET.quayVong.giay) % 360; return true; }
      return false;
    };
    return R;
  }

  /* ---------- ảnh: làm sạch tự động ---------- */
  function bitmapOf(src) {
    var b = src instanceof Blob ? Promise.resolve(src) : fetch(src).then(function (r) { return r.blob(); });
    return b.then(function (bl) { return createImageBitmap(bl, { imageOrientation: 'from-image' }).catch(function () { return createImageBitmap(bl); }).then(function (bm) { return { bm: bm, blob: bl }; }); });
  }
  function lap(gray, w, h) { var s = 0, s2 = 0, n = 0; for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) { var i = y * w + x, v = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w]; s += v; s2 += v * v; n++; } var m = s / n; return s2 / n - m * m; }
  function dhash(cv) { var c = document.createElement('canvas'); c.width = 9; c.height = 8; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, 9, 8); var d = x.getImageData(0, 0, 9, 8).data, b = []; for (var r = 0; r < 8; r++) for (var k = 0; k < 8; k++) { var i = (r * 9 + k) * 4, j = i + 4; b.push((d[i] + d[i + 1] + d[i + 2]) > (d[j] + d[j + 1] + d[j + 2]) ? 1 : 0); } return b; }
  function ham(a, b) { var n = 0; for (var i = 0; i < a.length; i++) n += a[i] !== b[i]; return n; }
  function intake(items) {
    // items: [{src|file, label, heading}] -> { tot:[...], bo:[{ten, lyDo}], pano }
    return Promise.all(items.map(function (it, i) { return bitmapOf(it.file || it.src).then(function (r) { return { it: it, i: i, bm: r.bm, blob: r.blob }; }).catch(function () { return { it: it, i: i, err: 'không đọc được ảnh' }; }); })).then(function (rs) {
      var tot = [], bo = [], hs = [], pano = null;
      rs.forEach(function (r) {
        var ten = r.it.label || (r.it.file && r.it.file.name) || ('Ảnh ' + (r.i + 1));
        if (r.err) { bo.push({ ten: ten, lyDo: r.err }); return; }
        var w = r.bm.width, h = r.bm.height, asp = w / h;
        if (asp >= 1.9 && w >= 1200) { // ảnh 360 / toàn cảnh
          if (!pano || w > pano.w) pano = { blob: r.blob, w: w, h: h, la360: Math.abs(asp - 2) < 0.06, ten: ten, haov: Math.abs(asp - 2) < 0.06 ? 360 : clamp(asp * 52, 90, 360) };
          return;
        }
        var M = 1600, s = Math.min(1, M / Math.max(w, h)), up = 1; if (Math.min(w, h) < 360) up = 360 / Math.min(w, h);
        var cw = Math.round(w * s * up), ch = Math.round(h * s * up), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; var x = cv.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(r.bm, 0, 0, cw, ch);
        // phơi sáng: kéo độ sáng trung bình về ~0,5 bằng gamma
        var sw = 256, sh = Math.max(16, Math.round(256 * ch / cw)), t = document.createElement('canvas'); t.width = sw; t.height = sh; var tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(cv, 0, 0, sw, sh);
        var d = tx.getImageData(0, 0, sw, sh).data, g = new Float32Array(sw * sh), sum = 0; for (var k = 0; k < g.length; k++) { g[k] = 0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2]; sum += g[k]; }
        var mean = sum / g.length / 255, gam = 1, sua = [];
        if (mean < 0.3 || mean > 0.75) { gam = clamp(Math.log(0.5) / Math.log(Math.max(0.02, mean)), 0.35, 2.2); var id = x.getImageData(0, 0, cw, ch), pd = id.data, lut = new Uint8ClampedArray(256); for (k = 0; k < 256; k++) lut[k] = 255 * Math.pow(k / 255, gam); for (k = 0; k < pd.length; k += 4) { pd[k] = lut[pd[k]]; pd[k + 1] = lut[pd[k + 1]]; pd[k + 2] = lut[pd[k + 2]]; } x.putImageData(id, 0, 0); sua.push(mean < 0.3 ? 'đã tăng sáng' : 'đã giảm sáng'); for (k = 0; k < g.length; k++) g[k] = 255 * Math.pow(g[k] / 255, gam); }
        var net = lap(g, sw, sh);
        if (up > 1) sua.push('ảnh nhỏ, đã phóng'); if (h > w) sua.push('ảnh dọc'); if (r.it.file && r.bm && (r.it.xoay)) sua.push('đã xoay theo EXIF');
        var hsh = dhash(cv);
        var rec = { cv: cv, ten: ten, label: r.it.label || ten.replace(/\.[a-z]+$/i, ''), net: net, nho: up > 1.6, heading: r.it.heading, sua: sua, hash: hsh, w: cw, h: ch };
        if (hs.some(function (o) { return ham(o, hsh) <= 5; })) { bo.push({ ten: ten, lyDo: 'trùng ảnh khác' }); return; }
        hs.push(hsh); tot.push(rec);
      });
      // ảnh mờ: độ nét thấp tuyệt đối hoặc thấp hẳn so với ảnh nét nhất
      var mx = Math.max.apply(0, tot.map(function (t) { return t.net; }).concat([1]));
      tot = tot.filter(function (t) { var mo = t.net < 18 || (t.net < 60 && t.net < mx / 8); if (mo) bo.push({ ten: t.ten, lyDo: 'ảnh mờ (độ nét ' + Math.round(t.net) + ')' }); return !mo; });
      // ảnh tí hon: bỏ nếu còn đủ ảnh tốt khác
      if (tot.length > 2) tot = tot.filter(function (t) { if (t.nho && tot.length > 2) { bo.push({ ten: t.ten, lyDo: 'ảnh quá nhỏ' }); return false; } return true; });
      return { tot: tot, bo: bo, pano: pano };
    });
  }

  /* ---------- ghép 360 trong trình duyệt (dự phòng khi máy chủ chưa sẵn) ---------- */
  function ncc(A, B) { var n = A.length, ma = 0, mb = 0; for (var i = 0; i < n; i++) { ma += A[i]; mb += B[i]; } ma /= n; mb /= n; var s = 0, sa = 0, sb = 0; for (i = 0; i < n; i++) { var a = A[i] - ma, b = B[i] - mb; s += a * b; sa += a * a; sb += b * b; } return s / Math.sqrt(sa * sb || 1); }
  function grayOf(cv, w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, w, h); var d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (var i = 0; i < g.length; i++) g[i] = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]; return g; }
  function overlap(a, b) { // tìm độ chồng ngang tốt nhất giữa mép phải a và mép trái b (ảnh thu nhỏ 96 px)
    var w = 96, h = Math.round(96 * a.h / a.w), A = grayOf(a.cv, w, h), B = grayOf(b.cv, w, h), best = { o: 0, s: -1 };
    for (var o = Math.round(w * 0.12); o <= Math.round(w * 0.65); o += 2) { var pa = [], pb = []; for (var y = 4; y < h - 4; y += 2) for (var x = 0; x < o; x += 2) { pa.push(A[y * w + (w - o + x)]); pb.push(B[y * w + x]); } var s = ncc(pa, pb); if (s > best.s) best = { o: o / w, s: s }; }
    return best;
  }
  function isRing(tot, hint) {
    if (tot.length < 8) return null;
    var ov = []; for (var i = 0; i < tot.length; i++) ov.push(overlap(tot[i], tot[(i + 1) % tot.length]));
    var good = ov.filter(function (o) { return o.s > 0.55; }).length;
    if (hint || good >= tot.length * 0.7) return ov; return null;
  }
  function stitchBrowser(tot, ov, fovDeg) {
    var n = tot.length, fov = (fovDeg || 60) * Math.PI / 180, w0 = 900, h0 = Math.round(w0 * tot[0].h / tot[0].w), f = (w0 / 2) / Math.tan(fov / 2);
    // bước góc: theo la bàn nếu có, không thì theo độ chồng ảnh, chuẩn hoá cho đủ 360°
    var steps;
    if (tot.every(function (t) { return t.heading != null; })) steps = tot.map(function (t, i) { var nx = tot[(i + 1) % n].heading; return ((nx - t.heading) + 360) % 360 || 360 / n; });
    else steps = ov.map(function (o) { return o.s > 0.5 ? (1 - o.o) * fov * 180 / Math.PI : 360 / n; });
    var sum = steps.reduce(function (a, b) { return a + b; }, 0), k = 360 / sum; if (k < 0.6 || k > 1.6) { steps = steps.map(function () { return 360 / n; }); k = 1; } steps = steps.map(function (s) { return s * k; });
    var Wc = Math.round(2 * Math.PI * f), band = document.createElement('canvas'); band.width = Wc; band.height = h0; var bx = band.getContext('2d');
    var half = Math.floor(f * fov / 2), ang = 0;
    tot.forEach(function (t, i) {
      var src = document.createElement('canvas'); src.width = w0; src.height = h0; src.getContext('2d').drawImage(t.cv, 0, 0, w0, h0);
      var part = document.createElement('canvas'); part.width = 2 * half; part.height = h0; var px = part.getContext('2d');
      for (var u = -half; u < half; u++) { var th = u / f, sx = f * Math.tan(th) + w0 / 2, sc = Math.cos(th); if (sx < 0 || sx >= w0) continue; px.drawImage(src, Math.floor(sx), 0, 1, h0, u + half, (h0 - h0 * sc) / 2, 1, h0 * sc); }
      // làm mờ hai mép để hoà vào ảnh kề
      px.globalCompositeOperation = 'destination-in'; var gr = px.createLinearGradient(0, 0, 2 * half, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.28, 'rgba(0,0,0,1)'); gr.addColorStop(0.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); px.fillStyle = gr; px.fillRect(0, 0, 2 * half, h0);
      var x0 = Math.round(ang / 360 * Wc) - half; [x0, x0 - Wc, x0 + Wc].forEach(function (xx) { bx.drawImage(part, xx, 0); }); ang += steps[i];
    });
    // cắt dải đen trên/dưới do cong trụ
    var cut = Math.round(h0 * (1 - Math.cos(fov / 2)) / 2) + 2, bh = h0 - 2 * cut, W = 4096, H = 2048, sc = W / Wc, eh = Math.round(bh * sc);
    var out = document.createElement('canvas'); out.width = W; out.height = H; var ox = out.getContext('2d');
    var top = Math.round((H - eh) / 2); ox.drawImage(band, 0, cut, Wc, bh, 0, top, W, eh);
    // trời / đất: màu mép mờ dần về màu trung tính
    var row = document.createElement('canvas'); row.width = 64; row.height = 1; var rx = row.getContext('2d');
    rx.drawImage(out, 0, top + 2, W, 3, 0, 0, 64, 1); ox.save(); ox.imageSmoothingEnabled = true; ox.drawImage(row, 0, 0, 64, 1, 0, 0, W, top); ox.restore();
    var gs = ox.createLinearGradient(0, 0, 0, top); gs.addColorStop(0, 'rgba(236,228,222,1)'); gs.addColorStop(1, 'rgba(236,228,222,0)'); ox.fillStyle = gs; ox.fillRect(0, 0, W, top);
    rx.drawImage(out, 0, top + eh - 5, W, 3, 0, 0, 64, 1); ox.drawImage(row, 0, 0, 64, 1, 0, top + eh, W, H - top - eh);
    var gg = ox.createLinearGradient(0, top + eh, 0, H); gg.addColorStop(0, 'rgba(70,72,76,0)'); gg.addColorStop(1, 'rgba(70,72,76,1)'); ox.fillStyle = gg; ox.fillRect(0, top + eh, W, H - top - eh);
    return { cv: out, vaov: eh / H * 180, cach: tot[0].heading != null ? 'theo la bàn' : 'theo độ chồng ảnh' };
  }
  function apiBase(o) { var q = new URLSearchParams(location.search).get('api'); var b = o.api || CFG.api || window.GNHA_SODO_API || q || (function () { try { return localStorage.getItem('gnha_sodo_api'); } catch (e) { return null; } })(); return b ? b.replace(/\/$/, '') : null; }
  function stitchServer(base, tot, meta) {
    return timeout(fetch(base + '/health'), 3500).then(function (r) { if (!r.ok) throw 0; return Promise.all(tot.map(function (t) { return new Promise(function (ok) { t.cv.toBlob(ok, 'image/jpeg', 0.9); }); })); }).then(function (bls) {
      var fd = new FormData(); bls.forEach(function (b, i) { fd.append('files', b, 'anh_' + (i + 1) + '.jpg'); }); Object.keys(meta).forEach(function (k) { if (meta[k] != null) fd.append(k, meta[k]); });
      return timeout(fetch(base + '/anh-360/ghep', { method: 'POST', body: fd }), 90000).then(function (r) { if (!r.ok) throw new Error('ghep ' + r.status); return r.json(); });
    }).then(function (j) { if (!j.url) throw new Error(j.goi_y || 'không ghép được'); return loadImg(base + j.url).then(function (im) { var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return { cv: c, vaov: j.vaov || 60, cach: 'máy chủ Gnhà', haov: j.haov || 360, id: j.id }; }); });
  }

  /* ---------- tham quan từ ảnh thường (chế độ 2 gnha3d.js, vẽ lên canvas để quay được) ---------- */
  function TourR(photos) {
    var T = { i: 0, t0: performance.now(), per: 3800, tilt: { x: 0, y: 0, tx: 0, ty: 0 }, play: true };
    function cover(ctx, im, W, H, s, dx, dy, a) { var r = Math.max(W / im.width, H / im.height) * s, w = im.width * r, h = im.height * r; ctx.globalAlpha = a; ctx.drawImage(im, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h); ctx.globalAlpha = 1; }
    function contain(ctx, im, W, H, s, dx, dy, a) { var r = Math.min(W / im.width, H / im.height) * s, w = im.width * r, h = im.height * r; ctx.globalAlpha = a; ctx.drawImage(im, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h); ctx.globalAlpha = 1; }
    function layer(ctx, k, W, H, z, a, now) {
      var im = photos[k].cv, tl = T.tilt, sx = Math.sin(now / 2600) * 0.35;
      ctx.save(); ctx.filter = 'blur(14px) brightness(.8)'; cover(ctx, im, W, H, 1.5 + z, -(tl.x + sx) * 10, -tl.y * 8, a); ctx.restore();
      var portrait = im.height > im.width * 1.05; (portrait ? contain : cover)(ctx, im, W, H, (portrait ? 0.98 : 1.06) + z, -(tl.x + sx) * 22, -tl.y * 16, a);
    }
    T.draw = function (ctx, W, H, now) {
      var tl = T.tilt; tl.x += (tl.tx - tl.x) * 0.08; tl.y += (tl.ty - tl.y) * 0.08;
      var el = now - T.t0; if (T.play && el > T.per) { T.prev = T.i; T.i = (T.i + 1) % photos.length; T.t0 = now; el = 0; }
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, W, H);
      var z = Math.min(el / 1000 * 0.025, 0.12), fade = clamp(el / 1000, 0, 1);
      if (T.prev != null && fade < 1) layer(ctx, T.prev, W, H, 0.12, 1, now);
      layer(ctx, T.i, W, H, z, T.prev == null ? 1 : fade, now);
      var sc = clamp(W / 1280, 0.6, 1.4); ctx.font = '800 ' + Math.round(15 * sc) + 'px system-ui'; var t = (T.i + 1) + '/' + photos.length + ' · ' + photos[T.i].label, w = ctx.measureText(t).width + 22;
      ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.fillRect(12, H - 44 * sc, w, 30 * sc); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(t, 23, H - 29 * sc);
    };
    T.show = function (i) { if (i === T.i) return; T.prev = T.i; T.i = i; T.t0 = performance.now(); };
    return T;
  }
  /* ---------- khung 360 cho video (lấy mẫu phối cảnh từ ảnh equirect) ---------- */
  function PanoR(cv, vaov) {
    var W0 = 2048, H0 = 1024, c = document.createElement('canvas'); c.width = W0; c.height = H0; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, W0, H0); var src = x.getImageData(0, 0, W0, H0).data;
    var ow = 640, oh = 360, out = document.createElement('canvas'); out.width = ow; out.height = oh; var ox = out.getContext('2d'), od = ox.createImageData(ow, oh), lonI = new Float32Array(ow * oh), latI = new Int32Array(ow * oh), hf = Math.tan(75 * Math.PI / 360);
    for (var j = 0; j < oh; j++) for (var i = 0; i < ow; i++) { var u = (i / ow * 2 - 1) * hf, v = (1 - j / oh * 2) * hf * oh / ow, lon = Math.atan(u), lat = Math.atan2(v, Math.hypot(1, u)), k = j * ow + i; lonI[k] = lon / (2 * Math.PI) * W0; latI[k] = clamp(Math.round((0.5 - lat / Math.PI) * H0), 0, H0 - 1); }
    return { draw: function (ctx, W, H, yawDeg) { var off = yawDeg / 360 * W0, d = od.data; for (var k = 0; k < lonI.length; k++) { var sx = ((Math.round(lonI[k] + off) % W0) + W0) % W0, si = (latI[k] * W0 + sx) * 4, di = k * 4; d[di] = src[si]; d[di + 1] = src[si + 1]; d[di + 2] = src[si + 2]; d[di + 3] = 255; } ox.putImageData(od, 0, 0); var r = Math.max(W / ow, H / oh); ctx.drawImage(out, (W - ow * r) / 2, (H - oh * r) / 2, ow * r, oh * r); } };
  }

  /* ---------- CSS ---------- */
  var CSS = '.gt3{--g:#c8102e;--ink:#0f172a;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:var(--ink);background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;position:relative}' +
    '.gt3-stage{position:relative;background:#e9eff5;height:var(--gt3h,420px);touch-action:none;user-select:none}.gt3.compact .gt3-stage{--gt3h:330px}@media(max-width:600px){.gt3-stage{--gt3h:330px}.gt3.compact .gt3-stage{--gt3h:270px}}' +
    '.gt3-stage canvas.gt3-cv{width:100%;height:100%;display:block;cursor:grab}.gt3-pano{position:absolute;inset:0;display:none}.gt3.m-anh .gt3-pano{display:block}.gt3.m-anh canvas.gt3-cv{visibility:hidden}' +
    '.gt3-top{position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;z-index:5;pointer-events:none}.gt3-top>*{pointer-events:auto}' +
    '.gt3 button{font:inherit;cursor:pointer}.gt3-pill{border:0;background:rgba(255,255,255,.95);color:var(--ink);border-radius:999px;padding:7px 12px;font-size:12.5px;font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,.18);min-height:34px}.gt3-pill.on{background:var(--ink);color:#fff}' +
    '.gt3-fsx{position:absolute;top:10px;right:60px;z-index:6;display:none;gap:6px}.gt3.fs .gt3-fsx{display:flex}.gt3-fsx button{border:0;border-radius:999px;background:rgba(15,23,42,.85);color:#fff;font-weight:800;min-width:40px;min-height:40px;font-size:16px;padding:0 12px}' +
    '.gt3.fs{position:fixed!important;inset:0;z-index:2147483000;border-radius:0;display:flex;flex-direction:column}.gt3.fs .gt3-stage{flex:1;height:auto}html.gt3-lock,html.gt3-lock body{overflow:hidden}' +
    '.gt3-figs{display:grid;grid-template-columns:repeat(6,1fr);gap:1px;background:#e2e8f0;border-top:1px solid #e2e8f0}.gt3-figs div{background:#fff;padding:8px 10px}.gt3-figs small{display:block;color:#64748b;font-size:11px}.gt3-figs b{font-size:14.5px}@media(max-width:760px){.gt3-figs{grid-template-columns:repeat(3,1fr)}}' +
    '.gt3-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px}.gt3-btn{border:1px solid #cbd5e1;background:#fff;border-radius:10px;padding:9px 13px;font-weight:700;font-size:13px;min-height:40px;color:var(--ink)}.gt3-btn.pri{background:var(--g);border-color:var(--g);color:#fff}.gt3-btn:disabled{opacity:.55}' +
    '.gt3-acts label{font-size:12.5px;color:#475569;display:flex;align-items:center;gap:6px}.gt3-note{padding:0 10px 10px;font-size:12.5px;color:#475569}.gt3-note .tip{background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:8px 10px;color:#7c2d12;margin-top:6px}' +
    '.gt3-tag{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:5;background:rgba(15,23,42,.82);color:#fff;font-weight:800;font-size:12px;border-radius:999px;padding:5px 12px;display:none}.gt3.m-anh .gt3-tag{display:block}' +
    '.gt3-thumbs{display:none;gap:6px;overflow-x:auto;padding:8px 10px 0}.gt3.m-anh.tour .gt3-thumbs{display:flex}.gt3-thumbs button{border:2px solid transparent;border-radius:8px;padding:0;width:74px;height:52px;flex:0 0 auto;overflow:hidden;background:#000}.gt3-thumbs button.on{border-color:var(--g)}.gt3-thumbs img{width:100%;height:100%;object-fit:cover}' +
    '.pnlm-about-msg,.pnlm-load-box p:first-child{display:none!important}.pnlm-container{background:#0f172a!important}' +
    '.gt3-cap{position:fixed;inset:0;z-index:2147483600;background:#0b1220;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif}.gt3-cap video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.92}.gt3-cap .ring{position:relative;z-index:2}.gt3-cap .bar{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;gap:10px;justify-content:center;padding:16px;background:linear-gradient(transparent,rgba(0,0,0,.7));flex-wrap:wrap}.gt3-cap .bar button,.gt3-cap .bar label{border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;background:#fff;color:#0f172a;cursor:pointer;min-height:44px}.gt3-cap .bar .shot{background:#c8102e;color:#fff;min-width:96px}.gt3-cap .x{position:absolute;top:12px;right:12px;z-index:4;border:0;border-radius:999px;width:44px;height:44px;font-size:20px;background:rgba(0,0,0,.55);color:#fff}.gt3-cap .bk{position:absolute;top:12px;left:12px;z-index:4;border:0;border-radius:999px;height:44px;padding:0 14px;font-size:15px;font-weight:800;background:rgba(0,0,0,.55);color:#fff}.gt3-cap .msg{position:absolute;top:70px;left:16px;right:16px;z-index:3;text-align:center;font-weight:800;font-size:17px;text-shadow:0 1px 3px #000}.gt3-cap .sub{font-weight:500;font-size:13.5px;opacity:.9;margin-top:4px}';

  /* ---------- gắn vào trang ---------- */
  function mount(el, o) {
    o = o || {}; if (typeof el === 'string') el = $(el);
    if (!$('#gt3-css')) { var st = document.createElement('style'); st.id = 'gt3-css'; st.textContent = CSS; document.head.appendChild(st); }
    el.innerHTML = '<div class="gt3' + (o.compact ? ' compact' : '') + '"><div class="gt3-stage"><canvas class="gt3-cv"></canvas><div class="gt3-pano"></div><div class="gt3-tag"></div>' +
      '<div class="gt3-fsx"><button type="button" data-a="back" aria-label="Quay lại">‹ Quay lại</button><button type="button" data-a="fsx" aria-label="Đóng">✕</button></div>' +
      '<div class="gt3-top"><button class="gt3-pill on" data-m="3d" type="button">🧊 3D thửa</button><button class="gt3-pill" data-m="anh" type="button">📷 Ảnh thật</button>' +
      '<span class="gt3-ps" style="display:contents"><button class="gt3-pill" data-p="toanCanh" type="button">Toàn cảnh</button><button class="gt3-pill" data-p="matDuong" type="button">Mặt đường</button><button class="gt3-pill on" data-p="quayVong" type="button">Quay 360</button><button class="gt3-pill" data-p="matBang" type="button">Mặt bằng</button></span>' +
      '<button class="gt3-pill" data-a="fs" type="button">⛶</button></div></div><div class="gt3-thumbs"></div>' +
      '<div class="gt3-figs"></div><div class="gt3-acts"><button class="gt3-btn pri" data-a="rec" type="button">🎬 Quay video</button><button class="gt3-btn" data-a="rec4" type="button" hidden>MP4</button><button class="gt3-btn" data-a="add" type="button">⬆ Thêm ảnh</button><button class="gt3-btn" data-a="cap" type="button">📷 Chụp 360</button>' +
      (o.compact ? '' : '<label>Phóng đại độ nổi <input type="range" min="1" max="5" step="0.5" value="1.5" data-a="ex"> <b data-v="ex">1,5x</b></label><label><input type="checkbox" checked data-a="ctr"> Đồng mức</label><label><input type="checkbox" data-a="vung"> Toàn vùng 720 m</label>') +
      '<input type="file" accept="image/*" multiple hidden data-a="file"></div><div class="gt3-note"></div></div>';
    var root = el.firstChild, cv = $('.gt3-cv', root), ctx = cv.getContext('2d'), stage = $('.gt3-stage', root), note = $('.gt3-note', root);
    try { if (window.MediaRecorder && MediaRecorder.isTypeSupported('video/mp4')) $('[data-a="rec4"]', root).hidden = false; } catch (e) {}
    var A = { o: o, root: root, mode: '3d' }, R = null, M = null, tour = null, pano = null, pnl = null;
    var info, G, props = {}, ts, front;
    note.innerHTML = 'Đang dựng 3D thửa…';
    var gjP = (typeof o.geojson === 'string' && !/^\s*[{\[]/.test(o.geojson)) ? getJSON(o.geojson) : Promise.resolve(o.geojson);
    A.ready = gjP.then(function (gj) {
      A.gj = gj; info = ringOf(gj); G = Geo(info.ring); props = info.props; ts = Object.assign({}, props.thongSo || {}, o.thongSo || {}); front = frontEdge(G, ts.goc != null ? ts.goc : null); A.G = G; A.props = props;
      return Promise.all([getDEM(o, G), o.maTinh ? Promise.resolve({ ma_tinh: o.maTinh }) : tinhAt(G.lon, G.lat)]);
    }).then(function (r) {
      var dem = r[0], tinh = r[1]; A.tinh = tinh; var st = statsDEM(dem, G, front);
      var span = clamp(G.size * 7, 110, 320);
      M = { G: G, dem: dem, st: st, front: front, span: span, zoomFit: 1, ten: o.ten || props.ten || (props.to ? 'Thửa ' + props.thua + ', tờ ' + props.to : 'Thửa'),
        house: ts.tang ? { tang: ts.tang, cao: ts.tang * (ts.caoTang || 3.4), hem: ts.hem } : (ts.hem ? { hem: ts.hem } : null), loGioiM: ts.loGioi || null, lunTxt: o.lun || 'Đang cập nhật', ngapTxt: null, ngapMuc: null };
      A.M = M; R = Renderer(M); A.R = R;
      var mo = tinh && tinh.ma_tinh ? mosaic(G, span * 1.3, tinh.ma_tinh).catch(function () { return null; }) : Promise.resolve(null);
      return mo.then(function (m) { M.mos = m; R.rebuild(); R.cam.yaw = 0; R.go('toanCanh', 0); R.tick(performance.now() + 1, 0); setTimeout(function () { R.go('quayVong', 900); }, 1600); figs(); return loadNgap(); });
    }).then(function () { draw(); var ps = o.anh || []; return ps.length ? setPhotos(ps, { tuDong: true }) : (decide({ tot: [], bo: [], pano: null }), null); }).then(function () { if (o.onReady) o.onReady(A); return A; });
    function loadNgap() {
      var go = function () {
        var N = window.GnhaNgap; if (!N) return;
        var p = o.ngap ? Promise.resolve(o.ngap) : N.kiemTra ? N.kiemTra(A.gj, o.caoDoNenM != null ? { caoDoNenM: o.caoDoNenM } : {}) : null;
        if (!p) return;
        return timeout(p, 20000).then(function (k) {
          if (!k) return; A.ngap = k;
          var tr = k.ngap_trieu || {}, muc = o.ngapMuc != null ? o.ngapMuc : (tr.dinh_trieu_m != null ? tr.dinh_trieu_m : null);
          if (muc != null) M.ngapMuc = muc; // mực nước tham chiếu (đỉnh triều) — vẽ đường nước trên 3D
          M.ngapTxt = k.ket_luan || 'Có ước tính'; figs(); dirty = true;
          var slot = o.slotNgap || (o.slotNgap === undefined ? document.getElementById('slotNgap') : null);
          if (slot && N.renderGon) { slot.innerHTML = ''; N.renderGon(slot, k); }
        }).catch(function () {});
      };
      if (window.GnhaNgap) return go(); if (o.ngapJs === false) return;
      var urls = o.ngapJs ? [o.ngapJs] : CFG.ngapJs;
      return urls.reduce(function (p, u) { return p.catch(function () { return timeout(loadScript(u), 4000).then(function () { if (!window.GnhaNgap) throw 0; }); }); }, Promise.reject(0)).then(go, function () {});
    }
    function figs() {
      var st = M.st, f = [['Cao độ nền', fmt(st.nen, 1) + ' m'], ['So với đường', sg(st.nen - st.duong, 1) + ' m'], ['Vùng 150 m', fmt(st.nb.min, 0) + '–' + fmt(st.nb.max, 0) + ' m (TB ' + fmt(st.nb.tb, 1) + ')'], ['Độ dốc', fmt(st.doc, 1) + '°'], ['Ngập (ước tính)', M.ngapTxt || 'Đang cập nhật'], ['Lún', M.lunTxt]];
      $('.gt3-figs', root).innerHTML = f.map(function (x) { return '<div><small>' + x[0] + '</small><b>' + esc(x[1]) + '</b></div>'; }).join('');
      A.so = { caoDoNen: st.nen, soVoiDuong: st.nen - st.duong, vung150: st.nb, doDoc: st.doc, trongThua: { min: st.min, max: st.max, tb: st.tb }, nguonDEM: st.src, ngap: M.ngapTxt || null, lun: M.lunTxt };
    }
    // vòng vẽ
    var last = performance.now(), dirty = true, alive = true, visible = true, raf;
    function size() { var r = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); var w = Math.max(200, Math.round(r.width * d)), h = Math.max(150, Math.round(r.height * d)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; } return d; }
    function draw() { if (!R) return; var d = size(); ctx.setTransform(d, 0, 0, d, 0, 0); R.draw(ctx, cv.width / d, cv.height / d); dirty = false; }
    function loop(t) { if (!alive) return; raf = requestAnimationFrame(loop); var dt = Math.min(0.1, (t - last) / 1000); last = t; if (A.recording || !R || !visible || document.hidden) return; if (A.mode === 'anh' && tour) { var d = size(); var tc = A.tourCv; return; } if (R.tick(t, dt) || dirty) draw(); }
    raf = requestAnimationFrame(loop);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.02 }).observe(stage);
    window.addEventListener('resize', function () { dirty = true; });
    // kéo xoay / nghiêng
    var drag = null;
    cv.addEventListener('pointerdown', function (e) { if (!R) return; drag = { x: e.clientX, y: e.clientY, yaw: R.cam.yaw, p: R.cam.pitch }; R.spin = false; R.tween = null; setPs(null); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; R.cam.yaw = (drag.yaw - (e.clientX - drag.x) * 0.45 + 360) % 360; R.cam.pitch = clamp(drag.p + (e.clientY - drag.y) * 0.3, 8, 90); dirty = true; });
    ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
    cv.addEventListener('wheel', function (e) { if (!R) return; e.preventDefault(); R.cam.zoom = clamp(R.cam.zoom * (e.deltaY > 0 ? 0.9 : 1.1), 0.5, 6); dirty = true; }, { passive: false });
    function setPs(n) { [].forEach.call(root.querySelectorAll('[data-p]'), function (b) { b.classList.toggle('on', b.dataset.p === n); }); }
    // nút
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button,[data-a]'); if (!b || !root.contains(b)) return;
      if (b.dataset.p && R) { setMode('3d'); R.go(b.dataset.p); setPs(b.dataset.p); return; }
      if (b.dataset.m) { setMode(b.dataset.m); return; }
      var a = b.dataset.a;
      if (a === 'fs') fs(!root.classList.contains('fs')); else if (a === 'fsx' || a === 'back') fs(false);
      else if (a === 'rec') record(); else if (a === 'rec4') record('mp4'); else if (a === 'add') $('[data-a="file"]', root).click(); else if (a === 'cap') capture360();
      else if (b.dataset.i != null && tour) { tour.play = false; tour.show(+b.dataset.i); thumbsOn(); }
    });
    root.addEventListener('change', function (e) {
      var t = e.target, a = t.dataset.a;
      if (a === 'file' && t.files.length) { setPhotos([].map.call(t.files, function (f) { return { file: f }; }), { ring: t.files.length >= 8 ? undefined : false }); t.value = ''; }
      if (a === 'ctr' && R) { R.contour = t.checked; dirty = true; } if (a === 'vung' && R) { R.toanVung = t.checked; R.rebuild(); dirty = true; }
    });
    root.addEventListener('input', function (e) { var t = e.target; if (t.dataset.a === 'ex' && R) { R.cam.ex = +t.value; $('[data-v="ex"]', root).textContent = fmt(+t.value, 1) + 'x'; dirty = true; } });
    var ph = null;
    function fs(on) {
      if (on === root.classList.contains('fs')) return;
      if (on) { ph = document.createComment('gt3'); root.parentNode.insertBefore(ph, root); document.body.appendChild(root); } else if (ph && ph.parentNode) { ph.parentNode.replaceChild(root, ph); ph = null; }
      root.classList.toggle('fs', on); document.documentElement.classList.toggle('gt3-lock', on); dirty = true; setTimeout(function () { dirty = true; if (pnl) pnl.resize && pnl.resize(); }, 60);
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fs(false); });
    function setMode(m) {
      A.mode = m; root.classList.toggle('m-anh', m === 'anh'); [].forEach.call(root.querySelectorAll('[data-m]'), function (b) { b.classList.toggle('on', b.dataset.m === m); });
      $('.gt3-ps', root).style.display = m === 'anh' ? 'none' : 'contents'; dirty = true;
    }
    /* ảnh vào -> chọn chế độ */
    function setPhotos(items, opt) {
      opt = opt || {}; note.innerHTML = 'Đang xử lý ảnh…';
      return intake(items).then(function (r) {
        var ov = r.tot.length >= 8 ? isRing(r.tot, opt.ring) : null;
        if (ov && opt.ring !== false) {
          var base = apiBase(o), meta = { lat: opt.gps ? opt.gps.lat : G.lat, lon: opt.gps ? opt.gps.lon : G.lon, sai_so: opt.gps ? opt.gps.acc : null, chup_luc: opt.time || new Date().toISOString(), so_to: props.to, so_thua: props.thua, goc_moi_anh: 30 };
          var p = base ? stitchServer(base, r.tot, meta) : Promise.reject(new Error('chưa có máy chủ'));
          return p.catch(function (err) { A.loiMayChu = String(err && err.message || err); return stitchBrowser(r.tot, ov, opt.fov); }).then(function (s) { r.ghep = s; decide(r); });
        }
        decide(r);
      }).catch(function (e) { decide({ tot: [], bo: [{ ten: 'ảnh', lyDo: 'lỗi xử lý' }], pano: null }); });
    }
    A.setPhotos = setPhotos;
    function decide(r) {
      A.ketQuaAnh = r; tour = null; pano = null; var tag = $('.gt3-tag', root), html = '', bo = r.bo.length ? '<div>Đã tự bỏ ' + r.bo.length + ' ảnh: ' + r.bo.map(function (b) { return esc(b.ten) + ' (' + esc(b.lyDo) + ')'; }).join('; ') + '.</div>' : '';
      var sua = r.tot.filter(function (t) { return t.sua.length; }).map(function (t) { return esc(t.label) + ': ' + t.sua.join(', '); });
      if (sua.length) bo += '<div>Đã tự chỉnh: ' + sua.join('; ') + '.</div>';
      if (r.pano || r.ghep) {
        A.cheDo = 'anh360'; var src = r.ghep ? r.ghep.cv : null;
        A.nhan = r.ghep ? 'Ảnh 360 thật · ghép từ ' + r.tot.length + ' ảnh (' + r.ghep.cach + ')' : (r.pano.la360 ? 'Ảnh 360 thật' : 'Ảnh 360 thật · toàn cảnh ' + Math.round(r.pano.haov) + '°');
        tag.textContent = '🌐 ' + A.nhan; html = '<b>' + esc(A.nhan) + '</b> — kéo để nhìn quanh đúng vị trí thửa.' + (A.loiMayChu && r.ghep ? ' <small>(máy chủ ghép chưa sẵn, đã ghép ngay trên máy)</small>' : '');
        showPano(r); setMode('anh'); root.classList.remove('tour');
      } else if (r.tot.length >= 2) {
        A.cheDo = 'thamQuan'; A.nhan = 'Tham quan từ ảnh thường'; tag.textContent = '🚪 ' + A.nhan + ' · ' + r.tot.length + ' ảnh';
        tour = TourR(r.tot.slice(0, 8)); showTour(); setMode('anh'); root.classList.add('tour');
        html = '<b>Tham quan từ ảnh thường</b> (' + r.tot.length + ' ảnh) — chưa phải ảnh 360. Muốn có 360 thật: bấm «📷 Chụp 360».';
        if (M && M.house && r.tot[0]) setFacade(r.tot[0].cv);
      } else {
        A.cheDo = 'khoi3d'; A.nhan = 'Khối 3D theo sổ và bản đồ'; setMode('3d'); root.classList.remove('tour');
        if (r.tot[0] && M && M.house) setFacade(r.tot[0].cv);
        html = '<b>Khối 3D thửa</b> trên bản đồ Gnhà.' + '<div class="tip">💡 Thêm ảnh để có tham quan thực tế: <b>mặt tiền nhà</b>, <b>đầu hẻm / đường lớn</b>, <b>trong hẻm nhìn về cổng</b>, <b>sân / cổng</b>, <b>trong nhà</b>. Hoặc bấm «📷 Chụp 360» và xoay một vòng 12 ảnh.</div>';
        if (r.tot[0]) html += '<div>Đã dùng 1 ảnh làm mặt tiền khối nhà.</div>';
      }
      $('[data-m="anh"]', root).style.display = A.cheDo === 'khoi3d' ? 'none' : '';
      note.innerHTML = html + bo; dirty = true;
      thumbs(r);
    }
    function setFacade(c) { M.facade = c; dirty = true; }
    function thumbs(r) { var t = $('.gt3-thumbs', root); t.innerHTML = tour ? r.tot.slice(0, 8).map(function (p, i) { return '<button type="button" data-i="' + i + '" class="' + (i ? '' : 'on') + '"><img alt="" src="' + p.cv.toDataURL('image/jpeg', 0.6) + '"></button>'; }).join('') : ''; }
    function thumbsOn() { [].forEach.call(root.querySelectorAll('.gt3-thumbs [data-i]'), function (b) { b.classList.toggle('on', +b.dataset.i === tour.i); }); }
    function showTour() {
      var box = $('.gt3-pano', root); box.innerHTML = '<canvas style="width:100%;height:100%;display:block"></canvas>'; var c = box.firstChild, x = c.getContext('2d'); A.tourCv = c;
      box.onpointermove = function (e) { var rr = box.getBoundingClientRect(); tour.tilt.tx = (e.clientX - rr.left) / rr.width * 2 - 1; tour.tilt.ty = (e.clientY - rr.top) / rr.height * 2 - 1; };
      window.addEventListener('deviceorientation', function (e) { if (tour && e.gamma != null) { tour.tilt.tx = clamp(e.gamma / 25, -1, 1); tour.tilt.ty = clamp((e.beta - 45) / 25, -1, 1); } });
      var li = -1; (function f(t) { if (!tour || A.tourCv !== c) return; requestAnimationFrame(f); if (A.mode !== 'anh' || A.recording) return; var rr = box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(rr.width * d)) { c.width = Math.round(rr.width * d); c.height = Math.round(rr.height * d); } x.setTransform(d, 0, 0, d, 0, 0); tour.draw(x, rr.width, rr.height, t); if (li !== tour.i) { li = tour.i; thumbsOn(); } })(performance.now());
    }
    function showPano(r) {
      var box = $('.gt3-pano', root); box.innerHTML = '<div style="width:100%;height:100%"></div>';
      var blobP = r.ghep ? new Promise(function (ok) { r.ghep.cv.toBlob(ok, 'image/jpeg', 0.9); }) : Promise.resolve(r.pano.blob);
      var haov = r.ghep ? 360 : r.pano.haov, vaov = r.ghep ? 180 : Math.min(180, haov * r.pano.h / r.pano.w);
      loadCss(CFG.pannellum + 'pannellum.css');
      Promise.all([blobP, window.pannellum ? 0 : loadScript(CFG.pannellum + 'pannellum.js')]).then(function (x) {
        var url = URL.createObjectURL(x[0]); A.panoUrl = url;
        var lim = r.ghep ? Math.max(15, r.ghep.vaov / 2 - 8) : vaov / 2;
        pnl = window.pannellum.viewer(box.firstChild, { type: 'equirectangular', panorama: url, autoLoad: true, autoRotate: -3, autoRotateInactivityDelay: 4000, showZoomCtrl: false, showFullscreenCtrl: false, compass: false, haov: haov, vaov: vaov, minPitch: -lim, maxPitch: lim, hfov: 95, keyboardZoom: false, mouseZoom: true, strings: { loadingLabel: 'Đang tải ảnh 360…' } });
        A.pnl = pnl;
        var c = document.createElement('canvas'); var im = new Image(); im.onload = function () { c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); if (r.ghep || r.pano.la360) pano = PanoR(c); else { var e = document.createElement('canvas'); e.width = 2048; e.height = 1024; var ex = e.getContext('2d'); ex.fillStyle = '#333'; ex.fillRect(0, 0, 2048, 1024); var w = 2048 * haov / 360, h = w * im.height / im.width; ex.drawImage(im, (2048 - w) / 2, (1024 - h) / 2, w, h); pano = PanoR(e); } }; im.src = url;
      });
    }
    /* video: chuỗi góc chuẩn cố định cho mọi tin */
    function record(fmt) {
      if (!R || A.recording) return Promise.resolve(null);
      var W = 1280, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      if (!c.captureStream || !window.MediaRecorder) { note.innerHTML = 'Trình duyệt này chưa hỗ trợ quay video. Hãy mở bằng Chrome, Edge hoặc Safari mới.'; return Promise.resolve(null); }
      var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], want = (fmt === 'mp4' || o.videoMp4) ? types : types.slice(2).concat(types.slice(0, 2)), mime = want.find(function (m) { return MediaRecorder.isTypeSupported(m); }) || '';
      var stream = c.captureStream(30), rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined), chunks = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      var btn = $(fmt === 'mp4' ? '[data-a="rec4"]' : '[data-a="rec"]', root); btn.disabled = true; A.recording = true;
      var saveCam = JSON.parse(JSON.stringify(R.cam)), saveVung = R.toanVung; R.toanVung = false; R.rebuild();
      var seq = [{ k: 'tit', d: 1600 }, { k: 'p', p: 'toanCanh', d: 2600 }, { k: 'p', p: 'quayVong', d: PRESET.quayVong.giay * 1000 + 1200 }, { k: 'p', p: 'matDuong', d: 3200 }, { k: 'p', p: 'matBang', d: 2800 }];
      if (pano) seq.push({ k: 'pano', d: 9000 }); else if (tour) { var tt = TourR(A.ketQuaAnh.tot.slice(0, 6)); tt.per = 2600; seq.push({ k: 'tour', d: Math.min(6, A.ketQuaAnh.tot.length) * 2600 }); }
      seq.push({ k: 'end', d: 2200 });
      var i = -1, t0 = 0, total = seq.reduce(function (a, s) { return a + s.d; }, 0), done = 0, lastT = performance.now();
      return new Promise(function (resolve) {
        rec.onstop = function () {
          var ext = /mp4/.test(mime) ? 'mp4' : 'webm', blob = new Blob(chunks, { type: mime.split(';')[0] || 'video/webm' }), name = 'Gnha_3D_' + (o.maThua || M.ten || 'thua').replace(/[^\wÀ-ỹ.-]+/g, '_') + '.' + ext, url = URL.createObjectURL(blob);
          var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          A.recording = false; btn.disabled = false; R.cam = saveCam; R.toanVung = saveVung; R.rebuild(); R.go('quayVong', 600); dirty = true;
          note.insertAdjacentHTML('afterbegin', '<div>🎬 Đã xuất video <b>' + esc(name) + '</b> (' + Math.round(blob.size / 1024) + ' KB).' + (ext === 'webm' ? ' Cần MP4: mở bằng Safari/Chrome mới hoặc đổi định dạng bằng ffmpeg.' : '') + '</div>');
          A.video = { blob: blob, name: name, mime: mime }; resolve(A.video);
        };
        rec.start(250);
        var vt = 0; // đồng hồ ảo: máy yếu vẫn quay đủ chuỗi góc (chỉ chậm hơn), không nhảy cóc
        (function step(real) {
          var dt = Math.min(1 / 24, (real - lastT) / 1000); lastT = real; vt += dt * 1000; var now = vt;
          if (i < 0 || now - t0 >= seq[i].d) { if (i >= 0) done += seq[i].d; i++; t0 = now; if (i >= seq.length) { rec.stop(); return; } var s = seq[i]; if (s.k === 'p') { R.go(s.p, s.p === 'toanCanh' ? 0 : 1200); if (R.tween) R.tween.t0 = now; if (s.p === 'quayVong') { R.spin = false; R.qv0 = null; } } if (s.k === 'tour') { s.T = TourR(A.ketQuaAnh.tot.slice(0, 6)); s.T.per = 2600; s.T.t0 = now; } }
          var s = seq[i], el = now - t0;
          if (s.k === 'p' && s.p === 'quayVong') { R.tick(now, 0); if (!R.tween) { if (R.qv0 == null) { R.qv0 = now; R.yaw0 = R.cam.yaw; } R.cam.yaw = (R.yaw0 + clamp((now - R.qv0) / (PRESET.quayVong.giay * 1000), 0, 1) * 360) % 360; } }
          if (s.k === 'p') { if (R.tween && s.p !== 'quayVong') R.tick(now, dt); R.draw(x, W, H); }
          else if (s.k === 'pano') { pano.draw(x, W, H, el / s.d * 360); R.draw.hudOnly ? 0 : hudCard(x, W, H, '🌐 ' + A.nhan); }
          else if (s.k === 'tour') { s.T.draw(x, W, H, now); hudCard(x, W, H, '🚪 Tham quan từ ảnh thường'); }
          else card(x, W, H, s.k === 'tit');
          // thanh tiến độ mảnh
          x.fillStyle = 'rgba(200,16,46,.9)'; x.fillRect(0, H - 4, W * (done + el) / total, 4);
          requestAnimationFrame(step);
        })(lastT);
      });
    }
    function hudCard(x, W, H, t) { // giữ số cao độ trên khung ảnh khi quay
      var st = M.st; x.save(); x.fillStyle = 'rgba(255,255,255,.93)'; x.fillRect(12, 12, 300, 74); x.fillStyle = '#0f172a'; x.font = '800 15px system-ui'; x.textBaseline = 'middle'; x.fillText(t, 24, 30);
      x.font = '600 13px system-ui'; x.fillStyle = '#334155'; x.fillText('Cao độ nền ' + fmt(st.nen, 1) + ' m · so với đường ' + sg(st.nen - st.duong, 1) + ' m', 24, 52); x.fillText('Ngập: ' + (M.ngapTxt || 'đang cập nhật') + ' · Lún: ' + M.lunTxt, 24, 72); x.restore();
    }
    function card(x, W, H, start) {
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#7f1d1d'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 44px system-ui'; x.fillText(start ? 'Gnhà 3D' : 'Gnhà · Kiểm tra trước khi xuống tiền', W / 2, H / 2 - 50);
      x.font = '700 26px system-ui'; x.fillText((M.ten || '') + (o.diaChi || props.diaChi ? ' · ' + (o.diaChi || props.diaChi) : ''), W / 2, H / 2 + 6, W - 80);
      x.font = '500 20px system-ui'; x.fillText('Nền ' + fmt(M.st.nen, 1) + ' m · ' + fmt(G.area, 1) + ' m² · ' + (A.nhan || 'Khối 3D'), W / 2, H / 2 + 46, W - 80); x.textAlign = 'left';
    }
    A.record = record; A.go = function (p) { R && R.go(p); setPs(p); }; A.fullscreen = fs; A.setMode = setMode;
    /* Chụp 360 có hướng dẫn */
    function capture360() {
      var ov = document.createElement('div'); ov.className = 'gt3-cap'; var N = 12, shots = [], head = null, start = null, gps = null, stream = null;
      ov.innerHTML = '<video playsinline muted autoplay></video><button class="bk" type="button">‹ Quay lại</button><button class="x" type="button" aria-label="Đóng">✕</button>' +
        '<div class="msg">Đứng tại thửa, giữ máy ngang tầm mắt<div class="sub">Xoay tại chỗ, mỗi ~30° chụp 1 ảnh · ảnh sau chồng ảnh trước khoảng 1/3</div></div>' +
        '<svg class="ring" width="230" height="230" viewBox="-115 -115 230 230"></svg>' +
        '<div class="bar"><label>⬆ Tải ảnh từ máy<input type="file" accept="image/*" multiple hidden></label><button class="shot" type="button">Chụp 1/12</button><button class="done" type="button">Xong · Ghép</button></div>';
      document.body.appendChild(ov); document.documentElement.classList.add('gt3-lock');
      var svg = $('svg', ov), msg = $('.msg', ov), vid = $('video', ov);
      function ring() { var s = ''; for (var k = 0; k < N; k++) { var a0 = (k * 30 - 14) * Math.PI / 180, a1 = (k * 30 + 14) * Math.PI / 180; s += '<path d="M' + 95 * Math.sin(a0) + ' ' + (-95 * Math.cos(a0)) + ' A95 95 0 0 1 ' + 95 * Math.sin(a1) + ' ' + (-95 * Math.cos(a1)) + '" stroke="' + (k < shots.length ? '#22c55e' : k === shots.length ? '#fbbf24' : 'rgba(255,255,255,.45)') + '" stroke-width="16" fill="none" stroke-linecap="round"/>'; }
        var cur = head != null && start != null ? ((head - start) + 360) % 360 : shots.length * 30; s += '<line x1="0" y1="0" x2="' + 70 * Math.sin(cur * Math.PI / 180) + '" y2="' + (-70 * Math.cos(cur * Math.PI / 180)) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="0" y="8" text-anchor="middle" fill="#fff" font-size="26" font-weight="800">' + shots.length + '/12</text>';
        svg.innerHTML = s; $('.shot', ov).textContent = 'Chụp ' + Math.min(N, shots.length + 1) + '/12';
        if (head != null && start != null) { var want = shots.length * 30, d = ((want - cur + 540) % 360) - 180; msg.firstChild.textContent = Math.abs(d) < 7 ? 'Giữ yên — chụp ngay' : (d > 0 ? 'Xoay sang phải ' : 'Xoay sang trái ') + Math.round(Math.abs(d)) + '°'; }
      }
      function onOri(e) { var h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.alpha != null ? (360 - e.alpha) % 360 : null); if (h == null) return; head = h; if (start == null) start = h; ring(); }
      function close() { window.removeEventListener('deviceorientation', onOri); window.removeEventListener('deviceorientationabsolute', onOri); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ov.remove(); document.documentElement.classList.remove('gt3-lock'); }
      function finish(items) { close(); setPhotos(items, { ring: true, gps: gps, time: new Date().toISOString() }); }
      $('.x', ov).onclick = close; $('.bk', ov).onclick = close;
      try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(function () {}); } catch (e) {}
      window.addEventListener('deviceorientationabsolute', onOri); window.addEventListener('deviceorientation', onOri);
      if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) { gps = { lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy }; }, function () {}, { enableHighAccuracy: true, timeout: 8000 });
      var camOk = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 } }, audio: false }) : Promise.reject(0);
      camOk.then(function (s) { stream = s; vid.srcObject = s; }).catch(function () { $('.shot', ov).style.display = 'none'; msg.innerHTML = 'Không mở được máy ảnh trên thiết bị này<div class="sub">Bấm «Tải ảnh từ máy» và chọn 12 ảnh đã chụp xoay vòng (theo thứ tự). Hoặc chọn 1 ảnh 360 / ảnh toàn cảnh.</div>'; });
      $('.shot', ov).onclick = function () { if (!vid.videoWidth) return; var c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight; c.getContext('2d').drawImage(vid, 0, 0); c.toBlob(function (b) { shots.push({ file: new File([b], 'chup_' + (shots.length + 1) + '.jpg', { type: 'image/jpeg' }), heading: head }); ring(); if (shots.length >= N) finish(shots); }, 'image/jpeg', 0.92); };
      $('.done', ov).onclick = function () { if (shots.length) finish(shots); else close(); };
      $('input', ov).onchange = function (e) { var fsl = [].slice.call(e.target.files).sort(function (a, b) { return a.name.localeCompare(b.name, 'vi', { numeric: true }); }); if (fsl.length) finish(fsl.map(function (f) { return { file: f }; })); };
      ring();
    }
    A.capture360 = capture360;
    A.vn2000 = function (ktt) { var k = ktt || (A.tinh && KTT[A.tinh.ma_tinh]) || o.ktt; if (!k || !window.proj4) return null; var p = VN2000(k); return { ktt: k, pts: info.ring.map(function (q, i) { var v = window.proj4('WGS84', p, q); return { stt: i + 1, x: v[1], y: v[0] }; }) }; };
    A.destroy = function () { alive = false; cancelAnimationFrame(raf); el.innerHTML = ''; };
    return A;
  }
  window.GnhaThua3D = { mount: mount, config: CFG, PRESET: PRESET, version: '1.0.0', _intake: intake };
})();
