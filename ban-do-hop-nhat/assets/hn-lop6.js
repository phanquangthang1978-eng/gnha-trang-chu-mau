/* Gnhà · Mẫu lớp hóa 6 lớp giá trị trên Bản đồ Gnhà + Luồng đường đi liền mạch (Tìm đường → Xem 3D → Xem pháp lý). Gnhà tự thiết kế và tự viết 100%, không gọi dịch vụ AI. */
(function () {
  "use strict";
  var D = {"anchor":[10.7877868,106.6730796],"hem":[[10.7874805,106.6729861],[10.7877744,106.6730848],[10.7877951,106.6730712]],"ts":[[10.7863271,106.6753533],[10.7863616,106.6753118],[10.7863913,106.6752766],[10.7864277,106.6752347],[10.7867319,106.6748884],[10.7868294,106.6747616],[10.7869047,106.6746445],[10.7869663,106.6745327],[10.7870134,106.67443],[10.7870622,106.6743022],[10.787113,106.6741562],[10.7871545,106.6740286],[10.787216,106.6738408],[10.7873039,106.6735529],[10.7874262,106.6731563],[10.7874805,106.6729861],[10.7875954,106.6726264],[10.7876969,106.6722998],[10.787742,106.6721549],[10.7877441,106.6721481],[10.7878626,106.6717233],[10.7880307,106.6711623],[10.7880444,106.6711195],[10.7881292,106.6708414],[10.7881318,106.6708332],[10.7881375,106.6708147]],"ti":[{"ten":"Co.opmart Nhiêu Lộc","loai":"supermarket","d":306,"ll":[10.786422,106.675511]},{"ten":"Trường Tiểu Học Trương Minh Giang","loai":"school","d":462,"ll":[10.788339,106.677265]},{"ten":"Bách Hóa Xanh","loai":"supermarket","d":602,"ll":[10.793169,106.672276]},{"ten":"Trường Tiểu Học Vạn Tường","loai":"school","d":654,"ll":[10.792902,106.676075]}]};
  var A = D.anchor, GOC = 315, NG = 4.1, DAI = 11.95, LG = 5.14 / 4.1;
  function $(s, r) { return (r || document).querySelector(s); }
  function G() { return window.GNHA3D || {}; }
  var CHUA = "Chưa có dữ liệu chính thức — mẫu cấu trúc chờ đồng bộ nguồn BNNMT";
  var CC = { toado: "QĐ 05/2007/QĐ-BTNMT · TT 26/2024/TT-BTNMT · TT 24/2025/TT-BNNMT", qh: "Luật Đất đai 31/2024/QH15 · QCVN 01:2021/BXD · TT 16/2025/TT-BXD", ngap: "TT 14/2021/TT-BTNMT · TCVN 14288:2024 · QCVN 01:2021/BXD", lun: "TCVN 9360:2012 · QCVN 01:2021/BXD", nha: "Luật Đất đai 31/2024/QH15 · TT 16/2025/TT-BXD · QCVN 01:2021/BXD", ti: "Luật Đất đai 31/2024/QH15 (thông tin vị trí tham khảo)" };
  var MIEN = "Miễn trừ trách nhiệm: các lớp bản đồ, tuyến đường và mô hình 3D của Gnhà mang tính trực quan để kiểm tra ban đầu, không thay thế Giấy chứng nhận, bản đồ địa chính, văn bản quy hoạch hay kết quả đo đạc, thẩm định của cơ quan, đơn vị có thẩm quyền. Hotline Gnhà 1900 58 88 57.";
  var LY = [
    { k: "qh", ten: "Lớp quy hoạch (đồ án đã duyệt)", mau: "#E879F9", src: "Gnhà · chồng thửa lên lớp quy hoạch tiles.gnha.vn/79 (Đất ở 89,3% · Đất giao thông 10,5%)", cc: CC.qh, out: "Biết phần đất ở / đất giao thông của chính thửa để quyết định mua – đặt cọc an toàn" },
    { k: "lg", ten: "Lớp chỉ giới xây dựng / lộ giới + đường quanh thửa", mau: "#EF4444", src: "Gnhà (lộ giới 5,14 m², hẻm 2,6 m, 36,98 m ra mặt tiền) + trục đường Trường Sa, hẻm 1046 theo OpenStreetMap", cc: CC.qh, out: "Thấy đường chính → hẻm → mặt tiền và phần dính lộ giới trước khi đặt cọc" },
    { k: "dc", ten: "Lớp độ cao nền", mau: "#A16207", src: CHUA, cc: CC.ngap + " · TCVN 9360:2012", out: "Khi có dữ liệu chính thức: kiểm tra cốt nền trước khi xây, phục vụ duyệt tín dụng", empty: true },
    { k: "ngap", ten: "Lớp cảnh báo ngập lụt (TT 14/2021/TT-BTNMT)", mau: "#2563EB", src: CHUA, cc: CC.ngap, out: "Khi có dữ liệu chính thức: cảnh báo rủi ro ngập cho người mua, ngân hàng", empty: true },
    { k: "ti", ten: "Lớp tiện ích xung quanh", mau: "#0EA5E9", src: "OpenStreetMap · khoảng cách đường chim bay từ mặt tiền thửa (trường học, siêu thị/chợ; bệnh viện, công viên trong 700 m chưa có trên nguồn)", cc: CC.ti, out: "Tư vấn khách về trường, chợ, siêu thị quanh nhà để chốt khách" },
    { k: "nha", ten: "Lớp ranh thửa đất + 3D khối nhà theo số đo sổ", mau: "#0F2744", src: "Dữ liệu Gnhà thửa 69, tờ 11 (4,10 × 11,95 m = 48,99 m²) + ảnh tin đăng thật", cc: CC.nha + " · " + CC.toado, out: "Gửi link 3D + pháp lý cho khách để chốt khách; đối chiếu ranh lập hồ sơ đo vẽ; xuất Chứng thư thẩm định giá" }
  ];
  var ON = { qh: false, lg: false, dc: false, ngap: false, ti: false, nha: false }, GR = {}, base = null, routeL = null, map = null;
  function off(E, N) { var ml = 111320 * Math.cos(A[0] * Math.PI / 180); return [A[0] + N / 110574, A[1] + E / ml]; }
  function rot(x, z) { var t = GOC * Math.PI / 180, s = Math.sin(t), c = Math.cos(t); return off(x * c - z * s, -x * s - z * c); }
  var PAR = [rot(-NG / 2, 0), rot(NG / 2, 0), rot(NG / 2, DAI), rot(-NG / 2, DAI)], LGP = [rot(-NG / 2, 0), rot(NG / 2, 0), rot(NG / 2, LG), rot(-NG / 2, LG)], ODT = [rot(-NG / 2, LG), rot(NG / 2, LG), rot(NG / 2, DAI), rot(-NG / 2, DAI)];
  function mk(k) {
    var L = window.L, g = L.layerGroup();
    if (k === "qh") { L.polygon(ODT, { color: "#A21CAF", weight: 1, fillColor: "#FFD0FF", fillOpacity: 0.85 }).bindTooltip("Đất ở 89,3% · dữ liệu Gnhà").addTo(g); L.polygon(LGP, { color: "#C2410C", weight: 1, fillColor: "#FFAA32", fillOpacity: 0.9 }).bindTooltip("Đất giao thông 10,5%").addTo(g); }
    if (k === "lg") {
      L.polyline(D.ts, { color: "#1F2937", weight: 12, opacity: 0.55 }).bindTooltip("Đường Trường Sa (đường chính)", { sticky: true }).addTo(g);
      L.polyline(D.ts, { color: "#FACC15", weight: 2, opacity: 0.95, dashArray: "8 6" }).addTo(g);
      L.polyline(D.hem, { color: "#334155", weight: 7, opacity: 0.8 }).addTo(g);
      L.polyline(D.hem, { color: "#FB923C", weight: 3, opacity: 1, dashArray: "6 6", className: "hl6-flow" }).bindTooltip("Hẻm 1046 rộng 2,6 m · 36,98 m ra mặt tiền Trường Sa", { permanent: true, direction: "right", className: "hl6-tip" }).addTo(g);
      L.polygon(LGP, { color: "#DC2626", weight: 2, fillColor: "#EF4444", fillOpacity: 0.55, dashArray: "3 3" }).bindTooltip("Lộ giới 5,14 m² · chỉ giới XD lùi 1,25 m").addTo(g);
      L.polyline([rot(-NG / 2 - 1.5, LG), rot(NG / 2 + 1.5, LG)], { color: "#DC2626", weight: 2, dashArray: "4 3" }).addTo(g);
    }
    if (k === "ti") D.ti.forEach(function (t) { L.circleMarker(t.ll, { radius: 7, color: "#fff", weight: 2, fillColor: "#0EA5E9", fillOpacity: 1 }).bindTooltip((/school|kinder/.test(t.loai) ? "🏫 " : "🛒 ") + t.ten + " · " + t.d + " m", { direction: "top" }).addTo(g); });
    if (k === "nha") { L.polygon(PAR, { color: "#0F2744", weight: 3, fill: false }).addTo(g); L.marker(A, { icon: L.divIcon({ className: "hl6-pin", html: '<button type="button" data-hl6="3d">🧊 Xem 3D khối nhà</button>', iconSize: [130, 30], iconAnchor: [65, 40] }) }).addTo(g); }
    return g;
  }
  function ensureMap() { map = map || (window.HN && HN.mainMap && HN.mainMap()) || (window.map && window.map.addLayer ? window.map : null); return map; }
  function ensureBase() {
    if (!ensureMap() || base) return;
    base = window.L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/79/{z}/{x}/{y}.png", { maxZoom: 21, maxNativeZoom: 19, minZoom: 10, opacity: 1, bounds: window.L.latLngBounds([10.35, 106.35], [11.17, 107.03]), errorTileUrl: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", attribution: "Bản đồ Gnhà" });
    base.addTo(map);
  }
  function setLayer(k, v) {
    ON[k] = v; if (!ensureMap()) return; ensureBase();
    if (!LY.filter(function (l) { return l.k === k; })[0].empty) { if (v) { GR[k] = GR[k] || mk(k); GR[k].addTo(map); } else if (GR[k]) map.removeLayer(GR[k]); }
    ui();
  }
  function ui() {
    var c = $("#hl6Chips"); if (c) c.innerHTML = '<span class="chip lock">🔒 Bản đồ Gnhà</span>' + LY.filter(function (l) { return ON[l.k]; }).map(function (l) { return '<span class="chip on"><i style="background:' + l.mau + '"></i>' + l.ten.replace(/^Lớp /, "").replace(/ \(.*\)| \+.*$/g, "") + '<button type="button" data-hl6x="' + l.k + '" aria-label="Tắt">×</button></span>'; }).join("");
    [].forEach.call(document.querySelectorAll("[data-hl6l]"), function (i) { i.checked = !!ON[i.dataset.hl6l]; i.closest(".ly").classList.toggle("on", i.checked); });
    var inf = $("#hl6Info"); if (inf) { var e = (ON.dc ? ["Độ cao nền"] : []).concat(ON.ngap ? ["Ngập lụt", "Độ lún"] : []); inf.hidden = !e.length; inf.innerHTML = e.map(function (n) { return "<div><b>" + n + ":</b> — " + CHUA + "</div>"; }).join("") + '<small>Căn cứ: ' + CC.ngap + " · TCVN 9360:2012" + "</small>"; }
  }
  function panelHtml() {
    return '<div class="hl6-h"><b>🗂️ 6 lớp giá trị · Bản đồ Gnhà</b><span><button type="button" data-hl6="min" title="Thu gọn">–</button><button type="button" data-hl6="close" title="Đóng">×</button></span></div><div class="hl6-b">' +
      '<div class="ly on lock"><label><input type="checkbox" checked disabled><i style="background:#FD6D41"></i><b>Lớp nền bắt buộc · Bản đồ Gnhà thật (tiles.gnha.vn) 🔒</b></label><p><span>Căn cứ:</span> ' + CC.toado + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> Thấy đúng vị trí thửa trên bản đồ Gnhà, đối chiếu ranh lập hồ sơ đo vẽ</p></div>' +
      LY.map(function (l, i) { return '<div class="ly"><label><input type="checkbox" data-hl6l="' + l.k + '"><i style="background:' + l.mau + '"></i><b>' + (i + 1) + ". " + l.ten + "</b></label><p><span>Nguồn:</span> " + l.src + "</p><p><span>Căn cứ:</span> " + l.cc + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> ' + l.out + "</p></div>"; }).join("") +
      '<div class="hl6-info" id="hl6Info" hidden></div><p class="mien">' + MIEN + "</p></div>";
  }
  var ORI = { benthanh: { ten: "Chợ Bến Thành", ll: [10.7725, 106.698] }, tsn: { ten: "Sân bay Tân Sơn Nhất", ll: [10.8185, 106.6588] }, hangxanh: { ten: "Ngã tư Hàng Xanh", ll: [10.8015, 106.711] } };
  function routeHtml() {
    return '<div class="hl6-h"><b>🧭 Đường đi tới thửa 1046/17 Trường Sa</b><span><button type="button" data-hl6="rclose" title="Đóng">×</button></span></div><div class="hl6-b">' +
      '<button type="button" class="gps" data-hl6r="gps">📍 Dùng vị trí hiện tại của tôi (GPS)</button><div class="ori">' + Object.keys(ORI).map(function (k) { return '<button type="button" data-hl6r="' + k + '">' + ORI[k].ten + "</button>"; }).join("") + "</div>" +
      '<div class="res" id="hl6Res">Chọn điểm xuất phát để xem tuyến, khoảng cách và thời gian.</div>' +
      '<div class="nx"><button type="button" data-hl6="3d">🧊 Xem 3D khối nhà</button><button type="button" data-hl6="phaply">🗂️ Bật 6 lớp & pháp lý</button></div>' +
      '<p><span>Nguồn tuyến:</span> OSRM / OpenStreetMap (ước tính, chưa tính kẹt xe) · Đoạn cuối: đường Trường Sa → hẻm 1046 rộng 2,6 m, 36,98 m ra mặt tiền (dữ liệu Gnhà).</p><p><span>Căn cứ:</span> ' + CC.toado + '</p><p class="out"><span>Đầu ra công việc thực tế:</span> Khách đi xem nhà đúng lối vào, kiểm tra hẻm và lộ giới ngay tại chỗ trước khi đặt cọc</p><p class="mien">' + MIEN + "</p></div>";
  }
  function fmtKm(m) { return (m / 1000).toFixed(1).replace(".", ",") + " km"; }
  function route(from, ten) {
    ensureMap(); ensureBase(); var res = $("#hl6Res"); if (res) res.textContent = "Đang tìm tuyến từ " + ten + "…";
    var gm = "https://www.google.com/maps/dir/?api=1&origin=" + from[0] + "," + from[1] + "&destination=" + A[0] + "," + A[1] + "&travelmode=driving";
    function draw(coords, dist, dur, est) {
      if (routeL) map.removeLayer(routeL);
      routeL = window.L.layerGroup([window.L.polyline(coords, { color: "#2563EB", weight: 6, opacity: 0.85 }), window.L.polyline(coords, { color: "#fff", weight: 2, dashArray: "6 10", className: "hl6-flow" }), window.L.circleMarker(from, { radius: 8, color: "#fff", weight: 2, fillColor: "#16A34A", fillOpacity: 1 }).bindTooltip("Xuất phát: " + ten), window.L.circleMarker(A, { radius: 8, color: "#fff", weight: 2, fillColor: "#DC2626", fillOpacity: 1 }).bindTooltip("Thửa 69, tờ 11 · 1046/17 Trường Sa")]).addTo(map);
      setLayer("lg", true);
      try { map.fitBounds(window.L.latLngBounds(coords).pad(0.15)); } catch (e) {}
      if (res) res.innerHTML = "<b>" + ten + " → 1046/17 Trường Sa</b><br>Khoảng cách: <b>" + fmtKm(dist) + "</b> · Thời gian: <b>≈ " + Math.max(1, Math.round(dur / 60)) + " phút</b> " + (est ? "(ước tính đường chim bay)" : "(xe, ước tính)") + '<br><a href="' + gm + '" target="_blank" rel="noopener">🗺️ Mở chỉ đường Google Maps để đi thật</a>';
      window.__hl6Route = { dist: dist, dur: dur, est: !!est, n: coords.length };
    }
    var u = "https://router.project-osrm.org/route/v1/driving/" + from[1] + "," + from[0] + ";" + A[1] + "," + A[0] + "?overview=full&geometries=geojson";
    fetch(u).then(function (r) { return r.json(); }).then(function (d) { var r0 = d.routes && d.routes[0]; if (!r0) throw 0; draw(r0.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }).concat(D.hem.slice().reverse().slice(0, 0)), r0.distance, r0.duration); })
      .catch(function () { var dd = window.L.latLng(from).distanceTo(window.L.latLng(A)) * 1.3; draw([from].concat(D.hem).concat([A]), dd, dd / (25 / 3.6), true); });
  }
  function open3d() {
    if (!G().viewer) return; var m = $("#hl6M3d");
    if (!m) { m = document.createElement("div"); m.id = "hl6M3d"; m.className = "hl6-m3d"; m.innerHTML = '<div class="bx"><div class="hd"><b>🧊 3D khối nhà trên nền Bản đồ Gnhà · Thửa 69, Tờ 11</b><button type="button" data-hl6="c3d">× Đóng, giữ nguyên vị trí bản đồ</button></div><div class="vw"><div class="g3n-host" style="position:absolute;inset:0"></div></div></div>'; document.body.appendChild(m); }
    m.classList.add("on"); var h = $(".g3n-host", m); if (!h.classList.contains("g3n")) G().viewer(h, { block: Object.assign({}, G().SAMPLE.block), photos: G().SAMPLE.photos, badge: "Gnhà 3D · dữ liệu Gnhà + ảnh thật 1046/17" });
  }
  function mount() {
    var mw = $("#mapwrap"); if (!mw || $("#hl6Fab")) return; ensureMap(); if (!map) return; ensureBase();
    var d = document.createElement("div"); d.innerHTML = '<div class="hl6-fab" id="hl6Fab"><button type="button" data-hl6="lop">🗂️ 6 lớp giá trị</button><button type="button" data-hl6="duong">🧭 Đường đi tới thửa</button></div><div class="hl6-chips" id="hl6Chips"></div>' +
      '<div class="hl6-pn" id="hl6Pn" hidden>' + panelHtml() + '</div><div class="hl6-pn r" id="hl6Rt" hidden>' + routeHtml() + '</div><button type="button" class="hl6-tab" id="hl6Tab" data-hl6="lop" hidden>🗂️ Lớp</button>';
    while (d.firstChild) mw.appendChild(d.firstChild);
    ["mousedown", "touchstart", "wheel", "dblclick", "pointerdown"].forEach(function (ev) { ["#hl6Pn", "#hl6Rt", "#hl6Fab", "#hl6Chips"].forEach(function (s) { var e = $(s); if (e) e.addEventListener(ev, function (x) { x.stopPropagation(); }, { passive: true }); }); });
    ui();
    if (location.hash === "#duong-di") { show("hl6Rt"); }
  }
  function show(id) { var e = $("#" + id); if (!e) return; e.hidden = false; e.classList.remove("min"); if (id === "hl6Pn") { var t = $("#hl6Tab"); if (t) t.hidden = true; } }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-hl6],[data-hl6x],[data-hl6r]"); if (!b) return; e.stopPropagation();
    if (b.dataset.hl6x) { setLayer(b.dataset.hl6x, false); return; }
    if (b.dataset.hl6r) { var k = b.dataset.hl6r;
      if (k === "gps") { if (!navigator.geolocation) { $("#hl6Res").textContent = "Trình duyệt không hỗ trợ GPS · chọn điểm xuất phát mẫu bên dưới."; return; }
        $("#hl6Res").textContent = "Đang lấy vị trí GPS…"; navigator.geolocation.getCurrentPosition(function (p) { route([p.coords.latitude, p.coords.longitude], "Vị trí của bạn"); }, function () { $("#hl6Res").textContent = "Chưa bật quyền vị trí · chọn điểm xuất phát mẫu bên dưới."; }, { timeout: 8000, maximumAge: 60000 }); }
      else route(ORI[k].ll, ORI[k].ten); return; }
    var a = b.dataset.hl6;
    if (a === "lop") { var p = $("#hl6Pn"); if (p.hidden) show("hl6Pn"); else { p.hidden = true; $("#hl6Tab").hidden = false; } }
    else if (a === "close") { $("#hl6Pn").hidden = true; $("#hl6Tab").hidden = false; }
    else if (a === "min") { $("#hl6Pn").classList.toggle("min"); }
    else if (a === "duong") { var r = $("#hl6Rt"); r.hidden = !r.hidden; }
    else if (a === "rclose") { $("#hl6Rt").hidden = true; }
    else if (a === "3d") open3d();
    else if (a === "c3d") { var m = $("#hl6M3d"); if (m) m.classList.remove("on"); }
    else if (a === "phaply") { ["qh", "lg", "nha"].forEach(function (k2) { setLayer(k2, true); }); show("hl6Pn"); }
  }, true);
  document.addEventListener("change", function (e) { var i = e.target; if (i && i.dataset && i.dataset.hl6l) setLayer(i.dataset.hl6l, i.checked); });
  setInterval(mount, 900); setTimeout(mount, 300);
  window.HL6 = { set: setLayer, route: route, open3d: open3d, state: function () { return { on: Object.assign({}, ON), base: !!(base && map && map.hasLayer(base)), route: window.__hl6Route || null, center: map ? map.getCenter() : null, zoom: map ? map.getZoom() : null }; } };
})();
