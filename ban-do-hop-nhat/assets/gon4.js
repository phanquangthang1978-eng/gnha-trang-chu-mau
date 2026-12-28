/* Gnhà · Màn hình xem thửa gọn: 1 ghim + 1 dải tóm tắt + 4 nút lớn. Các lớp nâng cao nằm trong «Thêm lớp ▾». */
(function () {
  "use strict";
  var PHOTOS = [
    { src: "./assets/sat-mosaic-z17.jpg", label: "1 · Đầu đường Trường Sa — ảnh vệ tinh thật quanh hẻm 1046" },
    { src: "./data/streetview-1046-17-hem.jpg", label: "2 · Dọc hẻm vào nhà 1046/17" },
    { src: "./data/nha_1046_hem_ngay.jpg", label: "3 · Khúc hẻm nhỏ nhất · hẻm ngay trước nhà 2,6 m" },
    { src: "./data/streetview-1046-17-cong.jpg", label: "4 · Cổng nhà 1046/17 Trường Sa" }
  ];
  var openedFs = false;


  function placePin(host) {
    var block = host.querySelector(".g3n-block");
    if (!block) return;
    var pin = block.querySelector(":scope > .gnha-target-pin");
    if (!pin) return;
    var labs = [].slice.call(block.querySelectorAll(".g3n-lb"));
    var target = null;
    labs.forEach(function (el) { if (!target && /tâm ranh thửa/.test(el.textContent) && el.style.transform) target = el; });
    var floors = labs.filter(function (el) { return /^T[1-6]$/.test(el.textContent.trim()) && el.style.transform; });
    if (!target && floors.length) target = floors[Math.floor(floors.length / 2)];
    if (!target) labs.forEach(function (el) { if (!target && /tầng/.test(el.textContent) && el.style.transform && el.style.opacity !== "0") target = el; });
    if (!target) return;
    var m = /translate\(([-0-9.]+)px,\s*([-0-9.]+)px\)/.exec(target.style.transform || "");
    if (!m) return;
    var box = target.parentElement || block;
    var lr = box.getBoundingClientRect(), br = block.getBoundingClientRect();
    pin.style.left = (lr.left - br.left + parseFloat(m[1])) + "px";
    pin.style.top = (lr.top - br.top + parseFloat(m[2]) + (window.innerWidth < 700 ? 78 : 28)) + "px";
    pin.hidden = false;
  }

  function tinHost() {
    var list = document.querySelectorAll(".g3n");
    for (var i = 0; i < list.length; i++) {
      if (list[i].querySelector(".g3n-block") || list[i].classList.contains("g3n-fs")) return list[i];
    }
    return list[0] || null;
  }

  function apiOf(host) {
    var body = host.querySelector(".g3n-body");
    var b = host.querySelector(".g3n-block");
    return (body && body.__g3) || (b && b.__g3) || host.__g3 || null;
  }

  function clickSel(host, sel) {
    var el = host.querySelector(sel);
    if (el) el.click();
  }

  function setLayer(host, k, v) {
    var api = apiOf(host);
    if (api && api.layer) api.layer(k, v);
  }

  function ensureBlock(host) {
    var m = host.querySelector('[data-g3m="block"]');
    if (m && !m.classList.contains("on")) m.click();
  }

  function mark(host, key) {
    host.querySelectorAll(".g4-bar button").forEach(function (b) { b.classList.toggle("on", b.dataset.g4 === key); });
  }

  function showPhotos(host, on) {
    host.classList.toggle("g4-photos-on", !!on);
  }

  function planning(host, on, pct) {
    host.classList.toggle("g4-qh", !!on);
    if (!on) {
      setLayer(host, "vt", 1);
      setLayer(host, "qh", true);
      setLayer(host, "lg", true);
      setLayer(host, "hem", true);
      return;
    }
    var p = pct == null ? 100 : pct;
    setLayer(host, "vt", 1 - p / 100);
    setLayer(host, "qh", false);
    setLayer(host, "lg", true);
    setLayer(host, "hem", false);
    setLayer(host, "nha", true);
  }

  function buildUi(host) {
    if (host.dataset.g4 === "1") return;
    host.dataset.g4 = "1";
    host.classList.add("g4");

    var sum = document.createElement("div");
    sum.className = "g4-sum";
    sum.textContent = "Hẻm hiện hữu 2,6 m (nhỏ nhất 1,69 m) · Lộ giới 5 m · Dính 5,14 m²";
    host.appendChild(sum);

    var more = document.createElement("button");
    more.type = "button";
    more.className = "g4-more";
    more.textContent = "Thêm lớp ▾";
    host.appendChild(more);

    var legend = document.createElement("div");
    legend.className = "g4-legend";
    legend.innerHTML = "<b>Lớp quy hoạch chuẩn Gnhà</b><br><i style=\"background:#d9dde3\"></i>Xám nhạt: hẻm hiện hữu (hẻm nhỏ nhất & hẻm trước nhà)<br><i style=\"background:#6b7280\"></i>Xám đậm: lộ giới mở rộng<br><i style=\"background:#f4a261\"></i>Cam: đất ở";
    host.appendChild(legend);

    var slide = document.createElement("label");
    slide.className = "g4-slide";
    slide.innerHTML = '<span>Nhà thật</span><input type="range" min="0" max="100" value="100" aria-label="Độ rõ lớp quy hoạch Gnhà"><span>Quy hoạch</span>';
    host.appendChild(slide);
    slide.querySelector("input").addEventListener("input", function () {
      planning(host, true, Number(this.value));
    });

    var photos = document.createElement("div");
    photos.className = "g4-photos";
    photos.innerHTML = '<div class="stage"><img class="big" alt="Ảnh thực tế hẻm và nhà"><div class="cap"></div></div><div class="steps"></div>';
    var steps = photos.querySelector(".steps");
    PHOTOS.forEach(function (ph, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = ph.label.split(" — ")[0];
      b.addEventListener("click", function () { showPhoto(i); });
      steps.appendChild(b);
    });
    host.appendChild(photos);
    function showPhoto(i) {
      photos.querySelector("img.big").src = PHOTOS[i].src;
      photos.querySelector(".cap").textContent = PHOTOS[i].label;
      [].forEach.call(steps.children, function (b, k) { b.classList.toggle("on", k === i); });
    }
    showPhoto(0);

    var drawer = document.createElement("div");
    drawer.className = "g4-drawer";
    drawer.innerHTML = "<h4>Lớp nâng cao</h4>";
    var items = [
      ["Ảnh thật (tour)", function () { clickSel(host, '[data-g3m="tour"]'); }],
      ["Cảnh quan 3D", function () { clickSel(host, '[data-g3m="canhquan"], [data-g3m="cq"]'); var b = [].find.call(host.querySelectorAll("button"), function (x) { return /Cảnh quan 3D/.test(x.textContent); }); if (b) b.click(); }],
      ["Ẩn / hiện nhà 3D", function () { ensureBlock(host); clickSel(host, '[data-g3k="nha"]'); }],
      ["6 lớp chi tiết", function () { ensureBlock(host); host.classList.add("g4-adv"); clickSel(host, '.g3n-tools [data-g3p="lop"]'); }],
      ["Thông số Sổ đỏ", function () { ensureBlock(host); host.classList.add("g4-adv"); clickSel(host, '.g3n-tools [data-g3p="so"]'); }],
      ["Độ cao nền · địa hình đồi núi", function () { ensureBlock(host); host.classList.add("g4-adv"); var api = apiOf(host); if (api && api.layer) api.layer("dc", true); clickSel(host, '.g3n-tools [data-g3p="lop"]'); }],
      ["Ngập lụt · độ lún", function () { ensureBlock(host); var api = apiOf(host); if (api && api.layer) api.layer("ngap", true); }],
      ["Tiện ích xung quanh", function () { ensureBlock(host); setLayer(host, "ti", true); }],
      ["Chỉ đường tới nơi (Google Maps)", function () { var a = host.querySelector("[data-g3-dir]"); if (a && a.href && a.href !== "#") window.open(a.href, "_blank", "noopener"); }],
      ["Xoay tự động", function () { clickSel(host, '[data-g3a="auto"]'); }]
    ];
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = it[0];
      b.addEventListener("click", function () { it[1](); drawer.classList.remove("on"); });
      drawer.appendChild(b);
    });
    host.appendChild(drawer);
    more.addEventListener("click", function () { drawer.classList.toggle("on"); });

    var legal = document.createElement("div");
    legal.className = "g4-legal";
    legal.innerHTML = '<button type="button" class="x" aria-label="Đóng">×</button><h4>Kiểm tra pháp lý thửa này</h4><p>Mở 6 thông tin: Quy hoạch, Định giá, Giá khai thuế, Bảng giá đất, Xây dựng, Ngăn chặn.</p>' +
      '<a class="pri" href="./index.html?tab=tra-cuu">Mở khóa tra lẻ 99.000 đ/lượt</a>' +
      '<a class="navy" href="../dich-vu-hoi-vien-moi-gioi.html">Gói lượt · Hội viên</a>' +
      '<a class="navy" href="../dich-vu-kiem-tra-bds-tron-goi.html">Trọn gói Luật sư 3.000.000 đ</a>' +
      '<a class="tel" href="tel:1900588857">Gọi 1900 58 88 57</a>';
    host.appendChild(legal);
    legal.querySelector(".x").addEventListener("click", function () { legal.classList.remove("on"); });

    var bar = document.createElement("div");
    bar.className = "g4-bar";
    bar.innerHTML =
      '<button type="button" data-g4="real">1. Xem hẻm &amp; nhà thật</button>' +
      '<button type="button" data-g4="rot">2. Quay 3D ngay hẻm</button>' +
      '<button type="button" data-g4="qh">3. Bật quy hoạch Gnhà</button>' +
      '<button type="button" class="sale" data-g4="law">4. Kiểm tra pháp lý thửa này</button>';
    host.appendChild(bar);

    var ask = document.createElement("button");
    ask.type = "button";
    ask.className = "g4-ask";
    ask.textContent = "💬 Vướng chỗ nào? Hỏi trợ lý Gnhà dẫn tiếp";
    host.appendChild(ask);

    var box = document.createElement("div");
    box.className = "g4-askbox";
    box.setAttribute("role", "dialog");
    box.innerHTML = '<button type="button" class="x" aria-label="Đóng">×</button>' +
      '<h4>Trợ lý Gnhà dẫn tiếp</h4><p class="where"></p>' +
      '<div class="qs"><button type="button" data-q="hem">Hẻm vào nhà rộng bao nhiêu?</button><button type="button" data-q="qh">Quy hoạch thửa này thế nào?</button><button type="button" data-q="free">Xem miễn phí được gì?</button><button type="button" data-q="gia">Mở thông tin pháp lý giá bao nhiêu?</button></div>' +
      '<p class="ans"></p>' +
      '<button type="button" class="go"></button>' +
      '<a class="tel" href="tel:1900588857">Gọi 1900 58 88 57</a>' +
      '<a class="g4-zl" href="https://zalo.me/g/unnppt225" target="_blank" rel="noopener">Gửi ảnh Sổ đỏ qua Zalo</a>';
    host.appendChild(box);

    function stepName() {
      if (host.classList.contains("g4-photos-on")) return "đang xem ảnh hẻm & nhà thật";
      if (host.classList.contains("g4-qh")) return "đang bật lớp quy hoạch Gnhà";
      if (legal.classList.contains("on")) return "đang mở phần kiểm tra pháp lý";
      var on = host.querySelector(".g4-bar button.on");
      if (on && on.dataset.g4 === "rot") return "đang quay 3D ngay hẻm";
      return "đang xem mô hình 3D thửa";
    }
    function refreshWhere() {
      box.querySelector(".where").textContent = "Anh/chị đang ở thửa 69, tờ 11 · 1046/17 Trường Sa — " + stepName() + ".";
    }
    var nextKey = "law";
    function answer(q) {
      var ans = box.querySelector(".ans"), go = box.querySelector(".go");
      if (q === "hem") {
        ans.textContent = "Hẻm hiện hữu ngay trước nhà rộng 2,6 m; khúc hẻm nhỏ nhất trên lối vào là 1,69 m; lộ giới hẻm quy hoạch là 5 m. Bấm «1. Xem hẻm & nhà thật» để xem ảnh từng đoạn.";
        go.textContent = "1. Xem hẻm & nhà thật"; nextKey = "real";
      } else if (q === "qh") {
        ans.textContent = "Bấm «3. Bật quy hoạch Gnhà» để xem lớp quy hoạch: xám nhạt là hẻm hiện hữu, xám đậm là lộ giới mở rộng, cam là đất ở. Kết quả quy hoạch chi tiết có đóng dấu là thông tin trả phí, chỉ mở sau khi thanh toán.";
        go.textContent = "3. Bật quy hoạch Gnhà"; nextKey = "qh";
      } else if (q === "free") {
        ans.textContent = "Xem trước miễn phí gồm: độ ngập, độ lún, độ cao nền và tiện ích xung quanh. Mục nào chưa có số liệu sẽ ghi «Chưa có dữ liệu». 6 thông tin pháp lý chỉ mở khi thanh toán.";
        go.textContent = "Xem độ ngập, độ lún, tiện ích"; nextKey = "free";
      } else {
        ans.textContent = "Tra lẻ 99.000 đ/lượt · 1 tháng 300.000 đ · 3 tháng 750.000 đ · 6 tháng 1.200.000 đ · 12 tháng 1.500.000 đ · Chuyên gia 1–1 1.000.000 đ · Trọn gói 6 thông tin có Luật sư 3.000.000 đ. Bộ giá trị miễn phí 100%.";
        go.textContent = "4. Kiểm tra pháp lý thửa này"; nextKey = "law";
      }
    }
    function openAsk() {
      drawer.classList.remove("on");
      refreshWhere();
      answer(host.classList.contains("g4-qh") ? "qh" : "gia");
      box.classList.add("on");
    }
    ask.addEventListener("click", function () { if (box.classList.contains("on")) box.classList.remove("on"); else openAsk(); });
    box.querySelector(".x").addEventListener("click", function () { box.classList.remove("on"); });
    box.querySelector(".qs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-q]");
      if (b) answer(b.dataset.q);
    });
    box.querySelector(".go").addEventListener("click", function () {
      box.classList.remove("on");
      if (nextKey === "free") {
        ensureBlock(host);
        var api = apiOf(host);
        if (api && api.layer) api.layer("ngap", true);
        setLayer(host, "ti", true);
        return;
      }
      var t = bar.querySelector('button[data-g4="' + nextKey + '"]');
      if (t) t.click();
    });
    bar.addEventListener("click", function () { box.classList.remove("on"); });

    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-g4]");
      if (!b) return;
      var k = b.dataset.g4;
      drawer.classList.remove("on");
      if (k !== "law") legal.classList.remove("on");
      if (k === "real") {
        showPhotos(host, true);
        planning(host, false);
        host.classList.remove("g4-qh");
        mark(host, "real");
      } else if (k === "rot") {
        showPhotos(host, false);
        ensureBlock(host);
        planning(host, false);
        host.classList.remove("g4-qh");
        setLayer(host, "vt", 0.85);
        var api = apiOf(host);
        if (api && api.setAuto) api.setAuto(true);
        if (api && api.go) api.go("khu");
        mark(host, "rot");
      } else if (k === "qh") {
        showPhotos(host, false);
        ensureBlock(host);
        slide.querySelector("input").value = "100";
        planning(host, true, 100);
        mark(host, "qh");
      } else if (k === "law") {
        legal.classList.toggle("on");
        mark(host, "law");
      }
    });
  }

  function maybeFullscreen() {
    if (!/^#tin\/lvs/.test(location.hash) && !/^#tin$/.test(location.hash)) return;
    var host = tinHost();
    if (!host) return;
    buildUi(host);
    placePin(host);
    if (!openedFs && !host.classList.contains("g3n-fs")) {
      var fs = host.querySelector('[data-g3a="fs"]');
      if (fs) { fs.click(); openedFs = true; }
    }
    // đóng panel nếu đang mở
    host.querySelectorAll(".g3n-pn").forEach(function (p) { if (!host.classList.contains("g4-adv")) p.hidden = true; });
  }

  function boot() {
    maybeFullscreen();
    setTimeout(maybeFullscreen, 800);
    setTimeout(maybeFullscreen, 1800);
    setTimeout(maybeFullscreen, 3200);
    setInterval(function () { document.querySelectorAll(".g3n.g4").forEach(placePin); }, 250);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.addEventListener("hashchange", function () { openedFs = false; setTimeout(maybeFullscreen, 500); });
  setInterval(maybeFullscreen, 1200);
})();
