/* Gnhà v10 – lớp «3D trước»: khi tra / bấm / mở tin một thửa, khối «3D thửa đất» hiện ĐẦU TIÊN,
   bên dưới giữ nguyên thông tin Gnhà như hiện nay. Chỉ chạy trên các bản sao v10/v7. */
(function () {
  "use strict";
  var me = document.currentScript && document.currentScript.src;
  var BASE = (function () { try { return new URL(".", me).href; } catch (e) { return "./assets/v10/"; } })();
  var ROOT = (function () { try { return new URL("../../", me).href; } catch (e) { return "./"; } })();
  var SDP = "https://phanquangthang1978-eng.github.io/gnha-tai-lieu/d/so-do-pro-gnha/";
  var fmt = function (n, d) { return window.GnhaThua3D ? window.GnhaThua3D.fmt(n, d) : String(n); };

  function floodText(info) {
    if (!info || info.nbMean == null) return "Chưa có dữ liệu";
    var diff = info.ground - info.nbMean;
    if (diff <= -0.5) return "Thấp hơn quanh vùng " + fmt(-diff) + " m";
    if (diff >= 0.5) return "Cao hơn quanh vùng " + fmt(diff) + " m";
    return "Ngang vùng xung quanh";
  }

  function blockHtml(o) {
    var photos = (o.photos || []).map(function (p) { return '<img src="' + p[0] + '" alt="' + p[1] + '" loading="lazy">'; }).join("");
    return '<section class="v10-3d" data-v10="' + o.key + '" aria-label="3D thửa đất">' +
      '<div class="hd"><b>3D thửa đất</b><span class="free">MIỄN PHÍ</span></div>' +
      '<p class="sub">' + o.sub + '</p>' +
      '<div class="t3d-slot"></div>' +
      '<div class="figs">' +
        '<div class="fig"><small>Cao độ nền (DEM)</small><b class="v-cao">…</b></div>' +
        '<div class="fig fig-ngap"><small>Ngập</small><div class="v-ngap-gon"><b class="v-ngap">Đang tính…</b></div><em>Ước tính tham khảo</em></div>' +
        '<div class="fig muted"><small>Độ lún</small><b>đang cập nhật</b></div>' +
      '</div>' +
      (photos ? '<div class="photos">' + photos + "</div>" : "") +
      '<div class="acts"><button type="button" class="btn3d" data-v10-video>🎥 Quay video / Đăng tin 3D</button>' +
      (o.hoso ? '<a class="btn3d alt" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="' + SDP + '" target="_blank" rel="noopener">Hồ sơ định vị tài sản</a>' : "") +
      "</div>" +
      '<p class="msg" hidden></p>' +
      '<p class="note">Cao độ từ mô hình độ cao DEM SRTM 30 m, chỉ để tham khảo. ' + o.note + ' Quy hoạch, lộ giới và tra cứu pháp lý đầy đủ mở theo gói tra cứu của Gnhà như hiện nay.</p>' +
      "</section>";
  }

  var NGAP_BASE = BASE + "data/truongsa/thua.geojson";
  function floodBadge(block) {
    var box = block.querySelector(".v-ngap-gon");
    if (!box || box.__done) return;
    box.__done = 1;
    var N = window.GnhaNgap;
    if (!N) { box.innerHTML = '<b>Chưa có dữ liệu</b>'; return; }
    fetch(NGAP_BASE).then(function (r) { return r.json(); }).then(function (gj) { return N.kiemTra(gj); }).then(function (kq) {
      N.renderGon(box, kq);
      box.setAttribute("data-muc", kq.muc || "");
    }).catch(function () { box.innerHTML = '<b>Chưa có dữ liệu</b>'; });
  }

  /* v7: bỏ khung 3D cũ trong mục 1, thay bằng liên kết lên khối 3D ở đầu */
  function dedupeSection1() {
    var s1 = document.getElementById("gaS1New");
    if (!s1 || s1.__v10dedupe) return;
    if (!document.querySelector('#gaBody [data-v10="kq"]')) return;
    s1.__v10dedupe = 1;
    var area = "";
    var f = s1.querySelector(".ga-s1f");
    if (f) area = f.outerHTML;
    s1.innerHTML = '<a class="v10-xem3d" href="#" data-v10-up>🧊 Xem 3D ở trên ↑</a>' + area;
    s1.classList.add("v10-s1link");
  }
  function fill(block, parcelId, floors) {
    var slot = block.querySelector(".t3d-slot");
    if (!slot || slot.__done) return;
    slot.__done = 1;
    var api = window.GnhaThua3D.mount(slot, { parcelId: parcelId, floors: floors, onReady: function (info) {
      block.querySelector(".v-cao").textContent = fmt(info.ground) + " m";
      floodBadge(block);
    } });
    var btn = block.querySelector("[data-v10-video]");
    var msg = block.querySelector(".msg");
    btn.addEventListener("click", function () {
      var cv = api && api.canvas;
      if (!cv || !cv.captureStream || !window.MediaRecorder) {
        msg.hidden = false; msg.textContent = "Trình duyệt này chưa quay được video. Anh/chị dùng chức năng quay màn hình của điện thoại khi mô hình đang xoay.";
        return;
      }
      var mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].filter(function (m) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m); })[0] || "";
      var chunks = [], rec;
      try { rec = new MediaRecorder(cv.captureStream(30), mime ? { mimeType: mime } : undefined); } catch (e) { msg.hidden = false; msg.textContent = "Chưa quay được video trên trình duyệt này."; return; }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function () {
        var type = rec.mimeType || "video/webm";
        var blob = new Blob(chunks, { type: type });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "gnha-3d-thua-dat." + (/mp4/.test(type) ? "mp4" : "webm");
        document.body.appendChild(a); a.click(); a.remove();
        btn.disabled = false; btn.textContent = "🎥 Quay video / Đăng tin 3D";
        msg.hidden = false; msg.textContent = "Đã quay xong video 3D một vòng (bản mẫu: video lưu về máy, chưa đăng tin lên máy chủ).";
      };
      btn.disabled = true; btn.textContent = "● Đang quay 12 giây…";
      msg.hidden = false; msg.textContent = "Đang quay mô hình 3D đang xoay, có thước độ cao nền.";
      rec.start();
      setTimeout(function () { if (rec.state !== "inactive") rec.stop(); }, 12000);
    });
  }

  /* ---------- Màn tra cứu: đầu «Kết quả kiểm tra» ---------- */
  function lookup() {
    dedupeSection1();
    var body = document.getElementById("gaBody");
    if (!body || body.querySelector('[data-v10="kq"]')) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = blockHtml({ key: "kq", hoso: true,
      sub: "Mô hình 3D của chính thửa đang tra, kèm cao độ nền và ngập ước tính.",
      note: "Bản mẫu: mô hình 3D hiện dùng dữ liệu thửa mẫu 1046/17 Trường Sa.",
      photos: [["./data/streetview-1046-17-cong.jpg", "Cổng nhà 1046/17 Trường Sa"], ["./data/streetview-1046-17-hem.jpg", "Hẻm vào nhà"], ["./data/nha_1046_mattien.jpg", "Mặt tiền nhà"], ["./data/nha_1046_hem_ngay.jpg", "Hẻm ngay trước nhà"]] });
    var block = wrap.firstChild;
    body.insertBefore(block, body.firstChild);
    fill(block, "lvs", 4);
  }

  /* ---------- Tin đăng: đầu «Chi tiết tin đăng», trước thư viện ảnh ---------- */
  function listing() {
    var body = document.getElementById("pBody");
    if (!body) return;
    var gal = body.querySelector(".galwrap");
    if (!gal || body.querySelector('[data-v10="tin"]')) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = blockHtml({ key: "tin", hoso: false,
      sub: "Mô hình 3D địa hình của thửa gắn với tin đăng này.",
      note: "Bản mẫu: tin đăng mẫu, mô hình 3D dùng địa hình mẫu khu Trường Sa, TP.HCM.",
      photos: [] });
    var block = wrap.firstChild;
    gal.parentNode.insertBefore(block, gal);
    fill(block, "lvs", 4);
  }

  /* ---------- Trang chủ: thẻ thửa trên bản đồ đầu trang ---------- */
  function homeCard() {
    var card = document.getElementById("parcel-card"), body = document.getElementById("pc-body");
    if (!card || !body || card.hidden || body.querySelector('[data-v10="home"]')) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = blockHtml({ key: "home", hoso: false,
      sub: "Mô hình 3D địa hình khu vực thửa.",
      note: "Thửa minh họa trên trang chủ; mô hình 3D dùng địa hình mẫu khu Trường Sa, TP.HCM.",
      photos: [] });
    var block = wrap.firstChild;
    body.insertBefore(block, body.firstChild);
    fill(block, "lvs", 3);
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-v10-up]");
    if (!a) return;
    e.preventDefault();
    var top = document.querySelector('#gaBody [data-v10="kq"]');
    if (top) top.scrollIntoView({ behavior: "smooth", block: "start" });
    var body = document.getElementById("gaBody"); if (body) body.scrollTop = 0;
  });
  function start() {
    lookup(); dedupeSection1(); listing(); homeCard();
    var mo = new MutationObserver(function () { lookup(); listing(); homeCard(); });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
