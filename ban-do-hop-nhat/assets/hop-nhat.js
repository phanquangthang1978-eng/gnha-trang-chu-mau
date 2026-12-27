/* Gnhà · Bản đồ hợp nhất 28/12 — Menu 2 cột, phễu bán hàng, lớp quy hoạch thật TP.HCM, ngôn ngữ Pháp lý Gnhà (Gnhà tự viết 100%) */
(function () {
  "use strict";
  var HN = window.HN || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function isMob() { return window.innerWidth <= 980; }
  function toast(t) { var el = $("#toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove("on"); }, 2600); }
  var V = "?v=20261228-03";
  var DV = [
    ["dich-vu-kiem-tra-bds-tron-goi.html", "Kiểm tra BĐS Trọn gói 6 thông tin", "3.000.000 đ · có Luật sư Gnhà", "🛡️"],
    ["dich-vu-mua-ban-an-toan.html", "Mua bán an toàn có Luật sư", "Rà hồ sơ trước đặt cọc · công chứng", "🤝"],
    ["dich-vu-cap-doi-giay-chung-nhan.html", "Cấp sổ / Cấp đổi Giấy chứng nhận", "Lần đầu · cấp đổi · cấp lại", "📗"],
    ["dich-vu-khai-thue-dang-bo-sang-ten.html", "Khai thuế · Đăng bộ · Sang tên", "Trọn thủ tục sau công chứng", "🧾"],
    ["dich-vu-hop-thuc-hoa-nha-dat.html", "Hợp thức hóa nhà đất", "Đất chưa sổ · giấy tay", "📐"],
    ["dich-vu-hoan-cong-sau-xay-dung.html", "Hoàn công sau xây dựng", "Cập nhật nhà vào sổ", "🏗️"],
    ["dich-vu-xin-phep-xay-dung.html", "Cấp phép xây dựng", "Xin phép xây mới · sửa chữa", "🏠"],
    ["dich-vu-nhan-di-san-thua-ke.html", "Thừa kế · Nhận di sản", "Khai nhận · phân chia di sản", "👪"],
    ["dich-vu-lap-di-chuc.html", "Lập di chúc", "Di chúc đúng luật, tránh tranh chấp", "✍️"],
    ["dich-vu-tu-van-vay-von-ngan-hang.html", "Tư vấn vay vốn ngân hàng", "Hạn mức tới 70% · hồ sơ không bị trả", "🏦"],
    ["dich-vu-to-tung-dan-su.html", "Tranh chấp & Tố tụng dân sự", "Luật sư đại diện theo ủy quyền", "⚖️"],
    ["dich-vu-hoi-vien-moi-gioi.html", "Gói Hội viên Môi giới", "1.990.000 đ/năm · web riêng + tin 3D", "👑"]
  ];
  var SIX = [["qh", "Quy hoạch", "🗺️"], ["gia", "Định giá thị trường", "💰"], ["thue", "Giá khai thuế", "🧾"], ["nn", "Giá Nhà nước", "🏛️"], ["xd", "Xây dựng", "🏗️"], ["nc", "Ngăn chặn", "🚫"]];
  var GROUPS = { all: "Menu", pl: "Tra pháp lý", tin: "Tin đăng BĐS", gis: "Công cụ Bản đồ", free: "Bộ giá trị", dv: "Dịch vụ Pháp lý" };
  var ST = { method: "dc", cap: "moi", last: null, ear: false, sheet: null };

  /* ---------- Khối nội dung dùng chung ---------- */
  function traHtml() {
    var M = [["dc", "Địa chỉ"], ["to", "Số tờ thửa"], ["td", "Tọa độ"], ["anh", "Hình ảnh / Quét Sổ đỏ"]];
    var ph = { dc: "Ví dụ: 1046/17 Trường Sa, P. Nhiêu Lộc", to: "Ví dụ: Tờ 11, Thửa 69", td: "Tọa độ Sổ đỏ: X 1193254 · Y 601081", anh: "Chụp / tải ảnh Sổ đỏ để Gnhà tự đọc" };
    return '<div class="hn-tra"><div class="hn-sec">Tra pháp lý · 4 cách tra quen thuộc</div>' +
      '<div class="hn-meth">' + M.map(function (m) { return '<button type="button" data-hn-meth="' + m[0] + '" class="' + (ST.method === m[0] ? "on" : "") + '">' + m[1] + "</button>"; }).join("") + "</div>" +
      '<div class="hn-cap"><button type="button" data-hn-cap="moi" class="' + (ST.cap === "moi" ? "on" : "") + '">2 cấp mới</button><button type="button" data-hn-cap="cu" class="' + (ST.cap === "cu" ? "on" : "") + '">3 cấp cũ</button></div>' +
      '<div class="hn-q"><input type="text" id="hnQ" autocomplete="off" placeholder="' + ph[ST.method] + '" value="' + (ST.q || "") + '"><button type="button" class="hn-go" data-hn-go="1">Tiếp tục ›</button></div>' +
      '<p class="hn-hint">Bấm <b>Tiếp tục</b> để tới đúng thửa trên bản đồ · muốn mở kết quả đầy đủ thì chọn Gói Tra cứu.</p>' +
      '<div class="hn-sec">6 thông tin pháp lý nhận được</div><div class="hn-six">' +
      SIX.map(function (s) { return '<button type="button" data-hn-six="' + s[0] + '"><i>' + s[2] + "</i><span>" + s[1] + "</span></button>"; }).join("") + "</div>" +
      '<div class="hn-goi-l"><button type="button" data-hn-video="1">🎬 Video hướng dẫn cách tra cứu</button><button type="button" data-hn-mau="1">📄 Xem mẫu 6 kết quả nhận được</button></div>' +
      '<a class="hn-lnk" href="#" data-hn-goi="1">Xem bảng Gói Tra cứu (từ 99.000 đ/lượt) ›</a></div>';
  }
  function tinBlockHtml() {
    return '<div class="hn-tinm"><div class="hn-sec">Tin đăng BĐS · liên hệ chính chủ</div>' +
      '<a href="#tin" data-hn-tin="list"><i>🏘️</i><span><b>Tin đang bán</b><small>Rê vào tin – hiện vị trí trên bản đồ</small></span></a>' +
      '<button type="button" data-v6dangtin="1"><i>➕</i><span><b>Đăng tin 3D</b><small>Gắn thửa thật + ảnh thật + 3D 360°</small></span></button>' +
      '<a href="#tin/lvs" data-hn-tin="lvs"><i>🏠</i><span><b>Tin 1046/17 Trường Sa</b><small>6 ảnh thật · tour 3D 360°</small></span></a>' +
      '<a href="../dich-vu-hoi-vien-moi-gioi.html' + V + '"><i>👑</i><span><b>Gói Hội viên web riêng</b><small>1.990.000 đ/năm · dành cho môi giới</small></span></a></div>';
  }
  function dvHtml() {
    return '<div class="hn-dvl"><div class="hn-sec">PHỄU 3 · Dịch vụ Pháp lý Luật sư Gnhà</div>' + DV.map(function (d) {
      return '<a href="../' + d[0] + V + '"><i>' + d[3] + "</i><span><b>" + d[1] + "</b><small>" + d[2] + "</small></span><em>›</em></a>";
    }).join("") + '<div class="hn-dv-f"><a href="tel:1900588857">📞 1900 58 88 57</a><a href="' + HN.ZALO + '" target="_blank" rel="noopener">💬 Zalo Gnhà</a></div></div>';
  }
  function gisHtml() {
    var T = [["tLayers", "Lớp Bản Đồ & quy hoạch thật", "🗂️"], ["tMeasure", "Đo khoảng cách / diện tích", "📏"], ["tDem", "Độ cao nền & cảnh báo ngập", "⛰️"], ["tCoord", "Lấy tọa độ Sổ đỏ", "📍"], ["tOcr", "Quét ảnh Sổ đỏ", "📷"], ["tLegend", "Ký hiệu các loại đất", "🎨"]];
    return '<div class="hn-tinm"><div class="hn-sec">Công cụ Bản đồ & 3D</div>' + T.map(function (t) { return '<button type="button" data-hn-tool="' + t[0] + '"><i>' + t[2] + "</i><span><b>" + t[1] + "</b></span></button>"; }).join("") + "</div>";
  }
  function menuAllHtml() {
    return '<div class="hn-tinm"><div class="hn-sec">Toàn bộ dịch vụ Gnhà</div>' +
      ["pl", "tin", "gis", "free", "dv"].map(function (g) { return '<button type="button" data-hn-g="' + g + '"><i>' + ICON[g] + "</i><span><b>" + GROUPS[g] + "</b></span></button>"; }).join("") +
      '<a href="../index.html' + V + '"><i>🏠</i><span><b>Về Trang chủ Gnhà</b></span></a>' +
      '<a href="' + HN.GT_PAGE + '"><i>📚</i><span><b>Trang Bộ giá trị miễn phí</b><small>Dành cho ai · Được gì · Dùng thế nào</small></span></a></div>';
  }
  var ICON = { all: "☰", pl: "🛡️", tin: "🏠", gis: "🧭", free: "🎁", dv: "⚖️" };

  /* ---------- Menu chính (Cấp 1) desktop ---------- */
  var SVG_DV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0L6 7zm12 0-3 7a3 3 0 0 0 6 0l-3-7z"/></svg>';
  function rail() {
    var r = $(".rail"); if (!r) return;
    var gis = r.querySelector('[data-m1="gis"]'); if (!gis) return;
    var sp = gis.querySelector("span"); if (sp && sp.textContent !== "Công cụ Bản đồ") sp.textContent = "Công cụ Bản đồ";
    var fr = r.querySelector("[data-v6free]");
    if (fr) {
      var fs = fr.querySelector("span"); if (fs && fs.textContent !== "Bộ giá trị") fs.textContent = "Bộ giá trị";
      if (gis.nextElementSibling !== fr) gis.parentNode.insertBefore(fr, gis.nextElementSibling);
    }
    var dv = r.querySelector('[data-hn="dv"]');
    if (!dv && fr) {
      dv = document.createElement("button"); dv.type = "button"; dv.dataset.hn = "dv"; dv.className = "hn-r-dv";
      dv.innerHTML = SVG_DV + "<span>Dịch vụ Pháp lý</span>";
      fr.parentNode.insertBefore(dv, fr.nextElementSibling);
    }
    var kho = r.querySelector('[data-m1="kho"]'); if (kho) kho.style.display = "none";
    var mf = $("#v6freeMob"); if (mf) mf.style.display = "none";
  }

  /* ---------- Menu tương tác (Cấp 2): bổ sung khối vào #menu2 ---------- */
  function activeG() { var b = $(".rail [data-m1].on"); return b ? b.dataset.m1 : null; }
  function injectM2() {
    var m = $("#menu2"); if (!m || !m.classList.contains("on")) return;
    var g = activeG(); var body = $(".m2-body", m); if (!body) return;
    var small = $(".m2-ht small", m);
    if (small && g && GROUPS[g]) { var want = "Đang làm việc: " + (g === "gis" ? "Công cụ Bản đồ & 3D" : GROUPS[g]); if (small.textContent !== want) small.textContent = want; }
    if (g === "pl" && !$(".hn-tra", body) && !$(".m2-detail", body)) body.insertAdjacentHTML("afterbegin", traHtml());
    if (g === "tin" && !$(".hn-tinm", body) && !$(".m2-detail", body)) body.insertAdjacentHTML("afterbegin", tinBlockHtml());
  }

  /* ---------- Panel riêng: Dịch vụ Pháp lý (desktop) + Bottom sheet (mobile) ---------- */
  function ensurePanels() {
    if (!$("#hnDv")) {
      var a = document.createElement("aside"); a.id = "hnDv"; a.className = "hn-m2"; a.setAttribute("aria-hidden", "true");
      a.innerHTML = '<div class="hn-m2-h"><div><b>Dịch vụ Pháp lý</b><small>Đang làm việc: Dịch vụ Pháp lý</small></div><button type="button" class="hn-x" data-hn-x="dv" aria-label="Đóng menu tương tác">×</button></div><div class="hn-m2-b">' + dvHtml() + "</div>";
      document.body.appendChild(a);
    }
    if (!$("#hnEar")) {
      var e = document.createElement("button"); e.type = "button"; e.id = "hnEar"; e.className = "hn-ear"; e.innerHTML = "<span>Mở lại menu</span><b>›</b>"; e.hidden = true;
      document.body.appendChild(e);
    }
    if (!$("#hnTabs")) {
      var t = document.createElement("nav"); t.id = "hnTabs"; t.className = "hn-tabs"; t.setAttribute("aria-label", "Menu chính Gnhà");
      t.innerHTML = ["all", "pl", "tin", "gis", "free", "dv"].map(function (g) { return '<button type="button" data-hn-tab="' + g + '"><i>' + ICON[g] + "</i><span>" + GROUPS[g] + "</span></button>"; }).join("");
      document.body.appendChild(t);
      var s = document.createElement("section"); s.id = "hnSheet"; s.className = "hn-sheet"; s.setAttribute("aria-hidden", "true");
      document.body.appendChild(s);
    }
    if (!$("#hnModal")) {
      var md = document.createElement("div"); md.id = "hnModal"; md.className = "hn-modal"; md.innerHTML = '<div class="hn-mbox" role="dialog" aria-modal="true"></div>';
      document.body.appendChild(md);
    }
  }
  function placeDv() {
    var r = $(".rail"), a = $("#hnDv"), e = $("#hnEar"); if (!r || !a) return;
    var rr = r.getBoundingClientRect();
    a.style.left = rr.right + "px"; a.style.top = rr.top + "px"; a.style.height = rr.height + "px";
    if (e) { e.style.left = rr.right + "px"; e.style.top = (rr.top + 380) + "px"; }
  }
  function closeMenu2() { var m = $("#menu2"); if (m && m.classList.contains("on")) { var x = m.querySelector("[data-m2x]"); if (x) x.click(); } }
  function openDv() {
    closeMenu2(); placeDv();
    var a = $("#hnDv"); a.classList.add("on"); a.setAttribute("aria-hidden", "false");
    $$(".rail [data-m1]").forEach(function (b) { b.classList.remove("on"); });
    var d = $('.rail [data-hn="dv"]'); if (d) d.classList.add("on");
    ST.last = "dv"; ST.ear = false;
  }
  function closeDv(ear) {
    var a = $("#hnDv"); if (!a) return; var was = a.classList.contains("on");
    a.classList.remove("on"); a.setAttribute("aria-hidden", "true");
    var d = $('.rail [data-hn="dv"]'); if (d) d.classList.remove("on");
    if (ear && was) ST.ear = true;
  }
  function openSheet(g) {
    var s = $("#hnSheet"); if (!s) return;
    if (g === "free") { closeSheet(false); var f = $("[data-v6free]"); if (f) f.click(); markTab("free"); return; }
    var body = g === "pl" ? traHtml() : g === "tin" ? tinBlockHtml() : g === "gis" ? gisHtml() : g === "dv" ? dvHtml() : menuAllHtml();
    s.innerHTML = '<div class="hn-m2-h"><div><b>' + GROUPS[g] + "</b><small>Đang làm việc: " + GROUPS[g] + '</small></div><button type="button" class="hn-x" data-hn-x="sheet" aria-label="Đóng menu tương tác">×</button></div><div class="hn-m2-b">' + body + "</div>";
    s.classList.add("on"); s.setAttribute("aria-hidden", "false"); ST.sheet = g; ST.last = g; ST.ear = false; markTab(g);
  }
  function closeSheet(ear) { var s = $("#hnSheet"); if (!s) return; var was = s.classList.contains("on"); s.classList.remove("on"); s.setAttribute("aria-hidden", "true"); ST.sheet = null; if (ear && was) ST.ear = true; markTab(null); }
  function markTab(g) { $$("#hnTabs [data-hn-tab]").forEach(function (b) { b.classList.toggle("on", b.dataset.hnTab === g); }); }
  function openGroup(g) {
    if (isMob()) { openSheet(g); return; }
    if (g === "dv") { openDv(); return; }
    closeDv(false);
    if (g === "free") { var f = $(".rail [data-v6free]"); if (f) f.click(); return; }
    var b = $('.rail [data-m1="' + g + '"]'); if (b && !b.classList.contains("on")) b.click();
    ST.last = g; ST.ear = false;
  }
  function syncEar() {
    var e = $("#hnEar"); if (!e) return;
    var m2on = !!($("#menu2") && $("#menu2").classList.contains("on")), dvon = !!($("#hnDv") && $("#hnDv").classList.contains("on"));
    var sheet = !!($("#hnSheet") && $("#hnSheet").classList.contains("on"));
    var tin = document.body.classList.contains("v7-tin") && isMob();
    var show = ST.ear && ST.last && !m2on && !dvon && !sheet && !tin;
    e.hidden = !show; e.classList.toggle("mob", isMob());
    if (show) { e.querySelector("span").textContent = "Mở lại: " + (GROUPS[ST.last] || "Menu"); if (!isMob()) placeDv(); }
  }

  /* ---------- Hành động trong khối Tra pháp lý ---------- */
  function rerenderTra() { $$(".hn-tra").forEach(function (el) { var q = el.querySelector("#hnQ"); if (q) ST.q = q.value; el.outerHTML = traHtml(); }); }
  function panelSearch(q) {
    var inp = $$("#panelBody input").filter(function (i) { return (i.type === "text" || i.type === "search" || !i.getAttribute("type")) && i.offsetParent; })[0];
    if (inp) {
      inp.value = q; inp.dispatchEvent(new Event("input", { bubbles: true }));
      var btn = $$("button", inp.parentNode.parentNode).filter(function (b) { return /^\s*Tra\s*$/.test(b.textContent); })[0];
      if (btn) { btn.click(); return true; }
      inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      return true;
    }
    return false;
  }
  function goTra() {
    var q = ($("#hnQ") || {}).value || ""; ST.q = q;
    if (ST.method === "anh") { var o = $("#tOcr"); closeMenu2(); closeSheet(false); if (o) o.click(); return; }
    if (!q.trim()) { q = "1046/17 Trường Sa"; }
    closeMenu2(); closeSheet(false);
    var map = { dc: "Địa chỉ", to: "Số tờ thửa", td: "Tọa độ" }[ST.method];
    var tab = $$("#panelBody button").filter(function (b) { return b.textContent.trim() === map; })[0]; if (tab) tab.click();
    setTimeout(function () { if (!panelSearch(q)) toast("Đang tới thửa trên bản đồ…"); }, 120);
  }
  function openSix(k) {
    var b = $('#railStore [data-rail="' + k + '"]') || $('.rail [data-rail="' + k + '"]');
    closeMenu2(); closeSheet(false);
    if (b) b.click(); else toast("Đang mở " + k);
  }

  /* ---------- Modal Video hướng dẫn & Mẫu 6 kết quả ---------- */
  var MAU = {
    qh: ["Thông tin quy hoạch", "Thửa 69, Tờ 11 · <b>89,5% đất ở không bị quy hoạch</b> (43,84 m²) · <b>10,5% thuộc lộ giới hẻm 5 m</b> (5,14 m²). Kèm số Quyết định đồ án, bản đồ màu chuẩn Thông tư 16."],
    gia: ["Định giá thị trường", "Tổng định giá ≈ <b>8,70 tỷ</b> = giá trị đất 8,17 tỷ + giá trị xây dựng 0,53 tỷ · hạn mức vay tham khảo 70%."],
    thue: ["Giá khai thuế", "Thuế TNCN 2% + lệ phí trước bạ 0,5% · ví dụ trên giá khai 5,5 tỷ: tổng dự kiến <b>137.500.000 đ</b>."],
    nn: ["Giá Nhà nước (Bảng giá đất)", "Giá theo Bảng giá đất Nhà nước ≈ <b>2,58 tỷ</b> · đơn giá đất ở hẻm Trường Sa ~52,8 triệu/m² · đủ 4 vị trí."],
    xd: ["Xây dựng", "Quy mô tham khảo: trệt, 2 lầu, sân thượng · sàn ~153–175 m² · phần lộ giới hẻm 5 m <b>không xây kiên cố</b>."],
    nc: ["Ngăn chặn", "3/3 chỉ tiêu sạch: tranh chấp · kê biên/ngăn chặn giao dịch · phong tỏa — <b>không ghi nhận</b> tại thời điểm tra."]
  };
  var mauTab = "qh";
  function modal(html) { var m = $("#hnModal"); $(".hn-mbox", m).innerHTML = '<button type="button" class="hn-x hn-mx" data-hn-x="modal" aria-label="Đóng">×</button>' + html; m.classList.add("on"); }
  function closeModal() { var m = $("#hnModal"); if (m) m.classList.remove("on"); }
  function videoHtml() {
    var steps = [["0–10 giây", "Chọn 1 trong 4 cách tra: Địa chỉ · Số tờ thửa · Tọa độ · Quét ảnh Sổ đỏ."], ["10–25 giây", "Chọn địa chỉ 2 cấp mới hay 3 cấp cũ, bấm Tiếp tục để tới đúng thửa trên bản đồ."], ["25–45 giây", "Xem nhanh miễn phí: ranh thửa, màu quy hoạch, lộ giới. Bấm từng mục trong 6 thông tin."], ["45–60 giây", "Chọn Gói Tra cứu (từ 99.000 đ/lượt) để mở đủ kết quả, tải PDF và nhận file Quyết định qua Zalo."]];
    return '<h3>🎬 Video hướng dẫn cách tra cứu (60 giây)</h3><div class="hn-vid"><div class="hn-vid-s"><b>▶</b><span>Clip quay thật của LS Thắng sẽ gắn tại đây ở bản chính thức</span></div></div>' +
      '<ol class="hn-steps">' + steps.map(function (s) { return "<li><b>" + s[0] + "</b><span>" + s[1] + "</span></li>"; }).join("") + "</ol>" +
      '<div class="hn-goi-l"><button type="button" data-hn-mau="1">📄 Xem mẫu 6 kết quả nhận được</button><a class="hn-lnk" href="https://www.youtube.com/@gnha7399" target="_blank" rel="noopener">Kênh YouTube Gnhà ›</a></div>';
  }
  function mauHtml() {
    return '<h3>📄 Minh họa mẫu 6 kết quả nhận được</h3><p class="hn-sub">Mẫu thật thửa 69, Tờ 11 · 1046/17 Trường Sa, P. Nhiêu Lộc (TP.HCM)</p><div class="hn-mtabs">' +
      SIX.map(function (s) { return '<button type="button" data-hn-mt="' + s[0] + '" class="' + (mauTab === s[0] ? "on" : "") + '">' + s[2] + " " + s[1] + "</button>"; }).join("") + "</div>" +
      '<div class="hn-mcard"><h4>' + MAU[mauTab][0] + "</h4><p>" + MAU[mauTab][1] + '</p><small>Bản đầy đủ có bảng chi tiết, bản đồ và file PDF.</small></div>' + HN.gocNhinHtml() + HN.goiHtml("modal");
  }

  /* ---------- Lớp quy hoạch thật TP.HCM (tiles.gnha.vn, mã tỉnh cũ 79) ---------- */
  var hcm = null, hcmOk = 0, hcmErr = 0;
  var BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  function layersUi() {
    var p = $("#popLayers"); if (!p || $("#hnLyHcm")) return;
    var first = $(".chk", p);
    var html = '<div class="chk hn-ly"><span>Quy hoạch Gnhà TP.HCM <em>lớp thật</em></span><input type="checkbox" id="hnLyHcm"></div>' +
      '<div class="chk"><span>Độ mờ lớp TP.HCM</span><input type="range" id="hnOpHcm" min="0" max="100" value="70"></div><p class="note hn-lynote" id="hnLyNote" hidden></p>';
    if (first) first.insertAdjacentHTML("beforebegin", html); else p.insertAdjacentHTML("beforeend", html);
  }
  function toggleHcm(on) {
    var m = HN.mainMap ? HN.mainMap() : null; if (!m || !window.L || !m.addLayer) { toast("Bản đồ đang tải, thử lại sau giây lát"); return; }
    if (on) {
      if (!hcm) {
        hcm = L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/79/{z}/{x}/{y}.png", { maxZoom: 21, maxNativeZoom: 19, minZoom: 10, opacity: 0.7, errorTileUrl: BLANK, bounds: L.latLngBounds([10.35, 106.35], [11.17, 107.03]), attribution: "Quy hoạch Gnhà" });
        hcm.on("tileload", function () { hcmOk++; note(); });
        hcm.on("tileerror", function () { hcmErr++; note(); });
      }
      try { if (m.getPane("qh")) hcm.options.pane = "qh"; } catch (e) {}
      hcm.addTo(m); document.body.classList.add("hn-real");
      if (!hcm._hnBack) hcm._hnBack = { c: m.getCenter(), z: m.getZoom() };
      if (!hcm.options.bounds.contains(m.getCenter())) { m.setView([10.78884, 106.676097], 17); toast("Đang mở lớp quy hoạch thật TP.HCM · khu 1046/17 Trường Sa"); }
    } else if (hcm) { m.removeLayer(hcm); document.body.classList.remove("hn-real"); if (hcm._hnBack) { m.setView(hcm._hnBack.c, hcm._hnBack.z); hcm._hnBack = null; } }
    note();
  }
  function note() {
    var n = $("#hnLyNote"); if (!n) return;
    var on = $("#hnLyHcm") && $("#hnLyHcm").checked;
    if (!on) { n.hidden = true; return; }
    n.hidden = false;
    n.textContent = hcmOk ? "Đang hiện lớp quy hoạch thật của Gnhà cho TP.HCM." : hcmErr > 4 ? "Lớp TP.HCM chưa tải được ở mạng này — nền quy hoạch Gnhà bên dưới vẫn dùng bình thường." : "Đang tải lớp quy hoạch TP.HCM…";
  }

  /* ---------- Ngôn ngữ Pháp lý Gnhà: bỏ nhãn kỹ thuật khô ---------- */
  var RULES = [
    [/Công cụ GIS & 3D/g, "Công cụ Bản đồ & 3D"], [/Cao độ DEM theo thửa/g, "Độ cao nền theo thửa"], [/Cao độ DEM cơ bản/g, "Độ cao nền & cảnh báo ngập"],
    [/Cao độ DEM/g, "Độ cao nền & cảnh báo ngập"], [/[Cc]ao độ DEM/g, "độ cao nền"], [/DEM SRTM 30 ?m( thật)?/g, "Độ cao nền 30 m"], [/Chuẩn VN2000 & DEM/g, "Tọa độ Sổ đỏ & độ cao nền"],
    [/\bDEM\b/g, "độ cao nền"], [/Quét Sổ đỏ \(OCR\)/g, "Quét ảnh Sổ đỏ"], [/\(OCR\)/g, ""], [/\bOCR\b/g, "Quét ảnh Sổ đỏ"], [/Quét Sổ đỏ VN-?2000/g, "Quét Sổ đỏ"],
    [/[Tt]ọa độ VN-?2000/g, "Tọa độ Sổ đỏ"], [/VN-?2000/g, "Tọa độ Sổ đỏ"], [/Tra cứu GIS/g, "Tra cứu Bản đồ"], [/ · GIS · 3D · Độ lún/g, " 3D · Độ lún"], [/ · GIS · /g, " · "],
    [/3D GIS/g, "3D trên bản đồ"], [/GIS 3D/g, "Bản đồ 3D"], [/dữ liệu GIS thật/g, "dữ liệu bản đồ thật"], [/Kỹ thuật GIS/g, "Kỹ thuật đo vẽ"], [/\bGIS\b/g, "Bản đồ"]
  ];
  var SWEEP = ".rail, #menu2, #popLayers, #hud, .flowbar, #p2head, #panel, #freepanel, #v6tin, .hdr, #v5bar, #v4modal, .tools, #hnSheet";
  function relabel(s) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(s)) { RULES[i][0].lastIndex = 0; s = s.replace(RULES[i][0], RULES[i][1]); } else RULES[i][0].lastIndex = 0; return s; }
  function sweep() {
    $$(SWEEP).forEach(function (root) {
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
      while ((n = w.nextNode())) { var p = n.parentNode; if (!p || p.closest("script,style,textarea,input")) continue; if (/DEM|VN-?2000|OCR|GIS/.test(n.nodeValue)) todo.push(n); }
      todo.forEach(function (t) { var v = relabel(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; });
    });
    $$(".stage [title], .stage [aria-label], #hud [title]").forEach(function (el) {
      ["title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a); if (v && /DEM|VN-?2000|OCR|GIS/.test(v)) el.setAttribute(a, relabel(v)); });
    });
  }

  /* ---------- Gắn phễu vào Tin đăng, Bộ giá trị, Đăng tin, kết quả thửa ---------- */
  function decorate() {
    var tin = $("#v6tin .inner");
    if (tin && !$(".hn-tin-x", tin)) {
      var box = document.createElement("section"); box.className = "hn-tin-x";
      box.innerHTML = '<h2 class="v6-h"><i>4</i>Góc nhìn Pháp lý Gnhà &amp; Gói phù hợp</h2>' + HN.gocNhinHtml() + HN.hoiVienHtml() +
        '<div class="hn-own">📞 Liên hệ chính chủ qua Gnhà: <a href="tel:1900588857">1900 58 88 57</a> · <a href="' + HN.ZALO + '" target="_blank" rel="noopener">Zalo Gnhà</a></div>' + HN.canCuHtml();
      tin.appendChild(box);
    }
    var lock = $("#v6lock");
    if (lock && !$(".hn-goi", lock) && $(".v6-packs", lock)) { var pk = $(".v6-packs", lock); pk.outerHTML = HN.goiHtml("tin"); }
    var fp = $("#freepanel");
    if (fp && fp.offsetParent && !$(".hn-free-x", fp)) {
      var x = document.createElement("div"); x.className = "hn-free-x";
      x.innerHTML = '<p>✅ <b>Thuần miễn phí 100%</b> để anh/chị dùng thử — Gnhà chưa làm gói bán riêng cho Bộ giá trị.</p>' +
        '<a class="hn-free-go" href="' + HN.GT_PAGE + '">Xem Trang giải thích chi tiết (Dành cho ai · Được gì · Dùng thế nào) →</a>' +
        '<a class="hn-free-hv" href="../dich-vu-hoi-vien-moi-gioi.html' + V + '">👑 Môi giới: Gói Hội viên 1.990.000 đ/năm · web riêng + tin 3D</a>';
      fp.appendChild(x);
    }
    var md = $("#v4modal");
    if (md && md.classList.contains("on")) {
      var bx = md.firstElementChild;
      if (bx && !$(".hn-hv", bx)) bx.insertAdjacentHTML("beforeend", HN.hoiVienHtml());
      if (bx && !$(".hn-v4x", bx)) { bx.style.position = bx.style.position || "relative"; bx.insertAdjacentHTML("afterbegin", '<button type="button" class="hn-x hn-v4x" data-hn-x="v4" aria-label="Đóng form Đăng tin">×</button>'); }
    }
    var pay = $("#v4pay") || $("#v4paid");
    if (pay && !(pay.previousElementSibling && pay.previousElementSibling.classList.contains("hn-goc"))) pay.insertAdjacentHTML("beforebegin", HN.gocNhinHtml());
    // khối căn cứ pháp lý nổi trên bản đồ
    var mw = $("#mapwrap");
    if (mw && !$("#hnLawBtn")) {
      mw.insertAdjacentHTML("beforeend", '<button type="button" id="hnLawBtn" class="hn-lawbtn">⚖️ Căn cứ pháp lý &amp; miễn trừ</button><div id="hnLawCard" class="hn-lawcard" hidden><button type="button" class="hn-x" data-hn-x="law" aria-label="Đóng">×</button>' + HN.canCuHtml() + "</div>");
    }
    var seo = $("#gia-tri-mien-phi");
    if (seo && !$(".hn-law", seo)) seo.insertAdjacentHTML("beforeend", HN.canCuHtml());
  }

  /* ---------- Sự kiện ---------- */
  function onClick(e) {
    var t = e.target; if (!t.closest) return;
    var c;
    if ((c = t.closest('.rail [data-hn="dv"]'))) { e.preventDefault(); if ($("#hnDv").classList.contains("on")) closeDv(true); else openDv(); return; }
    if ((c = t.closest(".rail [data-m1], .rail [data-v6free]"))) { closeDv(false); ST.ear = false; ST.last = c.dataset.m1 || "free"; if (c.dataset.m1 === "all") ST.last = "all"; }
    if (t.closest("#menu2 [data-m2x]")) { ST.ear = true; }
    if ((c = t.closest("[data-hn-x]"))) {
      var w = c.dataset.hnX;
      if (w === "dv") closeDv(true); else if (w === "sheet") closeSheet(true); else if (w === "modal") closeModal(); else if (w === "law") $("#hnLawCard").hidden = true; else if (w === "v4") { var vm = $("#v4modal"); if (vm) vm.classList.remove("on"); }
      return;
    }
    if (t.closest("#hnEar")) { var g = ST.last; ST.ear = false; if (g) openGroup(g); return; }
    if ((c = t.closest("[data-hn-tab]"))) { var gg = c.dataset.hnTab; if (ST.sheet === gg) closeSheet(true); else openSheet(gg); return; }
    if ((c = t.closest("[data-hn-g]"))) { openGroup(c.dataset.hnG); return; }
    if ((c = t.closest("[data-hn-meth]"))) { var q0 = $("#hnQ"); if (q0) ST.q = q0.value; ST.method = c.dataset.hnMeth; rerenderTra(); return; }
    if ((c = t.closest("[data-hn-cap]"))) { var q1 = $("#hnQ"); if (q1) ST.q = q1.value; ST.cap = c.dataset.hnCap; if (window.S) { try { S.addrMode = ST.cap; } catch (er) {} } rerenderTra(); toast(ST.cap === "moi" ? "Đang tra theo địa chỉ 2 cấp mới (sau sáp nhập)" : "Đang tra theo địa chỉ 3 cấp cũ (trước sáp nhập)"); return; }
    if (t.closest("[data-hn-go]")) { goTra(); return; }
    if ((c = t.closest("[data-hn-six]"))) { openSix(c.dataset.hnSix); return; }
    if (t.closest("[data-hn-video]")) { e.preventDefault(); e.stopPropagation(); modal(videoHtml()); return; }
    if (t.closest("[data-hn-mau]")) { e.preventDefault(); e.stopPropagation(); modal(mauHtml()); return; }
    if ((c = t.closest("[data-hn-mt]"))) { mauTab = c.dataset.hnMt; modal(mauHtml()); return; }
    if (t.closest("[data-hn-goi]")) { e.preventDefault(); modal('<h3>Gói Tra cứu Bộ công cụ</h3>' + HN.goiHtml("modal")); return; }
    if ((c = t.closest("[data-hn-tool]"))) { closeSheet(false); var tb = $("#" + c.dataset.hnTool); if (tb) tb.click(); return; }
    if ((c = t.closest("[data-hn-tin]"))) { closeSheet(false); return; }
    if (t.closest("#hnLawBtn")) { var lc = $("#hnLawCard"); lc.hidden = !lc.hidden; return; }
    if (t.id === "hnModal") { closeModal(); return; }
    if ((c = t.closest(".hn-dd-t"))) { e.preventDefault(); var dd = c.closest(".dd"); dd.classList.toggle("open"); return; }
    if (!t.closest(".dd")) $$(".hdr .dd.open").forEach(function (d) { d.classList.remove("open"); });
  }
  window.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var inHn = t.closest("#hnModal, #hnDv, #hnSheet, #hnEar, #hnLawCard, #hnLawBtn, #hnTabs");
    onClick(e);
    setTimeout(function () { try { syncEar(); } catch (er) {} }, 60);
    if (inHn && !t.closest("[data-v6dangtin], [data-v6free]")) e.stopPropagation();
  }, true);
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "hnLyHcm") toggleHcm(e.target.checked); });
  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "hnOpHcm" && hcm) hcm.setOpacity(e.target.value / 100);
    if (e.target && e.target.id === "hnQ") ST.q = e.target.value;
  });
  window.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var hm = $("#hnModal"), vm = $("#v4modal"), dv = $("#hnDv"), lc = $("#hnLawCard");
    if (hm && hm.classList.contains("on")) { closeModal(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (vm && vm.classList.contains("on")) { vm.classList.remove("on"); e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (lc && !lc.hidden) { lc.hidden = true; e.stopImmediatePropagation(); return; }
    if (dv && dv.classList.contains("on")) { closeDv(true); e.stopImmediatePropagation(); return; }
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "hnQ") goTra();
  });
  window.addEventListener("resize", function () { placeDv(); if (!isMob()) closeSheet(false); else closeDv(false); });

  /* ---------- Khởi động ---------- */
  function tick() { try { rail(); ensurePanels(); injectM2(); layersUi(); decorate(); syncEar(); sweep(); } catch (err) { if (window.console) console.warn("hop-nhat", err); } }
  function boot() {
    document.body.classList.add("hn");
    tick(); setInterval(tick, 700);
    var m = $("#menu2");
    var mo = new MutationObserver(function () { requestAnimationFrame(function () { try { injectM2(); } catch (er) {} }); });
    var obs = function () { var mm = $("#menu2"); if (mm && !mm._hn) { mm._hn = 1; mo.observe(mm, { childList: true, subtree: false, attributes: true, attributeFilter: ["class"] }); } };
    obs(); setInterval(obs, 1500);
    var P = new URLSearchParams(location.search);
    if (P.get("q")) ST.q = P.get("q");
    if (P.get("tab") === "tra-cuu" && !/^#tin/.test(location.hash)) setTimeout(function () { openGroup("pl"); }, 1400);
    if (P.get("free") === "1") setTimeout(function () { var f = $("[data-v6free]"); if (f) f.click(); }, 1600);
    if (P.get("goi")) setTimeout(function () { modal('<h3>Gói Tra cứu Bộ công cụ</h3>' + HN.goiHtml("modal")); }, 1800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
