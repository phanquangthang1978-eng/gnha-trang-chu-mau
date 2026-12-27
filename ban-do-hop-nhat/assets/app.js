/* Gnhà · Bản đồ Quy hoạch thế hệ mới — bản thiết kế Phần 2 (tĩnh, không backend) */
(function () {
"use strict";
var HOME = "https://phanquangthang1978-eng.github.io/gnha-trang-chu-mau/trang-chu-cu-nang-cap.html";
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var isMobile = function () { return window.innerWidth <= 980; };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function num(n, d) { return n == null || isNaN(n) ? "—" : Number(n).toFixed(d == null ? 2 : d); }
function fmt(n, d) { if (n == null || n === "" || isNaN(n)) return "—"; return Number(n).toLocaleString("vi-VN", { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: 0 }); }
var toastT;
function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 3200); }

/* ---------- VN-2000 ↔ WGS84 (TM + Helmert 7 tham số, QĐ 05/2007/QĐ-BTNMT; chiều datum đã hiệu chỉnh khớp pyproj của dây chuyền đóng gói) ---------- */
var VN = (function () {
  var A = 6378137.0, F = 1 / 298.257223563, E2 = F * (2 - F), EP2 = E2 / (1 - E2), FE = 500000;
  var H = { dx: -191.90441429, dy: -39.30318279, dz: -111.45032835, rx: -0.00928836, ry: 0.01975479, rz: -0.00427372, ds: 0.252906278 };
  var d2r = function (d) { return d * Math.PI / 180; }, r2d = function (r) { return r * 180 / Math.PI; };
  function geo2ecef(lat, lng) { var p = d2r(lat), l = d2r(lng), s = Math.sin(p), N = A / Math.sqrt(1 - E2 * s * s); return { x: N * Math.cos(p) * Math.cos(l), y: N * Math.cos(p) * Math.sin(l), z: N * (1 - E2) * s }; }
  function ecef2geo(x, y, z) { var l = Math.atan2(y, x), p = Math.atan2(z, Math.sqrt(x * x + y * y)), N; for (var i = 0; i < 6; i++) { var s = Math.sin(p); N = A / Math.sqrt(1 - E2 * s * s); p = Math.atan2(z + E2 * N * s, Math.sqrt(x * x + y * y)); } return { lat: r2d(p), lng: r2d(l) }; }
  function helmert(e, inv) { var dx = H.dx, dy = H.dy, dz = H.dz, k = 1 + H.ds * 1e-6, rx = d2r(H.rx / 3600), ry = d2r(H.ry / 3600), rz = d2r(H.rz / 3600); if (inv) { dx = -dx; dy = -dy; dz = -dz; rx = -rx; ry = -ry; rz = -rz; k = 1 - H.ds * 1e-6; } return { x: dx + k * (e.x - rz * e.y + ry * e.z), y: dy + k * (rz * e.x + e.y - rx * e.z), z: dz + k * (-ry * e.x + rx * e.y + e.z) }; }
  function marc(p) { return A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 * E2 * E2 / 256) * p - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * E2 * E2 * E2 / 1024) * Math.sin(2 * p) + (15 * E2 * E2 / 256 + 45 * E2 * E2 * E2 / 1024) * Math.sin(4 * p) - (35 * E2 * E2 * E2 / 3072) * Math.sin(6 * p)); }
  function geo2tm(lat, lng, lon0, k0) { var p = d2r(lat), l = d2r(lng), l0 = d2r(lon0), sp = Math.sin(p), cp = Math.cos(p), tp = Math.tan(p), N = A / Math.sqrt(1 - E2 * sp * sp), T = tp * tp, C = EP2 * cp * cp, AA = (l - l0) * cp, M = marc(p); return { x: k0 * (M + N * tp * (AA * AA / 2 + (5 - T + 9 * C + 4 * C * C) * Math.pow(AA, 4) / 24 + (61 - 58 * T + T * T + 600 * C - 330 * EP2) * Math.pow(AA, 6) / 720)), y: FE + k0 * N * (AA + (1 - T + C) * Math.pow(AA, 3) / 6 + (5 - 18 * T + T * T + 72 * C - 58 * EP2) * Math.pow(AA, 5) / 120) }; }
  function tm2geo(north, east, lon0, k0) { var M = north / k0, mu = M / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 * E2 * E2 / 256)), e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2)); var p1 = mu + (3 * e1 / 2 - 27 * Math.pow(e1, 3) / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * Math.pow(e1, 4) / 32) * Math.sin(4 * mu) + (151 * Math.pow(e1, 3) / 96) * Math.sin(6 * mu) + (1097 * Math.pow(e1, 4) / 512) * Math.sin(8 * mu); var s1 = Math.sin(p1), c1 = Math.cos(p1), t1 = Math.tan(p1), N1 = A / Math.sqrt(1 - E2 * s1 * s1), R1 = A * (1 - E2) / Math.pow(1 - E2 * s1 * s1, 1.5), T1 = t1 * t1, C1 = EP2 * c1 * c1, D = (east - FE) / (N1 * k0); var lat = p1 - (N1 * t1 / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * EP2) * Math.pow(D, 4) / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * EP2 - 3 * C1 * C1) * Math.pow(D, 6) / 720); var lng = d2r(lon0) + (D - (1 + 2 * T1 + C1) * Math.pow(D, 3) / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * EP2 + 24 * T1 * T1) * Math.pow(D, 5) / 120) / c1; return { lat: r2d(lat), lng: r2d(lng) }; }
  return {
    wgsToVn: function (lat, lng, ktt) { var e = geo2ecef(lat, lng), h = helmert(e, true), g = ecef2geo(h.x, h.y, h.z); return geo2tm(g.lat, g.lng, ktt, 0.9999); },
    vnToWgs: function (xNorth, yEast, ktt) { var g = tm2geo(xNorth, yEast, ktt, 0.9999), e = geo2ecef(g.lat, g.lng), h = helmert(e, false); return ecef2geo(h.x, h.y, h.z); }
  };
})();

/* ---------- Dữ liệu xã mẫu (bộ đóng gói GNHA_TT16_V1) ---------- */
var XA = {
  kb: { id: "kb", ten: "Xã Khánh Bình", maMoi: "32110", moi: "Xã Khánh Bình", tinhMoi: "Cà Mau", cu: "Xã Khánh Bình", huyenCu: "Trần Văn Thời", tinhCu: "Cà Mau", ktt: 104.5, kttTxt: "104°30′", thua: true, qd: "1852/QĐ-UBND", tenQd: "Đồ án điều chỉnh Quy hoạch sử dụng đất đến năm 2030 của Huyện Trần Văn Thời, tỉnh Cà Mau", capQd: "Cấp huyện/quận", nguon: "Kho dữ liệu quy hoạch Gnhà", file: "QHPK_CaMau_TranVanThoi_KhanhBinh_Ban01_20261214-0925", ocr: true },
  hv: { id: "hv", ten: "Xã Hàng Vịnh (cũ)", maMoi: "32191", moi: "Xã Năm Căn", tinhMoi: "Cà Mau", cu: "Xã Hàng Vịnh", huyenCu: "Năm Căn", tinhCu: "Cà Mau", ktt: 104.5, kttTxt: "104°30′", thua: true, qd: null, tenQd: null, capQd: null, nguon: "Kho dữ liệu quy hoạch Gnhà", file: "QHPK_CaMau_NamCan_HangVinh_Ban01_20261213-2127", ocr: true },
  ln: { id: "ln", ten: "Xã Lộc Ninh (cũ)", maMoi: "31843", moi: "Xã Hồng Dân", tinhMoi: "Cà Mau", cu: "Xã Lộc Ninh", huyenCu: "Hồng Dân", tinhCu: "Bạc Liêu", ktt: 105.0, kttTxt: "105°00′", thua: false, qd: "556/QĐ-UBND", tenQd: "Đồ án Quy hoạch sử dụng đất đến năm 2030 huyện Hồng Dân", capQd: "Cấp huyện/quận", nguon: "Kho dữ liệu quy hoạch Gnhà", file: "QHPK_BacLieu_HongDan_LocNinh_Ban01_20261227-1246", ocr: false }
};
var CANH_BAO = { binh_thuong: "Bình thường", vung_trung_ngap: "Vùng trũng ngập", dat_doc: "Đất dốc" };
var LUC = { LUC: "Đất trồng lúa", CLN: "Đất trồng cây lâu năm", NTS: "Đất nuôi trồng thủy sản", ONT: "Đất ở tại nông thôn", ODT: "Đất ở tại đô thị", DGT: "Đất giao thông", BHK: "Đất trồng cây hằng năm khác", SON: "Đất sông, ngòi, kênh, rạch, suối", DTL: "Đất thủy lợi", DGD: "Đất giáo dục", DNL: "Đất công trình năng lượng", TMD: "Đất thương mại, dịch vụ", NTD: "Đất nghĩa trang", DSH: "Đất sinh hoạt cộng đồng", TIN: "Đất tín ngưỡng", DYT: "Đất y tế", TSC: "Đất trụ sở cơ quan", SKC: "Đất cơ sở sản xuất phi nông nghiệp", CQP: "Đất quốc phòng", RSX: "Đất rừng sản xuất", DBV: "Đất bãi thải, xử lý chất thải", DCH: "Đất chợ", DVH: "Đất văn hóa", CAN: "Đất an ninh", DDT: "Đất di tích", TON: "Đất tôn giáo" };

var cache = {};
function loadJson(name) { if (!cache[name]) cache[name] = fetch("./data/" + name).then(function (r) { if (!r.ok) throw new Error(name + " " + r.status); return r.json(); }); return cache[name]; }
function decode(d) {
  var keys = d.keys, out = [];
  d.rows.forEach(function (r) {
    var p = { fid: r[0] };
    for (var i = 1; i < keys.length; i++) p[keys[i]] = d.dicts[keys[i]][r[i]];
    var rings = r[r.length - 1].map(function (flat) { var ll = []; for (var j = 0; j < flat.length; j += 2) ll.push([flat[j + 1] / 1e6, flat[j] / 1e6]); return ll; });
    out.push({ p: p, rings: rings });
  });
  return out;
}

