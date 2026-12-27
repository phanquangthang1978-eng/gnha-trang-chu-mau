/* Bảng Tra cứu: gói thành các mục bung sổ (^ / v) — Tìm thửa / Tải file tọa độ & Quét Sổ đỏ / Kho Quyết định & KMZ / Lịch sử */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var state = { s1: true, s2: false, s3: false, s4: false };
  var hist = [];
  try { hist = JSON.parse(sessionStorage.getItem("gnha_hist") || "[]") || []; } catch (e) { hist = []; }
  var lastKey = "";
  var busy = false;

  function saveHist() { try { sessionStorage.setItem("gnha_hist", JSON.stringify(hist.slice(0, 12))); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function sec(id, n, title, inner) {
    var on = !!state[id];
    return '<section class="pa' + (on ? " open" : "") + '" data-pa="' + id + '">' +
      '<button type="button" class="pa-h" data-patoggle="' + id + '" aria-expanded="' + (on ? "true" : "false") + '"><span class="pa-n">' + n + '</span><span class="pa-t">' + title + '</span><b class="pa-arr" aria-hidden="true">' + (on ? "^" : "v") + '</b></button>' +
      '<div class="pa-b"' + (on ? "" : " hidden") + '>' + inner + '</div></section>';
  }
  function histHtml() {
    if (!hist.length) return '<p class="pa-empty">Chưa có thửa nào được xem trong phiên này. Bấm một thửa trên bản đồ hoặc chọn thửa mẫu, lịch sử sẽ tự lưu tại đây.</p>';
    return '<ul class="pa-hist">' + hist.map(function (h, i) {
      return '<li><button type="button" data-hist="' + i + '"><b>' + esc(h.label) + '</b><small>' + esc(h.sub || "") + '</small></button></li>';
    }).join("") + '</ul><button type="button" class="pa-clear" data-histclear="1">Xóa lịch sử</button>';
  }
  function uploadHtml() {
    return '<div class="pa-up"><label class="pa-file"><input type="file" id="paCoordFile" accept=".txt,.csv,.xls,.xlsx,.dxf,.kml,.kmz"><span>📂 Chọn file tọa độ góc ranh</span></label>' +
      '<small>Nhận file tọa độ VN2000 (TXT, CSV, Excel, DXF) xuất từ Sổ đỏ hoặc đo đạc.</small>' +
      '<div class="pa-or">hoặc</div>' +
      '<button type="button" class="cta pa-ocr" data-act="ocr">📸 Quét Sổ đỏ (OCR)</button>' +
      '<small>Chụp trang tọa độ góc ranh trên Sổ đỏ, Gnhà đọc bảng X/Y VN2000 và đưa bản đồ về đúng thửa.</small></div>';
  }

  function isSearch(body) {
    return !!body.querySelector("h1.ptitle") && !body.querySelector(".rhead") && !body.querySelector(".back");
  }

  function build() {
    if (busy) return;
    var body = $("#panelBody"); if (!body) return;
    if (!isSearch(body)) return;
    var wrap0 = body.querySelector(":scope > .pa-wrap");
    if (wrap0) {
      var stray = Array.prototype.filter.call(body.children, function (n) { return n.id === "logicBox"; });
      if (stray.length) {
        busy = true;
        try {
          var host3 = wrap0.querySelector('.pa[data-pa="s3"] .pa-b');
          var inner = host3.querySelector("#logicBox");
          stray.forEach(function (n) { if (!inner) { host3.innerHTML = ""; host3.appendChild(n); inner = n; } else n.remove(); });
        } finally { busy = false; }
      }
      Array.prototype.filter.call(body.children, function (n) { return n !== wrap0 && n.id !== "sampleBar"; }).forEach(function (n) { wrap0.querySelector('.pa[data-pa="s1"] > .pa-b').appendChild(n); });
      refreshHist(); relabel(); return;
    }
    busy = true;
    try {
      var kids = Array.prototype.slice.call(body.childNodes);
      var sample = null, logic = null, rest = [];
      kids.forEach(function (n) {
        if (n.nodeType === 1 && n.id === "sampleBar") sample = n;
        else if (n.nodeType === 1 && n.id === "logicBox") logic = n;
        else rest.push(n);
      });
      var wrap = document.createElement("div"); wrap.className = "pa-wrap";
      var s1 = document.createElement("div");
      rest.forEach(function (n) { s1.appendChild(n); });
      var s3 = document.createElement("div");
      if (logic) { s3.appendChild(logic); }
      wrap.innerHTML = sec("s1", "1", "Tìm thửa đất / Khu vực", "") ;
      $(".pa-b", wrap).appendChild(s1);
      wrap.insertAdjacentHTML("beforeend", sec("s2", "2", "Tải file tọa độ / Quét Sổ đỏ", uploadHtml()));
      wrap.insertAdjacentHTML("beforeend", sec("s3", "3", "Kho Quyết định &amp; File KMZ (Zalo)", ""));
      $$(".pa-b", wrap)[2].appendChild(s3);
      if (!logic) s3.innerHTML = '<p class="pa-empty">Kho Quyết định và file KMZ hiện sau khi chọn phường/xã hoặc thửa.</p>';
      wrap.insertAdjacentHTML("beforeend", sec("s4", "4", "Lịch sử tìm kiếm", histHtml()));
      if (sample) body.appendChild(sample);
      body.appendChild(wrap);
      // dọn node còn sót
      Array.prototype.slice.call(body.childNodes).forEach(function (n) { if (n !== wrap && n !== sample) body.removeChild(n); });
      relabel();
    } finally { busy = false; }
  }
  function relabel() {
    var seg = $("#segAddr"); if (!seg) return;
    var a = seg.querySelector('[data-am="moi"]'), b = seg.querySelector('[data-am="cu"]');
    if (a && a.textContent !== "Phường/Xã Mới") a.textContent = "Phường/Xã Mới";
    if (b && b.textContent !== "Phường/Xã Cũ") b.textContent = "Phường/Xã Cũ";
  }
  function refreshHist() {
    var b = $('.pa[data-pa="s4"] .pa-b'); if (!b) return;
    var sig = JSON.stringify(hist);
    if (b.dataset.sig === sig) return;
    b.dataset.sig = sig; b.innerHTML = histHtml();
  }
  function applyState() {
    $$(".pa-wrap .pa").forEach(function (s) {
      var on = !!state[s.dataset.pa];
      s.classList.toggle("open", on);
      var h = $(".pa-h", s), bb = $(".pa-b", s);
      if (h) { h.setAttribute("aria-expanded", on ? "true" : "false"); var ar = $(".pa-arr", h); if (ar) ar.textContent = on ? "^" : "v"; }
      if (bb) bb.hidden = !on;
    });
  }

  function record() {
    var G = window.GNHA; if (!G || !G.S) return;
    var body = $("#panelBody"); if (!body) return;
    var isRes = !!body.querySelector(".rhead");
    if (!isRes) { lastKey = ""; return; }
    var key, item;
    var ad = body.querySelector(".addr");
    var rtxt = ad ? ad.textContent : "";
    if (rtxt.indexOf("Lê Văn Sỹ") >= 0 && rtxt.indexOf("Thửa 69") >= 0) {
      key = "lvs"; item = { kind: "sample", id: "lvs", label: "Thửa 69 · Tờ 11 · Lê Văn Sỹ", sub: "Phường Nhiêu Lộc, TP. Hồ Chí Minh" };
    } else if (G.S.sel != null) {
      key = G.S.xa + ":" + G.S.sel;
      var xa = G.XA[G.S.xa] || {};
      var tt = "";
      try { var f = G.DATA[G.S.xa].thuaByFid[G.S.sel]; if (f && f._p && f._p.so_thua) tt = "Thửa " + f._p.so_thua + " · "; } catch (e) {}
      item = { kind: "parcel", xa: G.S.xa, fid: G.S.sel, label: tt + "Thửa đất " + (xa.moi || ""), sub: (xa.moi || "") + (xa.tinhMoi ? ", tỉnh " + xa.tinhMoi : "") };
    } else return;
    if (key === lastKey) return;
    lastKey = key;
    hist = hist.filter(function (h) { return h.key !== key; });
    item.key = key; item.t = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    item.sub = (item.sub ? item.sub + " · " : "") + item.t;
    hist.unshift(item); hist = hist.slice(0, 12); saveHist();
    refreshHist();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-patoggle]");
    if (t) { e.preventDefault(); var id = t.dataset.patoggle; state[id] = !state[id]; applyState(); return; }
    var hc = e.target.closest("[data-histclear]");
    if (hc) { hist = []; saveHist(); refreshHist(); return; }
    var h = e.target.closest("[data-hist]");
    if (h) {
      var it = hist[+h.dataset.hist]; if (!it) return;
      if (it.kind === "sample") { var s = document.querySelector('[data-sample="' + it.id + '"]'); if (s) s.click(); }
      else if (window.GNHA) { GNHA.goXa(it.xa, 3, true).then(function () { GNHA.selectParcel(it.xa, it.fid); }); }
      return;
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "paCoordFile") {
      var f = e.target.files && e.target.files[0];
      if (window.GNHA) GNHA.toast(f ? "Đã nhận file tọa độ «" + f.name + "». Bản thiết kế: Gnhà đọc bảng X/Y VN2000 và định vị thửa." : "");
    }
  });

  function tick() { build(); record(); relabel(); }
  function boot() {
    var body = $("#panelBody");
    if (body) new MutationObserver(function () { setTimeout(tick, 0); }).observe(body, { childList: true });
    setInterval(tick, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
