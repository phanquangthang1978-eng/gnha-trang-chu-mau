/* Gắn Bộ xem 3D Gnhà vào Tin đăng mẫu và Form Đăng tin BĐS 3D (Tự dựng 3D từ vài ảnh) · Gnhà tự viết */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mountTin() {
    var h = $("#g3nTin"); if (!h || h.classList.contains("g3n") || !window.GNHA3D) return;
    GNHA3D.viewer(h, { block: GNHA3D.SAMPLE.block, photos: GNHA3D.SAMPLE.photos, badge: "Gnhà 3D · Thửa 69, Tờ 11 · ranh thửa số hóa + ảnh thật 1046/17" });
  }
  var FILES = [];
  function formHtml() {
    return '<section class="g3f" id="g3f"><h4>🧊 Tự dựng mô hình 3D Gnhà từ vài ảnh</h4><p class="s">Chọn 2–6 ảnh (mặt tiền trước) + nhập diện tích, số tầng, số tờ/thửa. Gnhà tự dựng khối nhà 3D trên ranh thửa, tô phần lộ giới và ghép ảnh của bạn thành tour 3D có chiều sâu. Quyền lợi Gói Hội viên Môi giới 1.990.000 đ/năm.</p>' +
      '<div class="g3f-row"><div><label>Diện tích đất (m²)</label><input id="g3fA" inputmode="decimal" value="48,99"></div><div><label>Số tầng</label><input id="g3fF" inputmode="numeric" value="4"></div><div><label>Mặt tiền (m)</label><input id="g3fW" inputmode="decimal" value="3,53"></div>' +
      '<div><label>Số tờ</label><input id="g3fTo" inputmode="numeric" value="11"></div><div><label>Số thửa</label><input id="g3fTh" inputmode="numeric" value="69"></div><div><label>Hẻm / đường rộng (m)</label><input id="g3fH" inputmode="decimal" value="2,6"></div></div>' +
      '<div class="g3f-btns"><label class="up">📷 Chọn 2–6 ảnh từ máy<input id="g3fFiles" type="file" accept="image/*" multiple hidden></label><button type="button" data-g3f="mau">✨ Dùng 4 ảnh mẫu thử ngay</button><button type="button" class="go" data-g3f="go">🧊 Tự dựng mô hình 3D Gnhà ngay</button></div>' +
      '<div class="g3f-thumbs" id="g3fThumbs"></div><div class="g3f-out" id="g3fOut"></div><div class="g3f-note" id="g3fNote">Bản xem trước chạy ngay trên máy của bạn, chưa tải ảnh lên máy chủ.</div></section>';
  }
  function num(id, d) { var v = parseFloat(String(($("#" + id) || {}).value || "").replace(/\./g, "").replace(",", ".")); return isFinite(v) && v > 0 ? v : d; }
  function thumbs() { var t = $("#g3fThumbs"); if (t) t.innerHTML = FILES.map(function (f) { return '<img src="' + f.src + '" alt="' + esc(f.label) + '">'; }).join(""); }
  function build() {
    if (!FILES.length) useSample();
    var A = num("g3fA", 48.99), F = Math.max(1, Math.min(12, Math.round(num("g3fF", 4)))), W = Math.min(num("g3fW", 4), Math.sqrt(A) * 3), H = num("g3fH", 2.6);
    var to = (($("#g3fTo") || {}).value || "").trim(), th = (($("#g3fTh") || {}).value || "").trim(), sample = to === "11" && th === "69";
    var D = A / W, dLg, note;
    if (sample) { var s = GNHA3D.SAMPLE.block; dLg = 5.14 / W; note = "Đã khớp dữ liệu Gnhà Thửa " + th + ", Tờ " + to + ": lộ giới hẻm 5 m chiếm 5,14 m² (10,5%), hướng Tây Bắc."; }
    else { dLg = Math.max(0, (5 - H) / 2); note = "Lộ giới đang ước tính theo hẻm 5 m (lùi " + dLg.toFixed(2).replace(".", ",") + " m) · bản thật lấy từ lớp quy hoạch Gnhà theo Tờ " + esc(to || "?") + " / Thửa " + esc(th || "?") + "."; }
    dLg = Math.min(dLg, D * 0.5);
    var cfg = { block: { w: W, dSafe: D - dLg, dLg: dLg, floors: F, alley: H, facade: FILES[0].src, areaSafe: (D - dLg) * W, areaLg: dLg * W, area: A, huong: sample ? "Tây Bắc" : "theo sổ", frontDeg: sample ? 315 : 0, name: (th ? "Thửa " + th : "Thửa mới") + (to ? ", Tờ " + to : "") },
      photos: FILES.slice(0, 6), badge: "Gnhà tự dựng 3D · " + FILES.length + " ảnh của bạn + dữ liệu thửa Gnhà" };
    var out = $("#g3fOut"); out.classList.add("on"); out.innerHTML = '<div class="g3n-host"></div>';
    var host = out.firstChild; host.style.cssText = "position:absolute;inset:0";
    GNHA3D.viewer(host, cfg);
    var n = $("#g3fNote"); if (n) n.innerHTML = "✅ Đã dựng xong: khối nhà <b>" + F + " tầng</b> trên <b>" + String(A).replace(".", ",") + " m²</b> · tour 3D từ <b>" + FILES.length + " ảnh</b>. " + note;
    setTimeout(function () { try { out.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} }, 60);
  }
  function useSample() { FILES = GNHA3D.SAMPLE.photos.slice(0, 4).map(function (p) { return { src: p.src, label: p.label }; }); thumbs(); }
  function mountForm() {
    var box = $("#v4modal.on .box"); if (!box || $("#g3f", box) || !window.GNHA3D) return;
    var acts = $(".acts", box); var d = document.createElement("div"); d.innerHTML = formHtml();
    box.insertBefore(d.firstChild, acts || null); FILES = []; thumbs();
  }
  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "g3fFiles") {
      var fs = [].slice.call(e.target.files || [], 0, 6).filter(function (f) { return /^image\//.test(f.type); });
      FILES = fs.map(function (f, i) { return { src: URL.createObjectURL(f), label: i === 0 ? "Mặt tiền" : "Ảnh " + (i + 1) }; }); thumbs();
      var n = $("#g3fNote"); if (n) n.textContent = FILES.length < 2 ? "Nên chọn ít nhất 2 ảnh (ảnh đầu là mặt tiền)." : "Đã chọn " + FILES.length + " ảnh · bấm «Tự dựng mô hình 3D Gnhà ngay».";
    }
  });
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-g3f]"); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    if (b.dataset.g3f === "mau") { useSample(); var n = $("#g3fNote"); if (n) n.textContent = "Đã nạp 4 ảnh mẫu căn 1046/17 · bấm «Tự dựng mô hình 3D Gnhà ngay»."; }
    else build();
  }, true);
  function tick() { mountTin(); mountForm(); }
  document.addEventListener("click", function () { setTimeout(tick, 80); setTimeout(tick, 450); });
  setInterval(tick, 700);
  window.GNHA3DForm = { build: build, sample: useSample };
})();