/* ---------- Bản đồ ---------- */
var map = L.map("map", { zoomControl: false, attributionControl: true, preferCanvas: true }).setView([9.1535, 105.0560], 16);
var baseGiao = L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", { maxZoom: 21, attribution: "© Google · Dữ liệu quy hoạch: bộ đóng gói Gnhà GNHA_TT16_V1" });
var baseVeTinh = L.tileLayer("https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}", { maxZoom: 21, attribution: "© Google · Dữ liệu quy hoạch: bộ đóng gói Gnhà GNHA_TT16_V1" });
baseGiao.addTo(map);
var paneQh = map.createPane("qh"); paneQh.style.zIndex = 410;
var paneThua = map.createPane("thua"); paneThua.style.zIndex = 430;
var paneSel = map.createPane("sel"); paneSel.style.zIndex = 450;
var paneTop = map.createPane("topx"); paneTop.style.zIndex = 470;

var S = { xa: "kb", lv: 3, mode: "moi", base: "giao", qh: true, thua: true, tt16: false, dem: false, trung: false, op: 0.62, sel: null, selQh: null, tab: "sothua", view: "search", rail: "qh", pick: false, measure: null, addrMode: "moi" };
var DATA = {}; // xa -> {qh:[], thua:[], join:{}, qhLayer, thuaLayer, byFid:{}}
var selLayer = null, ocrLayer = null, measureLayer = L.layerGroup().addTo(map), pickMarker = null;

function qhColor(p) {
  if (S.tt16) return p.mau_hex_tt16 || "#E5E7EB";
  return p.ma_mau || "#F1F5F9";
}
function demColor(p) {
  if (S.trung && p.canh_bao_dh === "vung_trung_ngap") return "#2563EB";
  var v = p.cao_do_m; if (v == null) return "#E5E7EB";
  if (v < 1.5) return "#93C5FD"; if (v < 3) return "#BBF7D0"; if (v < 5) return "#FDE68A"; return "#FDBA74";
}
function styleQh(f) { var p = f._p; return { pane: "qh", color: "#ffffff", weight: 0.6, opacity: 0.8, fillColor: qhColor(p), fillOpacity: S.op, interactive: false }; }
function styleThua(f) {
  var p = f._p, fill = "transparent", fo = 0;
  if (S.dem || S.trung) { fill = S.trung && !S.dem ? (p.canh_bao_dh === "vung_trung_ngap" ? "#2563EB" : "transparent") : demColor(p); fo = (S.trung && !S.dem && p.canh_bao_dh !== "vung_trung_ngap") ? 0 : 0.55; }
  return { pane: "thua", color: S.base === "vetinh" ? "#FDE68A" : "#B45309", weight: map.getZoom() >= 17 ? 1.1 : 0.6, opacity: 0.9, fillColor: fill, fillOpacity: fo };
}
function buildLayers(id) {
  var D = DATA[id];
  if (D.qh) {
    D.qhLayer = L.layerGroup(D.qh.map(function (o) { var f = L.polygon(o.rings, styleQh({ _p: o.p })); f._p = o.p; return f; }));
    D.qhByFid = {}; D.qh.forEach(function (o) { D.qhByFid[o.p.fid] = o; });
  }
  if (D.thua) {
    D.thuaByFid = {};
    D.thuaLayer = L.layerGroup(D.thua.map(function (o) {
      var f = L.polygon(o.rings, styleThua({ _p: o.p })); f._p = o.p; f._xa = id; D.thuaByFid[o.p.fid] = f;
      f.on("click", function (e) { if (S.measure || S.pick) return; L.DomEvent.stopPropagation(e); selectParcel(id, o.p.fid); });
      f.on("mouseover", function () { if (S.sel !== o.p.fid || S.xa !== id) f.setStyle({ weight: 2.2 }); });
      f.on("mouseout", function () { f.setStyle(styleThua(f)); });
      return f;
    }));
  }
}
function loadXa(id) {
  if (DATA[id] && DATA[id].ready) return Promise.resolve(DATA[id]);
  var jobs = [loadJson(id + "_qhpk.json")];
  if (XA[id].thua) { jobs.push(loadJson(id + "_thua.json")); jobs.push(loadJson(id + "_join.json")); }
  toast("Đang tải dữ liệu " + XA[id].ten + "…");
  return Promise.all(jobs).then(function (r) {
    var D = DATA[id] = DATA[id] || {};
    D.qh = decode(r[0]);
    if (XA[id].thua) { D.thua = decode(r[1]); D.join = r[2]; }
    buildLayers(id); D.ready = true;
    return D;
  });
}
function clearDataLayers() { Object.keys(DATA).forEach(function (k) { var D = DATA[k]; if (D.qhLayer) map.removeLayer(D.qhLayer); if (D.thuaLayer) map.removeLayer(D.thuaLayer); }); }
function showXaLayers() {
  clearDataLayers();
  var D = DATA[S.xa]; if (!D) return;
  if (S.qh && D.qhLayer) D.qhLayer.addTo(map);
  if (S.thua && D.thuaLayer) D.thuaLayer.addTo(map);
  restyleAll();
}
function restyleAll() {
  var D = DATA[S.xa]; if (!D) return;
  if (D.qhLayer) D.qhLayer.eachLayer(function (f) { f.setStyle(styleQh(f)); });
  if (D.thuaLayer) D.thuaLayer.eachLayer(function (f) { f.setStyle(styleThua(f)); });
  if (D.qhLayer && !D.thuaLayer) { D.qhLayer.eachLayer(function (f) { f.options.interactive = true; if (!f._clk) { f._clk = true; f.on("click", function (e) { if (S.measure || S.pick) return; L.DomEvent.stopPropagation(e); selectQh(S.xa, f._p.fid); }); } }); }
}
function fitXa(id) {
  var D = DATA[id]; var g = D.thuaLayer || D.qhLayer; if (!g) return;
  var b = null; g.eachLayer(function (f) { b = b ? b.extend(f.getBounds()) : L.latLngBounds(f.getBounds().getSouthWest(), f.getBounds().getNorthEast()); });
  if (b) map.fitBounds(b, { padding: [20, 20], animate: false });
}
function goXa(id, lv, keepView) {
  S.xa = id;
  return loadXa(id).then(function () {
    clearSel();
    showXaLayers();
    if (!keepView) {
      if (lv === 2 || !XA[id].thua) fitXa(id);
      else map.setView(id === "kb" ? [9.1616, 105.0772] : [8.7735, 105.0412], 18, { animate: false });
    }
    setLevel(lv || (XA[id].thua ? 3 : 2), true);
    renderPanel(); renderLegend(); updateHudAddr();
  }).catch(function (e) { toast("Không tải được dữ liệu: " + e.message); });
}

/* ---------- Chọn thửa ---------- */
function clearSel() { if (selLayer) { map.removeLayer(selLayer); selLayer = null; } S.sel = null; S.selQh = null; }
function selectParcel(id, fid, opts) {
  opts = opts || {};
  var D = DATA[id]; var f = D.thuaByFid[fid]; if (!f) return;
  clearSel(); S.xa = id; S.sel = fid;
  selLayer = L.polygon(f.getLatLngs(), { pane: "sel", color: "#EA580C", weight: 3.5, fillColor: "#FDBA74", fillOpacity: 0.35, interactive: false }).addTo(map);
  if (!opts.noFit) { var pad = isMobile() ? { paddingTopLeft: [20, 60], paddingBottomRight: [20, 20] } : { padding: [40, 40] }; map.fitBounds(f.getBounds(), Object.assign({ maxZoom: 19 }, pad)); }
  S.view = "result"; S.rail = "qh"; setRailOn("qh");
  renderPanel();
  if (isMobile()) setSheet(true);
}
function selectQh(id, fid) {
  var D = DATA[id]; var o = D.qhByFid[fid]; if (!o) return;
  clearSel(); S.selQh = fid;
  selLayer = L.polygon(o.rings, { pane: "sel", color: "#EA580C", weight: 3.5, fillColor: "#FDBA74", fillOpacity: 0.25, interactive: false }).addTo(map);
  S.view = "qhresult"; renderPanel(); if (isMobile()) setSheet(true);
}
function parcelInfo(id, fid) {
  var D = DATA[id], f = D.thuaByFid[fid], p = f._p, xa = XA[id];
  var parts = (D.join[String(fid)] || []).map(function (x) { var q = D.qhByFid[x[0]]; return { q: q ? q.p : null, pct: x[1] }; }).filter(function (x) { return x.q; });
  var c = f.getBounds().getCenter();
  var vn = VN.wgsToVn(c.lat, c.lng, xa.ktt);
  return { p: p, parts: parts, c: c, vn: vn, xa: xa, f: f };
}

/* ---------- Panel ---------- */
function adminNew(xa, p) { return (p && p.xa_moi ? p.xa_moi : xa.moi) + ", tỉnh " + xa.tinhMoi; }
function adminOld(xa) { return xa.cu + ", huyện " + xa.huyenCu + ", tỉnh " + xa.tinhCu; }
function qdText(xa) { return xa.qd ? xa.qd : "Chưa có số Quyết định trong bộ đóng gói"; }

