
/* AKKT-81 fix: listing hero 3D, 6 dịch vụ gnha.vn, kho/quyết định/KMZ qua Zalo */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f(n, d) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString("vi-VN", { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 1 : d }); }

  var ORDER = ["lvs", "kb", "dl", "ln"];
  var INFO = {
    lvs: { short: "Thửa 69 Tờ 11 · Lê Văn Sỹ, TP.HCM", title: "Nhà phố hẻm 453KA/42 Lê Văn Sỹ, phường Nhiêu Lộc",
      moi: "453KA/42 Đ. Lê Văn Sỹ, phường Nhiêu Lộc, TP. Hồ Chí Minh", cu: "453KA/42 Lê Văn Sỹ, Phường 12, Quận 3, TP. Hồ Chí Minh",
      tothua: "Thửa 69, Tờ 11", qd: null, tag: "Đô thị · hẻm", kind: "Thửa mẫu kết quả gnha.vn",
      photo: "Mặt tiền hẻm", gnha: true },
    kb: { short: "Khánh Bình · Cà Mau", title: "Đất tại xã Khánh Bình, Cà Mau",
      moi: "Xã Khánh Bình, tỉnh Cà Mau", cu: "Xã Khánh Bình, huyện Trần Văn Thời, tỉnh Cà Mau",
      tothua: "Chưa gắn số tờ, số thửa", qd: "1852/QĐ-UBND", tag: "Đồng bằng thấp · ven sông", kind: "Thửa đất thật" },
    dl: { short: "Đồi dốc · Đà Lạt", title: "Đất đồi dốc tại Đà Lạt, Lâm Đồng",
      moi: "Phường Cam Ly – Đà Lạt, tỉnh Lâm Đồng", cu: "Xã Tà Nung, thành phố Đà Lạt, tỉnh Lâm Đồng",
      tothua: "Chưa có ranh thửa trong kho", qd: null, tag: "Đồi dốc cao nguyên", kind: "Điểm địa hình" },
    ln: { short: "Lộc Ninh cũ · Bạc Liêu", title: "Vùng đất ở nông thôn tại xã Lộc Ninh (cũ), Bạc Liêu",
      moi: "Xã Hồng Dân, tỉnh Cà Mau", cu: "Xã Lộc Ninh, huyện Hồng Dân, tỉnh Bạc Liêu",
      tothua: "Chưa có ranh thửa trong kho", qd: "556/QĐ-UBND", tag: "Đồng bằng thấp · vùng trũng", kind: "Vùng quy hoạch" }
  };
  var curId = "lvs";
  var mode = "xem"; // xem = quy hoạch/định giá, dang = đăng tin
  var bound3d = {};

  function Ls(id) { return window.G3D && G3D.list()[id]; }
  function focusZoom(L) {
    if (!L) return 1.3;
    if (L.id === "lvs") return 30;
    if (L.rings && L.rings.length) return 4.2;
    return 3.2;
  }

  function ensureTin() {
    var v = $("#viewTin");
    if (!v) { v = document.createElement("section"); v.className = "flowview"; v.id = "viewTin"; document.body.appendChild(v); }
    return v;
  }

  function partsRows(L) {
    if (L.id === "lvs") {
      return '<tr><td>1</td><td>Đất giao thông</td><td>0,69 m²</td></tr><tr><td>2</td><td>Đất ở</td><td>43,75 m²</td></tr><tr><td>3</td><td>Đất giao thông</td><td>4,46 m²</td></tr>';
    }
    return (L.parts || []).map(function (p, i) {
      var name = p.loai || "Đang cập nhật ký hiệu";
      var area = L.area ? f(L.area * p.pct / 100, 2) + " m²" : f(p.pct, 1) + "%";
      return "<tr><td>" + (i + 1) + "</td><td>" + esc(name) + (p.kh ? " (" + esc(p.kh) + ")" : "") + "</td><td>" + area + "</td></tr>";
    }).join("") || '<tr><td colspan="3">Kho chưa có lớp quy hoạch cho điểm này</td></tr>';
  }

  function sideHtml(L) {
    var I = INFO[L.id];
    var st = L.stats || {};
    var low = (st.center || 0) < 20;
    return '<aside class="lx-side">' +
      '<div class="lx-card"><h4>' + esc(I.title) + '</h4>' +
      '<div class="lx-kv"><span>Địa chỉ 2 cấp mới</span><b>' + esc(I.moi) + '</b></div>' +
      '<div class="lx-kv"><span>Địa chỉ 3 cấp cũ</span><b>' + esc(I.cu) + '</b></div>' +
      '<div class="lx-kv"><span>Số tờ / số thửa</span><b>' + esc(I.tothua) + '</b></div>' +
      '<div class="lx-kv"><span>Diện tích</span><b>' + (L.area ? f(L.area, 2) + " m²" : "Chưa có ranh thửa") + '</b></div>' +
      '<div class="lx-kv"><span>Tọa độ WGS84</span><b>' + L.center[1].toFixed(6) + ", " + L.center[0].toFixed(6) + '</b></div>' +
      '<div class="lx-kv"><span>VN2000 · KTT ' + esc(L.kttTxt || "") + '</span><b>' + (L.vn2000 ? "X " + f(L.vn2000[0], 2) + " · Y " + f(L.vn2000[1], 2) : "—") + '</b></div>' +
      '<div class="lx-kv"><span>Cao độ DEM tại tâm</span><b>' + f(st.center, 2) + ' m</b></div>' +
      '<div class="lx-kv"><span>Độ dốc tại tâm</span><b>' + f(st.centerSlopeDeg, 1) + '°</b></div>' +
      '<div class="lx-kv"><span>Số Quyết định</span><b>' + (I.qd ? esc(I.qd) : (L.id === "lvs" ? "Theo kết quả quy hoạch gnha.vn của thửa" : "Chưa có số QĐ trong kho")) + '</b></div>' +
      '</div>' +
      '<div class="lx-alert ' + (low ? "low" : "hill") + '"><b>' + (low ? "Cảnh báo ngập / triều cường &amp; cốt nền" : "Địa hình đồi dốc") + '</b>' +
      (low ? "Nền thấp so với khu vực. Kéo thanh Độ lún nền và Mực nước dâng để xem phần diện tích thấp hơn mực nước. DEM 30 m là cao độ tham khảo, không thay đo cốt nền thực địa." : "Độ dốc lớn, khối 3D cho thấy rõ hướng dốc và chênh cao quanh thửa.") + '</div>' +
      '<div class="lx-card"><h4>Quy hoạch &amp; pháp lý gắn vào tin</h4><table class="lx-tb"><thead><tr><th>#</th><th>Loại đất quy hoạch</th><th>Diện tích</th></tr></thead><tbody>' + partsRows(L) + '</tbody></table></div>' +
      '<div class="lx-card"><h4>6 dịch vụ gnha.vn của thửa đất</h4><div class="lx-six">' +
      '<button type="button" data-svcgo="qh">Thông tin quy hoạch</button><button type="button" data-svcgo="gia">Định giá BĐS</button><button type="button" data-svcgo="thue">Thuế mua bán</button>' +
      '<button type="button" data-svcgo="nn">Giá Nhà nước</button><button type="button" data-svcgo="xd">Xây dựng</button><button type="button" data-svcgo="nc">Ngăn chặn</button></div></div>' +
      '<div class="lx-card"><h4>Ảnh điện thoại người đăng</h4><div class="lx-photos"><div class="p1"><span>Mặt tiền</span></div><div class="p2"><span>Đường vào</span></div><div class="p3"><span>' + (low ? "Kênh / cốt nền" : "Tầm nhìn đồi") + '</span></div></div>' +
      '<p class="lx-note">Mặt tiền · Đường vào · Kênh/cốt nền — không cần quay flycam. Khung ảnh minh họa vị trí đặt ảnh, chưa phải ảnh thật của người đăng.</p></div>' +
      '<div class="lx-modes"><button type="button" data-lmode="xem" class="' + (mode === "xem" ? "on" : "") + '">Xem Quy hoạch / Định giá</button><button type="button" data-lmode="dang" class="' + (mode === "dang" ? "on" : "") + '">Đăng tin BĐS từ thửa này</button></div>' +
      '</aside>';
  }

  function detailHtml(L) {
    var I = INFO[L.id];
    var h = '<div class="lx-below" id="lxBelow">';
    h += '<div class="lx-sec"><h3>Thông tin tin đăng &amp; dữ liệu GIS</h3><div class="lx-grid2">';
    h += '<div><h4>Pháp lý &amp; quy hoạch chuẩn Thông tư 16</h4><table class="lx-tb"><thead><tr><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Mã TT16</th><th>Tỷ lệ</th></tr></thead><tbody>' +
      ((L.parts || []).map(function (p) { return "<tr><td>" + esc(p.kh || "—") + "</td><td>" + esc(p.loai || "Đang cập nhật ký hiệu") + "</td><td>" + esc(!p.tt16 || p.tt16 === "Đang cập nhật ký hiệu" ? "Đang cập nhật ký hiệu" : p.tt16) + "</td><td>" + f(p.pct, 1) + "%</td></tr>"; }).join("") || "<tr><td colspan=4>Chưa có lớp quy hoạch</td></tr>") +
      '</tbody></table><p class="lx-note">Số Quyết định: <b>' + (I.qd ? esc(I.qd) : "Chưa có số QĐ trong kho") + '</b>. Địa chỉ mới: ' + esc(I.moi) + '. Địa chỉ cũ: ' + esc(I.cu) + '.</p></div>';
    h += '<div><h4>Kho bản đồ, Quyết định &amp; file kỹ thuật của phường/xã này</h4><div class="lx-actions">' +
      '<button type="button" class="lx-btn o" data-zalo="qd">Tải Quyết định phường/xã (PDF)</button>' +
      '<button type="button" class="lx-btn" data-zalo="kmz">Tải file KMZ / SHP qua Zalo</button>' +
      '<button type="button" class="lx-btn n" data-big="' + L.id + '">Xem bản đồ lớn</button>' +
      '<button type="button" class="lx-btn" data-report2="' + L.id + '">Báo cáo TTQH</button>' +
      '</div><p class="lx-note">Luồng nhận file: Đăng nhập tài khoản Gnhà → Vào nhóm Zalo Gnhà để tải trực tiếp qua nhóm.</p></div>';
    h += '</div></div>';
    if (L.id === "lvs") h += '<div class="lx-sec"><h3>Kết quả 6 dịch vụ gnha.vn của thửa mẫu</h3>' + serviceBlock("qh", true) + '</div>';
    h += '<div class="lx-sec"><h3>Danh sách tin đăng mẫu</h3><div class="lx-list">' + ORDER.map(function (id) {
      var x = INFO[id];
      return '<button type="button" class="lx-item' + (id === L.id ? " on" : "") + '" data-pick="' + id + '"><b>' + esc(x.title) + '</b><span>' + esc(x.moi) + '</span><small>' + esc(x.tag) + (x.qd ? " · QĐ " + esc(x.qd) : "") + '</small></button>';
    }).join("") + '</div><p class="lx-note">Tin đăng minh họa đặt trên dữ liệu GIS thật. Giá rao và người đăng không có trong dữ liệu nên không hiển thị số giả.</p></div>';
    h += '</div>';
    return h;
  }

  function heroHtml(L) {
    var I = INFO[L.id];
    var st = L.stats || {};
    return '<div class="lx-page"><div class="lx-switch"><span>Chọn tin mẫu</span>' + ORDER.map(function (id, i) {
      return '<button type="button" data-pick="' + id + '" class="' + (id === L.id ? "on" : "") + '">' + (i + 1) + ". " + esc(INFO[id].short) + '</button>';
    }).join("") + '</div>' +
    '<div class="lx-hero">' +
      '<div class="lx-stage">' +
        '<div class="lx-v3"><canvas id="v3"></canvas>' +
          '<div class="lx-badges"><span class="gnha3d">Gnhà 3D · 360°</span><span>Ảnh vệ tinh thật</span><span>DEM SRTM 30 m</span><span>BĐS 3D trên thửa</span></div>' +
          '<div class="lx-photo"><div class="ph"></div><b>Ảnh thực tế</b><small>' + esc(I.photo || "Mặt tiền · hiện trạng") + '</small></div>' +
          '<div class="lx-modes3d"><button type="button" data-m3="sat" class="on">Ảnh vệ tinh thật 3D</button><button type="button" data-m3="qh">Vệ tinh + Quy hoạch &amp; Ranh thửa</button><button type="button" data-m3="dem">Địa hình DEM + Ngập &amp; Độ lún</button></div>' +
          '<div class="lx-hint">Kéo để xoay 360° · lăn chuột để phóng to</div>' +
        '</div>' +
        '<div class="lx-ctl">' +
          '<button type="button" data-v3="spin" class="on" id="spinBtn">⏸ Dừng xoay</button>' +
          '<button type="button" data-v3="contour">Đường đồng mức</button>' +
          '<button type="button" class="on" data-v3="bound">Ranh thửa &amp; khối nhà 3D</button>' +
          '<label>Phóng đại độ nổi <input type="range" id="exag" min="1" max="30" step="0.5" value="' + G3D.VS.exag + '"> <b id="exagV">' + f(G3D.VS.exag, 1) + '×</b></label>' +
        '</div>' +
        '<div class="lx-sims">' +
          '<label>Độ lún nền <input type="range" id="lunR" min="0" max="100" step="5" value="0"> <b id="lunV">0 cm</b></label>' +
          '<label>Mực nước dâng <input type="range" id="nuocR" min="0" max="' + G3D.waterInfo(L).max + '" step="0.1" value="0"> <b id="nuocV">+0,0 m</b></label>' +
        '</div>' +
        '<div class="lx-prof"><h4>Mặt cắt địa hình Tây → Đông</h4><canvas id="profWE"></canvas></div>' +
      '</div>' +
      sideHtml(L) +
    '</div>' +
    detailHtml(L) + '</div>';
  }

  function drawHero() {
    var L = Ls(curId); if (!L) return;
    var cv = $("#v3"); if (cv) G3D.render(cv, L);
    var pf = $("#profWE"); if (pf) G3D.profile(pf, L, "we");
  }

  function bindCanvas() {
    var cv = $("#v3"); if (!cv || cv._bound) return; cv._bound = true;
    var drag = null;
    cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, yaw: G3D.VS.yaw, pitch: G3D.VS.pitch }; setSpin(false); });
    cv.addEventListener("pointermove", function (e) { if (!drag) return; G3D.VS.yaw = drag.yaw + (e.clientX - drag.x) * 0.008; G3D.VS.pitch = Math.max(0.25, Math.min(1.45, drag.pitch + (e.clientY - drag.y) * 0.006)); drawHero(); });
    cv.addEventListener("pointerup", function () { drag = null; });
    cv.addEventListener("wheel", function (e) { e.preventDefault(); G3D.VS.zoom = Math.max(0.6, Math.min(40, G3D.VS.zoom * (e.deltaY < 0 ? 1.08 : 0.92))); drawHero(); }, { passive: false });
  }

  var spinning = true, raf = null, last = 0;
  function setSpin(on) {
    spinning = on;
    var b = $("#spinBtn"); if (b) { b.classList.toggle("on", on); b.textContent = on ? "⏸ Dừng xoay" : "▶ Tự quay 360°"; }
    if (on && !raf) raf = requestAnimationFrame(loop);
  }
  function loop(t) {
    if (!spinning) { raf = null; return; }
    var dt = last ? t - last : 16; last = t;
    var tin = $("#viewTin");
    if (tin && tin.classList.contains("on") && $("#v3")) { G3D.VS.yaw += dt * 0.00035; drawHero(); }
    raf = requestAnimationFrame(loop);
  }

  function showListing(id) {
    if (!window.G3D) return;
    G3D.load().then(function () {
      if (id && Ls(id)) curId = id;
      if (!Ls(curId)) curId = "lvs";
      var L = Ls(curId);
      var v = ensureTin();
      var hs = $("#viewHs"); if (hs) hs.classList.remove("on");
      var eco = $("#viewEco"); if (eco) eco.classList.remove("on");
      v.classList.add("on");
      $$(".flowbar [data-flow]").forEach(function (b) { b.classList.toggle("on", b.dataset.flow === "tin"); });
      var VS = G3D.VS;
      VS.lun = 0; VS.nuoc = 0; VS.yaw = -0.65; VS.pitch = 0.92; VS.zoom = focusZoom(L);
      VS.exag = (L.stats.gridMax - L.stats.gridMin > 100) ? 1.6 : (L.id === "lvs" ? 2.2 : 8);
      VS.contour = false; VS.bound = true; VS.qh = false; VS.mode3d = "sat"; VS.contourSat = false; VS.spin = false;
      v.innerHTML = heroHtml(L);
      bindCanvas();
      drawHero();
      setSpin(true);
      var hash = "#tin/" + curId;
      if (location.hash !== hash) history.replaceState(null, "", location.pathname + location.search + hash);
      v.scrollTop = 0;
      var page = $(".lx-page", v); if (page) page.scrollTop = 0;
    });
  }

  function hideListing() {
    var v = $("#viewTin"); if (v) v.classList.remove("on");
    var hs = $("#viewHs"); if (hs) hs.classList.remove("on");
  }

  /* ---------- 6 dịch vụ ---------- */
  var svc = "qh";
  function upgradeHtml() {
    return '<div class="svc-up"><h4>Nội dung yêu cầu trả phí</h4><div class="svc-cards">' +
      '<div class="svc-card"><span class="k">CHUYÊN GIA</span><b>1.000.000 đ</b><small>Gói Chuyên gia – chuyên viên hỗ trợ 1-1</small><button type="button" data-guide="1">MUA TRỌN GÓI</button></div>' +
      '<div class="svc-card hot"><span class="off">-60%</span><span class="k">TRỌN GÓI</span><b>3.000.000 đ</b><small>Mua 1 lần dùng cả 7 dịch vụ</small><button type="button">MUA TRỌN GÓI</button></div>' +
      '</div><button type="button" class="svc-video" data-guide="1">▶ Video hướng dẫn</button>' +
      '<p class="lx-note">Gói Tra cứu (1 lượt 99.000 đ, Tháng / Quý / Năm) tách riêng với Gói Hội viên Môi giới (trang riêng + tin đăng BĐS 3D GIS).</p></div>';
  }
  function serviceBlock(k, embed) {
    var tabs = [["qh", "Thông tin quy hoạch"], ["gia", "Định giá BĐS"], ["thue", "Thuế mua bán"], ["nn", "BĐS theo giá Nhà nước"], ["xd", "Thông tin xây dựng"], ["nc", "Thông tin ngăn chặn"]];
    var h = '<div class="svc"' + (embed ? ' data-embed="1"' : "") + '><div class="svc-tabs">' + tabs.map(function (t) { return '<button type="button" data-svc="' + t[0] + '" class="' + (t[0] === k ? "on" : "") + '">' + t[1] + '</button>'; }).join("") + '</div><div class="svc-body">' + svcBody(k) + '</div>' + upgradeHtml() + '</div>';
    return h;
  }
  function svcBody(k) {
    if (k === "qh") return '<h3>Kết quả thông tin quy hoạch</h3><h4>Thông tin chức năng loại đất</h4>' +
      '<div class="svc-row"><i>1</i><span>Đất giao thông</span><b>0,69 m²</b></div>' +
      '<div class="svc-row"><i>2</i><span>Đất ở</span><b>43,75 m²</b></div>' +
      '<div class="svc-row"><i>3</i><span>Đất giao thông</span><b>4,46 m²</b></div>' +
      '<h4>Thông tin diện tích quy hoạch</h4><table class="lx-tb"><thead><tr><th></th><th>Chiều rộng</th><th>Chiều dài</th><th>Diện tích</th></tr></thead><tbody>' +
      '<tr><td>Không quy hoạch</td><td>3,53 m</td><td>12,41 m</td><td>43,84 m²</td></tr>' +
      '<tr><td>Bị quy hoạch</td><td>3,53 m</td><td>1,46 m</td><td>5,14 m²</td></tr>' +
      '<tr><td>Đất nông nghiệp</td><td>0 m</td><td>0 m</td><td>0 m²</td></tr>' +
      '<tr><td>Đất trồng cây</td><td>0 m</td><td>0 m</td><td>0 m²</td></tr></tbody></table>' +
      '<h4>Thông tin lộ giới &amp; vị trí</h4><div class="lx-kv"><span>Vị trí</span><b>Hẻm</b></div><div class="lx-kv"><span>Hướng</span><b>Tây Bắc</b></div><div class="lx-kv"><span>Lộ giới</span><b>Lộ giới đường (5 m)</b></div><div class="lx-kv"><span>Hẻm hiện hữu</span><b>2,6 m</b></div><div class="lx-kv"><span>Hẻm nhỏ nhất</span><b>1,69 m</b></div><div class="lx-kv"><span>Hẻm lớn nhất</span><b>4,05 m</b></div><div class="lx-kv"><span>Khoảng cách ra đầu đường</span><b>36,98 m</b></div>' +
      '<p class="lx-note">Thửa 69, Tờ 11 · 48,99 m² · 453KA/42 Đ. Lê Văn Sỹ, Nhiêu Lộc, Hồ Chí Minh. Số liệu lấy từ kết quả mẫu trên gnha.vn.</p>';
    if (k === "gia") return '<h3>Kết quả định giá BĐS</h3><div class="lx-kv"><span>Giá trị xây dựng</span><b>—</b></div><div class="lx-kv"><span>Giá trị đất</span><b>—</b></div>' +
      '<div class="svc-total"><small>Tổng giá trị định giá</small><b>3.677.328.503 đ</b><p>Ba tỉ sáu trăm bảy mươi bảy triệu ba trăm hai mươi tám nghìn năm trăm lẻ ba đồng</p><button type="button" class="lx-btn o">Định giá lại</button></div>' +
      '<h4>Kết quả định giá có ý nghĩa làm cơ sở giá để đối chiếu</h4><ul><li>Đàm phán, thương lượng giá trị giao dịch trong giao dịch bất động sản.</li><li>Định lượng giá trị tài sản nhằm mục đích xác định khoản vay tại Ngân hàng.</li></ul>';
    if (k === "thue") return '<h3>Kết quả thuế mua bán</h3><div class="svc-total"><small>Tổng giá trị tính thuế</small><b>2.843.377.420,4 đ</b><button type="button" class="lx-btn o">Định thuế lại</button></div>' +
      '<h4>Giá trị này có ý nghĩa đối với</h4><ul><li>Thực hiện các nghĩa vụ tài chính đối với nhà nước.</li><li>Thuế TNCN 2% giá trị giao dịch.</li><li>Lệ phí trước bạ 0,5% giá trị giao dịch.</li></ul>' +
      '<div class="lx-alert low"><b>Khuyến nghị pháp lý</b>Hiện nay, Luật thuế có những sửa đổi, bổ sung nên khách hàng cần ghi đúng căn cứ giao dịch trên hợp đồng công chứng để tránh rủi ro phát sinh.</div>';
    if (k === "nn") return '<h3>Kết quả BĐS theo giá nhà nước</h3><div class="svc-total"><small>Tổng giá trị theo giá Nhà nước</small><b>2.584.888.564 đ</b><button type="button" class="lx-btn o">Định thuế lại</button></div>' +
      '<h4>Bảng giá đất Nhà nước · 4 vị trí</h4><table class="lx-tb"><thead><tr><th>Vị trí</th><th>Đơn giá trong kho Gnhà</th></tr></thead><tbody>' +
      '<tr><td>Vị trí 1</td><td>Theo bảng giá của tuyến đường / khu vực đang xem</td></tr><tr><td>Vị trí 2</td><td>Theo bảng giá của tuyến đường / khu vực đang xem</td></tr><tr><td>Vị trí 3</td><td>Theo bảng giá của tuyến đường / khu vực đang xem</td></tr><tr><td>Vị trí 4</td><td>Theo bảng giá của tuyến đường / khu vực đang xem</td></tr></tbody></table>' +
      '<p class="lx-note">Kho Gnhà lưu bảng giá đất theo 4 vị trí. Bản thiết kế chưa gắn đơn giá từng vị trí của tuyến Lê Văn Sỹ nên không ghi số giả; tổng giá trị 2.584.888.564 đ là kết quả mẫu gnha.vn.</p>' +
      '<h4>Giá trị này có ý nghĩa đối với</h4><ul><li>Cơ sở để tính thuế phi nông nghiệp.</li><li>Cơ sở để tính giá trị bồi thường giải phóng mặt bằng.</li><li>Cơ sở tính thuế, phí chuyển đổi mục đích sử dụng đất.</li></ul>';
    if (k === "xd") return '<h3>Kết quả thông tin xây dựng</h3><h4>Chỉ tiêu cấp phép xây dựng</h4>' +
      '<div class="lx-kv"><span>Mật độ xây dựng</span><b>100%</b></div><div class="lx-kv"><span>Chỉ tiêu</span><b>Trệt, 2 lầu, sân thượng</b></div><div class="lx-kv"><span>Khoảng lùi</span><b>Không có lùi</b></div><div class="lx-kv"><span>Ban công</span><b>Không có ban công</b></div>' +
      '<h4>Hình minh họa mặt cắt xây dựng</h4>' + sectionSvg() +
      '<button type="button" class="lx-btn o">Kiểm tra lại hạn mức xây dựng</button>';
    return '<h3>Kết quả thông tin ngăn chặn</h3><h4>Thông tin chung</h4>' +
      '<div class="lx-kv"><span>Địa chỉ mới (2 cấp)</span><b>453KA/42 Đ. Lê Văn Sỹ, Nhiêu Lộc, Hồ Chí Minh</b></div>' +
      '<div class="lx-kv"><span>Địa chỉ cũ (3 cấp)</span><b>Trường Sa, Phường 12, Quận 3</b></div>' +
      '<div class="lx-kv"><span>Tờ</span><b>11</b></div><div class="lx-kv"><span>Thửa</span><b>69</b></div>' +
      '<div class="lx-kv"><span>Hẻm nhỏ nhất</span><b>1,69 m</b></div><div class="lx-kv"><span>Hướng</span><b>Tây Bắc</b></div><div class="lx-kv"><span>Diện tích</span><b>48,99 m²</b></div>' +
      '<h4>Kết quả ngăn chặn</h4><div class="lx-kv"><span>Chủ sở hữu</span><b>Hoàng ****</b></div><div class="lx-kv"><span>Ngăn chặn giao dịch</span><b>Không</b></div><div class="lx-kv"><span>Thế chấp</span><b>Có</b></div><div class="lx-kv"><span>Hợp đồng ủy quyền</span><b>Không</b></div><div class="lx-kv"><span>Ngày cập nhật</span><b>15/04/2025</b></div>' +
      '<button type="button" class="lx-btn o">Kiểm tra lại thông tin ngăn chặn</button>';
  }
  function sectionSvg() {
    return '<svg class="xd-svg" viewBox="0 0 320 220" role="img" aria-label="Mặt cắt xây dựng minh họa"><rect x="20" y="20" width="280" height="180" fill="#fff" stroke="#cbd5e1"/><rect x="70" y="150" width="180" height="28" fill="#fde68a" stroke="#92400e"/><rect x="70" y="118" width="180" height="32" fill="#fed7aa" stroke="#9a3412"/><rect x="70" y="86" width="180" height="32" fill="#fdba74" stroke="#9a3412"/><rect x="70" y="54" width="180" height="32" fill="#fb923c" stroke="#9a3412"/><text x="160" y="170" text-anchor="middle" font-size="11" fill="#7c2d12">Trệt</text><text x="160" y="138" text-anchor="middle" font-size="11" fill="#7c2d12">Lầu 1</text><text x="160" y="106" text-anchor="middle" font-size="11" fill="#7c2d12">Lầu 2</text><text x="160" y="74" text-anchor="middle" font-size="11" fill="#fff">Sân thượng</text><text x="160" y="206" text-anchor="middle" font-size="11" fill="#334155">Mật độ 100% · Không có lùi · Không có ban công</text></svg>';
  }

  function sampleBar() {
    return '<div class="sample-bar" id="sampleBar"><b>Thửa mẫu để đối chiếu kết quả</b><div>' +
      '<button type="button" data-sample="lvs">Thửa 69 Tờ 11 · Lê Văn Sỹ, TP.HCM</button>' +
      '<button type="button" data-sample="kb">Khánh Bình · Cà Mau</button>' +
      '<button type="button" data-sample="hv">Hàng Vịnh · Cà Mau</button>' +
      '<button type="button" data-sample="ln">Lộc Ninh · Bạc Liêu</button></div>' +
      '<p>Bước 1: tìm phường/xã hoặc bấm thửa trên bản đồ. Bước 2: nhận kết quả, kho bản đồ, Quyết định và file của đúng nơi đó.</p></div>';
  }

  function logicBox() {
    var xa = window.GNHA && GNHA.S ? GNHA.XA[GNHA.S.xa] : null;
    var name = xa ? xa.moi : "phường/xã đang xem";
    var qd = xa && xa.qd ? xa.qd : null;
    return '<div class="logic" id="logicBox"><h3>Giá trị của ' + esc(name) + '</h3>' +
      '<ol><li><b>Tìm trên thanh tra cứu</b> theo địa chỉ, phường/xã, số tờ – số thửa hoặc tọa độ VN2000, hoặc bấm một thửa trên bản đồ.</li>' +
      '<li><b>Nhận kết quả đúng phường/xã/thửa vừa tìm</b>, gồm kho bản đồ và Quyết định phê duyệt đồ án.</li></ol>' +
      '<div class="lx-actions">' +
      '<button type="button" class="lx-btn o" data-zalo="qd">Tải Quyết định phường/xã (PDF)' + (qd ? " · " + esc(qd) : "") + '</button>' +
      '<button type="button" class="lx-btn" data-zalo="kmz">Tải file KMZ / SHP qua Zalo</button>' +
      '<button type="button" class="lx-btn n" data-open3d="kb">Quay 3D 360° thửa đất này</button></div>' +
      '<h4>Bảng giá đất Nhà nước · 4 vị trí</h4><table class="lx-tb"><thead><tr><th>Vị trí 1</th><th>Vị trí 2</th><th>Vị trí 3</th><th>Vị trí 4</th></tr></thead><tbody><tr><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td><td>Trong kho Gnhà</td></tr></tbody></table>' +
      '<p class="lx-note">Đơn giá từng vị trí hiện khi kho bảng giá được nối theo tuyến đường. Kỹ thuật GIS nhận file KMZ / SHP / file nền của khu vực vừa tra theo luồng Đăng nhập → Vào nhóm Zalo Gnhà.</p></div>';
  }

  function injectPanel() {
    var body = $("#panelBody"); if (!body) return;
    if (!$("#sampleBar")) body.insertAdjacentHTML("afterbegin", sampleBar());
    var isResult = body.querySelector(".rhead") || body.textContent.indexOf("Kết quả thông tin quy hoạch") >= 0;
    if (isResult && !$("#svcHost")) {
      var host = document.createElement("div"); host.id = "svcHost";
      host.innerHTML = '<div class="lx-actions" style="margin:8px 0"><button type="button" class="lx-btn n" data-open3d="parcel">Quay 3D 360° thửa đất này</button></div>' + serviceBlock(svc) + logicBox();
      body.appendChild(host);
    } else if (!isResult && !$("#logicBox")) {
      body.insertAdjacentHTML("beforeend", logicBox());
    }
  }

  function showPopup() {
    var mw = $("#mapwrap"); if (!mw || !window.GNHA) return;
    var old = $("#parcelPop"); if (old) old.remove();
    if (GNHA.S.sel == null) return;
    var D = GNHA.DATA[GNHA.S.xa]; if (!D || !D.thuaByFid[GNHA.S.sel]) return;
    var f = D.thuaByFid[GNHA.S.sel];
    var c = f.getBounds().getCenter();
    var pt = GNHA.map.latLngToContainerPoint(c);
    var pop = document.createElement("div");
    pop.id = "parcelPop"; pop.className = "parcel-pop";
    pop.style.left = Math.max(12, pt.x - 120) + "px";
    pop.style.top = Math.max(12, pt.y - 118) + "px";
    var xa = GNHA.XA[GNHA.S.xa];
    pop.innerHTML = '<button type="button" class="pp-x" data-ppclose="1" aria-label="Đóng">×</button><b>' + esc(xa.moi) + '</b><span>Thửa đang chọn · ' + esc(GNHA.S.xa) + '</span>' +
      '<div class="pp-acts"><button type="button" data-dangban="1">ĐĂNG BÁN</button><button type="button" data-open3d="parcel">XEM 3D 360°</button><button type="button" data-share="1">CHIA SẺ</button></div>';
    mw.appendChild(pop);
  }

  function openZalo(kind) {
    var box = $("#infoBox");
    var title = kind === "kmz" ? "Tải file KMZ / SHP / file nền" : "Tải Quyết định phường/xã (PDF)";
    box.classList.add("sm");
    box.innerHTML = '<div class="mh"><h3>' + title + '</h3><button type="button" class="x" data-close="infoModal">×</button></div>' +
      '<div class="zalo-flow"><div class="zs"><b>Bước 1</b><span>Đăng nhập tài khoản Gnhà</span><a class="lx-btn o" href="https://gnha.vn/dang-nhap" target="_blank" rel="noopener">Đăng nhập Gnhà</a></div>' +
      '<div class="zs"><b>Bước 2</b><span>Vào nhóm Zalo Gnhà để tải trực tiếp qua nhóm</span><button type="button" class="lx-btn n" data-zalo-join="1">Vào nhóm Zalo Gnhà</button></div>' +
      '<p class="lx-note">File đúng phường/xã vừa tra được gửi trong nhóm Zalo Gnhà sau khi đăng nhập. Bản thiết kế chưa gắn link nhóm thật.</p></div>';
    $("#infoModal").classList.add("on");
  }

  function open3dFor(which) {
    var id = "kb";
    if (which === "lvs") id = "lvs";
    else if (window.GNHA && GNHA.S) {
      if (GNHA.S.xa === "ln") id = "ln";
      else if (GNHA.S.xa === "kb" || GNHA.S.xa === "hv") id = "kb";
    }
    showListing(id);
  }

  document.addEventListener("click", function (e) {
    var flow = e.target.closest(".flowbar [data-flow], .hdr [data-flow], [data-flow]");
    if (flow && flow.dataset.flow === "tin") {
      e.preventDefault(); e.stopImmediatePropagation();
      showListing(curId || "lvs");
      return;
    }
    if (flow && flow.dataset.flow === "bando") {
      hideListing();
    }
    var pick = e.target.closest("[data-pick]");
    if (pick) { showListing(pick.dataset.pick); return; }
    var op = e.target.closest("[data-open3d]");
    if (op) { open3dFor(op.dataset.open3d); return; }
    var z = e.target.closest("[data-zalo]");
    if (z) { openZalo(z.dataset.zalo); return; }
    var sv = e.target.closest("[data-svc]");
    if (sv) {
      svc = sv.dataset.svc;
      var wrap = sv.closest(".svc");
      if (wrap) { wrap.querySelector(".svc-body").innerHTML = svcBody(svc); $$("[data-svc]", wrap).forEach(function (b) { b.classList.toggle("on", b === sv); }); }
      return;
    }
    var sg = e.target.closest("[data-svcgo]");
    if (sg) { svc = sg.dataset.svcgo; showListing(curId); setTimeout(function () { var el = $("#lxBelow"); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 200); return; }
    var smp = e.target.closest("[data-sample]");
    if (smp) {
      var id = smp.dataset.sample;
      if (id === "lvs") { svc = "qh"; if (window.GNHA) { GNHA.S.view = "result"; } renderLvsPanel(); }
      else if (window.GNHA) GNHA.goXa(id, id === "ln" ? 2 : 3, true).then(function () { if (id !== "ln") GNHA.selectParcel(id, id === "hv" ? 43 : 3473); setTimeout(function () { injectPanel(); showPopup(); }, 400); });
      return;
    }
    var lm = e.target.closest("[data-lmode]");
    if (lm) { mode = lm.dataset.lmode; $$("[data-lmode]").forEach(function (b) { b.classList.toggle("on", b === lm); }); if (mode === "dang") { var el = $("#lxBelow"); if (el) el.scrollIntoView({ behavior: "smooth" }); } return; }
    var sp = e.target.closest("[data-v3='spin']");
    if (sp && $("#viewTin") && $("#viewTin").classList.contains("on")) { setSpin(!spinning); return; }
    var bd = e.target.closest("[data-v3='bound']");
    if (bd && $("#v3") && $("#viewTin").classList.contains("on")) { G3D.VS.bound = !G3D.VS.bound; bd.classList.toggle("on", G3D.VS.bound); drawHero(); return; }
    var ct = e.target.closest("[data-v3='contour']");
    if (ct && $("#viewTin") && $("#viewTin").classList.contains("on")) {
      if (G3D.VS.mode3d === "dem") G3D.VS.contour = !G3D.VS.contour; else G3D.VS.contourSat = !G3D.VS.contourSat;
      ct.classList.toggle("on"); drawHero(); return;
    }
    var m3 = e.target.closest("[data-m3]");
    if (m3 && $("#viewTin") && $("#viewTin").classList.contains("on")) {
      G3D.VS.mode3d = m3.dataset.m3;
      $$("[data-m3]").forEach(function (b) { b.classList.toggle("on", b === m3); });
      drawHero(); return;
    }
    var big = e.target.closest("[data-big]");
    if (big) {
      hideListing();
      if (big.dataset.big === "lvs") { G3D.setMode("bando"); renderLvsPanel(); }
      else if (window.GNHA) { G3D.setMode("bando"); var L = Ls(big.dataset.big); if (L && L.xa) GNHA.goXa(L.xa, 3, true).then(function () { if (L.kind === "thua") GNHA.selectParcel(L.xa, L.fid); }); }
      return;
    }
    if (e.target.closest("[data-ppclose]")) { var p = $("#parcelPop"); if (p) p.remove(); return; }
    if (e.target.closest("[data-dangban]")) { mode = "dang"; showListing(window.GNHA && GNHA.S.xa === "ln" ? "ln" : "kb"); return; }
    if (e.target.closest("[data-share]")) { if (navigator.clipboard) navigator.clipboard.writeText(location.href); if (window.GNHA) GNHA.toast("Đã sao chép liên kết thửa"); return; }
    if (e.target.closest("[data-zalo-join]")) { if (window.GNHA) GNHA.toast("Bản thiết kế: vào nhóm Zalo Gnhà để tải file qua nhóm."); return; }
  }, true);

  function renderLvsPanel() {
    hideListing();
    if (window.G3D) G3D.setMode("bando");
    var body = $("#panelBody"); if (!body) return;
    body.innerHTML = sampleBar() + '<button type="button" class="back" data-act="back">‹ Quay lại tra cứu</button><div class="rhead"><h2>Kết quả thông tin quy hoạch</h2><span class="badge o">Thửa 69 · Tờ 11</span></div>' +
      '<div class="addr"><div><span>2 cấp mới</span><b>1046/17 Trường Sa, phường Nhiêu Lộc, TP. Hồ Chí Minh</b></div><div><span>3 cấp cũ</span><b>453KA/42 Lê Văn Sỹ, Phường 12, Quận 3, TP. Hồ Chí Minh</b></div><div><span>Số tờ / thửa</span><b>Tờ 11, Thửa 69 · 48,99 m²</b></div></div>' +
      '<div class="lx-actions"><button type="button" class="lx-btn n" data-open3d="lvs">Quay 3D 360° thửa đất này</button><button type="button" class="lx-btn o" data-zalo="qd">Tải Quyết định phường/xã (PDF)</button></div>' +
      serviceBlock(svc) + logicBox();
    $("#panel").classList.remove("closed");
  }

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!$("#viewTin") || !$("#viewTin").classList.contains("on")) return;
    if (t.id === "lunR") { G3D.VS.lun = +t.value; $("#lunV").textContent = Math.round(G3D.VS.lun) + " cm"; drawHero(); }
    if (t.id === "nuocR") { G3D.VS.nuoc = +t.value; $("#nuocV").textContent = "+" + f(G3D.VS.nuoc, 1) + " m"; drawHero(); }
    if (t.id === "exag") { G3D.VS.exag = +t.value; $("#exagV").textContent = f(G3D.VS.exag, 1) + "×"; drawHero(); }
  });

  var obs = new MutationObserver(function () { injectPanel(); });
  function start() {
    var body = $("#panelBody");
    if (body) obs.observe(body, { childList: true });
    injectPanel();
    if (window.GNHA && GNHA.map) {
      GNHA.map.on("move zoom", function () { if ($("#parcelPop")) showPopup(); });
    }
    var h = location.hash || "";
    if (h.indexOf("#tin") === 0) {
      var id = h.indexOf("#tin/") === 0 ? h.slice(5) : "lvs";
      setTimeout(function () { showListing(id); }, 300);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 600); });
  else setTimeout(start, 600);

  // after parcel selection, popup
  document.addEventListener("click", function () { setTimeout(function () { injectPanel(); if (window.GNHA && GNHA.S && GNHA.S.sel != null && !($("#viewTin") && $("#viewTin").classList.contains("on"))) showPopup(); }, 350); });
  window.addEventListener("resize", function () { if ($("#viewTin") && $("#viewTin").classList.contains("on")) drawHero(); });
})();

