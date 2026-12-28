/* Bộ xem 3D Gnhà · 3D pháp lý thật của chính thửa đất · WebGL tự viết 100% (không thư viện ngoài, không gọi dịch vụ AI, 0 token)
   Chế độ 1: Khối nhà 3D dựng ĐÚNG thông số Sổ đỏ (ngang × dài, số tầng, chiều cao tầng, DT xây dựng, đất ở an toàn, lộ giới, hẻm, khoảng cách ra mặt tiền, góc la bàn)
             trên nền giao thoa 3 lớp: Bản đồ quy hoạch Gnhà (tiles.gnha.vn/79) + Ranh thửa & lộ giới pháp lý + Đường phố / Vệ tinh, kèm đường gióng kích thước, la bàn, tiện ích quanh nhà,
             và Toàn cảnh 3D 360° địa hình: Đô thị TP.HCM · Vùng đồi núi tỉnh · Vùng sông nước (độ cao nền, độ dốc, cảnh báo ngập/lún tham khảo).
   Chế độ 2: Tham quan không gian 3D từ bộ ảnh thật (chiều sâu parallax + chuyển cảnh).
   Dùng chung cho Tin đăng mẫu và «Tự dựng 3D từ 2–6 ảnh» trong form Đăng tin. Gnhà tự thiết kế và tự viết. */