function searchHtml() {
  var xa = XA[S.xa];
  var tabs = [["sothua", "Số thửa"], ["diachi", "Địa chỉ"], ["toado", "Toạ độ"], ["hinhanh", "Hình ảnh"]];
  var h = '<h1 class="ptitle">Tra cứu thông tin quy hoạch</h1>' +
    '<p class="plead">Vui lòng nhập thông tin dưới đây hoặc chọn trực tiếp trên bản đồ. <a href="#" data-act="help">Xem hướng dẫn</a><br>Cần rà cả ngăn chặn, xây dựng, định giá và thuế? <a href="' + HOME + '#dich-vu-phap-ly">Xem dịch vụ kiểm tra pháp lý nhà đất trọn gói</a>.</p>' +
    '<div class="guide"><h3>Video hướng dẫn cách tra cứu &amp; Minh họa kết quả khách hàng nhận được</h3><p>Xem quy trình 3 bước tra cứu và những gì khách nhận sau khi tra: ranh thửa, tỷ lệ QHPK, số Quyết định, cao độ DEM, địa chỉ 2 cấp mới / 3 cấp cũ và Báo cáo TTQH.</p><button type="button" data-guide="1">▶ Xem hướng dẫn &amp; kết quả mẫu</button></div>' + '<div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (S.tab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + "</div>";
  if (S.tab === "sothua") {
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span class="lbl" style="margin:0">Đơn vị hành chính</span><div class="seg" id="segAddr"><button type="button" data-am="moi" class="' + (S.addrMode === "moi" ? "on" : "") + '">2 cấp mới</button><button type="button" data-am="cu" class="' + (S.addrMode === "cu" ? "on" : "") + '">3 cấp cũ</button></div></div>';
    if (S.addrMode === "moi") {
      h += '<div class="fld"><label>Tỉnh / Thành phố</label><select id="fTinh"><option>Cà Mau (mới)</option></select></div>' +
        '<div class="fld"><label>Phường / Xã</label><select id="fXa"><option value="kb">Xã Khánh Bình</option><option value="hv">Xã Năm Căn (gồm xã Hàng Vịnh cũ)</option><option value="ln">Xã Hồng Dân (gồm xã Lộc Ninh cũ, Bạc Liêu cũ)</option></select></div>';
    } else {
      h += '<div class="fld"><label>Tỉnh / Thành phố</label><select id="fTinh"><option value="kb">Cà Mau</option><option value="ln">Bạc Liêu</option></select></div>' +
        '<div class="fld"><label>Quận / Huyện</label><select id="fHuyen"><option>—</option></select></div>' +
        '<div class="fld"><label>Phường / Xã</label><select id="fXa"><option>—</option></select></div>';
    }
    h += '<div class="two"><div class="fld"><label>Số thửa</label><input id="fThua" placeholder="Nhập số thửa" inputmode="numeric"></div><div class="fld"><label>Số tờ</label><input id="fTo" placeholder="Nhập số tờ" inputmode="numeric"></div></div>' +
      '<button type="button" class="cta" data-act="search">Tiếp tục</button>' +
      '<div class="hint"><b>Số tờ / số thửa</b> chưa được gắn cho 3 xã mẫu (bước hoàn thiện số tờ/số thửa đang làm sau giai đoạn 2). Trong bản thiết kế, bấm <b>Tiếp tục</b> hoặc bấm thẳng vào một thửa trên bản đồ để xem kết quả.<div class="samples"><button type="button" data-go="kb:3473">Thửa mẫu Khánh Bình</button><button type="button" data-go="hv:43">Thửa mẫu Hàng Vịnh</button></div></div>';
  } else if (S.tab === "diachi") {
    h += '<div class="fld"><label>Nhập địa chỉ, phường/xã (tên cũ hoặc tên mới)</label><input id="fAddr" placeholder="VD: Khánh Bình, Hàng Vịnh, Năm Căn, Lộc Ninh"></div>' +
      '<button type="button" class="cta" data-act="addr">Tìm trên bản đồ</button>' +
      '<div class="hint">Địa chỉ được đối chiếu song song <b>2 cấp mới ↔ 3 cấp cũ</b>. Xã mẫu có dữ liệu thật:<div class="samples"><button type="button" data-xa="kb">Khánh Bình</button><button type="button" data-xa="hv">Hàng Vịnh → Năm Căn</button><button type="button" data-xa="ln">Lộc Ninh (Bạc Liêu cũ) → Hồng Dân</button></div></div>';
  } else if (S.tab === "toado") {
    h += '<div class="seg" id="segCoord" style="margin-bottom:10px"><button type="button" data-cm="vn" class="on">VN2000 (X, Y)</button><button type="button" data-cm="wgs">WGS84 (lat, lng)</button></div>' +
      '<div id="coordVn"><div class="two"><div class="fld"><label>X (m, hướng Bắc)</label><input id="fX" placeholder="VD: 1013209"></div><div class="fld"><label>Y (m, hướng Đông)</label><input id="fY" placeholder="VD: 563275"></div></div>' +
      '<div class="fld"><label>Kinh tuyến trục</label><select id="fKtt"><option value="104.5">104°30′ — Cà Mau</option><option value="105">105°00′ — Bạc Liêu cũ</option><option value="105.75">105°45′ — TP.HCM</option></select></div></div>' +
      '<div id="coordWgs" hidden><div class="two"><div class="fld"><label>Vĩ độ (lat)</label><input id="fLat" placeholder="9.1618"></div><div class="fld"><label>Kinh độ (lng)</label><input id="fLng" placeholder="105.0775"></div></div></div>' +
      '<button type="button" class="cta" data-act="coord">Định vị &amp; tra thửa</button>' +
      '<div class="hint">Toạ độ VN2000 trên Sổ đỏ được đổi sang WGS84 theo kinh tuyến trục của tỉnh rồi đưa bản đồ về đúng thửa.</div>';
  } else {
    h += '<div class="sodo" style="grid-template-columns:1fr"><div><b>Quét Sổ đỏ (OCR)</b><p class="note" style="margin:6px 0 10px">Chụp hoặc tải trang toạ độ góc ranh trên Sổ đỏ. Gnhà đọc bảng X/Y VN2000, đổi sang vị trí thật và tra quy hoạch thửa.</p><button type="button" class="cta" data-act="ocr">📸 Mở Quét Sổ đỏ</button></div></div>' +
      '<div class="hint">Bản thiết kế dùng <b>Sổ đỏ mẫu</b> với toạ độ góc ranh lấy từ thửa thật đã đóng gói, để mô phỏng đủ 4 bước.</div>';
  }
  h += '<div class="sec"><h3>① → ③ Ba tầng zoom</h3><div class="samples" style="margin-top:0"><button type="button" data-lvbtn="1">① Toàn quốc 34/63 tỉnh</button><button type="button" data-lvbtn="2">② Xã &amp; QHPK</button><button type="button" data-lvbtn="3">③ Thửa đất</button></div></div>';
  return h;
}
function syncOldSelects() {
  if (S.addrMode !== "cu") { var fx = $("#fXa"); if (fx) fx.value = S.xa; return; }
  var tinh = $("#fTinh").value;
  var hy = $("#fHuyen"), fx2 = $("#fXa");
  if (tinh === "ln") { hy.innerHTML = "<option>Hồng Dân</option>"; fx2.innerHTML = '<option value="ln">Xã Lộc Ninh</option>'; }
  else { hy.innerHTML = "<option>Trần Văn Thời</option><option>Năm Căn</option>"; hy.value = S.xa === "hv" ? "Năm Căn" : "Trần Văn Thời"; fx2.innerHTML = hy.value === "Năm Căn" ? '<option value="hv">Xã Hàng Vịnh</option>' : '<option value="kb">Xã Khánh Bình</option>'; }
}

