/* v5 — 1 mẫu duy nhất 1046/17 Trường Sa · luồng gọn · thu nhỏ · popup đóng hẳn · thanh hành động · Bộ giá trị 4 bước · mobile */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var HOME = "https://phanquangthang1978-eng.github.io/gnha-trang-chu-mau/";
  var ZALO = "https://zalo.me/g/unnppt225";
  var SAMPLE = "1046/17 Trường Sa · P. Nhiêu Lộc (cũ: 453KA/42 Lê Văn Sỹ, P.12, Q.3) · Thửa 69, Tờ 11";
  var lvsOn = false;       // bản đồ đang hiện thửa mẫu 1046/17
  var popOpen = false;     // popup thửa đang mở
  function toast(t) { if (window.GNHA && GNHA.toast) GNHA.toast(t); }
  function tinOn() { var v = $("#viewTin"); return !!(v && v.classList.contains("on")); }

  /* ---------- Bản đồ mẫu 1046/17 luôn là nền của luồng chính ---------- */
  function showLvsMap() {
    lvsOn = true;
    var s = $('[data-sample="lvs"]');
    if (s) s.click();
    setTimeout(function () { var ov = $("#lvsMapOv"); if (ov) ov.style.display = "block"; }, 120);
  }
  function ensureOverlay() {
    document.body.classList.toggle("v5-lvs", lvsOn && !tinOn());
    if (!lvsOn || tinOn()) return;
    var ov = $("#lvsMapOv");
    if (ov && ov.style.display === "none") ov.style.display = "block";
    var pp = $("#parcelPop"); if (pp) pp.remove();
  }

  /* ---------- Popup thửa 1046/17 (đóng hẳn tới khi bấm lại thửa) ---------- */
  function popupHtml() {
    if (tinOn()) return "";
    return '<div id="v5pop" class="v5-pop"><button type="button" class="v5-x" data-v5popclose="1" aria-label="Đóng">×</button>' +
      '<b>1046/17 Trường Sa, P. Nhiêu Lộc</b><span>Thửa 69, Tờ 11 · 48,99 m² · cũ: 453KA/42 Lê Văn Sỹ, P.12, Q.3</span>' +
      '<div class="row"><button type="button" class="v5-btn" data-v5tra="1">Tra quy hoạch</button><button type="button" class="v5-btn o" data-v4dangtin="1">Đăng tin</button><button type="button" class="v5-btn o" data-v5zoom3d="1">3D 360°</button></div></div>';
  }
  function renderPop() {
    var mw = $("#mapwrap"); if (!mw) return;
    var p = $("#v5pop");
    var want = popOpen && lvsOn && !tinOn();
    if (!want) { if (p) p.remove(); return; }
    if (!p) { mw.insertAdjacentHTML("beforeend", popupHtml()); }
  }

  /* ---------- Thanh hành động dưới mép bản đồ ---------- */
  function actionBar() {
    var mw = $("#mapwrap"); if (!mw) return;
    var bar = $("#v5bar");
    if (!bar) {
      bar = document.createElement("div"); bar.id = "v5bar"; bar.className = "v5-bar";
      bar.innerHTML = '<button type="button" data-v5tra="1">🔎 Tra QH thửa 69</button><button type="button" data-v4dangtin="1">🏠 Đăng tin bán</button><button type="button" data-v5zoom3d="1">🛰️ 3D 360°</button><button type="button" data-v5popopen="1" title="Mở lại thông tin thửa">📍 Thửa</button>';
      mw.appendChild(bar);
    }
    bar.style.display = tinOn() ? "none" : "";
    var fb = $("#freebtn"); if (fb) fb.classList.add("v5-freebtn");
  }

  /* ---------- Ô tìm kiếm có gợi ý ---------- */
  function searchBox() {
    var b = $("#panelBody"); if (!b) return;
    if (b.querySelector(".rhead")) { var old = $("#v5search"); return; }
    var ex = $("#v5search");
    if (ex) { var host = b.querySelector('.pa[data-pa="s1"] > .pa-b') || b; if (host.firstElementChild !== ex) host.insertBefore(ex, host.firstChild); return; }
    var d = document.createElement("div"); d.id = "v5search"; d.className = "v5-search";
    d.innerHTML = '<div class="v5-steps"><span class="on">1 Tìm thửa</span><span>2 Kết quả + 3D</span><span>3 Mở khóa</span></div>' +
      '<div class="v5-tabs"><button type="button" class="on" data-v5tab="Địa chỉ, phường/xã (cũ hoặc mới)">Địa chỉ</button><button type="button" data-v5tab="Số tờ, số thửa · VD: Thửa 69, Tờ 11">Số tờ thửa</button><button type="button" data-v5tab="Tọa độ VN2000 · VD: 10.788840, 106.676097">Tọa độ</button><button type="button" data-v5tab="Tải ảnh Sổ đỏ / ảnh vị trí">Hình ảnh</button></div>' +
      '<div class="v5-in"><input id="v5q" autocomplete="off" placeholder="Địa chỉ, phường/xã, số tờ – số thửa, tọa độ"><button type="button" data-v5go="1">Tra</button></div>' +
      '<div class="v5-sug" id="v5sug" hidden></div>' +
      '<button type="button" class="v5-chip" data-v5go="1">Mẫu: 1046/17 Trường Sa · Thửa 69, Tờ 11</button>';
    var host0 = b.querySelector('.pa[data-pa="s1"] > .pa-b') || b; host0.insertBefore(d, host0.firstChild);
  }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d"); }
  var KEYS = ["1046", "truong sa", "le van sy", "453", "thua 69", "to 11", "69", "nhieu loc", "quan 3", "q3", "hcm", "ho chi minh", "10.7", "106.6"];
  function suggest() {
    var q = $("#v5q"), sug = $("#v5sug"); if (!q || !sug) return;
    var v = norm(q.value).trim();
    if (!v) { sug.hidden = true; return; }
    var hit = KEYS.some(function (k) { return k.indexOf(v) >= 0 || v.indexOf(k) >= 0; });
    sug.hidden = false;
    sug.innerHTML = hit ? '<button type="button" data-v5go="1"><b>1046/17 Trường Sa</b><span>P. Nhiêu Lộc, TP.HCM · Thửa 69, Tờ 11 · cũ P.12, Q.3</span></button>'
      : '<div class="none">Bản mẫu chỉ có thửa <b>1046/17 Trường Sa</b>. <button type="button" data-v5go="1">Xem thửa mẫu</button></div>';
  }
  function goResult() {
    var sug = $("#v5sug"); if (sug) sug.hidden = true;
    showLvsMap();
    popOpen = false; renderPop();
    setTimeout(function () { var pb = $("#panelBody"); if (pb) pb.scrollTop = 0; }, 400);
  }

  /* ---------- Gọn: 1 mẫu, bớt chữ ---------- */
  var OTHER = /Khánh Bình|Hàng Vịnh|Lộc Ninh|Đà Lạt|Năm Căn|Hồng Dân|Cà Mau|Bạc Liêu/;
  function tidy() {
    var sb = $("#sampleBar");
    if (sb) sb.style.display = "none";
    $$(".lx-switch").forEach(function (s) { s.style.display = "none"; });
    // ẩn khối "Giá trị của Xã Khánh Bình" lặp
    $$("#panelBody .logic").forEach(function (x) { x.style.display = "none"; });
    $$("#panelBody .guide").forEach(function (x) { x.style.display = "none"; });
    // thay chữ mẫu phụ trong thanh trạng thái
    $$(".hud span, .hud b, .hud").forEach(function (x) { if (x.children.length === 0 && OTHER.test(x.textContent)) x.textContent = "1046/17 Trường Sa · P. Nhiêu Lộc"; });
    var note = $(".seo-note"); if (note && OTHER.test(note.textContent)) note.textContent = "Mẫu minh họa: 1046/17 Trường Sa, P. Nhiêu Lộc (Thửa 69, Tờ 11). Thông tin tham khảo, không thay văn bản cơ quan Nhà nước.";
    // ảnh thật tin đăng
    $$(".v4-gal img").forEach(function (im) {
      var s = im.getAttribute("src") || "";
      if (/sat_levansy|qh_levansy/.test(s)) { var fig = im.closest("figure"); if (fig) fig.style.display = "none"; }
    });
    $$(".v4-galnote").forEach(function (n) { if (/vệ tinh/.test(n.textContent)) n.textContent = "Ảnh thực tế căn 1046/17 Trường Sa. Vệ tinh, quy hoạch và 3D xem ở khối 3D phía trên."; });
    // nhãn nút mở 3D
    $$('[data-open3d]').forEach(function (b) { if (!b.dataset.v5) { b.dataset.v5 = "1"; if (/Mở 3D lớn/.test(b.textContent)) b.textContent = "Phóng to"; } });
    $$(".mini3d small").forEach(function (s) { s.style.display = "none"; });
    searchBox();
    var b = $("#panelBody");
    var sb2 = $("#v5search");
    if (sb2) {
      var wrap = b.querySelector(".pa-wrap");
      if (wrap) wrap.classList.add("v5-oldform");
    } else { var w2 = b.querySelector(".pa-wrap"); if (w2) w2.classList.remove("v5-oldform"); }
  }

  /* ---------- Phóng to / Thu nhỏ lại ---------- */
  function big3d() {
    var m = $("#v5big");
    if (!m) {
      m = document.createElement("div"); m.id = "v5big"; m.className = "v5-big";
      m.innerHTML = '<button type="button" class="v5-shrink" data-v5shrink="1">⤡ Thu nhỏ lại</button><canvas id="v5bigCv"></canvas><div class="v5-bigcap">Gnhà 3D · 360° · Thửa 69, Tờ 11 · 1046/17 Trường Sa</div>';
      document.body.appendChild(m);
    }
    m.classList.add("on");
    var cv = $("#v5bigCv");
    var L = window.G3D && G3D.list().lvs; if (!L) return;
    var yaw = -0.65, y0 = G3D.VS.yaw, z0 = G3D.VS.zoom;
    clearInterval(m._t);
    function draw() { if (!m.classList.contains("on")) return; G3D.VS.yaw = yaw; G3D.VS.zoom = 30; G3D.VS.bound = true; G3D.VS.mode3d = "sat"; G3D.render(cv, L); yaw += 0.015; G3D.VS.yaw = y0; G3D.VS.zoom = z0; }
    cv.width = cv.clientWidth * 1.5; cv.height = cv.clientHeight * 1.5;
    draw(); m._t = setInterval(draw, 80);
  }
  function shrinkAll() {
    var m = $("#v5big"); if (m) { m.classList.remove("on"); clearInterval(m._t); }
    var lb = $("#v4lb"); if (lb) lb.classList.remove("on");
  }
  function addShrink(host, label) {
    if (!host || host.querySelector(":scope > .v5-shrink")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "v5-shrink"; b.dataset.v5shrink = "1"; b.textContent = "⤡ Thu nhỏ lại";
    host.appendChild(b);
  }
  function shrinkButtons() {
    var lb = $("#v4lb"); if (lb && lb.classList.contains("on")) addShrink(lb);
    var rp = $("#reportModal"); if (rp && rp.classList.contains("on")) addShrink(rp.querySelector(".box") || rp);
    if (lb) { var x = lb.querySelector("button[aria-label=Đóng]"); if (x) x.style.display = "none"; }
  }

  /* ---------- Bộ giá trị miễn phí: 4 bước ---------- */
  var freeStep = 1, freeDocs = {};
  function freeHtml() {
    var st = [1, 2, 3, 4].map(function (n) { return '<span class="' + (n === freeStep ? "on" : n < freeStep ? "done" : "") + '">' + n + '</span>'; }).join("<i></i>");
    var h = '<div class="v5-fsteps">' + st + '</div>';
    if (freeStep === 1) {
      h += '<h4>Bước 1 · Tìm khu vực</h4><div class="v5-in"><input id="v5fq" autocomplete="off" placeholder="Địa chỉ, phường/xã, số tờ – số thửa"><button type="button" data-v5fpick="1">Tìm</button></div>' +
        '<div class="v5-sug"><button type="button" data-v5fpick="1"><b>1046/17 Trường Sa</b><span>P. Nhiêu Lộc / P.12 Q.3 · Thửa 69, Tờ 11</span></button></div>';
    } else if (freeStep === 2) {
      var docs = [["qd", "Quyết định quy hoạch phường/xã (PDF)"], ["bd", "Bản đồ 63 ↔ 34 tỉnh"], ["bg", "Bảng giá đất 4 vị trí"], ["kmz", "File KMZ / GIS kỹ thuật"]];
      h += '<h4>Bước 2 · Tài liệu miễn phí</h4><p class="v5-area">📍 1046/17 Trường Sa · P. Nhiêu Lộc</p>' +
        docs.map(function (d) { return '<label class="v5-doc"><input type="checkbox" data-v5doc="' + d[0] + '" ' + (freeDocs[d[0]] !== false ? "checked" : "") + '> ' + d[1] + '</label>'; }).join("") +
        '<button type="button" class="v5-btn big" data-v5fnext="3">Nhận miễn phí</button><button type="button" class="v5-link" data-v5fnext="1">‹ Đổi khu vực</button>';
    } else if (freeStep === 3) {
      h += '<h4>Bước 3 · Xác nhận nhận</h4><label class="v5-lab">Số điện thoại</label><input id="v5phone" inputmode="tel" placeholder="09xx xxx xxx">' +
        '<button type="button" class="v5-btn big" data-v5fnext="4">Xác nhận</button><a class="v5-link" href="https://gnha.vn/dang-nhap" target="_blank" rel="noopener">hoặc Đăng nhập tài khoản Gnhà</a>';
    } else {
      var names = { qd: "Quyết định QH", bd: "Bản đồ 63↔34", bg: "Bảng giá đất", kmz: "KMZ/GIS" };
      var got = Object.keys(names).filter(function (k) { return freeDocs[k] !== false; }).map(function (k) { return names[k]; }).join(" · ");
      h += '<h4>Bước 4 · Nhận qua Zalo</h4><p class="v5-area">Mã khu vực: <b>GNHA-HCM-NL-T11-69</b></p><p class="v5-got">' + got + '</p>' +
        '<a class="v5-btn big zalo" href="' + ZALO + '" target="_blank" rel="noopener">Vào Nhóm Zalo Gnhà tải ngay</a>';
    }
    return h;
  }
  function renderFree() {
    var p = $("#freepanel"); if (!p) return;
    var body = p.querySelector(".v5-free");
    if (!body) {
      body = document.createElement("div"); body.className = "v5-free";
      p.appendChild(body);
      var hd = p.querySelector(".fp-head p"); if (hd) hd.textContent = "4 bước: tìm khu vực → chọn tài liệu → xác nhận → tải qua Zalo.";
      var t = p.querySelector(".fp-head h3"); if (t) t.textContent = "Bộ giá trị miễn phí";
    }
    $$(":scope > .fp-who, :scope > .fp-body, :scope > .fp-foot", p).forEach(function (x) { x.style.display = "none"; });
    var html = freeHtml();
    if (body.dataset.h !== html) { body.innerHTML = html; body.dataset.h = html; }
  }

  /* ---------- Header nối Trang chủ ---------- */
  function mobLabels() {
    var mob = window.innerWidth <= 768;
    $$("#flowbar button[data-flow] span").forEach(function (sp) {
      if (!sp.dataset.full) sp.dataset.full = sp.textContent;
      var short = { bando: "Bản đồ QH", tin: "Tin đăng BĐS" }[sp.parentNode.dataset.flow];
      var want = mob && short ? short : sp.dataset.full;
      if (sp.textContent !== want) sp.textContent = want;
    });
  }
  function header() {
    var dd = $(".nav .dd"); if (!dd || dd.dataset.v5) return;
    dd.dataset.v5 = "1";
    var items = [
      ["dich-vu-kiem-tra-bds-tron-goi.html", "Kiểm tra BĐS trọn gói"],
      ["dich-vu-mua-ban-an-toan.html", "Mua bán an toàn"],
      ["dich-vu-xin-phep-xay-dung.html", "Xin phép xây dựng"],
      ["dich-vu-hoi-vien-moi-gioi.html", "Hội viên Môi giới · 1.990.000 đ"],
      ["ban-do-tin-dang-bds.html", "Bản đồ Tin đăng BĐS"],
      ["trang-chu-cu-nang-cap.html#dich-vu-phap-ly", "Tất cả dịch vụ"]
    ];
    dd.insertAdjacentHTML("beforeend", '<div class="v5-dd">' + items.map(function (i) { return '<a href="' + HOME + i[0] + '">' + i[1] + '</a>'; }).join("") + '</div>');
    var dr = $("#drawer");
    if (dr && !dr.dataset.v5) {
      dr.dataset.v5 = "1";
      var a = dr.querySelector("a");
      items.slice(0, 4).reverse().forEach(function (i) { a.insertAdjacentHTML("afterend", '<a class="v5-sub" href="' + HOME + i[0] + '">' + i[1] + '</a>'); });
    }
    var sw = document.createElement("div"); sw.className = "v5-switch";
    sw.innerHTML = '<a href="' + HOME + 'trang-chu-cu-nang-cap.html">Trang chủ</a><a class="on" href="./">Bản đồ QH</a><a href="#tin" data-flow="tin">Tin đăng BĐS</a>';
    var fb = $("#flowbar"); if (fb) fb.appendChild(sw);
  }

  /* ---------- Sự kiện ---------- */
  document.addEventListener("click", function (e) {
    if (window.innerWidth <= 768 && e.target.closest && e.target.closest("#mBtn")) {
      e.preventDefault(); e.stopImmediatePropagation();
      var d0 = $("#drawer"); if (d0) d0.classList.remove("on");
      var m2 = $("#menu2");
      if (m2 && m2.classList.contains("on")) { var x = m2.querySelector("[data-m2x]"); if (x) x.click(); return; }
      var railBtn = $('.rail [data-m1="all"]');
      if (railBtn) { railBtn.click(); }
      return;
    }
  }, true);
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.closest("[data-v5shrink]")) { e.preventDefault(); e.stopImmediatePropagation(); shrinkAll(); var rp = $("#reportModal"); if (rp && t.closest("#reportModal")) rp.classList.remove("on"); return; }
    /* v6 xử lý bung 3D 360° */
    if (t.closest("[data-v5go]")) { e.preventDefault(); e.stopImmediatePropagation(); goResult(); return; }
    if (t.closest("[data-v5tra]")) { e.preventDefault(); e.stopImmediatePropagation(); goResult(); $("#panel") && $("#panel").classList.remove("closed"); return; }
    if (t.closest("[data-v5popclose]")) { e.preventDefault(); e.stopImmediatePropagation(); popOpen = false; renderPop(); return; }
    if (t.closest("[data-v5popopen]")) { e.preventDefault(); popOpen = true; renderPop(); return; }
    if (t.closest("[data-v4ppclose], [data-ppclose]")) { var pp = $("#parcelPop"); if (pp) pp.remove(); }
    // bấm vào thửa trên bản đồ mẫu → mở lại popup
    if (t.closest("#lvsMapOv") && !t.closest("#v5pop")) { popOpen = true; renderPop(); }
    // Bộ giá trị
    if (t.closest("#freebtn")) { freeStep = 1; setTimeout(renderFree, 30); }
    var fp = t.closest("[data-v5fpick]");
    if (fp) { e.preventDefault(); freeStep = 2; renderFree(); return; }
    var tb = t.closest("[data-v5tab]");
    if (tb) { e.preventDefault(); $$("[data-v5tab]").forEach(function (x) { x.classList.toggle("on", x === tb); }); var q = $("#v5q"); if (q) { q.placeholder = tb.dataset.v5tab; q.focus(); } return; }
    var fn = t.closest("[data-v5fnext]");
    if (fn) {
      e.preventDefault();
      if (fn.dataset.v5fnext === "4") { var ph = $("#v5phone"); if (ph && ph.value.replace(/\D/g, "").length < 9) { toast("Nhập số điện thoại để nhận"); ph.focus(); return; } }
      if (fn.dataset.v5fnext === "3") $$("[data-v5doc]").forEach(function (c) { freeDocs[c.dataset.v5doc] = c.checked; });
      freeStep = +fn.dataset.v5fnext; renderFree(); return;
    }
    // mẫu phụ: luôn về thửa 1046/17
    var smp = t.closest("[data-sample]");
    if (smp && smp.dataset.sample !== "lvs") { e.preventDefault(); e.stopImmediatePropagation(); showLvsMap(); return; }
    if (smp) lvsOn = true;
    var back = t.closest('[data-act="back"]');
    if (back) setTimeout(function () { lvsOn = true; ensureOverlay(); }, 400);
  }, true);
  document.addEventListener("input", function (e) { if (e.target.id === "v5q") suggest(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.id === "v5q") { e.preventDefault(); goResult(); }
    if (e.key === "Enter" && e.target.id === "v5fq") { e.preventDefault(); freeStep = 2; renderFree(); }
    if (e.key === "Escape") shrinkAll();
  });
  document.addEventListener("focusin", function (e) { if (e.target.id === "v5q") suggest(); });

  function tick() {
    try { ensureOverlay(); renderPop(); actionBar(); tidy(); shrinkButtons(); header(); mobLabels(); /* v7: giữ thẻ Bộ giá trị bản c349e68 */ } catch (err) { if (window.console) console.warn("v5", err); }
  }
  function boot() {
    setInterval(tick, 400);
    // vào trang: nền bản đồ là thửa mẫu 1046/17, panel là ô tìm
    setTimeout(function () {
      lvsOn = true;
      var ov = $("#lvsMapOv");
      if (!ov) { var map = $("#map"); if (map) { ov = document.createElement("div"); ov.id = "lvsMapOv"; ov.innerHTML = '<img src="./data/qh_levansy_clean.jpg" alt="Bản đồ quy hoạch Gnhà · 1046/17 Trường Sa · Thửa 69, Tờ 11"><div class="lvs-tag">Bản đồ quy hoạch Gnhà · 1046/17 Trường Sa · Thửa 69, Tờ 11</div>'; map.parentNode.appendChild(ov); } }
      if (ov) { var im = ov.querySelector("img"); if (im && !/clean/.test(im.src)) im.src = "./data/qh_levansy_clean.jpg"; ov.style.display = "block"; }
    }, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 1200); }); else setTimeout(boot, 1200);
  window.V5 = { state: function () { return { lvsOn: lvsOn, popOpen: popOpen, freeStep: freeStep }; } };
})();
