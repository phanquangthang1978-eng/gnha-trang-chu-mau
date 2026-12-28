/* Bộ xem 3D Gnhà thế hệ mới · WebGL tự viết 100% (không dùng thư viện ngoài)
   Chế độ 1: Khối nhà 3D trên ranh thửa thật (ánh sáng, đổ bóng, phần an toàn xanh / phần lộ giới đỏ, hẻm, hướng).
   Chế độ 2: Tham quan không gian 3D từ bộ ảnh thật (chiều sâu parallax + chuyển cảnh zoom xuyên không gian).
   Dùng chung cho Tin đăng mẫu và «Tự dựng 3D từ vài ảnh» trong form Đăng tin. */
(function () {
  "use strict";
  var VS = "attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;uniform mat4 uVP;uniform float uSh;uniform vec3 uL;varying vec3 vN;varying vec2 vU;varying float vY;" +
    "void main(){vec3 p=aP;if(uSh>0.5){p.xz-=uL.xz*(p.y-0.02)/uL.y;p.y=0.02;}vN=aN;vU=aU;vY=aP.y;gl_Position=uVP*vec4(p,1.0);}";
  var FS = "precision mediump float;uniform vec4 uC;uniform sampler2D uT;uniform float uUT;uniform vec3 uL2;uniform float uSh2;uniform float uLit;varying vec3 vN;varying vec2 vU;varying float vY;" +
    "void main(){if(uSh2>0.5){gl_FragColor=vec4(0.04,0.07,0.14,0.30);return;}vec3 n=normalize(vN);float d=max(dot(n,-normalize(uL2)),0.0);float sky=0.5+0.5*n.y;" +
    "float k=uLit>0.5?(0.42+0.16*sky+0.62*d):1.0;vec4 c=uC;if(uUT>0.5){c=texture2D(uT,vU);c.a=uC.a;k=uLit>0.5?(0.78+0.3*d):1.0;}gl_FragColor=vec4(min(c.rgb*k,vec3(1.0)),c.a);}";

  /* ---------- toán ma trận (cột chính) ---------- */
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

  /* ---------- hình khối ---------- */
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

  function Scene(cv) {
    var gl = cv.getContext("webgl", { antialias: true, alpha: true, stencil: true, premultipliedAlpha: false, preserveDrawingBuffer: true }) || cv.getContext("experimental-webgl", { stencil: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (window.console) console.warn("GNHA3D", gl.getProgramInfoLog(pr)); return null; } gl.useProgram(pr);
    var L = {}; ["uVP", "uSh", "uL", "uSh2", "uL2", "uC", "uT", "uUT", "uLit"].forEach(function (k) { L[k] = gl.getUniformLocation(pr, k); });
    var aP = gl.getAttribLocation(pr, "aP"), aN = gl.getAttribLocation(pr, "aN"), aU = gl.getAttribLocation(pr, "aU");
    var meshes = [];
    function add(data, o) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); var m = { b: b, n: data.length / 8, c: o.c, tex: o.tex || null, shadow: !!o.shadow, lit: o.lit !== false, alpha: o.c[3] < 1, tag: o.tag || "", on: true }; meshes.push(m); return m; }
    function box(x0, y0, z0, x1, y1, z1, c, o) {
      o = o || {}; var f = boxFaces(x0, y0, z0, x1, y1, z1), d = [], skip = o.skip || [];
      Object.keys(f).forEach(function (k) { if (skip.indexOf(k) < 0 && k !== o.texFace) pushQuad(d, f[k]); });
      var m = add(d, { c: c, shadow: o.shadow, lit: o.lit, tag: o.tag });
      if (o.texFace && o.tex) { var t = []; pushQuad(t, f[o.texFace], o.uv); add(t, { c: [1, 1, 1, 1], tex: o.tex, shadow: false, tag: o.tag }); }
      return m;
    }
    function plane(x0, z0, x1, z1, y, c, tag) { var d = []; pushQuad(d, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, 1, 0]]); return add(d, { c: c, lit: true, tag: tag }); }
    function vplane(x0, x1, z, y0, y1, c, tag) { var d = []; pushQuad(d, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, -1]]); pushQuad(d, [[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], [0, 0, 1]]); return add(d, { c: c, lit: false, tag: tag }); }
    function texture(url, cb) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 200, 200, 255]));
      var im = new Image(); im.crossOrigin = "anonymous";
      im.onload = function () { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (cb) cb(); };
      im.src = url; return t;
    }
    var light = norm([0.55, -1, 0.45]);
    function bind(m) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 32, 0); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 32, 12); gl.enableVertexAttribArray(aU); gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 32, 24); }
    function draw(vp, pulse) {
      var w = cv.width, h = cv.height; gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(L.uVP, false, new Float32Array(vp)); gl.uniform3fv(L.uL, light); gl.uniform3fv(L.uL2, light); gl.uniform1i(L.uT, 0);
      function one(m, shadow) {
        if (!m.on) return; bind(m); gl.uniform1f(L.uSh, shadow ? 1 : 0); gl.uniform1f(L.uSh2, shadow ? 1 : 0); gl.uniform1f(L.uLit, m.lit ? 1 : 0);
        var c = m.c; if (m.tag === "lg" && pulse != null) c = [c[0], c[1], c[2], Math.min(0.85, c[3] * pulse)];
        gl.uniform4fv(L.uC, c); gl.uniform1f(L.uUT, m.tex ? 1 : 0); if (m.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); }
        gl.drawArrays(gl.TRIANGLES, 0, m.n);
      }
      meshes.forEach(function (m) { if (!m.alpha) one(m, false); });
      // bóng đổ phẳng, mỗi điểm ảnh chỉ tối 1 lần (stencil)
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -1);
      meshes.forEach(function (m) { if (m.shadow) one(m, true); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.disable(gl.STENCIL_TEST);
      meshes.forEach(function (m) { if (m.alpha) one(m, false); });
      gl.depthMask(true);
    }
    return { gl: gl, box: box, plane: plane, vplane: vplane, texture: texture, draw: draw, meshes: meshes };
  }

  /* ---------- Chế độ 1: Khối nhà 3D trên thửa ---------- */
  function blockView(host, o) {
    o = Object.assign({ w: 3.53, dSafe: 12.41, dLg: 1.46, floors: 4, alley: 2.6, facade: null, areaSafe: 43.84, areaLg: 5.14, area: 48.99, huong: "Tây Bắc", frontDeg: 315, name: "Thửa 69, Tờ 11" }, o || {});
    var wrap = document.createElement("div"); wrap.className = "g3n-block";
    wrap.innerHTML = '<canvas class="g3n-cv" aria-label="Mô hình khối nhà 3D trên thửa đất"></canvas><div class="g3n-lbls"></div>' +
      '<div class="g3n-views"><button type="button" data-g3v="tong" class="on">🧊 Góc nhìn tổng thể 3D</button><button type="button" data-g3v="lg">🚧 Soi lộ giới ' + fmt(o.areaLg) + ' m²</button><button type="button" data-g3v="mt">🏠 Mặt tiền hẻm ' + fmt(o.alley) + ' m</button></div>' +
      '<div class="g3n-legend"><span><i style="background:#16A34A"></i>Đất ở an toàn ' + fmt(o.areaSafe) + ' m²</span><span><i style="background:#EF4444"></i>Trong lộ giới ' + fmt(o.areaLg) + ' m²</span><span><i style="background:#475569"></i>Hẻm ' + fmt(o.alley) + ' m</span></div>';
    host.appendChild(wrap);
    var cv = wrap.querySelector("canvas"), S = Scene(cv);
    if (!S) { wrap.innerHTML = '<div class="g3n-nogl">Thiết bị chưa bật WebGL · đang hiện ảnh thật thay thế.' + (o.facade ? '<img src="' + o.facade + '" alt="">' : "") + "</div>"; return { stop: function () {} }; }
    var W = o.w, D = o.dSafe + o.dLg, x0 = -W / 2, x1 = W / 2, FH = 3.4, H = o.floors * FH;
    // nền, hẻm, láng giềng
    S.plane(-40, -30, 40, 40, 0, hex("#D9DEE5"), "ground");
    S.plane(-40, -o.alley, 40, 0, 0.01, hex("#4B5563"), "alley");
    for (var k = -38; k < 40; k += 3) S.plane(k, -o.alley / 2 - 0.06, k + 1.5, -o.alley / 2 + 0.06, 0.015, hex("#F8FAFC", 0.9), "dash");
    S.plane(x0, 0, x1, o.dLg, 0.03, hex("#EF4444", 0.55), "lgfloor");
    S.plane(x0, o.dLg, x1, D, 0.03, hex("#16A34A", 0.6), "safefloor");
    var nb = [[-1, 4.1, 7.2], [-1, 3.6, 5.1], [-1, 4.4, 8.4], [1, 3.9, 6.4], [1, 4.2, 8.6], [1, 3.4, 4.8]], xl = x0, xr = x1, pal = ["#EDE7DC", "#E3E9F1", "#F1E9E1", "#E6ECE6"];
    nb.forEach(function (n, i) { var col = hex(pal[i % 4]); if (n[0] < 0) { S.box(xl - n[1] - 0.05, 0, 0.2, xl - 0.05, n[2], D - 0.3, col, { shadow: true }); xl -= n[1]; } else { S.box(xr + 0.05, 0, 0.2, xr + n[1] + 0.05, n[2], D - 0.3, col, { shadow: true }); xr += n[1]; } });
    var opp = []; [[-12, 4, 5], [-7.5, 4.5, 6.5], [-2.6, 4.2, 4.6], [1.9, 3.8, 6], [6, 4.6, 5.2], [10.9, 4, 6.4]].forEach(function (n) { opp.push(S.box(n[0], 0, -o.alley - 12, n[0] + n[1], n[2], -o.alley - 0.2, hex(["#E5E7EB", "#EEE6DA", "#E2E8F0"][opp.length % 3]), { shadow: true, tag: "opp" })); });
    // nhà: từng tầng + sàn đua ban công + mặt tiền áp ảnh thật
    var tex = o.facade ? S.texture(o.facade) : null;
    S.box(x0 + 0.02, 0, 0.35, x1 - 0.02, H, D - 0.1, hex("#F5F1EA"), { shadow: true, texFace: "front", tex: tex, uv: [[0.08, 1], [0.92, 1], [0.92, 0], [0.08, 0]], tag: "house" });
    for (var f = 1; f <= o.floors; f++) {
      S.box(x0 - 0.02, f * FH - 0.18, -0.05, x1 + 0.02, f * FH, D - 0.08, hex(f === o.floors ? "#94A3B8" : "#CBD5E1"), { shadow: false });
      if (f < o.floors) S.box(x0 + 0.1, f * FH - 0.18, -0.55, x1 - 0.1, f * FH - 0.02, 0.35, hex("#E2E8F0"), { shadow: true });
    }
    S.box(x0 + 0.4, H, D - 4.2, x1 - 0.4, H + 2.6, D - 0.6, hex("#E8E2D6"), { shadow: true });
    S.box(x0 - 0.02, H, -0.05, x1 + 0.02, H + 1.0, 0.1, hex("#F97316"), { shadow: true });
    // khối lộ giới đỏ trong suốt (phần nhà/đất nằm trong lộ giới)
    var lgv = S.box(x0 - 0.06, 0.02, -0.06, x1 + 0.06, H + 1.1, o.dLg, hex("#EF4444", 0.26), { lit: false, tag: "lg" });
    S.vplane(-40, 40, o.dLg, 0.02, 0.9, hex("#EF4444", 0.35), "lgline");
    var labels = [
      { p: [0, 0.1, o.dLg + o.dSafe / 2], t: "🟩 Đất ở an toàn <b>" + fmt(o.areaSafe) + " m²</b>", c: "g" },
      { p: [x1 + 0.2, H * 0.55, o.dLg / 2], t: "🟥 Lộ giới <b>" + fmt(o.areaLg) + " m²</b>", c: "r" },
      { p: [0, 0.1, -o.alley / 2], t: "Hẻm <b>" + fmt(o.alley) + " m</b>", c: "n" },
      { p: [x0 - 0.2, H + 0.6, D * 0.5], t: "<b>" + o.floors + " tầng</b> · " + fmt(o.area) + " m²", c: "o" }
    ];
    var a = (o.frontDeg - 360) * Math.PI / 180; // hướng mặt tiền (độ, 0 = Bắc)
    var nx = -Math.sin(-a), nz = -Math.cos(-a); // véc-tơ Bắc trên mặt đất, mặt tiền nhìn về -z
    labels.push({ p: [0, 0.2, -o.alley + 0.3], t: "Mặt tiền hướng <b>" + o.huong + "</b>", c: "c" });
    var comp = document.createElement("div"); comp.className = "g3n-comp"; comp.innerHTML = '<i>▲</i><b>B</b>'; wrap.appendChild(comp);
    var lb = wrap.querySelector(".g3n-lbls");
    lb.innerHTML = labels.map(function (l) { return '<span class="g3n-lb ' + l.c + '">' + l.t + "</span>"; }).join("");
    var els = lb.children;
    var V = { yaw: -0.62, pitch: 0.48, dist: 28, tx: 0, ty: 5.5, tz: 6 }, PRE = {
      tong: { yaw: -0.62, pitch: 0.48, dist: 28, tx: 0, ty: 5.5, tz: 6 },
      lg: { yaw: -0.55, pitch: 0.62, dist: 17, tx: 0, ty: 2.5, tz: 1 },
      mt: { yaw: 0.12, pitch: 0.22, dist: 15, tx: 0, ty: 6, tz: 0 }
    }, tw = null, auto = true, focus = "tong", drag = null, pinch = null, alive = true, last = 0;
    function go(k) { focus = k; opp.forEach(function (m) { m.on = k !== "mt"; }); tw = { f: Object.assign({}, V), t: PRE[k], s: performance.now() }; auto = k === "tong"; [].forEach.call(wrap.querySelectorAll("[data-g3v]"), function (b) { b.classList.toggle("on", b.dataset.g3v === k); }); }
    wrap.addEventListener("click", function (e) { var b = e.target.closest("[data-g3v]"); if (b) { e.stopPropagation(); go(b.dataset.g3v); } });
    cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, yaw: V.yaw, pitch: V.pitch, id: e.pointerId }; auto = false; tw = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", function (e) { if (!drag || pinch) return; V.yaw = drag.yaw + (e.clientX - drag.x) * 0.008; V.pitch = Math.max(0.05, Math.min(1.45, drag.pitch + (e.clientY - drag.y) * 0.006)); });
    cv.addEventListener("pointerup", function () { drag = null; });
    cv.addEventListener("pointercancel", function () { drag = null; });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); V.dist = Math.max(8, Math.min(70, V.dist * (1 + e.deltaY * 0.001))); tw = null; }, { passive: false });
    cv.addEventListener("touchstart", function (e) { if (e.touches.length === 2) { pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), dist: V.dist }; } }, { passive: true });
    cv.addEventListener("touchmove", function (e) { if (pinch && e.touches.length === 2) { e.preventDefault(); var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); V.dist = Math.max(8, Math.min(70, pinch.dist * pinch.d / d)); } }, { passive: false });
    cv.addEventListener("touchend", function (e) { if (e.touches.length < 2) pinch = null; }, { passive: true });
    function frame(now) {
      if (!alive) return;
      if (!host.isConnected) { alive = false; return; }
      requestAnimationFrame(frame);
      if (document.hidden || !cv.offsetParent) return;
      var dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(cv.clientWidth * dpr), ch = Math.round(cv.clientHeight * dpr);
      if (!cw || !ch) return;
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      if (tw) { var t = Math.min(1, (now - tw.s) / 950), e = ease(t); ["yaw", "pitch", "dist", "tx", "ty", "tz"].forEach(function (k) { V[k] = tw.f[k] + (tw.t[k] - tw.f[k]) * e; }); if (t >= 1) tw = null; }
      else if (auto && !drag) V.yaw += 0.0035;
      var eye = [V.tx + V.dist * Math.sin(V.yaw) * Math.cos(V.pitch), V.ty + V.dist * Math.sin(V.pitch), V.tz - V.dist * Math.cos(V.yaw) * Math.cos(V.pitch)];
      var vp = mul(persp(0.82, cw / ch, 0.3, 300), look(eye, [V.tx, V.ty, V.tz], [0, 1, 0]));
      var pulse = focus === "lg" ? 1.6 + 0.9 * Math.sin(now / 260) : focus === "mt" ? 0.45 : 1;
      S.draw(vp, pulse);
      for (var i = 0; i < labels.length; i++) { var s = proj(vp, labels[i].p), el = els[i]; if (!s || s[0] < -0.05 || s[0] > 1.05 || s[1] < -0.05 || s[1] > 1.05) { el.style.opacity = 0; continue; } el.style.opacity = 1; el.style.transform = "translate(" + (s[0] * cv.clientWidth) + "px," + (s[1] * cv.clientHeight) + "px) translate(-50%,-50%)"; }
      var c0 = proj(vp, [0, 0, D / 2]), c1 = proj(vp, [nx * 5, 0, D / 2 + nz * 5]);
      if (c0 && c1) comp.firstChild.style.transform = "rotate(" + (Math.atan2(c1[0] * cv.clientWidth - c0[0] * cv.clientWidth, -(c1[1] * cv.clientHeight - c0[1] * cv.clientHeight)) * 180 / Math.PI) + "deg)";
      last = now;
    }
    requestAnimationFrame(frame);
    return { go: go, stop: function () { alive = false; }, setAuto: function (v) { auto = v; }, get auto() { return auto; }, canvas: cv };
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
    host.innerHTML = '<div class="g3n-top"><div class="g3n-modes"><button type="button" data-g3m="block" class="on">🧊 Khối 3D trên thửa</button><button type="button" data-g3m="tour">🚪 Tham quan 3D từ ảnh thật</button></div>' +
      '<div class="g3n-acts"><button type="button" data-g3a="auto">⏸ Dừng xoay</button><button type="button" data-g3a="fs">⤢ Toàn màn hình</button></div></div><div class="g3n-body"></div>' +
      '<div class="g3n-badge">' + (cfg.badge || "Gnhà 3D · tự dựng từ dữ liệu thửa + ảnh thật") + "</div>";
    var ph = null, body = host.querySelector(".g3n-body"), mode = null, cur = null, autoBtn = host.querySelector('[data-g3a="auto"]');
    function setMode(m) {
      if (cur && cur.stop) cur.stop(); body.innerHTML = ""; mode = m;
      [].forEach.call(host.querySelectorAll("[data-g3m]"), function (b) { b.classList.toggle("on", b.dataset.g3m === m); });
      if (m === "block") { cur = blockView(body, cfg.block); autoBtn.textContent = "⏸ Dừng xoay"; }
      else { cur = tourView(body, cfg.photos, { onPlay: function (on) { autoBtn.textContent = on ? "⏸ Dừng tự chạy" : "▶ Tự động tham quan"; } }); cur.play(true); }
    }
    host.addEventListener("click", function (e) {
      var m = e.target.closest("[data-g3m]"); if (m) { e.stopPropagation(); setMode(m.dataset.g3m); return; }
      var a = e.target.closest("[data-g3a]"); if (!a) return; e.stopPropagation();
      if (a.dataset.g3a === "fs") { var on = !host.classList.contains("g3n-fs");
        if (on) { ph = document.createComment("g3n"); host.parentNode.insertBefore(ph, host); document.body.appendChild(host); }
        else if (ph && ph.parentNode) { ph.parentNode.replaceChild(host, ph); ph = null; }
        host.classList.toggle("g3n-fs", on); document.documentElement.classList.toggle("g3n-lock", on); a.textContent = on ? "⤡ Thu nhỏ" : "⤢ Toàn màn hình"; return; }
      if (mode === "block") { cur.setAuto(!cur.auto); a.textContent = cur.auto ? "⏸ Dừng xoay" : "▶ Xoay tự động"; }
      else cur.play(!cur.playing);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && host.classList.contains("g3n-fs")) host.querySelector('[data-g3a="fs"]').click(); });
    setMode(cfg.mode || "block");
    return { setMode: setMode, get current() { return cur; } };
  }

  var SAMPLE = {
    block: { w: 3.53, dSafe: 12.41, dLg: 1.46, floors: 4, alley: 2.6, facade: "./data/nha_1046_mattien.jpg", areaSafe: 43.84, areaLg: 5.14, area: 48.99, huong: "Tây Bắc", frontDeg: 315, name: "Thửa 69, Tờ 11" },
    photos: [{ src: "./data/nha_1046_mattien.jpg", label: "Mặt tiền 4 tầng" }, { src: "./data/nha_1046_hem_ngay.jpg", label: "Hẻm 2,6 m trước nhà" }, { src: "./data/nha_1046_phongkhach.jpg", label: "Phòng khách · tầng trệt" }, { src: "./data/tin_cauthang.jpg", label: "Cầu thang lên lầu trên" }, { src: "./data/nha_1046_bep.jpg", label: "Bếp & bàn ăn" }, { src: "./data/nha_1046_hem_toi.jpg", label: "Hẻm buổi tối" }]
  };
  window.GNHA3D = { viewer: viewer, block: blockView, tour: tourView, SAMPLE: SAMPLE };
})();