function barsHtml(parts) {
  if (!parts.length) return '<p class="note">Thửa không chồng lên vùng QHPK nào trong bộ mẫu.</p>';
  var agg = {};
  parts.forEach(function (x) { var k = (x.q.kh_web || "—") + "|" + (x.q.loai_dat || "Đang cập nhật ký hiệu"); if (!agg[k]) agg[k] = { q: x.q, pct: 0 }; agg[k].pct += x.pct; });
  return '<div class="bars">' + Object.keys(agg).sort(function (a, b) { return agg[b].pct - agg[a].pct; }).map(function (k) {
    var a = agg[k], q = a.q, pct = Math.min(100, a.pct);
    return '<div class="bar"><div class="t"><i style="background:' + esc(q.ma_mau || "#E5E7EB") + '"></i><span><b>' + esc(q.kh_web || "") + "</b>" + (q.kh_web ? " · " : "") + esc(q.loai_dat || "Đang cập nhật ký hiệu") + '</span></div><b>' + fmt(pct) + '%</b><div class="p"><u style="width:' + pct + "%;background:" + esc(q.mau_hex_tt16 || "#EA580C") + '"></u></div></div>';
  }).join("") + "</div>";
}
function demWarn(p) {
  var cb = p.canh_bao_dh;
  if (cb === "vung_trung_ngap") return '<span class="badge w">⚠ Vùng trũng ngập</span>';
  if (cb === "dat_doc") return '<span class="badge w">Đất dốc</span>';
  return '<span class="badge g">Địa hình bình thường</span>';
}
function resultHtml() {
  var id = S.xa, xa = XA[id];
  var I = parcelInfo(id, S.sel), p = I.p;
  var top = I.parts[0] ? I.parts[0].q : null;
  var h = '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button>' +
    '<div class="rhead"><h2>Kết quả thông tin quy hoạch</h2><span class="badge o">GNHA_TT16_V1</span></div>' +
    '<div class="addr">' +
    '<div><span>2 cấp mới</span><b>' + esc(adminNew(xa, p)) + '</b></div>' +
    '<div><span>3 cấp cũ</span><b>' + esc(adminOld(xa)) + '</b></div>' +
    '<div><span>Số tờ / thửa</span><b style="color:var(--mu)">Chưa gắn số tờ, số thửa</b></div>' +
    '</div>' +
    '<div class="kv">' +
    '<div class="c"><small>Diện tích thửa (theo ranh)</small><b>' + fmt(p.area_geom_m2) + ' m²</b></div>' +
    '<div class="c"><small>Loại đất hiện trạng</small><b>' + esc(p.land_use_code ? p.land_use_code + " · " + (LUC[p.land_use_code] || "") : "Chưa có") + '</b></div>' +
    '<div class="c full"><small>Quy hoạch phân khu / SDĐ tại thửa (vùng chiếm nhiều nhất)</small><b>' + (top ? esc(top.kh_web ? top.kh_web + " · " + (top.loai_dat || "") : "Đang cập nhật ký hiệu trên bản đồ quy hoạch") : "—") + '</b></div>' +
    '<div class="c"><small>Ký hiệu TT16</small><b style="font-size:12.5px">' + esc(top && top.ma_tt16 ? top.ma_tt16 : "—") + '</b></div>' +
    '<div class="c"><small>Nhóm đất TT16</small><b style="font-size:13px">' + esc(top && top.nhom_dat_tt16 ? top.nhom_dat_tt16 : "—") + '</b></div>' +
    '<div class="c full"><small>Số Quyết định phê duyệt</small><b>' + esc(qdText(xa)) + '</b>' + (xa.tenQd ? '<div class="note">' + esc(xa.tenQd) + " · " + esc(xa.capQd) + "</div>" : "") + '</div>' +
    '<div class="c"><small>Lộ giới</small><b style="font-size:13px;color:var(--mu)">Chưa có số liệu</b></div>' +
    '<div class="c"><small>Kinh tuyến trục VN2000</small><b>' + xa.kttTxt + '</b></div>' +
    '</div>' +
    '<div class="sec"><h3>Tỷ lệ % loại đất quy hoạch trên thửa</h3>' + barsHtml(I.parts) + '</div>' +
    '<div class="sec"><h3>⛰️ Cao độ DEM cơ bản ' + demWarn(p) + '</h3><div class="kv" style="margin-top:0">' +
    '<div class="c"><small>Cao độ tại thửa</small><b>' + fmt(p.cao_do_m, 2) + ' m</b></div>' +
    '<div class="c"><small>Độ dốc</small><b>' + fmt(p.do_doc_pct, 2) + '%</b></div>' +
    '<div class="c"><small>Thấp nhất – cao nhất</small><b>' + fmt(p.cao_do_min_m, 2) + " – " + fmt(p.cao_do_max_m, 2) + ' m</b></div>' +
    '<div class="c"><small>Nguồn</small><b style="font-size:12.5px">DEM SRTM 30 m</b></div></div></div>' +
    '<div class="sec"><h3>Toạ độ tâm thửa</h3><table class="tt"><tr><th>WGS84 (lat, lng)</th><td>' + I.c.lat.toFixed(6) + ", " + I.c.lng.toFixed(6) + '</td></tr><tr><th>VN2000 · KTT ' + xa.kttTxt + '</th><td>X ' + num(I.vn.x) + " · Y " + num(I.vn.y) + '</td></tr></table></div>' +
    '<div class="sec"><h3>💰 Định giá / thẩm định giá</h3><div class="locked"><svg class="ic" viewBox="0 0 24 24"><use href="#i-lock"/></svg><span>Chưa gắn giá: Kho Bảng giá đất 63 tỉnh chưa được nối theo mã xã/đoạn đường cho xã mẫu này. Khung giá sẽ hiện khi nối dữ liệu, không dùng số minh hoạ.</span></div></div>' +
    '<div class="acts">' +
    '<button type="button" class="cta full" data-act="report">📄 Xuất Báo cáo TTQH</button>' +
    '<button type="button" class="cta ghost" data-act="excel">Excel</button>' +
    '<button type="button" class="cta ghost" data-act="kml">KML</button>' +
    '<a class="cta navy full" href="' + HOME + '#dich-vu-phap-ly">Nhờ Luật sư Gnhà rà soát hồ sơ</a>' +
    '</div>' +
    '<p class="note" style="margin-top:12px">Căn cứ: Luật Đất đai số 31/2024/QH15 &amp; Thông tư 16/2025/TT-BXD. Thông tin chỉ hỗ trợ tra cứu ban đầu, không thay văn bản của cơ quan nhà nước có thẩm quyền.</p>';
  return h;
}
function qhResultHtml() {
  var xa = XA[S.xa], D = DATA[S.xa], q = D.qhByFid[S.selQh].p;
  return '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button>' +
    '<div class="rhead"><h2>Vùng quy hoạch</h2><span class="badge o">QHPK</span></div>' +
    '<div class="addr"><div><span>2 cấp mới</span><b>' + esc((q.xa_moi || xa.moi) + ", tỉnh " + xa.tinhMoi) + '</b></div><div><span>3 cấp cũ</span><b>' + esc(adminOld(xa)) + '</b></div></div>' +
    '<div class="kv"><div class="c full"><small>Loại đất quy hoạch</small><b>' + esc((q.kh_web || "—") + " · " + (q.loai_dat || "Đang cập nhật ký hiệu")) + '</b></div>' +
    '<div class="c"><small>Diện tích vùng</small><b>' + fmt(q.dt_m2) + ' m²</b></div><div class="c"><small>Ký hiệu TT16</small><b style="font-size:12px">' + esc(q.ma_tt16 || "—") + '</b></div>' +
    '<div class="c full"><small>Số Quyết định</small><b>' + esc(qdText(xa)) + '</b></div>' +
    '<div class="c"><small>Cao độ DEM</small><b>' + fmt(q.cao_do_m, 2) + ' m</b></div><div class="c"><small>Cảnh báo</small><b style="font-size:13px">' + esc(CANH_BAO[q.canh_bao_dh] || "—") + '</b></div></div>' +
    '<div class="hint">Xã mẫu này chưa có lớp ranh thửa trong bộ đóng gói, nên kết quả hiển thị theo vùng QHPK.</div>';
}
function giaHtml() {
  return '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button><h1 class="ptitle">Định giá BĐS</h1>' +
    '<p class="plead">Ước tính giá đất theo Kho Bảng giá đất 63 tỉnh, gắn vào từng thửa để phục vụ thẩm định giá.</p>' +
    '<div class="locked" style="margin-top:14px"><svg class="ic" viewBox="0 0 24 24"><use href="#i-lock"/></svg><span>Giá đất chưa được nối cho 3 xã mẫu (trường giá trong mẫu chuẩn đang để trống, chờ nối API theo mã xã/đoạn đường). Bản thiết kế không hiển thị giá minh hoạ.</span></div>' +
    (S.sel != null ? '<div class="hint">Thửa đang chọn: ' + fmt(DATA[S.xa].thuaByFid[S.sel]._p.area_geom_m2) + ' m² · ' + esc(adminNew(XA[S.xa])) + "</div>" : '<div class="hint">Bấm một thửa trên bản đồ để chọn thửa cần định giá.</div>');
}
function dvhcHtml() {
  var xa = XA[S.xa];
  return '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button><h1 class="ptitle">Địa giới 63 cũ ↔ 34 mới</h1>' +
    '<p class="plead">Tra địa chỉ song song 3 cấp cũ và 2 cấp mới sau sáp nhập, dùng bộ địa giới công khai đã tải về kho Gnhà.</p>' +
    '<div class="seg" style="margin:12px 0"><button type="button" data-mode="moi" class="' + (S.mode === "moi" ? "on" : "") + '">34 tỉnh mới (2 cấp)</button><button type="button" data-mode="cu" class="' + (S.mode === "cu" ? "on" : "") + '">63 tỉnh cũ (3 cấp)</button></div>' +
    '<table class="tt"><tr><th>Đang xem</th><td>' + esc(xa.ten) + '</td></tr><tr><th>2 cấp mới</th><td>' + esc(adminNew(xa)) + " · mã xã " + esc(xa.maMoi) + '</td></tr><tr><th>3 cấp cũ</th><td>' + esc(adminOld(xa)) + '</td></tr><tr><th>KTT VN2000</th><td>' + xa.kttTxt + (xa.id === "ln" ? " (Bạc Liêu cũ — cần chuyển hệ về 104°30′ khi gộp Cà Mau mới)" : "") + '</td></tr></table>' +
    '<div class="samples"><button type="button" data-lvbtn="1">Xem bản đồ toàn quốc</button><button type="button" data-lvbtn="2">Xem 64 xã Cà Mau mới</button></div>';
}
function demHtml() {
  var xa = XA[S.xa], D = DATA[S.xa];
  var src = (D && (D.thua || D.qh)) || [];
  var cnt = { binh_thuong: 0, vung_trung_ngap: 0, dat_doc: 0 }, mn = Infinity, mx = -Infinity;
  src.forEach(function (o) { cnt[o.p.canh_bao_dh] = (cnt[o.p.canh_bao_dh] || 0) + 1; if (o.p.cao_do_m != null) { mn = Math.min(mn, o.p.cao_do_m); mx = Math.max(mx, o.p.cao_do_m); } });
  return '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button><h1 class="ptitle">Cao độ DEM cơ bản</h1>' +
    '<p class="plead">Cao độ theo thửa / vùng từ DEM SRTM 30 m trong kho Gnhà. 3D nổi khối và đồng mức nâng cao thuộc Lớp 2, chưa làm lúc này.</p>' +
    '<div class="kv"><div class="c full"><small>Xã mẫu</small><b>' + esc(xa.ten) + '</b></div><div class="c"><small>Cao độ thấp nhất</small><b>' + fmt(mn, 2) + ' m</b></div><div class="c"><small>Cao độ cao nhất</small><b>' + fmt(mx, 2) + ' m</b></div>' +
    '<div class="c"><small>Bình thường</small><b>' + fmt(cnt.binh_thuong, 0) + '</b></div><div class="c"><small>Vùng trũng ngập</small><b>' + fmt(cnt.vung_trung_ngap, 0) + '</b></div></div>' +
    '<div class="chk"><span>Tô màu cao độ theo thửa</span><input type="checkbox" data-toggle="dem" ' + (S.dem ? "checked" : "") + '></div>' +
    '<div class="chk"><span>Cảnh báo vùng trũng ngập</span><input type="checkbox" data-toggle="trung" ' + (S.trung ? "checked" : "") + '></div>' +
    '<div class="lg"><i style="background:#93C5FD"></i>&lt; 1,5 m</div><div class="lg"><i style="background:#BBF7D0"></i>1,5 – 3 m</div><div class="lg"><i style="background:#FDE68A"></i>3 – 5 m</div><div class="lg"><i style="background:#FDBA74"></i>≥ 5 m</div>';
}
function ktHtml() {
  return '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button><h1 class="ptitle">Công cụ kỹ thuật</h1>' +
    '<div class="sec"><h3>Chuyển hệ VN2000 ↔ WGS84</h3><div class="two"><div class="fld"><label>X (Bắc)</label><input id="kX" value="1013209.01"></div><div class="fld"><label>Y (Đông)</label><input id="kY" value="563274.88"></div></div>' +
    '<div class="fld"><label>Kinh tuyến trục</label><select id="kKtt"><option value="104.5">104°30′ — Cà Mau mới</option><option value="105">105°00′ — Bạc Liêu cũ</option><option value="105.75">105°45′ — TP.HCM</option><option value="105">105°00′ — Hà Nội</option></select></div>' +
    '<button type="button" class="cta" data-act="ktconv">Chuyển đổi</button><div class="hint" id="kOut">Nhập X/Y VN2000 rồi bấm Chuyển đổi.</div></div>' +
    '<div class="sec"><h3>Đo đạc</h3><div class="samples" style="margin-top:0"><button type="button" data-act="mdist">📏 Đo khoảng cách</button><button type="button" data-act="marea">▱ Đo diện tích</button><button type="button" data-act="mclear">Xoá đo</button></div><div class="hint" id="mOut">Chọn kiểu đo rồi bấm các điểm trên bản đồ; bấm đúp để kết thúc.</div></div>' +
    '<div class="sec"><h3>Xuất</h3><div class="samples" style="margin-top:0"><button type="button" data-act="report">📄 PDF Báo cáo TTQH</button><button type="button" data-act="excel">Excel</button><button type="button" data-act="kml">KML</button><button type="button" disabled style="opacity:.55">CAD · Lớp 2</button></div></div>' +
    '<div class="sec"><h3>Nhập dữ liệu</h3><div class="fld"><input type="file" id="kmlFile" accept=".kml,.xml" style="padding-top:10px"></div><div class="samples" style="margin-top:0"><button type="button" disabled style="opacity:.55">Nhập DXF · Lớp 2</button></div></div>';
}
function renderPanel() {
  var b = $("#panelBody");
  if (S.view === "result" && S.sel != null) b.innerHTML = resultHtml();
  else if (S.view === "qhresult" && S.selQh != null) b.innerHTML = qhResultHtml();
  else if (S.view === "gia") b.innerHTML = giaHtml();
  else if (S.view === "dvhc") b.innerHTML = dvhcHtml();
  else if (S.view === "dem") b.innerHTML = demHtml();
  else if (S.view === "kt") b.innerHTML = ktHtml();
  else { b.innerHTML = searchHtml(); syncOldSelects(); }
  b.scrollTop = 0;
}
function setRailOn(k) { $$(".rail button").forEach(function (x) { x.classList.toggle("on", x.dataset.rail === k); }); }

