/* Gnhà · Bảng dưới trên điện thoại: tràn 2 mép, thanh kéo 3 nấc (Thu gọn ~24% · Vừa ~52% · Bung tràn ~96%) + nút Bung toàn màn hình / Thu gọn.
   Gnhà tự thiết kế và tự viết 100%. */
(function () {
  "use strict";
  var mq = window.matchMedia("(max-width: 980px)");
  var SNAP = { min: 0.24, mid: 0.52, full: 0.96 };
  var SHEETS = [
    { sel: "#panel", scroll: ".panel-scroll", head: "#p2head", label: "Bảng đang xem" },
    { sel: "#hnSheet", scroll: ".hn-m2-b", head: ".hn-m2-h", label: "Menu tương tác" },
    { sel: "#freepanel", scroll: ".fp-body", head: ".fp-head", label: "Bộ giá trị miễn phí" },
    { sel: "#v6free", scroll: ".v6-fb", head: ".v6-fh", label: "Bộ giá trị miễn phí" },
    { sel: "#hnModal .hn-mbox", self: true, label: "Mẫu kết quả" },
    { sel: "#v4modal .box", self: true, label: "Đăng tin 3D" }
  ];
  function H() { return window.innerHeight || document.documentElement.clientHeight; }
  function px(k) { return Math.round(H() * SNAP[k]); }
  function setH(el, h) { el.style.setProperty("--hn-bs-h", Math.round(h) + "px"); }
  function setSnap(el, k) {
    el.dataset.snap = k; setH(el, px(k));
    if (el.id === "panel" && k !== "min") el.classList.remove("closed");
    var b = el.querySelector(":scope > .hn-bsg button");
    if (b) { b.textContent = k === "full" ? "⤡ Thu gọn" : "⤢ Bung toàn màn hình"; b.setAttribute("aria-label", b.textContent); }
    if (el.id === "panel" && window.map && window.map.invalidateSize) setTimeout(function () { try { window.map.invalidateSize(); } catch (e) {} }, 300);
  }
  function nearest(h, v) {
    var H0 = H(), r = h / H0;
    if (v < -0.6) return r > SNAP.mid + 0.02 ? "full" : "mid";
    if (v > 0.6) return r < SNAP.mid - 0.02 ? "min" : "mid";
    var best = "mid", d = 9;
    Object.keys(SNAP).forEach(function (k) { var dd = Math.abs(SNAP[k] - r); if (dd < d) { d = dd; best = k; } });
    return best;
  }
  function drag(el, zone) {
    if (zone.__hnDrag) return; zone.__hnDrag = 1;
    var y0 = 0, h0 = 0, moved = false, active = false, lastY = 0, lastT = 0, vel = 0;
    function start(y) { active = true; moved = false; y0 = lastY = y; lastT = Date.now(); vel = 0; h0 = el.getBoundingClientRect().height; }
    function move(y) {
      if (!active) return false;
      if (!moved && Math.abs(y - y0) < 6) return false;
      if (!moved) { moved = true; el.classList.add("hn-drag"); }
      var h = Math.max(H() * 0.16, Math.min(H() * 0.985, h0 - (y - y0)));
      var t = Date.now(); if (t > lastT) vel = (y - lastY) / (t - lastT); lastY = y; lastT = t;
      setH(el, h); return true;
    }
    function end() {
      if (!active) return; active = false; el.classList.remove("hn-drag");
      if (moved) { setSnap(el, nearest(el.getBoundingClientRect().height, vel)); zone.__hnJustDragged = Date.now(); }
    }
    zone.addEventListener("touchstart", function (e) { if (!mq.matches || e.touches.length !== 1) return; start(e.touches[0].clientY); }, { passive: true });
    zone.addEventListener("touchmove", function (e) { if (move(e.touches[0].clientY)) e.preventDefault(); }, { passive: false });
    zone.addEventListener("touchend", end, { passive: true });
    zone.addEventListener("touchcancel", end, { passive: true });
    zone.addEventListener("pointerdown", function (e) { if (!mq.matches || e.pointerType === "touch") return; if (e.target.closest("button,a,input,select,textarea")) return; start(e.clientY); try { zone.setPointerCapture(e.pointerId); } catch (x) {} });
    zone.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; move(e.clientY); });
    zone.addEventListener("pointerup", function (e) { if (e.pointerType === "touch") return; end(); });
    zone.addEventListener("pointercancel", function (e) { if (e.pointerType === "touch") return; end(); });
    zone.addEventListener("click", function (e) { if (zone.__hnJustDragged && Date.now() - zone.__hnJustDragged < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  function grip(el, cfg) {
    var g = el.querySelector(":scope > .hn-bsg");
    if (!g) {
      g = document.createElement("div"); g.className = "hn-bsg"; g.setAttribute("role", "presentation");
      g.innerHTML = '<span class="hn-bsg-bar" aria-hidden="true"></span><div class="hn-bsg-row"><small>Kéo thanh để bung / thu gọn · ' + cfg.label + '</small><button type="button" data-hn-bsfull="1"></button></div>';
      el.insertBefore(g, el.firstChild);
      drag(el, g);
      setSnap(el, el.dataset.snap || "mid");
    }
    if (cfg.head) { var hd = el.querySelector(cfg.head); if (hd) { hd.classList.add("hn-bs-head"); drag(el, hd); } }
  }
  function apply() {
    var on = mq.matches;
    SHEETS.forEach(function (cfg) {
      document.querySelectorAll(cfg.sel).forEach(function (el) {
        if (!on) { el.classList.remove("hn-bs", "hn-bs-self"); return; }
        el.classList.add("hn-bs"); if (cfg.self) el.classList.add("hn-bs-self");
        grip(el, cfg);
      });
    });
    document.documentElement.style.setProperty("--hn-bs-min", px("min") + "px");
  }
  /* Nút Bung toàn màn hình / Thu gọn: bắt ở window (trước mọi trình xử lý khác) */
  window.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-hn-bsfull]"); if (!b) return;
    var el = b.closest(".hn-bs"); if (!el) return;
    e.stopPropagation(); e.preventDefault();
    setSnap(el, el.dataset.snap === "full" ? "mid" : "full");
  }, true);
  /* Chỉ một bảng dưới mở cùng lúc trên điện thoại */
  document.addEventListener("click", function (e) {
    if (!mq.matches) return;
    var t = e.target.closest && e.target.closest("#hnTabs [data-hn-tab]"); if (!t) return;
    if (t.dataset.hnTab !== "free") { var fp = document.querySelector("#freepanel.on"); if (fp) fp.classList.remove("on"); var fb = document.querySelector("#freebtn"); if (fb) fb.style.display = ""; }
    setTimeout(apply, 30);
  }, true);
  document.addEventListener("click", function () { if (mq.matches) setTimeout(apply, 60); });
  var lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastW && mq.matches) return; lastW = window.innerWidth;
    apply(); document.querySelectorAll(".hn-bs").forEach(function (el) { setSnap(el, el.dataset.snap || "mid"); });
  });
  if (mq.addEventListener) mq.addEventListener("change", apply);
  function boot() { apply(); setInterval(apply, 900); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.HNBS = { snap: function (sel, k) { var el = document.querySelector(sel); if (el) setSnap(el, k); }, apply: apply };
})();