/* ===== Bản đồ 34/63 tỉnh thiết kế riêng Gnhà + mục miễn phí nổi bật + 3D gốc trong kết quả thửa ===== */
(function () {
  var DG = null;
  function norm(s) {
    return String(s || "").toLowerCase().replace(/hoà/g, "hòa").replace(/thành phố\s+/g, "").replace(/\s+/g, " ").trim();
  }
  function loadDG() {
    if (DG) return Promise.resolve(DG);
    return fetch("./data/diagioi.json").then(function (r) { return r.json(); }).then(function (d) { DG = d; return d; });
  }
  function newOfOld(oldTen) {
    var o = norm(oldTen);
    if (o === "thừa thiên huế") o = "huế";
    for (var i = 0; i < DG.p34.length; i++) {
      var p = DG.p34[i];
      var sap = p.sap || "";
      if (norm(sap) === "không sáp nhập") { if (norm(p.ten) === o) return p; continue; }
      var parts = sap.split(",").map(norm);
      if (parts.indexOf(o) >= 0) return p;
    }
    for (var j = 0; j < DG.p34.length; j++) if (norm(DG.p34[j].ten) === o) return DG.p34[j];
    return null;
  }
  var PAL = ["#F97316", "#0F2744", "#F59E0B", "#0F766E", "#EA580C", "#1E3A5F", "#D97706", "#115E59", "#FB923C", "#334155"];
  function decorate() {
    var host = document.getElementById("viewNation");
    if (!host || !host.classList.contains("on") || !DG) return;
    var svg = host.querySelector("svg");
    if (!svg || svg.dataset.gnha === "1") return;
    var paths = Array.prototype.slice.call(svg.querySelectorAll("path.pv[data-ma]"));
    if (!paths.length) return;
    svg.dataset.gnha = "1";
    host.classList.add("gnha-nation");
    var moi = !!host.querySelector('[data-mode="moi"].on') || (window.GNHA && GNHA.S && GNHA.S.mode === "moi");
    var byMa = {};
    (moi ? DG.p34 : DG.p63).forEach(function (p) { byMa[p.ma] = p; });
    if (!svg.querySelector("#gnhaShadow")) {
      var defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      defs.innerHTML = '<filter id="gnhaShadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" flood-color="#0F2744" flood-opacity="0.28"/></filter>';
      svg.insertBefore(defs, svg.firstChild);
    }
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "gnha-labels");
    paths.forEach(function (path, idx) {
      var p = byMa[path.dataset.ma];
      if (!p) return;
      path.style.fill = PAL[idx % PAL.length];
      path.setAttribute("filter", "url(#gnhaShadow)");
      path.dataset.ktt = p.ktt || "";
      var np = moi ? p : newOfOld(p.ten);
      path.dataset.newname = np ? np.ten : p.ten;
      path.dataset.sap = np ? (np.sap || "") : "";
      path.dataset.oldname = moi ? "" : p.ten;
      var t = document.createElementNS("http://www.w3.org/2000/svg", "text");
      t.setAttribute("x", p.cx); t.setAttribute("y", p.cy);
      t.setAttribute("class", "gnha-lb");
      t.setAttribute("text-anchor", "middle");
      var line1 = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      line1.setAttribute("x", p.cx); line1.textContent = p.ten;
      t.appendChild(line1);
      var sub = "";
      if (moi) sub = (p.sap && norm(p.sap) !== "không sáp nhập") ? "cũ: " + p.sap : "không sáp nhập";
      else sub = np && norm(np.ten) !== norm(p.ten) ? "nay: " + np.ten : "giữ nguyên";
      var line2 = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
      line2.setAttribute("x", p.cx); line2.setAttribute("dy", "8"); line2.setAttribute("class", "sub");
      line2.textContent = sub.length > 34 ? sub.slice(0, 32) + "…" : sub;
      t.appendChild(line2);
      g.appendChild(t);
    });
    svg.appendChild(g);
    var side = host.querySelector(".sv-side");
    if (side && !side.querySelector(".gnha-names")) {
      var list = document.createElement("div");
      list.className = "gnha-names";
      var rows = (moi ? DG.p34 : DG.p63).slice().sort(function (a, b) { return a.ten.localeCompare(b.ten, "vi"); }).map(function (p) {
        if (moi) {
          var from = (p.sap && norm(p.sap) !== "không sáp nhập") ? p.sap : "Không sáp nhập";
          return "<tr><td><b>" + p.ten + "</b></td><td>" + from + "</td><td>" + (p.ktt || "") + "</td></tr>";
        }
        var np = newOfOld(p.ten);
        return "<tr><td><b>" + p.ten + "</b></td><td>" + (np ? np.ten : "—") + "</td><td>" + (p.ktt || "") + "</td></tr>";
      }).join("");
      list.innerHTML = "<h4>Tên tỉnh trước ↔ sau sáp nhập</h4><table><thead><tr><th>" + (moi ? "Tỉnh mới (34)" : "Tỉnh cũ (63)") + "</th><th>" + (moi ? "Gộp từ (63 cũ)" : "Nay thuộc (34 mới)") + "</th><th>KTT VN2000</th></tr></thead><tbody>" + rows + "</tbody></table>";
      side.appendChild(list);
    }
    if (!host.querySelector(".gnha-stamp")) {
      var st = document.createElement("div");
      st.className = "gnha-stamp";
      st.innerHTML = "<b>Gnhà</b> Bản đồ 34/63<small>Tên tỉnh trước ↔ sau sáp nhập · rê chuột để xem</small>";
      host.appendChild(st);
    }
    var tip = host.querySelector(".gnha-tip");
    if (!tip) { tip = document.createElement("div"); tip.className = "gnha-tip"; host.appendChild(tip); }
    svg.addEventListener("pointermove", function (e) {
      var path = e.target.closest && e.target.closest("path.pv[data-ma]");
      paths.forEach(function (x) { x.classList.toggle("gnha-hot", x === path); });
      if (!path) { tip.style.display = "none"; return; }
      var sap = path.dataset.sap || "";
      var merged = sap && norm(sap) !== "không sáp nhập" ? sap : "Không sáp nhập";
      tip.innerHTML = "<b>" + (path.dataset.newname || path.dataset.ten) + "</b> <span>tỉnh mới (34)</span>" +
        "<div>Gộp từ (63 cũ): <b>" + merged + "</b></div>" +
        (path.dataset.oldname ? "<div>Tỉnh cũ đang trỏ: <b>" + path.dataset.oldname + "</b></div>" : "") +
        "<div>Kinh tuyến trục VN2000: <b>" + (path.dataset.ktt || "—") + "</b></div>" +
        "<small>Bấm để đi sâu xuống xã / thửa</small>";
      var hr = host.getBoundingClientRect();
      tip.style.display = "block";
      var x = e.clientX - hr.left + 14, y = e.clientY - hr.top + 14;
      if (x + 250 > hr.width) x = e.clientX - hr.left - 260;
      if (y + 130 > hr.height) y = e.clientY - hr.top - 140;
      tip.style.left = x + "px"; tip.style.top = y + "px";
    });
    svg.addEventListener("pointerleave", function () { tip.style.display = "none"; paths.forEach(function (x) { x.classList.remove("gnha-hot"); }); });
  }
  function watchNation() {
    loadDG().then(function () {
      var host = document.getElementById("viewNation");
      if (!host) return;
      new MutationObserver(function () { decorate(); }).observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
      decorate();
    });
  }

  function featuredFree() {
    var body = document.querySelector("#freepanel .fp-body");
    if (!body || body.querySelector(".fp-featured")) return;
    var box = document.createElement("div");
    box.className = "fp-featured";
    box.innerHTML = '<div class="fp-item hot"><div class="ic2">🗺️</div><div class="tx"><b>Bản đồ 34/63 tỉnh thiết kế riêng của Gnhà</b><span>Hiện tên từng tỉnh trước và sau sáp nhập ngay trên bản đồ. Rê chuột vào tỉnh nào là thấy tỉnh mới ↔ gộp từ tỉnh cũ nào, kèm kinh tuyến trục VN2000.</span></div><button type="button" data-gfree="nation">Dùng ngay</button></div>' +
      '<div class="fp-item hot"><div class="ic2">🛰️</div><div class="tx"><b>Khối 3D 360° thửa đất · ảnh vệ tinh thật + DEM</b><span>Ngôi nhà 3D nằm trên ranh thửa, tự quay 360°, xem độ lún và mực nước dâng. Miễn phí trải nghiệm trên thửa mẫu.</span></div><button type="button" data-gfree="3d">Dùng ngay</button></div>';
    body.insertBefore(box, body.firstChild);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-gfree]");
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var fp = document.getElementById("freepanel"); if (fp) fp.classList.remove("on");
    var fb = document.getElementById("freebtn"); if (fb) fb.style.display = "";
    if (b.dataset.gfree === "nation") {
      var t1 = document.querySelector('.flowbar [data-flow="bando"]'); if (t1) t1.click();
      if (window.GNHA) { var lv = document.querySelector('[data-lv="1"]'); }
      var btn = document.querySelector('.zl button[data-lv="1"], [data-lv="1"]');
      if (btn) btn.click();
      setTimeout(decorate, 300);
    } else {
      var pick = document.querySelector('[data-pick="lvs"]');
      var tab = document.querySelector('.flowbar [data-flow="tin"]');
      if (tab) tab.click();
    }
  }, true);

  function mini3d() {
    var host = document.getElementById("svcHost");
    var panel = document.getElementById("panelBody");
    if (!panel || !window.G3D) return;
    var target = host || (panel.querySelector(".svc") ? panel : null);
    if (!target || panel.querySelector("#mini3d")) return;
    if (!panel.querySelector(".svc")) return;
    var id = "kb";
    if (panel.textContent.indexOf("Lê Văn Sỹ") >= 0) id = "lvs";
    else if (window.GNHA && GNHA.S && GNHA.S.xa === "ln") id = "ln";
    var box = document.createElement("div");
    box.id = "mini3d"; box.className = "mini3d";
    box.innerHTML = '<div class="mini3d-h"><span class="gnha3d">Gnhà 3D · 360°</span><b>Góc nhìn gốc của thửa đất</b><button type="button" data-open3d="' + id + '">Mở 3D lớn</button></div><canvas id="miniCv"></canvas><small>Ảnh vệ tinh thật + cao độ DEM · tự quay 360° · có ở mọi kết quả: quy hoạch, định giá, thuế, giá Nhà nước, xây dựng, ngăn chặn.</small>';
    var svc = panel.querySelector(".svc");
    svc.parentNode.insertBefore(box, svc);
    var L = G3D.list()[id];
    if (!L) return;
    var cv = box.querySelector("canvas");
    var yaw0 = G3D.VS.yaw, zoom0 = G3D.VS.zoom;
    function draw(yaw) {
      G3D.VS.yaw = yaw; G3D.VS.zoom = id === "lvs" ? 30 : 4.2; G3D.VS.bound = true; G3D.VS.mode3d = "sat";
      G3D.render(cv, L);
    }
    var yaw = -0.65;
    draw(yaw);
    if (!window.__miniSpin) window.__miniSpin = setInterval(function () {
      var c = document.getElementById("miniCv");
      if (!c || !c.offsetParent) return;
      var tin=document.getElementById("viewTin"); if (tin && tin.classList.contains("on")) return;
      yaw += 0.02; draw(yaw);
    }, 80);
    G3D.VS.yaw = yaw0; G3D.VS.zoom = zoom0;
  }

  function boot() {
    watchNation();
    setInterval(function () { featuredFree(); decorate(); mini3d(); }, 700);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