/* ---------- Legend ---------- */
function renderLegend() {
  var D = DATA[S.xa]; if (!D || !D.qh) return;
  var seen = {};
  D.qh.forEach(function (o) { var k = (o.p.kh_web || "—") + "|" + (o.p.loai_dat || "Đang cập nhật ký hiệu"); if (!seen[k]) seen[k] = { p: o.p, n: 0 }; seen[k].n++; });
  $("#legendSrc").textContent = (S.tt16 ? "Màu theo Thông tư 16/2025/TT-BXD" : "Màu theo bản đồ quy hoạch trong kho Gnhà") + " · " + XA[S.xa].ten;
  $("#legendBody").innerHTML = Object.keys(seen).sort(function (a, b) { return seen[b].n - seen[a].n; }).map(function (k) { var s = seen[k]; return '<div class="lg"><i style="background:' + esc(qhColor(s.p)) + '"></i>' + (s.p.kh_web ? '<b>' + esc(s.p.kh_web) + '</b> ' : '') + esc(s.p.loai_dat || "Đang cập nhật ký hiệu") + "<small>" + fmt(s.n, 0) + " vùng</small></div>"; }).join("");
}

/* ---------- HUD ---------- */
function updateHudAddr() { var xa = XA[S.xa]; $("#hAddr").textContent = S.mode === "moi" ? adminNew(xa) + " (mới)" : adminOld(xa) + " (cũ)"; $("#hKtt").textContent = xa.kttTxt; }
map.on("mousemove", function (e) {
  var xa = XA[S.xa];
  $("#hWgs").textContent = e.latlng.lat.toFixed(6) + ", " + e.latlng.lng.toFixed(6);
  var v = VN.wgsToVn(e.latlng.lat, e.latlng.lng, xa.ktt);
  $("#hVn").textContent = "X " + num(v.x) + " · Y " + num(v.y);
  var dm = "—";
  if (S.sel != null && DATA[S.xa] && DATA[S.xa].thuaByFid[S.sel]) dm = fmt(DATA[S.xa].thuaByFid[S.sel]._p.cao_do_m, 2) + " m";
  $("#hDem").textContent = dm;
});
map.on("zoomend", function () { restyleAll(); });

