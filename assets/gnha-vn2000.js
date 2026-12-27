/* Gnhà · chuyển tọa độ VN-2000 ↔ WGS84
   Transverse Mercator + Helmert 7 tham số theo Quyết định 05/2007/QĐ-BTNMT.
   Ellipsoid WGS-84 dùng chung cho VN-2000. X = hướng Bắc, Y = hướng Đông. */
(function (root) {
  "use strict";

  var A = 6378137.0;
  var F = 1 / 298.257223563;
  var E2 = F * (2 - F);
  var EP2 = E2 / (1 - E2);
  var FE = 500000;
  var FN = 0;

  /* WGS-84 (toàn cầu) → VN-2000, Position Vector, QĐ 05/2007/QĐ-BTNMT */
  var HELMERT = {
    dx: -191.90441429,
    dy: -39.30318279,
    dz: -111.45032835,
    rx: -0.00928836,
    ry: 0.01975479,
    rz: -0.00427372,
    ds: 0.252906278
  };

  function dmsToDeg(s) {
    var t = String(s || "").replace(",", ".").trim();
    var m = t.match(/(-?\d+(?:\.\d+)?)\s*°\s*(\d+(?:\.\d+)?)?\s*'?\s*(\d+(?:\.\d+)?)?/);
    if (!m) {
      var n = parseFloat(t);
      return isFinite(n) ? n : 105;
    }
    var d = parseFloat(m[1]) || 0;
    var mi = parseFloat(m[2] || "0") || 0;
    var se = parseFloat(m[3] || "0") || 0;
    var sign = d < 0 ? -1 : 1;
    return sign * (Math.abs(d) + mi / 60 + se / 3600);
  }

  function degToRad(d) { return d * Math.PI / 180; }
  function radToDeg(r) { return r * 180 / Math.PI; }
  function arcsecToRad(s) { return s * Math.PI / (180 * 3600); }

  function geodeticToEcef(lat, lng, h) {
    var φ = degToRad(lat), λ = degToRad(lng);
    var sinφ = Math.sin(φ), cosφ = Math.cos(φ);
    var N = A / Math.sqrt(1 - E2 * sinφ * sinφ);
    var hh = h || 0;
    return {
      x: (N + hh) * cosφ * Math.cos(λ),
      y: (N + hh) * cosφ * Math.sin(λ),
      z: (N * (1 - E2) + hh) * sinφ
    };
  }

  function ecefToGeodetic(x, y, z) {
    var λ = Math.atan2(y, x);
    var p = Math.sqrt(x * x + y * y);
    var φ = Math.atan2(z, p * (1 - E2));
    var i, N, h, φ2;
    for (i = 0; i < 8; i++) {
      N = A / Math.sqrt(1 - E2 * Math.sin(φ) * Math.sin(φ));
      h = p / Math.cos(φ) - N;
      φ2 = Math.atan2(z, p * (1 - E2 * N / (N + h)));
      if (Math.abs(φ2 - φ) < 1e-14) { φ = φ2; break; }
      φ = φ2;
    }
    N = A / Math.sqrt(1 - E2 * Math.sin(φ) * Math.sin(φ));
    h = p / Math.cos(φ) - N;
    return { lat: radToDeg(φ), lng: radToDeg(λ), h: h };
  }

  function helmert(ecef, inverse) {
    var dx = HELMERT.dx, dy = HELMERT.dy, dz = HELMERT.dz;
    var rx = arcsecToRad(HELMERT.rx);
    var ry = arcsecToRad(HELMERT.ry);
    var rz = arcsecToRad(HELMERT.rz);
    var s = HELMERT.ds * 1e-6;
    var X = ecef.x, Y = ecef.y, Z = ecef.z;
    if (inverse) {
      dx = -dx; dy = -dy; dz = -dz;
      rx = -rx; ry = -ry; rz = -rz;
      s = -s;
    }
    var k = 1 + s;
    return {
      x: dx + k * (X - rz * Y + ry * Z),
      y: dy + k * (rz * X + Y - rx * Z),
      z: dz + k * (-ry * X + rx * Y + Z)
    };
  }

  function wgs84ToVn2000Geo(lat, lng, h) {
    return ecefToGeodetic.apply(null, (function () {
      var p = helmert(geodeticToEcef(lat, lng, h || 0), false);
      return [p.x, p.y, p.z];
    })());
  }

  function vn2000GeoToWgs84(lat, lng, h) {
    var p = helmert(geodeticToEcef(lat, lng, h || 0), true);
    return ecefToGeodetic(p.x, p.y, p.z);
  }

  function meridionalArc(φ) {
    var e2 = E2;
    return A * (
      (1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * φ
      - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * φ)
      + (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * φ)
      - (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * φ)
    );
  }

  function geoToTm(lat, lng, lon0, k0) {
    var φ = degToRad(lat), λ = degToRad(lng), λ0 = degToRad(lon0);
    var sinφ = Math.sin(φ), cosφ = Math.cos(φ), tanφ = Math.tan(φ);
    var N = A / Math.sqrt(1 - E2 * sinφ * sinφ);
    var T = tanφ * tanφ;
    var C = EP2 * cosφ * cosφ;
    var AA = (λ - λ0) * cosφ;
    var M = meridionalArc(φ);
    var north = FN + k0 * (M + N * tanφ * (
      AA * AA / 2
      + (5 - T + 9 * C + 4 * C * C) * Math.pow(AA, 4) / 24
      + (61 - 58 * T + T * T + 600 * C - 330 * EP2) * Math.pow(AA, 6) / 720
    ));
    var east = FE + k0 * N * (
      AA
      + (1 - T + C) * Math.pow(AA, 3) / 6
      + (5 - 18 * T + T * T + 72 * C - 58 * EP2) * Math.pow(AA, 5) / 120
    );
    return { x: north, y: east };
  }

  function tmToGeo(north, east, lon0, k0) {
    var M = (north - FN) / k0;
    var mu = M / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 * E2 * E2 / 256));
    var e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
    var φ1 = mu
      + (3 * e1 / 2 - 27 * e1 * e1 * e1 / 32) * Math.sin(2 * mu)
      + (21 * e1 * e1 / 16 - 55 * e1 * e1 * e1 * e1 / 32) * Math.sin(4 * mu)
      + (151 * e1 * e1 * e1 / 96) * Math.sin(6 * mu)
      + (1097 * e1 * e1 * e1 * e1 / 512) * Math.sin(8 * mu);
    var sinφ = Math.sin(φ1), cosφ = Math.cos(φ1), tanφ = Math.tan(φ1);
    var N1 = A / Math.sqrt(1 - E2 * sinφ * sinφ);
    var R1 = A * (1 - E2) / Math.pow(1 - E2 * sinφ * sinφ, 1.5);
    var T1 = tanφ * tanφ;
    var C1 = EP2 * cosφ * cosφ;
    var D = (east - FE) / (N1 * k0);
    var φ = φ1 - (N1 * tanφ / R1) * (
      D * D / 2
      - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * Math.pow(D, 4) / 24
      + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) * Math.pow(D, 6) / 720
    );
    var λ = degToRad(lon0) + (
      D
      - (1 + 2 * T1 + C1) * Math.pow(D, 3) / 6
      + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * Math.pow(D, 5) / 120
    ) / cosφ;
    return { lat: radToDeg(φ), lng: radToDeg(λ) };
  }

  function k0ForZone(zoneDeg) {
    return Number(zoneDeg) === 6 ? 0.9996 : 0.9999;
  }

  function wgs84ToVn2000(lat, lng, lon0, zoneDeg) {
    var g = wgs84ToVn2000Geo(lat, lng, 0);
    return geoToTm(g.lat, g.lng, lon0, k0ForZone(zoneDeg));
  }

  function vn2000ToWgs84(xNorth, yEast, lon0, zoneDeg) {
    var g = tmToGeo(xNorth, yEast, lon0, k0ForZone(zoneDeg));
    return vn2000GeoToWgs84(g.lat, g.lng, 0);
  }

  function parseKtt(label) {
    return dmsToDeg(label);
  }

  function zone6Lon0(lng) {
    return lng < 108 ? 105 : 111;
  }

  function haversineM(a, b) {
    var R = 6371008.8;
    var φ1 = degToRad(a.lat), φ2 = degToRad(b.lat);
    var dφ = φ2 - φ1, dλ = degToRad(b.lng - a.lng);
    var s = Math.sin(dφ / 2) * Math.sin(dφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) * Math.sin(dλ / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }

  function ringAreaM2(pts) {
    if (!pts || pts.length < 3) return 0;
    var sum = 0, i, j;
    for (i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      sum += (pts[j].y + pts[i].y) * (pts[j].x - pts[i].x);
    }
    return Math.abs(sum) / 2;
  }

  function ringPerimeterM(pts) {
    if (!pts || pts.length < 2) return 0;
    var sum = 0, i;
    for (i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      var dx = a.x - b.x, dy = a.y - b.y;
      sum += Math.sqrt(dx * dx + dy * dy);
    }
    return sum;
  }

  function parseXyLines(text) {
    var rows = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var raw = line.replace(/[XxYy=:]/g, " ").replace(/[;|\t]/g, " ").trim();
      if (!raw) return;
      var nums = raw.match(/-?\d+(?:[.,]\d+)?/g);
      if (!nums || nums.length < 2) return;
      var a = parseFloat(nums[0].replace(",", "."));
      var b = parseFloat(nums[1].replace(",", "."));
      if (!isFinite(a) || !isFinite(b)) return;
      var x = a, y = b;
      if (a < 200000 && b > 200000) { x = b; y = a; }
      rows.push({ x: x, y: y });
    });
    return rows;
  }

  root.GnhaVn2000 = {
    dmsToDeg: dmsToDeg,
    parseKtt: parseKtt,
    k0ForZone: k0ForZone,
    zone6Lon0: zone6Lon0,
    wgs84ToVn2000: wgs84ToVn2000,
    vn2000ToWgs84: vn2000ToWgs84,
    geoToTm: geoToTm,
    tmToGeo: tmToGeo,
    haversineM: haversineM,
    ringAreaM2: ringAreaM2,
    ringPerimeterM: ringPerimeterM,
    parseXyLines: parseXyLines,
    helmert: HELMERT
  };
})(window);
