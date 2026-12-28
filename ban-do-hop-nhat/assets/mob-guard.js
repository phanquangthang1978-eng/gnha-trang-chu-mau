/* Gnhà · Chống giựt trên điện thoại (nạp đầu tiên).
   1) Khi ngón tay đang vuốt hoặc vừa cuộn xong < 450 ms: tạm hoãn các vòng lặp trang trí (setInterval >= 250 ms) để không vẽ lại DOM giữa lúc cuộn.
   2) Bỏ qua sự kiện resize chỉ do thanh địa chỉ Safari co giãn (chiều ngang không đổi, chiều cao đổi < 160 px). */
(function () {
  "use strict";
  var mq = window.matchMedia ? window.matchMedia("(max-width: 980px)") : { matches: false };
  var touching = false, last = 0;
  function now() { return Date.now(); }
  window.__hnBusy = function () { return mq.matches && (touching || now() - last < 450); };
  document.addEventListener("touchstart", function () { touching = true; }, { capture: true, passive: true });
  document.addEventListener("touchmove", function () { touching = true; last = now(); }, { capture: true, passive: true });
  function end() { touching = false; last = now(); }
  document.addEventListener("touchend", end, { capture: true, passive: true });
  document.addEventListener("touchcancel", end, { capture: true, passive: true });
  document.addEventListener("scroll", function () { last = now(); }, { capture: true, passive: true });

  var _si = window.setInterval;
  window.setInterval = function (fn, ms) {
    if (typeof fn === "function" && (ms || 0) >= 250) {
      var f = fn, rest = Array.prototype.slice.call(arguments, 2);
      fn = function () { if (window.__hnBusy()) return; return f.apply(this, rest); };
      return _si.call(window, fn, ms);
    }
    return _si.apply(window, arguments);
  };

  var W = window.innerWidth, H = window.innerHeight;
  window.__hnRzSig = true;
  window.addEventListener("resize", function () {
    var w = window.innerWidth, h = window.innerHeight;
    var sig = !mq.matches || w !== W || Math.abs(h - H) >= 160;
    window.__hnRzSig = sig;
    if (sig) { W = w; H = h; }
  });
  var _ael = window.addEventListener;
  window.addEventListener = function (type, fn, opt) {
    if (type === "resize" && typeof fn === "function" && !fn.__hnRz) {
      var f = fn;
      fn = function (e) { if (mq.matches && window.__hnRzSig === false) return; return f.call(this, e); };
      fn.__hnRz = 1;
    }
    return _ael.call(window, type, fn, opt);
  };
})();