(function () {
  "use strict";
  var VS = "attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;uniform mat4 uVP;uniform float uSh;uniform vec3 uL;uniform vec2 uS;varying vec3 vN;varying vec2 vU;" +
    "void main(){vec3 p=aP;if(uSh>0.5){p.xz-=uL.xz*(p.y-0.02)/uL.y;p.y=0.02;}vN=aN;vU=aU+uS;gl_Position=uVP*vec4(p,1.0);}";
  var FS = "precision mediump float;uniform vec4 uC;uniform sampler2D uT;uniform float uUT;uniform vec3 uL2;uniform float uSh2;uniform float uLit;varying vec3 vN;varying vec2 vU;" +
    "void main(){if(uSh2>0.5){gl_FragColor=vec4(0.04,0.07,0.14,0.30);return;}vec3 n=normalize(vN);float d=max(dot(n,-normalize(uL2)),0.0);float sky=0.5+0.5*n.y;" +
    "float k=uLit>0.5?(0.42+0.16*sky+0.62*d):1.0;vec4 c=uC;if(uUT>0.5){c=texture2D(uT,vU);c.a*=uC.a;k=uLit>0.5?(0.55+0.55*d):1.0;}if(c.a<0.004)discard;gl_FragColor=vec4(min(c.rgb*k,vec3(1.0)),c.a);}";

  function persp(f, a, n, fa) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function look(e, t, u) { var z = norm(sub(e, t)), x = norm(cross(u, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function proj(m, p) { var x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return w <= 0.01 ? null : [(x / w + 1) / 2, (1 - y / w) / 2]; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function hex(h, a) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255, a == null ? 1 : a]; }
  function fmt(n) { return (Math.round(n * 100) / 100).toString().replace(".", ","); }
  function fmt2(n) { return (Math.round(n * 100) / 100).toFixed(2).replace(".", ","); }
  function fmt1(n) { return (Math.round(n * 10) / 10).toString().replace(".", ","); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var HUONG = ["Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc"];
  function huongOf(deg) { deg = ((deg % 360) + 360) % 360; return HUONG[Math.round(deg / 45) % 8]; }

  function boxFaces(x0, y0, z0, x1, y1, z1) {
    return {
      front: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]],
      back: [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], [0, 0, 1]],
      left: [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [-1, 0, 0]],
      right: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]],
      top: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]],
      bottom: [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0, -1, 0]]
    };
  }
  function pushQuad(arr, q, uv) {
    var n = q[4], u = uv || [[0, 1], [1, 1], [1, 0], [0, 0]], idx = [0, 1, 2, 0, 2, 3];
    idx.forEach(function (i) { arr.push(q[i][0], q[i][1], q[i][2], n[0], n[1], n[2], u[i][0], u[i][1]); });
  }

  /* ---------- Nền bản đồ thật: ghép 4×4 ô tile lên canvas 1024 px (máy chủ trả CORS «*») rồi nạp thành texture WebGL ---------- */
  var TILES = {
    qh: { name: "Bản đồ quy hoạch Gnhà", url: function (z, x, y) { return "https://tiles.gnha.vn/services/cover/tiles/79/" + z + "/" + x + "/" + y + ".png"; } },
    duong: { name: "Bản đồ đường phố", url: function (z, x, y) { return "https://tile.openstreetmap.org/" + z + "/" + x + "/" + y + ".png"; } },
    vt: { name: "Ảnh vệ tinh", url: function (z, x, y) { return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + y + "/" + x; } }
  };
  var MOS = {};
  function mosaic(layer, z, lat, lon) {
    var key = layer + "|" + z + "|" + lat.toFixed(6) + "|" + lon.toFixed(6); if (MOS[key]) return MOS[key];
    var n = 4, N = Math.pow(2, z), fx = (lon + 180) / 360 * N, r = lat * Math.PI / 180, fy = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * N;
    var x0 = Math.round(fx) - 2, y0 = Math.round(fy) - 2, cv = document.createElement("canvas"); cv.width = cv.height = 256 * n;
    var m = { key: key, layer: layer, z: z, cv: cv, x0: x0, y0: y0, fx: fx, fy: fy, n: n, tm: 40075016.686 * Math.cos(r) / N, ok: 0, err: 0, total: n * n, ver: 0, cors: true, up: 0 };
    var ctx = cv.getContext("2d");
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) (function (i, j) {
      var im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
      im.onload = function () { try { ctx.drawImage(im, i * 256, j * 256, 256, 256); m.ok++; m.ver++; } catch (e) { m.err++; } };
      im.onerror = function () { m.err++; m.ver++; };
      im.src = TILES[layer].url(z, x0 + i, y0 + j);
    })(i, j);
    MOS[key] = m; return m;
  }

  function Scene(cv) {
    var gl = cv.getContext("webgl", { antialias: true, alpha: true, stencil: true, premultipliedAlpha: false, preserveDrawingBuffer: true }) || cv.getContext("experimental-webgl", { stencil: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (window.console) console.warn("GNHA3D", gl.getProgramInfoLog(pr)); return null; } gl.useProgram(pr);
    var L = {}; ["uVP", "uSh", "uL", "uSh2", "uL2", "uC", "uT", "uUT", "uLit", "uS"].forEach(function (k) { L[k] = gl.getUniformLocation(pr, k); });
    var aP = gl.getAttribLocation(pr, "aP"), aN = gl.getAttribLocation(pr, "aN"), aU = gl.getAttribLocation(pr, "aU");
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    var meshes = [];
    function add(data, o) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); var m = { b: b, n: data.length / 8, c: o.c, a0: o.c[3], tex: o.tex || null, shadow: !!o.shadow, lit: o.lit !== false, tag: o.tag || "", grp: o.grp || "", g: !!o.g, terr: !!o.terr, scr: null, on: true }; meshes.push(m); return m; }
    function clear() { meshes.forEach(function (m) { gl.deleteBuffer(m.b); }); meshes.length = 0; }
    function box(x0, y0, z0, x1, y1, z1, c, o) {
      o = o || {}; var f = boxFaces(x0, y0, z0, x1, y1, z1), d = [], skip = o.skip || [];
      Object.keys(f).forEach(function (k) { if (skip.indexOf(k) < 0 && k !== o.texFace) pushQuad(d, f[k]); });
      var m = add(d, { c: c, shadow: o.shadow, lit: o.lit, tag: o.tag, grp: o.grp });
      if (o.texFace && o.tex) { var t = []; pushQuad(t, f[o.texFace], o.uv); add(t, { c: [1, 1, 1, 1], tex: o.tex, shadow: false, tag: o.tag, grp: o.grp }); }
      return m;
    }
    function plane(x0, z0, x1, z1, y, c, tag, o) { o = o || {}; var d = []; pushQuad(d, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0]], o.uv); return add(d, { c: c, lit: !!o.lit, tag: tag, grp: o.grp, g: o.g !== false, tex: o.tex }); }
    function quad(pts, c, o) { o = o || {}; var d = []; pushQuad(d, [pts[0], pts[1], pts[2], pts[3], o.n || [0, 1, 0]], o.uv); return add(d, { c: c, lit: !!o.lit, tag: o.tag, grp: o.grp, g: !!o.g, tex: o.tex }); }
    function bar(p, q, r, c, o) {
      o = o || {}; var dd = norm(sub(q, p)), up = Math.abs(dd[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = norm(cross(dd, up)), v = cross(u, dd), d = [];
      function P(b, su, sv) { return [b[0] + (u[0] * su + v[0] * sv) * r, b[1] + (u[1] * su + v[1] * sv) * r, b[2] + (u[2] * su + v[2] * sv) * r]; }
      pushQuad(d, [P(p, 1, -1), P(p, 1, 1), P(q, 1, 1), P(q, 1, -1), u]);
      pushQuad(d, [P(p, -1, 1), P(p, -1, -1), P(q, -1, -1), P(q, -1, 1), [-u[0], -u[1], -u[2]]]);
      pushQuad(d, [P(p, 1, 1), P(p, -1, 1), P(q, -1, 1), P(q, 1, 1), v]);
      pushQuad(d, [P(p, -1, -1), P(p, 1, -1), P(q, 1, -1), P(q, -1, -1), [-v[0], -v[1], -v[2]]]);
      return add(d, { c: c, lit: o.lit !== false, tag: o.tag, grp: o.grp, shadow: !!o.shadow });
    }
    function strip(a, b, w, y, c, o) { var dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; return quad([[a[0] - nx, y, a[1] - nz], [b[0] - nx, y, b[1] - nz], [b[0] + nx, y, b[1] + nz], [a[0] + nx, y, a[1] + nz]], c, Object.assign({ g: true }, o || {})); }
    function tri(a, b, c3, y, c, o) { return quad([[a[0], y, a[1]], [b[0], y, b[1]], [c3[0], y, c3[1]], [c3[0], y, c3[1]]], c, Object.assign({ g: true }, o || {})); }
    /* lưới địa hình: f(x,z) → độ cao (m), texture tô màu theo độ cao + đường đồng mức */
    function terrain(f, ext, n, tex, o) {
      o = o || {}; var d = [], st = ext * 2 / n, e = 0.8, uvf = o.uv || function (x, z) { return [(x + ext) / (2 * ext), (z + ext) / (2 * ext)]; };
      function nrm(x, z) { return norm([f(x - e, z) - f(x + e, z), 2 * e, f(x, z - e) - f(x, z + e)]); }
      function V(x, z) { var nn = nrm(x, z), uv = uvf(x, z); d.push(x, f(x, z), z, nn[0], nn[1], nn[2], uv[0], uv[1]); }
      for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
        var xa = -ext + i * st + (o.cx || 0), xb = xa + st, za = -ext + j * st + (o.cz || 0), zb = za + st;
        V(xa, za); V(xb, za); V(xb, zb); V(xa, za); V(xb, zb); V(xa, zb);
      }
      var m = add(d, { c: o.c || [1, 1, 1, 1], tex: tex, lit: true, tag: "terr", grp: "dh" }); m.terr = true; return m;
    }
    function texture(url, cb) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 200, 200, 255]));
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () { try { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); } catch (e) {} if (cb) cb(); };
      im.src = url; return t;
    }
    /* texture từ canvas tự vẽ (địa hình, mặt nước); repeat=true cho mặt nước lặp (canvas lũy thừa 2) */
    function canvasTex(c, repeat) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      var w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      return t;
    }
    /* texture từ ô ghép bản đồ: nạp lại khi có thêm ô mới; nếu canvas bị nhiễm CORS thì bỏ qua, không làm sập WebGL */
    var MT = {};
    function mosTex(m) {
      var e = MT[m.key]; if (!e) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); e = MT[m.key] = { t: t, ver: -1, at: 0, m: m }; }
      return e.t;
    }
    function syncTex(now) {
      Object.keys(MT).forEach(function (k) {
        var e = MT[k], m = e.m; if (e.ver === m.ver || !m.cors) return; if (now - e.at < 220 && m.ok + m.err < m.total) return;
        e.ver = m.ver; e.at = now;
        try {
          gl.bindTexture(gl.TEXTURE_2D, e.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m.cv); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          m.up++;
        } catch (er) { m.cors = false; }
      });
    }
    var light = norm([0.55, -1, 0.45]);
    function bind(m) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(aU); gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 32, 24); }
    function draw(vp, pulse, now) {
      now = now || performance.now(); syncTex(now);
      var w = cv.width, h = cv.height; gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(L.uVP, false, new Float32Array(vp)); gl.uniform3fv(L.uL, light); gl.uniform3fv(L.uL2, light); gl.uniform1i(L.uT, 0);
      function one(m, shadow) {
        if (!m.on || m.c[3] <= 0.001) return; bind(m); gl.uniform1f(L.uSh, shadow ? 1 : 0); gl.uniform1f(L.uSh2, shadow ? 1 : 0); gl.uniform1f(L.uLit, m.lit ? 1 : 0);
        var c = m.c; if (m.tag === "lg" && pulse != null) c = [c[0], c[1], c[2], Math.min(0.85, c[3] * pulse)];
        gl.uniform2fv(L.uS, m.scr ? m.scr(now) : [0, 0]);
        gl.uniform4fv(L.uC, c); gl.uniform1f(L.uUT, m.tex ? 1 : 0); if (m.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); }
        gl.drawArrays(gl.TRIANGLES, 0, m.n);
      }
      // 0) lưới địa hình 3D (đồi núi / ven sông) có chiều sâu
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      meshes.forEach(function (m) { if (m.terr) one(m, false); });
      // 1) mặt đất nhiều lớp (Đường phố/Vệ tinh, quy hoạch Gnhà, ranh pháp lý) vẽ chồng theo thứ tự, không ghi chiều sâu → không nhấp nháy
      gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-4, -8);
      meshes.forEach(function (m) { if (m.g) one(m, false); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true);
      meshes.forEach(function (m) { if (!m.g && !m.terr && m.c[3] >= 1) one(m, false); });
      // bóng đổ phẳng, mỗi điểm ảnh chỉ tối 1 lần (stencil)
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -1);
      meshes.forEach(function (m) { if (m.shadow && m.on) one(m, true); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.STENCIL_TEST);
      meshes.forEach(function (m) { if (!m.g && !m.terr && m.c[3] < 1) one(m, false); });
      gl.depthMask(true);
    }
    return { gl: gl, box: box, plane: plane, quad: quad, bar: bar, strip: strip, tri: tri, terrain: terrain, texture: texture, canvasTex: canvasTex, mosTex: mosTex, draw: draw, meshes: meshes, clear: clear };
  }
  /* Dữ liệu vị trí khu mẫu 1046/17 Trường Sa (mặt tiền thửa làm gốc 0,0 · mét Đông/Bắc): hẻm 1046, đường Trường Sa, kênh Nhiêu Lộc, tiện ích theo OpenStreetMap */
  var GEO = {"anchor":[10.7877868,106.6730796],"hem":[[-10.22,-33.87],[0.57,-1.38],[-0.92,0.92]],"truongSa":[[197.8,-116.65],[183.93,-105.87],[171.13,-97.54],[158.9,-90.73],[147.67,-85.52],[133.7,-80.13],[117.73,-74.51],[103.78,-69.92],[83.24,-63.12],[51.76,-53.4],[8.39,-39.88],[-10.22,-33.87],[-49.56,-21.17],[-85.27,-9.95],[-101.12,-4.96],[-101.86,-4.73],[-148.31,8.38],[-209.66,26.96],[-214.34,28.48],[-244.75,37.86],[-245.65,38.14],[-247.67,38.77]],"kenh":[[-354.5,47.31],[-254.7,14.48],[-170.71,-12.36],[-86.51,-38.53],[-2.11,-64.04],[117.47,-102.6],[132.1,-107.63],[147.22,-114.55],[159.77,-121.76],[171.34,-129.8],[184.13,-140.28],[272.55,-218.54],[295.28,-236.82]],"tienIch":[{"ten":"Co.opmart Nhiêu Lộc","loai":"supermarket","e":265.9,"n":-150.9,"d":306},{"ten":"Trường Tiểu Học Trương Minh Giang","loai":"school","e":457.7,"n":61.1,"d":462},{"ten":"Bách Hóa Xanh","loai":"supermarket","e":-87.9,"n":595.1,"d":602},{"ten":"Trường Tiểu Học Vạn Tường","loai":"school","e":327.6,"n":565.6,"d":654}]};
  /* Ô ghép bản đồ Gnhà + vệ tinh lưu cùng nguồn (z19 ≈ 300 m, z17 ≈ 1,2 km quanh thửa) */
  var MOSMETA = {"17":{"x0":104372,"y0":61583,"fx":104374.48303,"fy":61584.87247,"tm":300.3447,"miss":0},"19":{"x0":417496,"y0":246337,"fx":417497.9321,"fy":246339.48988,"tm":75.0862,"miss":0}};

  /* ---------- Căn cứ pháp lý · nguồn dữ liệu · miễn trừ (hiện trên mọi lớp) ---------- */
  var CC = {
    nha: "Luật Đất đai 31/2024/QH15 · TT 16/2025/TT-BXD · QCVN 01:2021/BXD",
    toado: "QĐ 05/2007/QĐ-BTNMT · TT 26/2024/TT-BTNMT · TT 24/2025/TT-BNNMT",
    qh: "Luật Đất đai 31/2024/QH15 · QCVN 01:2021/BXD · TT 16/2025/TT-BXD",
    ngap: "TT 14/2021/TT-BTNMT · TCVN 14288:2024 · QCVN 01:2021/BXD",
    lun: "TCVN 9360:2012 · QCVN 01:2021/BXD",
    ti: "Luật Đất đai 31/2024/QH15 (thông tin vị trí tham khảo)"
  };
  var CHUA = "Chưa có dữ liệu chính thức — mẫu cấu trúc chờ đồng bộ nguồn BNNMT";
  var MIEN = "Miễn trừ trách nhiệm: mô hình 3D và các lớp bản đồ Gnhà mang tính trực quan để kiểm tra ban đầu, không thay thế Giấy chứng nhận, bản đồ địa chính, văn bản quy hoạch hay kết quả đo đạc, thẩm định của cơ quan, đơn vị có thẩm quyền. Hotline Gnhà 1900 58 88 57.";
  var LAYERS = [
    { k: "nen", lock: true, ten: "Nền bắt buộc · Bản đồ Gnhà thật", mau: "#FD6D41", src: "tiles.gnha.vn/79 (Gnhà) · ảnh ghép sẵn cùng nguồn, không phụ thuộc mạng ngoài", cc: CC.toado, out: "Thấy đúng vị trí thửa trên bản đồ Gnhà trước khi đi xem nhà, đối chiếu ranh lập hồ sơ đo vẽ" },
    { k: "qh", ten: "1 · Quy hoạch (đồ án đã duyệt)", mau: "#E879F9", src: "Gnhà · chồng thửa lên lớp quy hoạch tiles.gnha.vn/79: Đất ở 89,3% · Đất giao thông 10,5%", cc: CC.qh, out: "Biết phần đất ở / đất giao thông của chính thửa để quyết định mua – đặt cọc an toàn" },
    { k: "lg", ten: "2 · Chỉ giới xây dựng / lộ giới + đường vào", mau: "#EF4444", src: "Gnhà (lộ giới, đất ở an toàn, hẻm, khoảng cách ra mặt tiền) + trục đường, hẻm theo OpenStreetMap", cc: CC.qh, out: "Thấy đường chính → hẻm → mặt tiền và phần dính lộ giới, ra quyết định đặt cọc an toàn" },
    { k: "dc", ten: "3 · Độ cao nền (minh họa hình khối địa hình)", mau: "#A16207", src: CHUA, cc: CC.ngap + " · TCVN 9360:2012", out: "Khi có dữ liệu chính thức: kiểm tra cốt nền trước khi xây, duyệt tín dụng" },
    { k: "ngap", ten: "4 · Cảnh báo ngập lụt (TT 14/2021/TT-BTNMT)", mau: "#2563EB", src: CHUA, cc: CC.ngap, out: "Khi có dữ liệu chính thức: cảnh báo rủi ro ngập cho người mua, ngân hàng" },
    { k: "ti", ten: "5 · Tiện ích xung quanh", mau: "#0EA5E9", src: "OpenStreetMap · khoảng cách đường chim bay tính từ mặt tiền thửa", cc: CC.ti, out: "Tư vấn khách về trường, chợ, siêu thị quanh nhà để chốt khách" },
    { k: "nha", ten: "6 · Ranh thửa + 3D khối nhà theo số đo sổ", mau: "#0F2744", src: "Dữ liệu Gnhà của thửa (ngang, dài, diện tích, lộ giới, an toàn) + 2–6 ảnh tin đăng thật", cc: CC.nha + " · " + CC.toado, out: "Gửi link 3D + thông tin pháp lý cho khách để chốt khách; đối chiếu ranh lập hồ sơ đo vẽ; xuất Chứng thư thẩm định giá" }
  ];
  var SC = { "do": { ten: "Đô thị TP.HCM", ic: "🏙️" }, doi: { ten: "Vùng đồi núi tỉnh", ic: "⛰️" }, song: { ten: "Vùng sông nước / đồng bằng", ic: "🌊" } };
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* ---------- Chế độ 1: Khối nhà 3D pháp lý trên nền bản đồ Gnhà ---------- */
  var DEF = { ngang: 4.1, dai: 11.95, dtSo: 48.99, dtXd: 48.99, dtAn: 43.84, dtLg: 5.14, tang: 4, caoTang: 3.4, hem: 2.6, cachMt: 36.98, duong: "Trường Sa", goc: 315, facade: null, anhThat: true, name: "Thửa 69, Tờ 11", diaChi: "1046/17 Trường Sa" };
  function normP(p) {
    var o = Object.assign({}, DEF, p || {});
    function cl(v, a, b, d) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; }
    o.ngang = cl(o.ngang, 1, 60, 4.1); o.dai = cl(o.dai, 1, 200, 11.95); o.tang = Math.round(cl(o.tang, 1, 12, 4)); o.caoTang = cl(o.caoTang, 2.4, 6, 3.4);
    o.hem = cl(o.hem, 0.8, 40, 2.6); o.cachMt = cl(o.cachMt, 0, 3000, 36.98); o.goc = ((Math.round(cl(o.goc, -720, 720, 315)) % 360) + 360) % 360;
    o.dtSo = cl(o.dtSo, 1, 100000, o.ngang * o.dai); o.dtLg = cl(o.dtLg, 0, o.ngang * o.dai * 0.6, 0); o.dtAn = cl(o.dtAn, 0, 100000, Math.max(0, o.dtSo - o.dtLg)); o.dtXd = cl(o.dtXd, 1, o.ngang * o.dai, o.ngang * o.dai);
    o.huong = huongOf(o.goc); return o;
  }

  function blockView(host, p0, hooks) {
    hooks = hooks || {};
    var o = normP(p0), LY = { qh: true, lg: true, dc: false, ngap: false, ti: true, nha: true, vt: 0.5, sc: "do", hem: true, ranh: true }, BARE = null;
    var wrap = document.createElement("div"); wrap.className = "g3n-block";
    wrap.innerHTML = '<canvas class="g3n-cv" aria-label="Mô hình 3D khối nhà trên nền bản đồ Gnhà"></canvas><div class="g3n-lbls"></div>' +
      '<div class="g3n-tools"><button type="button" data-g3k="nha" class="g3n-k">🏠 Ẩn nhà 3D</button><button type="button" data-g3p="lop">🗂 6 lớp</button><button type="button" data-g3p="so">📕 Sổ đỏ</button><button type="button" class="g3n-sv" data-g3-stay="photo">📍 Ảnh thực tế tại chỗ</button><button type="button" class="g3n-sv" data-g3-stay="sat">🛰️ Ảnh vệ tinh thực tế</button><button type="button" class="g3n-sv" data-g3-stay="photo">📍 Tới vị trí thửa</button><a class="g3n-sv g3n-dir" target="_blank" rel="noopener" data-g3-dir="1" href="#">Chỉ đường tới nơi</a><button type="button" data-g3k="vt" class="g3n-k">🛰️ Tắt ảnh hiện trạng</button></div>' +
      '<div class="g3n-chips"></div><div class="g3n-hud" hidden></div>' +
      '<div class="g3n-vt"><span>🛰️ Vệ tinh hiện trạng</span><input type="range" min="0" max="100" data-g3op="vt" aria-label="Giao thoa vệ tinh hiện trạng thật và bản đồ Gnhà"><span>🗺️ Bản đồ Gnhà</span></div>' +
      '<div class="g3n-pn" data-pn="so" hidden></div><div class="g3n-pn" data-pn="lop" hidden></div><button type="button" class="g3n-tab" data-g3p="lop" title="Mở lại bảng lớp">🗂️ Lớp</button>' +
      '<div class="g3n-views"><button type="button" data-g3v="hanhtrinh" class="on">🚶 Hành trình vào nhà</button><button type="button" data-g3v="tong">🧊 Tổng thể</button><button type="button" data-g3v="duong">🛣️ Đường vào</button><button type="button" data-g3v="lg">🚧 Soi lộ giới</button><button type="button" data-g3v="mt">🏠 Mặt tiền</button><button type="button" data-g3v="tren">🧭 Từ trên</button><button type="button" data-g3v="khu">🌐 Toàn cảnh 360°</button></div>' +
      '<div class="g3n-comp"><div class="ring"><i class="n"></i><b>B</b><i class="f"></i></div><span class="t"></span></div>' +
      '<details class="g3n-foot"><summary>⚖️ Căn cứ pháp lý · nguồn dữ liệu · miễn trừ</summary><div></div></details>';
    host.appendChild(wrap);
    /* Bật/tắt khối nhà 3D (lộ trọn ảnh vệ tinh thật của mái nhà và hẻm, chỉ giữ viền ranh thửa) + bật/tắt ảnh hiện trạng thật */
    function keyUi() { var a = wrap.querySelector('[data-g3k="nha"]'), v = wrap.querySelector('[data-g3k="vt"]'); if (a) { a.textContent = BARE ? "🏠 Hiện nhà 3D" : "🏠 Ẩn nhà 3D"; a.classList.toggle("on", !!BARE); } if (v) { v.textContent = LY.vt > 0.01 ? "🛰️ Tắt ảnh hiện trạng" : "🛰️ Bật ảnh hiện trạng"; v.classList.toggle("on", LY.vt <= 0.01); } var r = wrap.querySelector('[data-g3op="vt"]'); if (r) r.value = Math.round(LY.vt * 100); host.classList.toggle("g3n-bare", !!BARE); }
    function setBare(on) {
      if (on && !BARE) { BARE = { nha: LY.nha, qh: LY.qh, lg: LY.lg, hem: LY.hem, vt: LY.vt }; LY.nha = LY.qh = LY.lg = LY.hem = false; LY.vt = 1; try { go("tren"); } catch (er) {} }
      else if (!on && BARE) { Object.keys(BARE).forEach(function (k) { LY[k] = BARE[k]; }); BARE = null; }
      applyLayers(); keyUi();
    }
    wrap.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-g3k]"); if (!b) return; e.stopPropagation();
      if (b.dataset.g3k === "nha") setBare(!BARE); else { LY.vt = LY.vt > 0.01 ? 0 : (BARE ? 1 : 0.5); applyLayers(); keyUi(); } });
    wrap.__bare = setBare;
    /* Bố cục sạch: khung canvas 3D ở giữa chỉ giữ la bàn + thanh trộn vệ tinh + tab Lớp; mọi nút đưa ra thanh dưới, ngoài canvas */
    (function () {
      var stg = document.createElement("div"); stg.className = "g3n-stg"; wrap.insertBefore(stg, wrap.firstChild);
      [".g3n-cv", ".g3n-lbls", ".g3n-hud", ".g3n-vt", ".g3n-pn", ".g3n-tab", ".g3n-comp"].forEach(function (sel) { [].slice.call(wrap.querySelectorAll(":scope > " + sel)).forEach(function (el) { stg.appendChild(el); }); });
      var bar = document.createElement("div"); bar.className = "g3n-bar";
      [".g3n-tools", ".g3n-views", ".g3n-chips"].forEach(function (sel) { var el = wrap.querySelector(":scope > " + sel); if (el) bar.appendChild(el); });
      var ft = wrap.querySelector(":scope > .g3n-foot"); wrap.insertBefore(bar, ft || null);
      var tl = bar.querySelector(".g3n-tools"); if (tl) { var ab = document.createElement("button"); ab.type = "button"; ab.setAttribute("data-g3x2", "auto"); ab.textContent = "⏸ Dừng xoay"; tl.appendChild(ab);
        ab.addEventListener("click", function (e) { e.stopPropagation(); var h = wrap.closest(".g3n"), a = h && h.querySelector('[data-g3a="auto"]'); if (a) { a.click(); ab.textContent = a.textContent; } }); }
    })();
    wrap.__lay = function () {};
    /* Cụm nút Phóng to / Thu nhỏ / Vừa khung ở mép phải dưới khung 3D */
    (function () {
      var stg = wrap.querySelector(".g3n-stg"); if (!stg) return; var z = document.createElement("div"); z.className = "g3n-zoom";
      z.innerHTML = '<button type="button" data-g3z="in" title="Phóng to" aria-label="Phóng to">+</button><button type="button" data-g3z="out" title="Thu nhỏ" aria-label="Thu nhỏ">−</button><button type="button" data-g3z="fit" title="Vừa khung" aria-label="Vừa khung">⤾</button>';
      stg.appendChild(z);
      z.addEventListener("click", function (e) { var b = e.target.closest("[data-g3z]"); if (!b) return; e.stopPropagation(); var k = b.dataset.g3z;
        if (k === "fit") { go(focus || "hanhtrinh"); return; }
        var to = Object.assign({}, V); to.dist = Math.max(7, Math.min(650, V.dist * (k === "in" ? 0.72 : 1.38))); auto = false; tw = { f: Object.assign({}, V), t: to, s: performance.now() }; });
    })();
    wrap.__view = function () { return { dist: V.dist, pitch: V.pitch, yaw: V.yaw, focus: focus }; };
    wrap.querySelector('[data-g3op="vt"]').value = Math.round(LY.vt * 100);
    var cv = wrap.querySelector("canvas"), S = Scene(cv);
    if (!S) { wrap.innerHTML = '<div class="g3n-nogl">Thiết bị chưa bật WebGL · đang hiện ảnh bản đồ Gnhà thay thế.<img src="./assets/gnha-tile-mosaic-z19.jpg" alt=""></div>'; return { stop: function () {}, set: function () {}, state: function () { return { nogl: true }; } }; }
    var TX = {}; function T(u) { return TX[u] || (TX[u] = S.texture(u)); }
    var waterTex = null, terrTexOk = false, labels = [], els = [], sizes = [], dims = {};
    var th, sn, cs, Dd, W, H, dLg;
    function svUrl() { var c = GNHA3D_CEN(); return "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=" + c.lat.toFixed(7) + "," + c.lng.toFixed(7) + "&heading=" + c.heading + "&pitch=0"; }
    function g2s(E, N) { return [-N * sn + E * cs, -N * cs - E * sn]; }
    function s2g(x, z) { return [x * cs - z * sn, -x * sn - z * cs]; }
    function uvOf(m, x, z) { var g = s2g(x, z); return [(m.fx + g[0] / m.tm - m.x0) / 4, (m.fy - g[1] / m.tm - m.y0) / 4]; }
    function mosQuad(m, url, a, grp) {
      function C(px, py) { var p = g2s((px - m.fx) * m.tm, -(py - m.fy) * m.tm); return [p[0], 0, p[1]]; }
      return S.quad([C(m.x0, m.y0 + 4), C(m.x0 + 4, m.y0 + 4), C(m.x0 + 4, m.y0), C(m.x0, m.y0)], [1, 1, 1, a], { g: true, tex: T(url), grp: grp, tag: "mos" });
    }
    function padQuad(m, url, a, r, grp) {
      var q = [[r[0], r[3]], [r[1], r[3]], [r[1], r[2]], [r[0], r[2]]];
      return S.quad(q.map(function (p) { return [p[0], 0, p[1]]; }), [1, 1, 1, a], { g: true, tex: T(url), grp: grp, uv: q.map(function (p) { return uvOf(m, p[0], p[1]); }), tag: "mos" });
    }
    function poly(pts, w, y, c, grp) { for (var i = 0; i < pts.length - 1; i++) S.strip(pts[i], pts[i + 1], w, y, c, { grp: grp }); }
    function lab(p, t, c, pr, grp, anchor) { labels.push({ p: p, t: t, c: c, pr: pr, grp: grp || "nha", anchor: anchor || null }); }
    function dimLine(a, b, tick, col, grp) {
      S.bar(a, b, 0.035, col, { lit: false, grp: grp });
      [a, b].forEach(function (q) { S.bar([q[0] - tick[0] * 0.35, q[1] - tick[1] * 0.35, q[2] - tick[2] * 0.35], [q[0] + tick[0] * 0.35, q[1] + tick[1] * 0.35, q[2] + tick[2] * 0.35], 0.03, col, { lit: false, grp: grp }); });
    }
    /* địa hình minh họa (không gắn số liệu) */
    var PAD = [-48, 26, -26, 30];
    function padDist(x, z) { var dx = Math.max(PAD[0] - x, 0, x - PAD[1]), dz = Math.max(PAD[2] - z, 0, z - PAD[3]); return Math.hypot(dx, dz); }
    function riverZ(x) { return 52 + 7 * Math.sin(x / 48); }
    function terrF(sc) {
      if (sc === "doi") return function (x, z) { var raw = 0.22 * (z - 8) + 9 * Math.sin(x / 70 + 0.6) * Math.cos(z / 90) + 5 * Math.sin((x + z) / 45) + 3 * Math.cos((x - 2 * z) / 33); return raw * smooth(0, 16, padDist(x, z)); };
      if (sc === "song") return function (x, z) { var d = Math.abs(z - riverZ(x)); if (d < 15) return -3.2 * Math.pow(1 - Math.pow(d / 15, 2), 0.6); return 0.18 * Math.sin(x / 23) * Math.cos(z / 31) * smooth(0, 10, padDist(x, z)); };
      return null;
    }
    function build() {
      S.clear(); labels = [];
      th = o.goc * Math.PI / 180; sn = Math.sin(th); cs = Math.cos(th);
      W = o.ngang; Dd = o.dai; var FH = o.caoTang, N = o.tang; H = N * FH; dLg = Math.min(o.dtLg / W, Dd * 0.6);
      var x0 = -W / 2, x1 = W / 2, f = LY.dc ? terrF(LY.sc) : null, m17 = MOSMETA[17], m19 = MOSMETA[19];
      var G17 = "./assets/gnha-tile-mosaic-z17.jpg", G19 = "./assets/gnha-tile-mosaic-z19.jpg", V17 = "./assets/sat-mosaic-z17.jpg", V19 = "./assets/sat-mosaic-z19.jpg?v=z20";
      /* NỀN: bản đồ Gnhà (bắt buộc) + giao thoa vệ tinh hiện trạng thật */
      if (!f) {
        S.plane(-2500, -2500, 2500, 2500, 0, hex("#E9E4DC"), "ground", { grp: "nen" });
        mosQuad(m17, G17, 1, "nen"); mosQuad(m17, V17, LY.vt, "vt"); mosQuad(m19, G19, 1, "nen"); mosQuad(m19, V19, LY.vt, "vt");
      } else {
        var uvf17 = function (x, z) { return uvOf(m17, x, z); };
        S.terrain(f, 300, 110, T(G17), { cx: -10, cz: 5, uv: uvf17, c: [1, 1, 1, 1] });
        var tv = S.terrain(f, 300, 110, T(V17), { cx: -10, cz: 5, uv: uvf17, c: [1, 1, 1, LY.vt] }); tv.grp = "vt";
        padQuad(m19, G19, 1, PAD, "nen"); padQuad(m19, V19, LY.vt, PAD, "vt");
        if (LY.sc === "song") {
          if (!waterTex) { var wc = document.createElement("canvas"); wc.width = wc.height = 256; var x2 = wc.getContext("2d"), gr = x2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#2B7BB9"); gr.addColorStop(1, "#1E5F94"); x2.fillStyle = gr; x2.fillRect(0, 0, 256, 256); x2.strokeStyle = "rgba(255,255,255,.35)"; x2.lineWidth = 2; for (var k = 0; k < 14; k++) { x2.beginPath(); for (var xx = 0; xx <= 256; xx += 8) { var yy = k * 19 + 6 * Math.sin((xx / 256) * Math.PI * 4 + k); if (xx) x2.lineTo(xx, yy); else x2.moveTo(xx, yy); } x2.stroke(); } waterTex = S.canvasTex(wc, true); }
          var wm = S.plane(-310, 20, 290, 85, -0.6, [1, 1, 1, 0.86], "water", { g: false, tex: waterTex, uv: [[0, 24], [24, 24], [24, 0], [0, 0]], grp: "dh" }); wm.scr = function (t) { return [t * 0.000018, t * 0.00005]; };
          [-15.3, 15.3].forEach(function (sg) { var pts = []; for (var xx = -300; xx <= 290; xx += 10) pts.push([xx, 0.05, riverZ(xx) + sg]); for (var i = 0; i < pts.length - 1; i++) S.bar(pts[i], pts[i + 1], 0.32, hex("#9CA3AF"), { grp: "dh" }); });
          lab([-20, 0.5, riverZ(-20)], "🌊 Minh họa mặt nước sông/kênh · bờ kè", "w", 4, "dh");
        } else lab([-60, f(-60, 90) + 2, 90], "⛰️ Minh họa sườn đồi · taluy san nền", "w", 4, "dh");
      }
      /* LỚP 1 · QUY HOẠCH của chính thửa (đất ở / đất giao thông) */
      if (dLg > 0.001) S.plane(x0, 0, x1, dLg, 0, hex("#FFAA32", 0.62), "qhgt", { grp: "qh" });
      S.plane(x0, dLg, x1, Dd, 0, hex("#FFD0FF", 0.7), "qhodt", { grp: "qh" });
      /* LỚP 2 · ĐƯỜNG VÀO + LỘ GIỚI + CHỈ GIỚI */
      var ts = GEO.truongSa.map(function (q) { return g2s(q[0], q[1]); }), hr = GEO.hem.map(function (q) { return g2s(q[0], q[1]); });
      poly(ts, 10, 0, hex("#1F2937", 0.62), "lg"); poly(ts, 0.25, 0, hex("#FACC15", 0.95), "lg");
      poly(hr, o.hem, 0, hex("#334155", 0.72), "hem");
      poly(hr, 0.55, 0, hex("#FB923C", 0.95), "hem");
      for (var i = 0; i < hr.length - 1; i++) { var a = hr[i], b = hr[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
        for (var s = 3; s < L - 1; s += 5) { var c0 = [a[0] + ux * s, a[1] + uz * s]; S.tri([c0[0] + ux * 1.1, c0[1] + uz * 1.1], [c0[0] - uz * 0.75, c0[1] + ux * 0.75], [c0[0] + uz * 0.75, c0[1] - ux * 0.75], 0, hex("#FFF7ED", 0.95), { grp: "hem", tag: "glow" }); } }
      /* Viền ranh thửa mảnh để định vị (giữ lại khi ẩn khối nhà 3D) */
      [[[x0, 0], [x1, 0]], [[x1, 0], [x1, Dd]], [[x1, Dd], [x0, Dd]], [[x0, Dd], [x0, 0]]].forEach(function (e) { S.strip(e[0], e[1], 0.3, 0.05, hex("#FB4114", 1), { grp: "ranh" }); });
      if (dLg > 0.001) {
        S.plane(x0, 0, x1, dLg, 0, hex("#EF4444", 0.45), "lgfloor", { grp: "lg" });
        for (var k2 = -W - 2; k2 < dLg + W + 2; k2 += 0.42) { var bb = k2 - x0 - W, xa = Math.max(x0, -bb), xb = Math.min(x1, dLg - bb); if (xa < xb) S.strip([xa, xa + bb], [xb, xb + bb], 0.07, 0, hex("#7F1D1D", 0.85), { grp: "lg" }); }
        for (var xd = x0 - 1.2; xd < x1 + 1.2; xd += 0.5) S.strip([xd, dLg], [Math.min(xd + 0.3, x1 + 1.2), dLg], 0.1, 0, hex("#DC2626", 1), { grp: "lg" });
        S.quad([[x0, 0.02, dLg], [x1, 0.02, dLg], [x1, 0.9, dLg], [x0, 0.9, dLg]], hex("#EF4444", 0.35), { n: [0, 0, -1], grp: "lg" });
      }
      S.plane(x0, dLg, x1, Dd, 0, hex("#16A34A", 0.38), "safe", { grp: "lg" });
      var ent = hr[0], mid = hr[Math.max(0, Math.floor(hr.length / 2) - 0)];
      lab([ts[Math.max(0, Math.floor(ts.length / 2) - 1)][0], 0.4, ts[Math.max(0, Math.floor(ts.length / 2) - 1)][1]], "🛣️ Đường " + esc(o.duong), "m", 0, "lg");
      (function () { var a = ts[Math.max(0, Math.floor(ts.length / 2) - 4)]; if (a) lab([a[0], 0.3, a[1]], "Đường " + esc(o.duong) + " (đường chính)", "m", 3, "lg"); })();
      lab([ent[0], 0.6, ent[1]], "📍 Đầu Hẻm 1046 " + esc(o.duong), "c", 1, "lg");
      /* Lộ giới hẻm quy hoạch 5 m: 2 nét đứt dọc hẻm (dữ liệu quy hoạch mẫu Gnhà của thửa) */
      (function () { var LGH = 5; for (var i = 0; i < hr.length - 1; i++) { var a = hr[i], b = hr[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz * LGH / 2, nz = ux * LGH / 2;
        for (var s2 = 0; s2 < L; s2 += 1.6) { var e2 = Math.min(L, s2 + 0.9); [1, -1].forEach(function (sg) { S.strip([a[0] + ux * s2 + nx * sg, a[1] + uz * s2 + nz * sg], [a[0] + ux * e2 + nx * sg, a[1] + uz * e2 + nz * sg], 0.16, 0.06, hex("#DC2626", 1), { grp: "hem" }); }); } }
        var q = hr[Math.min(1, hr.length - 1)]; if (0) lab([(ent[0] * 0.3 + q[0] * 0.7), 0.5, (ent[1] * 0.3 + q[1] * 0.7)], "┆ Lộ giới hẻm quy hoạch <b>5 m</b> · dữ liệu quy hoạch mẫu Gnhà", "r2", 2, "lg");
        var nm = [ent[0] * 0.55 + q[0] * 0.45, ent[1] * 0.55 + q[1] * 0.45]; S.strip([nm[0] - 1.2, nm[1] - 1.2], [nm[0] + 1.2, nm[1] + 1.2], 0.9, 0.07, hex("#F59E0B", 0.95), { grp: "hem" });
        if (0) lab([nm[0], 0.6, nm[1]], "⚠️ Khúc hẹp nhất <b>1,69 m</b> · vị trí minh họa, chờ đo thực địa", "c", 2, "lg");
        var fr = hr[hr.length - 1]; if (0) lab([fr[0], 0.5, fr[1]], "Hẻm hiện hữu trước nhà <b>" + fmt(o.hem) + " m</b>", "n", 1, "lg");
        lab([0, H + 2.4, Dd / 2], "📍 " + (o.diaChi ? esc(o.diaChi) : "Vị trí BĐS") + (o.name ? " · " + esc(o.name) : "") + " · tâm ranh thửa", "o", 1, "ranh"); })();
      lab([(ent[0] + hr[hr.length - 1][0]) / 2, 0.5, (ent[1] + hr[hr.length - 1][1]) / 2], "🚶 Từ đầu đường vào tới BĐS <b>" + fmt2(o.cachMt) + " m</b> · hẻm " + fmt(o.hem) + " m · đường " + esc(o.duong), "n", 1, "lg");
      if (dLg > 0.001) { lab([x1 + 0.4, 0.8, dLg / 2], "🟥 Lộ giới <b>" + fmt2(o.dtLg) + " m²</b>", "r", 1, "lg"); lab([x0 - 1.3, 0.3, dLg], "Chỉ giới XD · lùi " + fmt2(dLg) + " m", "r2", 5, "lg"); }
      else lab([x1 + 0.4, 0.8, 0.5], "Không dính lộ giới (theo dữ liệu Gnhà)", "g", 2, "lg");
      lab([0, 0.3, dLg + (Dd - dLg) * 0.55], "🟩 Đất ở an toàn <b>" + fmt2(o.dtAn) + " m²</b>", "g", 1, "lg");
      /* LỚP 6 · RANH THỬA + KHỐI NHÀ THEO SỐ ĐO SỔ */
      [[[x0, 0], [x1, 0]], [[x1, 0], [x1, Dd]], [[x1, Dd], [x0, Dd]], [[x0, Dd], [x0, 0]]].forEach(function (e) { S.strip(e[0], e[1], 0.2, 0, hex("#0F2744", 1), { grp: "nha" }); S.strip(e[0], e[1], 0.08, 0, hex("#FFFFFF", 1), { grp: "nha" }); });
      var zf = dLg > 0.001 ? dLg + 0.06 : 0.12, zLim = dLg > 0.001 ? dLg + 0.01 : -1e9, zb = Math.min(Dd - 0.08, zf + Math.max(3, o.dtXd / W)), wall = ["#F5F1EA", "#F1ECE3"], glass = hex("#24476B");
      var tex = o.anhThat && o.facade ? T(o.facade) : null;
      for (var fl = 0; fl < N; fl++) {
        var y0 = fl * FH, y1 = (fl + 1) * FH;
        S.box(x0 + 0.04, y0 + 0.18, zf, x1 - 0.04, y1, zb, hex(wall[fl % 2]), { shadow: true, grp: "nha", tag: "house" });
        S.box(x0 - 0.03, y0, Math.max(zf - 0.06, zLim), x1 + 0.03, y0 + 0.18, zb + 0.03, hex(fl ? "#CBD5E1" : "#94A3B8"), { shadow: false, grp: "nha" });
        var nwin = Math.max(1, Math.floor((zb - zf) / 3.2));
        for (var wi = 0; wi < nwin; wi++) { var zc = zf + (wi + 0.5) * (zb - zf) / nwin; [x0 + 0.02, x1 - 0.02].forEach(function (xs, si) { var xo = si ? xs + 0.03 : xs - 0.03; S.quad([[xo, y0 + 0.9, zc - 0.6], [xo, y0 + 0.9, zc + 0.6], [xo, y1 - 0.7, zc + 0.6], [xo, y1 - 0.7, zc - 0.6]], glass, { n: [si ? 1 : -1, 0, 0], lit: true, grp: "nha" }); }); }
        S.quad([[x0 + 0.5, y0 + 0.9, zb + 0.03], [x1 - 0.5, y0 + 0.9, zb + 0.03], [x1 - 0.5, y1 - 0.7, zb + 0.03], [x0 + 0.5, y1 - 0.7, zb + 0.03]], glass, { n: [0, 0, 1], lit: true, grp: "nha" });
        if (!tex) {
          if (fl === 0) S.quad([[x0 + 0.5, 0.2, zf - 0.02], [x1 - 0.5, 0.2, zf - 0.02], [x1 - 0.5, FH - 0.5, zf - 0.02], [x0 + 0.5, FH - 0.5, zf - 0.02]], hex("#374151"), { n: [0, 0, -1], lit: true, grp: "nha" });
          else S.quad([[x0 + 0.45, y0 + 0.5, zf - 0.02], [x1 - 0.45, y0 + 0.5, zf - 0.02], [x1 - 0.45, y1 - 0.45, zf - 0.02], [x0 + 0.45, y1 - 0.45, zf - 0.02]], glass, { n: [0, 0, -1], lit: true, grp: "nha" });
        }
        if (fl > 0 && zf - Math.max(zf - 0.95, zLim) > 0.25) { S.box(x0 + 0.12, y0 - 0.02, Math.max(zf - 0.95, zLim), x1 - 0.12, y0 + 0.14, zf, hex("#E2E8F0"), { shadow: true, grp: "nha" }); S.box(x0 + 0.12, y0 + 0.95, Math.max(zf - 0.97, zLim), x1 - 0.12, y0 + 1.05, zf - 0.9, hex("#334155"), { grp: "nha" });
          for (var rx = x0 + 0.15; rx <= x1 - 0.12; rx += 0.45) S.box(rx, y0 + 0.14, Math.max(zf - 0.96, zLim), rx + 0.04, y0 + 0.97, zf - 0.92, hex("#475569"), { grp: "nha" }); }
      }
      if (tex) S.quad([[x0 + 0.04, 0.18, zf - 0.015], [x1 - 0.04, 0.18, zf - 0.015], [x1 - 0.04, H, zf - 0.015], [x0 + 0.04, H, zf - 0.015]], [1, 1, 1, 1], { n: [0, 0, -1], lit: true, tex: tex, uv: [[0.08, 1], [0.92, 1], [0.92, 0], [0.08, 0]], grp: "nha" });
      S.box(x0 - 0.03, H, Math.max(zf - 0.08, zLim), x1 + 0.03, H + 0.95, zf + 0.1, hex("#FD6D41"), { shadow: true, grp: "nha" });
      S.box(x0 - 0.03, H, zf, x1 + 0.03, H + 0.12, zb + 0.03, hex("#94A3B8"), { grp: "nha" });
      if (N >= 2) S.box(x0 + 0.35, H, Math.max(zf + 1, zb - 3.8), x1 - 0.35, H + 2.6, zb - 0.4, hex("#E8E2D6"), { shadow: true, grp: "nha" });
      if (dLg > 0.001) S.box(x0 - 0.07, 0.02, -0.07, x1 + 0.07, 0.16, dLg, hex("#EF4444", 0.22), { lit: false, tag: "lg", grp: "lg" });
      /* đường gióng kích thước */
      var nav = hex("#0F2744"), org = hex("#EA580C");
      dimLine([x0, 0.08, Dd + 0.9], [x1, 0.08, Dd + 0.9], [0, 0, 1], nav, "nha");
      dimLine([x1 + 0.9, 0.08, 0], [x1 + 0.9, 0.08, Dd], [1, 0, 0], nav, "nha");
      S.bar([x0 - 0.75, 0, -0.3], [x0 - 0.75, H, -0.3], 0.04, org, { lit: false, grp: "nha" });
      for (var tk = 0; tk <= N; tk++) S.bar([x0 - 1.05, tk * FH, -0.3], [x0 - 0.45, tk * FH, -0.3], 0.03, org, { lit: false, grp: "nha" });
      var hA = hr[hr.length - 1], hB = hr[hr.length - 2], hdx = hB[0] - hA[0], hdz = hB[1] - hA[1], hl = Math.hypot(hdx, hdz) || 1, pnx = -hdz / hl * o.hem / 2, pnz = hdx / hl * o.hem / 2, hc = [hA[0] + hdx / hl * 1.5, hA[1] + hdz / hl * 1.5];
      dimLine([hc[0] - pnx, 0.12, hc[1] - pnz], [hc[0] + pnx, 0.12, hc[1] + pnz], [hdx / hl, 0, hdz / hl], hex("#FFFFFF"), "lg");
      /* 3 thước đo NGANG cắt ngang lòng hẻm (28/12 15:36): khúc nhỏ nhất · hiện hữu trước nhà · lộ giới hẻm quy hoạch 5 m */
      (function () {
        if (hr.length < 2) return; var RG = "ranh", aspR = (cv.clientWidth || 600) / (cv.clientHeight || 400), mob = aspR < 0.95;
        var P = hr.slice().reverse(), cum = [0]; for (var i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
        function at(d) { for (var i = 1; i < P.length; i++) { if (d <= cum[i] || i === P.length - 1) { var L = cum[i] - cum[i - 1] || 1, t = Math.max(0, Math.min(1, (d - cum[i - 1]) / L)), ux = (P[i][0] - P[i - 1][0]) / L, uz = (P[i][1] - P[i - 1][1]) / L; return { c: [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t], u: [ux, uz], n: [-uz, ux] }; } } }
        function head(tip, dir, col) { var L = 0.62, Wd = 0.26, bx = tip[0] - dir[0] * L, bz = tip[1] - dir[1] * L; S.tri([tip[0], tip[1]], [bx - dir[1] * Wd, bz + dir[0] * Wd], [bx + dir[1] * Wd, bz - dir[0] * Wd], 0.2, col, { grp: RG }); }
        function ruler(d, w, col, ext) {
          var q = at(d), nx = q.n[0], nz = q.n[1], hw = w / 2 + (ext || 0);
          var a = [q.c[0] - nx * hw, q.c[1] - nz * hw], b = [q.c[0] + nx * hw, q.c[1] + nz * hw];
          S.strip(a, b, 0.42, 0.18, hex("#FFFFFF", 0.95), { grp: RG });
          S.strip([q.c[0] - nx * w / 2, q.c[1] - nz * w / 2], [q.c[0] + nx * w / 2, q.c[1] + nz * w / 2], 0.26, 0.19, col, { grp: RG });
          head([q.c[0] - nx * w / 2, q.c[1] - nz * w / 2], [-nx, -nz], col); head([q.c[0] + nx * w / 2, q.c[1] + nz * w / 2], [nx, nz], col);
          [1, -1].forEach(function (sg) { var e = [q.c[0] + nx * sg * w / 2, q.c[1] + nz * sg * w / 2]; S.strip([e[0] - q.u[0] * 0.45, e[1] - q.u[1] * 0.45], [e[0] + q.u[0] * 0.45, e[1] + q.u[1] * 0.45], 0.1, 0.19, col, { grp: RG }); });
          return q;
        }
        var dF = Math.max(1.2, Math.hypot(hA[0], hA[1]) + 0.4);
        function side(q, sg, m, along) { return [q.c[0] + q.n[0] * sg * m + q.u[0] * (along || 0), 0.5, q.c[1] + q.n[1] * sg * m + q.u[1] * (along || 0)]; }
        var q1 = ruler(dF, o.hem, hex("#0F2744"));
        lab(side(q1, -1, 18, 0), "↔ <b>" + fmt(o.hem) + " m</b> · hẻm hiện hữu trước nhà", "ms1", -5, RG, [q1.c[0], 0.35, q1.c[1]]);
        var q3 = ruler(dF + (mob ? 3.8 : 4.8), 5, hex("#DC2626"));
        lab(side(q3, 1, 18, 0), "↔ <b>5 m</b> · lộ giới hẻm quy hoạch<small>┆ 2 nét đứt biên mở hẻm</small>", "ms3", -4, RG, [q3.c[0], 0.35, q3.c[1]]);
        var q2 = ruler(dF + (mob ? 7.4 : 9.0), 1.69, hex("#D97706"));
        lab(side(q2, -1, 24, 0), "↔ <b>1,69 m</b> · khúc hẻm nhỏ nhất<small>vị trí minh họa, chờ đo thực địa</small>", "ms2", -6, RG, [q2.c[0], 0.35, q2.c[1]]);
      })();
      lab([0, 0.4, Dd + 1.7], "<b>" + fmt2(W) + " m × " + fmt2(Dd) + " m = " + fmt2(o.dtSo) + " m²</b>", "o", 1, "nha");
      lab([x1 + 0.9, 0.3, Dd * 0.5], "Dài " + fmt2(Dd) + " m", "d", 4, "nha");
      lab([x0 - 0.75, H + 1.0, -0.3], "<b>" + N + " tầng</b> · cao " + fmt1(H) + " m", "o", 1, "nha");
      for (var tl = 0; tl < N; tl++) lab([x0 - 0.75, (tl + 0.5) * FH, -0.3], "T" + (tl + 1), "t", 6, "nha");
      /* la bàn 3D trên mặt đất + hướng mặt tiền */
      var nv = g2s(0, 1), base = [x1 + 3.4, Dd + 2.6];
      S.strip(base, [base[0] + nv[0] * 2.4, base[1] + nv[1] * 2.4], 0.22, 0, hex("#DC2626"), { grp: "nha" });
      S.tri([base[0] + nv[0] * 3.4, base[1] + nv[1] * 3.4], [base[0] + nv[0] * 2.3 - nv[1] * 0.6, base[1] + nv[1] * 2.3 + nv[0] * 0.6], [base[0] + nv[0] * 2.3 + nv[1] * 0.6, base[1] + nv[1] * 2.3 - nv[0] * 0.6], 0, hex("#DC2626"), { grp: "nha" });
      lab([base[0] + nv[0] * 3.9, 0.3, base[1] + nv[1] * 3.9], "B", "b", 3, "nha");
      S.strip([0, -0.5], [0, -2.6], 0.3, 0, hex("#F97316"), { grp: "nha" }); S.tri([0, -3.5], [-0.6, -2.5], [0.6, -2.5], 0, hex("#F97316"), { grp: "nha" });
      lab([0, 0.3, -3.9], "Mặt tiền hướng <b>" + o.huong + " · " + o.goc + "°</b>", "c", 2, "nha");
      /* LỚP 5 · TIỆN ÍCH (OpenStreetMap) */
      GEO.tienIch.forEach(function (t) { var q = g2s(t.e, t.n), ic = /school|kindergarten/.test(t.loai) ? "🏫" : /hospital|clinic/.test(t.loai) ? "🏥" : /park/.test(t.loai) ? "🌳" : "🛒";
        S.bar([q[0], 0, q[1]], [q[0], 9, q[1]], 0.35, hex("#0EA5E9"), { grp: "ti" }); S.box(q[0] - 0.9, 9, q[1] - 0.9, q[0] + 0.9, 10.8, q[1] + 0.9, hex("#0369A1"), { grp: "ti" });
        lab([q[0], 12, q[1]], ic + " " + esc(t.ten) + " · " + t.d + " m", "i", 7, "ti"); });
      if (GEO.kenh.length) { var kq = GEO.kenh.reduce(function (b, q) { return Math.hypot(q[0], q[1]) < Math.hypot(b[0], b[1]) ? q : b; }), kp = g2s(kq[0], kq[1]); lab([kp[0], 1, kp[1]], "🌊 Kênh Nhiêu Lộc · " + Math.round(Math.hypot(kq[0], kq[1])) + " m", "i", 6, "ti"); }
      applyLayers(); renderLabels();
    }
    function applyLayers() {
      S.meshes.forEach(function (m) {
        if (m.grp === "vt") { m.c = [m.c[0], m.c[1], m.c[2], LY.vt]; m.on = LY.vt > 0.01; }
        else if (m.grp && m.grp !== "nen" && m.grp !== "dh") m.on = !!LY[m.grp];
      });
      labels.forEach(function (l, i) { l.off = !(l.grp === "dh" || LY[l.grp]); });
      hud(); chips();
    }
    function renderLabels() {
      var lb = wrap.querySelector(".g3n-lbls"); lb.innerHTML = labels.map(function (l) { return '<span class="g3n-lb ' + l.c + '">' + l.t + "</span>"; }).join("");
      els = lb.children; sizes = []; for (var i = 0; i < els.length; i++) sizes.push([els[i].offsetWidth, els[i].offsetHeight]);
    }
    function hud() {
      var h = wrap.querySelector(".g3n-hud"), on = LY.dc || LY.ngap; h.hidden = !on; if (!on) return;
      h.innerHTML = '<div class="hd">' + (LY.dc ? SC[LY.sc].ic + " " + SC[LY.sc].ten + ' · <em>Minh họa hình khối địa hình trực quan</em>' : "🌧️ Cảnh báo ngập lụt") + "</div>" +
        (LY.dc ? '<div class="sc">' + Object.keys(SC).map(function (k) { return '<button type="button" data-g3sc="' + k + '" class="' + (k === LY.sc ? "on" : "") + '">' + SC[k].ic + " " + SC[k].ten + "</button>"; }).join("") + "</div>" : "") +
        '<div class="rw"><b>Độ cao nền</b><span>— ' + CHUA + "</span></div>" + '<div class="rw"><b>Độ dốc</b><span>— ' + CHUA + "</span></div>" +
        '<div class="rw"><b>Ngập lụt</b><span>— ' + CHUA + "</span></div>" + '<div class="rw"><b>Độ lún</b><span>— ' + CHUA + "</span></div>" +
        '<div class="cc">Căn cứ: ' + CC.ngap + " · TCVN 9360:2012" + "</div>";
    }
    function chips() {
      var c = wrap.querySelector(".g3n-chips");
      c.innerHTML = '<span class="chip lock" title="Lớp nền bắt buộc, luôn bật">🔒 Bản đồ Gnhà</span>' + LAYERS.filter(function (l) { return !l.lock && LY[l.k]; }).map(function (l) { return '<span class="chip"><i style="background:' + l.mau + '"></i>' + l.ten.replace(/^\d · /, "").replace(/ \(.*\)$/, "") + '<button type="button" data-g3x="' + l.k + '" aria-label="Tắt lớp">×</button></span>'; }).join("");
      var lp = wrap.querySelector('[data-pn="lop"]'); if (!lp.hidden) lopHtml();
      if (wrap.__lay) wrap.__lay();
    }
    function lopHtml() {
      var p = wrap.querySelector('[data-pn="lop"]');
      p.innerHTML = '<div class="pnh"><b>🗂️ Lớp bản đồ & 3D</b><span><button type="button" data-g3c="min" title="Thu gọn">–</button><button type="button" data-g3c="close" title="Đóng">×</button></span></div><div class="pnb">' +
        LAYERS.map(function (l) { var on = l.lock || LY[l.k];
          return '<div class="ly' + (on ? " on" : "") + '"><label><input type="checkbox" data-g3l="' + l.k + '"' + (on ? " checked" : "") + (l.lock ? " disabled" : "") + '><i style="background:' + l.mau + '"></i><b>' + l.ten + (l.lock ? " 🔒" : "") + "</b></label>" +
            '<p><span>Nguồn:</span> ' + l.src + '</p><p><span>Căn cứ:</span> ' + l.cc + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> ' + l.out + "</p></div>"; }).join("") +
        '<div class="ly on"><label><b>🛰️ Vệ tinh hiện trạng thật (Esri World Imagery) giao thoa trên Bản đồ Gnhà</b></label><input type="range" min="0" max="100" data-g3op="vt" value="' + Math.round(LY.vt * 100) + '"><p><span>Căn cứ:</span> ' + CC.toado + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> Đối chiếu hiện trạng thật quanh thửa (nhà lân cận, hẻm, kênh) trước khi đặt cọc</p></div>' +
        '<p class="mien">' + MIEN + "</p></div>";
    }
    function soHtml() {
      var p = wrap.querySelector('[data-pn="so"]');
      function f(k, t, st) { return '<label><span>' + t + '</span><input data-k="' + k + '" inputmode="decimal" value="' + String(Math.round(o[k] * 100) / 100).replace(".", ",") + '"></label>'; }
      var calc = o.ngang * o.dai, lech = calc - o.dtSo;
      p.innerHTML = '<div class="pnh"><b>📋 Thông số Sổ đỏ → dựng 3D</b><span><button type="button" data-g3c="close">×</button></span></div><div class="pnb">' +
        '<div class="pre"><button type="button" data-g3pre="mau4">Mẫu 1046/17 Trường Sa · 4 tầng</button><button type="button" data-g3pre="mau2">Mẫu thử nhà 2 tầng</button></div><div class="grid">' +
        f("ngang", "Chiều ngang (m)") + f("dai", "Chiều dài (m)") + f("dtSo", "Tổng DT thửa (m²)") + f("dtXd", "DT xây dựng (m²)") + f("dtAn", "Đất ở an toàn (m²)") + f("dtLg", "Dính lộ giới (m²)") +
        f("tang", "Số tầng") + f("caoTang", "Cao mỗi tầng (m)") + f("hem", "Hẻm rộng (m)") + f("cachMt", "Ra mặt tiền (m)") + f("goc", "Góc mặt tiền (°)") +
        '<label><span>Tên đường chính</span><input data-k="duong" value="' + esc(o.duong) + '"></label></div><input type="range" min="0" max="359" data-k="goc2" value="' + o.goc + '" aria-label="Góc xoay la bàn">' +
        '<label class="ck"><input type="checkbox" data-k="anhThat"' + (o.anhThat ? " checked" : "") + '> Áp ảnh tin đăng thật lên mặt tiền</label>' +
        '<div class="chk">Ngang × Dài = ' + fmt2(o.ngang) + " × " + fmt2(o.dai) + " = <b>" + fmt2(calc) + " m²</b> · Sổ " + fmt2(o.dtSo) + " m² · lệch " + fmt2(Math.abs(lech)) + " m² " + (Math.abs(lech) <= Math.max(0.5, o.dtSo * 0.01) ? "✅" : "⚠️") +
        "<br>Tổng chiều cao: <b>" + o.tang + " tầng × " + fmt1(o.caoTang) + " m = " + fmt1(o.tang * o.caoTang) + " m</b> · Hướng " + o.huong + " " + o.goc + "°</div>" +
        '<p><span>Căn cứ:</span> ' + CC.nha + " · " + CC.toado + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> Dựng đúng khối nhà theo sổ để gửi khách link 3D, kiểm tra trước khi đặt cọc</p><p class="mien">' + MIEN + "</p></div>";
    }
    function readSo() {
      var p = {}; [].forEach.call(wrap.querySelectorAll('[data-pn="so"] [data-k]'), function (i) { var k = i.dataset.k;
        if (k === "anhThat") p.anhThat = i.checked; else if (k === "duong") p.duong = i.value.trim() || "đường chính"; else if (k === "goc2") return;
        else { var v = parseFloat(String(i.value).replace(/\s/g, "").replace(",", ".")); if (isFinite(v)) p[k] = v; } });
      return p;
    }
    var PRE = {
      mau4: { ngang: 4.1, dai: 11.95, dtSo: 48.99, dtXd: 48.99, dtAn: 43.84, dtLg: 5.14, tang: 4, caoTang: 3.4, hem: 2.6, cachMt: 36.98, duong: "Trường Sa", goc: 315 },
      mau2: { ngang: 5, dai: 16, dtSo: 80, dtXd: 64, dtAn: 80, dtLg: 0, tang: 2, caoTang: 3.6, hem: 4, cachMt: 36.98, duong: "Trường Sa", goc: 315 }
    };
    var deb = null;
    function set(p, quiet) { o = normP(Object.assign({}, o, p)); build(); var ct = wrap.querySelector(".g3n-comp .t"); if (ct) ct.textContent = o.huong + " · " + o.goc + "°"; if (!quiet) { var sp = wrap.querySelector('[data-pn="so"]'); if (!sp.hidden) soHtml(); } if (hooks.onChange) hooks.onChange(o); updViews(); }
    function updViews() { var b = wrap.querySelector('[data-g3v="lg"]'); if (b) b.textContent = "🚧 Soi lộ giới " + fmt2(o.dtLg) + " m²"; }
    wrap.addEventListener("input", function (e) {
      var t = e.target;
      if (t.dataset.g3op === "vt") { LY.vt = t.value / 100; [].forEach.call(wrap.querySelectorAll('[data-g3op="vt"]'), function (x) { if (x !== t) x.value = t.value; }); applyLayers(); return; }
      if (t.dataset.k) { if (t.dataset.k === "goc2") { var g = wrap.querySelector('[data-pn="so"] [data-k="goc"]'); if (g) g.value = t.value; }
        clearTimeout(deb); deb = setTimeout(function () { set(readSo(), true); var c = wrap.querySelector('[data-pn="so"] .chk'); if (c) { var keep = document.activeElement; soHtml(); if (keep && keep.dataset && keep.dataset.k) { var n = wrap.querySelector('[data-pn="so"] [data-k="' + keep.dataset.k + '"]'); if (n) { n.focus(); try { var L2 = n.value.length; n.setSelectionRange(L2, L2); } catch (x) {} } } } }, 160); }
    });
    wrap.addEventListener("change", function (e) { var t = e.target; if (t.dataset.g3l) { LY[t.dataset.g3l] = t.checked; if (t.dataset.g3l === "dc") build(); else applyLayers(); lopHtml(); } else if (t.dataset.k === "anhThat") set(readSo(), true); });
    function panel(k, force) { [].forEach.call(wrap.querySelectorAll(".g3n-pn"), function (p) { var show = p.dataset.pn === k && (force != null ? force : p.hidden); p.hidden = !show; if (show) { if (k === "so") soHtml(); else lopHtml(); } }); wrap.classList.toggle("pn-open", !!wrap.querySelector(".g3n-pn:not([hidden])")); }
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest("[data-g3v],[data-g3p],[data-g3c],[data-g3x],[data-g3pre],[data-g3sc]"); if (!b) return; e.stopPropagation();
      if (b.dataset.g3v) go(b.dataset.g3v);
      else if (b.dataset.g3p) panel(b.dataset.g3p);
      else if (b.dataset.g3c) { var p = b.closest(".g3n-pn"); if (b.dataset.g3c === "min") p.classList.toggle("min"); else { p.hidden = true; wrap.classList.remove("pn-open"); } }
      else if (b.dataset.g3x) { LY[b.dataset.g3x] = false; if (b.dataset.g3x === "dc") build(); else applyLayers(); }
      else if (b.dataset.g3pre) { set(PRE[b.dataset.g3pre]); soHtml(); }
      else if (b.dataset.g3sc) { LY.sc = b.dataset.g3sc; build(); go("khu"); }
    });
    /* camera */
    var V = {}, tw = null, auto = true, focus = "tong", drag = null, pinch = null, alive = true;
    function preset(k) {
      var hx = GEO.hem.length ? g2s(GEO.hem[0][0], GEO.hem[0][1]) : [-20, 10];
      var asp = (cv.clientWidth || 1) / (cv.clientHeight || 1);
      if (k === "hanhtrinh") { var hl = Math.hypot(hx[0], hx[1]) || 1, ux = hx[0] / hl, uz = hx[1] / hl; return { yaw: Math.atan2(ux, -uz), pitch: asp < 0.9 ? 0.95 : 0.85, dist: asp < 0.9 ? 92 : 72, tx: hx[0] * 0.72, ty: 0, tz: hx[1] * 0.72 }; }
      if (asp < 0.9) {
        if (k === "duong") return { yaw: -0.45, pitch: 1.0, dist: 95, tx: hx[0] * 0.3, ty: 0, tz: hx[1] * 0.3 + 2 };
        if (k === "tong" || !k) return { yaw: -0.95, pitch: 0.78, dist: Math.max(85, H * 5.5), tx: hx[0] * 0.18, ty: H * 0.3, tz: hx[1] * 0.18 + 4 };
      }
      if (k === "lg") return { yaw: -0.5, pitch: 0.62, dist: 17, tx: 0, ty: 2.2, tz: dLg };
      if (k === "mt") return { yaw: 0.08, pitch: 0.2, dist: Math.max(15, H * 1.3), tx: 0, ty: H * 0.45, tz: 0 };
      if (k === "duong") return { yaw: -0.45, pitch: 0.95, dist: 62, tx: hx[0] * 0.45, ty: 0, tz: hx[1] * 0.45 + 2 };
      if (k === "tren") return { yaw: 0, pitch: 1.535, dist: asp < 0.9 ? 52 : 40, tx: 0, ty: 0, tz: Dd / 2 }; /* nhìn thẳng đứng, trục dài thửa dọc màn hình: thửa 4,10 × 11,95 m vuông góc, đúng tỷ lệ */
      if (k === "khu") return { yaw: V.yaw || -0.6, pitch: 0.72, dist: 230, tx: -10, ty: 0, tz: 8 };
      return { yaw: -0.95, pitch: 0.72, dist: Math.max(72, H * 4.5), tx: hx[0] * 0.5, ty: H * 0.15, tz: hx[1] * 0.5 + 2 };
    }
    function go(k) { focus = k; tw = { f: Object.assign({}, V), t: preset(k), s: performance.now() }; auto = k === "tong" || k === "khu"; [].forEach.call(wrap.querySelectorAll("[data-g3v]"), function (b) { b.classList.toggle("on", b.dataset.g3v === k); }); }
    cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, yaw: V.yaw, pitch: V.pitch }; auto = false; tw = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", function (e) { if (!drag || pinch) return; V.yaw = drag.yaw + (e.clientX - drag.x) * 0.008; V.pitch = Math.max(0.05, Math.min(1.5, drag.pitch + (e.clientY - drag.y) * 0.006)); });
    cv.addEventListener("pointerup", function () { drag = null; });
    cv.addEventListener("pointercancel", function () { drag = null; });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); V.dist = Math.max(7, Math.min(650, V.dist * (1 + e.deltaY * 0.001))); tw = null; }, { passive: false });
    cv.addEventListener("touchstart", function (e) { if (e.touches.length === 2) pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), dist: V.dist }; }, { passive: true });
    cv.addEventListener("touchmove", function (e) { if (pinch && e.touches.length === 2) { e.preventDefault(); var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); V.dist = Math.max(7, Math.min(650, pinch.dist * pinch.d / d)); } }, { passive: false });
    cv.addEventListener("touchend", function (e) { if (e.touches.length < 2) pinch = null; }, { passive: true });
    var comp = wrap.querySelector(".g3n-comp"), lastW = 0, vis = [], bandT = 0, bandB = 90;
    function frame(now) {
      if (!alive) return; if (!host.isConnected) { alive = false; return; }
      requestAnimationFrame(frame);
      if (document.hidden || !cv.offsetParent) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(cv.clientWidth * dpr), ch = Math.round(cv.clientHeight * dpr);
      if (!cw || !ch) return;
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      if (lastW !== cv.clientWidth || !bandT) { var reW = lastW && lastW !== cv.clientWidth; lastW = cv.clientWidth; if (reW && !drag && (focus === "tong" || focus === "duong")) go(focus); var gTop = wrap.closest(".g3n"), tpE = gTop && gTop.querySelector(".g3n-top"); wrap.style.setProperty("--g3top", (tpE ? tpE.offsetTop + tpE.offsetHeight + 4 : 46) + "px"); var chE = wrap.querySelector(".g3n-chips"), vtE = wrap.querySelector(".g3n-vt"); bandT = (chE && !chE.closest(".g3n-bar")) ? chE.offsetTop + chE.offsetHeight + 2 : 4; bandB = vtE ? cv.clientHeight - vtE.offsetTop + 2 : 90; sizes = []; for (var q = 0; q < els.length; q++) sizes.push([els[q].offsetWidth, els[q].offsetHeight]); }
      if (tw) { var t = Math.min(1, (now - tw.s) / 950), e = ease(t); ["yaw", "pitch", "dist", "tx", "ty", "tz"].forEach(function (k) { V[k] = tw.f[k] + (tw.t[k] - tw.f[k]) * e; }); if (t >= 1) tw = null; }
      else if (auto && !drag) V.yaw += focus === "khu" ? 0.0022 : 0.0016;
      var eye = [V.tx + V.dist * Math.sin(V.yaw) * Math.cos(V.pitch), V.ty + V.dist * Math.sin(V.pitch), V.tz - V.dist * Math.cos(V.yaw) * Math.cos(V.pitch)];
      var vp = mul(persp(0.82, cw / ch, 0.4, 4000), look(eye, [V.tx, V.ty, V.tz], [0, 1, 0]));
      var pulse = focus === "lg" ? 1.6 + 0.9 * Math.sin(now / 260) : focus === "mt" ? 0.45 : 1;
      var gl2 = 0.55 + 0.45 * Math.sin(now / 300); S.meshes.forEach(function (m) { if (m.tag === "glow") m.c = [m.c[0], m.c[1], m.c[2], 0.45 + 0.5 * gl2]; });
      S.draw(vp, pulse, now);
      var Wc = cv.clientWidth, Hc = cv.clientHeight, placed = [[0, 0, Wc, bandT], [0, Hc - bandB, Wc, Hc]], order = labels.map(function (l, i) { return i; }).sort(function (a, b) { return labels[a].pr - labels[b].pr; }); vis = [];
      for (var oi = 0; oi < order.length; oi++) { var i = order[oi], l = labels[i], el = els[i]; if (!el) continue; var s = l.off ? null : proj(vp, l.p);
        if (!s) { el.style.opacity = 0; continue; } var x = s[0] * Wc, y = s[1] * Hc, sz = sizes[i] || [80, 20], r = [x - sz[0] / 2 - 2, y - sz[1] / 2 - 2, x + sz[0] / 2 + 2, y + sz[1] / 2 + 2];
        var msL = /^ms/.test(l.c || "");
        if (msL && s) { var hw2 = sz[0] / 2 + 3, hh2 = sz[1] / 2 + 3; if (x < hw2) x = hw2; if (x > Wc - hw2) x = Wc - hw2; if (y < bandT + hh2) y = bandT + hh2; if (y > Hc - bandB - hh2) y = Hc - bandB - hh2; r = [x - sz[0] / 2 - 2, y - sz[1] / 2 - 2, x + sz[0] / 2 + 2, y + sz[1] / 2 + 2]; }
        var bad = r[0] < 0 || r[1] < 0 || r[2] > Wc || r[3] > Hc; for (var pi = 0; !bad && pi < placed.length; pi++) { var P2 = placed[pi]; if (r[0] < P2[2] && r[2] > P2[0] && r[1] < P2[3] && r[3] > P2[1]) bad = true; }
        if (msL && bad && s) { var cand = [[0, -(sz[1] + 5)], [0, sz[1] + 5], [-(sz[0] * 0.55 + 6), 0], [sz[0] * 0.55 + 6, 0], [-(sz[0] * 0.55 + 6), -(sz[1] + 5)], [sz[0] * 0.55 + 6, sz[1] + 5], [0, -1.7 * (sz[1] + 5)], [0, 1.7 * (sz[1] + 5)]]; for (var ci = 0; ci < cand.length && bad; ci++) { var cx2 = x + cand[ci][0], cy2 = y + cand[ci][1], r2 = [cx2 - sz[0] / 2 - 2, cy2 - sz[1] / 2 - 2, cx2 + sz[0] / 2 + 2, cy2 + sz[1] / 2 + 2]; if (r2[0] < 0 || r2[1] < bandT || r2[2] > Wc || r2[3] > Hc - bandB + 20) continue; var hit = false; for (var pj = 0; pj < placed.length; pj++) { var P3 = placed[pj]; if (r2[0] < P3[2] && r2[2] > P3[0] && r2[1] < P3[3] && r2[3] > P3[1]) { hit = true; break; } } if (!hit) { x = cx2; y = cy2; r = r2; bad = false; } } if (bad) bad = false; }
        if (msL && l.anchor) {
          var anc = proj(vp, l.anchor);
          if (anc) {
            var ax = anc[0] * Wc, ay = anc[1] * Hc;
            var sideSign = l.c === "ms3" ? 1 : -1;
            var gap = Math.max(118, sz[0] * 0.72 + 78);
            x = ax + sideSign * gap;
            y = ay + (l.c === "ms2" ? 28 : l.c === "ms1" ? 46 : 64);
            var hw3 = sz[0] / 2 + 6, hh3 = sz[1] / 2 + 6;
            if (x < hw3 || x > Wc - hw3) { sideSign = -sideSign; x = ax + sideSign * gap; }
            if (x < hw3) x = hw3; if (x > Wc - hw3) x = Wc - hw3;
            if (y < bandT + hh3) y = bandT + hh3; if (y > Hc - bandB - hh3) y = Hc - bandB - hh3;
            r = [x - sz[0] / 2 - 2, y - sz[1] / 2 - 2, x + sz[0] / 2 + 2, y + sz[1] / 2 + 2];
            bad = false;
            l._ax = ax; l._ay = ay; l._lx = x; l._ly = y;
          }
        }
        if (bad) { el.style.opacity = 0; continue; } placed.push(r); vis.push(el.textContent); el.style.opacity = 1; el.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)"; }
      (function () {
        var pair = {};
        labels.forEach(function (l, i) {
          if ((l.c === "ms1" || l.c === "ms2") && els[i] && els[i].style.opacity !== "0" && l._lx != null) pair[l.c] = { l: l, el: els[i], sz: sizes[i] || [120, 32] };
        });
        if (!pair.ms1 || !pair.ms2) return;
        var a = pair.ms1, b = pair.ms2;
        if (Math.abs(a.l._lx - b.l._lx) > 90) return;
        var gap = 10, leftX = Math.min(a.l._lx, b.l._lx);
        var h1 = a.sz[1], h2 = b.sz[1];
        var midY = (a.l._ly + b.l._ly) / 2;
        var y1 = midY - (h2 + gap) / 2;
        var y2 = y1 + h1 / 2 + gap + h2 / 2;
        if (y1 - h1 / 2 < bandT + 4) { var d = bandT + 4 - (y1 - h1 / 2); y1 += d; y2 += d; }
        if (y2 + h2 / 2 > Hc - bandB - 4) { var d2 = (y2 + h2 / 2) - (Hc - bandB - 4); y1 -= d2; y2 -= d2; }
        var hw = Math.max(a.sz[0], b.sz[0]) / 2 + 6;
        if (leftX < hw) leftX = hw;
        a.l._lx = leftX; a.l._ly = y1; b.l._lx = leftX; b.l._ly = y2;
        a.el.style.transform = "translate(" + leftX + "px," + y1 + "px) translate(-50%,-50%)";
        b.el.style.transform = "translate(" + leftX + "px," + y2 + "px) translate(-50%,-50%)";
      })();
      drawLeaders();
      var c0 = proj(vp, [0, 0, Dd / 2]), nv = g2s(0, 1), c1 = proj(vp, [nv[0] * 5, 0, Dd / 2 + nv[1] * 5]);
      if (c0 && c1) { var ang = Math.atan2((c1[0] - c0[0]) * Wc, -(c1[1] - c0[1]) * Hc) * 180 / Math.PI; comp.firstChild.style.transform = "rotate(" + ang + "deg)"; comp.__ang = ang; }
    }
    function drawLeaders() {
      var hostL = wrap.querySelector(".g3n-lbls"); if (!hostL) return;
      var svg = wrap.querySelector(".g3n-leaders");
      if (!svg) {
        svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "g3n-leaders");
        svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:2";
        hostL.parentNode.insertBefore(svg, hostL);
      }
      var bits = [];
      labels.forEach(function (l, i) {
        if (!l.anchor || l._ax == null) return;
        var el = els[i]; if (!el || el.style.opacity === "0") return;
        bits.push('<line x1="' + l._lx + '" y1="' + l._ly + '" x2="' + l._ax + '" y2="' + l._ay + '" stroke="#F97316" stroke-width="2.2" stroke-linecap="round" opacity="0.95"/>');
        bits.push('<circle cx="' + l._ax + '" cy="' + l._ay + '" r="4.2" fill="#FFF7ED" stroke="#EA580C" stroke-width="2"/>');
        bits.push('<circle cx="' + l._ax + '" cy="' + l._ay + '" r="7.5" fill="none" stroke="#FDBA74" stroke-width="1.2" opacity="0.8"/>');
      });
      svg.innerHTML = bits.join("");
    }
    function footHtml() { wrap.querySelector(".g3n-foot div").innerHTML = "<p><b>Căn cứ pháp lý:</b> 3D khối nhà & diện tích/lộ giới: " + CC.nha + " · Tọa độ & bản đồ nền/đo vẽ: " + CC.toado + " · Ngập lụt/độ cao/độ lún: " + CC.ngap + " · TCVN 9360:2012" + ".</p><p><b>Nguồn dữ liệu:</b> Dữ liệu Gnhà của thửa (" + esc(o.diaChi) + ", " + esc(o.name) + ") · Bản đồ Gnhà tiles.gnha.vn/79 · Vệ tinh Esri World Imagery · Đường, tiện ích OpenStreetMap · Độ cao nền, ngập lụt, độ lún: " + CHUA + ".</p><p><b>Đầu ra công việc thực tế:</b> kiểm tra ranh thửa + lộ giới + đường hẻm + 3D để ra quyết định mua/đặt cọc an toàn · gửi link 3D chốt khách · đối chiếu ranh lập hồ sơ đo vẽ · duyệt tín dụng · xuất Chứng thư thẩm định giá.</p><p class='mien'>" + MIEN + "</p>"; }
    build(); footHtml(); updViews(); setTimeout(function () { lastW = 0; }, 50);
    wrap.querySelector(".g3n-comp .t").textContent = o.huong + " · " + o.goc + "°";
    V = Object.assign({}, preset("hanhtrinh")); focus = "hanhtrinh"; auto = false; requestAnimationFrame(frame);
    var api = { go: go, set: function (p) { set(p); wrap.querySelector(".g3n-comp .t").textContent = o.huong + " · " + o.goc + "°"; }, stop: function () { alive = false; }, setAuto: function (v) { auto = v; }, get auto() { return auto; }, canvas: cv,
      layer: function (k, v) { if (k === "vt") LY.vt = v; else LY[k] = v; if (k === "dc" || k === "sc") build(); else applyLayers(); },
      state: function () { return { params: o, H: H, dLg: dLg, floors: o.tang, layers: Object.assign({}, LY), visibleLabels: vis.slice(), compass: { deg: o.goc, text: wrap.querySelector(".g3n-comp .t").textContent, rot: comp.__ang }, meshes: S.meshes.length, texLoaded: Object.keys(TX).length }; } };
    var oset = api.set; host.__g3 = api; window.GNHA3D_LAST = api;
    return api;
  }
  /* ---------- Chế độ 2: Tham quan 3D từ bộ ảnh thật ---------- */
  function tourView(host, photos, o) {
    o = o || {};
    var wrap = document.createElement("div"); wrap.className = "g3n-tour";
    wrap.innerHTML = '<div class="g3n-stage"><div class="g3n-scene"></div></div><div class="g3n-spots">' + photos.map(function (p, i) { return '<button type="button" data-g3s="' + i + '" class="' + (i ? "" : "on") + '"><img src="' + p.src + '" alt=""><span>' + p.label + "</span></button>"; }).join("") + '</div><div class="g3n-cap"></div>';
    host.appendChild(wrap);
    var scene = wrap.querySelector(".g3n-scene"), cap = wrap.querySelector(".g3n-cap"), cur = -1, timer = null, tilt = { x: 0, y: 0, tx: 0, ty: 0 }, alive = true, layer = null, drift = 0;
    function mk(i) {
      var d = document.createElement("div"); d.className = "g3n-layer";
      d.innerHTML = '<img class="bg" src="' + photos[i].src + '" alt=""><img class="mid" src="' + photos[i].src + '" alt="' + photos[i].label + '"><img class="fg" src="' + photos[i].src + '" alt="">';
      return d;
    }
    function show(i, dir) {
      if (i === cur) return; var old = layer; cur = i; layer = mk(i); drift = 0;
      layer.classList.add("in"); scene.appendChild(layer);
      requestAnimationFrame(function () { requestAnimationFrame(function () { layer.classList.remove("in"); }); });
      if (old) { old.classList.add("out"); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 1100); }
      cap.innerHTML = "<b>" + (i + 1) + "/" + photos.length + " · " + photos[i].label + "</b><small>Chiều sâu 3D từ ảnh thật · kéo / nghiêng máy để nhìn quanh</small>";
      [].forEach.call(wrap.querySelectorAll("[data-g3s]"), function (b) { b.classList.toggle("on", +b.dataset.g3s === i); });
    }
    wrap.addEventListener("click", function (e) { var b = e.target.closest("[data-g3s]"); if (b) { e.stopPropagation(); play(false); show(+b.dataset.g3s); } });
    var st = wrap.querySelector(".g3n-stage"), pd = null;
    st.addEventListener("pointermove", function (e) { var r = st.getBoundingClientRect(); if (pd) { tilt.tx = Math.max(-1, Math.min(1, pd.x + (e.clientX - pd.cx) / r.width * 2.4)); tilt.ty = Math.max(-1, Math.min(1, pd.y + (e.clientY - pd.cy) / r.height * 2.4)); } else if (e.pointerType === "mouse") { tilt.tx = (e.clientX - r.left) / r.width * 2 - 1; tilt.ty = (e.clientY - r.top) / r.height * 2 - 1; } });
    st.addEventListener("pointerdown", function (e) { pd = { cx: e.clientX, cy: e.clientY, x: tilt.tx, y: tilt.ty }; play(false); try { st.setPointerCapture(e.pointerId); } catch (x) {} });
    st.addEventListener("pointerup", function () { pd = null; });
    st.addEventListener("pointercancel", function () { pd = null; });
    window.addEventListener("deviceorientation", function (e) { if (e.gamma == null || pd) return; tilt.tx = Math.max(-1, Math.min(1, e.gamma / 25)); tilt.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); });
    function loop(now) {
      if (!alive) return; if (!host.isConnected) { alive = false; play(false); return; }
      requestAnimationFrame(loop);
      tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08; drift += 0.0009;
      if (!layer) return;
      var z = Math.min(drift, 0.12), sx = Math.sin(now / 2600) * 0.35;
      var bg = layer.children[0], mid = layer.children[1], fg = layer.children[2];
      bg.style.transform = "translate3d(" + (-(tilt.x + sx) * 10) + "px," + (-tilt.y * 8) + "px,-220px) scale(" + (1.5 + z) + ")";
      mid.style.transform = "translate3d(" + (-(tilt.x + sx) * 22) + "px," + (-tilt.y * 16) + "px,0) rotateY(" + ((tilt.x + sx) * 7) + "deg) rotateX(" + (-tilt.y * 5) + "deg) scale(" + (1.06 + z) + ")";
      fg.style.transform = "translate3d(" + (-(tilt.x + sx) * 40) + "px," + (-tilt.y * 28) + "px,90px) scale(" + (1.12 + z * 1.3) + ")";
    }
    requestAnimationFrame(loop);
    function play(on) { clearInterval(timer); timer = null; if (on) timer = setInterval(function () { show((cur + 1) % photos.length); }, 3800); if (o.onPlay) o.onPlay(!!on); }
    show(0);
    return { play: play, get playing() { return !!timer; }, stop: function () { alive = false; play(false); }, show: show };
  }

  /* ---------- Khung xem 2 chế độ ---------- */
  function viewer(host, cfg) {
    host.innerHTML = ""; host.classList.add("g3n");
    host.innerHTML = '<div class="g3n-top"><div class="g3n-modes"><button type="button" data-g3m="block" class="on">🧊 Khối 3D</button><button type="button" data-g3m="tour">🚪 Ảnh thật</button></div>' +
      '<div class="g3n-acts"><button type="button" data-g3a="auto">⏸ Dừng xoay</button><button type="button" data-g3a="fs">⛶ Toàn màn hình</button></div></div><div class="g3n-body"></div>' +
      '<div class="g3n-badge">' + (cfg.badge || "Gnhà 3D · tự dựng từ dữ liệu thửa + ảnh thật") + "</div>";
    var ph = null, body = host.querySelector(".g3n-body"), mode = null, cur = null, autoBtn = host.querySelector('[data-g3a="auto"]');
    function setMode(m) {
      if (cur && cur.stop) cur.stop(); body.innerHTML = ""; mode = m;
      [].forEach.call(host.querySelectorAll("[data-g3m]"), function (b) { b.classList.toggle("on", b.dataset.g3m === m); });
      if (m === "block") { cur = blockView(body, cfg.block, { onChange: function (p) { cfg.block = p; } }); autoBtn.textContent = "⏸ Dừng xoay"; }
      else { cur = tourView(body, cfg.photos, { onPlay: function (on) { autoBtn.textContent = on ? "⏸ Dừng tự chạy" : "▶ Tự động tham quan"; } }); cur.play(true); }
    }
    host.addEventListener("click", function (e) {
      var m = e.target.closest("[data-g3m]"); if (m) { e.stopPropagation(); setMode(m.dataset.g3m); return; }
      var a = e.target.closest("[data-g3a]"); if (!a) return; e.stopPropagation();
      if (a.dataset.g3a === "fs") { var on = !host.classList.contains("g3n-fs");
        if (on) { ph = document.createComment("g3n"); host.parentNode.insertBefore(ph, host); document.body.appendChild(host); }
        else if (ph && ph.parentNode) { ph.parentNode.replaceChild(host, ph); ph = null; }
        host.classList.toggle("g3n-fs", on); document.documentElement.classList.toggle("g3n-lock", on); a.textContent = on ? "✕ Thu nhỏ" : "⛶ Toàn màn hình"; return; }
      if (mode === "block") { cur.setAuto(!cur.auto); a.textContent = cur.auto ? "⏸ Dừng xoay" : "▶ Xoay tự động"; }
      else cur.play(!cur.playing);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && host.classList.contains("g3n-fs")) host.querySelector('[data-g3a="fs"]').click(); });
    setMode(cfg.mode || "block");
    return { setMode: setMode, get mode() { return mode; }, setBlock: function (p) { cfg.block = Object.assign({}, cfg.block, p); if (mode === "block" && cur && cur.set) cur.set(p); }, get current() { return cur; } };
  }

  /* Tâm ranh thửa (centroid đa giác thửa dựng theo số đo Sổ quanh toạ độ gốc kho Gnhà) + đầu hẻm trên đường chính + hướng nhìn vào mặt tiền */
  function GNHA3D_CEN(p) {
    p = p || { dai: 11.95, goc: 315 }; var th = (p.goc || 315) * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), z = (p.dai || 11.95) / 2;
    var E = -z * sn, N = -z * cs, a = GEO.anchor, mlat = 110574, mlng = 111320 * Math.cos(a[0] * Math.PI / 180);
    var h0 = GEO.hem[0] || [0, 0], hn = GEO.hem[GEO.hem.length - 1] || [0, 0];
    var hd = Math.round(((Math.atan2(0 - hn[0], 0 - hn[1]) * 180 / Math.PI) + 360) % 360);
    return { lat: a[0] + N / mlat, lng: a[1] + E / mlng, dauHem: { lat: a[0] + h0[1] / mlat, lng: a[1] + h0[0] / mlng }, heading: hd, e: E, n: N };
  }
  var SAMPLE = {
    block: { ngang: 4.1, dai: 11.95, dtSo: 48.99, dtXd: 48.99, dtAn: 43.84, dtLg: 5.14, tang: 4, caoTang: 3.4, hem: 2.6, cachMt: 36.98, duong: "Trường Sa", goc: 315, facade: "./data/nha_1046_mattien.jpg", anhThat: true, name: "Thửa 69, Tờ 11", diaChi: "1046/17 Trường Sa" },
    photos: [{ src: "./data/nha_1046_mattien.jpg", label: "Mặt tiền 4 tầng" }, { src: "./data/nha_1046_hem_ngay.jpg", label: "Hẻm 2,6 m trước nhà" }, { src: "./data/nha_1046_phongkhach.jpg", label: "Phòng khách · tầng trệt" }, { src: "./data/tin_cauthang.jpg", label: "Cầu thang lên lầu trên" }, { src: "./data/nha_1046_bep.jpg", label: "Bếp & bàn ăn" }, { src: "./data/nha_1046_hem_toi.jpg", label: "Hẻm buổi tối" }]
  };
  window.GNHA3D = { centroid: GNHA3D_CEN, viewer: viewer, block: blockView, tour: tourView, SAMPLE: SAMPLE, normP: normP, CC: CC, CHUA: CHUA, MIEN: MIEN, LAYERS: LAYERS, GEO: GEO };
})();
