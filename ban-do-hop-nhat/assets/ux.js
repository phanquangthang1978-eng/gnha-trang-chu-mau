
/* UX: menu trái theo khối dịch vụ, tiêu đề bảng 2 + nút ×, nút thụt luôn hiện, tooltip tiếng Việt công cụ phải */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NAMES = { qh: "Thông tin quy hoạch", gia: "Định giá BĐS", thue: "Thuế mua bán", nn: "BĐS theo giá nhà nước", xd: "Thông tin xây dựng", nc: "Thông tin ngăn chặn",
    ocr: "Quét Sổ đỏ", dem: "Cao độ DEM", dvhc: "Địa giới cũ ↔ mới", kt: "Công cụ kỹ thuật", d3: "Quay 3D 360° thửa đất",
    kho: "Kho bản đồ quy hoạch", pl: "Khuyến nghị pháp lý", help: "Hướng dẫn sử dụng" };
  var SVC = { gia: "gia", thue: "thue", nn: "nn", xd: "xd", nc: "nc", qh: "qh" };
  var cur = "qh";

  function ic(k) { var b = $('.rail [data-rail="' + k + '"] svg'); return b ? b.outerHTML : ""; }
  function groupRail() {
    var rail = $(".rail"); if (!rail || rail.dataset.grouped) return;
    rail.dataset.grouped = "1";
    var get = function (k) { return rail.querySelector('[data-rail="' + k + '"]'); };
    var mk = function (k, label, svg) { var b = document.createElement("button"); b.type = "button"; b.dataset.rail = k; b.innerHTML = svg + label; return b; };
    var svcSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h3"/></svg>';
    var thue = mk("thue", "Thuế mua bán", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>');
    var xd = mk("xd", "Xây dựng", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6"/></svg>');
    var nc = mk("nc", "Ngăn chặn", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>');
    var d3 = mk("d3", "Quay 3D 360°", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>');
    var lab = function (t) { var d = document.createElement("div"); d.className = "rail-grp"; d.innerHTML = t; return d; };
    var order = [lab("Tra cứu Pháp lý<br>(6 dịch vụ)"), get("qh"), get("gia"), thue, get("nn"), xd, nc,
      lab("Công cụ<br>GIS &amp; 3D"), get("ocr"), get("dem"), get("dvhc"), get("kt"), d3,
      lab("Kho dữ liệu<br>&amp; Hỗ trợ"), get("kho"), get("pl"), get("help")];
    rail.innerHTML = "";
    order.forEach(function (n) { if (n) rail.appendChild(n); });
  }

  function panelHead() {
    var panel = $("#panel"); if (!panel) return;
    var h = $("#p2head");
    if (!h) {
      h = document.createElement("div"); h.id = "p2head"; h.className = "p2head";
      h.innerHTML = '<div><small>Đang xem</small><b id="p2title"></b></div><button type="button" class="p2x" id="p2x" aria-label="Tắt bảng" title="Tắt bảng để xem rộng bản đồ">×</button>';
      panel.insertBefore(h, $("#panelBody"));
    }
    var t = $("#p2title"); var name = NAMES[cur] || "Thông tin quy hoạch";
    if (t.textContent !== name) t.textContent = name;
  }

  function collapseFix() {
    var c = $("#collapse"), stage = $(".stage"), panel = $("#panel"), rail = $(".rail");
    if (!c || !stage || !panel || !rail) return;
    if (c.parentNode !== stage) stage.appendChild(c);
    if (!c.dataset.txt) { c.dataset.txt = "1"; }
    var closed = panel.classList.contains("closed");
    var sr = stage.getBoundingClientRect(), rr = rail.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    var left = closed ? rr.right - sr.left + 10 : pr.right - sr.left + 10;
    if (window.innerWidth <= 900) { c.style.display = "none"; return; }
    c.style.display = "flex";
    c.style.left = left + "px"; c.style.right = "auto";
    c.textContent = closed ? "›" : "‹";
    c.setAttribute("aria-label", closed ? "Mở bảng tra cứu" : "Thu gọn bảng tra cứu");
    c.title = closed ? "Mở bảng tra cứu" : "Thu gọn bảng tra cứu";
    c.classList.toggle("is-closed", closed);
  }

  var TIPS = { tLayers: "Lớp bản đồ", tIn: "Phóng to", tOut: "Thu nhỏ", tLoc: "Định vị vị trí của tôi", tCoord: "Lấy tọa độ trên bản đồ", tLegend: "Chú giải màu loại đất", tOcr: "Quét Sổ đỏ", tDem: "Cao độ DEM", tMeasure: "Đo đạc khoảng cách / diện tích", t3d: "Quay 3D 360° thửa đất", tShot: "Chụp ảnh bản đồ" };
  function tools() {
    var t = $(".tools"); if (!t) return;
    if (!t.querySelector("#t3d")) {
      var b = document.createElement("button"); b.type = "button"; b.id = "t3d";
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>';
      t.appendChild(b);
      var s = document.createElement("button"); s.type = "button"; s.id = "tShot";
      s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
      t.appendChild(s);
    }
    $$("button", t).forEach(function (b) { var tip = TIPS[b.id]; if (tip && b.dataset.tip !== tip) { b.dataset.tip = tip; b.setAttribute("aria-label", tip); b.removeAttribute("title"); } });
  }

  function shot() {
    var map = $("#map");
    try {
      var rect = map.getBoundingClientRect();
      var out = document.createElement("canvas"); out.width = rect.width; out.height = rect.height;
      var ctx = out.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, out.width, out.height);
      $$("img.leaflet-tile, img.leaflet-image-layer, canvas", map).forEach(function (im) {
        var r = im.getBoundingClientRect();
        var op = parseFloat(getComputedStyle(im).opacity || "1");
        ctx.globalAlpha = isNaN(op) ? 1 : op;
        try { ctx.drawImage(im, r.left - rect.left, r.top - rect.top, r.width, r.height); } catch (e) {}
      });
      $$("svg path", map).forEach(function () {});
      var a = document.createElement("a"); a.href = out.toDataURL("image/png"); a.download = "Gnha_ban_do.png"; document.body.appendChild(a); a.click(); a.remove();
    } catch (e) { if (window.GNHA && GNHA.toast) GNHA.toast("Không chụp được ảnh bản đồ"); }
  }

  function openSvc(k) {
    cur = k;
    var panel = $("#panel"); panel.classList.remove("closed");
    $$(".rail [data-rail]").forEach(function (x) { x.classList.toggle("on", x.dataset.rail === k); });
    var ov = $("#lvsMapOv");
    var isLvs = ov && ov.style.display !== "none";
    var go = function () {
      setTimeout(function () {
        var host = $("#svcHost") || $("#panelBody");
        var tab = host && host.querySelector('.svc [data-svc="' + SVC[k] + '"]');
        if (!tab) {
          var smp = document.querySelector('[data-sample="lvs"]');
          if (smp && !isLvs) { smp.click(); }
          setTimeout(function () { var t2 = $('#panelBody .svc [data-svc="' + SVC[k] + '"]'); if (t2) t2.click(); panelHead(); }, 700);
        } else tab.click();
        panelHead();
      }, 250);
    };
    if (isLvs) { var s = document.querySelector('[data-sample="lvs"]'); if (s) s.click(); go(); }
    else if (window.GNHA && GNHA.S && GNHA.S.sel == null) {
      var kb = document.querySelector('[data-sample="kb"]'); if (kb) kb.click(); go();
    } else { var q = $('.rail [data-rail="qh"]'); $$(".rail [data-rail]").forEach(function (x) { x.classList.toggle("on", x.dataset.rail === k); }); go(); }
  }

  document.addEventListener("click", function (e) {
    var rb = e.target.closest(".rail [data-rail]");
    if (rb) {
      var k = rb.dataset.rail;
      if (k !== "d3") {
        var vt = $("#viewTin"), vh = $("#viewHs"), ve = $("#viewEco");
        if ((vt && vt.classList.contains("on")) || (vh && vh.classList.contains("on")) || (ve && ve.classList.contains("on"))) {
          var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click();
          $("#panel").classList.remove("closed");
        }
      }
      if (k === "thue" || k === "xd" || k === "nc" || k === "gia" || k === "nn") {
        e.preventDefault(); e.stopImmediatePropagation();
        
        openSvc(k); return;
      }
      if (k === "d3") {
        e.preventDefault(); e.stopImmediatePropagation();
        cur = "d3";
        var ov = $("#lvsMapOv"); var id = ov && ov.style.display !== "none" ? "lvs" : (window.GNHA && GNHA.S && GNHA.S.xa === "ln" ? "ln" : "kb");
        var o = document.querySelector('[data-open3d]');
        location.hash = "#tin/" + id;
        var tab = $('.flowbar [data-flow="tin"]'); if (tab) tab.click();
        setTimeout(function () { var p = $('.lx-switch [data-pick="' + id + '"]'); if (p) p.click(); }, 300);
        return;
      }
      cur = k;
      setTimeout(function () { panelHead(); collapseFix(); }, 50);
      return;
    }
    if (e.target.closest("#p2x")) { e.preventDefault(); $("#panel").classList.add("closed"); setTimeout(collapseFix, 50); setTimeout(collapseFix, 350); return; }
    if (e.target.closest("#t3d")) { var ov2 = $("#lvsMapOv"); var id2 = ov2 && ov2.style.display !== "none" ? "lvs" : (window.GNHA && GNHA.S && GNHA.S.xa === "ln" ? "ln" : "kb"); location.hash = "#tin/" + id2; var tb = $('.flowbar [data-flow="tin"]'); if (tb) tb.click(); return; }
    if (e.target.closest("#tShot")) { shot(); return; }
    if (e.target.closest("#collapse")) { setTimeout(collapseFix, 20); setTimeout(collapseFix, 350); }
  }, true);

  function boot() {
    groupRail(); panelHead(); tools(); collapseFix();
    setInterval(function () { groupRail(); panelHead(); tools(); collapseFix(); }, 500);
    window.addEventListener("resize", collapseFix);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 300); }); else setTimeout(boot, 300);
})();