/* ---------- Levels ---------- */
var DG = null;
function setLevel(lv, silent) {
  S.lv = lv;
  $$(".zl button").forEach(function (b) { b.classList.toggle("on", +b.dataset.lv === lv); });
  $("#viewNation").classList.toggle("on", lv === 1);
  $("#viewCommune").classList.toggle("on", lv === 2);
  if (lv === 1) renderNation();
  if (lv === 2) renderCommune();
  if (lv === 3) { setTimeout(function () { map.invalidateSize(); }, 50); }
  if (isMobile()) setSheet(lv === 3);
}
function loadDG() { return DG ? Promise.resolve(DG) : loadJson("diagioi.json").then(function (d) { DG = d; return d; }); }
function lvSwitch(lv) { return '<div class="zl" style="position:static;transform:none">' + [[1,"① Toàn quốc"],[2,"② Xã &amp; QHPK"],[3,"③ Thửa đất"]].map(function (x) { return '<button type="button" data-lv="' + x[0] + '" class="' + (x[0] === lv ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div>"; }
function renderNation() {
  loadDG().then(function (d) {
    var list = S.mode === "moi" ? d.p34 : d.p63;
    var paths = list.map(function (p) {
      var isCM = (S.mode === "moi" && p.ma === "96") || (S.mode === "cu" && (p.ma === "96" || p.ma === "95"));
      return '<path class="pv' + (isCM ? " hl" : "") + '" data-ma="' + p.ma + '" data-ten="' + esc(p.ten) + '" d="' + p.d + '"><title>' + esc(p.ten) + (p.sap ? " · sáp nhập: " + esc(p.sap) : "") + "</title></path>";
    }).join("");
    var cm = d.p34.filter(function (p) { return p.ma === "96"; })[0];
    $("#viewNation").innerHTML = '<div class="sv-top">' + lvSwitch(1) + '<div class="seg" id="segMode"><button type="button" data-mode="moi" class="' + (S.mode === "moi" ? "on" : "") + '">34 tỉnh mới (2 cấp)</button><button type="button" data-mode="cu" class="' + (S.mode === "cu" ? "on" : "") + '">63 tỉnh cũ (3 cấp)</button></div></div>' +
      '<div class="sv-in"><svg viewBox="0 0 ' + d.nat.w + " " + d.nat.h + '" role="img" aria-label="Bản đồ địa giới tỉnh">' + paths + "</svg>" +
      '<div class="sv-side"><h3>① Toàn quốc · ' + (S.mode === "moi" ? "34 tỉnh, thành mới" : "63 tỉnh, thành cũ") + '</h3><p class="note">Bấm vào tỉnh để xem. Bấm <b>Cà Mau</b>' + (S.mode === "cu" ? " hoặc <b>Bạc Liêu</b>" : " (mới, gồm Cà Mau + Bạc Liêu)") + " để xuống tầng ② xã &amp; QHPK.</p>" +
      '<div class="sv-list"><button type="button" data-prov="cm"><span>Cà Mau' + (S.mode === "moi" ? " (mới)" : "") + "<small>" + (S.mode === "moi" ? "Sáp nhập: " + esc(cm.sap) + " · 64 xã, phường mới" : "Tỉnh Cà Mau cũ") + '</small></span><span>›</span></button>' +
      (S.mode === "cu" ? '<button type="button" data-prov="cm"><span>Bạc Liêu<small>Tỉnh cũ · nay thuộc Cà Mau mới</small></span><span>›</span></button>' : "") + "</div>" +
      '<p class="note" style="margin-top:10px">Ranh tỉnh lấy từ bộ địa giới hành chính trong kho dữ liệu Gnhà. Dữ liệu thửa &amp; QHPK thật hiện có ở 3 xã mẫu.</p></div></div>';
  });
}
function renderCommune() {
  loadDG().then(function (d) {
    var dataMa = { "32110": "kb", "32191": "hv", "31843": "ln" };
    var paths = d.cmxa.map(function (x) { return '<path class="pv' + (dataMa[x.ma] ? " data" : "") + '" data-xma="' + x.ma + '" data-ten="' + esc(x.ten) + '"><title>' + esc(x.loai + " " + x.ten) + (x.sap ? " · gồm: " + esc(x.sap) : "") + "</title></path>"; }).join("");
    // set d after because template above lacks d; rebuild
    paths = d.cmxa.map(function (x) { return '<path class="pv' + (dataMa[x.ma] ? " data" : "") + '" data-xma="' + x.ma + '" data-ten="' + esc(x.ten) + '" d="' + x.d + '"><title>' + esc(x.loai + " " + x.ten) + (x.sap ? " · gồm: " + esc(x.sap) : "") + "</title></path>"; }).join("");
    function item(id) { var xa = XA[id]; return '<button type="button" data-xa="' + id + '"><span>' + esc(xa.moi) + " (mới)<small>Cũ: " + esc(xa.cu + ", huyện " + xa.huyenCu + ", " + xa.tinhCu) + (xa.thua ? " · có ranh thửa" : " · chỉ QHPK") + "</small></span><span>›</span></button>"; }
    $("#viewCommune").innerHTML = '<div class="sv-top">' + lvSwitch(2) + '<button type="button" class="btn btn-l" data-lvbtn="1" style="height:34px;font-size:12.5px">‹ Toàn quốc</button><span class="badge o">Cà Mau mới · 64 xã, phường</span></div>' +
      '<div class="sv-in"><svg viewBox="0 0 ' + d.cm.w + " " + d.cm.h + '" role="img" aria-label="Bản đồ 64 xã Cà Mau mới">' + paths + "</svg>" +
      '<div class="sv-side"><h3>② Xã &amp; QHPK · Cà Mau mới</h3><p class="note">Xã tô đậm có dữ liệu QHPK thật đã đóng gói chuẩn GNHA_TT16_V1. Bấm để xuống tầng ③ thửa đất.</p><div class="sv-list">' + item("kb") + item("hv") + item("ln") + "</div>" +
      '<p class="note" style="margin-top:10px">Các xã khác đang được số hoá trong quy trình 49 tỉnh, chưa đưa vào bản thiết kế.</p></div></div>';
  });
}

/* ---------- OCR ---------- */
var OCR = null, ocrStep = 0;
function openOcr() {
  loadJson("ocr_mau.json").then(function (o) {
    OCR = o; ocrStep = 0;
    $("#ocrModal").classList.add("on");
    renderOcr();
  });
}
function renderOcr() {
  var pick = $("#ocrPick") ? $("#ocrPick").value : "kb";
  var smp = OCR[pick]; var xa = XA[pick];
  var steps = ["Tải ảnh trang toạ độ Sổ đỏ", "OCR tự trích xuất bảng X/Y VN2000", "Đổi VN2000 (KTT " + xa.kttTxt + ") → WGS84", "Vẽ ranh thửa lên bản đồ &amp; tra quy hoạch"];
  var rows = smp.vn2000.map(function (p, i) { var w = VN.vnToWgs(p[1], p[0], xa.ktt); return "<tr><td>" + (i + 1) + "</td><td>" + fmt(p[1], 2) + "</td><td>" + fmt(p[0], 2) + "</td>" + (ocrStep >= 3 ? "<td>" + w.lat.toFixed(6) + "</td><td>" + w.lng.toFixed(6) + "</td>" : "") + "</tr>"; }).join("");
  $("#ocrBox").innerHTML = '<div class="mh"><h3>📸 Quét Sổ đỏ (OCR)</h3><button type="button" class="x" data-close="ocrModal">×</button></div>' +
    '<div class="steps">' + steps.map(function (s, i) { return '<div class="' + (ocrStep > i + 1 ? "done" : ocrStep === i + 1 ? "on" : "") + '"><b>Bước ' + (i + 1) + "</b>" + s + "</div>"; }).join("") + "</div>" +
    '<div class="sodo"><div class="paper"><h5>SỔ ĐỎ MẪU · BẢNG KÊ TỌA ĐỘ</h5><div style="text-align:center;margin-bottom:4px">Hệ VN2000 · KTT ' + xa.kttTxt + '</div><table><tr><th>Điểm</th><th>X (m)</th><th>Y (m)</th></tr>' + smp.vn2000.map(function (p, i) { return "<tr><td>" + (i + 1) + "</td><td>" + (ocrStep >= 2 ? fmt(p[1], 2) : "…") + "</td><td>" + (ocrStep >= 2 ? fmt(p[0], 2) : "…") + "</td></tr>"; }).join("") + "</table></div>" +
    '<div><div class="fld"><label>Chọn Sổ đỏ mẫu</label><select id="ocrPick"><option value="kb"' + (pick === "kb" ? " selected" : "") + '>Sổ đỏ mẫu · Xã Khánh Bình, Cà Mau</option><option value="hv"' + (pick === "hv" ? " selected" : "") + '>Sổ đỏ mẫu · Xã Hàng Vịnh (cũ), Năm Căn</option></select></div>' +
    '<p class="note">Mô phỏng — không cần tải ảnh thật. Bảng X/Y là toạ độ góc ranh <b>thật</b> của một thửa trong bộ đóng gói (diện tích ' + fmt(smp.area) + ' m²), dùng thay cho kết quả OCR.</p>' +
    (ocrStep >= 3 ? '<table class="tt"><tr><th>Điểm</th><th>X</th><th>Y</th><th>Vĩ độ</th><th>Kinh độ</th></tr>' + rows + "</table>" : "") +
    '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">' +
    (ocrStep === 0 ? '<button type="button" class="cta" style="width:auto;padding:0 18px" data-ocr="1">🖼️ Dùng ảnh Sổ đỏ mẫu</button>' : "") +
    (ocrStep === 1 ? '<button type="button" class="cta" style="width:auto;padding:0 18px" data-ocr="2">Đọc bảng góc ranh</button>' : "") +
    (ocrStep === 2 ? '<button type="button" class="cta" style="width:auto;padding:0 18px" data-ocr="3">Đổi sang vị trí thật (WGS84)</button>' : "") +
    (ocrStep === 3 ? '<button type="button" class="cta" style="width:auto;padding:0 18px" data-ocr="4">Áp ranh Sổ đỏ &amp; tra quy hoạch</button>' : "") +
    (ocrStep === 4 ? '<span class="badge g">✓ Đã vẽ ranh thửa và mở kết quả quy hoạch</span>' : "") +
    "</div></div></div>";
}
function runOcrStep(n) {
  ocrStep = n;
  if (n === 4) {
    var pick = $("#ocrPick").value, smp = OCR[pick];
    $("#ocrModal").classList.remove("on");
    goXa(pick, 3, true).then(function () {
      if (ocrLayer) map.removeLayer(ocrLayer);
      var ll = smp.wgs84.map(function (p) { return [p[1], p[0]]; });
      ocrLayer = L.polygon(ll, { pane: "topx", color: "#1D4ED8", weight: 3, dashArray: "8 6", fillColor: "#60A5FA", fillOpacity: 0.25 }).addTo(map);
      map.flyToBounds(ocrLayer.getBounds(), { maxZoom: 19, duration: 1.6 });
      setTimeout(function () { selectParcel(pick, smp.fid, { noFit: true }); toast("Đã áp ranh Sổ đỏ lên thửa thật và tra quy hoạch"); }, 1700);
    });
    return;
  }
  renderOcr();
}

/* ---------- Report ---------- */
function reportHtml() {
  if (S.sel == null) return null;
  var id = S.xa, xa = XA[id], I = parcelInfo(id, S.sel), p = I.p;
  var rows = I.parts.map(function (x) { return "<tr><td>" + esc(x.q.kh_web || "—") + "</td><td>" + esc(x.q.loai_dat || "Đang cập nhật ký hiệu") + "</td><td>" + esc(!x.q.ma_tt16 || x.q.ma_tt16 === "Đang cập nhật ký hiệu" ? "Đang cập nhật ký hiệu" : x.q.ma_tt16) + "</td><td>" + fmt(x.pct) + "%</td></tr>"; }).join("");
  return '<div class="mh noprint"><h3>Xem trước Báo cáo TTQH</h3><div style="display:flex;gap:8px"><button type="button" class="btn btn-o" onclick="window.print()" style="height:36px">In / Lưu PDF</button><button type="button" class="x" data-close="reportModal">×</button></div></div>' +
    '<div class="rp"><div style="display:flex;align-items:center;gap:10px"><img src="./assets/logo.webp" alt="Gnhà" style="height:30px"><b>CÔNG TY CỔ PHẦN GNHÀ</b></div>' +
    "<h2>BÁO CÁO THÔNG TIN QUY HOẠCH</h2><p class=\"sub\">Bản thiết kế · dữ liệu bộ đóng gói GNHA_TT16_V1 · " + esc(xa.file) + "</p>" +
    '<h4>1. Thông tin thửa đất</h4><table class="tt"><tr><th>Địa chỉ 2 cấp mới</th><td>' + esc(adminNew(xa, p)) + "</td></tr><tr><th>Địa chỉ 3 cấp cũ</th><td>" + esc(adminOld(xa)) + "</td></tr><tr><th>Số tờ / số thửa</th><td>Chưa gắn số tờ, số thửa</td></tr><tr><th>Diện tích theo ranh</th><td>" + fmt(p.area_geom_m2) + " m²</td></tr><tr><th>Loại đất hiện trạng</th><td>" + esc(p.land_use_code ? p.land_use_code + " · " + (LUC[p.land_use_code] || "") : "Chưa có") + "</td></tr><tr><th>Toạ độ tâm (WGS84)</th><td>" + I.c.lat.toFixed(6) + ", " + I.c.lng.toFixed(6) + "</td></tr><tr><th>Toạ độ tâm VN2000 (KTT " + xa.kttTxt + ")</th><td>X " + num(I.vn.x) + " · Y " + num(I.vn.y) + "</td></tr></table>" +
    '<h4>2. Thông tin quy hoạch</h4><table class="tt"><tr><th>Số Quyết định</th><td>' + esc(qdText(xa)) + (xa.tenQd ? "<br>" + esc(xa.tenQd) + " · " + esc(xa.capQd) : "") + "</td></tr><tr><th>Nguồn lớp quy hoạch</th><td>Kho dữ liệu quy hoạch Gnhà" + (xa.qd ? " — theo Quyết định " + esc(xa.qd) : "") + "</td></tr><tr><th>Lộ giới</th><td>Chưa có số liệu trong bộ đóng gói</td></tr></table>" +
    '<table class="tt" style="margin-top:8px"><tr><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Mã TT16</th><th>Tỷ lệ</th></tr>' + rows + "</table>" +
    '<h4>3. Cao độ nền (DEM SRTM 30 m)</h4><table class="tt"><tr><th>Cao độ tại thửa</th><td>' + fmt(p.cao_do_m, 2) + " m</td></tr><tr><th>Thấp nhất – cao nhất</th><td>" + fmt(p.cao_do_min_m, 2) + " – " + fmt(p.cao_do_max_m, 2) + " m</td></tr><tr><th>Độ dốc</th><td>" + fmt(p.do_doc_pct, 2) + "%</td></tr><tr><th>Nhận định địa hình</th><td>" + esc(CANH_BAO[p.canh_bao_dh] || "—") + "</td></tr></table>" +
    '<h4>4. Định giá</h4><p>Chưa gắn giá từ Kho Bảng giá đất 63 tỉnh.</p>' +
    '<p class="note">Căn cứ: Luật Đất đai số 31/2024/QH15 &amp; Thông tư 16/2025/TT-BXD. Báo cáo hỗ trợ tra cứu ban đầu, không thay văn bản cung cấp thông tin quy hoạch của cơ quan nhà nước có thẩm quyền. Kết quả có thể được Luật sư Gnhà kiểm chứng.</p></div>';
}
function download(name, text, type) { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
function exportExcel() {
  if (S.sel == null) { toast("Hãy bấm chọn một thửa trước"); return; }
  var xa = XA[S.xa], I = parcelInfo(S.xa, S.sel), p = I.p;
  var lines = [["Mục", "Giá trị"], ["Địa chỉ 2 cấp mới", adminNew(xa, p)], ["Địa chỉ 3 cấp cũ", adminOld(xa)], ["Số tờ / số thửa", "Chưa gắn"], ["Diện tích (m2)", p.area_geom_m2], ["Loại đất hiện trạng", p.land_use_code || ""], ["Số Quyết định", qdText(xa)], ["Cao độ DEM (m)", p.cao_do_m], ["Độ dốc (%)", p.do_doc_pct], ["Cảnh báo địa hình", CANH_BAO[p.canh_bao_dh] || ""]];
  I.parts.forEach(function (x) { lines.push(["QH " + (x.q.kh_web || "—") + " " + (x.q.loai_dat || ""), x.pct + "%"]); });
  var csv = "\ufeff" + lines.map(function (r) { return r.map(function (c) { return '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
  download("Gnha_TTQH_" + S.xa + "_" + S.sel + ".csv", csv, "text/csv;charset=utf-8");
}
function exportKml() {
  if (S.sel == null) { toast("Hãy bấm chọn một thửa trước"); return; }
  var f = DATA[S.xa].thuaByFid[S.sel];
  var rings = f.getLatLngs();
  var flat = Array.isArray(rings[0]) ? (Array.isArray(rings[0][0]) ? rings[0][0] : rings[0]) : rings;
  var coords = flat.map(function (ll) { return ll.lng.toFixed(7) + "," + ll.lat.toFixed(7) + ",0"; }).join(" ");
  var kml = '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><Placemark><name>Thửa Gnhà ' + S.xa + "-" + S.sel + '</name><Polygon><outerBoundaryIs><LinearRing><coordinates>' + coords + "</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>";
  download("Gnha_thua_" + S.xa + "_" + S.sel + ".kml", kml, "application/vnd.google-earth.kml+xml");
}

/* ---------- Measure ---------- */
var mPts = [], mLine = null;
function startMeasure(kind) {
  S.measure = kind; mPts = []; measureLayer.clearLayers();
  map.getContainer().style.cursor = "crosshair";
  toast(kind === "dist" ? "Bấm các điểm trên bản đồ để đo khoảng cách, bấm đúp để kết thúc" : "Bấm các đỉnh trên bản đồ để đo diện tích, bấm đúp để kết thúc");
}
function hav(a, b) { var R = 6371008.8, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180; var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2); return 2 * R * Math.asin(Math.sqrt(s)); }
function areaM2(pts) { if (pts.length < 3) return 0; var R = 6378137, s = 0; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; s += (b.lng - a.lng) * Math.PI / 180 * (2 + Math.sin(a.lat * Math.PI / 180) + Math.sin(b.lat * Math.PI / 180)); } return Math.abs(s * R * R / 2); }
function updateMeasure() {
  measureLayer.clearLayers();
  mPts.forEach(function (p) { L.circleMarker(p, { radius: 4, color: "#EA580C", fillOpacity: 1, pane: "topx" }).addTo(measureLayer); });
  var txt = "";
  if (S.measure === "area" && mPts.length >= 3) { L.polygon(mPts, { color: "#EA580C", weight: 2, pane: "topx" }).addTo(measureLayer); txt = "Diện tích: " + fmt(areaM2(mPts)) + " m²"; }
  else if (mPts.length >= 2) { L.polyline(mPts, { color: "#EA580C", weight: 3, pane: "topx" }).addTo(measureLayer); var d = 0; for (var i = 1; i < mPts.length; i++) d += hav(mPts[i - 1], mPts[i]); txt = "Khoảng cách: " + fmt(d) + " m"; }
  var o = $("#mOut"); if (o && txt) o.textContent = txt;
  if (txt) toast(txt);
}
map.on("click", function (e) {
  if (S.measure) { mPts.push(e.latlng); updateMeasure(); return; }
  if (S.pick) {
    if (pickMarker) map.removeLayer(pickMarker);
    pickMarker = L.marker(e.latlng).addTo(map);
    var v = VN.wgsToVn(e.latlng.lat, e.latlng.lng, XA[S.xa].ktt);
    toast("WGS84 " + e.latlng.lat.toFixed(6) + ", " + e.latlng.lng.toFixed(6) + " · VN2000 X " + num(v.x) + " · Y " + num(v.y));
    return;
  }
});
map.on("dblclick", function () { if (S.measure) { S.measure = null; map.getContainer().style.cursor = ""; } });
map.doubleClickZoom && map.doubleClickZoom.enable();

/* ---------- Locate parcel at latlng ---------- */
function parcelAt(latlng) {
  var D = DATA[S.xa]; if (!D || !D.thuaLayer) return null;
  var pt = L.point(latlng.lng, latlng.lat), found = null;
  function inRing(ring) { var inside = false; for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) { var xi = ring[i].lng, yi = ring[i].lat, xj = ring[j].lng, yj = ring[j].lat; if (((yi > pt.y) !== (yj > pt.y)) && (pt.x < (xj - xi) * (pt.y - yi) / (yj - yi) + xi)) inside = !inside; } return inside; }
  D.thuaLayer.eachLayer(function (f) { if (found) return; if (!f.getBounds().contains(latlng)) return; var ll = f.getLatLngs(); var rings = Array.isArray(ll[0]) ? ll.flat() : ll; if (rings.length && Array.isArray(rings[0])) rings = rings[0]; if (inRing(rings)) found = f; });
  return found;
}
function locateLatLng(lat, lng) {
  var ll = L.latLng(lat, lng);
  if (pickMarker) map.removeLayer(pickMarker);
  pickMarker = L.marker(ll).addTo(map);
  map.setView(ll, 19);
  setTimeout(function () { var f = parcelAt(ll); if (f) { selectParcel(S.xa, f._p.fid, { noFit: true }); toast("Đã định vị đúng thửa"); } else toast("Điểm nằm ngoài lớp thửa của xã mẫu đang mở"); }, 300);
}

/* ---------- Sheet (mobile) ---------- */
function setSheet(open) { $("#panel").classList.toggle("closed", !open); setTimeout(function () { map.invalidateSize(); }, 320); }

/* ---------- Events ---------- */
document.addEventListener("click", function (e) {
  var t = e.target.closest("button, a, [data-prov], path.pv");
  if (!t) return;
  if (t.matches("path.pv")) {
    if (t.dataset.ma) { var ten = t.dataset.ten; if (ten === "Cà Mau" || ten === "Bạc Liêu") setLevel(2); else toast(ten + ": chưa có dữ liệu mẫu trong bản thiết kế — bấm Cà Mau để xem xã mẫu"); }
    else if (t.dataset.xma) { var m = { "32110": "kb", "32191": "hv", "31843": "ln" }[t.dataset.xma]; if (m) goXa(m, XA[m].thua ? 3 : 2); else toast((t.dataset.ten || "Xã") + ": đang số hoá, chưa có trong bản thiết kế"); }
    return;
  }
  if (t.dataset.close) { $("#" + t.dataset.close).classList.remove("on"); return; }
  if (t.dataset.lv) { setLevel(+t.dataset.lv); return; }
  if (t.dataset.lvbtn) { setLevel(+t.dataset.lvbtn); return; }
  if (t.dataset.prov) { setLevel(2); return; }
  if (t.dataset.mode) { S.mode = t.dataset.mode; if (S.lv === 1) renderNation(); updateHudAddr(); if (S.view === "dvhc") renderPanel(); return; }
  if (t.dataset.xa) { goXa(t.dataset.xa, XA[t.dataset.xa].thua ? 3 : 2); return; }
  if (t.dataset.go) { var g = t.dataset.go.split(":"); goXa(g[0], 3, true).then(function () { selectParcel(g[0], +g[1]); }); return; }
  if (t.dataset.tab) { S.tab = t.dataset.tab; renderPanel(); return; }
  if (t.dataset.am) { S.addrMode = t.dataset.am; renderPanel(); return; }
  if (t.dataset.cm) { $$("#segCoord button").forEach(function (b) { b.classList.toggle("on", b === t); }); $("#coordVn").hidden = t.dataset.cm !== "vn"; $("#coordWgs").hidden = t.dataset.cm !== "wgs"; S.coordMode = t.dataset.cm; return; }
  if (t.dataset.ocr) { runOcrStep(+t.dataset.ocr); return; }
  if (t.dataset.rail) {
    var k = t.dataset.rail; setRailOn(k); $("#panel").classList.remove("closed");
    if (k === "qh") { S.view = S.sel != null ? "result" : "search"; renderPanel(); }
    else if (k === "gia" || k === "nn") { S.view = "gia"; renderPanel(); }
    else if (k === "ocr") openOcr();
    else if (k === "dem") { S.view = "dem"; renderPanel(); }
    else if (k === "dvhc") { S.view = "dvhc"; renderPanel(); }
    else if (k === "kt") { S.view = "kt"; renderPanel(); }
    else if (k === "kho") window.open("https://phanquangthang1978-eng.github.io/gnha-trang-chu-mau/ban-do-tin-dang-bds.html?tab=kho", "_blank");
    else if (k === "pl") window.open(HOME + "#dich-vu-phap-ly", "_blank");
    else if (k === "help") showHelp();
    if (isMobile()) setSheet(true);
    return;
  }
  var act = t.dataset.act;
  if (act === "help") { e.preventDefault(); showHelp(); }
  else if (act === "back") { S.view = "search"; renderPanel(); }
  else if (act === "search") {
    var so = ($("#fThua") || {}).value, to = ($("#fTo") || {}).value;
    var x = S.addrMode === "moi" ? $("#fXa").value : $("#fXa").value;
    var go = function () { var f = S.xa === "hv" ? 43 : 3473; if (XA[S.xa].thua) selectParcel(S.xa, f); else { S.view = "search"; renderPanel(); toast("Xã Lộc Ninh chưa có lớp ranh thửa — bấm một vùng QHPK để xem"); } };
    if (x && x !== S.xa && XA[x]) goXa(x, 3).then(go); else go();
    if (so || to) toast("Số tờ/số thửa chưa gắn cho xã mẫu — đang mở thửa mẫu để xem kết quả");
  }
  else if (act === "addr") {
    var q = ($("#fAddr").value || "").toLowerCase();
    var id = /hàng vịnh|hang vinh|năm căn|nam can/.test(q) ? "hv" : /lộc ninh|loc ninh|hồng dân|hong dan|bạc liêu|bac lieu/.test(q) ? "ln" : /khánh bình|khanh binh/.test(q) ? "kb" : null;
    if (id) goXa(id, XA[id].thua ? 3 : 2); else toast("Bản thiết kế có 3 xã mẫu: Khánh Bình, Hàng Vịnh (Năm Căn), Lộc Ninh (Hồng Dân)");
  }
  else if (act === "coord") {
    if (S.coordMode === "wgs") { var la = parseFloat($("#fLat").value), ln = parseFloat($("#fLng").value); if (isFinite(la) && isFinite(ln)) locateLatLng(la, ln); else toast("Nhập vĩ độ, kinh độ"); }
    else { var X = parseFloat($("#fX").value), Y = parseFloat($("#fY").value), ktt = parseFloat($("#fKtt").value); if (isFinite(X) && isFinite(Y)) { var w = VN.vnToWgs(X, Y, ktt); locateLatLng(w.lat, w.lng); } else toast("Nhập X, Y VN2000"); }
  }
  else if (act === "ocr") openOcr();
  else if (act === "report") { var r = reportHtml(); if (!r) { toast("Hãy bấm chọn một thửa trước"); return; } $("#reportBox").innerHTML = r; $("#reportModal").classList.add("on"); }
  else if (act === "excel") exportExcel();
  else if (act === "kml") exportKml();
  else if (act === "ktconv") { var x2 = parseFloat($("#kX").value), y2 = parseFloat($("#kY").value), kk = parseFloat($("#kKtt").value); if (isFinite(x2) && isFinite(y2)) { var ww = VN.vnToWgs(x2, y2, kk); $("#kOut").innerHTML = "WGS84: vĩ độ <b>" + ww.lat.toFixed(7) + "</b>, kinh độ <b>" + ww.lng.toFixed(7) + '</b> <button type="button" class="samples" style="border:0;background:none;padding:0"><span></span></button>'; $("#kOut").dataset.lat = ww.lat; $("#kOut").dataset.lng = ww.lng; locateLatLng(ww.lat, ww.lng); } }
  else if (act === "mdist") startMeasure("dist");
  else if (act === "marea") startMeasure("area");
  else if (act === "mclear") { measureLayer.clearLayers(); mPts = []; S.measure = null; map.getContainer().style.cursor = ""; }
  if (t.dataset.base) { S.base = t.dataset.base; $$(".baseopt button").forEach(function (b) { b.classList.toggle("on", b === t); }); if (S.base === "vetinh") { map.removeLayer(baseGiao); baseVeTinh.addTo(map); } else { map.removeLayer(baseVeTinh); baseGiao.addTo(map); } restyleAll(); }
});
document.addEventListener("change", function (e) {
  var t = e.target;
  if (t.id === "fTinh" && S.addrMode === "cu") { var hy = $("#fHuyen"), fx = $("#fXa"); if (t.value === "ln") { hy.innerHTML = "<option>Hồng Dân</option>"; fx.innerHTML = '<option value="ln">Xã Lộc Ninh</option>'; } else { hy.innerHTML = "<option>Trần Văn Thời</option><option>Năm Căn</option>"; fx.innerHTML = '<option value="kb">Xã Khánh Bình</option>'; } }
  if (t.id === "fHuyen") { $("#fXa").innerHTML = t.value === "Năm Căn" ? '<option value="hv">Xã Hàng Vịnh</option>' : '<option value="kb">Xã Khánh Bình</option>'; }
  if (t.id === "ocrPick") { ocrStep = 0; renderOcr(); }
  if (t.id === "lyQh") { S.qh = t.checked; showXaLayers(); }
  if (t.id === "lyThua") { S.thua = t.checked; showXaLayers(); }
  if (t.id === "lyTt16") { S.tt16 = t.checked; restyleAll(); renderLegend(); }
  if (t.id === "lyDem" || (t.dataset && t.dataset.toggle === "dem")) { S.dem = t.checked; $("#lyDem").checked = S.dem; restyleAll(); }
  if (t.id === "lyTrung" || (t.dataset && t.dataset.toggle === "trung")) { S.trung = t.checked; $("#lyTrung").checked = S.trung; restyleAll(); }
  if (t.id === "lyXaMoi") { toast(t.checked ? "Ranh xã mới xem ở tầng ② Xã & QHPK" : ""); if (t.checked) setLevel(2); t.checked = false; }
  if (t.id === "kmlFile" && t.files[0]) {
    var fr = new FileReader(); fr.onload = function () { var txt = fr.result, m = txt.match(/<coordinates>([\s\S]*?)<\/coordinates>/); if (!m) { toast("Không thấy toạ độ trong KML"); return; } var pts = m[1].trim().split(/\s+/).map(function (s) { var a = s.split(","); return [parseFloat(a[1]), parseFloat(a[0])]; }).filter(function (p) { return isFinite(p[0]); }); var pl = L.polygon(pts, { color: "#1D4ED8", weight: 3, pane: "topx" }).addTo(map); map.fitBounds(pl.getBounds()); toast("Đã nhập KML"); }; fr.readAsText(t.files[0]);
  }
});
document.addEventListener("input", function (e) { if (e.target.id === "opQh") { S.op = e.target.value / 100; restyleAll(); } });

$("#tIn").onclick = function () { map.zoomIn(); };
$("#tOut").onclick = function () { map.zoomOut(); };
$("#tLayers").onclick = function () { $("#popLayers").classList.toggle("on"); $("#popLegend").classList.remove("on"); $("#tLayers").classList.toggle("on"); };
$("#tLegend").onclick = function () { $("#popLegend").classList.toggle("on"); $("#popLayers").classList.remove("on"); };
$("#tOcr").onclick = openOcr;
$("#tDem").onclick = function () { S.dem = !S.dem; $("#lyDem").checked = S.dem; $("#tDem").classList.toggle("on", S.dem); restyleAll(); if (S.dem) { S.view = "dem"; renderPanel(); if (isMobile()) setSheet(true); } };
$("#tMeasure").onclick = function () { S.view = "kt"; renderPanel(); $("#panel").classList.remove("closed"); if (isMobile()) setSheet(true); startMeasure("dist"); };
$("#tCoord").onclick = function () { S.pick = !S.pick; $("#tCoord").classList.toggle("on", S.pick); toast(S.pick ? "Bấm lên bản đồ để lấy toạ độ WGS84 và VN2000" : "Đã tắt lấy toạ độ"); };
$("#tLoc").onclick = function () {
  if (!navigator.geolocation) { toast("Trình duyệt không hỗ trợ định vị"); return; }
  navigator.geolocation.getCurrentPosition(function (p) { map.setView([p.coords.latitude, p.coords.longitude], 17); L.circleMarker([p.coords.latitude, p.coords.longitude], { radius: 7, color: "#1D4ED8", fillOpacity: .8 }).addTo(map); }, function () { toast("Không lấy được vị trí của bạn"); });
};
$("#collapse").onclick = function () { $("#panel").classList.toggle("closed"); setTimeout(function () { map.invalidateSize(); }, 320); };
$("#grab").onclick = function () { $("#panel").classList.toggle("closed"); setTimeout(function () { map.invalidateSize(); }, 320); };
$("#mSearch").onclick = function () { setSheet(true); };
$("#mBtn").onclick = function () { var d = $("#drawer"); var on = d.classList.toggle("on"); $("#mBtn").setAttribute("aria-expanded", on ? "true" : "false"); };
$$(".modal").forEach(function (m) { m.addEventListener("click", function (e) { if (e.target === m) m.classList.remove("on"); }); });

function showHelp() {
  $("#infoBox").innerHTML = '<div class="mh"><h3>Hướng dẫn bấm thử</h3><button type="button" class="x" data-close="infoModal">×</button></div><ol style="padding-left:18px;line-height:1.6;font-size:13.5px;margin:0">' +
    "<li>Bấm <b>① Toàn quốc</b>, gạt <b>63 tỉnh cũ ↔ 34 tỉnh mới</b>, bấm <b>Cà Mau</b>.</li><li>Ở <b>② Xã &amp; QHPK</b>, bấm một xã mẫu (Khánh Bình, Năm Căn, Hồng Dân).</li><li>Ở <b>③ Thửa đất</b>, bấm từng thửa để xem quy hoạch, tỷ lệ %, số Quyết định, cao độ DEM.</li><li>Bấm <b>📸 Quét Sổ đỏ</b> để chạy mô phỏng 4 bước tới thửa thật.</li><li>Bấm <b>Xuất Báo cáo TTQH</b> để xem trước báo cáo và in/lưu PDF.</li></ol>";
  $("#infoModal").classList.add("on");
}

/* ---------- Start ---------- */
window.addEventListener("resize", function () { map.invalidateSize(); });
goXa("kb", 3).then(function () {
  var q = new URLSearchParams(location.search);
  if (q.get("lv")) setLevel(+q.get("lv"));
  if (q.get("thua")) { var g = q.get("thua").split(":"); goXa(g[0], 3, true).then(function () { selectParcel(g[0], +g[1]); }); }
  if (q.get("ocr")) openOcr();
});
window.GNHA = { map: map, goXa: goXa, selectParcel: selectParcel, selectQh: selectQh, setLevel: setLevel, XA: XA, VN: VN, DATA: DATA, S: S, toast: toast, reportHtml: reportHtml };
})();
