/* v6 · Hành trình tra cứu thửa (chỉ dùng cho ban-do-hop-nhat/v6.html) */
(function () {
  "use strict";
  var P = new URLSearchParams(location.search);
  if (P.get("free") === "1") return; // Bộ giá trị: lối vào riêng, không trộn vào màn tra cứu
  var SAMPLE = { q: "1046/17 Trường Sa", title: "1046/17 Trường Sa, phường Nhiêu Lộc, TP. Hồ Chí Minh", sub: "Thửa 69 · Tờ 11 · 48,99 m² · Đất ở", keys: ["1046", "truong sa", "trường sa", "thua 69", "thửa 69", "453ka", "le van sy", "lê văn sỹ"] };
  var PHOTOS = [
    ["./data/streetview-1046-17-hem.jpg", "Dọc hẻm vào nhà 1046/17"],
    ["./data/nha_1046_hem_ngay.jpg", "Hẻm ngay trước nhà 1046/17"],
    ["./data/streetview-1046-17-cong.jpg", "Cổng nhà 1046/17 Trường Sa"],
    ["./data/nha_1046_mattien.jpg", "Mặt tiền nhà 1046/17"]
  ];
  var svgSearch = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  function formHtml(id, val) {
    return '<form class="ht-form" id="' + id + '" role="search" aria-label="Tìm thửa đất">' + svgSearch +
      '<input type="text" name="q" placeholder="Địa chỉ, số tờ, số thửa…" aria-label="Nhập địa chỉ hoặc số tờ, số thửa" value="' + (val || "").replace(/"/g, "&quot;") + '">' +
      '<button type="submit">Tìm</button></form>';
  }
  function isSample(q) { q = (q || "").toLowerCase(); return SAMPLE.keys.some(function (k) { return q.indexOf(k) >= 0; }); }

  /* ---------- Màn tìm kiếm ---------- */
  var S = document.createElement("div");
  S.id = "htSearch";
  S.innerHTML = '<div class="ht-top"><img src="./assets/logo.webp" alt="Gnhà"><a class="back" href="../trang-chu-v6.html">← Trang chủ</a></div>' +
    '<div class="ht-s-main"><h1>Tra cứu thửa đất</h1><p>Nhập địa chỉ hoặc số tờ, số thửa. Bản đồ sẽ đưa anh/chị tới đúng thửa trên lớp nền Gnhà và hiện khối 3D ngay tại thửa.</p>' +
    formHtml("htSearchForm", P.get("q") || "") +
    '<button type="button" class="ht-sample" id="htSample">Mẫu: 1046/17 Trường Sa · Thửa 69, Tờ 11</button>' +
    '<div class="ht-msg" id="htMsg" hidden></div>' +
    '<ol class="ht-steps"><li><b class="n">1</b><span>Tìm thửa: bản đồ bay tới thửa, hiện khối 3D nhà/đất ngay tại thửa.</span></li>' +
    '<li><b class="n">2</b><span>Xem miễn phí: độ lún, độ ngập (độ sâu), độ cao, tiện ích xung quanh, diện tích.</span></li>' +
    '<li><b class="n">3</b><span>Quy hoạch, lộ giới, hẻm và định giá được khóa. Muốn xem thì mở khóa trả phí như Gnhà đang thu theo lượt.</span></li></ol></div>' +
    '<div class="ht-later"><h2>Sau khi tra cứu: Bộ giá trị miễn phí</h2><p>Bộ giá trị là phần riêng, xem sau khi đã tra thửa.</p><a href="./v6.html?free=1">🎁 Xem Bộ giá trị miễn phí</a></div>';

  /* ---------- Màn kết quả ---------- */
  var V = document.createElement("div");
  V.id = "htView"; V.hidden = true;
  V.innerHTML = '<div class="ht-bar"><button type="button" class="ht-x" id="htBack" aria-label="Quay lại ô tìm kiếm">‹</button>' + formHtml("htViewForm", "") + '</div>' +
    '<button type="button" class="ht-help" id="htHelp" aria-label="Hỏi trợ lý Gnhà" aria-expanded="false">?</button>' +
    '<div class="ht-helpbox" id="htHelpBox" role="dialog" hidden><button type="button" class="x" aria-label="Đóng">×</button><b>Trợ lý Gnhà dẫn tiếp</b><p style="margin:6px 0 0">Anh/chị đang xem thửa 69, tờ 11 · 1046/17 Trường Sa. Miễn phí: khối 3D tại thửa, độ lún, độ ngập, độ cao, tiện ích, diện tích. Quy hoạch, lộ giới, hẻm và định giá mở sau khi mở khóa.</p><a href="tel:1900588857">Gọi 1900 58 88 57</a></div>' +
    '<section class="ht-sheet" id="htSheet" aria-label="Thông tin thửa">' +
      '<button type="button" class="grab" id="htGrab" aria-expanded="false"><span class="bar"></span><span class="lbl">Xem thông tin miễn phí của thửa ▴</span></button>' +
      '<h2>' + SAMPLE.title + '</h2><p class="sub">' + SAMPLE.sub + '</p>' +
      '<div class="ht-free">' +
        '<div><small>Độ lún</small><b>Chưa có dữ liệu</b></div>' +
        '<div><small>Độ ngập / độ sâu</small><b>Chưa có dữ liệu</b></div>' +
        '<div><small>Độ cao</small><b>Chưa có dữ liệu</b></div>' +
        '<div class="wide"><small>Tiện ích xung quanh</small><b>Co.opmart Nhiêu Lộc · Trường Tiểu học Trương Minh Giang · Kênh Nhiêu Lộc</b></div>' +
        '<div class="wide"><small>Diện tích</small><b>48,99 m² · Đất ở</b></div>' +
      '</div>' +
      '<div class="ht-locked" id="htLocked" role="button" tabindex="0" aria-label="Quy hoạch, lộ giới, hẻm và định giá đang khóa. Bấm để mở khóa">' +
        '<div class="blur" aria-hidden="true"><span>Quy hoạch: ▓▓▓▓▓▓</span><span>Lộ giới: ▓▓ m</span><span>Hẻm hiện hữu: ▓▓ m</span><span>Dính quy hoạch: ▓▓ m²</span><span>Định giá: ▓▓▓ tỷ</span><span>Hẻm nhỏ nhất: ▓▓ m</span></div>' +
        '<div class="lock"><span>🔒 Quy hoạch · lộ giới · định giá · Mở khóa</span></div>' +
      '</div>' +
      '<div class="ht-cta"><button type="button" class="pri" id="htUnlockBtn">Mở khóa quy hoạch &amp; định giá</button><button type="button" class="sec" id="ht3dBtn">Xem 3D / nhà thật</button></div>' +
    '</section>' +
    '<div class="ht-unlock" id="htUnlock" hidden><div class="box" role="dialog" aria-label="Mở khóa quy hoạch và định giá"><button type="button" class="x" id="htUnlockX" aria-label="Đóng">×</button>' +
      '<h3>Mở khóa quy hoạch &amp; định giá</h3><p class="lead">Thửa 69, Tờ 11 · 1046/17 Trường Sa. Mở khóa để xem quy hoạch, lộ giới, hẻm và định giá.</p>' +
      '<div class="ht-price pri"><span>Tra lẻ 1 lượt</span><b>99.000 đ/lượt</b></div>' +
      '<div class="ht-price"><span>Gói 1 tháng · 10 lượt</span><b>300.000 đ</b></div>' +
      '<div class="ht-price"><span>Gói 3 tháng · 36 lượt</span><b>750.000 đ</b></div>' +
      '<div class="ht-price"><span>Gói 6 tháng · 90 lượt</span><b>1.200.000 đ</b></div>' +
      '<div class="ht-price"><span>Gói 12 tháng · 240 lượt</span><b>1.500.000 đ</b></div>' +
      '<div class="ht-price"><span>Chuyên gia tư vấn 1–1</span><b>1.000.000 đ</b></div>' +
      '<div class="ht-price"><span>Trọn gói 6 thông tin có Luật sư</span><b>3.000.000 đ</b></div>' +
      '<div class="ht-price"><span>Hội viên Môi giới (giảm 20% gói lượt)</span><b>1.990.000 đ/năm</b></div>' +
      '<p class="note">Bản mẫu: chưa thu tiền. Gọi chuyên viên để mở khóa.</p>' +
      '<a class="tel" href="tel:1900588857">Gọi 1900 58 88 57 để mở khóa</a></div></div>' +
    '<div class="ht-photos" id="htPhotos" hidden><button type="button" class="x" id="htPhotosX" aria-label="Đóng ảnh nhà thật">✕</button><img alt="Ảnh nhà thật 1046/17"><div class="cap"></div><div class="nav"></div></div>';

  function mount() {
    document.body.appendChild(S);
    document.body.appendChild(V);
    wire();
    var q = P.get("q");
    if (q) doSearch(q);
    else if (P.get("kq") === "1" || /^#tin/.test(location.hash) || P.get("thua")) showResult(q || SAMPLE.q);
    else showSearch();
  }

  function showSearch() {
    V.hidden = true; S.hidden = false;
    document.body.classList.add("ht-on"); document.body.classList.remove("ht-result");
  }

  var host = null, tries = 0;
  function findHost() {
    var list = document.querySelectorAll(".hnht-3d");
    for (var i = 0; i < list.length; i++) if (list[i].querySelector("canvas")) return list[i];
    return list[0] || null;
  }
  function cleanLayers(h) {
    var api = h.__g3 || (h.querySelector(".g3n-block") && h.querySelector(".g3n-block").__g3) || (h.querySelector(".g3n-body") && h.querySelector(".g3n-body").__g3);
    if (!api || !api.layer) return false;
    var st = api.state ? api.state().layers : {};
    if (st.lg !== false) api.layer("lg", false);
    if (st.hem !== false) api.layer("hem", false);
    if (st.qh !== false) api.layer("qh", false);
    if (st.nha === false) api.layer("nha", true);
    if (st.ranh !== false) api.layer("ranh", false); // thước đo hẻm/lộ giới nằm trong nhóm ranh
    return true;
  }
  function prepHost() {
    host = findHost();
    if (!host || !host.querySelector("canvas")) {
      if (!host) {
        var b = document.querySelector('#g3nTin [data-g3m="block"]');
        if (b && tries === 2) b.click();
      }
      if (tries++ < 40) return setTimeout(prepHost, 300);
      return;
    }
    host.classList.add("ht-host");
    if (!host.classList.contains("g3n-fs")) {
      var fs = host.querySelector('[data-g3a="fs"]');
      if (fs) fs.click();
    }
    cleanLayers(host);
    addLegend(host);
    if (!host.__htKeep) {
      host.__htKeep = setInterval(function () { if (!V.hidden && host) { cleanLayers(host); addLegend(host); } }, 700);
    }
  }
  function addDrawerHead(d) {
    if (d.querySelector(".ht-dhead")) return;
    var hd = document.createElement("div");
    hd.className = "ht-dhead";
    var h4 = d.querySelector("h4");
    hd.innerHTML = '<b>' + (h4 ? h4.textContent : "Lớp bản đồ") + '</b><button type="button" class="ht-dclose" aria-label="Đóng bảng lớp">×</button>';
    if (h4) h4.remove();
    d.insertBefore(hd, d.firstChild);
    hd.querySelector(".ht-dclose").addEventListener("click", function (e) { e.stopPropagation(); d.classList.remove("on"); });
  }
  function addLegend(h) {
    var d = h.querySelector(".g4-drawer");
    if (!d || d.querySelector(".ht-legend")) return;
    addDrawerHead(d);
    var lg = document.createElement("div");
    lg.className = "ht-legend";
    lg.innerHTML = "<b>Chú thích màu lớp quy hoạch chuẩn Gnhà</b> 🔒<br><i style=\"background:#d9dde3\"></i>Xám nhạt: hẻm hiện hữu<br><i style=\"background:#6b7280\"></i>Xám đậm: lộ giới mở rộng<br><i style=\"background:#f4a261\"></i>Cam: đất ở" +
      '<button type="button" class="ht-lockrow" data-ht-unlock>🔒 Bật lớp quy hoạch Gnhà · Mở khóa</button>' +
      '<button type="button" class="ht-lockrow" data-ht-unlock>🔒 Thanh «Nhà thật ↔ Quy hoạch» · Mở khóa</button>';
    d.appendChild(lg);
    lg.querySelectorAll("[data-ht-unlock]").forEach(function (b) { b.addEventListener("click", function () { d.classList.remove("on"); openUnlock(); }); });
    // khóa các mục lộ thông tin quy hoạch trong bảng Lớp
    d.querySelectorAll("button").forEach(function (b) {
      if (/Thông số Sổ đỏ|6 lớp chi tiết/.test(b.textContent) && !b.dataset.htLock) {
        b.dataset.htLock = "1";
        b.textContent = "🔒 " + b.textContent + " · Mở khóa";
        b.addEventListener("click", function (e) { e.stopImmediatePropagation(); e.preventDefault(); d.classList.remove("on"); openUnlock(); }, true);
      }
    });
  }
  function showResult(q) {
    S.hidden = true; V.hidden = false;
    document.body.classList.add("ht-on", "ht-result");
    V.querySelector("#htViewForm input").value = q || SAMPLE.q;
    setSheet(false);
    tries = 0;
    prepHost();
  }
  function doSearch(q) {
    var msg = S.querySelector("#htMsg");
    if (!q || !q.trim()) { showSearch(); return; }
    if (!isSample(q)) {
      showSearch();
      msg.hidden = false;
      msg.textContent = "Bản mẫu hiện chỉ có dữ liệu thửa 1046/17 Trường Sa (Thửa 69, Tờ 11). Anh/chị bấm nút mẫu để xem thử.";
      return;
    }
    msg.hidden = true;
    if (!findHost() && P.get("kq") !== "1") {
      var u = new URL(location.href); u.searchParams.set("kq", "1"); if (q) u.searchParams.set("q", q); u.hash = "#tin/lvs";
      location.href = u.toString(); return;
    }
    showResult(q);
  }
  function setSheet(open) {
    var sh = V.querySelector("#htSheet");
    sh.classList.toggle("open", !!open);
    var g = sh.querySelector("#htGrab"); if (g) { g.setAttribute("aria-expanded", String(!!open)); g.querySelector(".lbl").textContent = open ? "Thu gọn ▾" : "Xem thông tin miễn phí của thửa ▴"; }
  }
  function openUnlock() { V.querySelector("#htUnlock").hidden = false; }
  function closeUnlock() { V.querySelector("#htUnlock").hidden = true; }
  function showPhoto(i) {
    var ph = V.querySelector("#htPhotos");
    ph.hidden = false;
    ph.querySelector("img").src = PHOTOS[i][0];
    ph.querySelector(".cap").textContent = PHOTOS[i][1];
    var nav = ph.querySelector(".nav");
    if (!nav.children.length) PHOTOS.forEach(function (p, k) { var b = document.createElement("button"); b.type = "button"; b.textContent = String(k + 1); b.addEventListener("click", function () { showPhoto(k); }); nav.appendChild(b); });
    [].forEach.call(nav.children, function (b, k) { b.classList.toggle("on", k === i); });
  }
  function wire() {
    S.querySelector("#htSearchForm").addEventListener("submit", function (e) { e.preventDefault(); doSearch(this.q.value); });
    S.querySelector("#htSample").addEventListener("click", function () { doSearch(SAMPLE.q); });
    V.querySelector("#htViewForm").addEventListener("submit", function (e) { e.preventDefault(); doSearch(this.q.value); });
    V.querySelector("#htBack").addEventListener("click", showSearch);
    V.querySelector("#htLocked").addEventListener("click", openUnlock);
    V.querySelector("#htGrab").addEventListener("click", function () { setSheet(!V.querySelector("#htSheet").classList.contains("open")); });
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".ht-host .g4-more")) setTimeout(function () { setSheet(false); }, 0); }, true);
    // bấm ra ngoài bảng Lớp thì đóng bảng
    document.addEventListener("click", function (e) {
      if (!host || V.hidden) return;
      var d = host.querySelector(".g4-drawer.on");
      if (!d || !e.target.closest) return;
      if (d.contains(e.target) || e.target.closest(".g4-more") || e.target.closest("#htUnlock")) return;
      d.classList.remove("on");
    }, false);
    V.querySelector("#htUnlockBtn").addEventListener("click", openUnlock);
    V.querySelector("#htUnlockX").addEventListener("click", closeUnlock);
    V.querySelector("#ht3dBtn").addEventListener("click", function () { showPhoto(0); });
    V.querySelector("#htPhotosX").addEventListener("click", function () { V.querySelector("#htPhotos").hidden = true; });
    var hb = V.querySelector("#htHelpBox"), hbtn = V.querySelector("#htHelp");
    hbtn.addEventListener("click", function () { hb.hidden = !hb.hidden; hbtn.setAttribute("aria-expanded", String(!hb.hidden)); });
    hb.querySelector(".x").addEventListener("click", function () { hb.hidden = true; hbtn.setAttribute("aria-expanded", "false"); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
