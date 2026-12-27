
/* v4 — Quy hoạch là gốc · 4 cách tra → che khóa trả tiền → sổ kết quả · ảnh tin đăng · tương tác 2 chiều */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toast(t) { if (window.GNHA && GNHA.toast) GNHA.toast(t); }

  var paid = false;          // đã mở khóa (mô phỏng trả tiền)
  var qhDone = false;        // đã kiểm tra Quy hoạch cho thửa đang xem
  var gateFor = null;        // 'gia' | 'thue' | 'xd' khi đang hiện cổng Quy hoạch là gốc
  var pendingSvc = null;     // dịch vụ sẽ mở sau khi kiểm tra quy hoạch
  var curKey = "";
  var tinMode = false;       // đang ở chế độ xem Tin đăng trên bản đồ
  var lastPopKey = "";

  var LISTED = { "kb:3473": "kb", "hv:43": "ln" }; // thửa có tin đăng mẫu trên bản đồ

  function panelBody() { return $("#panelBody"); }
  function isResult(b) { return !!(b && (b.querySelector(".rhead") || b.textContent.indexOf("Kết quả thông tin quy hoạch") >= 0)); }
  function parcelKey() {
    var b = panelBody(); var ad = b && b.querySelector(".addr"); var t = ad ? ad.textContent : "";
    if (t.indexOf("Thửa 69") >= 0 || t.indexOf("Lê Văn Sỹ") >= 0 || t.indexOf("Trường Sa") >= 0) return "lvs";
    if (window.GNHA && GNHA.S) return GNHA.S.xa + ":" + GNHA.S.sel;
    return "?";
  }
  function listingIdForKey(k) {
    if (k === "lvs") return "lvs";
    if (LISTED[k]) return LISTED[k];
    if (k.indexOf("ln:") === 0) return "ln";
    return "kb";
  }

  /* ---------------- Kết quả đầy đủ theo mẫu Gnhà (6 thông tin) ---------------- */
  function kv(a, b) { return '<div class="lx-kv"><span>' + a + '</span><b>' + b + '</b></div>'; }
  function fullSix(k) {
    if (k === "lvs") {
      return '<div class="v4-six" id="v4six">' +
      '<div class="v4-root"><b>Quy hoạch là gốc:</b> kết quả Quy hoạch (diện tích an toàn / dính lộ giới, độ rộng hẻm, hướng) là căn cứ để Định giá và tính chỉ tiêu Xây dựng tự động bên dưới.</div>' +
      '<h3><span>1</span>Quy hoạch</h3>' +
      '<p style="font-size:12.5px;margin:0 0 6px"><b>Đất ở không bị quy hoạch · 10,5% thuộc lộ giới hẻm 5 m.</b> Phần 43,84 m² (89,5%) an toàn, được xây 100% · phần 5,14 m² (10,5%) nằm trong lộ giới hẻm.</p>' +
      '<h4>Thông tin chức năng loại đất</h4>' +
      '<div class="svc-row"><i>1</i><span>Đất giao thông</span><b>0,69 m²</b></div><div class="svc-row"><i>2</i><span>Đất ở</span><b>43,75 m²</b></div><div class="svc-row"><i>3</i><span>Đất giao thông</span><b>4,46 m²</b></div>' +
      '<h4>Thông tin diện tích quy hoạch</h4><table class="lx-tb"><thead><tr><th></th><th>Chiều rộng</th><th>Chiều dài</th><th>Diện tích</th></tr></thead><tbody>' +
      '<tr><td>Không quy hoạch</td><td>3,53 m</td><td>12,41 m</td><td>43,84 m²</td></tr><tr><td>Bị quy hoạch</td><td>3,53 m</td><td>1,46 m</td><td>5,14 m²</td></tr>' +
      '<tr><td>Đất nông nghiệp</td><td>0 m</td><td>0 m</td><td>0 m²</td></tr><tr><td>Đất trồng cây</td><td>0 m</td><td>0 m</td><td>0 m²</td></tr></tbody></table>' +
      '<h4>Thông tin lộ giới và vị trí</h4>' + kv("Vị trí", "Hẻm") + kv("Hướng", "Tây Bắc") + kv("Lộ giới", "Lộ giới đường (5 m)") + kv("Hẻm hiện hữu", "2,6 m") + kv("Hẻm nhỏ nhất", "1,69 m") + kv("Hẻm lớn nhất", "4,05 m") + kv("Khoảng cách tính từ bất động sản ra đầu đường", "36,98 m") +
      '<h3><span>2</span>Định giá bất động sản</h3>' +
      '<div class="svc-total"><small>Tổng định giá = Giá trị đất + Giá trị xây dựng</small><b>8.698.318.174 đ</b><p>≈ 8,70 tỷ</p></div>' +
      kv("Giá trị đất", "8.171.818.174 đ") + kv("Giá trị xây dựng (nhà ở riêng lẻ · sàn 90,1 m²)", "526.500.000 đ") +
      kv("Đất ở an toàn · 43,84 m² (100% đơn giá thị trường)", "≈ 7,61 tỷ") + kv("Dính lộ giới hẻm · 5,14 m² (đã chiết khấu 35–40%)", "≈ 0,56 tỷ") +
      kv("🏦 Hạn mức vay ngân hàng 70% × Tổng định giá", "6.088.822.722 đ") +
      '<h3><span>3</span>Giá khai thuế · thuế, lệ phí khi sang tên</h3>' +
      '<table class="lx-tb"><thead><tr><th>Khoản</th><th>Mức</th><th>Ví dụ trên giá khai 5,5 tỷ</th></tr></thead><tbody><tr><td>Thuế thu nhập cá nhân</td><td>2%</td><td>110.000.000 đ</td></tr><tr><td>Lệ phí trước bạ</td><td>0,5%</td><td>27.500.000 đ</td></tr><tr><td><b>Tổng thuế &amp; lệ phí dự kiến</b></td><td>2,5%</td><td><b>137.500.000 đ</b></td></tr></tbody></table>' +
      '<div class="lx-alert low"><b>Cảnh báo chống khai hai giá</b>Khai giá công chứng thấp hơn giá giao dịch thật dễ bị truy thu thuế và phạt chậm nộp khi sang tên.</div>' +
      '<h3><span>4</span>Giá theo Bảng giá đất của Nhà nước · 4 vị trí</h3>' +
      kv("Giá BĐS theo Bảng giá Nhà nước", "2.584.888.564 đ (≈ 2,58 tỷ)") +
      '<table class="lx-tb"><thead><tr><th>Vị trí</th><th>Áp dụng cho thửa</th><th>Đơn giá</th></tr></thead><tbody><tr><td>Vị trí 1</td><td>Hẻm Trường Sa – phần đất ở của thửa</td><td>~52,8 triệu/m²</td></tr><tr><td>Vị trí 2</td><td>Không áp dụng cho thửa này</td><td>—</td></tr><tr><td>Vị trí 3</td><td>Không áp dụng cho thửa này</td><td>—</td></tr><tr><td>Vị trí 4</td><td>Không áp dụng cho thửa này</td><td>—</td></tr></tbody></table>' +
      '<h3><span>5</span>Xây dựng · chỉ tiêu cấp giấy phép xây dựng</h3>' +
      kv("Mật độ xây dựng (diện tích đất được phép xây dựng)", "100% trên phần đất ở") + kv("Chỉ tiêu xây dựng", "Trệt, 2 lầu, sân thượng") + kv("Khoảng lùi", "Không có lùi") + kv("Ban công", "Không có ban công") + kv("Phần lộ giới hẻm 5 m", "Không xây kiên cố") +
      '<h3><span>6</span>Ngăn chặn · 3/3 chỉ tiêu sạch</h3>' +
      kv("Tranh chấp / khiếu kiện", "✓ Không ghi nhận") + kv("Kê biên / ngăn chặn giao dịch", "✓ Không ghi nhận") + kv("Phong tỏa / hạn chế chuyển nhượng", "✓ Không ghi nhận") +
      '<h3><span>7</span>Khuyến nghị pháp lý Gnhà</h3><p style="font-size:12.5px">Kiểm tra quy hoạch, ngăn chặn và giấy tờ trước khi đặt cọc. Phần 5,14 m² dính lộ giới hẻm cần được trừ khi thương lượng giá và khi xin phép xây dựng.</p>' +
      '</div>';
    }
    var L = window.G3D && G3D.list()[listingIdForKey(k)];
    var rows = L && L.parts ? L.parts.map(function (p, i) { return '<div class="svc-row"><i>' + (i + 1) + '</i><span>' + esc(p.loai || "Đang cập nhật ký hiệu") + (p.kh ? " (" + esc(p.kh) + ")" : "") + '</span><b>' + (L.area ? (L.area * p.pct / 100).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " m²" : p.pct.toLocaleString("vi-VN") + "%") + '</b></div>'; }).join("") : "";
    var pend = '<p class="lx-note">Kết quả chi tiết của mục này được chuyên viên Gnhà lập riêng cho thửa khi khách dùng gói dịch vụ (kho chưa nối số liệu cho xã mẫu này, không ghi số minh họa).</p>';
    return '<div class="v4-six" id="v4six"><div class="v4-root"><b>Quy hoạch là gốc:</b> kết quả Quy hoạch là căn cứ để Định giá và tính chỉ tiêu Xây dựng tự động.</div>' +
      '<h3><span>1</span>Quy hoạch · thông tin chức năng loại đất</h3>' + (rows || '<p class="lx-note">Đang cập nhật lớp quy hoạch.</p>') +
      '<h3><span>2</span>Định giá bất động sản</h3>' + pend +
      '<h3><span>3</span>Thuế mua bán</h3>' + pend +
      '<h3><span>4</span>Bảng giá đất Nhà nước · 4 vị trí</h3><table class="lx-tb"><thead><tr><th>Vị trí 1</th><th>Vị trí 2</th><th>Vị trí 3</th><th>Vị trí 4</th></tr></thead><tbody><tr><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td></tr></tbody></table>' +
      '<h3><span>5</span>Xây dựng</h3>' + pend + '<h3><span>6</span>Ngăn chặn</h3>' + pend + '</div>';
  }

  function payHtml() {
    return '<div class="v4-pay" id="v4pay"><h4>🔒 Nội dung yêu cầu trả phí</h4>' +
      '<p>Thanh toán để xem kết quả đầy đủ: bảng chi tiết quy hoạch, lộ giới &amp; vị trí, tọa độ VN2000, định giá, thuế, giá Nhà nước 4 vị trí, chỉ tiêu xây dựng, ngăn chặn, tải Quyết định và Hồ sơ kết quả.</p>' +
      (window.HN && HN.goiHtml ? HN.goiHtml("map") : '') +
      '<button type="button" class="v4-unlock" data-v4unlock="1">🔓 Mở khóa kết quả (mô phỏng đã trả tiền)</button>' +
      '</div>';
  }
  function paidHtml() {
    return '<div class="v4-paid" id="v4paid"><span>✅ Đã mở khóa · kết quả đầy đủ 6 thông tin Gnhà + GIS 3D</span><button type="button" data-v4relock="1">Xem trạng thái chưa trả tiền</button></div>';
  }
  function sellHtml() {
    return '<div class="v4-sell" id="v4sell"><b>Bạn là chủ đất hoặc môi giới? Đăng tin bán BĐS có sẵn 3D GIS cho thửa này</b><div class="row"><button type="button" class="v4-btn" data-v4dangtin="1">ĐĂNG BÁN NGAY</button><button type="button" class="v4-btn o" data-open3d="parcel">Xem 3D 360°</button></div></div>';
  }

  function keepNode(n) {
    if (n.nodeType !== 1) return true;
    if (n.id === "sampleBar" || n.id === "mini3d" || n.id === "v4pay" || n.id === "v4paid" || n.id === "v4sell" || n.id === "v4steps") return true;
    if (n.classList.contains("back") || n.classList.contains("rhead") || n.classList.contains("addr")) return true;
    return false;
  }

  function arrange() {
    var b = panelBody(); if (!b) return;
    if (gateFor) { renderGate(); return; }
    if (!isResult(b)) {
      b.classList.remove("v4-locked");
      ["v4pay", "v4paid", "v4sell", "v4six"].forEach(function (id) { var x = document.getElementById(id); if (x && b.contains(x)) x.remove(); });
      return;
    }
    var k = parcelKey();
    if (k !== curKey) { curKey = k; paid = false; qhDone = true; }
    qhDone = true;

    // gom phần chuyên sâu vào .v4-deep
    var deep = b.querySelector(":scope > .v4-deep");
    if (!deep) { deep = document.createElement("div"); deep.className = "v4-deep"; b.appendChild(deep); }
    var mini = $("#mini3d");
    if (mini && mini.parentNode !== b) { var addr0 = b.querySelector(".addr") || b.querySelector(".rhead"); if (addr0) addr0.insertAdjacentElement("afterend", mini); else b.appendChild(mini); }
    var pay = $("#v4pay"), pd = $("#v4paid");
    [pay, pd].forEach(function (x) { if (x && x.parentNode !== b) b.appendChild(x); });
    $$(":scope > *", b).forEach(function (n) { if (n !== deep && !keepNode(n)) deep.appendChild(n); });
    $$(".lx-actions", b).forEach(function (a) { if (a.querySelector("[data-open3d]") && a.children.length === 1) a.style.display = "none"; });

    var anchor = (mini && mini.parentNode === b) ? mini : (b.querySelector(".addr") || b.querySelector(".rhead"));
    if (paid) {
      if (pay) pay.remove();
      if (!pd) { var d1 = document.createElement("div"); d1.innerHTML = paidHtml(); pd = d1.firstChild; }
      anchor.insertAdjacentElement("afterend", pd);
      pd.insertAdjacentElement("afterend", deep);
    } else {
      if (pd) pd.remove();
      if (!pay) { var d2 = document.createElement("div"); d2.innerHTML = payHtml(); pay = d2.firstChild; }
      anchor.insertAdjacentElement("afterend", pay);
      pay.insertAdjacentElement("afterend", deep);
    }

    var six = $("#v4six");
    if (paid) { if (!six) { var w = document.createElement("div"); w.innerHTML = fullSix(k); deep.insertBefore(w.firstChild, deep.firstChild); } }
    else if (six) six.remove();

    b.classList.toggle("v4-locked", !paid);
    // bỏ khối 6 dịch vụ mẫu Lê Văn Sỹ lặp lại (đã có trong v4six); với thửa khác khối này còn mang số liệu của thửa mẫu
    $$(".svc", deep).forEach(function (x) { x.style.display = "none"; });

    // hỏi đăng bán cuối kết quả
    var sell = $("#v4sell");
    if (!sell) { var s = document.createElement("div"); s.innerHTML = sellHtml(); sell = s.firstChild; }
    b.appendChild(sell);
  }

  /* ---------------- Quy hoạch là gốc ---------------- */
  var SVCNAME = { gia: "Định giá BĐS", thue: "Thuế mua bán", xd: "Thông tin xây dựng" };
  function renderGate() {
    var b = panelBody(); if (!b) return;
    if ($("#v4gate", b)) return;
    var nm = SVCNAME[gateFor] || "dịch vụ này";
    b.classList.remove("v4-locked");
    b.innerHTML = '<div class="v4-gate" id="v4gate"><span class="tag">NGUYÊN TẮC GNHÀ</span>' +
      '<h3>Quy hoạch là gốc</h3>' +
      '<div class="v4-steps"><span class="on">1 · Kiểm tra Quy hoạch</span><span>2 · ' + esc(nm) + '</span><span>3 · Kết quả</span></div>' +
      '<p><b>Quy hoạch là gốc — cần kiểm tra Quy hoạch trước</b> (xác định diện tích an toàn / dính lộ giới, độ rộng hẻm, hướng) thì hệ thống mới định giá và tính chỉ tiêu xây dựng tự động chính xác được.</p>' +
      '<ol><li>Bước gốc: kiểm tra Quy hoạch thửa đất (phần an toàn, phần dính lộ giới, hẻm, hướng).</li><li>Hệ thống tự mở ' + esc(nm) + ' dựa trên kết quả Quy hoạch.</li><li>Mở khóa để xem đầy đủ kết quả và xuất Hồ sơ kết quả.</li></ol>' +
      '<button type="button" class="v4-unlock" data-v4root="1">🗺️ Kiểm tra Quy hoạch ngay (Bước gốc)</button>' +
      '<p class="lx-note" style="margin-top:8px">Bạn đang yêu cầu: <b>' + esc(nm) + '</b> cho thửa chưa kiểm tra Quy hoạch.</p></div>';
    $("#panel").classList.remove("closed");
  }
  function showGate(svc) {
    gateFor = svc; pendingSvc = svc;
    var vt = $("#viewTin"); if (vt && vt.classList.contains("on")) { var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click(); }
    renderGate();
  }
  function runRoot() {
    var svc = pendingSvc; gateFor = null;
    var go = function () {
      qhDone = true;
      setTimeout(function () {
        arrange();
        if (svc) {
          var tab = $('#panelBody .svc [data-svc="' + svc + '"]');
          if (tab) tab.click();
          toast("Đã kiểm tra Quy hoạch (bước gốc) · tự mở " + (SVCNAME[svc] || "") + (paid ? "" : " · mở khóa để xem đầy đủ"));
          var el = $("#panelBody .svc"); if (el && paid) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        pendingSvc = null;
      }, 900);
    };
    var smp = $('[data-sample="lvs"]');
    if (smp) { smp.click(); go(); }
    else if (window.GNHA) { GNHA.goXa("kb", 3, true).then(function () { GNHA.selectParcel("kb", 3473); go(); }); }
  }

  /* ---------------- Tương tác 2 chiều ---------------- */
  function setTinMode(on) {
    tinMode = on;
    var bar = $("#v4tinmode");
    if (!bar) {
      bar = document.createElement("div"); bar.id = "v4tinmode"; bar.className = "v4-tinmode";
      bar.innerHTML = '<span>🏠 Chế độ xem Tin đăng BĐS trên bản đồ · bấm tin để xem, bấm thửa chưa đăng để tra quy hoạch</span><button type="button" data-v4tinoff="1">Thoát</button>';
      ($("#mapwrap") || document.body).appendChild(bar);
    }
    bar.classList.toggle("on", on);
    drawPins();
    lastPopKey = "";
    var p = $("#parcelPop"); if (p) p.remove();
  }
  var pinLayer = null;
  function drawPins() {
    if (!window.GNHA || !GNHA.map || !window.L) return;
    if (!pinLayer) pinLayer = L.layerGroup();
    pinLayer.clearLayers();
    if (!tinMode) { GNHA.map.removeLayer(pinLayer); return; }
    pinLayer.addTo(GNHA.map);
    Object.keys(LISTED).forEach(function (key) {
      var a = key.split(":"), D = GNHA.DATA[a[0]]; if (!D || !D.thuaByFid[+a[1]]) return;
      var c = D.thuaByFid[+a[1]].getBounds().getCenter();
      var icon = L.divIcon({ className: "v4-pin", html: "<span>🏠 Tin đăng" + (LISTED[key] === "ln" ? " · đã bán" : "") + "</span>", iconSize: [0, 0] });
      L.marker(c, { icon: icon, zIndexOffset: 900 }).addTo(pinLayer).on("click", function () { openListing(LISTED[key]); });
    });
  }
  function openListing(id) {
    setTinMode(true);
    var tab = $('.flowbar [data-flow="tin"]'); if (tab) tab.click();
    setTimeout(function () { var q = $('.lx-switch [data-pick="' + id + '"]'); if (q) q.click(); }, 350);
  }
  var popClosedFor = null;
  function ensurePopup() {
    if (!window.GNHA || !GNHA.S || GNHA.S.sel == null) return;
    var vt = $("#viewTin"); if (vt && vt.classList.contains("on")) return;
    var key = GNHA.S.xa + ":" + GNHA.S.sel;
    if (popClosedFor === key) return;
    if ($("#parcelPop")) return;
    var mw = $("#mapwrap"); var D = GNHA.DATA[GNHA.S.xa]; if (!mw || !D || !D.thuaByFid[GNHA.S.sel]) return;
    var f = D.thuaByFid[GNHA.S.sel]; if (!f.getBounds) return;
    var pt = GNHA.map.latLngToContainerPoint(f.getBounds().getCenter());
    var pop = document.createElement("div"); pop.id = "parcelPop"; pop.className = "parcel-pop";
    pop.style.left = Math.max(12, pt.x - 135) + "px"; pop.style.top = Math.max(12, pt.y - 150) + "px";
    var xa = GNHA.XA[GNHA.S.xa];
    pop.innerHTML = '<button type="button" class="pp-x" data-v4ppclose="1" aria-label="Đóng">×</button><b>' + esc(xa.moi) + '</b><span>Thửa đang chọn</span>';
    mw.appendChild(pop);
  }
  function decoratePopup() {
    ensurePopup();
    var p = $("#parcelPop"); if (!p || !window.GNHA || GNHA.S.sel == null) return;
    if (p.style.display === "none") p.style.display = "";
    var key = GNHA.S.xa + ":" + GNHA.S.sel;
    var sig = key + (tinMode ? "|tin" : "|qh");
    if (p.dataset.v4 === sig) return;
    p.dataset.v4 = sig;
    p.classList.add("v4-pop");
    var listed = LISTED[key];
    var q;
    if (tinMode && !listed) {
      q = '<div class="v4-q"><b>Thửa này chưa có tin đăng bán — Bạn muốn Tra cứu Quy hoạch thửa này không?</b><div class="row"><button type="button" class="v4-btn" data-v4traqh="1">Tra cứu quy hoạch ngay</button><button type="button" class="v4-btn o" data-v4dangtin="1">Đăng tin bán thửa này</button></div></div>';
    } else if (tinMode && listed) {
      q = '<div class="v4-q"><b>Thửa này đang có tin đăng bán trên Gnhà</b><div class="row"><button type="button" class="v4-btn" data-v4xemtin="' + listed + '">Xem tin đăng</button><button type="button" class="v4-btn o" data-v4traqh="1">Tra cứu quy hoạch</button></div></div>';
    } else {
      q = '<div class="v4-q"><b>Bạn là chủ đất hoặc môi giới? Đăng tin bán BĐS có sẵn 3D GIS cho thửa này</b><div class="row"><button type="button" class="v4-btn" data-v4dangtin="1">ĐĂNG BÁN NGAY</button><button type="button" class="v4-btn o" data-open3d="parcel">XEM 3D 360°</button><button type="button" class="v4-btn o" data-share="1">CHIA SẺ</button></div></div>';
    }
    var acts = p.querySelector(".pp-acts"); if (acts) acts.remove();
    var old = p.querySelector(".v4-q"); if (old) old.remove();
    p.insertAdjacentHTML("beforeend", q);
  }

  /* form đăng tin gắn sẵn GIS */
  function parcelInfo() {
    var b = panelBody(); var t = b ? b.textContent : "";
    var k = parcelKey();
    if (k === "lvs") return { name: "Thửa 69, Tờ 11 · 1046/17 Trường Sa, phường Nhiêu Lộc, TP. Hồ Chí Minh", area: "48,99 m²", vn: "Theo kết quả VN2000 của thửa", qd: "Theo đồ án quy hoạch phân khu", id: "lvs" };
    var S = window.GNHA && GNHA.S; var xa = S && GNHA.XA[S.xa];
    var D = S && GNHA.DATA[S.xa]; var f = D && S.sel != null ? D.thuaByFid[S.sel] : null;
    var c = f ? f.getBounds().getCenter() : null;
    var vn = "—";
    try { if (c && xa) { var v = GNHA.VN.wgsToVn(c.lat, c.lng, xa.ktt); vn = "X " + v.x.toFixed(2) + " · Y " + v.y.toFixed(2) + " · KTT " + xa.kttTxt; } } catch (e) {}
    return { name: (xa ? xa.moi + ", tỉnh " + xa.tinhMoi : "Thửa đang chọn") + (S && S.sel != null ? " · thửa #" + S.sel : ""), area: f && f._p && f._p.dt ? Number(f._p.dt).toLocaleString("vi-VN") + " m²" : "Theo ranh thửa", vn: vn, qd: xa && xa.qd ? xa.qd : "Đang cập nhật", id: listingIdForKey(k), wgs: c ? c.lat.toFixed(6) + ", " + c.lng.toFixed(6) : "—" };
  }
  function openDangTin() {
    var I = parcelInfo();
    var m = $("#v4modal");
    if (!m) { m = document.createElement("div"); m.id = "v4modal"; m.className = "v4-modal"; document.body.appendChild(m); }
    m.dataset.id = I.id;
    m.innerHTML = '<div class="box"><h3>Đăng tin bán BĐS · có sẵn 3D GIS</h3><div class="sub">Tọa độ và dữ liệu GIS của thửa vừa tra được gắn sẵn vào tin. Khối 3D 360° sẽ nằm ngay đầu tin đăng.</div>' +
      '<label>Tiêu đề tin</label><input value="Bán ' + esc(I.name.split(" · ")[0]) + '">' +
      '<label>Loại tin</label><select><option>Mua bán</option><option>Cho thuê</option></select>' +
      '<label>Giá rao (không bắt buộc)</label><input placeholder="Nhập giá hoặc để Thương lượng">' +
      '<label>Ảnh thực tế (mặt tiền, nội thất, đường hẻm, quang cảnh)</label><input type="file" multiple accept="image/*">' +
      '<div class="gis"><div><span>Vị trí thửa</span><b>' + esc(I.name) + '</b></div><div><span>Diện tích</span><b>' + esc(I.area) + '</b></div>' +
      (I.wgs ? '<div><span>Tọa độ WGS84</span><b>' + esc(I.wgs) + '</b></div>' : "") +
      '<div><span>Tọa độ VN2000</span><b>' + esc(I.vn) + '</b></div><div><span>Số Quyết định quy hoạch</span><b>' + esc(I.qd) + '</b></div><div><span>Gắn kèm</span><b>Khối 3D 360° · DEM · 6 thông tin pháp lý Gnhà</b></div></div>' +
      '<div class="acts"><button type="button" class="v4-btn o" data-v4modalclose="1">Hủy</button><button type="button" class="v4-btn" data-v4dangxong="1">Đăng tin &amp; xem tin có 3D GIS</button></div></div>';
    m.classList.add("on");
  }

  /* ---------------- Tin đăng: ảnh thực tế + mục nội dung ---------------- */
  var GAL = {
    lvs: [["./data/tin_noithat.jpg", "Nội thất · phòng khách & cầu thang"], ["./data/tin_cauthang.jpg", "Cầu thang lên lầu"], ["./data/sat_levansy.jpg", "Quang cảnh vệ tinh khu vực"], ["./data/qh_levansy_gnha.jpg", "Bản đồ quy hoạch Gnhà quanh thửa"]],
    kb: [["./data/sat_khanhbinh.jpg", "Quang cảnh vệ tinh thửa"], ["./data/sat_khanhbinh.jpg", "Đường vào thửa (vệ tinh)"], ["./data/sat_khanhbinh.jpg", "Kênh / cốt nền quanh thửa"], ["./data/sat_khanhbinh.jpg", "Toàn cảnh khu vực"]],
    ln: [["./data/sat_locninh.jpg", "Quang cảnh vệ tinh khu vực"], ["./data/sat_locninh.jpg", "Đường vào"], ["./data/sat_locninh.jpg", "Vùng trũng quanh thửa"], ["./data/sat_locninh.jpg", "Toàn cảnh"]],
    dl: [["./data/sat_dalat.jpg", "Quang cảnh vệ tinh đồi dốc"], ["./data/sat_dalat.jpg", "Đường vào"], ["./data/sat_dalat.jpg", "Hướng dốc"], ["./data/sat_dalat.jpg", "Toàn cảnh"]]
  };
  var OV = {
    lvs: { t: "Nhà phố hẻm 1046/17 Trường Sa, phường Nhiêu Lộc", p: "Giá: Liên hệ người đăng", a: "48,99 m²", chips: ["Nhà phố", "Hẻm", "Hướng Tây Bắc", "Thửa 69 · Tờ 11"] },
    kb: { t: "Đất tại xã Khánh Bình, Cà Mau", p: "Giá: Liên hệ người đăng", a: "615,8 m²", chips: ["Đất trồng cây lâu năm", "Đồng bằng thấp", "QĐ 1852/QĐ-UBND"] },
    ln: { t: "Đất ở nông thôn xã Lộc Ninh (cũ), Bạc Liêu", p: "Giá: Liên hệ người đăng", a: "Theo vùng quy hoạch", chips: ["Đất ở nông thôn", "Vùng trũng", "QĐ 556/QĐ-UBND"] },
    dl: { t: "Đất đồi dốc tại Đà Lạt, Lâm Đồng", p: "Giá: Liên hệ người đăng", a: "Đang cập nhật", chips: ["Đất đồi", "Độ dốc lớn"] }
  };
  function secH(n, txt) { return '<h3 class="v4-sec-h" data-v4sec="' + n + '"><i>' + n + '</i>' + txt + '</h3>'; }
  function curTin() { var on = $(".lx-switch [data-pick].on"); return on ? on.dataset.pick : "lvs"; }
  function decorateListing() {
    var v = $("#viewTin"); if (!v || !v.classList.contains("on")) return;
    var page = $(".lx-page", v); if (!page || page.dataset.v4) return;
    page.dataset.v4 = "1";
    var id = curTin();
    var hero = $(".lx-hero", page);
    var g = GAL[id] || GAL.kb;
    var gal = document.createElement("div");
    gal.innerHTML = secH(1, "Khối 3D 360° &amp; Ảnh thực tế BĐS") +
      '<div class="v4-gal">' + g.map(function (x, i) { return '<figure class="' + (i === 0 ? "big" : "") + '" data-v4img="' + x[0] + '"><img src="' + x[0] + '" alt="' + esc(x[1]) + '" loading="lazy"><figcaption>' + esc(x[1]) + '</figcaption>' + (i === 3 ? '<span class="more">Xem ảnh</span>' : "") + '</figure>'; }).join("") + '</div>' +
      '<p class="v4-galnote">Ảnh minh họa: ảnh thực tế lấy từ tin đăng mẫu trên gnha.vn' + (id === "lvs" ? "" : " chưa có ảnh chụp mặt đất cho khu vực này nên dùng ảnh vệ tinh thật của khu vực") + '; khi đăng tin thật, người đăng tải ảnh mặt tiền, nội thất, đường hẻm và quang cảnh của chính BĐS.</p>';
    var sw = $(".lx-switch", page);
    if (hero) {
      var h1 = document.createElement("div"); h1.innerHTML = secH(1, "Khối 3D 360° &amp; Ảnh thực tế BĐS");
      // tiêu đề mục 1 đặt trước hero; thư viện ảnh ngay dưới hero
      hero.parentNode.insertBefore(h1.firstChild, hero);
      hero.insertAdjacentElement("afterend", gal);
      // bỏ tiêu đề trùng trong gal
      var hs = $$(".v4-sec-h", page); if (hs.length > 1) hs[1].remove();
      var mb = document.createElement("div"); mb.className = "v4-mapbtn";
      mb.innerHTML = '<button type="button" class="v4-btn n" data-v4maptin="1">🗺️ Xem tin đăng trên bản đồ (tương tác 2 chiều)</button>';
      gal.insertAdjacentElement("afterend", mb);
    }
    var O = OV[id] || OV.kb;
    var ov = document.createElement("div");
    ov.innerHTML = secH(2, "Tổng quan &amp; Giá bán") + '<div class="v4-overview"><h2>' + esc(O.t) + '</h2><div class="price">' + esc(O.p) + ' <small style="font-size:13px;color:#475569">· DT ' + esc(O.a) + '</small></div>' +
      '<div class="v4-chips"><span class="ok">Mua bán</span><span class="ok">✓ Pháp lý đã xác minh bởi Gnhà</span>' + O.chips.map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + '</div>' +
      '<div class="v4-lawyer"><b>Kiểm tra pháp lý căn này trước khi đặt cọc</b><p>Luật sư Gnhà rà sổ, quy hoạch, tranh chấp trước khi anh/chị xuống tiền.</p><button type="button" class="v4-btn" data-v4tuvan="1">Tư vấn ngay</button></div></div>';
    var after = $(".v4-mapbtn", page) || gal;
    after.insertAdjacentElement("afterend", ov);

    // mục 3: pháp lý & quy hoạch — cột bên + phần dưới
    var side = $(".lx-side", page);
    if (side) { var s3 = document.createElement("div"); s3.innerHTML = secH(3, "Pháp lý &amp; Quy hoạch Gnhà"); side.insertBefore(s3.firstChild, side.firstChild); }
    // mục 4: DEM — chuyển điều khiển lún/nước + mặt cắt vào một khối
    var stage = $(".lx-stage", page);
    if (stage) {
      var sims = $(".lx-sims", stage), prof = $(".lx-prof", stage);
      var box = document.createElement("div"); box.className = "v4-dem";
      if (sims) box.appendChild(sims); if (prof) box.appendChild(prof);
      ov.insertAdjacentElement("afterend", box);
      var s4 = document.createElement("div"); s4.innerHTML = secH(4, "Cao độ DEM, Độ lún &amp; Mặt cắt địa hình");
      box.parentNode.insertBefore(s4.firstChild, box);
    }
    var below = $("#lxBelow", page);
    if (below) {
      var c = document.createElement("div");
      c.innerHTML = secH(5, "Liên hệ / Đặt lịch xem") + '<div class="v4-contact"><button type="button" class="v4-btn" data-v4tuvan="1">📞 Liên hệ người đăng</button><button type="button" class="v4-btn o" data-v4tuvan="1">📅 Đặt lịch xem nhà</button><button type="button" class="v4-btn n" data-v4tuvan="1">Tư vấn ngay với Luật sư Gnhà</button><span style="font-size:12.5px;color:#475569">Hotline Gnhà 1900 58 88 57</span></div>';
      below.appendChild(c);
    }
  }

  /* ---------------- Sự kiện ---------------- */
  document.addEventListener("click", function (e) {
    var r = e.target.closest("[data-rail]");
    if (r && ["gia", "thue", "xd"].indexOf(r.dataset.rail) >= 0 && !qhDone) {
      e.preventDefault(); e.stopImmediatePropagation(); showGate(r.dataset.rail); return;
    }
    if (r && r.dataset.rail === "qh") { gateFor = null; }
    if (e.target.closest("[data-v4ppclose]")) { e.preventDefault(); e.stopImmediatePropagation(); popClosedFor = GNHA.S.xa + ":" + GNHA.S.sel; var pp = $("#parcelPop"); if (pp) pp.remove(); return; }
    if (e.target.closest("[data-v4root]")) { e.preventDefault(); e.stopImmediatePropagation(); runRoot(); return; }
    if (e.target.closest("[data-v4unlock]")) { e.preventDefault(); e.stopImmediatePropagation(); paid = true; arrange(); toast("Đã mở khóa kết quả (mô phỏng đã trả tiền)"); return; }
    if (e.target.closest("[data-v4relock]")) { e.preventDefault(); e.stopImmediatePropagation(); paid = false; arrange(); return; }
    if (e.target.closest("[data-v4dangtin]")) { e.preventDefault(); e.stopImmediatePropagation(); openDangTin(); return; }
    if (e.target.closest("[data-v4modalclose]")) { $("#v4modal").classList.remove("on"); return; }
    if (e.target.closest("[data-v4dangxong]")) { var id = $("#v4modal").dataset.id || "kb"; $("#v4modal").classList.remove("on"); openListing(id); toast("Tin đăng đã tạo (mô phỏng) · gắn sẵn tọa độ & dữ liệu GIS của thửa"); return; }
    if (e.target.closest("[data-v4traqh]")) {
      e.preventDefault(); e.stopImmediatePropagation(); setTinMode(false);
      if (window.GNHA && GNHA.S.sel != null) GNHA.selectParcel(GNHA.S.xa, GNHA.S.sel, { noFit: true });
      setTimeout(function () { arrange(); decoratePopup(); }, 500); return;
    }
    var xt = e.target.closest("[data-v4xemtin]");
    if (xt) { e.preventDefault(); e.stopImmediatePropagation(); openListing(xt.dataset.v4xemtin); return; }
    if (e.target.closest("[data-v4maptin]")) {
      var bd = $('.flowbar [data-flow="bando"]'); if (bd) bd.click();
      setTimeout(function () {
        setTinMode(true);
        if (window.GNHA) { var id = curTin(); var xa = id === "ln" ? "ln" : "kb"; GNHA.goXa(xa, 3, true).then(function () { drawPins(); }); }
      }, 200);
      return;
    }
    if (e.target.closest("[data-v4tinoff]")) { setTinMode(false); return; }
    if (e.target.closest("[data-v4tuvan]")) { toast("Gnhà sẽ liên hệ tư vấn · Hotline 1900 58 88 57"); return; }
    var im = e.target.closest("[data-v4img]");
    if (im) {
      var lb = $("#v4lb"); if (!lb) { lb = document.createElement("div"); lb.id = "v4lb"; lb.className = "v4-lb"; lb.innerHTML = '<button type="button" aria-label="Đóng">×</button><img alt="Ảnh tin đăng">'; document.body.appendChild(lb); lb.onclick = function () { lb.classList.remove("on"); }; }
      lb.querySelector("img").src = im.dataset.v4img; lb.classList.add("on"); return;
    }
    // tab dịch vụ trong kết quả: Định giá / thuế / xây dựng khi chưa kiểm tra quy hoạch
    var sv = e.target.closest(".svc [data-svc]");
    if (sv && ["gia", "thue", "xd"].indexOf(sv.dataset.svc) >= 0 && !qhDone) { e.preventDefault(); e.stopImmediatePropagation(); showGate(sv.dataset.svc); return; }
    // quay lại tra cứu → thửa mới phải kiểm tra quy hoạch lại? giữ qhDone nếu đã tra; khi về form tìm kiếm thì đặt lại
    if (e.target.closest('[data-act="back"]')) { setTimeout(function () { if (!isResult(panelBody())) { qhDone = false; curKey = ""; } }, 300); }
  }, true);

  function tick() {
    try {
      if (window.GNHA && GNHA.S && popClosedFor && popClosedFor !== GNHA.S.xa + ":" + GNHA.S.sel) popClosedFor = null; arrange(); decoratePopup(); decorateListing(); } catch (err) { if (window.console) console.warn("v4", err); }
  }
  function boot() {
    setInterval(tick, 450);
    if (window.GNHA && GNHA.map) GNHA.map.on("move zoom", function () { setTimeout(decoratePopup, 50); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 900); }); else setTimeout(boot, 900);
  window.V4 = { state: function () { return { paid: paid, qhDone: qhDone, gateFor: gateFor, tinMode: tinMode }; } };
})();
