/* v6 · Hành trình tra cứu thửa — chép theo app Gnhà thật (video anh Thắng gửi 30/12), thêm 1 phần: thửa 3D + độ lún, độ ngập, độ cao */
(function () {
  "use strict";
  var P = new URLSearchParams(location.search);
  if (P.get("free") === "1") return; // Bộ giá trị: lối vào riêng
  var SAMPLE = { q: "1046/17 Trường Sa", addr: "1046/17 Trường Sa, Phường Nhiêu Lộc, Hồ Chí Minh", thua: "69", to: "11", dt: "48,99 m²",
    keys: ["1046", "truong sa", "trường sa", "thua 69", "thửa 69", "nhiêu lộc", "nhieu loc"] };
  function isSample(q) { q = (q || "").toLowerCase(); return SAMPLE.keys.some(function (k) { return q.indexOf(k) >= 0; }); }
  var svgSearch = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var svgPin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  var STAR = "∗∗∗∗∗∗∗∗∗∗";
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Màn tìm kiếm: «Thông tin quy hoạch» ---------- */
  var S = document.createElement("div");
  S.id = "htSearch";
  S.innerHTML =
    '<div class="ga-mapbg" aria-hidden="true"></div>' +
    '<div class="ga-topsearch"><span class="pin">' + svgPin + '</span><span class="ph">Bạn muốn tìm kiếm điều gì...</span><span class="tg" aria-hidden="true"></span></div>' +
    '<section class="ga-sheet" aria-label="Thông tin quy hoạch">' +
      '<div class="ga-grab"><span></span></div>' +
      '<h1 class="ga-title">Thông tin quy hoạch</h1>' +
      '<div class="ga-tabs" role="tablist">' +
        '<button type="button" role="tab" data-tab="anh">Hình ảnh</button>' +
        '<button type="button" role="tab" data-tab="dc" class="on" aria-selected="true">Địa chỉ</button>' +
        '<button type="button" role="tab" data-tab="st">Số thửa đất</button>' +
        '<button type="button" role="tab" data-tab="td">Tọa độ</button>' +
      '</div>' +
      '<div class="ga-pane" data-pane="anh" hidden>' +
        '<p class="ga-stephint" hidden>Chụp hoặc tải ảnh trang 1 và trang 2 của sổ để Gnhà tìm đúng thửa.</p>' +
        '<div class="ga-upload"><div class="ga-so"><b>Mặt ngoài sổ</b><i></i><i></i><i></i></div><p>Tải ảnh sổ để tìm thửa</p></div>' +
      '</div>' +
      '<div class="ga-pane" data-pane="dc">' +
        '<form class="ga-in" id="gaDcForm" role="search">' + svgSearch + '<input type="text" id="gaDc" autocomplete="off" placeholder="Bạn muốn tìm kiếm điều gì..." aria-label="Bạn muốn tìm kiếm điều gì"></form>' +
        '<div class="ga-two"><button type="button" class="ga-obtn" data-go="dc">Tìm theo<br>Địa chỉ cũ / mới</button><button type="button" class="ga-obtn" data-go="st">Tìm theo<br>Số tờ, số thửa</button></div>' +
        '<div class="ga-sugg" id="gaSugg" hidden></div>' +
        '<p class="ga-stephint" hidden>Gõ số nhà và tên đường, ví dụ «1046/17 Trường Sa», rồi chọn thửa trong danh sách gợi ý.</p>' +
        '<p class="ga-empty" id="gaEmpty">Vui lòng nhập nội dung tìm kiếm.</p>' +
        '<p class="ga-msg" id="gaMsg" hidden></p>' +
      '</div>' +
      '<div class="ga-pane" data-pane="st" hidden>' +
        '<label class="ga-lb">Tỉnh / Thành phố</label><select class="ga-sel"><option>TP. Hồ Chí Minh</option></select>' +
        '<label class="ga-lb">Quận / Huyện</label><select class="ga-sel"><option>Quận 3 (cũ)</option></select>' +
        '<label class="ga-lb">Phường / Xã</label><select class="ga-sel"><option>Phường Nhiêu Lộc</option></select>' +
        '<div class="ga-tt"><div><label class="ga-lb">Số thửa</label><input class="ga-sel" id="gaThua" inputmode="numeric" placeholder="VD: 69"></div>' +
          '<button type="button" class="ga-swap" aria-label="Đổi chỗ số thửa và số tờ">⇆</button>' +
          '<div><label class="ga-lb">Số tờ</label><input class="ga-sel" id="gaTo" inputmode="numeric" placeholder="VD: 11"></div></div>' +
        '<p class="ga-stephint" hidden>Số thửa và số tờ ghi ở trang 1 của sổ. Không biết số tờ, số thửa? Dùng thẻ Hình ảnh để tải ảnh sổ.</p>' +
        '<button type="button" class="ga-big" data-go="stfind">Tìm kiếm</button>' +
        '<p class="ga-msg" id="gaMsg2" hidden></p>' +
      '</div>' +
      '<div class="ga-pane" data-pane="td" hidden>' +
        '<p class="ga-note">Lưu ý: Sử dụng hệ tọa độ Quốc gia VN2000 để tìm kiếm</p>' +
        '<p class="ga-stephint" hidden>Nhập đủ 3 điểm góc thửa, mỗi điểm có X (7 chữ số) và Y (6 chữ số) theo VN2000 trên sổ.</p>' +
        '<table class="ga-tbl"><thead><tr><th>#</th><th>Tọa độ X</th><th>Tọa độ Y</th></tr></thead><tbody>' +
          '<tr><td>1</td><td><input placeholder="VD: 11..."></td><td><input placeholder="VD: 11..."></td></tr>' +
          '<tr><td>2</td><td><input placeholder="VD: 11..."></td><td><input placeholder="VD: 11..."></td></tr>' +
          '<tr><td>3</td><td><input placeholder="VD: 11..."></td><td><input placeholder="VD: 11..."></td></tr></tbody></table>' +
        '<button type="button" class="ga-big" data-go="tdfind">Tìm kiếm</button>' +
        '<p class="ga-msg" id="gaMsg3" hidden></p>' +
      '</div>' +
    '</section>' +
    '<nav class="ga-nav" aria-label="Thanh điều hướng"><a href="../trang-chu-v6.html"><span>⌂</span>Trang chủ</a><a href="./v6.html" class="on"><span>⌖</span>Thông tin quy hoạch</a><a href="./v6.html?free=1"><span>🎁</span>Bộ giá trị</a></nav>';

  /* ---------- Màn kết quả ---------- */
  function kv(k, v, lock, val) { return '<div class="ga-kv"><span>' + k + '</span><b' + (lock ? ' class="lk" data-lk="' + esc(val || "Chưa có dữ liệu") + '"' : '') + '>' + v + '</b></div>'; }
  function banner(sub) {
    return '<button type="button" class="ga-banner" data-buy><span class="bag" aria-hidden="true">🛍</span><span><b>THANH TOÁN NGAY</b><strong>99,000 VNĐ</strong><small>' + sub + '</small></span><i>›</i></button>';
  }
  function upsell() {
    return '<div class="ga-up">' +
      '<button type="button" class="ga-upc vip1" data-buy><small>THANH TOÁN</small><b>1,000,000<span>đ</span></b><em>MUA NGAY</em><span class="nm">Gói chuyên sâu</span></button>' +
      '<button type="button" class="ga-upc vip2" data-buy><small>THANH TOÁN VIP</small><b>3,000,000<span>đ</span></b><em>MUA NGAY</em><span class="nm">Gói chuyên gia</span></button></div>' +
      '<p class="ga-more">Xem thông tin các gói</p>';
  }
  function shareRow() { return '<div class="ga-share"><button type="button">⌯ Chia sẻ</button><a href="tel:1900588857">☏ Liên hệ</a></div>'; }
  var V = document.createElement("div");
  V.id = "htView"; V.hidden = true;
  V.innerHTML =
    '<div class="ga-topsearch res"><button type="button" class="bk" id="gaBack" aria-label="Quay lại">‹</button><span class="pin">' + svgPin + '</span><input type="text" id="gaResQ" placeholder="Bạn muốn tìm kiếm điều gì..." aria-label="Tìm thửa khác"><span class="tg" aria-hidden="true"></span></div>' +
    /* 30/12 07:22: khung 3D + độ lún/ngập/cao chuyển vào mục 1 của Kết quả kiểm tra */
    '<section class="ga-kq" id="gaKq" aria-label="Kết quả kiểm tra">' +
      '<button type="button" class="ga-grab" id="gaKqGrab" aria-label="Kéo lên hoặc thu gọn kết quả"><span></span></button>' +
      '<div class="ga-kqh"><button type="button" class="bk" id="gaBack2" aria-label="Quay lại tìm kiếm">‹</button><h2>Kết quả kiểm tra</h2></div>' +
      '<div class="ga-body" id="gaBody">' +
        '<p class="ga-disc">Kết quả chúng tôi cung cấp dựa trên dữ liệu quý khách hàng đã nhập, nếu có sai sót, vui lòng liên hệ đến bộ phận chăm sóc khách hàng để được hỗ trợ theo<br>Hotline: <a href="tel:1900588857">1900.588.857</a></p>' +
        '<div class="ga-sec s1"><span class="num">1</span><span>THÔNG TIN BẤT ĐỘNG SẢN<br><small>(Do khách hàng cung cấp)</small></span><i>▴</i></div>' +
        '<div class="ga-s1new" id="gaS1New" aria-label="Thửa đất 3D và độ lún, độ ngập, độ cao">' +
          '<div class="ga-s1hd"><b>Hình 3D thửa đất</b><span class="tag">3D</span></div>' +
          '<div class="ga-s1view" id="gaS1View"><p class="ga-s1load">Đang tải hình 3D của thửa…</p></div>' +
          '<div class="ga-s1m"><div><small>Độ lún</small><b>Chưa có dữ liệu</b></div><div><small>Độ ngập</small><b>Chưa có dữ liệu</b></div><div><small>Độ cao</small><b>Chưa có dữ liệu</b></div></div>' +
          '<div class="ga-s1f">' + kv("Diện tích", SAMPLE.dt) + '</div>' +
        '</div>' +
        '<h3 class="ga-h3">1.1 Thông tin vị trí bất động sản</h3>' +
        kv("Địa chỉ", SAMPLE.addr) + kv("Tỉnh thành", "Hồ Chí Minh") + kv("Quận/huyện", "—") + kv("Phường/xã", "Phường Nhiêu Lộc") +
        kv("Số tờ", SAMPLE.to) + kv("Số thửa", SAMPLE.thua) + kv("Vị trí BĐS", "—") +
        '<h3 class="ga-h3">1.2 Thông tin xây dựng bất động sản</h3>' +
        kv("Số lầu", "—") + kv("Diện tích", SAMPLE.dt) + kv("Chất lượng", "—") + kv("Thời gian", "—") +
        shareRow() +
        '<div class="ga-sec s2" data-buy><span class="num">2</span><span>THÔNG TIN QUY<br>HOẠCH</span><i>🔒</i></div>' +
        '<h3 class="ga-h3">2.1 Thông tin quy hoạch chi tiết sử dụng đất</h3>' +
        '<h4 class="ga-h4">2.2.1 Chức năng sử dụng đất</h4>' +
        kv("Đất giao thông", STAR, true, "Lộ giới hẻm 5,14 m²") + kv("Đất ở", STAR, true, "43,84 m²") +
        '<h4 class="ga-h4">2.2.2 Thông tin diện tích quy hoạch</h4>' +
        '<table class="ga-qh"><thead><tr><th></th><th>Chiều<br>ngang</th><th>Chiều dài</th><th>Diện tích (m²)</th></tr></thead><tbody>' +
          '<tr><td>Diện tích không bị quy hoạch</td><td class="lk" data-lk="3,53 m">' + STAR + '</td><td class="lk" data-lk="12,41 m">' + STAR + '</td><td class="lk" data-lk="43,84 m² (89,5%)">' + STAR + '</td></tr>' +
          '<tr><td>Diện tích bị quy hoạch</td><td class="lk" data-lk="3,53 m">' + STAR + '</td><td class="lk" data-lk="1,46 m">' + STAR + '</td><td class="lk" data-lk="5,14 m² (10,5%)">' + STAR + '</td></tr></tbody></table>' +
        '<h4 class="ga-h4">2.2.3 Thông tin vị trí bất động sản</h4>' +
        kv("Vị trí", STAR, true, "Hẻm") + kv("Hướng", STAR, true, "Tây Bắc") + kv("Lộ giới", STAR, true, "Lộ giới hẻm 5 m") + kv("Hẻm hiện hữu", STAR, true, "2,6 m") +
        kv("Hẻm nhỏ nhất", STAR, true, "1,69 m") + kv("Hẻm lớn nhất", STAR, true, "4,05 m") + kv("Khoảng cách tính từ bất động sản ra đầu đường", STAR, true, "36,98 m") +
        '<div class="ga-new" id="gaNew" hidden>' +
          '<div class="nh"><b>Phần trình bày mới của Gnhà</b><span>Đã mở khóa</span></div>' +
          '<p>Bản đồ phía trên đã bật lớp quy hoạch chuẩn Gnhà: thước đo lộ giới, hẻm và hành trình từ đầu đường vào tới thửa. Kéo thanh kết quả xuống để xem trọn bản đồ.</p>' +
          '<div class="ga-newm"><div><small>Đất ở không bị quy hoạch</small><b>43,84 m² · 89,5%</b></div><div><small>Thuộc lộ giới hẻm 5 m</small><b>5,14 m² · 10,5%</b></div><div><small>Hẻm hiện hữu trước nhà</small><b>2,6 m</b></div><div><small>Từ đầu đường vào tới BĐS</small><b>36,98 m</b></div></div>' +
          '<div class="ga-journey"><b>Hành trình từ đầu đường vào tới thửa</b><div class="ph">' +
            '<figure><img src="./assets/sat-mosaic-z17.jpg" alt="Đầu đường Trường Sa"><figcaption>1 · Đầu đường Trường Sa</figcaption></figure>' +
            '<figure><img src="./data/streetview-1046-17-hem.jpg" alt="Dọc hẻm vào nhà"><figcaption>2 · Dọc hẻm vào nhà 1046/17</figcaption></figure>' +
            '<figure><img src="./data/nha_1046_hem_ngay.jpg" alt="Hẻm ngay trước nhà"><figcaption>3 · Hẻm ngay trước nhà · 2,6 m</figcaption></figure>' +
            '<figure><img src="./data/streetview-1046-17-cong.jpg" alt="Cổng nhà"><figcaption>4 · Cổng nhà 1046/17 Trường Sa</figcaption></figure>' +
          '</div></div>' +
          '<button type="button" class="ga-showmap" id="gaShowMap">Xem bản đồ quy hoạch 3D của thửa</button>' +
        '</div>' +
        banner("Nhấn để Kiểm tra thông tin quy hoạch") +
        '<div class="ga-kn">✚ <b>KHUYẾN NGHỊ</b><p>Quy hoạch là việc phân bổ và khoanh vùng đất đai theo không gian sử dụng của nhà nước.</p><p>Thông tin quy hoạch do phòng quản lý đô thị cung cấp. Việc kiểm tra quy hoạch giúp bạn biết được bất động sản của mình thuộc quy hoạch gì? Có thể mua bán, tách thửa, xây dựng được không? Việc kiểm tra quy hoạch là việc NHẤT ĐỊNH phải làm khi mua bán, xây dựng, vay vốn ngân hàng, thừa kế - cho tặng - di chúc.</p><p>Nếu bạn có bất kỳ thắc mắc nào về "Thông tin quy hoạch" hãy liên hệ ngay cho <a href="https://gnha.vn">gnha.vn</a> hoặc qua Hotline <a href="tel:1900588857">1900 58 88 57</a></p></div>' +
        upsell() + shareRow() +
        '<div class="ga-sec s3" data-buy><span class="num">3</span><span>ĐỊNH GIÁ BẤT ĐỘNG<br>SẢN</span><i>🔒</i></div>' +
        kv("Giá trị đất", STAR, true, "8.171.818.174 đ") +
        '<div class="ga-kv col"><span>Tổng giá trị định giá</span><b class="lk" data-lk="8.698.318.174 đ ≈ 8,70 tỷ">' + STAR + '</b><button type="button" class="ga-dg" data-buy>Định giá lại</button></div>' +
        banner("Nhấn để Kiểm tra thông tin định giá bất động sản") +
        shareRow() +
        '<div class="ga-sec s4" data-buy><span class="num">4</span><span>GIÁ TÍNH THUẾ TRÊN<br>HỢP ĐỒNG CÔNG CHỨNG MUA<br>BÁN</span><i>🔒</i></div>' +
        kv("Giá tính thuế", STAR, true, "Chưa có dữ liệu") + shareRow() +
        '<div class="ga-sec s5" data-buy><span class="num">5</span><span>GIÁ TRỊ BẤT ĐỘNG<br>SẢN</span><i>🔒</i></div>' +
        kv("Giá trị bất động sản", STAR, true, "Chưa có dữ liệu") + shareRow() +
      '</div>' +
    '</section>' +
    '<div class="ga-modal" id="gaModal" hidden><div class="ga-mbox" role="dialog" aria-label="Xem hướng dẫn nạp tiền vào">' +
      '<div class="mh"><span>Xem hướng dẫn nạp tiền vào…</span><button type="button" class="x" id="gaModalX" aria-label="Đóng">×</button></div>' +
      '<div class="pk p1"><h3>GÓI TỰ KIỂM TRA <span>🔒</span></h3><b class="pr">99.000 <small>VNĐ</small></b><p class="sub">(Áp dụng cho 1 BĐS/lần)</p><p class="ql">Quyền lợi khi mua gói ⌄</p><button type="button" class="mua" data-mua>Mua ngay</button><button type="button" class="xem">XEM KẾT QUẢ MẪU</button></div>' +
      '<div class="pk p2"><span class="vip">VIP</span><h3>GÓI CHUYÊN SÂU <span>🔒</span></h3><b class="pr">1.000.000 <small>VNĐ</small></b><p class="sub">(Áp dụng cho 1 BĐS/lần)</p><p class="ql">Quyền lợi khi mua gói ⌄</p><button type="button" class="mua" data-mua>Mua ngay</button><button type="button" class="xem">XEM KẾT QUẢ MẪU</button></div>' +
      '<div class="pk p3"><h3>GÓI CHUYÊN GIA <span>🔒</span></h3><b class="pr">3.000.000 <small>VNĐ</small></b><p class="sub">(Áp dụng cho 1 BĐS/lần)</p><p class="ql">Quyền lợi khi mua gói ⌄</p><button type="button" class="mua" data-mua>Mua ngay</button><button type="button" class="xem">XEM KẾT QUẢ MẪU</button></div>' +
      '<p class="demo">Bản mẫu: chưa thu tiền. Cần mở khóa, gọi <a href="tel:1900588857">1900 58 88 57</a>.</p>' +
    '</div></div>' +
    '<nav class="ga-nav" aria-label="Thanh điều hướng"><a href="../trang-chu-v6.html"><span>⌂</span>Trang chủ</a><a href="./v6.html" class="on"><span>⌖</span>Thông tin quy hoạch</a><a href="./v6.html?free=1"><span>🎁</span>Bộ giá trị</a></nav>';

  var host = null, tries = 0;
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
  function findHost() {
    var list = document.querySelectorAll(".hnht-3d");
    for (var i = 0; i < list.length; i++) if (list[i].querySelector("canvas")) return list[i];
    return list[0] || null;
  }
  var unlocked = 0; // 0 khóa, 1 đã mở quy hoạch (gói 99k), 2 đã mở tất cả
  function apiOf(h) { return h.__g3 || (h.querySelector(".g3n-block") && h.querySelector(".g3n-block").__g3) || (h.querySelector(".g3n-body") && h.querySelector(".g3n-body").__g3); }
  function planLayers(h) {
    var api = apiOf(h);
    if (!api || !api.layer) return false;
    var st = api.state ? api.state().layers : {};
    if (st.lg !== true) api.layer("lg", true);
    if (st.hem !== true) api.layer("hem", true);
    if (st.qh !== true) api.layer("qh", true);
    if (st.nha === false) api.layer("nha", true);
    if (st.ranh !== true) api.layer("ranh", true);
    hideLockedLabels(h, true);
    return true;
  }
  function cleanLayers(h) {
    if (unlocked) return planLayers(h);
    var api = h.__g3 || (h.querySelector(".g3n-block") && h.querySelector(".g3n-block").__g3) || (h.querySelector(".g3n-body") && h.querySelector(".g3n-body").__g3);
    if (!api || !api.layer) return false;
    var st = api.state ? api.state().layers : {};
    if (st.lg !== false) api.layer("lg", false);
    if (st.hem !== false) api.layer("hem", false);
    if (st.qh !== false) api.layer("qh", false);
    if (st.nha === false) api.layer("nha", true);
    if (st.ranh !== false) api.layer("ranh", false);
    hideLockedLabels(h, false);
    return true;
  }
  function hideLockedLabels(h, show) {
    h.querySelectorAll(".g3n-lb").forEach(function (el) {
      var t = el.textContent || "";
      if (/×|hướng|Hướng/.test(t)) {
        if (show) { if (el.dataset.htHide) { el.style.removeProperty("display"); delete el.dataset.htHide; } }
        else if (!el.dataset.htHide) { el.dataset.htHide = "1"; el.style.setProperty("display", "none", "important"); }
      }
    });
  }
  function prepHost() {
    host = findHost();
    if (!host || !host.querySelector("canvas")) {
      if (!host) { var b = document.querySelector('#g3nTin [data-g3m="block"]'); if (b && tries === 2) b.click(); }
      if (tries++ < 40) return setTimeout(prepHost, 300);
      return;
    }
    host.classList.add("ht-host");
    if (!host.__htSized) { host.__htSized = 1; setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 200); setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 1200); }
    if (!host.classList.contains("g3n-fs")) { var fs = host.querySelector('[data-g3a="fs"]'); if (fs) fs.click(); }
    cleanLayers(host);
    var d = host.querySelector(".g4-drawer.on"); if (d) d.classList.remove("on");
    placeHost();
    if (!host.__htKeep) host.__htKeep = setInterval(function () { if (!V.hidden && host) { cleanLayers(host); placeHost(); } }, 700);
  }
  /* 30/12 07:22: đưa khung 3D của thửa vào mục 1 «Thông tin bất động sản» */
  function placeHost() {
    var slot = V.querySelector("#gaS1View");
    if (!host || !slot || host.parentNode === slot) return;
    slot.appendChild(host);
    host.classList.add("ht-insec");
    [150, 600, 1500].forEach(function (t) { setTimeout(function () { window.dispatchEvent(new Event("resize")); }, t); });
  }
  /* bản đồ nền: về đúng thửa, khoanh thửa, chỉ giữ ghim thửa */
  var parcelDrawn = false, parcelPoly = null, parcelKeep = null, parcelUserMoved = false;
  function showParcelOnMap() {
    try {
      var m = window.GNHA && window.GNHA.map, G = window.GNHA3D;
      if (!m || !G || !G.centroid) return false;
      var c = G.centroid();
      window.__sp=(window.__sp||0)+1; m.setView([c.lat, c.lng], 19, { animate: false });
      if (!parcelPoly || !m.hasLayer(parcelPoly)) {
        parcelDrawn = true;
        var b = G.SAMPLE.block, th = (b.goc || 315) * Math.PI / 180;
        var ux = Math.sin(th), uy = Math.cos(th);      // trục chiều dài
        var vx = Math.cos(th), vy = -Math.sin(th);     // trục chiều ngang
        var L2 = (b.dai || 11.95) / 2, W2 = (b.ngang || 4.1) / 2;
        var mlat = 110574, mlng = 111320 * Math.cos(c.lat * Math.PI / 180);
        var pts = [[L2, W2], [L2, -W2], [-L2, -W2], [-L2, W2]].map(function (q) {
          var e = q[0] * ux + q[1] * vx, n = q[0] * uy + q[1] * vy;
          return [c.lat + n / mlat, c.lng + e / mlng];
        });
        parcelPoly = L.polygon(pts, { color: "#FB5F3D", weight: 3, fillColor: "#FB5F3D", fillOpacity: 0.18, interactive: false }).addTo(m);
      }
      setTimeout(function () { m.invalidateSize(); }, 200);
      return true;
    } catch (e) { return false; }
  }
  function showResult(q) {
    S.hidden = true; V.hidden = false;
    document.body.classList.add("ht-on", "ht-result");
    V.querySelector("#gaResQ").value = q || SAMPLE.q;
    V.querySelector("#gaBody").scrollTop = 0;
    setSnap("mid");
    tries = 0; prepHost();
    if (!showParcelOnMap()) { var n = 0, iv = setInterval(function () { if (showParcelOnMap() || n++ > 20) clearInterval(iv); }, 300); }
    /* app.js nạp xong xã sẽ tự đưa bản đồ về vị trí mặc định sau khi đã căn thửa: giữ bản đồ ở đúng thửa cho tới khi khách tự kéo/zoom */
    parcelUserMoved = false;
    var m0 = window.GNHA && window.GNHA.map;
    if (m0 && !m0.__gaParcelWatch) {
      m0.__gaParcelWatch = 1;
      var el = m0.getContainer();
      ["pointerdown", "wheel", "touchstart"].forEach(function (ev) { el.addEventListener(ev, function () { parcelUserMoved = true; }, { passive: true }); });
    }
    clearInterval(parcelKeep);
    var k = 0;
    parcelKeep = setInterval(function () {
      k++;
      try {
        var m = window.GNHA && window.GNHA.map, G = window.GNHA3D;
        if (m && G && G.centroid && document.body.classList.contains("ht-result") && !parcelUserMoved) {
          var c = G.centroid(), cc = m.getCenter();
          if (Math.abs(cc.lat - c.lat) > 0.0004 || Math.abs(cc.lng - c.lng) > 0.0004 || !parcelPoly || !m.hasLayer(parcelPoly)) showParcelOnMap();
        }
      } catch (e) {}
      if (k > 40) clearInterval(parcelKeep);
    }, 300);
  }
  function msg(id, text) { var m = S.querySelector(id); m.hidden = false; m.textContent = text; }
  function doSearch(q) {
    if (!q || !q.trim()) { showSearch(); return; }
    if (!isSample(q)) {
      showSearch();
      msg("#gaMsg", "Bản mẫu hiện chỉ có dữ liệu thửa 1046/17 Trường Sa (Thửa 69, Tờ 11). Anh/chị gõ «1046/17 Trường Sa» để xem thử.");
      return;
    }
    if (!findHost() && P.get("kq") !== "1") {
      var u = new URL(location.href); u.searchParams.set("kq", "1"); u.searchParams.set("q", q); u.hash = "#tin/lvs";
      location.href = u.toString(); return;
    }
    showResult(q);
  }
  function hintInit() {
    S.querySelectorAll(".ga-tabs button").forEach(function (b) {
      var q = document.createElement("button");
      q.type = "button"; q.className = "ga-q"; q.dataset.q = b.dataset.tab;
      q.setAttribute("aria-label", "Gợi ý cho bước " + b.textContent.trim()); q.textContent = "?";
      b.insertAdjacentElement("afterend", q);
    });
    S.addEventListener("click", function (e) {
      var q = e.target.closest && e.target.closest(".ga-q");
      if (!q) return;
      e.preventDefault(); e.stopPropagation();
      var name = q.dataset.q;
      tab(name);
      var pane = S.querySelector('.ga-pane[data-pane="' + name + '"]');
      var hint = pane && pane.querySelector(".ga-stephint");
      S.querySelectorAll(".ga-stephint").forEach(function (x) { if (x !== hint) x.hidden = true; });
      S.querySelectorAll(".ga-q").forEach(function (x) { x.classList.toggle("on", x === q && hint && hint.hidden); });
      if (hint) hint.hidden = !hint.hidden;
    }, true);
  }
  function tab(name) {
    S.querySelectorAll(".ga-tabs button").forEach(function (b) { var on = b.dataset.tab === name; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); });
    S.querySelectorAll(".ga-pane").forEach(function (p) { p.hidden = p.dataset.pane !== name; });
  }
  function suggest(v) {
    var box = S.querySelector("#gaSugg"), empty = S.querySelector("#gaEmpty");
    S.querySelector("#gaMsg").hidden = true;
    if (!v.trim()) { box.hidden = true; empty.hidden = false; return; }
    empty.hidden = true;
    if (/^\d/.test(v.trim()) || isSample(v)) {
      box.hidden = false;
      box.innerHTML = '<button type="button" class="sg" data-sg><span class="pin">' + svgPin + '</span><span><b>' + esc(SAMPLE.addr) + '</b><small>Thửa đất số: ' + SAMPLE.thua + ' tờ: ' + SAMPLE.to + '</small></span></button>' +
        '<p class="demo-note">Bản mẫu: chỉ có thửa 1046/17 Trường Sa</p>';
    } else { box.hidden = true; }
  }
  function secNum(b) {
    var p = b;
    while (p && p !== V) {
      var q = p.previousElementSibling;
      while (q) { if (q.classList && q.classList.contains("ga-sec")) return Number(q.querySelector(".num").textContent); q = q.previousElementSibling; }
      p = p.parentElement;
    }
    return 0;
  }
  function unlock(level) {
    unlocked = Math.max(unlocked, level);
    V.querySelector("#gaModal").hidden = true;
    V.classList.add("ga-unlocked");
    if (unlocked >= 2) V.classList.add("ga-unlocked-all");
    V.querySelectorAll("[data-lk]").forEach(function (b) {
      var num = secNum(b);
      if (unlocked >= 2 || num === 2) { b.textContent = b.dataset.lk; b.classList.remove("lk"); b.classList.add("ok"); }
    });
    V.querySelectorAll(".ga-sec").forEach(function (s) {
      var num = Number(s.querySelector(".num").textContent);
      if (num >= 2 && (unlocked >= 2 || num === 2)) { var i = s.querySelector("i"); if (i) i.textContent = "✓"; s.removeAttribute("data-buy"); }
    });
    V.querySelectorAll(".ga-banner").forEach(function (bn, k) {
      if (unlocked >= 2 || k === 0) { bn.classList.add("bought"); bn.querySelector("b").textContent = "ĐÃ MUA"; bn.removeAttribute("data-buy"); }
    });
    if (unlocked >= 2) V.querySelectorAll(".ga-upc").forEach(function (u) { u.removeAttribute("data-buy"); });
    V.querySelector("#gaNew").hidden = false;
    if (host) planLayers(host);
    setSnap("mid");
  }
  var snap = "mid";
  function setSnap(s) {
    snap = s;
    var kq = V.querySelector("#gaKq");
    kq.classList.remove("full", "mini");
    kq.style.removeProperty("top");
    if (s === "full") kq.classList.add("full");
    if (s === "mini") kq.classList.add("mini");
    kq.style.top = "";
    V.classList.toggle("sheet-mini", s === "mini");
  }
  function minTop() { return 8; }
  function peekTop(kq) {
    var h = kq.querySelector(".ga-kqh");
    var grab = kq.querySelector(".ga-grab");
    var peek = (grab ? grab.offsetHeight : 18) + (h ? h.offsetHeight : 44) + 6;
    var pr = kq.offsetParent ? kq.offsetParent.getBoundingClientRect() : { top: 0, height: window.innerHeight };
    var bottomCss = parseFloat(getComputedStyle(kq).bottom) || 0;
    return pr.top + pr.height - bottomCss - peek;
  }
  function dragInit() {
    var kq = V.querySelector("#gaKq");
    var handles = [V.querySelector("#gaKqGrab"), V.querySelector(".ga-kqh")];
    var y0 = null, t0 = 0, moved = false;
    function down(e) {
      if (e.target.closest && e.target.closest(".bk")) return;
      y0 = e.clientY; t0 = kq.getBoundingClientRect().top; moved = false;
      kq.classList.add("drag");
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
    }
    function move(e) {
      if (y0 == null) return;
      var dy = e.clientY - y0;
      if (Math.abs(dy) > 4) moved = true;
      var maxTop = peekTop(kq);
      var top = Math.max(minTop(), Math.min(maxTop, t0 + dy));
      kq.style.setProperty("top", top + "px", "important");
    }
    function up(e) {
      if (y0 == null) return;
      var dy = e.clientY - y0; y0 = null;
      kq.classList.remove("drag");
      if (!moved) { setSnap(snap === "mini" ? "mid" : snap === "full" ? "mid" : "full"); return; }
      var cur = kq.getBoundingClientRect().top;
      var midTop = Math.round(window.innerHeight * 0.52);
      var pk = peekTop(kq);
      var target;
      if (dy < -40) target = cur < midTop - 40 ? "full" : "mid";
      else if (dy > 40) target = cur > midTop + 40 ? "mini" : "mid";
      else target = Math.abs(cur - minTop()) < Math.abs(cur - midTop) ? "full" : (Math.abs(cur - pk) < Math.abs(cur - midTop) ? "mini" : "mid");
      setSnap(target);
    }
    handles.forEach(function (h) {
      h.style.touchAction = "none";
      h.addEventListener("pointerdown", down);
      h.addEventListener("pointermove", move);
      h.addEventListener("pointerup", up);
      h.addEventListener("pointercancel", up);
    });
  }
  function wire() {
    hintInit();
    S.querySelectorAll(".ga-tabs button").forEach(function (b) { b.addEventListener("click", function () { tab(b.dataset.tab); }); });
    var dc = S.querySelector("#gaDc");
    dc.addEventListener("input", function () { suggest(dc.value); });
    S.querySelector("#gaDcForm").addEventListener("submit", function (e) { e.preventDefault(); if (!dc.value.trim()) { S.querySelector("#gaEmpty").hidden = false; return; } doSearch(dc.value); });
    S.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-sg],[data-go]") : null;
      if (!t) return;
      if (t.hasAttribute("data-sg")) return doSearch(SAMPLE.q);
      var g = t.dataset.go;
      if (g === "st") return tab("st");
      if (g === "dc") { if (!dc.value.trim()) { S.querySelector("#gaEmpty").hidden = false; dc.focus(); return; } return doSearch(dc.value); }
      if (g === "stfind") { var a = S.querySelector("#gaThua").value.trim(), b = S.querySelector("#gaTo").value.trim(); if (a === "69" && b === "11") return doSearch(SAMPLE.q); return msg("#gaMsg2", "Bản mẫu hiện chỉ có Thửa 69, Tờ 11 (1046/17 Trường Sa)."); }
      if (g === "tdfind") return msg("#gaMsg3", "Bản mẫu chưa nối dữ liệu tọa độ. Anh/chị dùng thẻ Địa chỉ với «1046/17 Trường Sa».");
    });
    S.querySelector(".ga-swap").addEventListener("click", function () { var a = S.querySelector("#gaThua"), b = S.querySelector("#gaTo"); var t = a.value; a.value = b.value; b.value = t; });
    V.querySelector("#gaBack").addEventListener("click", showSearch);
    V.querySelector("#gaBack2").addEventListener("click", showSearch);
    V.querySelector("#gaResQ").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doSearch(this.value); } });
    dragInit();
    V.querySelector("#gaShowMap").addEventListener("click", function () { setSnap("mini"); });
    V.addEventListener("click", function (e) {
      if (!e.target.closest) return;
      if (e.target.closest("[data-mua]")) { var pk = e.target.closest(".pk"); unlock(pk && pk.classList.contains("p1") ? 1 : 2); return; }
      if (e.target.closest("[data-buy]")) { V.querySelector("#gaModal").hidden = false; return; }
      if (e.target.closest("#gaModalX") || e.target === V.querySelector("#gaModal")) { V.querySelector("#gaModal").hidden = true; }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();

/* 30/12 polish: bản đồ xem trước trên trang chủ v8 — căn về TP.HCM, chạm vào bản đồ mở tra cứu đầy đủ */
(function () {
  if (!/[?&]preview=1/.test(location.search)) return;
  var n = 0;
  var iv = setInterval(function () {
    n++;
    var m = window.GNHA && window.GNHA.map;
    if (m) {
      clearInterval(iv);
      var go = function () { try { m.invalidateSize(); m.setView([10.7769, 106.7009], 16, { animate: false }); } catch (e) {} };
      go(); [600, 1500, 3000, 5000].forEach(function (t) { setTimeout(go, t); });
      m.on("dragstart zoomstart", function () { m.__pvMoved = 1; });
    } else if (n > 40) clearInterval(iv);
  }, 250);
  var sx = 0, sy = 0, st = 0;
  document.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; st = Date.now(); }, true);
  document.addEventListener("pointerup", function (e) {
    if (Math.abs(e.clientX - sx) < 8 && Math.abs(e.clientY - sy) < 8 && Date.now() - st < 500) {
      try { parent.postMessage({ gnhaPreviewTap: 1 }, "*"); } catch (x) {}
    }
  }, true);
})();
