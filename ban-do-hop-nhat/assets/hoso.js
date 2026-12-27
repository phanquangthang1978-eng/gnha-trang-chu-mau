
/* Hồ sơ kết quả khách nhận + tin đăng thương mại Gnhà */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function f(n, d) { if (n == null || isNaN(n)) return "—"; return Number(n).toLocaleString("vi-VN", { minimumFractionDigits: d == null ? 0 : d, maximumFractionDigits: d == null ? 1 : d }); }
  var SAT = { lvs: "./data/sat_levansy.jpg", kb: "./data/sat_khanhbinh.jpg", dl: "./data/sat_dalat.jpg", ln: "./data/sat_locninh.jpg" };
  var META = {
    lvs: { title: "Nhà phố hẻm 1046/17 Trường Sa, phường Nhiêu Lộc", moi: "1046/17 Trường Sa, phường Nhiêu Lộc, TP. Hồ Chí Minh", cu: "453KA/42 Lê Văn Sỹ, Phường 12, Quận 3, TP. Hồ Chí Minh", tothua: "Thửa 69, Tờ 11", area: "48,1 m² trên sổ · 48,99 m² đo số hóa", legal: "Sổ đỏ · nhà ở riêng lẻ cấp 2+3", price: "8,70 tỷ", priceNote: "Định giá Gnhà · ≈ 177,5 triệu/m²", qd: "Theo đồ án quy hoạch phân khu trên bản đồ quy hoạch Gnhà", type: "Nhà phố" },
    kb: { title: "Đất tại xã Khánh Bình, Cà Mau", moi: "Xã Khánh Bình, tỉnh Cà Mau", cu: "Xã Khánh Bình, huyện Trần Văn Thời, tỉnh Cà Mau", tothua: "Đang cập nhật số tờ, số thửa", area: null, legal: "Đất trồng cây lâu năm (CLN)", price: "Liên hệ", priceNote: "Định giá theo gói tra cứu Gnhà", qd: "1852/QĐ-UBND", type: "Đất" },
    dl: { title: "Đất đồi dốc tại Đà Lạt, Lâm Đồng", moi: "Phường Cam Ly – Đà Lạt, tỉnh Lâm Đồng", cu: "Xã Tà Nung, thành phố Đà Lạt, tỉnh Lâm Đồng", tothua: "Đang cập nhật số tờ, số thửa", area: null, legal: "Đang cập nhật", price: "Liên hệ", priceNote: "Định giá theo gói tra cứu Gnhà", qd: "Đang cập nhật", type: "Đất đồi" },
    ln: { title: "Đất ở nông thôn xã Lộc Ninh (cũ), Bạc Liêu", moi: "Xã Hồng Dân, tỉnh Cà Mau", cu: "Xã Lộc Ninh, huyện Hồng Dân, tỉnh Bạc Liêu", tothua: "Đang cập nhật số tờ, số thửa", area: null, legal: "Đất ở tại nông thôn (ONT)", price: "Liên hệ", priceNote: "Định giá theo gói tra cứu Gnhà", qd: "556/QĐ-UBND", type: "Đất ở" }
  };
  function Ls(id) { return window.G3D && G3D.list()[id]; }
  function currentListing() {
    var on = $(".lx-switch [data-pick].on");
    return on ? on.dataset.pick : "lvs";
  }
  function currentPanelId() {
    var pb = $("#panelBody");
    var t = pb ? pb.textContent : "";
    if (t.indexOf("Thửa 69") >= 0 || t.indexOf("Lê Văn Sỹ") >= 0 || t.indexOf("Trường Sa") >= 0) return "lvs";
    if (window.GNHA && GNHA.S) { if (GNHA.S.xa === "ln") return "ln"; if (GNHA.S.xa === "hv") return "hv"; }
    return "kb";
  }

  /* ---------- Hồ sơ ---------- */
  function snap3d(id) {
    var L = Ls(id); if (!L || !window.G3D) return SAT[id] || "";
    try {
      var cv = document.createElement("canvas"); cv.style.cssText = "position:fixed;left:-9999px;top:0;width:900px;height:520px"; document.body.appendChild(cv);
      var V = G3D.VS, save = { yaw: V.yaw, zoom: V.zoom, mode3d: V.mode3d, bound: V.bound };
      V.yaw = -0.65; V.zoom = id === "lvs" ? 30 : 4.2; V.mode3d = "sat"; V.bound = true;
      G3D.render(cv, L);
      var url = cv.toDataURL("image/jpeg", 0.86); cv.remove();
      V.yaw = save.yaw; V.zoom = save.zoom; V.mode3d = save.mode3d; V.bound = save.bound;
      return url;
    } catch (e) { return SAT[id] || ""; }
  }
  function sixLvs() {
    return '' +
    '<h3><span>1</span>Quy hoạch</h3>' +
    '<p class="hs-lead"><b>Đất ở không bị quy hoạch · 10,5% thuộc lộ giới hẻm 5 m.</b> Phần 43,84 m² (89,5%) an toàn, được xây 100% · phần 5,14 m² (10,5%) nằm trong lộ giới hẻm.</p>' +
    '<table class="hs-tb"><thead><tr><th>Loại</th><th>Chiều rộng</th><th>Chiều dài</th><th>Diện tích</th></tr></thead><tbody>' +
    '<tr><td>Không quy hoạch <small>An toàn · xây &amp; định giá 100%</small></td><td>3,53 m</td><td>12,41 m</td><td>43,84 m² (89,5%)</td></tr>' +
    '<tr><td>Bị quy hoạch <small>Lộ giới hẻm 5 m · giảm 35–40%</small></td><td>3,53 m</td><td>1,46 m</td><td>5,14 m² (10,5%)</td></tr></tbody></table>' +
    '<p class="hs-chips"><i>1 · Đất giao thông 0,69 m²</i><i>2 · Đất ở 43,75 m²</i><i>3 · Đất giao thông 4,46 m²</i></p>' +
    '<table class="hs-tb"><thead><tr><th colspan="4">Thông tin lộ giới và vị trí</th></tr></thead><tbody>' +
    '<tr><th>Vị trí</th><td>Hẻm</td><th>Hướng</th><td>Tây Bắc</td></tr>' +
    '<tr><th>Lộ giới</th><td>5 m</td><th>Hẻm hiện hữu</th><td>2,6 m</td></tr>' +
    '<tr><th>Hẻm nhỏ nhất</th><td>1,69 m</td><th>Hẻm lớn nhất</th><td>4,05 m</td></tr>' +
    '<tr><th>Cách đầu đường</th><td>36,98 m</td><th>Diện tích đo số hóa</th><td>48,99 m²</td></tr></tbody></table>' +

    '<h3><span>2</span>Định giá bất động sản</h3>' +
    '<div class="hs-big"><small>Tổng định giá = Giá trị đất + Giá trị xây dựng</small><b>8.698.318.174 đ</b><em>≈ 8,70 tỷ</em></div>' +
    '<div class="hs-cards"><div><small>Giá trị đất</small><b>8.171.818.174 đ</b><span>≈ 8,17 tỷ</span></div><div><small>Giá trị xây dựng</small><b>526.500.000 đ</b><span>Nhà ở riêng lẻ · sàn 90,1 m²</span></div>' +
    '<div class="ok"><small>Đất ở an toàn · 43,84 m²</small><b>≈ 7,61 tỷ</b><span>100% đơn giá thị trường</span></div><div class="warn"><small>Dính lộ giới hẻm · 5,14 m²</small><b>≈ 0,56 tỷ</b><span>Đã chiết khấu 35–40%</span></div></div>' +
    '<div class="hs-loan"><span>🏦 Hạn mức vay ngân hàng 70% × Tổng định giá</span><b>6.088.822.722 đ</b></div>' +
    '<p class="hs-note">Tham khảo chuẩn Chứng thư thẩm định giá · đơn giá đất ở ≈ 173,7 triệu/m².</p>' +

    '<h3><span>3</span>Giá khai thuế · thuế, lệ phí khi sang tên</h3>' +
    '<table class="hs-tb"><thead><tr><th>Khoản</th><th>Mức</th><th>Ví dụ trên giá khai 5,5 tỷ</th></tr></thead><tbody>' +
    '<tr><td>Thuế thu nhập cá nhân</td><td>2%</td><td>110.000.000 đ</td></tr><tr><td>Lệ phí trước bạ</td><td>0,5%</td><td>27.500.000 đ</td></tr>' +
    '<tr class="tot"><td>Tổng thuế &amp; lệ phí dự kiến</td><td>2,5%</td><td>137.500.000 đ</td></tr></tbody></table>' +
    '<p class="hs-warn">⚠️ <b>Cảnh báo chống khai hai giá:</b> khai giá công chứng thấp hơn giá giao dịch thật dễ bị truy thu thuế và phạt chậm nộp khi sang tên. Bên mua: dự trù sẵn thuế, phí · thống nhất giá khai với bên bán trước khi công chứng.</p>' +

    '<h3><span>4</span>Giá theo Bảng giá đất của Nhà nước · 4 vị trí</h3>' +
    '<div class="hs-cards"><div><small>Giá BĐS theo Bảng giá Nhà nước</small><b>2.584.888.564 đ</b><span>≈ 2,58 tỷ</span></div><div><small>Đơn giá đất ở · hẻm Trường Sa</small><b>~52,8 triệu/m²</b><span>Vị trí 1 (mặt tiền đường/hẻm chính)</span></div>' +
    '<div><small>So với giá thị trường phần đất (8,17 tỷ)</small><b>≈ 31,6%</b></div><div><small>Dùng để</small><b>Lệ phí trước bạ, cấp sổ, chuyển mục đích</b></div></div>' +
    '<table class="hs-tb"><thead><tr><th>Vị trí theo bảng giá đất</th><th>Áp dụng cho thửa</th><th>Đơn giá</th></tr></thead><tbody>' +
    '<tr><td>Vị trí 1</td><td>Hẻm Trường Sa – phần đất ở của thửa</td><td>~52,8 triệu/m²</td></tr>' +
    '<tr><td>Vị trí 2</td><td>Không áp dụng cho thửa này</td><td>—</td></tr>' +
    '<tr><td>Vị trí 3</td><td>Không áp dụng cho thửa này</td><td>—</td></tr>' +
    '<tr><td>Vị trí 4</td><td>Không áp dụng cho thửa này</td><td>—</td></tr></tbody></table>' +

    '<h3><span>5</span>Xây dựng · đối chiếu GPXD thực tế nhà lân cận</h3>' +
    '<div class="hs-cards"><div><small>Quy mô nhà lân cận được cấp phép</small><b>Trệt, 2 lầu, sân thượng</b></div><div><small>Tổng diện tích sàn ước tính</small><b>~153 – 175 m²</b></div>' +
    '<div><small>Mật độ xây dựng trên phần đất ở</small><b>100%</b></div><div><small>Ban công / khoảng lùi</small><b>Không ban công · không lùi</b></div>' +
    '<div><small>Nhà hiện hữu trên sổ</small><b>Cấp 2+3 · XD 44,5 m² · sàn 90,1 m²</b></div><div class="warn"><small>Phần lộ giới hẻm 5 m</small><b>Không xây kiên cố</b></div></div>' +
    '<p class="hs-note">Khu vực đối chiếu: hẻm 1046 Trường Sa / 453 Lê Văn Sỹ.</p>' +

    '<h3><span>6</span>Ngăn chặn · 3/3 chỉ tiêu sạch</h3>' +
    '<table class="hs-tb"><tbody><tr><td>Tranh chấp / khiếu kiện</td><td class="ok">✓ Không ghi nhận</td></tr><tr><td>Kê biên / ngăn chặn giao dịch</td><td class="ok">✓ Không ghi nhận</td></tr><tr><td>Phong tỏa / hạn chế chuyển nhượng</td><td class="ok">✓ Không ghi nhận</td></tr></tbody></table>' +
    '<p class="hs-note">Kiểm tra trước khi đặt cọc · áp dụng cho Thửa 69, Tờ 11.</p>';
  }
  function sixOther(L) {
    var rows = (L.parts || []).map(function (p) { return "<tr><td>" + esc(p.kh || "—") + "</td><td>" + esc(p.loai || "Đang cập nhật ký hiệu") + "</td><td>" + esc(!p.tt16 || p.tt16 === "Đang cập nhật ký hiệu" ? "Đang cập nhật ký hiệu" : p.tt16) + "</td><td>" + f(p.pct, 1) + "%</td></tr>"; }).join("");
    var pend = '<p class="hs-note">Kết quả chi tiết của mục này được chuyên viên Gnhà lập riêng cho thửa khi khách sử dụng gói dịch vụ.</p>';
    return '<h3><span>1</span>Quy hoạch</h3>' + (rows ? '<table class="hs-tb"><thead><tr><th>Ký hiệu</th><th>Loại đất quy hoạch</th><th>Mã TT16</th><th>Tỷ lệ</th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="hs-note">Đang cập nhật lớp quy hoạch cho điểm này.</p>') +
      '<h3><span>2</span>Định giá bất động sản</h3>' + pend +
      '<h3><span>3</span>Giá khai thuế · thuế TNCN 2% + lệ phí trước bạ 0,5%</h3>' + pend +
      '<h3><span>4</span>Giá theo Bảng giá đất của Nhà nước · 4 vị trí</h3>' + pend +
      '<h3><span>5</span>Xây dựng</h3>' + pend +
      '<h3><span>6</span>Ngăn chặn</h3>' + pend;
  }
  function dossierHtml(id) {
    var L = Ls(id) || {};
    var M = META[id] || META.kb;
    var st = L.stats || {};
    var low = (st.center || 0) < 20;
    var d = new Date();
    var ngay = ("0" + d.getDate()).slice(-2) + "/" + ("0" + (d.getMonth() + 1)).slice(-2) + "/" + d.getFullYear();
    var ma = "GNHA-KQ-" + id.toUpperCase() + "-" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2);
    var area = M.area || (L.area ? f(L.area, 2) + " m²" : "Đang cập nhật");
    var img3d = snap3d(id);
    var satImg = id === "lvs" ? "./data/qh_levansy_gnha.jpg" : (SAT[id] || "");
    return '<div class="mh noprint"><h3>Hồ sơ kết quả khách nhận</h3><div style="display:flex;gap:8px"><button type="button" class="btn btn-o" onclick="window.print()" style="height:36px">In / Lưu PDF</button><button type="button" class="x" data-close="reportModal">×</button></div></div>' +
    '<div class="hs"><div class="hs-head"><div class="hs-brand"><img src="./assets/logo.webp" alt="Gnhà"><div><b>CÔNG TY CỔ PHẦN GNHÀ</b><small>Nền tảng tra cứu &amp; kiểm tra pháp lý nhà đất có Luật sư đồng hành</small></div></div>' +
      '<div class="hs-meta"><div>Mã hồ sơ: <b>' + ma + '</b></div><div>Ngày lập: <b>' + ngay + '</b></div><div>Hotline: <b>1900 58 88 57</b></div></div></div>' +
      '<h1>HỒ SƠ KẾT QUẢ TRA CỨU BẤT ĐỘNG SẢN</h1><p class="hs-sub">Trọn bộ 6 thông tin khách nhận khi sử dụng dịch vụ + dữ liệu GIS Gnhà</p>' +
      '<h3 class="first"><span>A</span>Thông tin thửa đất</h3>' +
      '<table class="hs-tb"><tbody>' +
      '<tr><th>Bất động sản</th><td>' + esc(M.title) + '</td><th>Số tờ / số thửa</th><td>' + esc(M.tothua) + '</td></tr>' +
      '<tr><th>Địa chỉ 2 cấp mới</th><td>' + esc(M.moi) + '</td><th>Địa chỉ 3 cấp cũ</th><td>' + esc(M.cu) + '</td></tr>' +
      '<tr><th>Diện tích</th><td>' + esc(area) + '</td><th>Pháp lý / loại đất</th><td>' + esc(M.legal) + '</td></tr></tbody></table>' +
      '<h2>PHẦN I · TRỌN BỘ 6 THÔNG TIN KHÁCH NHẬN</h2>' +
      (id === "lvs" ? sixLvs() : sixOther(L)) +
      '<h2>PHẦN II · GIÁ TRỊ GIS MỚI CỦA GNHÀ</h2>' +
      '<h3><span>B</span>Địa giới, tọa độ, quyết định &amp; địa hình</h3>' +
      '<table class="hs-tb"><tbody>' +
      '<tr><th>Địa giới 2 cấp mới</th><td>' + esc(M.moi) + '</td></tr>' +
      '<tr><th>Địa giới 3 cấp cũ</th><td>' + esc(M.cu) + '</td></tr>' +
      '<tr><th>Tọa độ WGS84 (tâm)</th><td>' + (L.center ? L.center[1].toFixed(6) + ", " + L.center[0].toFixed(6) : "—") + '</td></tr>' +
      '<tr><th>Tọa độ VN2000 · Kinh tuyến trục ' + esc(L.kttTxt || "") + '</th><td>' + (L.vn2000 ? "X " + f(L.vn2000[0], 2) + " · Y " + f(L.vn2000[1], 2) : "—") + '</td></tr>' +
      '<tr><th>Số Quyết định đồ án</th><td>' + esc(M.qd) + '</td></tr>' +
      '<tr><th>Cao độ DEM SRTM 30 m tại tâm</th><td>' + f(st.center, 2) + ' m' + (st.inMin != null ? ' · trong thửa ' + f(st.inMin, 2) + ' – ' + f(st.inMax, 2) + ' m' : '') + '</td></tr>' +
      '<tr><th>Độ dốc tại tâm</th><td>' + f(st.centerSlopeDeg, 1) + '°</td></tr>' +
      '<tr><th>Cảnh báo ngập / địa hình</th><td>' + (low ? "Nền thấp (" + f(st.center, 2) + " m) · cần lưu ý ngập, triều cường; xem mô phỏng mực nước dâng trên khối 3D." : "Địa hình đồi cao (" + f(st.center, 0) + " m) · độ dốc lớn, lưu ý hướng dốc và thoát nước.") + ' DEM 30 m là cao độ tham khảo, không thay đo cốt nền thực địa.</td></tr>' +
      '</tbody></table>' +
      '<h3><span>C</span>Góc nhìn 3D địa hình thửa đất · ảnh vệ tinh thật + DEM</h3>' +
      '<div class="hs-imgs"><figure><img src="' + img3d + '" alt="Khối 3D 360° thửa đất"><figcaption>Khối 3D 360° Gnhà · ngôi nhà trên ranh thửa, ảnh vệ tinh thật phủ cao độ DEM</figcaption></figure>' +
      '<figure><img src="' + satImg + '" alt="Bản đồ quy hoạch"><figcaption>' + (id === "lvs" ? "Bản đồ quy hoạch Gnhà · thửa 69, tờ 11" : "Ảnh vệ tinh khu vực thửa") + '</figcaption></figure></div>' +
      '<h2>PHẦN III · BẢNG GIÁ DỊCH VỤ GNHÀ</h2>' +
      '<div class="hs-pk"><div><small>Gói Tự kiểm tra 1 thông tin</small><b>99.000 đ</b><span>Khách tự tra, tự kiểm tra kết quả.</span></div>' +
      '<div><small>Gói Chuyên Gia Tư vấn 1 thông tin</small><b>1.000.000 đ</b><span>Chuyên gia kiểm tra 1 thông tin và tư vấn 1-1.</span></div>' +
      '<div class="hot"><i>Sử dụng nhiều nhất</i><small>Gói Chuyên Gia Tư vấn Trọn gói 6 thông tin</small><b>3.000.000 đ</b><span>Trọn bộ 6 thông tin, chuyên gia đồng hành.</span></div>' +
      '<div><small>Luật sư tư vấn</small><b>6.000.000 đ</b><span>Luật sư kiểm tra, trả kết quả bản giấy/scan trong 2 giờ.</span></div></div>' +
      '<div class="hs-sign"><div><small>Người lập hồ sơ</small><b>Chuyên viên Gnhà</b></div><div class="stamp">GNHA<br>ĐÃ KIỂM TRA</div><div><small>Xác nhận</small><b>Công ty Cổ phần Gnhà</b></div></div>' +
      '<p class="hs-foot">Căn cứ: Luật Đất đai số 31/2024/QH15 &amp; Thông tư 16/2025/TT-BXD. Hồ sơ hỗ trợ tra cứu, không thay văn bản của cơ quan nhà nước có thẩm quyền. Nguồn: Kho dữ liệu quy hoạch Gnhà · 180 Điện Biên Phủ, P. Xuân Hòa, TP.HCM · gnha.vn</p>' +
    '</div>';
  }
  function openDossier(id) {
    var go = function () {
      $("#reportBox").innerHTML = dossierHtml(id);
      $("#reportModal").classList.add("on");
      $("#reportModal").scrollTop = 0;
    };
    if (window.G3D && G3D.load) G3D.load().then(go, go); else go();
  }
  window.GNHA_HOSO = { open: openDossier, html: dossierHtml };

  var BTN = '<button type="button" class="lx-btn hs-btn" data-hoso="1">📄 Xuất file Hồ sơ kết quả khách nhận (PDF / In)</button>';
  function injectButtons() {
    var pb = $("#panelBody");
    if (pb && pb.querySelector(".svc") && !pb.querySelector("[data-hoso]")) {
      var w = document.createElement("div"); w.className = "lx-actions hs-act"; w.innerHTML = BTN;
      var svc = pb.querySelector(".svc"); svc.parentNode.insertBefore(w, svc);
    }
    $$(".lx-below .lx-actions").forEach(function (a) {
      if (!a.querySelector("[data-hoso]") && a.querySelector("[data-report2]")) a.insertAdjacentHTML("beforeend", BTN);
    });
    var rp = $("#reportBox .mh");
    if (rp && !rp.querySelector("[data-hoso]") && !$("#reportBox .hs")) rp.insertAdjacentHTML("afterbegin", '<button type="button" class="btn btn-o hs-btn" data-hoso="report" style="height:36px">📄 Hồ sơ kết quả khách nhận (PDF / In)</button>');
  }

  /* ---------- Tin đăng thương mại ---------- */
  function polishListing() {
    var page = $(".lx-page"); if (!page) return;
    var id = currentListing(); var M = META[id] || META.kb;
    var sw = $(".lx-switch > span", page); if (sw && sw.textContent !== "Tin đăng") sw.textContent = "Tin đăng";
    var side = $(".lx-side", page);
    if (side && !side.querySelector(".td-head")) {
      var head = document.createElement("div"); head.className = "td-head";
      head.innerHTML = '<div class="td-tags"><span class="o">' + esc(M.type) + '</span><span>✓ Đã kiểm tra quy hoạch</span><span>Gnhà 3D</span></div>' +
        '<h2>' + esc(M.title) + '</h2><p class="td-addr">📍 ' + esc(M.moi) + '</p>' +
        '<div class="td-price"><b>' + esc(M.price) + '</b><span>' + esc(M.priceNote) + '</span></div>' +
        '<div class="td-specs"><div><small>Diện tích</small><b>' + esc(M.area || (Ls(id) && Ls(id).area ? f(Ls(id).area, 2) + " m²" : "—")) + '</b></div><div><small>Pháp lý</small><b>' + esc(M.legal) + '</b></div><div><small>Số tờ / thửa</small><b>' + esc(M.tothua) + '</b></div></div>' +
        '<div class="td-cta"><a class="c1" href="tel:1900588857">📞 Gọi 1900 58 88 57</a><a class="c2" href="https://zalo.me/0901627939" target="_blank" rel="noopener">💬 Nhắn Zalo</a><button type="button" class="c3" data-book="1">📅 Đặt lịch xem nhà</button></div>';
      side.insertBefore(head, side.firstChild);
      var card = side.querySelector(".lx-card h4"); if (card) card.textContent = "Thông tin chi tiết & dữ liệu GIS";
    }
    if (side) {
      var h = side.querySelector(".td-head h2"); if (h && h.textContent !== M.title) { side.querySelector(".td-head").remove(); return; }
      $$(".lx-kv", side).forEach(function (kv) {
        var s = kv.querySelector("span"), b = kv.querySelector("b"); if (!s || !b) return;
        if (id === "lvs" && s.textContent.indexOf("Địa chỉ 2 cấp mới") === 0) b.textContent = M.moi;
        if (id === "lvs" && s.textContent.indexOf("Địa chỉ 3 cấp cũ") === 0) b.textContent = M.cu;
      });
      var ph = side.querySelector(".lx-photos");
      if (ph && !ph.dataset.real) {
        ph.dataset.real = "1";
        var src = SAT[id];
        var pos = [["50% 50%", "1"], ["30% 40%", "2.2"], ["70% 65%", "2.2"]];
        $$("div", ph).forEach(function (d, i) { d.style.background = "url('" + src + "') " + pos[i][0] + "/cover"; d.style.backgroundSize = (pos[i][1] === "1" ? "cover" : "220%"); });
        var labels = id === "lvs" ? ["Ảnh vệ tinh", "Bản đồ quy hoạch", "Khu vực xung quanh"] : ["Ảnh vệ tinh", "Hiện trạng khu đất", "Đường vào / xung quanh"];
        $$("span", ph).forEach(function (s, i) { s.textContent = labels[i]; });
        if (id === "lvs" && ph.children[1]) { ph.children[1].style.backgroundImage = "url('./data/qh_levansy_gnha.jpg')"; ph.children[1].style.backgroundSize = "cover"; }
        var cap = ph.parentNode.querySelector("h4"); if (cap) cap.textContent = "Hình ảnh bất động sản";
        var note = ph.parentNode.querySelector(".lx-note"); if (note) note.remove();
      }
      var six = side.querySelector(".lx-six");
      if (six && !side.querySelector("[data-hoso]")) six.parentNode.insertAdjacentHTML("beforeend", '<div class="lx-actions" style="margin-top:8px">' + BTN + '</div>');
    }
    var photo = $(".lx-photo", page);
    if (photo && !photo.dataset.real) { photo.dataset.real = "1"; photo.querySelector(".ph").style.background = "url('" + (id === "lvs" ? "./data/qh_levansy_gnha.jpg" : SAT[id]) + "') center/cover"; photo.querySelector("b").textContent = id === "lvs" ? "Bản đồ quy hoạch" : "Ảnh vệ tinh"; photo.querySelector("small").textContent = "Gnhà"; }
    var below = $(".lx-below", page);
    if (below && !below.dataset.pol) {
      below.dataset.pol = "1";
      $$("h3", below).forEach(function (x) {
        if (x.textContent.indexOf("Danh sách tin đăng mẫu") === 0) x.textContent = "Tin đăng khác";
        if (x.textContent.indexOf("thửa mẫu") >= 0) x.textContent = "Kết quả 6 dịch vụ Gnhà của thửa đất";
      });
      $$(".lx-note", below).forEach(function (n) { if (n.textContent.indexOf("minh họa") >= 0 || n.textContent.indexOf("số giả") >= 0) n.remove(); });
      if (id === "lvs") $$("*", below).forEach(function (n) { if (n.children.length === 0) { n.textContent = n.textContent.replace("453KA/42 Đ. Lê Văn Sỹ, phường Nhiêu Lộc", "1046/17 Trường Sa, phường Nhiêu Lộc").replace("453KA/42 Lê Văn Sỹ, Phường 12", "453KA/42 Lê Văn Sỹ, Phường 12"); } });
      below.insertAdjacentHTML("beforeend", '<p class="td-foot">Tin đăng minh họa trên dữ liệu GIS thật của Gnhà.</p>');
    }
  }

  /* ---------- Bản đồ: thửa Lê Văn Sỹ hiện bản đồ quy hoạch Gnhà ---------- */
  var lvsMap = false;
  function mapOverlay() {
    var map = $("#map"); if (!map) return;
    var host = map.parentNode;
    var ov = $("#lvsMapOv");
    var tin = $("#viewTin"); var tinOn = tin && tin.classList.contains("on");
    if (lvsMap && !tinOn) {
      if (!ov) {
        ov = document.createElement("div"); ov.id = "lvsMapOv";
        ov.innerHTML = '<img src="./data/qh_levansy_clean.jpg" alt="Bản đồ quy hoạch Gnhà · Thửa 69, Tờ 11">' +
          '<div class="lvs-tag">Bản đồ quy hoạch Gnhà · Thửa 69, Tờ 11</div>';
        host.appendChild(ov);
      }
      ov.style.display = "block";
      var pp = $("#parcelPop"); if (pp) pp.style.display = "none";
    } else { if (ov) ov.style.display = "none"; var pp2 = $("#parcelPop"); if (pp2 && pp2.style.display === "none") pp2.style.display = ""; }
  }
  document.addEventListener("click", function (e) {
    var hs = e.target.closest("[data-hoso]");
    if (hs) {
      e.preventDefault(); e.stopImmediatePropagation();
      var id;
      if (hs.dataset.hoso === "report") id = currentPanelId();
      else if ($("#viewTin") && $("#viewTin").classList.contains("on")) id = currentListing();
      else id = currentPanelId();
      if (id === "hv") id = "kb";
      openDossier(id); return;
    }
    var bk = e.target.closest("[data-book]");
    if (bk) {
      e.preventDefault();
      var box = $("#infoBox");
      if (box) { box.innerHTML = '<div class="mh"><h3>Đặt lịch xem nhà</h3><button type="button" class="x" data-close="infoModal">×</button></div><p>Gọi hotline <b>1900 58 88 57</b> hoặc nhắn Zalo <b>090.162.7939</b> để chọn giờ xem nhà. Chuyên viên Gnhà xác nhận lịch trong giờ làm việc.</p><div class="td-cta"><a class="c1" href="tel:1900588857">📞 Gọi ngay</a><a class="c2" href="https://zalo.me/0901627939" target="_blank" rel="noopener">💬 Nhắn Zalo</a></div>'; $("#infoModal").classList.add("on"); }
      return;
    }
    var smp = e.target.closest("[data-sample]");
    if (smp) { lvsMap = smp.dataset.sample === "lvs"; setTimeout(mapOverlay, 50); }
    else if (e.target.closest("[data-big],[data-lv],[data-prov],.leaflet-interactive,#map")) { if (!e.target.closest("#lvsMapOv")) { lvsMap = false; setTimeout(mapOverlay, 50); } }
    if (e.target.closest("[data-flow]")) setTimeout(mapOverlay, 80);
  }, true);

  function boot() {
    setInterval(function () { injectButtons(); polishListing(); mapOverlay(); var d = $(".draft"); if (d) d.style.display = "none"; }, 600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
