/* Gnhà · Bản đồ hợp nhất 28/12 · Khung bán hàng tách dứt khoát 3 phễu (Gnhà tự viết 100%) */
(function () {
  "use strict";
  var ZALO = "https://zalo.me/g/unnppt225";
  var HN = window.HN = window.HN || {};
  HN.ZALO = ZALO;
  HN.maps = HN.maps || [];
  if (window.L && L.Map && L.Map.addInitHook) L.Map.addInitHook(function () { HN.maps.push(this); });
  HN.mainMap = function () { for (var i = 0; i < HN.maps.length; i++) { var c = HN.maps[i].getContainer && HN.maps[i].getContainer(); if (c && c.id === "map") return HN.maps[i]; } return null; };
  HN.GT_PAGE = "../bo-gia-tri-mien-phi-gnha.html?v=20261228-03";
  HN.goiHtml = function (ctx) {
    return '<div class="hn-goi' + (ctx ? " hn-goi-" + ctx : "") + '">' +
      '<div class="hn-goi-h"><span class="hn-kick">PHỄU 1 · GÓI TRA CỨU BỘ CÔNG CỤ</span><b>Mở khóa 6 thông tin pháp lý của thửa đất</b>' +
      '<small>Gói Tra cứu dùng để xem đầy đủ kết quả Bộ công cụ — tách riêng, không phải Gói Hội viên Môi giới.</small></div>' +
      '<div class="hn-goi-g">' +
      '<div class="hn-t"><small>TRA LẺ</small><b>99.000 đ</b><span>/ lượt · mở 1 thông tin</span></div>' +
      '<div class="hn-t hn-t-main"><em>Chủ lực · Tiết kiệm nhất</em><small>GÓI TRA CỨU THÁNG / QUÝ / NĂM</small><ul>' +
      '<li><span>1 tháng · 10 lượt</span><b>300.000 đ</b></li>' +
      '<li class="pop"><span>3 tháng · 36 lượt <i>Phổ biến</i></span><b>750.000 đ</b></li>' +
      '<li><span>6 tháng · 90 lượt</span><b>1.200.000 đ</b></li>' +
      '<li class="best"><span>12 tháng · 240 lượt <i>Tiết kiệm nhất</i></span><b>1.500.000 đ</b></li></ul>' +
      '<a class="hn-pick" href="../index.html#goi-tra-cuu">Chọn gói Tháng / Quý / Năm ›</a></div>' +
      '<div class="hn-t"><small>CHUYÊN GIA 1–1</small><b>1.000.000 đ</b><span>1 thông tin có chuyên gia giải thích</span></div>' +
      '<div class="hn-t hn-t-full"><small>KIỂM TRA BĐS TRỌN GÓI · CÓ LUẬT SƯ GNHÀ</small><b>3.000.000 đ</b><span>Trọn 6 thông tin: Quy hoạch · Định giá · Giá khai thuế · Giá Nhà nước · Xây dựng · Ngăn chặn</span>' +
      '<a class="hn-pick" href="../dich-vu-kiem-tra-bds-tron-goi.html?v=20261228-03">Xem dịch vụ Trọn gói ›</a></div>' +
      '</div>' +
      '<div class="hn-goi-l"><button type="button" data-hn-video="1">🎬 Video hướng dẫn cách tra cứu (60 giây)</button><button type="button" data-hn-mau="1">📄 Minh họa mẫu 6 kết quả nhận được</button></div></div>';
  };
  HN.hoiVienHtml = function () {
    return '<div class="hn-hv"><span class="hn-kick">PHỄU 2 · DÀNH RIÊNG CHO MÔI GIỚI</span>' +
      '<div class="hn-hv-r"><div><b>Gói Hội viên Môi giới Gnhà</b><p>Website tên miền riêng mang thương hiệu của anh/chị · trọn quyền lợi trong gói · <b>Tin đăng BĐS 3D quay 360° đầy đủ thông tin</b> gắn đúng thửa thật.</p>' +
      '<small>Không phải gói mua nhiều lượt tra cứu — lượt tra cứu nằm ở Gói Tra cứu.</small></div>' +
      '<div class="hn-hv-p"><b>1.990.000 đ</b><span>/ năm</span><a href="../dich-vu-hoi-vien-moi-gioi.html?v=20261228-03">Xem Gói Hội viên ›</a></div></div></div>';
  };
  HN.gocNhinHtml = function () {
    return '<div class="hn-goc"><div class="hn-goc-h">⚖️ Góc nhìn Pháp lý Gnhà</div>' +
      '<p>Thửa 69, Tờ 11 (1046/17 Trường Sa) có <b>5,14 m² (10,5%)</b> nằm trong lộ giới hẻm 5 m. Phần này thường <b>không được xây kiên cố</b>, có thể bị trừ khi định giá vay vốn và dễ phát sinh tranh cãi giá khi đặt cọc.</p>' +
      '<p>Trước khi đặt cọc, công chứng hay nộp hồ sơ vay, nên kiểm tra đủ 6 thông tin hoặc nhờ Luật sư Gnhà rà soát hồ sơ.</p>' +
      '<div class="hn-goc-b"><a class="o" href="../dich-vu-kiem-tra-bds-tron-goi.html?v=20261228-03">Kiểm tra BĐS Trọn gói 6 thông tin · 3.000.000 đ</a>' +
      '<a href="../dich-vu-mua-ban-an-toan.html?v=20261228-03">Nhờ Luật sư Gnhà rà soát trước khi đặt cọc</a></div></div>';
  };
  HN.canCuHtml = function () {
    return '<div class="hn-law"><b>Căn cứ pháp lý</b><ol>' +
      '<li>Quyết định 05/2007/QĐ-BTNMT (hệ tọa độ quốc gia VN-2000)</li>' +
      '<li>Nghị quyết sắp xếp đơn vị hành chính năm 2025 (34 tỉnh, chính quyền 2 cấp)</li>' +
      '<li>Luật Đất đai số 31/2024/QH15</li>' +
      '<li>Thông tư 16/2025/TT-BXD (ký hiệu bản đồ quy hoạch)</li>' +
      '<li>Nghị định 10/2022/NĐ-CP (lệ phí trước bạ)</li></ol>' +
      '<p class="hn-mien">Miễn trừ trách nhiệm: Dữ liệu trên Gnhà chỉ mang tính tham khảo ban đầu, không thay thế xác nhận của cơ quan Nhà nước có thẩm quyền. Trước khi đặt cọc, công chứng hay vay vốn, khuyến nghị xác minh bằng dịch vụ Kiểm tra BĐS Trọn gói có Luật sư Gnhà.</p></div>';
  };
})();
