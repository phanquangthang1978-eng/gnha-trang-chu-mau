/* Gnhà v10 – bộ chuyển: dùng mô-đun 3D dùng chung (bản của Sổ đỏ Pro, assets/v10/lib/gnha-thua3d.js)
   qua cùng API GnhaThua3D.mount(el, { parcelId, floors, geojson, dem, onReady }) mà lớp «3D trước» đang gọi.
   Mô-đun chung dựng 3D cho bất kỳ thửa nào (DEM 30/90 m + nền bản đồ Gnhà). Nếu mô-đun chung lỗi, quay về bản nhẹ. */
(function () {
  "use strict";
  var me = document.currentScript && document.currentScript.src;
  var BASE = (function () { try { return new URL(".", me).href; } catch (e) { return "./assets/v10/"; } })();
  var lite = window.GnhaThua3D;
  var adapterObj = null;
  var shared = null, loading = null;
  function loadShared() {
    if (shared) return Promise.resolve(shared);
    if (loading) return loading;
    loading = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = BASE + "lib/gnha-thua3d.js?v=1";
      s.onload = function () { shared = window.GnhaThua3D; if (adapterObj) window.GnhaThua3D = adapterObj; ok(shared); };
      s.onerror = function () { no(new Error("không tải được mô-đun 3D chung")); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function mount(el, opt) {
    opt = opt || {};
    var api = { el: el, canvas: null, module: "chung" };
    el.__t3d = api;
    loadShared().then(function (S) {
      var gj = opt.geojson || BASE + "data/truongsa/thua.geojson";
      var dem = opt.dem || BASE + "data/truongsa/dem30.json";
      var A = S.mount(el, { geojson: gj, dem: dem, thongSo: { tang: opt.floors || 4 }, maTinh: opt.maTinh || '79', ngapJs: false, anh: [],
        onReady: function (A2) {
          api.inner = A2;
          api.canvas = el.querySelector("canvas.gt3-cv");
          var so = A2 && A2.so;
          if (opt.onReady) opt.onReady({ ground: so ? so.caoDoNen : null, nbMean: so && so.vung150 ? so.vung150.tb : null, so: so });
        } });
      api.shared = A;
      if (A && A.ready && A.ready.catch) A.ready.catch(function (e) { console.warn('v10 shared ready fail', e); fallback(); });
    }).catch(function (e) { console.warn('v10 shared load fail', e); fallback(); });
    function fallback() {
      if (api.module === "nhe" || !lite || el.querySelector('.gt3')) return;
      api.module = "nhe"; console.warn('v10 fallback 3D nhẹ');
      el.__t3d = null; el.innerHTML = "";
      var a = lite.mount(el, opt);
      api.canvas = a && a.canvas;
    }
    return api;
  }
  adapterObj = { mount: mount, fmt: lite && lite.fmt ? lite.fmt : function (n, d) { if (n == null || isNaN(n)) return '—'; return Number(n).toLocaleString('vi-VN', { minimumFractionDigits: d == null ? 1 : d, maximumFractionDigits: d == null ? 1 : d }); }, loadData: lite && lite.loadData, __adapter: true };
  window.GnhaThua3D = adapterObj;
})();
