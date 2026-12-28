/* Hệ sinh thái Bản đồ & Công cụ Gnhà
   Cảnh 3D đồi núi · sông ngòi · cây cỏ · nhà cửa + chạy nối ranh thửa + vẽ/dán tọa độ Sổ đỏ.
   Chạy 100% trên trình duyệt, không gọi AI, 0 token. */
(function () {
  "use strict";

  var MIEN = "Miễn trừ trách nhiệm: hình ảnh 3D, ranh thửa và tọa độ trên bản mẫu Gnhà chỉ để hình dung và kiểm tra ban đầu, không thay thế Giấy chứng nhận, bản đồ địa chính, văn bản quy hoạch hay kết quả đo đạc của cơ quan nhà nước. Nên xác minh bằng Kiểm tra BĐS Trọn gói có Luật sư Gnhà.";
  var CANCU = "QĐ 05/2007/QĐ-BTNMT (hệ tọa độ VN-2000) · Luật Đất đai 31/2024/QH15 · TT 16/2025/TT-BXD";
  var onMap = /ban-do-hop-nhat/.test(location.pathname);
  var SAT = onMap ? "./assets/sat-mosaic-z17.jpg" : "./ban-do-hop-nhat/assets/sat-mosaic-z17.jpg";
  var BASE = onMap ? "./assets/gnha-tile-mosaic-z17.jpg" : "./ban-do-hop-nhat/assets/gnha-tile-mosaic-z17.jpg";
  var SCENE = onMap ? "../assets/gnha-canh-quan-3d.jpg" : "./assets/gnha-canh-quan-3d.jpg";

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function fmt(n, d) { d = d == null ? 1 : d; return (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace(".", ","); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var SAMPLE_VN = [
    { x: 1193473.277, y: 603045.309 },
    { x: 1193484.406, y: 603067.148 },
    { x: 1193462.316, y: 603078.153 },
    { x: 1193451.187, y: 603056.313 }
  ];

  function shoelace(pts) {
    if (!pts || pts.length < 3) return 0;
    var s = 0;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) s += pts[j].x * pts[i].y - pts[i].x * pts[j].y;
    return Math.abs(s) / 2;
  }
  function edgesOf(pts) {
    var out = [];
    if (!pts || pts.length < 2) return out;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      out.push(Math.hypot(b.x - a.x, b.y - a.y));
    }
    return out;
  }
  function peri(pts) { return edgesOf(pts).reduce(function (s, n) { return s + n; }, 0); }

  function riverZ(x) { return 36 + 18 * Math.sin(x / 52) + 7 * Math.sin(x / 21 + 0.6); }

  function heightAt(x, z, hills) {
    var h = 3.2 + 4.2 * Math.sin(x / 46) * Math.cos(z / 50) + 2.6 * Math.sin((x + z) / 29) + 1.4 * Math.cos((x - 1.6 * z) / 19);
    if (hills) {
      h += 52 * Math.exp(-((x + 78) * (x + 78)) / 2100 - ((z + 92) * (z + 92)) / 2400);
      h += 42 * Math.exp(-((x - 96) * (x - 96)) / 1900 - ((z + 68) * (z + 68)) / 2000);
      h += 34 * Math.exp(-((x + 10) * (x + 10)) / 2800 - ((z + 118) * (z + 118)) / 1600);
      h += 9 * Math.exp(-((x - 40) * (x - 40)) / 1500 - ((z - 110) * (z - 110)) / 1800);
    }
    var d = Math.abs(z - riverZ(x));
    var carve = Math.max(0, 1 - d / 15);
    h -= 6.4 * carve * carve;
    var pd = Math.hypot(x * 0.92, (z - 4) * 1.05);
    var flat = 1 - smooth(18, 34, pd);
    h = lerp(h, 1.6, flat * 0.92);
    return h;
  }

  function Scenic(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    var view = { yaw: 0.62, pitch: 0.36, dist: 150 };
    var layers = { doi: true, song: true, cay: true, qh: true, ngap: false };
    var parcel = opts.parcel || defaultParcel();
    var metric = parcel.map(function (p) { return { x: p.x, y: p.y }; });
    var anim0 = performance.now();
    var drag = null;
    var running = true;
    var raf = 0;
    var mode = opts.mode || "3d";
    var sat = new Image(); sat.src = SAT;
    var base = new Image(); base.src = BASE;
    var scene = new Image(); scene.src = SCENE;

    function defaultParcel() {
      return [
        { x: -22, y: -13 }, { x: -4, y: -20 }, { x: 19, y: -12 },
        { x: 25, y: 7 }, { x: 7, y: 19 }, { x: -17, y: 13 }, { x: -25, y: 1 }
      ];
    }
    function setParcel(pts) {
      if (!pts || pts.length < 3) return;
      var cx = 0, cy = 0;
      pts.forEach(function (p) { cx += p.x; cy += p.y; });
      cx /= pts.length; cy /= pts.length;
      var local = pts.map(function (p) { return { x: p.x - cx, y: p.y - cy }; });
      var maxR = 1;
      local.forEach(function (p) { maxR = Math.max(maxR, Math.hypot(p.x, p.y)); });
      var k = 24 / maxR;
      metric = pts.map(function (p) { return { x: p.x, y: p.y }; });
      parcel = local.map(function (p) { return { x: p.x * k, y: p.y * k }; });
      anim0 = performance.now();
    }
    if (opts.parcel) setParcel(opts.parcel);

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = Math.max(2, Math.round(r.width * dpr));
      var h = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      return { w: w, h: h, dpr: dpr };
    }

    function projectFactory(w, h) {
      var yaw = view.yaw, pitch = view.pitch, dist = view.dist;
      var target = [0, 3, 6];
      var eye = [
        target[0] + dist * Math.sin(yaw) * Math.cos(pitch),
        target[1] + dist * Math.sin(pitch),
        target[2] + dist * Math.cos(yaw) * Math.cos(pitch)
      ];
      var fwd = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
      var fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
      fwd = [fwd[0] / fl, fwd[1] / fl, fwd[2] / fl];
      var right = [fwd[2], 0, -fwd[0]];
      var rl = Math.hypot(right[0], right[2]) || 1;
      right = [right[0] / rl, 0, right[2] / rl];
      var up = [
        right[1] * fwd[2] - right[2] * fwd[1],
        right[2] * fwd[0] - right[0] * fwd[2],
        right[0] * fwd[1] - right[1] * fwd[0]
      ];
      var fov = 0.92;
      var f = (h * 0.5) / Math.tan(fov / 2);
      return function (p) {
        var vx = p[0] - eye[0], vy = p[1] - eye[1], vz = p[2] - eye[2];
        var cx = vx * right[0] + vy * right[1] + vz * right[2];
        var cy = vx * up[0] + vy * up[1] + vz * up[2];
        var cz = vx * fwd[0] + vy * fwd[1] + vz * fwd[2];
        if (cz < 2) return null;
        return { x: w * 0.5 + cx * f / cz, y: h * 0.52 - cy * f / cz, z: cz };
      };
    }

    function sky(w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#8ECAE6");
      g.addColorStop(0.38, "#D7EEF8");
      g.addColorStop(0.62, "#F4E7C8");
      g.addColorStop(1, "#E7F0D8");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      var sun = ctx.createRadialGradient(w * 0.78, h * 0.16, 8, w * 0.78, h * 0.16, w * 0.28);
      sun.addColorStop(0, "rgba(255,244,200,.95)");
      sun.addColorStop(0.35, "rgba(255,214,140,.35)");
      sun.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
    }

    function shade(nx, ny, nz, base) {
      var L = [-0.45, 0.82, 0.35];
      var ll = Math.hypot(L[0], L[1], L[2]);
      var d = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / ll);
      var k = 0.48 + 0.62 * d;
      return "rgb(" + Math.round(clamp(base[0] * k, 0, 255)) + "," + Math.round(clamp(base[1] * k, 0, 255)) + "," + Math.round(clamp(base[2] * k, 0, 255)) + ")";
    }

    function terrainColor(h, slope, x, z) {
      var riverD = Math.abs(z - riverZ(x));
      if (layers.song && riverD < 16 && h < 1.2) return [196, 184, 132];
      if (!layers.doi) return [92, 150, 78];
      if (h > 22) return [168, 176, 150];
      if (h > 14) return [86, 140, 72];
      if (slope > 0.55) return [74, 118, 62];
      var n = 0.5 + 0.5 * Math.sin(x * 0.17) * Math.cos(z * 0.13);
      return [lerp(46, 92, n), lerp(122, 168, n), lerp(52, 70, n)];
    }

    function drawTerrain(proj, t) {
      var N = window.innerWidth < 700 ? 32 : 46;
      var ext = 240;
      var st = (ext * 2) / N;
      var quads = [];
      function H(x, z) { return heightAt(x, z, layers.doi); }
      for (var i = 0; i < N; i++) {
        for (var j = 0; j < N; j++) {
          var x0 = -ext + i * st, x1 = x0 + st, z0 = -ext + j * st, z1 = z0 + st;
          var p = [
            [x0, H(x0, z0), z0],
            [x1, H(x1, z0), z0],
            [x1, H(x1, z1), z1],
            [x0, H(x0, z1), z1]
          ];
          var q = p.map(proj);
          if (q.some(function (v) { return !v; })) continue;
          var hx = (H(x0 + st, z0) - H(x0 - st, z0)) / (2 * st);
          var hz = (H(x0, z0 + st) - H(x0, z0 - st)) / (2 * st);
          var nl = Math.hypot(hx, 1, hz) || 1;
          var depth = (q[0].z + q[1].z + q[2].z + q[3].z) / 4;
          quads.push({ q: q, depth: depth, h: (p[0][1] + p[2][1]) / 2, slope: Math.hypot(hx, hz), x: (x0 + x1) / 2, z: (z0 + z1) / 2, n: [-hx / nl, 1 / nl, -hz / nl] });
        }
      }
      quads.sort(function (a, b) { return b.depth - a.depth; });
      quads.forEach(function (c) {
        var col = terrainColor(c.h, c.slope, c.x, c.z);
        ctx.beginPath();
        ctx.moveTo(c.q[0].x, c.q[0].y);
        for (var k = 1; k < 4; k++) ctx.lineTo(c.q[k].x, c.q[k].y);
        ctx.closePath();
        ctx.fillStyle = shade(c.n[0], c.n[1], c.n[2], col);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.012)";
        ctx.stroke();
      });

      if (false && layers.doi) {
        ctx.save();
        ctx.strokeStyle = "rgba(220, 250, 255, .16)";
        ctx.lineWidth = 1;
        for (var gx = -140; gx <= 140; gx += 20) {
          ctx.beginPath();
          var started = false;
          for (var gz = -140; gz <= 140; gz += 8) {
            var pr = proj([gx, H(gx, gz) + 0.15, gz]);
            if (!pr) { started = false; continue; }
            if (!started) { ctx.moveTo(pr.x, pr.y); started = true; } else ctx.lineTo(pr.x, pr.y);
          }
          ctx.stroke();
        }
        for (var gz2 = -140; gz2 <= 140; gz2 += 20) {
          ctx.beginPath();
          var st2 = false;
          for (var gx2 = -140; gx2 <= 140; gx2 += 8) {
            var pr2 = proj([gx2, H(gx2, gz2) + 0.15, gz2]);
            if (!pr2) { st2 = false; continue; }
            if (!st2) { ctx.moveTo(pr2.x, pr2.y); st2 = true; } else ctx.lineTo(pr2.x, pr2.y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      if (layers.song) drawRiver(proj, H, t);
      return H;
    }

    function drawRiver(proj, H, t) {
      var left = [], right = [], mid = [];
      for (var x = -150; x <= 150; x += 6) {
        var z = riverZ(x);
        left.push(proj([x, Math.min(H(x, z - 7), 0.4) + 0.25, z - 7]));
        right.push(proj([x, Math.min(H(x, z + 7), 0.4) + 0.25, z + 7]));
        mid.push(proj([x, 0.35, z]));
      }
      ctx.beginPath();
      var ok = false;
      left.forEach(function (p) { if (!p) return; if (!ok) { ctx.moveTo(p.x, p.y); ok = true; } else ctx.lineTo(p.x, p.y); });
      for (var i = right.length - 1; i >= 0; i--) if (right[i]) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      var g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      g.addColorStop(0, "rgba(56, 168, 214, .92)");
      g.addColorStop(0.5, "rgba(28, 122, 184, .9)");
      g.addColorStop(1, "rgba(125, 211, 232, .88)");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.55)";
      ctx.lineWidth = 1.4;
      for (var s = 0; s < 5; s++) {
        ctx.beginPath();
        var on = false;
        for (var k = 0; k < mid.length; k++) {
          var p = mid[k];
          if (!p) { on = false; continue; }
          var wob = Math.sin(k * 0.7 + t * 1.6 + s) * 2.2;
          if (!on) { ctx.moveTo(p.x, p.y + wob + s * 2 - 4); on = true; }
          else ctx.lineTo(p.x, p.y + wob + s * 2 - 4);
        }
        ctx.strokeStyle = "rgba(255,255,255," + (0.18 + 0.08 * Math.sin(t * 2 + s)) + ")";
        ctx.stroke();
      }
    }

    function tree(proj, x, z, H, s) {
      var y = H(x, z);
      var b = proj([x, y, z]);
      var top = proj([x, y + 9.5 * s, z]);
      if (!b || !top) return null;
      return { depth: b.z, draw: function () {
        var hpx = Math.max(10, Math.abs(b.y - top.y));
        var r = hpx * 0.42;
        ctx.fillStyle = "rgba(20,40,20,.22)";
        ctx.beginPath(); ctx.ellipse(b.x + r * 0.25, b.y + 2, r * 0.9, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#6B4423";
        ctx.fillRect(b.x - Math.max(1.2, r * 0.08), b.y - hpx * 0.42, Math.max(2.2, r * 0.16), hpx * 0.44);
        var cy = b.y - hpx * 0.62;
        ctx.fillStyle = "#166534";
        ctx.beginPath(); ctx.ellipse(b.x, cy + r * 0.15, r * 0.95, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#228B3A";
        ctx.beginPath(); ctx.ellipse(b.x - r * 0.28, cy - r * 0.05, r * 0.62, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#3F9D4A";
        ctx.beginPath(); ctx.ellipse(b.x + r * 0.22, cy - r * 0.18, r * 0.55, r * 0.48, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(217, 249, 157, .55)";
        ctx.beginPath(); ctx.ellipse(b.x - r * 0.18, cy - r * 0.32, r * 0.22, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      } };
    }

    function house(proj, x, z, H, w, d, floors, roof) {
      var y = H(x, z);
      var hgt = floors * 3.1;
      var x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
      var pts = {
        a: proj([x0, y, z0]), b: proj([x1, y, z0]), c: proj([x1, y, z1]), d: proj([x0, y, z1]),
        A: proj([x0, y + hgt, z0]), B: proj([x1, y + hgt, z0]), C: proj([x1, y + hgt, z1]), D: proj([x0, y + hgt, z1]),
        R: proj([(x0 + x1) / 2, y + hgt + 2.4, (z0 + z1) / 2])
      };
      if (!pts.a || !pts.A || !pts.R) return null;
      var depth = (pts.a.z + pts.c.z) / 2;
      return { depth: depth, draw: function () {
        function face(arr, fill) {
          ctx.beginPath(); ctx.moveTo(arr[0].x, arr[0].y);
          for (var i = 1; i < arr.length; i++) ctx.lineTo(arr[i].x, arr[i].y);
          ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
          ctx.strokeStyle = "rgba(15,39,68,.18)"; ctx.stroke();
        }
        face([pts.d, pts.c, pts.C, pts.D], "#E7D3B0");
        face([pts.b, pts.c, pts.C, pts.B], "#F4E6CC");
        face([pts.a, pts.b, pts.B, pts.A], "#FFF7EA");
        face([pts.a, pts.d, pts.D, pts.A], "#EAD9BC");
        face([pts.A, pts.B, pts.R], roof || "#C2410C");
        face([pts.B, pts.C, pts.R], roof || "#9A3412");
        face([pts.C, pts.D, pts.R], "#B45309");
        face([pts.D, pts.A, pts.R], "#EA580C");
        for (var f = 0; f < floors; f++) {
          var wy = y + 1.1 + f * 3.1;
          var w1 = proj([x - w * 0.18, wy, z0 - 0.02]);
          var w2 = proj([x + w * 0.18, wy + 1.3, z0 - 0.02]);
          if (w1 && w2) {
            ctx.fillStyle = "#7DD3FC";
            ctx.fillRect(Math.min(w1.x, w2.x), Math.min(w1.y, w2.y), Math.abs(w2.x - w1.x), Math.abs(w2.y - w1.y));
          }
        }
      } };
    }

    function drawRoad(proj, H) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      function ribbon(fn, width, color) {
        var L = [], R = [];
        for (var t = -120; t <= 80; t += 5) {
          var p = fn(t);
          var p2 = fn(t + 1);
          var dx = p2[0] - p[0], dz = p2[1] - p[1], l = Math.hypot(dx, dz) || 1;
          var nx = -dz / l * width / 2, nz = dx / l * width / 2;
          L.push(proj([p[0] + nx, H(p[0] + nx, p[1] + nz) + 0.12, p[1] + nz]));
          R.push(proj([p[0] - nx, H(p[0] - nx, p[1] - nz) + 0.12, p[1] - nz]));
        }
        ctx.beginPath();
        var on = false;
        L.forEach(function (q) { if (!q) return; if (!on) { ctx.moveTo(q.x, q.y); on = true; } else ctx.lineTo(q.x, q.y); });
        for (var i = R.length - 1; i >= 0; i--) if (R[i]) ctx.lineTo(R[i].x, R[i].y);
        ctx.closePath(); ctx.fillStyle = color; ctx.fill();
      }
      ribbon(function (t) { return [t, -28 + 4 * Math.sin(t / 40)]; }, 8, "#3F4A57");
      ribbon(function (t) { return [-22 + 3 * Math.sin(t / 30), t]; }, 5.2, "#4B5563");
      ctx.setLineDash([7, 8]);
      ctx.strokeStyle = "rgba(255,255,255,.8)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      var on = false;
      for (var t = -120; t <= 80; t += 4) {
        var z = -28 + 4 * Math.sin(t / 40);
        var p = proj([t, H(t, z) + 0.2, z]);
        if (!p) { on = false; continue; }
        if (!on) { ctx.moveTo(p.x, p.y); on = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function parcelWorld(H) {
      return parcel.map(function (p) { return [p.x, H(p.x, p.y) + 0.35, p.y]; });
    }

    function drawBoundary(proj, H, now) {
      var pts = parcelWorld(H);
      var scr = pts.map(proj);
      if (scr.some(function (p) { return !p; })) return;
      var n = scr.length;
      var elapsed = (now - anim0) / 1000;
      var per = 0.55;
      var total = n * per;
      var prog = clamp(elapsed / per, 0, n);
      var closed = elapsed > total + 0.15;
      if (closed) {
        ctx.beginPath();
        ctx.moveTo(scr[0].x, scr[0].y);
        for (var i = 1; i < n; i++) ctx.lineTo(scr[i].x, scr[i].y);
        ctx.closePath();
        ctx.fillStyle = layers.qh ? "rgba(34, 211, 238, .22)" : "rgba(255,255,255,.12)";
        ctx.fill();
      }
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (var e = 0; e < n; e++) {
        var a = scr[e], b = scr[(e + 1) % n];
        var local = clamp(prog - e, 0, 1);
        if (local <= 0) continue;
        var x = lerp(a.x, b.x, local), y = lerp(a.y, b.y, local);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(x, y);
        ctx.strokeStyle = "rgba(45, 212, 191, .95)";
        ctx.lineWidth = 3.2;
        ctx.shadowColor = "rgba(94, 234, 212, .9)";
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.shadowBlur = 0;
        if (local < 1) {
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#ECFEFF";
          ctx.fill();
        }
      }
      var shown = Math.min(n, Math.floor(prog) + 1);
      for (var v = 0; v < shown; v++) {
        var p = scr[v];
        var pulse = 1 + 0.12 * Math.sin(now / 220 + v);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8.5 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(45, 212, 191, .28)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = "#F8FFFE";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#14B8A6";
        ctx.stroke();
        ctx.fillStyle = "#0F2744";
        ctx.font = "800 11px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(v + 1), p.x, p.y - 11);
      }
      if (closed) {
        var cx0 = 0, cy0 = 0;
        scr.forEach(function (pp) { cx0 += pp.x; cy0 += pp.y; });
        cx0 /= n; cy0 /= n;
        var lens = edgesOf(parcel);
        for (var k = 0; k < n; k++) {
          var m1 = scr[k], m2 = scr[(k + 1) % n];
          var mx = (m1.x + m2.x) / 2, my = (m1.y + m2.y) / 2;
          var label = fmt(lens[k], 1) + " m";
          ctx.font = "800 11px Inter, sans-serif";
          var tw = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(15,39,68,.82)";
          var ox = (mx - cx0) * 0.18, oy = (my - cy0) * 0.18;
          ctx.fillRect(mx + ox - tw / 2 - 5, my + oy - 16, tw + 10, 16);
          ctx.fillStyle = "#fff";
          ctx.textAlign = "center";
          ctx.fillText(label, mx + ox, my + oy - 4);
        }
        var cx = 0, cy = 0;
        scr.forEach(function (p) { cx += p.x; cy += p.y; });
        cx /= n; cy /= n;
        var area = fmt(shoelace(parcel), 1) + " m²";
        ctx.font = "800 13px Inter, sans-serif";
        var aw = ctx.measureText(area).width;
        ctx.fillStyle = "rgba(15,39,68,.86)";
        ctx.fillRect(cx - aw / 2 - 8, cy - 12, aw + 16, 22);
        ctx.fillStyle = "#FDE68A";
        ctx.fillText(area, cx, cy + 4);
      }
      if (layers.ngap) {
        ctx.fillStyle = "rgba(37,99,235,.16)";
        ctx.beginPath();
        ctx.moveTo(scr[0].x, scr[0].y);
        for (var q = 1; q < n; q++) ctx.lineTo(scr[q].x, scr[q].y);
        ctx.closePath(); ctx.fill();
      }
    }

    function drawStack(w, h, now) {
      sky(w, h);
      var cx = w * 0.46, cy = h * 0.72;
      var layersS = [
        { name: "1 · Nền bản đồ Gnhà", col: "#166534", img: base },
        { name: "2 · Quy hoạch", col: "#A21CAF", img: null },
        { name: "3 · GIS miễn phí", col: "#0369A1", img: null },
        { name: "4 · Dịch vụ pháp lý mở sau", col: "#C2410C", img: null }
      ];
      var lift = 10 + 4 * Math.sin(now / 900);
      var rw = w * 0.22, rh = h * 0.10;
      layersS.forEach(function (L, i) {
        var y = cy - i * (rh * 1.15 + lift);
        var top = [[cx, y - rh], [cx + rw, y], [cx, y + rh], [cx - rw, y]];
        var thick = Math.max(8, h * 0.018);
        ctx.beginPath();
        ctx.moveTo(cx - rw, y); ctx.lineTo(cx, y + rh); ctx.lineTo(cx, y + rh + thick); ctx.lineTo(cx - rw, y + thick); ctx.closePath();
        ctx.fillStyle = "rgba(15,39,68,.28)"; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx + rw, y); ctx.lineTo(cx, y + rh); ctx.lineTo(cx, y + rh + thick); ctx.lineTo(cx + rw, y + thick); ctx.closePath();
        ctx.fillStyle = "rgba(15,39,68,.18)"; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(top[0][0], top[0][1]);
        for (var k = 1; k < 4; k++) ctx.lineTo(top[k][0], top[k][1]);
        ctx.closePath();
        ctx.fillStyle = L.col; ctx.fill();
        if (L.img && L.img.complete && L.img.naturalWidth) {
          ctx.save(); ctx.clip();
          ctx.globalAlpha = 0.9;
          ctx.drawImage(L.img, cx - rw, y - rh, rw * 2, rh * 2);
          ctx.restore();
        }
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; ctx.stroke();
        var lx = cx + rw + 18, ly = y - 6;
        ctx.font = "800 " + Math.round(Math.max(13, w * 0.016)) + "px Inter, sans-serif";
        var tw = ctx.measureText(L.name).width;
        ctx.fillStyle = "rgba(15,39,68,.78)";
        ctx.fillRect(lx - 8, ly - 16, tw + 16, 24);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "left";
        ctx.fillText(L.name, lx, ly + 2);
      });
    }

    function drawSatScene(w, h, now, kind) {
      if (sat.complete && sat.naturalWidth) ctx.drawImage(sat, 0, 0, w, h);
      else { ctx.fillStyle = "#1d3b2a"; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = "rgba(6, 24, 18, .18)";
      ctx.fillRect(0, 0, w, h);
      var pts = parcel.map(function (p) {
        return { x: w * 0.5 + p.x * (w / 78), y: h * 0.54 - p.y * (h / 62) };
      });
      var n = pts.length;
      var elapsed = (now - anim0) / 1000;
      var prog = clamp(elapsed / 0.55, 0, n);
      var closed = elapsed > n * 0.55 + 0.1;
      if (kind === "overlay") {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#F0ABFC";
        ctx.beginPath();
        ctx.moveTo(w * 0.18, h * 0.22);
        ctx.lineTo(w * 0.78, h * 0.18);
        ctx.lineTo(w * 0.84, h * 0.72);
        ctx.lineTo(w * 0.22, h * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = "rgba(255,255,255,.7)";
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(w * 0.16, h * 0.16, w * 0.7, h * 0.66);
        ctx.setLineDash([]);
        ctx.fillStyle = "#fff";
        ctx.font = "800 14px Inter, sans-serif";
        ctx.fillText("GeoJSON / DXF / Flycam chồng lên nền vệ tinh", 22, 36);
      }
      if (kind === "journey") {
        ctx.strokeStyle = "#FDBA74";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * 0.82);
        ctx.bezierCurveTo(w * 0.28, h * 0.7, w * 0.36, h * 0.62, w * 0.48, h * 0.56);
        ctx.stroke();
        var tt = (elapsed % 4) / 4;
        var jx = lerp(w * 0.08, w * 0.48, tt);
        var jy = lerp(h * 0.82, h * 0.56, tt);
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(jx, jy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "800 14px Inter, sans-serif";
        ctx.fillText("Đầu đường lớn  →  hẻm  →  cổng nhà", 22, 36);
      }
      if (kind === "xyz") {
        ctx.strokeStyle = "rgba(255,255,255,.55)";
        for (var i = 1; i < 6; i++) {
          ctx.beginPath(); ctx.moveTo(w * i / 6, 0); ctx.lineTo(w * i / 6, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, h * i / 6); ctx.lineTo(w, h * i / 6); ctx.stroke();
        }
        ctx.fillStyle = "#fff";
        ctx.font = "800 16px Inter, sans-serif";
        ctx.fillText("Lớp bản đồ XYZ / TileJSON · minh họa kết nối B2B", 22, 36);
      }
      if (closed) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (var k = 1; k < n; k++) ctx.lineTo(pts[k].x, pts[k].y);
        ctx.closePath();
        ctx.fillStyle = "rgba(45, 212, 191, .28)";
        ctx.fill();
      }
      for (var e = 0; e < n; e++) {
        var a = pts[e], b = pts[(e + 1) % n];
        var local = clamp(prog - e, 0, 1);
        if (local <= 0) continue;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(lerp(a.x, b.x, local), lerp(a.y, b.y, local));
        ctx.strokeStyle = "#5EEAD4";
        ctx.lineWidth = 3.4;
        ctx.shadowColor = "#99F6E4";
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      var shown = Math.min(n, Math.floor(prog) + 1);
      for (var v = 0; v < shown; v++) {
        var p = pts[v];
        ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
        ctx.strokeStyle = "#2DD4BF"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#ECFEFF";
        ctx.font = "800 12px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(v + 1), p.x, p.y - 12);
      }
      if (closed) {
        var lens = edgesOf(parcel);
        for (var q = 0; q < n; q++) {
          var mx = (pts[q].x + pts[(q + 1) % n].x) / 2;
          var my = (pts[q].y + pts[(q + 1) % n].y) / 2;
          ctx.fillStyle = "#fff";
          ctx.font = "800 12px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(fmt(lens[q], 1) + " m", mx, my - 6);
        }
      }
    }


    function coverDraw(img, w, h) {
      if (!img.complete || !img.naturalWidth) { ctx.fillStyle = "#1d3b2a"; ctx.fillRect(0, 0, w, h); return { x: 0, y: 0, w: w, h: h }; }
      var ir = img.naturalWidth / img.naturalHeight, cr = w / h;
      var dw, dh, dx, dy;
      if (ir > cr) { dh = h; dw = h * ir; dx = (w - dw) / 2; dy = 0; }
      else { dw = w; dh = w / ir; dx = 0; dy = (h - dh) / 2; }
      ctx.drawImage(img, dx, dy, dw, dh);
      return { x: dx, y: dy, w: dw, h: dh };
    }
    function drawPhotoScene(w, h, now) {
      var box = coverDraw(scene, w, h);
      if (!layers.doi) { ctx.fillStyle = "rgba(226,232,240,.28)"; ctx.fillRect(0, 0, w, h); }
      if (!layers.cay) { ctx.fillStyle = "rgba(15,39,68,.18)"; ctx.fillRect(0, 0, w, h); }
      if (layers.song) {
        ctx.strokeStyle = "rgba(255,255,255," + (0.18 + 0.1 * Math.sin(now / 400)) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(box.x + box.w * 0.28, box.y + box.h * 0.42);
        ctx.bezierCurveTo(box.x + box.w * 0.34, box.y + box.h * 0.55, box.x + box.w * 0.22, box.y + box.h * 0.72, box.x + box.w * 0.30, box.y + box.h * 0.96);
        ctx.stroke();
      }
      var basePoly = [
        [0.39, 0.60], [0.50, 0.56], [0.61, 0.62], [0.58, 0.76], [0.45, 0.80], [0.35, 0.70]
      ];
      var pts = parcel;
      var cx = 0, cy = 0;
      pts.forEach(function (p) { cx += p.x; cy += p.y; });
      cx /= pts.length || 1; cy /= pts.length || 1;
      var maxR = 1;
      pts.forEach(function (p) { maxR = Math.max(maxR, Math.hypot(p.x - cx, p.y - cy)); });
      var scr = pts.map(function (p) {
        var nx = (p.x - cx) / maxR, ny = (p.y - cy) / maxR;
        var px = 0.48 + nx * 0.12;
        var py = 0.68 - ny * 0.10 + nx * 0.015;
        return { x: box.x + px * box.w, y: box.y + py * box.h };
      });
      if (!pts.length) {
        scr = basePoly.map(function (p) { return { x: box.x + p[0] * box.w, y: box.y + p[1] * box.h }; });
      }
      var n = scr.length;
      var elapsed = (now - anim0) / 1000;
      var prog = clamp(elapsed / 0.55, 0, n);
      var closed = elapsed > n * 0.55 + 0.12;
      if (closed && layers.qh) {
        ctx.beginPath(); ctx.moveTo(scr[0].x, scr[0].y);
        for (var i = 1; i < n; i++) ctx.lineTo(scr[i].x, scr[i].y);
        ctx.closePath(); ctx.fillStyle = "rgba(45, 212, 191, .28)"; ctx.fill();
      }
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      for (var e = 0; e < n; e++) {
        var a = scr[e], b = scr[(e + 1) % n];
        var local = clamp(prog - e, 0, 1);
        if (local <= 0) continue;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(lerp(a.x, b.x, local), lerp(a.y, b.y, local));
        ctx.strokeStyle = "#5EEAD4"; ctx.lineWidth = Math.max(2.5, w * 0.0032);
        ctx.shadowColor = "#99F6E4"; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
      }
      var shown = Math.min(n, Math.floor(prog) + 1);
      for (var v = 0; v < shown; v++) {
        var p = scr[v];
        ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.38)"; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, 5.4, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
        ctx.strokeStyle = "#14B8A6"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "800 13px Inter, sans-serif"; ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(15,39,68,.65)"; ctx.lineWidth = 3;
        ctx.strokeText(String(v + 1), p.x, p.y - 12);
        ctx.fillText(String(v + 1), p.x, p.y - 12);
      }
      if (closed) {
        var lens = edgesOf(metric.length ? metric : pts);
        var mx0 = 0, my0 = 0;
        scr.forEach(function (q) { mx0 += q.x; my0 += q.y; });
        mx0 /= n; my0 /= n;
        for (var k = 0; k < n; k++) {
          var mx = (scr[k].x + scr[(k + 1) % n].x) / 2;
          var my = (scr[k].y + scr[(k + 1) % n].y) / 2;
          var ox = (mx - mx0) * 0.35, oy = (my - my0) * 0.35;
          var label = fmt(lens[k] || 0, 1) + " m";
          ctx.font = "800 12px Inter, sans-serif";
          var tw = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(15,39,68,.78)";
          ctx.fillRect(mx + ox - tw / 2 - 5, my + oy - 15, tw + 10, 17);
          ctx.fillStyle = "#fff"; ctx.textAlign = "center";
          ctx.fillText(label, mx + ox, my + oy - 2);
        }
        var area = fmt(shoelace(metric.length ? metric : pts), 1) + " m²";
        ctx.font = "800 14px Inter, sans-serif";
        var aw = ctx.measureText(area).width;
        ctx.fillStyle = "rgba(15,39,68,.82)";
        ctx.fillRect(mx0 - aw / 2 - 8, my0 - 12, aw + 16, 22);
        ctx.fillStyle = "#FDE68A"; ctx.textAlign = "center";
        ctx.fillText(area, mx0, my0 + 4);
      }
      if (layers.ngap) {
        ctx.fillStyle = "rgba(37,99,235,.22)";
        ctx.beginPath(); ctx.moveTo(scr[0].x, scr[0].y);
        for (var q2 = 1; q2 < n; q2++) ctx.lineTo(scr[q2].x, scr[q2].y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#FEF3C7"; ctx.font = "800 13px Inter, sans-serif"; ctx.textAlign = "left";
        ctx.fillText("Ngập/lún: Chưa có dữ liệu chính thức", 16, h - 78);
      }
    }

    function frame(now) {
      if (!running) return;
      var sz = resize();
      var w = sz.w, h = sz.h;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (mode === "stack") drawStack(w, h, now);
      else if (mode === "sat" || mode === "overlay" || mode === "journey" || mode === "xyz") drawSatScene(w, h, now, mode === "sat" ? "ranh" : mode);
      else {
        drawPhotoScene(w, h, now);
      }
      raf = requestAnimationFrame(frame);
    }

    canvas.addEventListener("pointerdown", function (e) {
      drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drag || mode !== "3d") return;
      view.yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
      view.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.005, 0.28, 1.15);
    });
    canvas.addEventListener("pointerup", function () { drag = null; });
    canvas.addEventListener("wheel", function (e) {
      if (mode !== "3d") return;
      e.preventDefault();
      view.dist = clamp(view.dist + e.deltaY * 0.12, 140, 380);
    }, { passive: false });

    raf = requestAnimationFrame(frame);
    return {
      replay: function () { anim0 = performance.now(); },
      setMode: function (m) { mode = m; anim0 = performance.now(); },
      setParcel: setParcel,
      layers: layers,
      stop: function () { running = false; cancelAnimationFrame(raf); },
      getParcel: function () { return parcel; }
    };
  }

  function parseCoords(text) {
    var rows = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var nums = line.replace(/,/g, ".").match(/-?\d+(?:\.\d+)?/g);
      if (!nums || nums.length < 2) return;
      var a = parseFloat(nums[0]), b = parseFloat(nums[1]);
      if (nums.length >= 3 && Math.abs(parseFloat(nums[0])) < 1000) { a = parseFloat(nums[1]); b = parseFloat(nums[2]); }
      rows.push({ a: a, b: b });
    });
    return rows;
  }

  function rowsToMeters(rows) {
    if (!rows.length) return { pts: [], kind: "" };
    var big = rows.some(function (r) { return Math.abs(r.a) > 1000 || Math.abs(r.b) > 1000; });
    var geo = rows.every(function (r) { return Math.abs(r.a) <= 90 && Math.abs(r.b) <= 180; });
    if (geo && !big) {
      var lat0 = rows[0].a, lng0 = rows[0].b;
      return {
        kind: "WGS84",
        pts: rows.map(function (r) {
          return { x: (r.b - lng0) * 111320 * Math.cos(lat0 * Math.PI / 180), y: (r.a - lat0) * 110540, lat: r.a, lng: r.b };
        })
      };
    }
    var pts = rows.map(function (r) { return { x: r.b, y: r.a, vnX: r.a, vnY: r.b }; });
    if (window.GnhaVn2000 && big) {
      pts.forEach(function (p) {
        try {
          var g = GnhaVn2000.vn2000ToWgs84(p.vnX, p.vnY, 105.75, 3);
          p.lat = g.lat; p.lng = g.lng;
        } catch (e) {}
      });
    }
    return { kind: big ? "VN-2000" : "mét", pts: pts };
  }

  function parseGeoJSON(text) {
    var j = JSON.parse(text);
    var g = j.type === "FeatureCollection" ? j.features[0].geometry : (j.geometry || j);
    var ring = g.type === "Polygon" ? g.coordinates[0] : (g.type === "MultiPolygon" ? g.coordinates[0][0] : g.coordinates);
    return ring.map(function (c) { return { a: c[1], b: c[0] }; });
  }

  function parseDXF(text) {
    var lines = text.split(/\r?\n/).map(function (s) { return s.trim(); });
    var pts = [];
    for (var i = 0; i < lines.length - 1; i++) {
      if (lines[i] === "10") {
        var x = parseFloat(lines[i + 1]);
        var y = null;
        for (var k = i + 2; k < Math.min(lines.length - 1, i + 8); k++) {
          if (lines[k] === "20") { y = parseFloat(lines[k + 1]); break; }
        }
        if (isFinite(x) && isFinite(y)) pts.push({ a: y, b: x });
      }
    }
    return pts;
  }

  var SAMPLE_GEO = JSON.stringify({ type: "Polygon", coordinates: [[[106.6905, 10.7928], [106.6907, 10.7929], [106.6908, 10.7927], [106.6906, 10.7926], [106.6905, 10.7928]]] });
  var SAMPLE_DXF = "0\nLWPOLYLINE\n10\n603045.309\n20\n1193473.277\n10\n603067.148\n20\n1193484.406\n10\n603078.153\n20\n1193462.316\n10\n603056.313\n20\n1193451.187\n";

  function DrawTool(canvas, onChange) {
    var ctx = canvas.getContext("2d");
    var pts = [];
    var closed = false;
    var img = new Image();
    img.src = SAT;
    var anim0 = 0;
    var kind = "";

    function size() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(2, Math.round(r.width * dpr));
      canvas.height = Math.max(2, Math.round(r.height * dpr));
      return { w: canvas.width, h: canvas.height };
    }
    function toScreen(p, w, h) {
      return { x: w * 0.5 + p.x * (w / 90), y: h * 0.52 - p.y * (h / 72) };
    }
    function fromScreen(x, y, w, h) {
      return { x: (x - w * 0.5) * (90 / w), y: (h * 0.52 - y) * (72 / h) };
    }
    function draw(now) {
      var s = size();
      var w = s.w, h = s.h;
      if (img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, w, h);
      else { ctx.fillStyle = "#1b3a2a"; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = "rgba(8,20,16,.16)";
      ctx.fillRect(0, 0, w, h);
      var scr = pts.map(function (p) { return toScreen(p, w, h); });
      if (scr.length) {
        var n = scr.length;
        var prog = closed ? n : n;
        if (closed && anim0) prog = clamp((now - anim0) / 420, 0, n);
        if (closed && prog >= n) {
          ctx.beginPath();
          ctx.moveTo(scr[0].x, scr[0].y);
          for (var i = 1; i < n; i++) ctx.lineTo(scr[i].x, scr[i].y);
          ctx.closePath();
          ctx.fillStyle = "rgba(45,212,191,.25)";
          ctx.fill();
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#5EEAD4";
        ctx.shadowColor = "#99F6E4";
        ctx.shadowBlur = 10;
        for (var e = 0; e < (closed ? n : n - 1); e++) {
          var a = scr[e], b = scr[(e + 1) % n];
          var local = closed ? clamp(prog - e, 0, 1) : 1;
          if (local <= 0) continue;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(lerp(a.x, b.x, local), lerp(a.y, b.y, local));
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
        scr.forEach(function (p, idx) {
          ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill();
          ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
          ctx.strokeStyle = "#14B8A6"; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = "#fff";
          ctx.font = "800 12px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(idx + 1), p.x, p.y - 12);
        });
        if (closed && prog >= n) {
          var lens = edgesOf(pts);
          for (var k = 0; k < n; k++) {
            var mx = (scr[k].x + scr[(k + 1) % n].x) / 2;
            var my = (scr[k].y + scr[(k + 1) % n].y) / 2;
            ctx.fillStyle = "rgba(15,39,68,.8)";
            var lab = fmt(lens[k], 1) + " m";
            ctx.font = "800 12px Inter, sans-serif";
            var tw = ctx.measureText(lab).width;
            ctx.fillRect(mx - tw / 2 - 4, my - 15, tw + 8, 16);
            ctx.fillStyle = "#fff";
            ctx.fillText(lab, mx, my - 3);
          }
        }
      }
      requestAnimationFrame(draw);
    }
    canvas.addEventListener("click", function (e) {
      var r = canvas.getBoundingClientRect();
      var dpr = canvas.width / r.width;
      var x = (e.clientX - r.left) * dpr;
      var y = (e.clientY - r.top) * dpr;
      pts.push(fromScreen(x, y, canvas.width, canvas.height));
      kind = "chấm trên bản đồ";
      if (pts.length >= 3) closed = true;
      if (closed) anim0 = performance.now();
      if (onChange) onChange(state());
    });
    requestAnimationFrame(draw);

    function state() {
      return { pts: pts.slice(), closed: closed && pts.length >= 3, kind: kind, area: shoelace(pts), peri: peri(pts), edges: edgesOf(pts) };
    }
    return {
      setPoints: function (list, label) {
        pts = list.map(function (p) { return { x: p.x, y: p.y, lat: p.lat, lng: p.lng, vnX: p.vnX, vnY: p.vnY }; });
        if (pts.length >= 3) {
          var cx = 0, cy = 0;
          pts.forEach(function (p) { cx += p.x; cy += p.y; });
          cx /= pts.length; cy /= pts.length;
          pts.forEach(function (p) { p.x -= cx; p.y -= cy; });
        }
        closed = pts.length >= 3;
        kind = label || "";
        anim0 = performance.now();
        if (onChange) onChange(state());
      },
      clear: function () { pts = []; closed = false; kind = ""; if (onChange) onChange(state()); },
      close: function () { if (pts.length >= 3) { closed = true; anim0 = performance.now(); if (onChange) onChange(state()); } },
      replay: function () { anim0 = performance.now(); },
      state: state
    };
  }

  var TOOLS = [
    { id: "ranh", ic: "⌖", title: "Vẽ ranh thửa & Tọa độ VN-2000", desc: "Chấm đỉnh hoặc dán tọa độ Sổ đỏ để khép vùng.", mode: "sat", cta: "Dùng thử vẽ ranh" },
    { id: "3d", ic: "⛰", title: "Bản đồ 3D Địa hình & Ranh thửa", desc: "Đồi núi, sông ngòi, cây cỏ, nhà thật quanh thửa.", mode: "3d", cta: "Xem 3D đồi núi" },
    { id: "stack", ic: "▤", title: "Xếp tầng 4 lớp dữ liệu Gnhà", desc: "Nền bản đồ thật → quy hoạch → GIS ngập/lún → pháp lý.", mode: "stack", cta: "Xem 4 lớp" },
    { id: "file", ic: "⇪", title: "Chồng tệp GeoJSON / DXF / Flycam", desc: "Kéo thả kiểm tra dính quy hoạch trên trình duyệt.", mode: "overlay", cta: "Nạp tệp mẫu" },
    { id: "go", ic: "➜", title: "Hành trình đường thật vào cổng", desc: "Đầu đường lớn → hẻm → mặt tiền nhà.", mode: "journey", cta: "Xem hành trình" },
    { id: "xyz", ic: "▦", title: "Phân phối lớp bản đồ XYZ / TileJSON", desc: "Kết nối B2B cho ngân hàng, thẩm định giá.", mode: "xyz", cta: "Xem mô hình lớp" }
  ];

  function legalHtml() {
    return '<p class="ghs-legal"><b>Căn cứ pháp lý:</b> ' + CANCU + '. <b>Nguồn:</b> nền minh họa từ ảnh bản đồ/vệ tinh Gnhà đã lưu sẵn; địa hình 3D là hình khối trực quan, độ ngập và độ lún: Chưa có dữ liệu chính thức. ' + MIEN + "</p>";
  }

  function mountHome() {
    if (document.getElementById("he-sinh-thai-ban-do")) return;
    var pillars = document.getElementById("he-sinh-thai");
    if (!pillars) return;
    var sec = document.createElement("section");
    sec.className = "ghs";
    sec.id = "he-sinh-thai-ban-do";
    sec.innerHTML = '<div class="wrap"><div class="ghs-head"><div><span class="ghs-k">Bản đồ &amp; khảo sát</span><h2>Hệ sinh thái Bản đồ &amp; Công cụ Gnhà</h2><p>Từ ảnh khảo sát đến lớp bản đồ dùng chung cho cả dự án. Chọn công cụ bên phải, khung minh họa bên trái đổi theo.</p></div></div>' +
      '<div class="ghs-grid"><div class="ghs-stage" id="ghsStage"><canvas id="ghsCanvas" aria-label="Minh họa công cụ bản đồ Gnhà"></canvas><div class="ghs-layers" id="ghsLayers"></div><button type="button" class="ghs-replay" id="ghsReplay">Chạy lại nối ranh</button><div class="ghs-cap"><div><b id="ghsTitle">Vẽ ranh thửa</b><small id="ghsSub">Chấm đỉnh phát sáng, nối ranh lần lượt rồi khép vùng.</small></div><button type="button" class="ghs-try" id="ghsTry">Dùng thử ngay</button></div></div>' +
      '<div class="ghs-tools" id="ghsTools"></div></div>' +
      '<div class="ghs-panel" id="ve-ranh"><h3>Vẽ ranh thửa &amp; Dán tọa độ Sổ đỏ (VN-2000 ↔ WGS84)</h3><p class="lead">Chấm trực tiếp các đỉnh trên nền vệ tinh, hoặc dán bảng tọa độ X, Y. Mỗi đỉnh hiện số thứ tự, đường nối chạy khép vùng, tính diện tích và chiều dài cạnh.</p>' +
      '<div class="ghs-draw"><div class="ghs-map"><canvas id="ghsDraw" aria-label="Bản đồ chấm ranh thửa"></canvas></div><div class="ghs-side"><label for="ghsXY">Bảng tọa độ X, Y (VN-2000: X hướng Bắc, Y hướng Đông)</label><textarea id="ghsXY" placeholder="1193473.277  603045.309"></textarea>' +
      '<div class="ghs-btns"><button type="button" class="pri" id="ghsSample">Nạp tọa độ mẫu Sổ đỏ</button><button type="button" id="ghsPaste">Vẽ từ tọa độ đã dán</button><button type="button" id="ghsGeo">Nạp GeoJSON mẫu</button><button type="button" id="ghsDxf">Nạp DXF mẫu</button><label class="up">Chọn tệp .geojson / .dxf<input id="ghsFile" type="file" accept=".geojson,.json,.dxf" hidden></label><button type="button" id="ghsClear">Xóa ranh</button><button type="button" id="ghsReplay2">Chạy lại nối ranh</button></div>' +
      '<div class="ghs-stat" id="ghsStat">Chưa có ranh. Chạm lên bản đồ để chấm đỉnh, hoặc nạp tọa độ mẫu Sổ đỏ.</div>' +
      '<div class="ghs-next" id="ghsNext" hidden><button type="button" class="main" id="ghsSee3d">Xem 3D đồi núi &amp; ranh thửa này</button><a href="./ban-do-hop-nhat/index.html?tab=tra-cuu">Kiểm tra quy hoạch thửa này</a><a href="./ban-do-hop-nhat/index.html?tab=tra-cuu">Ước tính định giá</a><a href="./dich-vu-kiem-tra-bds-tron-goi.html">Kiểm tra pháp lý trọn gói có Luật sư Gnhà</a></div>' +
      legalHtml() + "</div></div></div></div>";
    pillars.insertAdjacentElement("afterend", sec);

    var tools = sec.querySelector("#ghsTools");
    TOOLS.forEach(function (t, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ghs-tool" + (i === 0 ? " on" : "");
      b.dataset.id = t.id;
      b.innerHTML = '<span class="ghs-ic">' + t.ic + "</span><span><b>" + t.title + "</b><small>" + t.desc + "</small></span>";
      tools.appendChild(b);
    });

    var scenic = Scenic(sec.querySelector("#ghsCanvas"), { mode: "sat" });
    var current = TOOLS[0];
    var layerBox = sec.querySelector("#ghsLayers");
    function paintLayers() {
      var items = [
        ["doi", "Địa hình đồi núi"],
        ["song", "Sông ngòi"],
        ["cay", "Cây cỏ & Nhà xung quanh"],
        ["qh", "Lớp quy hoạch"],
        ["ngap", "Ngập/lún"]
      ];
      layerBox.innerHTML = items.map(function (it) {
        return '<button type="button" data-ly="' + it[0] + '" class="' + (scenic.layers[it[0]] ? "" : "off") + '">' + it[1] + (it[0] === "ngap" ? " · Chưa có dữ liệu" : "") + "</button>";
      }).join("");
      layerBox.hidden = current.mode !== "3d";
    }
    function select(id) {
      current = TOOLS.filter(function (t) { return t.id === id; })[0] || TOOLS[0];
      [].forEach.call(tools.children, function (b) { b.classList.toggle("on", b.dataset.id === current.id); });
      scenic.setMode(current.mode);
      sec.querySelector("#ghsTitle").textContent = current.title;
      sec.querySelector("#ghsSub").textContent = current.desc;
      sec.querySelector("#ghsTry").textContent = current.cta;
      paintLayers();
    }
    tools.addEventListener("click", function (e) {
      var b = e.target.closest(".ghs-tool");
      if (b) select(b.dataset.id);
    });
    layerBox.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      scenic.layers[b.dataset.ly] = !scenic.layers[b.dataset.ly];
      paintLayers();
    });
    sec.querySelector("#ghsReplay").addEventListener("click", function () { scenic.replay(); });

    var stat = sec.querySelector("#ghsStat");
    var next = sec.querySelector("#ghsNext");
    var draw = DrawTool(sec.querySelector("#ghsDraw"), function (st) {
      if (!st.pts.length) {
        stat.textContent = "Chưa có ranh. Chạm lên bản đồ để chấm đỉnh, hoặc nạp tọa độ mẫu Sổ đỏ.";
        next.hidden = true;
        return;
      }
      var edges = st.edges.map(function (n, i) { return (i + 1) + "→" + ((i + 1) % st.pts.length + 1) + ": " + fmt(n, 2) + " m"; }).join(" · ");
      stat.innerHTML = "<b>" + st.pts.length + " đỉnh</b> · " + esc(st.kind || "đang vẽ") + (st.closed ? " · đã khép vùng" : " · chưa đủ 3 đỉnh") +
        "<br>Diện tích: <b>" + fmt(st.area, 2) + " m²</b> · Chu vi: <b>" + fmt(st.peri, 2) + " m</b>" +
        (st.closed ? "<br>Cạnh: " + edges : "");
      next.hidden = !st.closed;
      if (st.closed) scenic.setParcel(st.pts);
    });

    function loadRows(rows, label) {
      var conv = rowsToMeters(rows);
      if (conv.pts.length < 3) { stat.textContent = "Cần ít nhất 3 cặp tọa độ để khép ranh thửa."; return; }
      draw.setPoints(conv.pts, label || conv.kind);
    }
    sec.querySelector("#ghsSample").addEventListener("click", function () {
      sec.querySelector("#ghsXY").value = SAMPLE_VN.map(function (p, i) { return (i + 1) + "  " + p.x.toFixed(3) + "  " + p.y.toFixed(3); }).join("\n");
      loadRows(SAMPLE_VN.map(function (p) { return { a: p.x, b: p.y }; }), "VN-2000 mẫu Sổ đỏ");
    });
    sec.querySelector("#ghsPaste").addEventListener("click", function () {
      loadRows(parseCoords(sec.querySelector("#ghsXY").value), "");
    });
    sec.querySelector("#ghsGeo").addEventListener("click", function () { loadRows(parseGeoJSON(SAMPLE_GEO), "GeoJSON mẫu"); });
    sec.querySelector("#ghsDxf").addEventListener("click", function () { loadRows(parseDXF(SAMPLE_DXF), "DXF mẫu"); });
    sec.querySelector("#ghsClear").addEventListener("click", function () { draw.clear(); });
    sec.querySelector("#ghsReplay2").addEventListener("click", function () { draw.replay(); scenic.replay(); });
    sec.querySelector("#ghsFile").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var name = f.name.toLowerCase();
          var rows = name.indexOf(".dxf") >= 0 ? parseDXF(String(rd.result)) : parseGeoJSON(String(rd.result));
          loadRows(rows, f.name);
        } catch (err) { stat.textContent = "Không đọc được tệp. Hãy dùng GeoJSON hoặc DXF có tọa độ đỉnh."; }
      };
      rd.readAsText(f);
    });
    sec.querySelector("#ghsTry").addEventListener("click", function () {
      if (current.id === "ranh" || current.id === "file") document.getElementById("ve-ranh").scrollIntoView({ behavior: "smooth", block: "start" });
      else if (current.id === "go") location.href = "./ban-do-hop-nhat/index.html#tin/lvs";
      else if (current.id === "3d") { scenic.setMode("3d"); document.getElementById("ghsStage").scrollIntoView({ behavior: "smooth", block: "center" }); }
      else document.getElementById("ghsStage").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    sec.querySelector("#ghsSee3d").addEventListener("click", function () {
      var st = draw.state();
      if (st.pts.length >= 3) scenic.setParcel(st.pts);
      select("3d");
      document.getElementById("ghsStage").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    paintLayers();
    if (location.hash === "#ve-ranh") setTimeout(function () { document.getElementById("ve-ranh").scrollIntoView(); }, 400);
    if (location.hash === "#canh-quan-3d") setTimeout(function () { select("3d"); document.getElementById("he-sinh-thai-ban-do").scrollIntoView(); }, 400);
    if (location.hash === "#he-sinh-thai-ban-do") setTimeout(function () { sec.scrollIntoView(); }, 300);
  }

  function enhance3D() {
    if (!onMap) return;
    function attach(host) {
      if (!host || host.dataset.cqReady) return;
      var modes = host.querySelector(".g3n-modes") || host.querySelector(".g3n-tools");
      if (!modes) return;
      host.dataset.cqReady = "1";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "⛰ Cảnh quan 3D";
      btn.setAttribute("data-cq", "open");
      modes.appendChild(btn);
      var replay = document.createElement("button");
      replay.type = "button";
      replay.textContent = "▶ Chạy nối ranh";
      replay.setAttribute("data-cq", "ranh");
      modes.appendChild(replay);
      var overlay = null, api = null;
      function open(kind) {
        if (overlay) overlay.remove();
        overlay = document.createElement("div");
        overlay.className = "g3n-cq";
        overlay.innerHTML = '<canvas aria-label="Cảnh quan 3D đồi núi và ranh thửa"></canvas><div class="ghs-layers"></div><button type="button" class="g3n-cq-close">Đóng cảnh quan</button><button type="button" class="ghs-replay" style="top:48px">Chạy lại nối ranh</button><div class="ghs-note3d">Địa hình minh họa trực quan · Ngập/lún: Chưa có dữ liệu chính thức</div>';
        host.appendChild(overlay);
        api = Scenic(overlay.querySelector("canvas"), { mode: kind === "ranh" ? "sat" : "3d" });
        var box = overlay.querySelector(".ghs-layers");
        function paint() {
          box.innerHTML = [["doi", "Địa hình đồi núi"], ["song", "Sông ngòi"], ["cay", "Cây cỏ & Nhà xung quanh"], ["qh", "Lớp quy hoạch"], ["ngap", "Ngập/lún · Chưa có dữ liệu"]].map(function (it) {
            return '<button type="button" data-ly="' + it[0] + '" class="' + (api.layers[it[0]] ? "" : "off") + '">' + it[1] + "</button>";
          }).join("");
        }
        paint();
        box.addEventListener("click", function (e) {
          var b = e.target.closest("button");
          if (!b) return;
          api.layers[b.dataset.ly] = !api.layers[b.dataset.ly];
          paint();
        });
        overlay.querySelector(".g3n-cq-close").addEventListener("click", function () { api.stop(); overlay.remove(); overlay = null; });
        overlay.querySelector(".ghs-replay").addEventListener("click", function () { api.replay(); });
      }
      btn.addEventListener("click", function () { open("3d"); });
      replay.addEventListener("click", function () { open("ranh"); });
    }
    function scan() { document.querySelectorAll(".g3n").forEach(attach); }
    scan();
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    mountHome();
    enhance3D();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();


  function centroidLL() {
    if (window.GNHA3D && GNHA3D.centroid) {
      var c = GNHA3D.centroid();
      return { lat: c.lat, lng: c.lng };
    }
    return { lat: 10.7877486, lng: 106.6731182 };
  }
  function dirUrl(lat, lng) {
    return "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng + "&travelmode=driving";
  }

  function enableLeafletSat() {
    var btn = document.querySelector('button[data-base="vetinh"]');
    if (btn && !btn.classList.contains("on")) btn.click();
    var qh = document.querySelector(".leaflet-qh-pane");
    if (qh) qh.style.opacity = "0.38";
  }
  function focusParcel(host) {
    showSatellite(host);
    var tren = host && host.querySelector('[data-g3v="tren"]');
    if (tren) tren.click();
    if (host && host.scrollIntoView) host.scrollIntoView({ behavior: "smooth", block: "center" });
    showPhotos();
  }
  function showPhotos() {
    var box = document.getElementById("gnhaStayPhotos");
    if (!box) {
      box = document.createElement("div");
      box.id = "gnhaStayPhotos";
      box.className = "gnha-stay-photos";
      var hem = onMap ? "./data/streetview-1046-17-hem.jpg" : "./ban-do-hop-nhat/data/streetview-1046-17-hem.jpg";
      var cong = onMap ? "./data/streetview-1046-17-cong.jpg" : "./ban-do-hop-nhat/data/streetview-1046-17-cong.jpg";
      box.innerHTML = '<header><span>Ảnh thực tế tại thửa · trên bản đồ Gnhà</span><button type="button" aria-label="Đóng">×</button></header><img src="' + hem + '" alt="Ảnh thật từ hẻm vào nhà"><img src="' + cong + '" alt="Ảnh thật cổng nhà"><p>Đang ở trên bản đồ Gnhà. Ảnh hiện trạng từ đầu hẻm tới cổng nhà, không mở Google Maps.</p>';
      document.body.appendChild(box);
      box.querySelector("button").onclick = function () { box.remove(); };
    }
    var journey = document.querySelector(".hnht-f4, .hnht-f3");
    if (journey) journey.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function showSatellite(host) {
    var range = host && host.querySelector('[data-g3op="vt"]');
    if (range) {
      range.value = 100;
      range.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  function place3dPin(host) {
    var block = host.querySelector(".g3n-block") || host;
    if (getComputedStyle(block).position === "static") block.style.position = "relative";
    var pin = block.querySelector(":scope > .gnha-target-pin");
    if (!pin) {
      pin = document.createElement("button");
      pin.type = "button";
      pin.className = "gnha-target-pin";
      pin.setAttribute("aria-label", "Tới vị trí thửa trên bản đồ Gnhà");
      pin.innerHTML = '<span class="tag">Tâm thửa</span><span class="drop"></span><span class="pulse"></span>';
      block.appendChild(pin);
      pin.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        focusParcel(host);
      });
    }
    var lab = null;
    [].forEach.call(host.querySelectorAll(".g3n-lb"), function (el) {
      if (/tâm ranh thửa/.test(el.textContent) && (el.style.opacity !== "0" || host.classList.contains("g4"))) lab = el;
    });
    if (lab) {
      var lr = lab.getBoundingClientRect(), br = block.getBoundingClientRect();
      pin.style.left = (lr.left + lr.width / 2 - br.left) + "px";
      pin.style.top = (lr.top + lr.height / 2 - br.top + 2 + (host.classList.contains("g4") ? (window.innerWidth < 700 ? 78 : 28) : 0)) + "px";
      pin.style.zIndex = "24";
      pin.hidden = false;
    } else {
      pin.style.left = "50%";
      pin.style.top = "46%";
    }
  }
  function wireStay(host) {
    var c = centroidLL();
    [].forEach.call(host.querySelectorAll("[data-g3-dir]"), function (a) { a.href = dirUrl(c.lat, c.lng); });
    if (host.dataset.stayWired) return;
    host.dataset.stayWired = "1";
    host.addEventListener("click", function (e) {
      var b = e.target.closest("[data-g3-stay]");
      if (!b) return;
      e.preventDefault();
      focusParcel(host);
    });
  }
  var mapPin = null;
  function syncMapPin() {
    if (!window.GNHA || !GNHA.map || !window.L) return;
    var map = GNHA.map;
    var S = GNHA.S || {};
    var latlng = null;
    if (S.sel != null && GNHA.DATA && GNHA.DATA[S.xa] && GNHA.DATA[S.xa].thuaByFid) {
      var f = GNHA.DATA[S.xa].thuaByFid[S.sel];
      if (f && f.getBounds) latlng = f.getBounds().getCenter();
    }
    if (!latlng && /#tin/.test(location.hash)) {
      var c = centroidLL();
      latlng = L.latLng(c.lat, c.lng);
    }
    if (!latlng) { if (mapPin) { map.removeLayer(mapPin); mapPin = null; } return; }
    if (!mapPin) {
      mapPin = L.marker(latlng, { zIndexOffset: 1200, icon: L.divIcon({ className: "gnha-map-pin", iconSize: [44, 54], iconAnchor: [22, 54], html: '<button type="button" class="gnha-target-pin" style="position:relative;transform:none" aria-label="Tới vị trí thửa"><span class="tag">Tâm thửa</span><span class="drop"></span><span class="pulse"></span></button>' }) }).addTo(map);
      mapPin.on("click", function () {
        enableLeafletSat();
        map.flyTo(mapPin.getLatLng(), 19, { duration: 0.8 });
        showPhotos();
      });
    } else mapPin.setLatLng(latlng);
    var panel = document.querySelector("#panel") || document.querySelector(".panel");
    if (panel && !panel.querySelector(".gnha-panel-go") && S.sel != null) {
      var row = document.createElement("div");
      row.className = "gnha-panel-go";
      var c2 = latlng;
      row.innerHTML = '<button type="button" data-gnha-goto="1">Tới vị trí thửa</button><a target="_blank" rel="noopener" href="' + dirUrl(c2.lat, c2.lng) + '">Chỉ đường tới nơi</a>';
      panel.insertBefore(row, panel.firstChild);
      row.querySelector("button").onclick = function () { enableLeafletSat(); map.flyTo(mapPin.getLatLng(), 19, { duration: 0.8 }); showPhotos(); };
    }
  }
  function enhancePins() {
    if (!onMap) return;
    document.querySelectorAll(".g3n").forEach(function (host) { wireStay(host); place3dPin(host); });
    document.querySelectorAll("[data-g3-stay]").forEach(function (b) {
      if (b.dataset.stayBound) return;
      b.dataset.stayBound = "1";
      b.addEventListener("click", function (e) { e.preventDefault(); focusParcel(b.closest(".g3n") || document.querySelector(".g3n")); });
    });
    syncMapPin();
  }
  setInterval(enhancePins, 700);

  window.GnhaHeSinhThai = { Scenic: Scenic };
})();
