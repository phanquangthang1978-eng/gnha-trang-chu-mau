/* Menu 1 (nút 3 gạch cam + 3 nhóm) → Menu 2 bung sổ (^ / v) kế bên, rộng gọn ~316px */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IC = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    pl: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    tin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 10 12 4l8 6v10H4z"/><path d="M9 20v-6h6v6"/></svg>',
    gis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>'
  };
  var GROUPS = {
    pl: { title: "Tra pháp lý", work: "Bộ công cụ tra cứu pháp lý", ic: "🛡️", items: [
      ["qh", "Quy hoạch", "🗺️"], ["nc", "Ngăn chặn", "🚫"], ["gia", "Định giá", "💰"], ["thue", "Thuế mua bán", "🧾"],
      ["nn", "Giá Nhà nước", "🏛️"], ["xd", "Xây dựng", "🏗️"], ["hoso", "Mẫu kết quả", "📄"], ["banggia", "Bảng giá", "💵"],
      ["video", "Video hướng dẫn", "▶️"], ["faq", "Câu hỏi thường gặp", "❓"]] },
    tin: { title: "Tin đăng BĐS", work: "Tin đăng BĐS 3D GIS", ic: "🏠", items: [
      ["dangtin", "Đăng tin", "➕"], ["muathue", "Mua / Thuê", "🏠"], ["yeuthich", "Yêu thích", "❤️"], ["video", "Video hướng dẫn", "▶️"], ["hoivien", "Gói Hội viên", "👑"]] },
    gis: { title: "Công cụ GIS & 3D", work: "Công cụ GIS & 3D", ic: "🧊", items: [
      ["nation", "Bản đồ 34/63 tỉnh", "🇻🇳"], ["d3", "Quay 3D 360°", "🧊"], ["ocr", "Quét Sổ đỏ", "📸"], ["kt", "VN2000 & Kinh tuyến trục", "📐"],
      ["dem", "Cao độ DEM", "⛰️"], ["zalo", "Tải Quyết định & KMZ (Zalo)", "💬"]] },
    kho: { title: "Kho dữ liệu & Hỗ trợ", work: "Kho dữ liệu & Hỗ trợ", ic: "🗂️", items: [
      ["kho", "Kho bản đồ quy hoạch", "🗂️"], ["dvhc", "Địa giới cũ ↔ mới", "🔁"], ["pl2", "Khuyến nghị pháp lý", "🛡️"], ["help", "Hướng dẫn sử dụng", "❔"]] }
  };
  var DESC = {
    qh: "Xem thửa có dính quy hoạch không: tỷ lệ từng loại đất theo Thông tư 16, lộ giới và số Quyết định phê duyệt đồ án.",
    nc: "Kiểm tra thửa có nằm trong diện ngăn chặn, kê biên, tranh chấp hay không trước khi giao dịch.",
    gia: "Định giá BĐS theo dữ liệu Gnhà: vị trí, diện tích, quy hoạch và các thửa so sánh quanh khu vực.",
    thue: "Ước tính thuế, lệ phí khi mua bán, chuyển nhượng thửa đất.",
    nn: "Tra Bảng giá đất Nhà nước theo 4 vị trí của tuyến đường.",
    xd: "Xem thông tin xây dựng: chỉ giới, lộ giới, mật độ và tầng cao được phép.",
    hoso: "Xem mẫu Hồ sơ kết quả khách nhận được khi trả tiền, gồm 6 thông tin và phần GIS 3D.",
    banggia: "Bảng giá các gói tra cứu Gnhà: 1 lượt, tháng, quý, năm và trọn gói.",
    video: "Video hướng dẫn cách tra cứu và minh họa kết quả khách hàng nhận được.",
    faq: "Các câu hỏi thường gặp khi tra cứu quy hoạch và dùng bản đồ Gnhà.",
    dangtin: "Đăng tin BĐS từ thửa đất, kèm khối 3D quay 360° và thông tin GIS ngay đầu tin.",
    muathue: "Xem danh sách tin mua / thuê BĐS có gắn thông tin quy hoạch và 3D.",
    yeuthich: "Lưu tin và thửa yêu thích. Cần đăng nhập Gnhà.",
    hoivien: "Gói Hội viên Môi giới: trang riêng và tin đăng BĐS 3D GIS.",
    nation: "Bản đồ 34 tỉnh mới / 63 tỉnh cũ của Gnhà, rê chuột vào tỉnh để xem tên trước và sau sáp nhập.",
    d3: "Góc nhìn 3D quay 360° thửa đất trên nền ảnh vệ tinh thật và cao độ DEM.",
    ocr: "Quét Sổ đỏ: đọc tọa độ VN2000 góc ranh, định vị thửa và tra quy hoạch.",
    kt: "Đổi tọa độ VN2000 sang Google Maps và tra kinh tuyến trục theo tỉnh.",
    dem: "Xem cao độ DEM, độ dốc và cảnh báo vùng trũng ngập.",
    zalo: "Tải Quyết định phường/xã và file KMZ / SHP: Đăng nhập → Vào nhóm Zalo Gnhà để tải qua nhóm.",
    kho: "Kho bản đồ quy hoạch của phường/xã vừa tra.",
    dvhc: "Đổi địa chỉ 3 cấp cũ ↔ 2 cấp mới sau sáp nhập.",
    pl2: "Khuyến nghị pháp lý của Gnhà cho thửa đất.",
    help: "Hướng dẫn sử dụng bản đồ quy hoạch Gnhà."
  };
  var ORDER = ["pl", "tin", "gis", "kho"];
  var open = null;      // nhóm Menu 1 đang mở
  var expanded = {};    // trạng thái bung sổ từng nhóm
  var detail = null;    // {g, k} khi đi sâu vào chi tiết

  function buildRail() {
    var rail = $(".rail"); if (!rail || rail.dataset.m1) return;
    if (!rail.dataset.grouped) return;
    rail.dataset.m1 = "1";
    var store = document.createElement("div"); store.id = "railStore"; store.hidden = true;
    $$("button[data-rail]", rail).forEach(function (b) { store.appendChild(b); });
    $$(".rail-grp", rail).forEach(function (g) { g.remove(); });
    rail.appendChild(store);
    var mk = function (g, label, svg, cls) { var b = document.createElement("button"); b.type = "button"; b.dataset.m1 = g; if (cls) b.className = cls; b.innerHTML = svg + "<span>" + label + "</span>"; return b; };
    rail.appendChild(mk("all", "Menu", IC.menu, "m1-burger"));
    rail.appendChild(mk("pl", "Tra pháp lý", IC.pl));
    rail.appendChild(mk("tin", "Tin đăng BĐS", IC.tin));
    rail.appendChild(mk("gis", "Công cụ GIS & 3D", IC.gis));
    var sp = document.createElement("div"); sp.className = "m1-sp"; rail.appendChild(sp);
    rail.appendChild(mk("kho", "Kho dữ liệu & Hỗ trợ", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7h6l2 2h10v10H3z"/></svg>', "m1-kho"));
  }

  function panel() {
    var m = $("#menu2"); if (m) return m;
    m = document.createElement("aside"); m.id = "menu2"; m.className = "menu2"; m.setAttribute("aria-hidden", "true");
    ($(".stage") || document.body).appendChild(m);
    return m;
  }
  function findItem(g, k) { var r = null; GROUPS[g].items.forEach(function (it) { if (it[0] === k) r = it; }); return r; }
  function acc(g) {
    var on = !!expanded[g], G = GROUPS[g];
    return '<section class="m2-acc' + (on ? " open" : "") + '" data-grp="' + g + '">' +
      '<button type="button" class="m2-acc-h" data-m2acc="' + g + '" aria-expanded="' + (on ? "true" : "false") + '">' +
      '<i class="m2-acc-ic">' + G.ic + '</i><span>' + G.title + '</span><em class="m2-cnt">' + G.items.length + '</em><b class="m2-arr" aria-hidden="true">' + (on ? "^" : "v") + '</b></button>' +
      '<div class="m2-acc-b"' + (on ? "" : " hidden") + '>' + G.items.map(function (it) {
        return '<button type="button" class="m2-it" data-m2="' + it[0] + '" data-m2g="' + g + '"><i>' + it[2] + '</i><span>' + it[1] + '</span><em>›</em></button>';
      }).join("") + "</div></section>";
  }
  function render(g, keepScroll) {
    var m = panel();
    var prevBody = $(".m2-body", m); var st = keepScroll && prevBody ? prevBody.scrollTop : 0;
    var body, title, work;
    if (detail) {
      var it = findItem(detail.g, detail.k) || [detail.k, detail.k, "•"];
      title = it[1]; work = GROUPS[detail.g].title;
      body = '<div class="m2-detail"><div class="m2-d-ic">' + it[2] + '</div><h4>' + it[1] + '</h4><p>' + (DESC[detail.k] || "") + '</p>' +
        '<button type="button" class="m2-go" data-m2go="' + detail.k + '">Mở ' + it[1] + ' ›</button>' +
        '<button type="button" class="m2-back2" data-m2back="1">← Quay lại danh sách</button></div>';
    } else {
      body = '<div class="m2-accs">' + ORDER.map(acc).join("") + "</div>";
      title = g === "all" ? "Toàn bộ dịch vụ Gnhà" : GROUPS[g].title;
      work = g === "all" ? "Tất cả nhóm dịch vụ" : GROUPS[g].work;
    }
    m.innerHTML = '<div class="m2-head">' + (detail ? '<button type="button" class="m2-bk" data-m2back="1" aria-label="Quay lại" title="Quay lại danh sách">←</button>' : "") +
      '<div class="m2-ht"><b>' + title + '</b><small>Đang làm việc: ' + work + '</small></div>' +
      '<button type="button" class="m2-x" data-m2x="1" aria-label="Đóng menu" title="Đóng menu">×</button></div>' +
      '<div class="m2-body">' + body + "</div>" +
      '<div class="m2-foot"><a href="tel:1900588857"><small>Hotline</small><b>1900 58 88 57</b></a><button type="button" data-m2hotro="1">💬 Hỗ trợ trực tuyến</button></div>';
    m.classList.add("on"); m.setAttribute("aria-hidden", "false");
    open = g;
    var nb = $(".m2-body", m); if (nb) nb.scrollTop = st;
    $$(".rail [data-m1]").forEach(function (b) { b.classList.toggle("on", b.dataset.m1 === g); });
    place();
  }
  function openGroup(g) {
    expanded = {};
    expanded[g === "all" ? "pl" : g] = true;
    detail = null;
    render(g);
  }
  function close() {
    var m = $("#menu2"); if (m) { m.classList.remove("on"); m.setAttribute("aria-hidden", "true"); }
    open = null; detail = null;
    $$(".rail [data-m1]").forEach(function (b) { b.classList.remove("on"); });
    place();
  }
  function place() {
    var m = $("#menu2"), rail = $(".rail"), stage = $(".stage"), c = $("#collapse"), p = $("#panel");
    if (!rail || !stage) return;
    var sr = stage.getBoundingClientRect(), rr = rail.getBoundingClientRect();
    if (m) { m.style.left = (rr.right - sr.left) + "px"; }
    if (c && p && window.innerWidth > 900) {
      var base = rr.right;
      if (m && m.classList.contains("on")) base = m.getBoundingClientRect().right;
      if (!p.classList.contains("closed")) base = Math.max(base, p.getBoundingClientRect().right);
      c.style.left = (base - sr.left + 10) + "px";
    }
  }
  function toMap() {
    var vt = $("#viewTin"), vh = $("#viewHs"), ve = $("#viewEco");
    if ((vt && vt.classList.contains("on")) || (vh && vh.classList.contains("on")) || (ve && ve.classList.contains("on"))) {
      var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click();
    }
  }
  function railClick(k) {
    var b = $('#railStore [data-rail="' + k + '"]') || $('.rail [data-rail="' + k + '"]');
    if (b) b.click();
    var p = $("#panel"); if (p) p.classList.remove("closed");
  }
  function tin(id) {
    var tab = $('.flowbar [data-flow="tin"]'); if (tab) tab.click();
    if (id) setTimeout(function () { var q = $('.lx-switch [data-pick="' + id + '"]'); if (q) q.click(); }, 400);
  }
  function toast(t) { if (window.GNHA && GNHA.toast) GNHA.toast(t); }
  function act(k) {
    close();
    if (["qh", "gia", "thue", "nn", "xd", "nc", "ocr", "dem", "kt", "kho", "dvhc", "help", "d3"].indexOf(k) >= 0) { railClick(k); return; }
    if (k === "pl2") { railClick("pl"); return; }
    if (k === "faq") { railClick("help"); return; }
    if (k === "hoso") { toMap(); railClick("qh"); setTimeout(function () { var h = $("[data-hoso]"); if (h) h.click(); else { var r = $("[data-report2]"); if (r) r.click(); } }, 1200); return; }
    if (k === "banggia") { railClick("nn"); return; }
    if (k === "video") { toMap(); railClick("qh"); setTimeout(function () { var v = $("[data-guide]"); if (v) v.click(); }, 900); return; }
    if (k === "dangtin") { toMap(); var d = $("[data-dangban]"); if (d) d.click(); else tin(); return; }
    if (k === "muathue") { tin(); return; }
    if (k === "yeuthich") { tin(); toast("Yêu thích: đăng nhập Gnhà để lưu tin và thửa đã xem."); return; }
    if (k === "hoivien") { var e = $('.flowbar [data-flow="eco"], .flowbar [data-flow="hs"]'); if (e) e.click(); return; }
    if (k === "nation") { toMap(); var n = $('[data-lv="1"]'); if (n) n.click(); return; }
    if (k === "zalo") { toMap(); railClick("qh"); setTimeout(function () { var z = $('[data-zalo]'); if (z) z.click(); else toast("Tải Quyết định & KMZ qua Zalo Gnhà."); }, 1000); return; }
    if (k === "hotro") { toast("Hỗ trợ trực tuyến Gnhà · Hotline 1900 58 88 57"); return; }
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest(".rail [data-m1]");
    if (b) { e.preventDefault(); e.stopImmediatePropagation(); var g = b.dataset.m1; if (open === g && !detail) close(); else openGroup(g); return; }
    if (e.target.closest("[data-m2x]")) { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
    if (e.target.closest("[data-m2back]")) { e.preventDefault(); e.stopImmediatePropagation(); detail = null; render(open, true); return; }
    var ah = e.target.closest("[data-m2acc]");
    if (ah) { e.preventDefault(); e.stopImmediatePropagation(); var gg = ah.dataset.m2acc; expanded[gg] = !expanded[gg]; render(open, true); return; }
    var go = e.target.closest("[data-m2go]");
    if (go) { e.preventDefault(); e.stopImmediatePropagation(); act(go.dataset.m2go); return; }
    if (e.target.closest("[data-m2hotro]")) { e.preventDefault(); e.stopImmediatePropagation(); toast("Hỗ trợ trực tuyến Gnhà · Hotline 1900 58 88 57"); return; }
    var it = e.target.closest("[data-m2]");
    if (it) { e.preventDefault(); e.stopImmediatePropagation(); act(it.dataset.m2); return; } /* v4: mở thẳng dịch vụ trong 1 click */
    if (open && !e.target.closest("#menu2") && !e.target.closest("#collapse") && !e.target.closest("#hnModal, #hnDv, #hnSheet, #hnEar, #hnLawCard, #hnLawBtn, #hnTabs, #toast")) close();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { if (detail) { detail = null; render(open, true); } else close(); } });

  function boot() { buildRail(); setInterval(function () { buildRail(); place(); }, 500); window.addEventListener("resize", place); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 500); }); else setTimeout(boot, 500);
})();
