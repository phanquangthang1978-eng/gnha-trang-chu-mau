/* bo-gia-tri-forms.js — 7 mẫu form nhập liệu riêng cho 7 nhóm đối tượng trong Bộ giá trị Gnhà
   Dùng chung cho trang bo-gia-tri-mien-phi-gnha.html (chèn khối + 7 form) và bản đồ ban-do-hop-nhat/ (gắn vào mục Bộ giá trị #freepanel, mở form trong hộp riêng).
   Xử lý 100% trên trình duyệt, không gọi API ngoài. Gnhà tự thiết kế và tự viết. */
(function () {
  "use strict";
  if (window.__bgvFormsLoaded) return;
  window.__bgvFormsLoaded = true;

  var IS_MAP = !!document.getElementById("mapwrap") || /\/ban-do-hop-nhat\//.test(location.pathname);
  var MAU = IS_MAP ? "../mau-bieu/" : "./mau-bieu/";
  var MAP_URL = IS_MAP ? "#tin/lvs" : "./ban-do-hop-nhat/index.html?v=20261228-03";
  var HOTLINE = "1900 58 88 57";

  var CC = {
    dat: "Luật Đất đai số 31/2024/QH15 (đất đai, quyền sử dụng đất, bảng giá đất)",
    qh: "Thông tư 16/2025/TT-BXD và QCVN 01:2021/BXD (quy hoạch xây dựng, chỉ giới xây dựng, lộ giới)",
    td: "Quyết định 05/2007/QĐ-BTNMT (hệ quy chiếu, hệ tọa độ quốc gia VN-2000), Thông tư 26/2024/TT-BTNMT và Thông tư 24/2025/TT-BNNMT (đo đạc, bản đồ, tọa độ)",
    ngap: "Thông tư 14/2021/TT-BTNMT (dữ liệu độ cao, ngập lụt), TCVN 14288:2024, QCVN 01:2021/BXD (cao độ nền) và TCVN 9360:2012 (quan trắc lún công trình)"
  };
  var MIEN_TRU = "Miễn trừ trách nhiệm: Thông tin tra cứu, đối chiếu trong Bộ giá trị Gnhà chỉ mang tính tham khảo, hỗ trợ quyết định. Giá trị pháp lý chính thức căn cứ hồ sơ, trích lục và văn bản của cơ quan nhà nước có thẩm quyền.";
  var CHUA_CO = "Độ cao nền, độ sâu ngập lụt, độ lún: Chưa có dữ liệu chính thức — đang chờ đồng bộ nguồn Bộ Nông nghiệp và Môi trường (BNNMT). Gnhà không điền số giả định.";

  var TINH = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Đồng Nai", "Lâm Đồng", "Khánh Hòa", "An Giang", "Cà Mau", "Tỉnh/thành khác"];

  var OBJ = [
    { id: "dau-tu", ic: "📈", ten: "Người đầu tư", aud: "cb",
      ai: "Nhà đầu tư cần thẩm định nhanh một thửa trước khi xuống tiền.",
      nhan: "Nhận phiếu thẩm định nhanh: vị trí, quy hoạch, ngăn chặn, định giá tham khảo và các điểm cần xác minh.",
      daura: "Ra phiếu thẩm định nhanh BĐS đầu tư & quyết định xuống tiền an toàn.",
      file: "01-phieu-tham-dinh-nhanh-bds-dau-tu.docx", fileTen: "Phiếu thẩm định nhanh BĐS đầu tư",
      cc: [CC.dat, CC.qh, CC.ngap],
      nguon: "Số tờ, số thửa, khu vực do người dùng nhập. Lớp quy hoạch đối chiếu trên nền bản đồ Gnhà (tiles.gnha.vn). " + CHUA_CO,
      fields: [
        { n: "tinh", l: "Tỉnh/thành", t: "select", o: TINH, req: 1 },
        { n: "xa", l: "Phường/xã", t: "text", ph: "VD: Phường Nhiêu Lộc", req: 1 },
        { n: "to", l: "Số tờ", t: "text", ph: "VD: 11", req: 1 },
        { n: "thua", l: "Số thửa", t: "text", ph: "VD: 69", req: 1 },
        { n: "muctieu", l: "Mục tiêu đầu tư", t: "radio", o: ["Lướt sóng", "Giữ trung hạn", "Tích sản", "Chuyển mục đích"], req: 1 },
        { n: "nhucau", l: "Nhu cầu tra cứu (tích chọn)", t: "check", o: ["Quy hoạch", "Định giá", "Giá khai thuế", "Giá Nhà nước (bảng giá đất)", "Xây dựng (chỉ giới, lộ giới)", "Ngăn chặn giao dịch"] }
      ],
      mau: { tinh: "TP. Hồ Chí Minh", xa: "Phường Nhiêu Lộc", to: "11", thua: "69", muctieu: "Giữ trung hạn", nhucau: ["Quy hoạch", "Định giá", "Ngăn chặn giao dịch"] } },

    { id: "mua-nha", ic: "🏠", ten: "Người mua nhà", aud: "cb",
      ai: "Người chuẩn bị mua nhà, cần kiểm tra pháp lý trước khi đặt cọc.",
      nhan: "Nhận checklist pháp lý trước đặt cọc: sổ, quy hoạch, ngăn chặn, thế chấp, hoàn công.",
      daura: "Ra checklist kiểm tra pháp lý & quyết định đặt cọc an toàn.",
      file: "02-checklist-phap-ly-truoc-dat-coc.docx", fileTen: "Checklist pháp lý trước đặt cọc",
      cc: [CC.dat, CC.qh, CC.td],
      nguon: "Địa chỉ, giá chào, tình trạng sổ do người mua nhập theo tin rao hoặc lời người bán; cần đối chiếu bản gốc Giấy chứng nhận. " + CHUA_CO,
      fields: [
        { n: "diachi", l: "Địa chỉ căn nhà dự định mua", t: "text", ph: "VD: 1046/17 Trường Sa, P. Nhiêu Lộc, TP.HCM", req: 1 },
        { n: "tothua", l: "Hoặc số tờ / số thửa", t: "text", ph: "VD: Tờ 11, thửa 69" },
        { n: "gia", l: "Giá chào bán", t: "text", ph: "VD: 8,5 tỷ", req: 1 },
        { n: "so", l: "Tình trạng sổ", t: "radio", o: ["Sổ riêng", "Sổ chung", "Đang thế chấp", "Chờ hoàn công"], req: 1 },
        { n: "nhucau", l: "Nhu cầu kiểm tra pháp lý trước khi đặt cọc", t: "check", o: ["Kiểm tra chủ sở hữu & tình trạng sổ", "Kiểm tra quy hoạch, lộ giới", "Kiểm tra ngăn chặn giao dịch", "Kiểm tra thế chấp, tranh chấp", "Kiểm tra hoàn công, hiện trạng xây dựng"] }
      ],
      mau: { diachi: "1046/17 Trường Sa, P. Nhiêu Lộc, TP. Hồ Chí Minh", tothua: "Tờ 11, thửa 69", gia: "Giá chào theo tin đăng (người mua nhập)", so: "Sổ riêng", nhucau: ["Kiểm tra chủ sở hữu & tình trạng sổ", "Kiểm tra quy hoạch, lộ giới", "Kiểm tra ngăn chặn giao dịch"] } },

    { id: "moi-gioi", ic: "🤝", ten: "Môi giới", aud: "mg",
      ai: "Môi giới muốn dựng tin đăng 3D từ 2–6 ảnh tin đăng và thông số thửa đất.",
      nhan: "Nhận tin 3D trực quan gắn thông số thửa để gửi khách xem trước.",
      daura: "Ra link 3D + thông tin pháp lý gửi khách → chốt được khách.",
      file: "03-mau-form-dang-tin-3d-moi-gioi.docx", fileTen: "Mẫu form đăng tin 3D",
      cc: [CC.dat, CC.qh, CC.td],
      nguon: "Ảnh tin đăng và thông số thửa do môi giới nhập; 3D mang tính trực quan, dựng theo số đo người dùng cung cấp, không thay bản vẽ đo đạc. " + CHUA_CO,
      fields: [
        { n: "anh", l: "Chọn/tải 2–6 ảnh tin đăng", t: "files", req: 1 },
        { n: "diachi", l: "Địa chỉ / số tờ, số thửa", t: "text", ph: "VD: 1046/17 Trường Sa · Tờ 11, thửa 69" },
        { n: "dt", l: "Diện tích (m²)", t: "number", ph: "VD: 48,99", req: 1 },
        { n: "ngang", l: "Chiều ngang (m)", t: "number", ph: "VD: 4", req: 1 },
        { n: "dai", l: "Chiều dài (m)", t: "number", ph: "VD: 12", req: 1 },
        { n: "tang", l: "Số tầng", t: "number", ph: "VD: 4", req: 1 },
        { n: "gia", l: "Giá bán", t: "text", ph: "Giá bán theo tin đăng", req: 1 },
        { n: "hv", l: "Nhu cầu Gói Hội viên", t: "check", o: ["Gói Hội viên Môi giới 1.990.000 đ/năm (website tên miền riêng + tin đăng 3D)"] }
      ],
      mau: { diachi: "1046/17 Trường Sa, P. Nhiêu Lộc · Tờ 11, thửa 69", dt: "48,99", ngang: "4", dai: "12", tang: "4", gia: "Theo tin đăng mẫu", hv: ["Gói Hội viên Môi giới 1.990.000 đ/năm (website tên miền riêng + tin đăng 3D)"], anhMau: 1 } },

    { id: "chu-nha", ic: "🏡", ten: "Chủ nhà pháp lý", aud: "cb",
      ai: "Chủ nhà đang làm thủ tục pháp lý nhà đất và cần kê khai rõ vướng mắc.",
      nhan: "Nhận phiếu kê khai hồ sơ và danh mục giấy tờ cần chuẩn bị theo từng thủ tục.",
      daura: "Ra bộ hồ sơ kê khai rõ vướng mắc → hoàn thiện thủ tục pháp lý nhà đất.",
      file: "04-phieu-ke-khai-ho-so-phap-ly-nha-dat.docx", fileTen: "Phiếu kê khai hồ sơ pháp lý nhà đất",
      cc: [CC.dat, CC.qh, CC.td],
      nguon: "Loại thủ tục, ảnh sổ/hồ sơ và mô tả vướng mắc do chủ nhà cung cấp; kết quả thủ tục do cơ quan nhà nước có thẩm quyền quyết định.",
      fields: [
        { n: "thutuc", l: "Loại thủ tục", t: "select", o: ["Cấp sổ lần đầu", "Sang tên – đăng bộ", "Hoàn công", "Tách thửa", "Khai nhận thừa kế", "Cấp phép xây dựng"], req: 1 },
        { n: "diachi", l: "Địa chỉ / số tờ, số thửa nhà đất", t: "text", ph: "VD: Tờ 11, thửa 69, P. Nhiêu Lộc" },
        { n: "hoso", l: "Tải ảnh sổ / hồ sơ", t: "files" },
        { n: "vuong", l: "Mô tả vướng mắc", t: "textarea", ph: "VD: Nhà xây chưa hoàn công, địa chỉ trên sổ là địa chỉ cũ trước sáp nhập…", req: 1 }
      ],
      mau: { thutuc: "Hoàn công", diachi: "Tờ 11, thửa 69, P. Nhiêu Lộc, TP. Hồ Chí Minh", vuong: "Nhà đã xây nhưng chưa hoàn công; cần biết giấy tờ còn thiếu và trình tự hoàn công." } },

    { id: "do-ve", ic: "📐", ten: "Công ty đo vẽ", aud: "ks",
      ai: "Công ty đo vẽ, kỹ sư trắc địa cần đối chiếu ranh ban đầu và vẽ thửa.",
      nhan: "Nhận bảng tọa độ VN-2000 và ranh đối chiếu ban đầu trên bản đồ.",
      daura: "Ra bảng tọa độ VN-2000 & ranh đối chiếu ban đầu → lập được hồ sơ đo vẽ.",
      file: "05-mau-bang-toa-do-vn2000-ranh-thua.docx", fileTen: "Mẫu bảng tọa độ VN-2000 & ranh thửa",
      cc: [CC.td, CC.dat, CC.qh],
      nguon: "Tọa độ VN-2000 do công ty đo vẽ nhập hoặc lấy từ file tọa độ; phải dùng đúng kinh tuyến trục của tỉnh. Ranh đối chiếu trên web mẫu chỉ là bước ban đầu, không thay bản trích đo địa chính.",
      fields: [
        { n: "x", l: "Tọa độ VN-2000 · X (m)", t: "text", ph: "VD: 1191234.56", req: 1 },
        { n: "y", l: "Tọa độ VN-2000 · Y (m)", t: "text", ph: "VD: 605123.45", req: 1 },
        { n: "dan", l: "Hoặc dán cặp tọa độ (mỗi dòng: X, Y)", t: "textarea", ph: "1191234.56, 605123.45" },
        { n: "file", l: "Chọn file tọa độ (.txt, .csv)", t: "file" },
        { n: "to", l: "Số tờ", t: "text", ph: "VD: 11", req: 1 },
        { n: "thua", l: "Số thửa", t: "text", ph: "VD: 69", req: 1 },
        { n: "tinhxa", l: "Tỉnh/xã", t: "text", ph: "VD: TP. Hồ Chí Minh, P. Nhiêu Lộc", req: 1 }
      ],
      mau: { x: "1191234.56", y: "605123.45", dan: "1191234.56, 605123.45\n1191246.10, 605124.02\n1191245.60, 605128.20\n1191234.10, 605127.70", to: "11", thua: "69", tinhxa: "TP. Hồ Chí Minh, P. Nhiêu Lộc", note: "Tọa độ mẫu minh họa định dạng, không phải tọa độ đo thật của thửa." } },

    { id: "ngan-hang", ic: "🏦", ten: "Ngân hàng", aud: "nh",
      ai: "Cán bộ tín dụng, thẩm định tài sản bảo đảm của ngân hàng.",
      nhan: "Nhận bộ kiểm tra sơ bộ: pháp lý hồ sơ, quy hoạch, ngăn chặn, định giá sơ bộ tài sản bảo đảm.",
      daura: "Ra bộ kiểm tra pháp lý, quy hoạch, ngăn chặn & định giá sơ bộ → duyệt được tín dụng.",
      file: "06-mau-phieu-kiem-tra-phap-ly-tsbd-ngan-hang.docx", fileTen: "Mẫu phiếu kiểm tra pháp lý & định giá tài sản bảo đảm",
      cc: [CC.dat, CC.qh, CC.td, CC.ngap],
      nguon: "Thông tin hồ sơ tài sản bảo đảm do ngân hàng nhập. Định giá sơ bộ chỉ để tham khảo nội bộ, không thay chứng thư thẩm định giá. " + CHUA_CO,
      fields: [
        { n: "hspl", l: "Thông tin hồ sơ pháp lý tài sản bảo đảm", t: "textarea", ph: "VD: Giấy chứng nhận quyền sử dụng đất, chủ sở hữu, tình trạng thế chấp…", req: 1 },
        { n: "to", l: "Số tờ", t: "text", ph: "VD: 11", req: 1 },
        { n: "thua", l: "Số thửa", t: "text", ph: "VD: 69", req: 1 },
        { n: "tinhxa", l: "Tỉnh/xã", t: "text", ph: "VD: TP. Hồ Chí Minh, P. Nhiêu Lộc", req: 1 },
        { n: "mucdich", l: "Mục đích kiểm tra", t: "check", o: ["Quy hoạch", "Ngăn chặn giao dịch", "Định giá sơ bộ tài sản bảo đảm"] }
      ],
      mau: { hspl: "Giấy chứng nhận quyền sử dụng đất đứng tên cá nhân; cần kiểm tra tình trạng thế chấp.", to: "11", thua: "69", tinhxa: "TP. Hồ Chí Minh, P. Nhiêu Lộc", mucdich: ["Quy hoạch", "Ngăn chặn giao dịch", "Định giá sơ bộ tài sản bảo đảm"] } },

    { id: "tham-dinh-gia", ic: "📊", ten: "Thẩm định giá", aud: "td",
      ai: "Thẩm định viên, công ty thẩm định giá lập chứng thư.",
      nhan: "Nhận tọa độ điểm niêm vị trí và bảng đối chiếu bảng giá đất / giá thị trường.",
      daura: "Ra tọa độ điểm niêm vị trí & bảng đối chiếu giá → xuất được Chứng thư thẩm định giá.",
      file: "07-mau-phieu-so-lieu-niem-vi-tri-chung-thu-tdg.docx", fileTen: "Mẫu phiếu số liệu niêm vị trí & Chứng thư thẩm định giá",
      cc: [CC.td, CC.dat, CC.qh],
      nguon: "Mã hồ sơ, tọa độ điểm niêm, số tờ/thửa, diện tích do thẩm định viên nhập. Bảng giá đất theo bảng giá do UBND cấp tỉnh ban hành; giá thị trường cần khảo sát thực tế. Web mẫu chưa tự điền giá.",
      fields: [
        { n: "ma", l: "Mã hồ sơ / Chứng thư thẩm định giá", t: "text", ph: "VD: CT-2026-001", req: 1 },
        { n: "hetoado", l: "Hệ tọa độ điểm niêm", t: "radio", o: ["Kinh độ / vĩ độ (WGS84)", "VN-2000"], req: 1 },
        { n: "td1", l: "Kinh độ hoặc X", t: "text", ph: "VD: 106.6812", req: 1 },
        { n: "td2", l: "Vĩ độ hoặc Y", t: "text", ph: "VD: 10.7925", req: 1 },
        { n: "to", l: "Số tờ", t: "text", ph: "VD: 11", req: 1 },
        { n: "thua", l: "Số thửa", t: "text", ph: "VD: 69", req: 1 },
        { n: "dt", l: "Diện tích (m²)", t: "number", ph: "VD: 48,99", req: 1 },
        { n: "doichieu", l: "Đối chiếu giá", t: "check", o: ["Bảng giá đất của Nhà nước", "Giá thị trường"] }
      ],
      mau: { ma: "CT-MAU-2026", hetoado: "Kinh độ / vĩ độ (WGS84)", td1: "106.6812", td2: "10.7925", to: "11", thua: "69", dt: "48,99", doichieu: ["Bảng giá đất của Nhà nước", "Giá thị trường"], note: "Tọa độ mẫu minh họa định dạng điểm niêm vị trí." } }
  ];
  function byId(id) { for (var i = 0; i < OBJ.length; i++) if (OBJ[i].id === id) return OBJ[i]; return null; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var CSS = [
    ".bgvf,.bgvf *{box-sizing:border-box}",
    ".aud button[data-bgvf-old]{display:none!important}",
    ".bgvf{font-family:Inter,'Be Vietnam Pro','Segoe UI',Roboto,Arial,sans-serif;color:#241F1F;text-align:left;line-height:1.5}",
    ".bgvf-sec{max-width:1180px;margin:18px auto;padding:0 20px}",
    ".bgvf-card{background:#fff;border:1px solid #E5E5E5;border-radius:18px;padding:18px;box-shadow:0 8px 24px rgba(36,31,31,.06)}",
    ".bgvf h2.bgvf-title{margin:0 0 4px;font-size:22px;color:#241F1F}",
    ".bgvf .bgvf-sub{margin:0 0 12px;color:#71717B;font-size:14px}",
    ".bgvf-flow{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap;margin:10px 0 14px}",
    ".bgvf-step{flex:1 1 180px;display:flex;gap:8px;align-items:center;border:1px solid #E5E5E5;border-radius:12px;padding:8px 10px;background:#F5F5F5;font-size:13px;color:#71717B;cursor:pointer;min-width:0}",
    ".bgvf-step b{display:inline-grid;place-items:center;flex:0 0 26px;width:26px;height:26px;border-radius:50%;background:#E5E5E5;color:#241F1F;font-size:13px}",
    ".bgvf-step.on{background:#FFF3ED;border-color:#FD6D41;color:#241F1F;font-weight:700;box-shadow:0 0 0 2px rgba(253,109,65,.18)}",
    ".bgvf-step.on b{background:#FD6D41;color:#fff}",
    ".bgvf-step.done b{background:#241F1F;color:#fff}",
    ".bgvf-flownav{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:-4px 0 12px}",
    ".bgvf-here{font-size:13px;color:#71717B;margin-right:auto}",
    ".bgvf-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:999px;border:1px solid #FD6D41;background:#FD6D41;color:#fff!important;font-weight:700;font-size:14px;padding:9px 14px;cursor:pointer;text-decoration:none;line-height:1.25;max-width:100%}",
    ".bgvf-btn:hover{background:#FB4114;border-color:#FB4114}",
    ".bgvf-btn.o{background:#fff;color:#241F1F!important;border-color:#E5E5E5}",
    ".bgvf-btn.o:hover{border-color:#FD6D41;background:#FFF3ED}",
    ".bgvf-btn.dl{background:#241F1F;border-color:#241F1F}",
    ".bgvf-btn.dl:hover{background:#000;border-color:#000}",
    ".bgvf-objs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}",
    ".bgvf-obj{display:flex;flex-direction:column;gap:4px;align-items:flex-start;border:1px solid #E5E5E5;border-radius:14px;background:#fff;padding:10px;cursor:pointer;text-align:left;color:#241F1F;font:inherit;transition:.18s}",
    ".bgvf-obj:hover{border-color:#FD6D41;background:#FFF7ED;transform:translateY(-2px)}",
    ".bgvf-obj.on{border-color:#FD6D41;background:#FFF3ED;box-shadow:0 0 0 2px rgba(253,109,65,.25)}",
    ".bgvf-obj .ic{font-size:22px}",
    ".bgvf-obj b{font-size:14.5px}",
    ".bgvf-obj small{font-size:12px;color:#71717B;line-height:1.35}",
    ".bgvf-forms{margin-top:14px}",
    ".bgvf-form{border:1px solid #FFE4D5;border-radius:16px;background:#fff;padding:16px;margin-top:12px;scroll-margin-top:84px}",
    ".bgvf-form[hidden]{display:none!important}",
    ".bgvf-label{display:inline-block;background:#FD6D41;color:#fff;border-radius:999px;padding:4px 12px;font-weight:800;font-size:13px}",
    ".bgvf-form h3{margin:8px 0 4px;font-size:19px;color:#241F1F}",
    ".bgvf-form .bgvf-desc{margin:0 0 10px;color:#71717B;font-size:14px}",
    ".bgvf-out{background:#FFF3ED;border-left:4px solid #FD6D41;border-radius:10px;padding:10px 12px;margin:8px 0 12px;font-size:14.5px}",
    ".bgvf-out b{color:#FB4114}",
    ".bgvf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px}",
    ".bgvf-f{display:flex;flex-direction:column;gap:4px;min-width:0}",
    ".bgvf-f.full{grid-column:1/-1}",
    ".bgvf-f>label,.bgvf-f>.lg{font-weight:700;font-size:13.5px;color:#241F1F}",
    ".bgvf-f .req{color:#FB4114}",
    ".bgvf input[type=text],.bgvf input[type=number],.bgvf select,.bgvf textarea{width:100%;border:1px solid #E5E5E5;border-radius:10px;padding:9px 10px;font:inherit;font-size:14px;background:#fff;color:#241F1F;min-width:0}",
    ".bgvf textarea{min-height:74px;resize:vertical}",
    ".bgvf input:focus,.bgvf select:focus,.bgvf textarea:focus{outline:2px solid rgba(253,109,65,.35);border-color:#FD6D41}",
    ".bgvf input[type=file]{max-width:100%;font-size:13px}",
    ".bgvf-opts{display:flex;flex-wrap:wrap;gap:6px 12px}",
    ".bgvf-opts label{display:inline-flex;gap:6px;align-items:center;font-size:14px;background:#F5F5F5;border-radius:10px;padding:6px 10px;cursor:pointer}",
    ".bgvf-opts input{accent-color:#FD6D41}",
    ".bgvf-prev{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}",
    ".bgvf-prev img{width:72px;height:56px;object-fit:cover;border-radius:8px;border:1px solid #E5E5E5}",
    ".bgvf-prev .ph{width:72px;height:56px;border-radius:8px;border:1px dashed #FD6D41;background:#FFF7ED;display:grid;place-items:center;font-size:11px;color:#FB4114;text-align:center}",
    ".bgvf-prev .fn{font-size:12.5px;color:#71717B}",
    ".bgvf-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}",
    ".bgvf-err{color:#FB4114;font-size:13.5px;margin-top:8px;font-weight:600}",
    ".bgvf-res{margin-top:12px;border:1px solid #FD6D41;border-radius:12px;background:#FFF7ED;padding:12px}",
    ".bgvf-res[hidden]{display:none!important}",
    ".bgvf-res h4{margin:0 0 6px;color:#241F1F;font-size:15.5px}",
    ".bgvf-res table{width:100%;border-collapse:collapse;font-size:13.5px}",
    ".bgvf-res td{border-top:1px solid #FFE4D5;padding:5px 4px;vertical-align:top;word-break:break-word}",
    ".bgvf-res td:first-child{width:42%;color:#71717B}",
    ".bgvf-res .demo{margin:8px 0 0;font-size:12.5px;color:#71717B}",
    ".bgvf-legal{margin-top:12px;border-top:1px dashed #E5E5E5;padding-top:10px;font-size:12.8px;color:#71717B}",
    ".bgvf-legal b{color:#241F1F}",
    ".bgvf-legal ul{margin:4px 0 6px;padding-left:18px}",
    ".bgvf-legal .mt{background:#F5F5F5;border-radius:8px;padding:8px 10px;color:#241F1F}",
    ".bgvf-mapbox{margin:8px 10px;border:1px solid #FFE4D5;border-radius:12px;background:#fff;padding:8px}",
    ".bgvf-mapbox .bgvf-mt{font-weight:800;font-size:13px;color:#241F1F;margin:0 0 6px}",
    ".bgvf-mapbox .bgvf-objs{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}",
    ".bgvf-mapbox .bgvf-obj{padding:7px 8px;border-radius:10px}",
    ".bgvf-mapbox .bgvf-obj small{display:none}",
    ".bgvf-mapbox .bgvf-obj .ic{font-size:17px}",
    ".bgvf-mapbox .bgvf-obj b{font-size:12.8px}",
    ".bgvf-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(36,31,31,.55);display:flex;align-items:center;justify-content:center;padding:12px}",
    ".bgvf-modal[hidden]{display:none!important}",
    ".bgvf-dialog{background:#F5F5F5;border-radius:18px;width:min(760px,100%);max-height:92vh;max-height:92dvh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.3)}",
    ".bgvf-dh{display:flex;align-items:center;gap:8px;background:#241F1F;color:#fff;padding:10px 14px}",
    ".bgvf-dh b{flex:1;font-size:15px}",
    ".bgvf-dh button{border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:999px;width:34px;height:34px;font-size:20px;cursor:pointer;line-height:1}",
    ".bgvf-db{overflow:auto;padding:12px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
    ".bgvf-db .bgvf-form{margin-top:10px}",
    "@media (max-width:640px){.bgvf-grid{grid-template-columns:1fr}.bgvf-sec{padding:0 12px}.bgvf-card{padding:12px}.bgvf-form{padding:12px}.bgvf h2.bgvf-title{font-size:19px}.bgvf-step{flex:1 1 100%}.bgvf-modal{padding:0;align-items:flex-end}.bgvf-dialog{border-radius:16px 16px 0 0;max-height:94dvh}.bgvf-objs{grid-template-columns:repeat(2,minmax(0,1fr))}}"
  ].join("\n");

  function injectCSS() {
    if (document.getElementById("bgvf-css")) return;
    var s = document.createElement("style"); s.id = "bgvf-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  var STEPS = ["Chọn đối tượng", "Nhập liệu / Dùng thử form", "Tải file mẫu & Đối chiếu", "Mở bản đồ 3D / Nhận tư vấn"];
  function flowHtml(pfx) {
    return '<div class="bgvf-flow" role="list" aria-label="Luồng đi Bộ giá trị Gnhà">' + STEPS.map(function (s, i) {
      return '<div class="bgvf-step' + (i === 0 ? " on" : "") + '" role="listitem" data-bgvf-step="' + (i + 1) + '" data-pfx="' + pfx + '"><b>' + (i + 1) + "</b><span>Bước " + (i + 1) + ": " + esc(s) + "</span></div>";
    }).join("") + '</div><div class="bgvf-flownav"><span class="bgvf-here" data-bgvf-here="' + pfx + '">Anh/chị đang ở Bước 1: Chọn đối tượng</span>' +
      '<button type="button" class="bgvf-btn o" data-bgvf-prev="' + pfx + '">← Bước trước</button>' +
      '<button type="button" class="bgvf-btn" data-bgvf-next="' + pfx + '">Bước tiếp theo →</button></div>';
  }
  var STATE = { page: { step: 1, obj: null }, map: { step: 1, obj: null } };
  function setStep(pfx, n) {
    n = Math.max(1, Math.min(4, n));
    STATE[pfx].step = n;
    var root = pfx === "map" ? document.getElementById("bgvf-modal") : document.getElementById("bgvf-page");
    if (!root) return;
    root.querySelectorAll(".bgvf-step").forEach(function (el) {
      var k = +el.dataset.bgvfStep;
      el.classList.toggle("on", k === n); el.classList.toggle("done", k < n);
    });
    var h = root.querySelector("[data-bgvf-here]"); if (h) h.textContent = "Anh/chị đang ở Bước " + n + ": " + STEPS[n - 1];
    var nx = root.querySelector("[data-bgvf-next]"); if (nx) nx.textContent = n === 4 ? "↺ Quay lại Bước 1" : (n === 3 ? "Bước 4: Mở bản đồ 3D / Nhận tư vấn →" : "Bước tiếp theo →");
    var o = STATE[pfx].obj ? byId(STATE[pfx].obj) : null;
    if (n === 2 && o) { var f = root.querySelector('.bgvf-form[data-obj="' + o.id + '"]'); var inp = f && f.querySelector("input,select,textarea"); if (inp) { try { inp.focus({ preventScroll: true }); } catch (e) {} } }
    if (n === 3 && o) { var d = root.querySelector('.bgvf-form[data-obj="' + o.id + '"] [data-bgvf-dl]'); if (d) { d.classList.add("pulse"); try { d.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} } }
  }

  function fieldHtml(o, f, pfx) {
    var id = "bgvf-" + pfx + "-" + o.id + "-" + f.n;
    var req = f.req ? ' <span class="req">*</span>' : "";
    var full = (f.t === "textarea" || f.t === "check" || f.t === "radio" || f.t === "files" || f.t === "file") ? " full" : "";
    var h = '<div class="bgvf-f' + full + '" data-field="' + f.n + '">';
    if (f.t === "radio" || f.t === "check") {
      h += '<span class="lg">' + esc(f.l) + req + "</span><div class=\"bgvf-opts\">" + f.o.map(function (op, i) {
        return '<label><input type="' + (f.t === "radio" ? "radio" : "checkbox") + '" name="' + id + '" value="' + esc(op) + '"> ' + esc(op) + "</label>";
      }).join("") + "</div>";
    } else if (f.t === "select") {
      h += '<label for="' + id + '">' + esc(f.l) + req + '</label><select id="' + id + '" name="' + f.n + '"><option value="">— Chọn —</option>' + f.o.map(function (op) { return '<option>' + esc(op) + "</option>"; }).join("") + "</select>";
    } else if (f.t === "textarea") {
      h += '<label for="' + id + '">' + esc(f.l) + req + '</label><textarea id="' + id + '" name="' + f.n + '" placeholder="' + esc(f.ph || "") + '"></textarea>';
    } else if (f.t === "files" || f.t === "file") {
      h += '<label for="' + id + '">' + esc(f.l) + req + '</label><input type="file" id="' + id + '" name="' + f.n + '" ' + (f.t === "files" ? 'accept="image/*" multiple' : 'accept=".txt,.csv,text/plain"') + '><div class="bgvf-prev" data-prev="' + f.n + '"></div>';
    } else {
      h += '<label for="' + id + '">' + esc(f.l) + req + '</label><input type="' + (f.t === "number" ? "text" : "text") + '" inputmode="' + (f.t === "number" ? "decimal" : "text") + '" id="' + id + '" name="' + f.n + '" placeholder="' + esc(f.ph || "") + '">';
    }
    return h + "</div>";
  }

  function formHtml(o, pfx) {
    return '<form class="bgvf-form" data-obj="' + o.id + '" data-pfx="' + pfx + '" novalidate aria-label="Mẫu form dành riêng cho: ' + esc(o.ten) + '">' +
      '<span class="bgvf-label">Mẫu form dành riêng cho: ' + esc(o.ten) + "</span>" +
      "<h3>" + o.ic + " " + esc(o.ten) + "</h3>" +
      '<p class="bgvf-desc"><b>Ai dùng:</b> ' + esc(o.ai) + " <b>Nhận được gì:</b> " + esc(o.nhan) + "</p>" +
      '<div class="bgvf-out"><b>Đầu ra công việc thực tế:</b> ' + esc(o.daura) + "</div>" +
      '<div class="bgvf-grid">' + o.fields.map(function (f) { return fieldHtml(o, f, pfx); }).join("") + "</div>" +
      '<div class="bgvf-actions">' +
        '<button type="button" class="bgvf-btn o" data-bgvf-fill>⚡ Điền nhanh dữ liệu mẫu</button>' +
        '<button type="submit" class="bgvf-btn" data-bgvf-send>📨 Gửi phản hồi</button>' +
        '<a class="bgvf-btn dl" data-bgvf-dl href="' + MAU + o.file + '" download="' + o.file + '">⬇ Tải file mẫu (.docx)</a>' +
      "</div>" +
      '<div class="bgvf-err" data-bgvf-err hidden></div>' +
      '<div class="bgvf-res" data-bgvf-res hidden aria-live="polite"></div>' +
      '<div class="bgvf-legal"><b>Căn cứ pháp lý:</b><ul>' + o.cc.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" +
        "<p style=\"margin:4px 0 6px\"><b>Nguồn / trạng thái dữ liệu:</b> " + esc(o.nguon) + "</p>" +
        '<p class="mt">' + esc(MIEN_TRU) + " Hotline Gnhà: " + HOTLINE + ".</p></div>" +
      "</form>";
  }

  function readForm(form, o) {
    var rows = [], missing = [], files = {};
    o.fields.forEach(function (f) {
      var box = form.querySelector('[data-field="' + f.n + '"]');
      var val = "";
      if (f.t === "radio" || f.t === "check") {
        val = Array.prototype.map.call(box.querySelectorAll("input:checked"), function (i) { return i.value; }).join("; ");
      } else if (f.t === "files" || f.t === "file") {
        var inp = box.querySelector("input");
        var names = Array.prototype.map.call(inp.files || [], function (x) { return x.name; });
        var mauN = +box.dataset.mauCount || 0;
        if (names.length) val = names.length + " tệp: " + names.join(", ");
        else if (mauN) val = mauN + " ảnh mẫu minh họa (xem trước trên trình duyệt)";
        files[f.n] = names.length || mauN;
      } else {
        val = (box.querySelector("input,select,textarea").value || "").trim();
      }
      if (f.req && !val) missing.push(f.l);
      if (val) rows.push([f.l, val]);
    });
    return { rows: rows, missing: missing, files: files };
  }

  function fillSample(form, o) {
    o.fields.forEach(function (f) {
      var box = form.querySelector('[data-field="' + f.n + '"]');
      var v = o.mau[f.n];
      if (f.t === "radio" || f.t === "check") {
        var arr = Array.isArray(v) ? v : (v ? [v] : []);
        box.querySelectorAll("input").forEach(function (i) { i.checked = arr.indexOf(i.value) >= 0; });
      } else if (f.t === "files") {
        if (o.mau.anhMau) {
          box.dataset.mauCount = "4";
          box.querySelector("[data-prev]").innerHTML = [1, 2, 3, 4].map(function (k) { return '<span class="ph">Ảnh mẫu<br>' + k + "</span>"; }).join("") + '<span class="fn">4 ảnh mẫu minh họa — chọn ảnh thật từ máy để xem trước ảnh thật.</span>';
        }
      } else if (f.t === "file") {
        box.querySelector("[data-prev]").innerHTML = '<span class="fn">File tọa độ mẫu (định dạng X, Y VN-2000):<br>1191234.56, 605123.45<br>1191246.10, 605124.02<br>1191245.60, 605128.20<br>1191234.10, 605127.70</span>';
        box.dataset.mauCount = "1";
      } else if (v != null) {
        box.querySelector("input,select,textarea").value = v;
      }
    });
    var e = form.querySelector("[data-bgvf-err]"); e.hidden = true;
    setStep(form.dataset.pfx, 2);
  }

  function showResult(form, o) {
    var r = readForm(form, o);
    var err = form.querySelector("[data-bgvf-err]");
    if (o.id === "moi-gioi") {
      var c = r.files.anh || 0;
      if (c && (c < 2 || c > 6)) { err.textContent = "Vui lòng chọn từ 2 đến 6 ảnh tin đăng (đang có " + c + " ảnh)."; err.hidden = false; return; }
    }
    if (r.missing.length) { err.textContent = "Vui lòng nhập đủ: " + r.missing.join(", ") + " (hoặc bấm «Điền nhanh dữ liệu mẫu»)."; err.hidden = false; return; }
    err.hidden = true;
    var ma = "GNHA-MAU-" + o.id.toUpperCase().replace(/-/g, "") + "-" + String(Date.now()).slice(-5);
    var res = form.querySelector("[data-bgvf-res]");
    res.innerHTML = "<h4>✅ Đã tiếp nhận hồ sơ dùng thử — " + esc(o.ten) + "</h4>" +
      '<table><tr><td>Mã tiếp nhận (mẫu)</td><td><b>' + ma + "</b></td></tr>" +
      r.rows.map(function (x) { return "<tr><td>" + esc(x[0]) + "</td><td>" + esc(x[1]).replace(/\n/g, "<br>") + "</td></tr>"; }).join("") +
      '<tr><td>Đầu ra công việc thực tế</td><td><b>' + esc(o.daura) + "</b></td></tr>" +
      '<tr><td>File mẫu để đối chiếu</td><td><a href="' + MAU + o.file + '" download="' + o.file + '">' + esc(o.fileTen) + " (.docx)</a></td></tr></table>" +
      (o.mau.note ? '<p class="demo">Ghi chú: ' + esc(o.mau.note) + "</p>" : "") +
      '<p class="demo">Đây là bản dùng thử trực quan trên web mẫu: dữ liệu chỉ xử lý ngay trên trình duyệt, chưa gửi dữ liệu thật ra máy chủ. ' + esc(MIEN_TRU) + "</p>" +
      '<div class="bgvf-actions"><a class="bgvf-btn" href="' + MAP_URL + '" data-bgvf-gomap>🗺 Mở bản đồ 3D</a><a class="bgvf-btn o" href="tel:1900588857">📞 Nhận tư vấn · ' + HOTLINE + "</a></div>";
    res.hidden = false;
    setStep(form.dataset.pfx, 3);
    try { res.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {}
  }

  function previewFiles(inp) {
    var box = inp.closest("[data-field]"); var prev = box.querySelector("[data-prev]");
    box.dataset.mauCount = "0";
    var fs = Array.prototype.slice.call(inp.files || []);
    if (inp.multiple) {
      prev.innerHTML = "";
      fs.forEach(function (f) {
        if (/^image\//.test(f.type)) { var im = document.createElement("img"); im.alt = f.name; im.src = URL.createObjectURL(f); prev.appendChild(im); }
        else { var s = document.createElement("span"); s.className = "fn"; s.textContent = f.name; prev.appendChild(s); }
      });
      if (fs.length) { var n = document.createElement("span"); n.className = "fn"; n.textContent = fs.length + " tệp đã chọn"; prev.appendChild(n); }
    } else if (fs.length) {
      var fr = new FileReader();
      fr.onload = function () { prev.innerHTML = '<span class="fn"><b>' + esc(fs[0].name) + "</b><br>" + esc(String(fr.result).slice(0, 400)).replace(/\n/g, "<br>") + "</span>"; };
      fr.readAsText(fs[0]);
    }
  }

  function bindRoot(root) {
    root.addEventListener("submit", function (e) {
      var form = e.target.closest(".bgvf-form"); if (!form) return;
      e.preventDefault(); showResult(form, byId(form.dataset.obj));
    });
    root.addEventListener("change", function (e) { if (e.target.matches('.bgvf-form input[type=file]')) previewFiles(e.target); });
    root.addEventListener("click", function (e) {
      var t = e.target;
      var fill = t.closest("[data-bgvf-fill]");
      if (fill) { var fm = fill.closest(".bgvf-form"); fillSample(fm, byId(fm.dataset.obj)); return; }
      var dl = t.closest("[data-bgvf-dl]");
      if (dl) { setStep(dl.closest(".bgvf-form").dataset.pfx, 3); return; }
      var st = t.closest("[data-bgvf-step]");
      if (st) { setStep(st.dataset.pfx, +st.dataset.bgvfStep); return; }
      var nx = t.closest("[data-bgvf-next]");
      if (nx) {
        var p = nx.dataset.bgvfNext, s = STATE[p].step;
        if (s === 1 && !STATE[p].obj) { var first = (p === "map" ? document.getElementById("bgvf-modal") : document.getElementById("bgvf-page")).querySelector("[data-bgvf-obj]"); if (first) first.focus(); return; }
        if (s === 4) { setStep(p, 1); return; }
        setStep(p, s + 1);
        if (s + 1 === 4) { var g = (p === "map" ? document.getElementById("bgvf-modal") : document.getElementById("bgvf-page")).querySelector('.bgvf-form[data-obj="' + STATE[p].obj + '"]'); if (g) { var r = g.querySelector("[data-bgvf-res]"); if (r && r.hidden) { r.innerHTML = '<h4>Bước 4: Mở bản đồ 3D / Nhận tư vấn</h4><div class="bgvf-actions"><a class="bgvf-btn" href="' + MAP_URL + '">🗺 Mở bản đồ 3D</a><a class="bgvf-btn o" href="tel:1900588857">📞 Nhận tư vấn · ' + HOTLINE + "</a></div>"; r.hidden = false; } try { g.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (er) {} } }
        return;
      }
      var pv = t.closest("[data-bgvf-prev]");
      if (pv) { setStep(pv.dataset.bgvfPrev, STATE[pv.dataset.bgvfPrev].step - 1); return; }
      var ob = t.closest("[data-bgvf-obj]");
      if (ob) { openObj(ob.dataset.bgvfObj, ob.dataset.pfx); return; }
      if (t.closest("[data-bgvf-close]") || t.id === "bgvf-modal") closeModal();
    });
  }

  function objsHtml(pfx) {
    return '<div class="bgvf-objs" role="group" aria-label="7 nhóm đối tượng Bộ giá trị Gnhà">' + OBJ.map(function (o) {
      return '<button type="button" class="bgvf-obj" data-bgvf-obj="' + o.id + '" data-pfx="' + pfx + '"><span class="ic">' + o.ic + "</span><b>" + esc(o.ten) + "</b><small>" + esc(o.daura) + "</small></button>";
    }).join("") + "</div>";
  }

  function markObj(root, id) { root.querySelectorAll("[data-bgvf-obj]").forEach(function (b) { b.classList.toggle("on", b.dataset.bgvfObj === id); }); }

  /* ---------------- Trang Bộ giá trị ---------------- */
  function initPage() {
    if (document.getElementById("bgvf-page")) return;
    var sec = document.createElement("section");
    sec.id = "bgvf-page"; sec.className = "bgvf bgvf-sec"; sec.setAttribute("aria-label", "7 mẫu form nhập liệu theo 7 nhóm đối tượng");
    sec.innerHTML = '<div class="bgvf-card"><h2 class="bgvf-title">📝 7 mẫu form nhập liệu riêng cho 7 nhóm đối tượng</h2>' +
      '<p class="bgvf-sub">Bấm vào đối tượng của anh/chị để mở ngay form dùng thử riêng, tải file mẫu và xem đầu ra công việc thực tế. Miễn phí, xử lý ngay trên trình duyệt.</p>' +
      flowHtml("page") + objsHtml("page") +
      '<div class="bgvf-forms">' + OBJ.map(function (o) { return formHtml(o, "page").replace('class="bgvf-form"', 'class="bgvf-form" hidden'); }).join("") + "</div></div>";
    var hero = document.querySelector(".hero");
    if (hero && hero.parentNode) hero.parentNode.insertBefore(sec, hero.nextSibling); else document.body.appendChild(sec);
    bindRoot(sec);

    // Nâng 5 nhóm lọc lên đủ 7 đối tượng; bấm vào đối tượng là mở đúng form riêng
    var aud = document.querySelector(".aud");
    if (aud) {
      var all = aud.querySelector('[data-aud="all"]');
      aud.querySelectorAll("button:not(.all)").forEach(function (b) { b.hidden = true; b.setAttribute("data-bgvf-old", "1"); });
      OBJ.forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.dataset.aud = o.aud; b.dataset.bgvfAud = o.id; b.setAttribute("aria-pressed", "false");
        b.innerHTML = '<span class="ic">' + o.ic + "</span>" + esc(o.ten);
        b.addEventListener("click", function () {
          var orig = aud.querySelector('button[data-aud="' + o.aud + '"][data-bgvf-old]');
          if (orig) orig.click();
          aud.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          openObj(o.id, "page");
        });
        aud.appendChild(b);
      });
      var lbl = document.querySelector("#bo-loc .filters .lbl"); if (lbl) lbl.textContent = "Chọn 1 trong 7 đối tượng để mở form dùng thử riêng và xem đúng giá trị cần dùng";
    }
    var chip = Array.prototype.filter.call(document.querySelectorAll(".hero-chips span"), function (s) { return /5 nhóm khách/.test(s.textContent); })[0];
    if (chip) chip.textContent = "7 nhóm đối tượng · 7 form dùng thử riêng";
    var m = /^#form-([a-z-]+)$/.exec(location.hash || "");
    if (m && byId(m[1])) setTimeout(function () { openObj(m[1], "page"); }, 300);
  }

  /* ---------------- Bản đồ hợp nhất ---------------- */
  var modal = null;
  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "bgvf-modal"; modal.className = "bgvf bgvf-modal"; modal.hidden = true;
    modal.innerHTML = '<div class="bgvf-dialog" role="dialog" aria-modal="true" aria-label="Mẫu form Bộ giá trị Gnhà"><div class="bgvf-dh"><b data-bgvf-mtitle>Bộ giá trị Gnhà</b><button type="button" data-bgvf-close aria-label="Đóng">×</button></div><div class="bgvf-db">' +
      flowHtml("map") + objsHtml("map") + '<div class="bgvf-forms">' + OBJ.map(function (o) { return formHtml(o, "map").replace('class="bgvf-form"', 'class="bgvf-form" hidden'); }).join("") + "</div></div></div>";
    document.body.appendChild(modal);
    bindRoot(modal);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
    return modal;
  }
  function closeModal() { if (modal) modal.hidden = true; }
  function openModal(id) {
    ensureModal(); modal.hidden = false;
    showForm(modal, id, "map");
    modal.querySelector(".bgvf-db").scrollTop = 0;
  }
  function showForm(root, id, pfx) {
    var o = byId(id); if (!o) return;
    root.querySelectorAll(".bgvf-form").forEach(function (f) { f.hidden = f.dataset.obj !== id; });
    markObj(root, id);
    STATE[pfx].obj = id;
    var tt = root.querySelector("[data-bgvf-mtitle]"); if (tt) tt.textContent = "Mẫu form dành riêng cho: " + o.ten;
    setStep(pfx, 2);
  }
  function openObj(id, pfx) {
    if (pfx === "map") { openModal(id); return; }
    var root = document.getElementById("bgvf-page");
    showForm(root, id, "page");
    var f = root.querySelector('.bgvf-form[data-obj="' + id + '"]');
    if (f) setTimeout(function () { try { f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { f.scrollIntoView(); } }, 30);
    try { history.replaceState(null, "", "#form-" + id); } catch (e) {}
  }

  function ensureMapBox() {
    var p = document.getElementById("freepanel");
    var ex = p && p.querySelector(".bgvf-mapbox");
    if (ex) {
      var an = p.querySelector("#v7fsearch") || p.querySelector(".fp-who");
      if (an && an.parentNode === p && ex.nextSibling !== an) p.insertBefore(ex, an);
      return;
    }
    if (!p) return;
    var box = document.createElement("div");
    box.className = "bgvf bgvf-mapbox";
    box.innerHTML = '<p class="bgvf-mt">📝 7 đối tượng · bấm để mở form dùng thử riêng</p>' + objsHtml("map");
    box.insertAdjacentHTML("beforeend", '<div class="hnht-ns bgvf-ns" data-nsctx="bgv"><div class="hnht-ns-row"><b class="hnht-ns-t">💡 Gnhà gợi ý bước tiếp theo cho bạn:</b><div class="hnht-ns-b">' +
      '<button type="button" class="hnht-nsb-i" data-ns="t1">🧊 Quay lại Tra cứu 3D &amp; 3 thước đo hẻm</button>' +
      '<button type="button" class="hnht-nsb-i" data-ns="t4">🔒 Xem 6 thông tin pháp lý (Tầng 4)</button>' +
      '<a class="hnht-nsb-i" href="' + MAU + '02-checklist-phap-ly-truoc-dat-coc.docx" download="02-checklist-phap-ly-truoc-dat-coc.docx">⬇ Tải mẫu biểu .docx</a></div></div>' +
      '<button type="button" class="hnht-ask" data-ask="bgv">💬 Vướng chỗ nào? Hỏi trợ lý Gnhà dẫn tiếp</button></div>');
    var anchor = p.querySelector("#v7fsearch") || p.querySelector(".fp-who");
    if (anchor && anchor.parentNode === p) p.insertBefore(box, anchor);
    else { var hd = p.querySelector(".fp-head"); if (hd) p.insertBefore(box, hd.nextSibling); else p.appendChild(box); }
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-bgvf-obj]"); if (b) { e.stopPropagation(); openModal(b.dataset.bgvfObj); } });
  }
  function initMap() {
    ensureMapBox();
    var mo = new MutationObserver(function () { ensureMapBox(); });
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("click", function () { setTimeout(ensureMapBox, 50); }, true);
    var m = /[?&]form=([a-z-]+)/.exec(location.search);
    if (m && byId(m[1])) setTimeout(function () { openModal(m[1]); }, 1500);
  }

  function boot() {
    injectCSS();
    if (IS_MAP) initMap(); else initPage();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.BGVF = { open: function (id) { openObj(id, IS_MAP ? "map" : "page"); }, objects: OBJ.map(function (o) { return o.id; }) };
})();
