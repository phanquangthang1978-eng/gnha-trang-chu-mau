/* Gắn Bộ xem 3D Gnhà vào Tin đăng mẫu và Form Đăng tin BĐS 3D (Tự dựng 3D đúng thông số Sổ đỏ từ 2–6 ảnh) · Gnhà tự viết, 0 token */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mountTin() {
    var h = $("#g3nTin"); if (!h || h.classList.contains("g3n") || !window.GNHA3D) return;
    GNHA3D.viewer(h, { block: Object.assign({}, GNHA3D.SAMPLE.block), photos: GNHA3D.SAMPLE.photos, badge: "Gnhà 3D · Thửa 69, Tờ 11 · dữ liệu Gnhà + ảnh thật 1046/17" });
  }
  var FILES = [], VIEW = null;
  var F = [["g3fW", "ngang", "Chiều ngang thửa (m)", "4,1"], ["g3fD", "dai", "Chiều dài thửa (m)", "11,95"], ["g3fA", "dtSo", "Tổng DT thửa (m²)", "48,99"], ["g3fXD", "dtXd", "DT xây dựng / DT nhà (m²)", "48,99"],
    ["g3fAN", "dtAn", "Đất ở an toàn (m²)", "43,84"], ["g3fLG", "dtLg", "DT dính lộ giới (m²)", "5,14"], ["g3fF", "tang", "Số tầng", "4"], ["g3fCT", "caoTang", "Cao mỗi tầng (m)", "3,4"],
    ["g3fH", "hem", "Hẻm rộng (m)", "2,6"], ["g3fMT", "cachMt", "Cách mặt tiền đường lớn (m)", "36,98"], ["g3fGoc", "goc", "Góc mặt tiền la bàn (°)", "315"]];
  var PRE = { mau4: ["4,1", "11,95", "48,99", "48,99", "43,84", "5,14", "4", "3,4", "2,6", "36,98", "315", "11", "69", "Trường Sa"], mau2: ["5", "16", "80", "64", "80", "0", "2", "3,6", "4", "36,98", "315", "", "", "Trường Sa"] };
  var MAUSO = "Thửa đất số: 69; Tờ bản đồ số: 11\nĐịa chỉ: 1046/17 Trường Sa, P. Nhiêu Lộc, TP.HCM\nDiện tích: 48,99 m²; Kích thước: 4,1 x 11,95 m\nNhà ở: 1 trệt 3 lầu; Diện tích xây dựng: 48,99 m²\nDiện tích thuộc lộ giới: 5,14 m²; Đất ở an toàn: 43,84 m²\nHẻm rộng 2,6 m, cách mặt tiền đường Trường Sa 36,98 m; Hướng: Tây Bắc";
  function formHtml() {
    var C = window.GNHA3D ? GNHA3D.CC : {}, M = window.GNHA3D ? GNHA3D.MIEN : "";
    return '<section class="g3f" id="g3f"><h4>🧊 Tự dựng 3D Gnhà đúng thông số Sổ đỏ từ 2–6 ảnh</h4><p class="s">Nguồn số liệu chính là dữ liệu Gnhà của thửa (diện tích, ngang × dài, lộ giới, đất ở an toàn). Hệ thống đưa 2–6 ảnh tin đăng vào đúng khối nhà dựng theo sổ: sổ ghi 2 tầng dựng 2 tầng, 4 tầng dựng 4 tầng, đúng tỷ lệ ngang × dài, trên nền bản đồ Gnhà thật. Chạy ngay trên máy, không gửi ảnh đi đâu. Quyền lợi Gói Hội viên Môi giới 1.990.000 đ/năm.</p>' +
      '<div class="g3f-btns"><button type="button" data-g3f="pre" data-p="mau4">📗 Mẫu Sổ đỏ 1046/17 Trường Sa · 4 tầng</button><button type="button" data-g3f="pre" data-p="mau2">📘 Mẫu thử nhà 2 tầng</button></div>' +
      '<details class="g3f-doc"><summary>📄 Dán chữ trên Sổ đỏ để tự đọc thông số</summary><textarea id="g3fTxt" rows="4" placeholder="Dán hoặc gõ các dòng trên sổ: Diện tích…, Kích thước 4,1 x 11,95 m, 1 trệt 3 lầu, lộ giới…"></textarea><div class="g3f-btns"><button type="button" data-g3f="mauso">Dán chữ mẫu theo dữ liệu Gnhà 1046/17</button><button type="button" class="go" data-g3f="doc">🔎 Đọc thông số vào form</button></div></details>' +
      '<div class="g3f-row">' + F.map(function (f) { return '<div><label>' + f[2] + '</label><input id="' + f[0] + '" data-g3k="' + f[1] + '" inputmode="decimal" value="' + f[3] + '"></div>'; }).join("") +
      '<div><label>Tên đường lớn</label><input id="g3fDG" data-g3k="duong" value="Trường Sa"></div><div><label>Số tờ</label><input id="g3fTo" inputmode="numeric" value="11"></div><div><label>Số thửa</label><input id="g3fTh" inputmode="numeric" value="69"></div></div>' +
      '<div class="g3f-calc" id="g3fCalc"></div>' +
      '<div class="g3f-btns"><label class="up">📷 Chọn 2–6 ảnh từ máy<input id="g3fFiles" type="file" accept="image/*" multiple hidden></label><button type="button" data-g3f="mau">✨ Dùng 4 ảnh mẫu thử ngay</button><button type="button" class="go" data-g3f="go">🧊 Tự dựng mô hình 3D Gnhà ngay</button></div>' +
      '<div class="g3f-thumbs" id="g3fThumbs"></div><div class="g3f-out" id="g3fOut"></div><div class="g3f-note" id="g3fNote">Bản xem trước chạy ngay trên máy của bạn, chưa tải ảnh lên máy chủ. Đổi bất kỳ ô nào, khối 3D dựng lại ngay.</div>' +
      '<p class="g3f-cc"><b>Căn cứ:</b> ' + (C.nha || "") + " · " + (C.toado || "") + '<br><b>Đầu ra công việc thực tế:</b> link 3D + thông tin pháp lý gửi khách để chốt khách; kiểm tra ranh, lộ giới, hẻm trước khi đặt cọc.<br><span>' + M + "</span></p></section>";
  }
  function n(v) { v = String(v == null ? "" : v).trim().replace(/\s/g, ""); if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(v)) v = v.replace(/\./g, ""); v = parseFloat(v.replace(",", ".")); return isFinite(v) ? v : null; }
  function params() {
    var p = {}; F.forEach(function (f) { var v = n(($("#" + f[0]) || {}).value); if (v != null) p[f[1]] = v; });
    var dg = $("#g3fDG"); p.duong = dg && dg.value.trim() ? dg.value.trim() : "đường chính";
    var to = (($("#g3fTo") || {}).value || "").trim(), th = (($("#g3fTh") || {}).value || "").trim();
    p.name = (th ? "Thửa " + th : "Thửa mới") + (to ? ", Tờ " + to : ""); p.diaChi = to === "11" && th === "69" ? "1046/17 Trường Sa" : "theo hồ sơ khách nhập";
    if (FILES[0]) p.facade = FILES[0].src; p.anhThat = !!FILES[0]; return p;
  }
  function calc() {
    var c = $("#g3fCalc"); if (!c || !window.GNHA3D) return; var p = GNHA3D.normP(params()), a = p.ngang * p.dai, l = Math.abs(a - p.dtSo);
    function f2(x) { return (Math.round(x * 100) / 100).toFixed(2).replace(".", ","); }
    c.innerHTML = "Đối chiếu: Ngang × Dài = " + f2(p.ngang) + " × " + f2(p.dai) + " = <b>" + f2(a) + " m²</b> · Sổ " + f2(p.dtSo) + " m² · lệch " + f2(l) + " m² " + (l <= Math.max(0.5, p.dtSo * 0.01) ? "✅" : "⚠️ kiểm lại số đo") +
      " · Khối nhà <b>" + p.tang + " tầng × " + String(p.caoTang).replace(".", ",") + " m = " + String(Math.round(p.tang * p.caoTang * 10) / 10).replace(".", ",") + " m</b> · Hướng " + p.huong + " " + p.goc + "°";
  }
  function thumbs() { var t = $("#g3fThumbs"); if (t) t.innerHTML = FILES.map(function (f) { return '<img src="' + f.src + '" alt="' + esc(f.label) + '">'; }).join(""); }
  function build() {
    if (!FILES.length) useSample();
    var p = params(), cfg = { block: p, photos: FILES.slice(0, 6), badge: "Gnhà tự dựng 3D · " + FILES.length + " ảnh + thông số Sổ đỏ" };
    var out = $("#g3fOut"); out.classList.add("on"); out.innerHTML = '<div class="g3n-host"></div>';
    var host = out.firstChild; host.style.cssText = "position:absolute;inset:0";
    VIEW = GNHA3D.viewer(host, cfg);
    var q = GNHA3D.normP(p), nt = $("#g3fNote");
    if (nt) nt.innerHTML = "✅ Đã dựng xong: khối nhà <b>" + q.tang + " tầng</b> (cao " + String(Math.round(q.tang * q.caoTang * 10) / 10).replace(".", ",") + " m) trên thửa <b>" + String(q.ngang).replace(".", ",") + " × " + String(q.dai).replace(".", ",") + " m = " + String(q.dtSo).replace(".", ",") + " m²</b> · tour 3D từ <b>" + FILES.length + " ảnh</b>. Đổi số trong form, khối 3D dựng lại ngay.";
    calc(); setTimeout(function () { try { out.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} }, 60);
  }
  var deb = null;
  function live() { calc(); if (!VIEW) return; clearTimeout(deb); deb = setTimeout(function () { VIEW.setBlock(params()); }, 150); }
  function useSample() { FILES = GNHA3D.SAMPLE.photos.slice(0, 4).map(function (p) { return { src: p.src, label: p.label }; }); thumbs(); }
  function setVals(arr) { F.forEach(function (f, i) { var e = $("#" + f[0]); if (e) e.value = arr[i]; }); var a = $("#g3fTo"), b = $("#g3fTh"), d = $("#g3fDG"); if (a) a.value = arr[11]; if (b) b.value = arr[12]; if (d) d.value = arr[13]; live(); }
  /* đọc chữ trên sổ: tự viết bằng biểu thức chính quy, không gọi dịch vụ ngoài */
  function docSo(t) {
    var s = t.toLowerCase().replace(/\u00a0/g, " "), r = {}, m, N = "(\\d+(?:[.,]\\d+)*)";
    function g(re) { var x = s.match(re); return x ? n(x[x.length - 1]) : null; }
    if ((m = s.match(new RegExp(N + "\\s*m?\\s*[x×]\\s*" + N)))) { r.g3fW = n(m[1]); r.g3fD = n(m[2]); }
    var v;
    if ((v = g(/(?:chiều ngang|ngang|mặt tiền rộng)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*m/)) != null) r.g3fW = v;
    if ((v = g(/(?:chiều dài|dài)\s*[:=]?\s*(\d+(?:[.,]\d+)?)\s*m/)) != null) r.g3fD = v;
    if ((v = g(/diện tích(?: thửa| đất)?\s*[:=]\s*(\d+(?:[.,]\d+)*)\s*m/)) != null) r.g3fA = v;
    if ((v = g(/diện tích xây dựng\s*[:=]?\s*(\d+(?:[.,]\d+)*)/)) != null) r.g3fXD = v;
    if ((v = g(/lộ giới[^\d\n]{0,25}(\d+(?:[.,]\d+)*)\s*m/)) != null) r.g3fLG = v;
    if ((v = g(/(?:đất ở an toàn|an toàn)[^\d\n]{0,15}(\d+(?:[.,]\d+)*)\s*m/)) != null) r.g3fAN = v;
    if ((m = s.match(/(\d+)\s*trệt\s*(\d+)\s*lầu/)) || (m = s.match(/trệt\s*\+?\s*(\d+)\s*lầu/))) r.g3fF = m.length > 2 ? +m[1] + +m[2] : +m[1] + 1;
    else if ((v = g(/(?:số tầng|kết cấu)[^\d\n]{0,12}(\d+)/)) != null) r.g3fF = v; else if ((v = g(/(\d+)\s*tầng/)) != null) r.g3fF = v;
    if ((v = g(/cao[^\d\n]{0,12}(\d+(?:[.,]\d+)?)\s*m\s*\/\s*tầng/)) != null) r.g3fCT = v;
    if ((v = g(/hẻm[^\d\n]{0,12}(\d+(?:[.,]\d+)?)\s*m/)) != null) r.g3fH = v;
    if ((v = g(/cách[^\d\n]{0,40}(\d+(?:[.,]\d+)?)\s*m/)) != null) r.g3fMT = v;
    if ((m = s.match(/cách mặt tiền(?: đường)?\s+([a-zà-ỹ ]+?)\s+\d/))) r.g3fDG = m[1].replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); });
    var H8 = { "đông bắc": 45, "đông nam": 135, "tây nam": 225, "tây bắc": 315, "bắc": 0, "đông": 90, "nam": 180, "tây": 270 };
    if ((m = s.match(/hướng\s*[:=]?\s*(đông bắc|đông nam|tây nam|tây bắc|bắc|đông|nam|tây)/))) r.g3fGoc = H8[m[1]]; if ((v = g(/(\d{1,3})\s*°/)) != null) r.g3fGoc = v;
    if ((v = g(/tờ(?: bản đồ)?(?: số)?\s*[:=]?\s*(\d+)/)) != null) r.g3fTo = v; if ((v = g(/thửa(?: đất)?(?: số)?\s*[:=]?\s*(\d+)/)) != null) r.g3fTh = v;
    var k = 0; Object.keys(r).forEach(function (id) { var e = $("#" + id); if (e && r[id] != null) { e.value = typeof r[id] === "number" ? String(r[id]).replace(".", ",") : r[id]; k++; } });
    live(); return k;
  }
  function mountForm() {
    var box = $("#v4modal.on .box"); if (!box || $("#g3f", box) || !window.GNHA3D) return;
    var acts = $(".acts", box); var d = document.createElement("div"); d.innerHTML = formHtml();
    box.insertBefore(d.firstChild, acts || null); FILES = []; VIEW = null; thumbs(); calc();
  }
  document.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest("#g3f") && (e.target.dataset.g3k || /g3fTo|g3fTh/.test(e.target.id))) live(); });
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "g3fFiles") {
      var fs = [].slice.call(e.target.files || [], 0, 6).filter(function (f) { return /^image\//.test(f.type); });
      FILES = fs.map(function (f, i) { return { src: URL.createObjectURL(f), label: i === 0 ? "Mặt tiền" : "Ảnh " + (i + 1) }; }); thumbs();
      var nt = $("#g3fNote"); if (nt) nt.textContent = FILES.length < 2 ? "Nên chọn ít nhất 2 ảnh (ảnh đầu là mặt tiền)." : "Đã chọn " + FILES.length + " ảnh · bấm «Tự dựng mô hình 3D Gnhà ngay».";
    }
  });
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-g3f]"); if (!b) return;
    e.stopPropagation(); e.preventDefault(); var k = b.dataset.g3f, nt = $("#g3fNote");
    if (k === "mau") { useSample(); if (nt) nt.textContent = "Đã nạp 4 ảnh mẫu căn 1046/17 · bấm «Tự dựng mô hình 3D Gnhà ngay»."; }
    else if (k === "pre") { setVals(PRE[b.dataset.p]); if (nt) nt.textContent = b.dataset.p === "mau2" ? "Đã nạp mẫu thử nhà 2 tầng (5 × 16 m) · khối 3D đổi đúng 2 tầng." : "Đã nạp số liệu Gnhà thửa 69, tờ 11 (1046/17 Trường Sa)."; }
    else if (k === "mauso") { var t = $("#g3fTxt"); if (t) t.value = MAUSO; }
    else if (k === "doc") { var c = docSo((($("#g3fTxt") || {}).value) || ""); if (nt) nt.textContent = c ? "Đã đọc " + c + " thông số từ chữ trên sổ vào form · kiểm lại từng ô trước khi dựng." : "Chưa đọc được thông số nào, hãy dán đúng các dòng trên sổ."; }
    else build();
  }, true);
  function tick() { mountTin(); mountForm(); }
  document.addEventListener("click", function () { setTimeout(tick, 80); setTimeout(tick, 450); });
  setInterval(tick, 700);
  window.GNHA3DForm = { build: build, sample: useSample, docSo: docSo, params: params, get view() { return VIEW; } };
})();
