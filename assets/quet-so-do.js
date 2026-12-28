/* Quét Sổ đỏ Gnhà — bản mẫu. Thương hiệu Gnhà. */
(function () {
  "use strict";

  /* Thửa mẫu 69, tờ 11 · 1046/17 Trường Sa: ngang 3,53 m × dài 13,87 m = 48,96 m² (khớp sổ mẫu ~48,1–48,99 m²) */
  var SAMPLE = [
    { diem: "1", x: 1193473.277, y: 603045.309, z: "", note: "Mẫu Sổ đỏ thửa 69, tờ 11" },
    { diem: "2", x: 1193487.147, y: 603045.309, z: "", note: "" },
    { diem: "3", x: 1193487.147, y: 603048.839, z: "", note: "" },
    { diem: "4", x: 1193473.277, y: 603048.839, z: "", note: "" }
  ];

  var state = {
    rows: [],
    zone: 3,
    lon0: 105.75,
    dN: 0,
    dE: 0,
    colorMode: "tt16",
    drawMode: false,
    draft: [],
    saved: false
  };

  var map, parcelLayer, pinMarker, p34Layer, p63Layer, qhLayer, gnhaTiles;
  var geo = { p34: null, p63: null, huyen: null, xa: null, qh: null };
  var colors = null;
  var ktt = null;
  var dem = null;
  var demMeta = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmt(n, d) {
    if (!isFinite(n)) return "—";
    d = d == null ? 2 : d;
    return n.toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function shiftedRows() {
    return state.rows.map(function (r) {
      return { diem: r.diem, x: Number(r.x) + state.dN, y: Number(r.y) + state.dE, z: r.z, note: r.note };
    });
  }

  function toLL(row) {
    var g = GnhaVn2000.vn2000ToWgs84(Number(row.x), Number(row.y), state.lon0, state.zone);
    return { lat: g.lat, lng: g.lng, x: Number(row.x), y: Number(row.y) };
  }

  function metrics() {
    var rows = shiftedRows();
    var pts = rows.map(function (r) { return { x: r.x, y: r.y }; });
    var edges = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      edges.push(Math.hypot(a.x - b.x, a.y - b.y));
    }
    return {
      rows: rows,
      area: pts.length >= 3 ? GnhaVn2000.ringAreaM2(pts) : 0,
      peri: pts.length >= 2 ? GnhaVn2000.ringPerimeterM(pts) : 0,
      edges: edges,
      ll: rows.map(toLL)
    };
  }

  function centroid(ll) {
    var lat = 0, lng = 0;
    ll.forEach(function (p) { lat += p.lat; lng += p.lng; });
    return { lat: lat / ll.length, lng: lng / ll.length };
  }

  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function csvText(m) {
    var lines = ["Điểm,X,Y,Z,Ghi chú,Cạnh L (m)"];
    m.rows.forEach(function (r, i) {
      lines.push([r.diem, r.x.toFixed(3), r.y.toFixed(3), r.z || "", '"' + String(r.note || "").replace(/"/g, '""') + '"', m.edges[i].toFixed(3)].join(","));
    });
    lines.push("");
    lines.push("Diện tích (m²)," + m.area.toFixed(3));
    lines.push("Chu vi (m)," + m.peri.toFixed(3));
    lines.push("Kinh tuyến trục," + state.lon0);
    lines.push("Múi chiếu," + state.zone + " độ");
    lines.push("Δ Bắc (m)," + state.dN);
    lines.push("Δ Đông (m)," + state.dE);
    return "\ufeff" + lines.join("\n");
  }

  function geojsonText(m) {
    var ring = m.ll.map(function (p) { return [Number(p.lng.toFixed(8)), Number(p.lat.toFixed(8))]; });
    if (ring.length) ring.push(ring[0]);
    return JSON.stringify({
      type: "FeatureCollection",
      features: [{
        type: "Feature",
        properties: {
          nguon: "Quét Sổ đỏ Gnhà",
          dien_tich_m2: Number(m.area.toFixed(3)),
          chu_vi_m: Number(m.peri.toFixed(3)),
          kinh_tuyen_truc: state.lon0,
          mui_chieu: state.zone,
          delta_bac_m: state.dN,
          delta_dong_m: state.dE
        },
        geometry: { type: "Polygon", coordinates: [ring] }
      }]
    }, null, 2);
  }

  function kmlText(m) {
    var coords = m.ll.map(function (p) { return p.lng.toFixed(8) + "," + p.lat.toFixed(8) + ",0"; });
    if (coords.length) coords.push(coords[0]);
    return '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Quét Sổ đỏ Gnhà</name><Placemark><name>Ranh thửa</name><Polygon><outerBoundaryIs><LinearRing><coordinates>' + coords.join(" ") + "</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>";
  }

  function dxfText(m) {
    var lines = ["0", "SECTION", "2", "ENTITIES", "0", "LWPOLYLINE", "8", "RANH_THUA", "90", String(m.rows.length), "70", "1"];
    m.rows.forEach(function (r) {
      lines.push("10", Number(r.y).toFixed(3), "20", Number(r.x).toFixed(3));
    });
    lines.push("0", "ENDSEC", "0", "EOF");
    return lines.join("\n");
  }

  function pointInRing(lng, lat, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      var hit = ((yi > lat) !== (yj > lat)) && (lng < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  }

  function pointInGeom(lng, lat, geom) {
    if (!geom) return false;
    if (geom.type === "Polygon") {
      if (!pointInRing(lng, lat, geom.coordinates[0])) return false;
      for (var h = 1; h < geom.coordinates.length; h++) if (pointInRing(lng, lat, geom.coordinates[h])) return false;
      return true;
    }
    if (geom.type === "MultiPolygon") {
      for (var i = 0; i < geom.coordinates.length; i++) {
        if (pointInGeom(lng, lat, { type: "Polygon", coordinates: geom.coordinates[i] })) return true;
      }
    }
    return false;
  }

  function findFeature(fc, lng, lat) {
    if (!fc) return null;
    for (var i = 0; i < fc.features.length; i++) {
      if (pointInGeom(lng, lat, fc.features[i].geometry)) return fc.features[i];
    }
    return null;
  }

  function ringCentroid(geom) {
    var ring = geom.type === "Polygon" ? geom.coordinates[0] : geom.coordinates[0][0];
    var x = 0, y = 0, n = 0;
    for (var i = 0; i < ring.length; i++) { x += ring[i][0]; y += ring[i][1]; n++; }
    return [y / n, x / n];
  }

  function colorKey(ma) {
    if (!ma || !colors) return null;
    var s = String(ma).replace(/^QHDD_/, "").replace(/^HT_/, "");
    if (colors.ky_hieu[s]) return s;
    var map = {
      QHDD_DAT_XD_O: "DAT_O_Nhomnhao",
      QHDD_DAT_HTKT_DuongGT: "DAT_HTKT_DuongGT",
      QHDD_DAT_XD_Congnghiep: "DAT_SX_Congnghiep",
      QHDD_DAT_KHAC_Songngoi: "DAT_KHAC_Songsuoi",
      QHDD_DAT_NN_Thuysan: "DAT_NN_Thuysan",
      QHDD_DAT_QPAN: "DAT_Quocphong",
      QHDD_DAT_XD_CayxanhTDTT: "DAT_HTXH_Theducthethao"
    };
    return map[ma] || null;
  }

  function paintColor(feature) {
    var key = colorKey(feature.properties.ma_tt16);
    if (key && colors) {
      var item = colors.ky_hieu[key];
      return state.colorMode === "gnha" ? item.gnha : item.tt16;
    }
    return feature.properties.mau || "#cccccc";
  }

  function renderLegend() {
    var box = $("qsdLegend");
    if (!box || !colors) return;
    var html = "";
    Object.keys(colors.ky_hieu).forEach(function (k) {
      var it = colors.ky_hieu[k];
      var hex = state.colorMode === "gnha" ? it.gnha : it.tt16;
      html += "<div><i style=\"background:" + esc(hex) + "\"></i>" + esc(it.ten) + "</div>";
    });
    box.innerHTML = html;
    $("qsdColorNote").textContent = state.colorMode === "gnha"
      ? "Đang dùng tông Gnhà dịu mắt cho môi giới và khách mua nhà trên điện thoại."
      : "Đang dùng chuẩn Bộ Xây dựng (TT 16/2025/TT-BXD), giữ mã màu pháp lý.";
  }

  function setColorMode(mode) {
    state.colorMode = mode;
    document.querySelectorAll("[data-qsd-color]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-qsd-color") === mode);
    });
    renderLegend();
    if (qhLayer) {
      qhLayer.setStyle(function (f) {
        return { color: "#0F2744", weight: 0.6, fillColor: paintColor(f), fillOpacity: 0.62 };
      });
    }
  }

  function drawCad(m) {
    var c = $("qsdCad");
    if (!c) return;
    var ctx = c.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = c.clientWidth || 320, h = c.clientHeight || 220;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e2e8f0";
    for (var gx = 0; gx < w; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (var gy = 0; gy < h; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
    if (!m.rows.length) {
      ctx.fillStyle = "#64748b";
      ctx.font = "600 14px Inter, sans-serif";
      ctx.fillText("Khung CAD mini 2D", 16, 28);
      return;
    }
    var xs = m.rows.map(function (r) { return r.y; });
    var ys = m.rows.map(function (r) { return r.x; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var pad = 36;
    var sx = (w - pad * 2) / Math.max(1e-6, maxX - minX);
    var sy = (h - pad * 2) / Math.max(1e-6, maxY - minY);
    var s = Math.min(sx, sy);
    function P(r) {
      return { x: pad + (r.y - minX) * s + ((w - pad * 2) - (maxX - minX) * s) / 2, y: h - pad - (r.x - minY) * s - ((h - pad * 2) - (maxY - minY) * s) / 2 };
    }
    var scr = m.rows.map(P);
    ctx.beginPath();
    scr.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.closePath();
    ctx.fillStyle = "rgba(234,88,12,.18)";
    ctx.fill();
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = "800 12px Inter, sans-serif";
    scr.forEach(function (p, i) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#0F2744";
      ctx.fill();
      ctx.fillStyle = "#0F2744";
      ctx.fillText(String(i + 1), p.x + 7, p.y - 7);
      var q = scr[(i + 1) % scr.length];
      ctx.fillStyle = "#9a3412";
      ctx.fillText(fmt(m.edges[i], 2) + " m", (p.x + q.x) / 2 + 4, (p.y + q.y) / 2 - 4);
    });
  }

  function renderTable() {
    var tb = $("qsdTbody");
    if (!tb) return;
    tb.innerHTML = state.rows.map(function (r, i) {
      return "<tr data-i=\"" + i + "\">" +
        "<td><input data-f=\"diem\" value=\"" + esc(r.diem) + "\"></td>" +
        "<td><input data-f=\"x\" value=\"" + esc(r.x) + "\"></td>" +
        "<td><input data-f=\"y\" value=\"" + esc(r.y) + "\"></td>" +
        "<td><input data-f=\"z\" value=\"" + esc(r.z || "") + "\"></td>" +
        "<td><input data-f=\"note\" value=\"" + esc(r.note || "") + "\"></td>" +
        "<td class=\"qsd-edge\"></td></tr>";
    }).join("");
  }

  function updateEdges(m) {
    document.querySelectorAll("#qsdTbody tr").forEach(function (tr, i) {
      var cell = tr.querySelector(".qsd-edge");
      if (cell) cell.textContent = m.edges[i] != null ? fmt(m.edges[i], 2) : "";
    });
  }

  function demAt(lat, lng) {
    if (!dem || !demMeta) return null;
    var px = Math.floor((lng - demMeta.originLng) / demMeta.step);
    var py = Math.floor((demMeta.originLat - lat) / demMeta.step);
    if (px < 0 || py < 0 || px >= demMeta.w || py >= demMeta.h) return null;
    var v = dem[py * demMeta.w + px];
    if (v === demMeta.nodata) return null;
    return v;
  }

  function inKhanhBinh(c) {
    return c.lng >= 105.02 && c.lng <= 105.09 && c.lat >= 9.11 && c.lat <= 9.20;
  }


  function districtName(name) {
    var t = String(name || "").trim();
    if (/^\d+$/.test(t)) return "Quận " + t;
    return t;
  }

  function nearestXa(lng, lat) {
    if (!geo.xa) return null;
    var best = null;
    geo.xa.features.forEach(function (f) {
      var c = ringCentroid(f.geometry);
      var dLat = (c[0] - lat) * 110540;
      var dLng = (c[1] - lng) * 111320 * Math.cos(lat * Math.PI / 180);
      var m = Math.hypot(dLat, dLng);
      if (!best || m < best.m) best = { f: f, m: m };
    });
    if (best && best.m <= 350) return best;
    return null;
  }

  function describePlace(c) {
    var p34 = findFeature(geo.p34, c.lng, c.lat);
    var p63 = findFeature(geo.p63, c.lng, c.lat);
    var hy = findFeature(geo.huyen, c.lng, c.lat);
    var xa = findFeature(geo.xa, c.lng, c.lat);
    var moi = p34 ? p34.properties.ten_tinh : (xa ? xa.properties.ten_tinh : "Chưa xác định");
    var cu = p63 ? p63.properties.ten_tinh : "Chưa xác định";
    var huyen = hy ? districtName(hy.properties.ten_huyen) : "";
    var near = "";
    if (!xa) {
      var n = nearestXa(c.lng, c.lat);
      if (n) { xa = n.f; near = " (gần ranh xã)"; }
    }
    var xaTen = xa ? ((xa.properties.loai ? xa.properties.loai + " " : "") + xa.properties.ten_xa + near) : "";
    return {
      moi: moi,
      cu: cu,
      huyen: huyen,
      xa: xaTen,
      text2: (xaTen ? xaTen + ", " : "") + moi,
      text3: (xaTen ? xaTen + ", " : "") + (huyen ? huyen + ", " : "") + cu
    };
  }

  function renderResult() {
    var box = $("qsdResult");
    if (!state.rows.length) {
      box.innerHTML = "<p class=\"qsd-note\">Chưa có ranh. Chụp hoặc đọc thử mẫu Sổ đỏ, hoặc chấm trên bản đồ.</p>";
      drawCad({ rows: [], edges: [] });
      return;
    }
    var m = metrics();
    updateEdges(m);
    var c = centroid(m.ll);
    var place = describePlace(c);
    var elev = demAt(c.lat, c.lng);
    var hasQh = inKhanhBinh(c);
    $("qsdArea").textContent = fmt(m.area, 2) + " m²";
    $("qsdPeri").textContent = fmt(m.peri, 2) + " m";
    $("qsdShiftVal").textContent = "Δ Bắc " + fmt(state.dN, 1) + " m · Δ Đông " + fmt(state.dE, 1) + " m";
    drawCad(m);
    var demText = elev == null
      ? "Chưa có dữ liệu"
      : fmt(elev, 1) + " m · DEM SRTM 30 m (lưới xem trước 0,02°), chưa phải cao độ đo đạc chính thức";
    box.innerHTML =
      "<div class=\"qsd-stat\">Diện tích " + fmt(m.area, 2) + " m² · Chu vi " + fmt(m.peri, 2) + " m</div>" +
      "<p><b>Vị trí tâm thửa:</b> " + c.lat.toFixed(6) + ", " + c.lng.toFixed(6) + "</p>" +
      "<p><b>Địa chỉ 2 cấp mới:</b> " + esc(place.text2) + "</p>" +
      "<p><b>Địa chỉ 3 cấp cũ:</b> " + esc(place.text3) + "</p>" +
      "<p><b>Cao độ DEM:</b> " + esc(demText) + "</p>" +
      "<p><b>Sơ bộ ranh thửa:</b> đã khép " + m.rows.length + " đỉnh trên bản đồ Gnhà.</p>" +
      (hasQh ? "<p><b>Sơ bộ QHPK:</b> vùng này có dữ liệu quy hoạch phân khu số hóa. Ký hiệu KH hiện trên bản đồ. Phần tỷ lệ dính quy hoạch, lộ giới và số quyết định đang khóa.</p>"
        : "<p><b>Sơ bộ QHPK:</b> nơi này chưa có dữ liệu QHPK số hóa trong bản mẫu. Vẫn hiện vị trí, địa giới mới/cũ và cao độ.</p>");

    var flows = $("qsdFlows");
    flows.hidden = false;
    var dir = "https://www.google.com/maps/dir/?api=1&destination=" + c.lat.toFixed(6) + "," + c.lng.toFixed(6);
    $("qsdDir").href = dir;
    $("qsdNoQh").hidden = hasQh;
    $("qsdPlaceLine").textContent = place.text2;
  }

  function drawParcel(fly) {
    if (!map || !state.rows.length) return;
    var m = metrics();
    var latlngs = m.ll.map(function (p) { return [p.lat, p.lng]; });
    if (parcelLayer) map.removeLayer(parcelLayer);
    parcelLayer = L.polygon(latlngs, { color: "#fb923c", weight: 4, fillColor: "#fdba74", fillOpacity: 0.28 }).addTo(map);
    var c = centroid(m.ll);
    if (pinMarker) map.removeLayer(pinMarker);
    pinMarker = L.marker([c.lat, c.lng], {
      icon: L.divIcon({
        className: "",
        html: '<div class="qsd-pin"><div class="dot"></div><div class="lab">Tâm thửa</div></div>',
        iconSize: [54, 90],
        iconAnchor: [27, 46]
      }),
      zIndexOffset: 800
    }).addTo(map);
    pinMarker.on("click", function () {
      map.flyTo([c.lat, c.lng], 18, { duration: 0.8 });
    });
    if (fly) map.flyToBounds(parcelLayer.getBounds().pad(0.8), { duration: 0.7, maxZoom: 18 });
    if (geo.qh && inKhanhBinh(c)) showQh(true);
  }

  function showQh(on) {
    if (!map || !geo.qh) return;
    if (qhLayer) { map.removeLayer(qhLayer); qhLayer = null; }
    if (!on) return;
    qhLayer = L.geoJSON(geo.qh, {
      style: function (f) { return { color: "#0F2744", weight: 0.6, fillColor: paintColor(f), fillOpacity: 0.62 }; },
      onEachFeature: function (f, layer) {
        var kh = f.properties.kh || "KH";
        layer.bindTooltip(String(kh), { permanent: true, direction: "center", className: "qsd-kh", opacity: 1 });
      }
    }).addTo(map);
    setTimeout(syncKh, 30);
  }

  function syncKh() {
    if (!map) return;
    var show = map.getZoom() >= 14;
    document.querySelectorAll("#qsdMap .qsd-kh").forEach(function (el) {
      el.style.display = show ? "" : "none";
    });
  }


  /* Giãn nhãn tỉnh: ở zoom toàn quốc, nhãn chồng nhau (nhất là phía Bắc) được đẩy lệch nhẹ;
     nếu vẫn chồng thì ẩn bớt, zoom vào thì bung đủ lại. */
  function declutterLabels() {
    if (!map) return;
    var els = [].slice.call(document.querySelectorAll("#qsdMap .leaflet-marker-icon.qsd-plab"));
    els.forEach(function (el) { el.style.marginTop = "0px"; el.style.marginLeft = "0px"; el.style.visibility = ""; el.dataset.g4hide = ""; });
    var z = map.getZoom();
    if (z >= 8) return;
    var placed = [];
    function rectOf(el) {
      var r = el.getBoundingClientRect();
      var mt = parseFloat(el.style.marginTop) || 0, ml = parseFloat(el.style.marginLeft) || 0;
      return { l: r.left, t: r.top, r: r.right, b: r.bottom, mt: mt, ml: ml };
    }
    function hit(a, b) { return !(a.r + 2 < b.l || b.r + 2 < a.l || a.b + 1 < b.t || b.b + 1 < a.t); }
    els.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
    els.forEach(function (el) {
      if (getComputedStyle(el).display === "none") return;
      var tries = [0, -12, 12, -22, 22, -32, 32];
      var ok = false;
      for (var i = 0; i < tries.length && !ok; i++) {
        el.style.marginTop = tries[i] + "px";
        var rc = el.getBoundingClientRect();
        var box = { l: rc.left, t: rc.top, r: rc.right, b: rc.bottom };
        if (!placed.some(function (q) { return hit(box, q); })) { placed.push(box); ok = true; }
      }
      if (!ok) { el.style.marginTop = "0px"; el.style.visibility = "hidden"; el.dataset.g4hide = "1"; }
    });
  }

  function addProvinceLabels(fc, cls) {
    var group = L.layerGroup();
    fc.features.forEach(function (f) {
      var c = ringCentroid(f.geometry);
      var name = f.properties.ten_tinh;
      var sap = String(f.properties.sap_nhap || "");
      var extra = sap && sap !== name && sap.toLowerCase().indexOf("không") < 0 ? "<br><span class=\"qsd-old\">" + esc(sap) + " (cũ)</span>" : "";
      L.marker(c, {
        interactive: false,
        icon: L.divIcon({ className: "qsd-plab " + cls, html: esc(name) + extra, iconSize: [120, 28], iconAnchor: [60, 14] })
      }).addTo(group);
    });
    return group;
  }

  function hoverText(latlng) {
    var p34 = findFeature(geo.p34, latlng.lng, latlng.lat);
    var p63 = findFeature(geo.p63, latlng.lng, latlng.lat);
    var hy = findFeature(geo.huyen, latlng.lng, latlng.lat);
    var xa = findFeature(geo.xa, latlng.lng, latlng.lat);
    if (!p34 && !p63 && !xa) return "Rê tới đất liền để xem Tỉnh – Huyện – Xã";
    var moi = p34 ? p34.properties.ten_tinh : (xa ? xa.properties.ten_tinh : "—");
    var cu = p63 ? p63.properties.ten_tinh : "—";
    var huyen = hy ? districtName(hy.properties.ten_huyen) : "—";
    var xaTen = xa ? ((xa.properties.loai ? xa.properties.loai + " " : "") + xa.properties.ten_xa) : (geo.xa ? "—" : "đang tải xã");
    return "Tỉnh mới: " + moi + " · Tỉnh cũ: " + cu + "<br>Huyện (cũ): " + huyen + " · Xã: " + xaTen;
  }

  function loadJson(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); });
  }

  function loadDem() {
    return fetch("./assets/quet-so-dem-02deg.json").then(function (r) { return r.json(); }).then(function (meta) {
      demMeta = meta;
      return fetch("./assets/quet-so-dem-02deg.bin.gz").then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
        var bytes = new Uint8Array(buf);
        var isGzip = bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
        if (isGzip && typeof DecompressionStream !== "undefined") {
          var stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
          return new Response(stream).arrayBuffer();
        }
        return buf;
      }).then(function (raw) {
        dem = new Int16Array(raw);
      });
    }).catch(function () { dem = null; });
  }

  function fillMeridians() {
    var sel = $("qsdKtt");
    if (!sel || !ktt) return;
    var html = "<optgroup label=\"63 tỉnh/thành cũ\">";
    ktt.cu63.forEach(function (r, i) {
      html += "<option value=\"cu:" + i + "\">" + esc(r.ten) + " (cũ) · " + esc(r.kttChu) + " · nay " + esc(r.moi) + "</option>";
    });
    html += "</optgroup><optgroup label=\"34 tỉnh/thành mới\">";
    ktt.moi34.forEach(function (r, i) {
      html += "<option value=\"moi:" + i + "\">" + esc(r.ten) + " (mới) · " + esc(r.kttChu) + "</option>";
    });
    html += "</optgroup>";
    sel.innerHTML = html;
    var idx = ktt.cu63.findIndex(function (r) { return r.ten.indexOf("Hồ Chí Minh") >= 0; });
    if (idx >= 0) sel.value = "cu:" + idx;
  }

  function applyMeridian() {
    var sel = $("qsdKtt");
    var v = sel.value || "";
    var parts = v.split(":");
    var i = Number(parts[1]);
    if (parts[0] === "moi" && ktt.moi34[i]) state.lon0 = ktt.moi34[i].ktt;
    else if (ktt.cu63[i]) state.lon0 = ktt.cu63[i].ktt;
    $("qsdKttNow").textContent = "Kinh tuyến trục đang dùng: " + state.lon0 + "° · múi " + state.zone + "°";
    if (state.rows.length) { drawParcel(true); renderResult(); }
  }

  function setRows(rows, fly) {
    state.rows = rows.map(function (r, i) {
      return { diem: r.diem || String(i + 1), x: Number(r.x), y: Number(r.y), z: r.z || "", note: r.note || "" };
    });
    state.dN = 0;
    state.dE = 0;
    renderTable();
    drawParcel(fly !== false);
    renderResult();
  }

  function parseTable(text) {
    var rows = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var nums = line.replace(/,/g, ".").match(/-?\d+(?:\.\d+)?/g);
      if (!nums || nums.length < 2) return;
      var a = parseFloat(nums[0]), b = parseFloat(nums[1]);
      if (nums.length >= 3 && Math.abs(a) < 1000) { a = parseFloat(nums[1]); b = parseFloat(nums[2]); }
      var x = a, y = b;
      if (a < 200000 && b > 200000) { x = b; y = a; }
      rows.push({ x: x, y: y });
    });
    return rows;
  }

  function llToVn(lat, lng) {
    var p = GnhaVn2000.wgs84ToVn2000(lat, lng, state.lon0, state.zone);
    return { x: p.x, y: p.y };
  }

  function initMap() {
    if (!window.L || map) return;
    map = L.map("qsdMap", { zoomControl: true, attributionControl: true }).setView([16.2, 106.3], 5);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Ảnh vệ tinh · nền bổ trợ trên bản đồ Gnhà"
    }).addTo(map);
    gnhaTiles = L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/79/{z}/{x}/{y}.png", {
      maxZoom: 21,
      maxNativeZoom: 19,
      opacity: 0.55,
      attribution: "Bản đồ Gnhà"
    });
    gnhaTiles.addTo(map);

    Promise.all([
      loadJson("./assets/quet-so-p34.geojson"),
      loadJson("./assets/quet-so-p63.geojson"),
      loadJson("./assets/quet-so-kinh-tuyen.json"),
      loadJson("./assets/bang_mau_web_gnha_2_che_do.json")
    ]).then(function (arr) {
      geo.p34 = arr[0];
      geo.p63 = arr[1];
      ktt = arr[2];
      colors = arr[3];
      fillMeridians();
      applyMeridian();
      renderLegend();
      p34Layer = L.geoJSON(geo.p34, { style: { color: "#f97316", weight: 1.4, fill: false } }).addTo(map);
      p63Layer = L.geoJSON(geo.p63, { style: { color: "#0F2744", weight: 0.8, dashArray: "4 4", fill: false } }).addTo(map);
      addProvinceLabels(geo.p34, "moi").addTo(map);
      loadJson("./assets/quet-so-huyen.geojson").then(function (d) { geo.huyen = d; if (state.rows.length) renderResult(); });
      loadJson("./assets/quet-so-xa.geojson").then(function (d) { geo.xa = d; if (state.rows.length) renderResult(); });
      loadJson("./assets/quet-so-qhpk-khanh-binh.geojson").then(function (d) { geo.qh = d; });
      loadDem().then(function () { if (state.rows.length) renderResult(); });
    }).catch(function (err) {
      $("qsdHover").textContent = "Chưa tải được lớp địa giới. " + (err && err.message ? err.message : "");
    });

    map.on("zoomend", syncKh);
    map.on("zoomend moveend", function () { setTimeout(declutterLabels, 60); });
    setTimeout(declutterLabels, 800);
    setTimeout(declutterLabels, 2500);
    map.on("mousemove", function (e) {
      $("qsdHover").innerHTML = hoverText(e.latlng);
    });
    map.on("click", function (e) {
      if (!state.drawMode) return;
      state.draft.push(e.latlng);
      if (state.draft.length >= 1) {
        var rows = state.draft.map(function (ll, i) {
          var vn = llToVn(ll.lat, ll.lng);
          return { diem: String(i + 1), x: vn.x, y: vn.y, z: "", note: "Chấm trên bản đồ" };
        });
        state.rows = rows;
        renderTable();
        if (rows.length >= 3) { drawParcel(false); renderResult(); }
      }
    });
  }

  function mount() {
    if ($("quet-so-do")) return;
    var anchor = document.getElementById("he-sinh-thai-ban-do") || document.getElementById("he-sinh-thai");
    if (!anchor) return;
    var sec = document.createElement("section");
    sec.id = "quet-so-do";
    sec.className = "qsd";
    sec.innerHTML =
      '<div class="wrap">' +
        '<span class="qsd-k">Quét Sổ đỏ Gnhà</span>' +
        "<h2>Quét Sổ đỏ Gnhà</h2>" +
        '<p class="lead">Chụp trang tọa độ Sổ đỏ hoặc chấm thẳng trên bản đồ. Gnhà vẽ ranh, tính diện tích và dẫn anh/chị đi tiếp. Người lớn tuổi không cần biết tọa độ.</p>' +
        '<div class="qsd-simple">' +
          '<button type="button" class="qsd-big pri" id="qsdUploadBtn">Chụp / tải ảnh trang tọa độ Sổ đỏ</button>' +
          '<button type="button" class="qsd-big sec" id="qsdDrawBtn">Chấm trực tiếp trên bản đồ / Khoanh vùng</button>' +
        "</div>" +
        '<input id="qsdFile" type="file" accept="image/*,.txt,.csv" hidden>' +
        '<img id="qsdPreview" class="qsd-preview" alt="Ảnh Sổ đỏ vừa tải">' +
        '<div class="qsd-help">' +
          '<button type="button" id="qsdSample">Đọc thử mẫu Sổ đỏ</button>' +
          '<a href="https://zalo.me/g/unnppt225" target="_blank" rel="noopener">Không rành bấm máy? Gửi ảnh Sổ qua Zalo</a>' +
          '<a href="tel:1900588857">Gọi 1900 58 88 57</a>' +
        "</div>" +
        '<div class="qsd-assist" id="qsdAssist">' +
          '<button type="button" class="qsd-ask" id="qsdAskBtn" aria-expanded="false">💬 Vướng chỗ nào? Hỏi trợ lý Gnhà dẫn tiếp</button>' +
          '<div class="qsd-askbox" id="qsdAskBox" hidden>' +
            '<p class="qsd-where">Anh/chị đang ở bước <b>Quét Sổ đỏ</b>: chọn cách đưa Sổ đỏ lên.</p>' +
            '<div class="qsd-qs"><button type="button" data-qa="chup">Tôi có ảnh trang tọa độ</button><button type="button" data-qa="cham">Sổ cũ không có tọa độ</button><button type="button" data-qa="mau">Xem thử một mẫu trước</button><button type="button" data-qa="gia">Kiểm tra pháp lý giá bao nhiêu?</button></div>' +
            '<p class="qsd-ans" id="qsdAns">Bấm một câu hỏi ở trên, Gnhà trả lời ngắn và đưa nút đi tiếp.</p>' +
            '<button type="button" class="qsd-go" id="qsdGo">📷 Chụp ảnh Sổ đỏ gửi lên</button>' +
            '<div class="qsd-short"><label class="qsd-shortbtn">📷 Chụp ảnh Sổ đỏ gửi lên<input id="qsdAskFile" type="file" accept="image/*" capture="environment" hidden></label><a href="tel:1900588857">📞 Gọi 1900 58 88 57</a><a href="https://zalo.me/g/unnppt225" target="_blank" rel="noopener">Zalo gửi ảnh Sổ</a></div>' +
          '</div>' +
        '</div>' +
        '<p class="qsd-note" id="qsdUploadNote">Sổ cũ không có bảng tọa độ thì bấm «Chấm trực tiếp trên bản đồ / Khoanh vùng».</p>' +
        '<div class="qsd-mode">' +
          '<button type="button" id="qsdAdvBtn">Chế độ chuyên sâu / Đo vẽ ▾</button>' +
          '<button type="button" data-qsd-color="tt16" class="on">Chuẩn Bộ Xây dựng (TT 16/2025/TT-BXD)</button>' +
          '<button type="button" data-qsd-color="gnha">Tông Gnhà dịu mắt</button>' +
        "</div>" +
        '<div class="qsd-adv" id="qsdAdv">' +
          '<div class="row">' +
            '<div><label for="qsdZone">Múi chiếu</label><select id="qsdZone"><option value="3">3°</option><option value="6">6°</option></select></div>' +
            '<div style="flex:1"><label for="qsdKtt">Kinh tuyến trục VN-2000 (63 tỉnh cũ và 34 tỉnh mới)</label><select id="qsdKtt"></select></div>' +
          "</div>" +
          '<p class="qsd-note" id="qsdKttNow"></p>' +
          '<p class="qsd-note">Sổ cũ, số tờ cũ, địa chỉ trước sáp nhập vẫn định vị được bằng tọa độ X, Y. X là hướng Bắc, Y là hướng Đông.</p>' +
          '<div style="overflow:auto"><table><thead><tr><th>Điểm</th><th>X</th><th>Y</th><th>Z</th><th>Ghi chú</th><th>Cạnh L (m)</th></tr></thead><tbody id="qsdTbody"></tbody></table></div>' +
          '<div class="qsd-shift" style="margin-top:8px">' +
            "<b>Dời thửa · tinh chỉnh sai số ΔXY</b>" +
            '<button type="button" data-shift="n+" >Bắc +0,5</button>' +
            '<button type="button" data-shift="n-">Bắc −0,5</button>' +
            '<button type="button" data-shift="n+1">Bắc +1</button>' +
            '<button type="button" data-shift="n-1">Bắc −1</button>' +
            '<button type="button" data-shift="e+">Đông +0,5</button>' +
            '<button type="button" data-shift="e-">Đông −0,5</button>' +
            '<button type="button" data-shift="e+1">Đông +1</button>' +
            '<button type="button" data-shift="e-1">Đông −1</button>' +
            '<label>Bắc <input id="qsdDN" type="range" min="-5" max="5" step="0.5" value="0"></label>' +
            '<label>Đông <input id="qsdDE" type="range" min="-5" max="5" step="0.5" value="0"></label>' +
            '<span id="qsdShiftVal">Δ Bắc 0 m · Δ Đông 0 m</span>' +
          "</div>" +
        "</div>" +
        '<div class="qsd-layout">' +
          '<div class="qsd-mapwrap">' +
            '<div id="qsdMap" aria-label="Bản đồ Gnhà quét Sổ đỏ"></div>' +
            '<div class="qsd-color">' +
              '<button type="button" data-qsd-color="tt16" class="on">Màu TT16</button>' +
              '<button type="button" data-qsd-color="gnha">Màu Gnhà</button>' +
            "</div>" +
            '<div class="qsd-hover" id="qsdHover">Rê chuột để xem Tỉnh – Huyện – Xã</div>' +
          "</div>" +
          '<div class="qsd-side">' +
            '<div class="qsd-card"><h3>Khung bản đồ CAD mini 2D</h3><canvas id="qsdCad"></canvas><div class="qsd-stat"><span id="qsdArea">—</span> · <span id="qsdPeri">—</span></div></div>' +
            '<div class="qsd-card"><h3>Kết quả trên thửa</h3><div id="qsdResult"></div></div>' +
            '<div class="qsd-card"><h3>Bảng màu quy hoạch · 33 vùng Mục 04</h3><p class="qsd-note" id="qsdColorNote"></p><div class="qsd-legend" id="qsdLegend"></div><button type="button" id="qsdOldNames" class="qsd-big sec" style="min-height:44px;font-size:15px;margin-top:8px;width:100%">Hiện tên 63 tỉnh cũ trên bản đồ</button><button type="button" id="qsdShowKb" class="qsd-big sec" style="min-height:48px;font-size:15px;margin-top:8px;width:100%">Xem ký hiệu KH vùng có QHPK số hóa</button></div>' +
          "</div>" +
        "</div>" +
        '<div class="qsd-flows" id="qsdFlows" hidden>' +
          '<div class="qsd-flow"><h3>1. Tra cứu quy hoạch &amp; pháp lý</h3>' +
            '<p id="qsdPlaceLine"></p>' +
            '<div class="qsd-lock">Quy hoạch chi tiết / lộ giới · Số Quyết định</div>' +
            '<div class="qsd-lock">Định giá · Giá khai thuế · Bảng giá đất</div>' +
            '<div class="qsd-lock">Xây dựng · Ngăn chặn</div>' +
            '<a class="pri" href="./ban-do-hop-nhat/index.html?tab=tra-cuu">Mở khóa tra lẻ 99.000 đ/lượt</a>' +
            '<a class="ghost" href="./ban-do-hop-nhat/index.html?tab=tra-cuu">Gói nhiều lượt từ 300.000 đ</a>' +
            '<a class="navy" href="./dich-vu-kiem-tra-bds-tron-goi.html">Trọn gói Luật sư 3.000.000 đ</a>' +
            '<a class="ghost" id="qsdNoQh" href="./ban-do-hop-nhat/index.html?tab=tra-cuu">Đặt chuyên viên Gnhà kiểm tra quy hoạch</a>' +
          "</div>" +
          '<div class="qsd-flow"><h3>2. Đăng tin &amp; Hội viên môi giới</h3>' +
            '<p>Gắn ảnh/video thật của thửa vừa quét, lưu lại để xem sau.</p>' +
            '<a class="pri" href="./ban-do-hop-nhat/index.html?tab=tin-dang">Đăng bán thửa này</a>' +
            '<button type="button" class="navy" id="qsdSave">Lưu thửa</button>' +
            '<a class="ghost" href="#canh-quan-3d">Xem 3D 360° / Tạo Video bay quanh thửa</a>' +
            '<a class="ghost" id="qsdDir" target="_blank" rel="noopener">Chỉ đường Google Maps</a>' +
            '<a class="navy" href="./dich-vu-hoi-vien-moi-gioi.html">Hội viên Môi giới 1.990.000 đ/năm</a>' +
            '<p class="qsd-note" id="qsdSaveNote"></p>' +
          "</div>" +
          '<div class="qsd-flow"><h3>3. Báo cáo TTQH &amp; thẩm định giá</h3>' +
            "<p>Xuất bảng thông số diện tích, chu vi, chiều dài cạnh và file CAD/GIS.</p>" +
            '<div class="qsd-export">' +
              '<button type="button" data-exp="dxf">Tải DXF</button>' +
              '<button type="button" data-exp="geojson">Tải GeoJSON</button>' +
              '<button type="button" data-exp="kml">Tải KML</button>' +
              '<button type="button" data-exp="csv">Tải CSV</button>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<p class="qsd-legal"><b>Căn cứ pháp lý:</b> QĐ 05/2007/QĐ-BTNMT (hệ tọa độ VN-2000) · Luật Đất đai 31/2024/QH15 · TT 16/2025/TT-BXD · Nghị quyết sắp xếp đơn vị hành chính năm 2025. <b>Nguồn:</b> kinh tuyến trục VN-2000 của 63 tỉnh cũ và 34 tỉnh mới; địa giới 34 tỉnh, 63 tỉnh cũ, huyện cũ và 3.321 xã; cao độ DEM SRTM; bảng màu 2 chế độ Mục 04. <b>Miễn trừ trách nhiệm:</b> kết quả quét Sổ đỏ trên bản mẫu Gnhà chỉ để hình dung và kiểm tra ban đầu, không thay Giấy chứng nhận, bản đồ địa chính, văn bản quy hoạch hay kết quả đo đạc của cơ quan nhà nước.</p>' +
      "</div>";
    anchor.insertAdjacentElement("afterend", sec);

    $("qsdUploadBtn").addEventListener("click", function () { $("qsdFile").click(); });
    $("qsdFile").addEventListener("change", function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      if (/text|csv/.test(f.type) || /\.(txt|csv)$/i.test(f.name)) {
        var rd = new FileReader();
        rd.onload = function () {
          var rows = parseTable(String(rd.result));
          if (rows.length >= 3) setRows(rows, true);
          else $("qsdUploadNote").textContent = "Tệp chưa có đủ tọa độ. Hãy dán bảng ở chế độ chuyên sâu hoặc gọi 1900 58 88 57.";
        };
        rd.readAsText(f);
        return;
      }
      var img = $("qsdPreview");
      img.src = URL.createObjectURL(f);
      img.style.display = "block";
      $("qsdUploadNote").textContent = "Đã nhận ảnh Sổ đỏ. Bấm «Đọc thử mẫu Sổ đỏ» để xem cách máy đọc bảng tọa độ, hoặc mở chế độ chuyên sâu để nhập/sửa bảng. Nếu ảnh khó đọc, gửi Zalo hoặc gọi 1900 58 88 57.";
    });
    $("qsdSample").addEventListener("click", function () {
      var img = $("qsdPreview");
      img.src = "./assets/so-mau-trang-2.jpg";
      img.style.display = "block";
      setRows(SAMPLE, true);
      $("qsdUploadNote").textContent = "Đã đọc thử mẫu Sổ đỏ thửa 69, tờ 11 (TP. Hồ Chí Minh cũ). Bảng tọa độ đã lên bản đồ Gnhà.";
    });
    $("qsdDrawBtn").addEventListener("click", function () {
      state.drawMode = !state.drawMode;
      state.draft = [];
      $("qsdDrawBtn").textContent = state.drawMode ? "Đang khoanh vùng: chạm từng góc thửa trên bản đồ" : "Chấm trực tiếp trên bản đồ / Khoanh vùng";
      $("qsdMap").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("qsdAdvBtn").addEventListener("click", function () {
      $("qsdAdv").classList.toggle("on");
      var on = $("qsdAdv").classList.contains("on");
      document.getElementById("quet-so-do").classList.toggle("qsd-deep", on);
      this.textContent = on ? "Đóng chế độ chuyên sâu / Đo vẽ ▴" : "Chế độ chuyên sâu / Đo vẽ ▾";
      setTimeout(function () { if (map) map.invalidateSize(); }, 80);
    });
    document.querySelectorAll("[data-qsd-color]").forEach(function (b) {
      b.addEventListener("click", function () { setColorMode(b.getAttribute("data-qsd-color")); });
    });
    $("qsdZone").addEventListener("change", function () {
      state.zone = Number($("qsdZone").value) === 6 ? 6 : 3;
      applyMeridian();
    });
    $("qsdKtt").addEventListener("change", applyMeridian);
    $("qsdTbody").addEventListener("change", function (e) {
      var inp = e.target;
      var tr = inp.closest("tr");
      if (!tr) return;
      var i = Number(tr.getAttribute("data-i"));
      var f = inp.getAttribute("data-f");
      if (!state.rows[i] || !f) return;
      state.rows[i][f] = (f === "x" || f === "y") ? Number(String(inp.value).replace(",", ".")) : inp.value;
      drawParcel(false);
      renderResult();
    });
    sec.querySelectorAll("[data-shift]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-shift");
        var step = k.indexOf("1") >= 0 ? 1 : 0.5;
        var sign = k.indexOf("-") >= 0 ? -1 : 1;
        if (k.charAt(0) === "n") state.dN += sign * step;
        else state.dE += sign * step;
        $("qsdDN").value = String(state.dN);
        $("qsdDE").value = String(state.dE);
        drawParcel(false);
        renderResult();
      });
    });
    $("qsdDN").addEventListener("input", function () { state.dN = Number($("qsdDN").value); drawParcel(false); renderResult(); });
    $("qsdDE").addEventListener("input", function () { state.dE = Number($("qsdDE").value); drawParcel(false); renderResult(); });
    sec.querySelectorAll("[data-exp]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.rows.length < 3) return;
        var m = metrics();
        var kind = b.getAttribute("data-exp");
        if (kind === "dxf") download("quet-so-do-gnha.dxf", dxfText(m), "application/dxf");
        if (kind === "geojson") download("quet-so-do-gnha.geojson", geojsonText(m), "application/geo+json");
        if (kind === "kml") download("quet-so-do-gnha.kml", kmlText(m), "application/vnd.google-earth.kml+xml");
        if (kind === "csv") download("quet-so-do-gnha.csv", csvText(m), "text/csv;charset=utf-8");
      });
    });
    $("qsdSave").addEventListener("click", function () {
      if (state.rows.length < 3) return;
      var m = metrics();
      localStorage.setItem("gnha-luu-thua-quet-so", JSON.stringify({ rows: m.rows, lon0: state.lon0, zone: state.zone, area: m.area }));
      $("qsdSaveNote").textContent = "Đã lưu thửa trên máy này để xem lại sau.";
    });
    $("qsdOldNames").addEventListener("click", function () {
      var wrap = document.querySelector("#qsdMap");
      wrap.classList.toggle("qsd-show-old");
      if (geo.p63 && !window.__qsdOldLayer) {
        window.__qsdOldLayer = addProvinceLabels(geo.p63, "cu");
      }
      var showOld = wrap.classList.contains("qsd-show-old");
      document.querySelectorAll(".qsd-plab.moi").forEach(function (el) { el.style.display = showOld ? "none" : ""; });
      if (window.__qsdOldLayer) {
        if (showOld) window.__qsdOldLayer.addTo(map);
        else map.removeLayer(window.__qsdOldLayer);
      }
      map.setView([16.2, 106.8], 6);
    });
    $("qsdShowKb").addEventListener("click", function () {
      if (!geo.qh || !map) return;
      showQh(true);
      var b = L.geoJSON(geo.qh).getBounds();
      map.flyToBounds(b, { duration: 0.8 });
    });

    (function () {
      var btn = $("qsdAskBtn"), box = $("qsdAskBox"), ans = $("qsdAns"), go = $("qsdGo");
      if (!btn) return;
      var next = "upload";
      btn.addEventListener("click", function () {
        var open = box.hidden;
        box.hidden = !open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      box.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-qa]");
        if (!b) return;
        var q = b.dataset.qa;
        if (q === "chup") { ans.textContent = "Bấm nút cam «Chụp / tải ảnh trang tọa độ Sổ đỏ», chọn ảnh. Gnhà tự đọc tọa độ, vẽ ranh và tính diện tích."; go.textContent = "📷 Chụp / tải ảnh trang tọa độ Sổ đỏ"; next = "upload"; }
        else if (q === "cham") { ans.textContent = "Sổ cũ không có bảng tọa độ thì bấm «Chấm trực tiếp trên bản đồ / Khoanh vùng», rồi chạm từng góc thửa trên bản đồ Gnhà."; go.textContent = "🗺️ Chấm trực tiếp trên bản đồ"; next = "draw"; }
        else if (q === "mau") { ans.textContent = "Bấm «Đọc thử mẫu Sổ đỏ» để xem Gnhà đọc một Sổ mẫu, chưa cần gửi Sổ của anh/chị."; go.textContent = "Đọc thử mẫu Sổ đỏ"; next = "sample"; }
        else { ans.textContent = "Tra lẻ 99.000 đ/lượt · 1 tháng 300.000 đ · 3 tháng 750.000 đ · 6 tháng 1.200.000 đ · 12 tháng 1.500.000 đ · Chuyên gia 1–1 1.000.000 đ · Trọn gói 6 thông tin có Luật sư 3.000.000 đ. Bộ giá trị miễn phí 100%."; go.textContent = "📷 Chụp ảnh Sổ đỏ gửi lên"; next = "upload"; }
      });
      go.addEventListener("click", function () {
        if (next === "draw") $("qsdDrawBtn").click();
        else if (next === "sample") $("qsdSample").click();
        else $("qsdUploadBtn").click();
      });
      $("qsdAskFile").addEventListener("change", function () {
        var f = $("qsdFile");
        if (!this.files || !this.files.length || !f) return;
        try { f.files = this.files; f.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { $("qsdUploadBtn").click(); }
      });
    })();

    initMap();
    if (location.hash === "#quet-so-do") setTimeout(function () { sec.scrollIntoView(); }, 400);
  }

  function boot() {
    mount();
    if (!document.getElementById("quet-so-do")) setTimeout(mount, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
