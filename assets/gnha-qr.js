/* Gnhà · vẽ mã QR SVG tại chỗ, không gọi dịch vụ ngoài. */
(function (root) {
  "use strict";

  var EXP = new Array(512);
  var LOG = new Array(256);
  (function initGf() {
    var x = 1, i;
    for (i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (!a || !b) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(ecLen) {
    var poly = [1], i, j, next;
    for (i = 0; i < ecLen; i++) {
      next = new Array(poly.length + 1).fill(0);
      for (j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = data.slice();
    var i, j, coef;
    for (i = 0; i < ecLen; i++) res.push(0);
    for (i = 0; i < data.length; i++) {
      coef = res[i];
      if (!coef) continue;
      for (j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
    }
    return res.slice(data.length);
  }

  /* Version, total codewords, EC codewords, blocks for ECC M */
  var VER_M = [
    null,
    { v: 1, total: 26, ec: 10, blocks: 1 },
    { v: 2, total: 44, ec: 16, blocks: 1 },
    { v: 3, total: 70, ec: 26, blocks: 1 },
    { v: 4, total: 100, ec: 18, blocks: 2 },
    { v: 5, total: 134, ec: 24, blocks: 2 },
    { v: 6, total: 172, ec: 16, blocks: 4 },
    { v: 7, total: 196, ec: 18, blocks: 4 },
    { v: 8, total: 242, ec: 22, blocks: 4 },
    { v: 9, total: 292, ec: 22, blocks: 5 },
    { v: 10, total: 346, ec: 26, blocks: 5 }
  ];

  var ALIGN = {
    2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };

  function dataCapacity(ver) {
    var info = VER_M[ver];
    return info.total - info.ec * info.blocks;
  }

  function chooseVersion(byteLen) {
    var v, cap, need;
    for (v = 1; v <= 10; v++) {
      cap = dataCapacity(v);
      need = 2 + byteLen + (v >= 10 ? 0 : 0);
      var bits = 4 + (v >= 10 ? 16 : 8) + byteLen * 8 + 4;
      if (Math.ceil(bits / 8) <= cap) return v;
    }
    return 10;
  }

  function encodeBytes(text, ver) {
    var bytes = [];
    var i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charCodeAt(i);
      if (c < 128) bytes.push(c);
      else {
        var u = unescape(encodeURIComponent(text.charAt(i)));
        for (var k = 0; k < u.length; k++) bytes.push(u.charCodeAt(k));
      }
    }
    var cap = dataCapacity(ver);
    var bits = [];
    function put(val, len) {
      for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1);
    }
    put(4, 4);
    put(bytes.length, ver >= 10 ? 16 : 8);
    for (i = 0; i < bytes.length; i++) put(bytes[i], 8);
    var maxBits = cap * 8;
    var term = Math.min(4, maxBits - bits.length);
    put(0, term);
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (i = 0; i < bits.length; i += 8) {
      var v = 0, j;
      for (j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    var pad = [0xec, 0x11], p = 0;
    while (data.length < cap) data.push(pad[p++ % 2]);
    return data;
  }

  function interleave(data, ver) {
    var info = VER_M[ver];
    var nBlocks = info.blocks;
    var shortLen = Math.floor(data.length / nBlocks);
    var nLong = data.length % nBlocks;
    var nShort = nBlocks - nLong;
    var blocks = [], ecs = [], i, offset = 0, len;
    for (i = 0; i < nBlocks; i++) {
      len = i < nShort ? shortLen : shortLen + 1;
      blocks.push(data.slice(offset, offset + len));
      ecs.push(rsEncode(blocks[i], info.ec));
      offset += len;
    }
    var out = [], maxData = shortLen + (nLong ? 1 : 0), r, b;
    for (i = 0; i < maxData; i++) {
      for (b = 0; b < nBlocks; b++) if (i < blocks[b].length) out.push(blocks[b][i]);
    }
    for (r = 0; r < info.ec; r++) {
      for (b = 0; b < nBlocks; b++) out.push(ecs[b][r]);
    }
    return out;
  }

  function sizeOf(ver) { return 21 + (ver - 1) * 4; }

  function makeMatrix(ver) {
    var n = sizeOf(ver);
    var m = [], r, c;
    for (r = 0; r < n; r++) {
      m[r] = [];
      for (c = 0; c < n; c++) m[r][c] = null;
    }
    return m;
  }

  function placeFinder(m, r0, c0) {
    var r, c, rr, cc;
    for (r = -1; r <= 7; r++) {
      for (c = -1; c <= 7; c++) {
        rr = r0 + r; cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= m.length || cc >= m.length) continue;
        var on = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        m[rr][cc] = on ? 1 : 0;
      }
    }
  }

  function placeAlign(m, ver) {
    var pos = ALIGN[ver];
    if (!pos) return;
    var i, j, r, c, rr, cc;
    for (i = 0; i < pos.length; i++) {
      for (j = 0; j < pos.length; j++) {
        r = pos[i]; c = pos[j];
        if (m[r][c] !== null) continue;
        for (rr = -2; rr <= 2; rr++) {
          for (cc = -2; cc <= 2; cc++) {
            m[r + rr][c + cc] = (Math.max(Math.abs(rr), Math.abs(cc)) !== 1) ? 1 : 0;
          }
        }
      }
    }
  }

  function placeTiming(m) {
    var i, n = m.length;
    for (i = 8; i < n - 8; i++) {
      if (m[6][i] === null) m[6][i] = i % 2 === 0 ? 1 : 0;
      if (m[i][6] === null) m[i][6] = i % 2 === 0 ? 1 : 0;
    }
  }

  function reserveFormat(m) {
    var n = m.length, i;
    for (i = 0; i < 9; i++) {
      if (m[8][i] === null) m[8][i] = 0;
      if (m[i][8] === null) m[i][8] = 0;
    }
    for (i = 0; i < 8; i++) {
      if (m[8][n - 1 - i] === null) m[8][n - 1 - i] = 0;
      if (m[n - 1 - i][8] === null) m[n - 1 - i][8] = 0;
    }
    m[n - 8][8] = 1;
  }

  function maskFn(id, r, c) {
    switch (id) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return (r * c) % 2 + (r * c) % 3 === 0;
      case 6: return ((r * c) % 2 + (r * c) % 3) % 2 === 0;
      default: return ((r + c) % 2 + (r * c) % 3) % 2 === 0;
    }
  }

  function placeData(m, codewords, mask) {
    var n = m.length;
    var bits = [];
    var i, b;
    for (i = 0; i < codewords.length; i++) {
      for (b = 7; b >= 0; b--) bits.push((codewords[i] >>> b) & 1);
    }
    var k = 0, dir = -1, c, r, cc;
    for (c = n - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (i = 0; i < n; i++) {
        r = dir < 0 ? n - 1 - i : i;
        for (cc = 0; cc < 2; cc++) {
          var col = c - cc;
          if (m[r][col] !== null) continue;
          var bit = k < bits.length ? bits[k++] : 0;
          if (maskFn(mask, r, col)) bit ^= 1;
          m[r][col] = bit;
        }
      }
      dir = -dir;
    }
  }

  function formatBits(mask) {
    var data = (0 << 3) | mask; /* ECC M = 00 */
    var d = data << 10, g = 0x537, i;
    for (i = 14; i >= 10; i--) if ((d >>> i) & 1) d ^= g << (i - 10);
    return ((data << 10) | d) ^ 0x5412;
  }

  function placeFormat(m, mask) {
    var bits = formatBits(mask);
    var n = m.length, i, b;
    function bit(i) { return (bits >>> i) & 1; }
    for (i = 0; i <= 5; i++) m[8][i] = bit(i);
    m[8][7] = bit(6);
    m[8][8] = bit(7);
    m[7][8] = bit(8);
    for (i = 9; i <= 14; i++) m[14 - i][8] = bit(i);
    for (i = 0; i <= 7; i++) m[n - 1 - i][8] = bit(i);
    for (i = 8; i <= 14; i++) m[8][n - 15 + i] = bit(i);
  }

  function cloneMatrix(src) {
    return src.map(function (row) { return row.slice(); });
  }

  function penalty(m) {
    var n = m.length, score = 0, r, c, run, dark = 0;
    for (r = 0; r < n; r++) {
      run = 1;
      for (c = 1; c < n; c++) {
        if (m[r][c] === m[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (c = 0; c < n; c++) {
      run = 1;
      for (r = 1; r < n; r++) {
        if (m[r][c] === m[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (r = 0; r < n - 1; r++) {
      for (c = 0; c < n - 1; c++) {
        var v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    var pat = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    function match(arr, i) {
      var k;
      for (k = 0; k < 11; k++) if (arr[i + k] !== pat[k]) return false;
      return true;
    }
    for (r = 0; r < n; r++) {
      for (c = 0; c <= n - 11; c++) if (match(m[r], c)) score += 40;
    }
    for (c = 0; c < n; c++) {
      var col = [];
      for (r = 0; r < n; r++) col.push(m[r][c]);
      for (r = 0; r <= n - 11; r++) if (match(col, r)) score += 40;
    }
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (m[r][c]) dark++;
    var pct = dark * 100 / (n * n);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function build(text) {
    var ver = chooseVersion(unescape(encodeURIComponent(text)).length);
    var data = encodeBytes(text, ver);
    var codewords = interleave(data, ver);
    var reserved = makeMatrix(ver);
    placeFinder(reserved, 0, 0);
    placeFinder(reserved, 0, reserved.length - 7);
    placeFinder(reserved, reserved.length - 7, 0);
    placeAlign(reserved, ver);
    placeTiming(reserved);
    reserveFormat(reserved);
    var best = null, bestScore = Infinity, mask, mat, score;
    for (mask = 0; mask < 8; mask++) {
      mat = cloneMatrix(reserved);
      placeData(mat, codewords, mask);
      placeFormat(mat, mask);
      score = penalty(mat);
      if (score < bestScore) { bestScore = score; best = mat; }
    }
    return best;
  }

  function toSvg(text, size) {
    var m = build(String(text || ""));
    var n = m.length;
    var quiet = 2;
    var dim = n + quiet * 2;
    var px = size || 196;
    var cells = [];
    var r, c;
    for (r = 0; r < n; r++) {
      for (c = 0; c < n; c++) {
        if (m[r][c]) cells.push('<rect x="' + (c + quiet) + '" y="' + (r + quiet) + '" width="1" height="1"/>');
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + " " + dim + '" width="' + px + '" height="' + px + '" role="img" aria-label="Mã QR vị trí Gnhà" shape-rendering="crispEdges">' +
      '<rect width="' + dim + '" height="' + dim + '" fill="#fff"/>' +
      '<g fill="#0F2744">' + cells.join("") + "</g></svg>";
  }

  root.GnhaQr = { toSvg: toSvg, build: build };
})(window);
