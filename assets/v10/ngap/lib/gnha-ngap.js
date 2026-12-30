/*! GnhaNgap – lớp nguy cơ ngập mưa & triều cho Sổ đỏ Pro (TP.HCM). Bản thử 30/12/2026.
 *  GnhaNgap.kiemTra(geojsonParcel[, opt]) -> Promise<ketQua>
 *  GnhaNgap.renderThe(el, ketQua)  : thẻ «Nguy cơ ngập» đầy đủ (màn hình, PDF báo cáo, hồ sơ ngân hàng)
 *  GnhaNgap.renderGon(el, ketQua)  : huy hiệu gọn cho tin đăng 3D / hồ sơ đăng tin, chạm để mở thẻ đầy đủ
 *  GnhaNgap.htmlThe(ketQua)        : chuỗi HTML của thẻ đầy đủ, dùng cho bản in/PDF
 *  GnhaNgap.htmlGon(ketQua)        : chuỗi HTML huy hiệu gọn
 *  Dữ liệu: data/diem_ngap_tphcm.js, data/trieu_cuong_tphcm.js, data/dem_hcm_meta.js + dem_hcm_srtm30.png,
 *           data/nguy_co_ngap_meta.js + nguy_co_ngap_aqueduct_hcm.png (đường dẫn tính từ vị trí file này, đổi bằng GnhaNgap.cauHinh({dataBase}))
 */
(function (root) {
  "use strict";
  var NHAN = "Ước tính tham khảo, độ ngập thực tế phụ thuộc cốt nền từng căn";
  var selfUrl = (typeof document !== "undefined" && document.currentScript && document.currentScript.src) || "";
  var cfg = { dataBase: selfUrl ? selfUrl.replace(/lib\/[^\/]*$/, "data/") : "data/" };
  var MAU = {
    xanh: { nen: "#E7F6EC", vien: "#1E8E3E", chu: "#146C2E", dam: "#1E8E3E" },
    vang: { nen: "#FFF6DB", vien: "#E0A100", chu: "#8A5A00", dam: "#F2B705" },
    do: { nen: "#FDECEA", vien: "#D93025", chu: "#A50E0E", dam: "#D93025" },
    xam: { nen: "#F1F3F4", vien: "#9AA0A6", chu: "#3C4043", dam: "#9AA0A6" }
  };

  // ---------- hình học phẳng theo mét ----------
  function ringsOf(gj) {
    if (!gj) return [];
    if (gj.type === "FeatureCollection") return gj.features.reduce(function (a, f) { return a.concat(ringsOf(f)); }, []);
    if (gj.type === "Feature") return ringsOf(gj.geometry);
    if (gj.type === "Polygon") return [gj.coordinates[0]];
    if (gj.type === "MultiPolygon") return gj.coordinates.map(function (p) { return p[0]; });
    if (gj.type === "Point") return [[gj.coordinates]];
    if (gj.type === "GeometryCollection") return gj.geometries.reduce(function (a, g) { return a.concat(ringsOf(g)); }, []);
    return [];
  }
  function geomParts(g) { // -> list of {pts:[[lon,lat]], line:bool}
    if (!g) return [];
    if (g.type === "Point") return [{ pts: [g.coordinates], line: false }];
    if (g.type === "MultiPoint") return g.coordinates.map(function (c) { return { pts: [c], line: false }; });
    if (g.type === "LineString") return [{ pts: g.coordinates, line: true }];
    if (g.type === "MultiLineString") return g.coordinates.map(function (c) { return { pts: c, line: true }; });
    if (g.type === "Polygon") return g.coordinates.map(function (c) { return { pts: c, line: true }; });
    if (g.type === "MultiPolygon") return g.coordinates.reduce(function (a, p) { return a.concat(p.map(function (c) { return { pts: c, line: true }; })); }, []);
    if (g.type === "GeometryCollection") return g.geometries.reduce(function (a, x) { return a.concat(geomParts(x)); }, []);
    return [];
  }
  function projector(lat0) { var k = Math.cos(lat0 * Math.PI / 180); return function (c) { return [c[0] * 111320 * k, c[1] * 110574]; }; }
  function dPointSeg(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1], wx = p[0] - a[0], wy = p[1] - a[1];
    var L = vx * vx + vy * vy, t = L ? (wx * vx + wy * vy) / L : 0; t = Math.max(0, Math.min(1, t));
    var dx = wx - t * vx, dy = wy - t * vy; return Math.sqrt(dx * dx + dy * dy);
  }
  function orient(a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); }
  function segInt(a, b, c, d) {
    var o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
    return (o1 * o2 < 0) && (o3 * o4 < 0);
  }
  function dSegSeg(a, b, c, d) {
    if (segInt(a, b, c, d)) return 0;
    return Math.min(dPointSeg(a, c, d), dPointSeg(b, c, d), dPointSeg(c, a, b), dPointSeg(d, a, b));
  }
  function inRing(p, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function distParcelToPart(rings, part) {
    var best = Infinity;
    var q = part.pts;
    // điểm của đối tượng nằm trong thửa
    for (var r = 0; r < rings.length; r++) if (inRing(q[0], rings[r])) return 0;
    // đỉnh thửa nằm trên đoạn? (bỏ qua: khoảng cách đoạn-đoạn đã bao phủ)
    for (var r2 = 0; r2 < rings.length; r2++) {
      var ring = rings[r2];
      if (part.line && inRing(ring[0], q) && q.length > 3) return 0;
      for (var i = 0; i < ring.length; i++) {
        var a = ring[i], b = ring[(i + 1) % ring.length];
        if (!part.line) { best = Math.min(best, dPointSeg(q[0], a, b)); continue; }
        for (var j = 0; j < q.length - 1; j++) { best = Math.min(best, dSegSeg(a, b, q[j], q[j + 1])); if (best === 0) return 0; }
      }
    }
    return best;
  }
  function centroid(rings) {
    var sx = 0, sy = 0, n = 0;
    rings.forEach(function (r) { r.forEach(function (c) { sx += c[0]; sy += c[1]; n++; }); });
    return n ? [sx / n, sy / n] : null;
  }

  // ---------- tải dữ liệu ----------
  var cache = {};
  function loadScript(name, globalName) {
    if (root[globalName]) return Promise.resolve(root[globalName]);
    if (cache[name]) return cache[name];
    cache[name] = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = cfg.dataBase + name; s.async = true;
      s.onload = function () { root[globalName] ? res(root[globalName]) : rej(new Error("Không đọc được " + name)); };
      s.onerror = function () { rej(new Error("Không tải được " + name)); };
      document.head.appendChild(s);
    });
    return cache[name];
  }
  function loadPng(name) {
    if (cache[name]) return cache[name];
    cache[name] = new Promise(function (res, rej) {
      var img = new Image(); img.crossOrigin = "anonymous";
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
        res({ d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height });
      };
      img.onerror = function () { rej(new Error("Không tải được " + name)); };
      img.src = cfg.dataBase + name;
    });
    return cache[name];
  }
  var ready = null;
  function taiDuLieu() {
    if (ready) return ready;
    ready = Promise.all([
      loadScript("diem_ngap_tphcm.js", "GNHA_NGAP_DIEM"),
      loadScript("trieu_cuong_tphcm.js", "GNHA_NGAP_TRIEU"),
      loadScript("dem_hcm_meta.js", "GNHA_NGAP_DEM").then(function (m) { return loadPng("dem_hcm_srtm30.png").then(function (p) { return { m: m, p: p }; }); }).catch(function () { return null; }),
      loadScript("nguy_co_ngap_meta.js", "GNHA_NGAP_HAZARD").then(function (m) { return loadPng("nguy_co_ngap_aqueduct_hcm.png").then(function (p) { return { m: m, p: p }; }); }).catch(function () { return null; })
    ]).then(function (a) { return { diem: a[0], trieu: a[1], dem: a[2], hz: a[3] }; });
    return ready;
  }
  function px(img, m, lon, lat) {
    var c = Math.floor((lon - m.lon0) / m.dx), r = Math.floor((lat - m.lat0) / m.dy);
    if (c < 0 || r < 0 || c >= img.w || r >= img.h) return null;
    var i = (r * img.w + c) * 4; return [img.d[i], img.d[i + 1], img.d[i + 2]];
  }
  function demAt(dem, lon, lat) {
    if (!dem) return null;
    var v = px(dem.p, dem.m, lon, lat); if (!v || v[2] === 0) return null;
    return ((v[0] << 8) | v[1]) - dem.m.offset;
  }
  function demThongKe(dem, rings, cen) {
    if (!dem) return null;
    var vals = [], m = dem.m;
    // lấy mẫu các ô DEM 30 m có tâm nằm trong thửa; nếu thửa nhỏ hơn 1 ô thì lấy ô chứa tâm + 8 ô quanh
    var xs = [], ys = [];
    rings.forEach(function (r) { r.forEach(function (c) { xs.push(c[0]); ys.push(c[1]); }); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    for (var lon = x0; lon <= x1 + m.dx; lon += m.dx) for (var lat = y1; lat <= y0 - m.dy; lat += -m.dy) {
      if (rings.some(function (r) { return inRing([lon, lat], r); })) { var v = demAt(dem, lon, lat); if (v != null) vals.push(v); }
    }
    var quanh = [];
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { var v2 = demAt(dem, cen[0] + i * m.dx, cen[1] + j * m.dy); if (v2 != null) quanh.push(v2); }
    if (!vals.length) vals = quanh.slice();
    if (!vals.length) return null;
    var s = quanh.slice().sort(function (a, b) { return a - b; });
    return { min: Math.min.apply(null, vals), max: Math.max.apply(null, vals), tb: vals.reduce(function (a, b) { return a + b; }, 0) / vals.length,
      tam: demAt(dem, cen[0], cen[1]), trung_vi_quanh_tam: s.length ? s[Math.floor(s.length / 2)] : null, so_o: vals.length };
  }
  function hzAt(hz, lon, lat) {
    if (!hz) return null;
    var v = px(hz.p, hz.m, lon, lat); if (!v) return null;
    return { lop: v[0], sau_rp100_m: v[1] / 100, sau_rp10_m: v[2] / 100 };
  }

  function fmtM(m) { return m == null ? "—" : (m < 1000 ? Math.round(m) + " m" : (m / 1000).toFixed(1).replace(".", ",") + " km"); }
  function fmtCm(cm) { var s = Math.round(Math.abs(cm)); return (cm >= 0 ? "+" : "−") + s + " cm"; }
  function fmtSo(x, n) { return x == null ? "—" : x.toFixed(n == null ? 2 : n).replace(".", ","); }

  // ---------- kiểm tra ----------
  function kiemTra(parcel, opt) {
    opt = opt || {};
    return taiDuLieu().then(function (D) {
      var ringsLL = ringsOf(parcel);
      if (!ringsLL.length) throw new Error("Không đọc được ranh thửa GeoJSON");
      var cen = centroid(ringsLL);
      var pr = projector(cen[1]);
      var rings = ringsLL.map(function (r) { return r.map(pr); });
      var kq = { nhan: NHAN, tam: { lon: +cen[0].toFixed(6), lat: +cen[1].toFixed(6) }, nguon: [] };

      // (a) ngập mưa + điểm triều đã công bố
      var gan = { mua: null, trieu: null };
      D.diem.features.forEach(function (f) {
        if (!f.geometry) return;
        var best = Infinity;
        geomParts(f.geometry).forEach(function (part) {
          var p2 = { pts: part.pts.map(pr), line: part.line };
          best = Math.min(best, distParcelToPart(rings, p2));
        });
        var loai = f.properties.loai;
        if (!gan[loai] || best < gan[loai].khoang_cach_m) gan[loai] = { khoang_cach_m: best, f: f.properties };
      });
      function moTa(g) {
        if (!g) return null;
        var p = g.f;
        return { ten: p.ten, duong: p.duong, khoang_cach_m: Math.round(g.khoang_cach_m), muc_do_cong_bo: p.muc_do, nguon: p.nguon,
          phuong_xa: p.phuong_xa, dinh_vi: p.dinh_vi, id: p.id, trong_hoac_sat: g.khoang_cach_m <= 50, gan: g.khoang_cach_m <= 300 };
      }
      var mua = moTa(gan.mua), trieuDiem = moTa(gan.trieu);
      kq.ngap_mua = {
        diem_gan_nhat: mua,
        ket_luan: !mua ? "Chưa có dữ liệu" : mua.trong_hoac_sat ? "Thửa nằm trong hoặc sát điểm/tuyến ngập do mưa đã công bố" : mua.gan ? "Thửa ở gần điểm/tuyến ngập do mưa đã công bố (≤ 300 m)" : "Không thấy điểm ngập do mưa đã công bố trong 300 m",
        muc: !mua ? "xam" : mua.trong_hoac_sat ? "do" : mua.gan ? "vang" : "xanh"
      };
      kq.diem_ngap_trieu_cong_bo = trieuDiem;

      // (b) triều cường: cao độ nền so với đỉnh triều
      var T = D.trieu, dinh = T.dinh_dung_de_so_sanh.gia_tri_m;
      var dem = demThongKe(D.dem, ringsLL, cen);
      var caoDo = opt.caoDoNenM != null ? opt.caoDoNenM : (dem ? dem.trung_vi_quanh_tam : null);
      var nguonCaoDo = opt.caoDoNenM != null ? "Cao độ nền do người dùng/hồ sơ cung cấp" : "SRTM 30 m (EGM96), trung vị 9 ô quanh tâm thửa";
      var tri = { dinh_trieu_m: dinh, dinh_trieu_mo_ta: T.dinh_dung_de_so_sanh.mo_ta, tram: T.tram, he_cao_do_trieu: T.he_cao_do,
        cao_do_nen_m: caoDo == null ? null : +(+caoDo).toFixed(2), nguon_cao_do: nguonCaoDo, dem: dem,
        thang_dinh_trieu: T.thang_dinh_trieu, diem_ngap_trieu_gan_nhat: trieuDiem };
      if (caoDo == null) { tri.chenh_cm = null; tri.ket_luan = "Chưa có cao độ nền cho thửa này"; tri.muc = "xam"; }
      else {
        var ch = (caoDo - dinh) * 100; tri.chenh_cm = Math.round(ch);
        var saiSo = opt.caoDoNenM != null ? 30 : 300; tri.sai_so_cm = saiSo;
        tri.chenh_hien_thi = fmtCm(ch) + " ± " + (saiSo >= 100 ? (saiSo / 100).toFixed(0) + " m" : saiSo + " cm");
        if (ch < -saiSo) { tri.ket_luan = "Nền thửa thấp hơn đỉnh triều khoảng " + Math.round(-ch) + " cm"; tri.muc = "do"; }
        else if (ch <= saiSo) { tri.ket_luan = "Nền thửa xấp xỉ đỉnh triều trong phạm vi sai số; chưa loại trừ được ngập triều"; tri.muc = "vang"; }
        else { tri.ket_luan = "Nền thửa (theo mô hình địa hình) cao hơn đỉnh triều khoảng " + Math.round(ch) + " cm"; tri.muc = "xanh"; }
        tri.luu_y_sai_so = opt.caoDoNenM != null ? "So sánh theo cao độ được cung cấp." :
          "SRTM 30 m là mô hình bề mặt (gồm cả mái nhà, cây), sai số vài mét, hệ cao độ EGM96; chênh giữa EGM96 và hệ cao độ của số liệu triều chưa kiểm được. Không thay cho đo cốt nền thực địa.";
      }
      if (trieuDiem && trieuDiem.trong_hoac_sat) { tri.muc = "do"; tri.ket_luan += ". Thửa nằm trong/sát điểm ngập triều cường đã công bố: " + trieuDiem.ten; }
      else if (trieuDiem && trieuDiem.gan && tri.muc === "xanh") { tri.muc = "vang"; tri.ket_luan += ". Cách điểm ngập triều cường đã công bố " + fmtM(trieuDiem.khoang_cach_m); }
      kq.ngap_trieu = tri;

      // (c) bản đồ nguy cơ toàn cầu
      var hz = hzAt(D.hz, cen[0], cen[1]);
      var tenLop = D.hz ? D.hz.m.lop : {};
      kq.nguy_co_toan_cau = hz ? { lop: hz.lop, ten: tenLop[String(hz.lop)] || "", sau_rp10_m: hz.sau_rp10_m, sau_rp100_m: hz.sau_rp100_m,
        muc: hz.lop === 2 ? "do" : hz.lop === 1 ? "vang" : "xanh", nguon: D.hz.m.nguon, luu_y: D.hz.m.luu_y } :
        { lop: null, ten: "Ngoài phạm vi dữ liệu hoặc chưa tải được", muc: "xam" };

      // kết luận chung
      var mucs = [kq.ngap_mua.muc, tri.muc, kq.nguy_co_toan_cau.muc];
      var thuongXuyen = (trieuDiem && trieuDiem.trong_hoac_sat) || (mua && mua.trong_hoac_sat);
      var co = (mua && mua.gan) || (trieuDiem && trieuDiem.gan) || tri.muc === "vang" || tri.muc === "do" || (hz && hz.lop >= 1);
      if (thuongXuyen) { kq.muc = "do"; kq.ket_luan = "Thường xuyên ngập"; }
      else if (co) { kq.muc = "vang"; kq.ket_luan = "Có nguy cơ ngập"; }
      else if (mucs.indexOf("xam") >= 0 && !dem) { kq.muc = "xam"; kq.ket_luan = "Chưa đủ dữ liệu"; }
      else { kq.muc = "xanh"; kq.ket_luan = "Không có nguy cơ ngập"; }
      kq.quy_tac = "Đỏ: thửa nằm trong/sát (≤ 50 m) điểm ngập mưa hoặc ngập triều đã công bố. Vàng: có điểm ngập đã công bố trong 300 m, hoặc nền không cao hơn đỉnh triều quá sai số, hoặc bản đồ toàn cầu có ngập. Xanh: không thuộc các trường hợp trên.";

      kq.nguon = [
        { ten: "Phòng CSGT TP.HCM: 83 điểm ngập do mưa lớn và 39 điểm ngập do triều cường (Tuổi Trẻ, 07/10/2026)", link: "https://tuoitre.vn/danh-sach-122-diem-ngap-do-mua-lon-trieu-cuong-tai-tphcm-100261007160246997.htm" },
        { ten: "Sở Xây dựng TP.HCM: 23 tuyến đường ngập khi triều vượt báo động (Thanh Niên, 21/11/2025)", link: "https://thanhnien.vn/danh-sach-23-tuyen-duong-bi-ngap-nuoc-do-trieu-cuong-o-tphcm-185251120195250754.htm" },
        { ten: "Đỉnh triều Phú An 1,78 m (06/11/2025), Sở NN-MT TP.HCM", link: "https://giaoduc.edu.vn/co-quan-chuc-nang-tp-hcm-thong-tin-ve-dot-trieu-cuong-vuot-ky-luc-thang-11/" },
        { ten: "Đỉnh triều Nhà Bè 1,78 m (18/10/2024), Đài KTTV khu vực Nam Bộ (VnExpress)", link: "https://vnexpress.net/nha-dan-bi-co-lap-ngay-trieu-cuong-o-tp-hcm-cao-nhat-tu-dau-nam-4805869.html" },
        { ten: "Cao độ nền: SRTM 30 m (USGS), hệ EGM96", link: "https://earthexplorer.usgs.gov/" },
        { ten: "Bản đồ nguy cơ ngập toàn cầu WRI Aqueduct Floods v2 (CC BY)", link: "https://datasets.wri.org/datasets/aqueduct-floods-hazard-maps" },
        { ten: "Định vị điểm ngập theo tên đường: © OpenStreetMap contributors (ODbL)", link: "https://www.openstreetmap.org/copyright" }
      ];
      return kq;
    });
  }

  // ---------- hiển thị ----------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var cssDone = false;
  var CSS = null;
  function cssText() {
    if (CSS != null) return CSS;
    CSS = [
      ".gn-the{font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;border:1px solid #E3E6EA;border-radius:16px;background:#fff;max-width:560px;overflow:hidden;color:#1F2328;box-shadow:0 2px 10px rgba(0,0,0,.06)}",
      ".gn-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 16px 0;font-weight:700;font-size:16px}",
      ".gn-hd .gn-tag{font-size:11px;font-weight:600;color:#6B7280;border:1px solid #E3E6EA;border-radius:999px;padding:2px 8px}",
      ".gn-verdict{margin:10px 16px;border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:12px;border:2px solid}",
      ".gn-dot{width:22px;height:22px;border-radius:50%;flex:0 0 22px;box-shadow:0 0 0 4px rgba(255,255,255,.7)}",
      ".gn-verdict b{font-size:22px;line-height:1.2}",
      ".gn-row{padding:10px 16px;border-top:1px solid #EEF0F3}",
      ".gn-row h4{margin:0 0 4px;font-size:14px;display:flex;align-items:center;gap:6px}",
      ".gn-row .gn-main{font-size:14px;line-height:1.45}",
      ".gn-row .gn-sub{font-size:12.5px;color:#4B5563;margin-top:3px;line-height:1.45}",
      ".gn-pill{display:inline-block;font-size:12px;font-weight:600;border-radius:999px;padding:1px 8px;margin-left:4px}",
      ".gn-water{position:relative;height:150px;margin-top:8px;border-radius:12px;overflow:hidden;background:linear-gradient(#F4F9FF,#E3EEFB);border:1px solid #D6E4F5}",
      ".gn-water .gn-ground{position:absolute;left:0;width:46%;bottom:0;background:linear-gradient(#CBB28C,#A98C63);border-right:2px solid #8C7049;border-top:3px solid #7A5F3B}",
      ".gn-water .gn-wl{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(rgba(56,140,225,.55),rgba(29,111,209,.7));border-top:2px solid #1558B0}",
      ".gn-water .gn-nenline{position:absolute;left:0;width:46%;border-top:2px dashed #5B4630}",
      ".gn-water .gn-dinhline{position:absolute;left:0;right:0;border-top:2px dashed #1558B0;opacity:.8}",
      ".gn-water .gn-lbl{position:absolute;font-size:11.5px;font-weight:600;padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.85)}",
      ".gn-water .gn-house{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:54px}",
      ".gn-ctl{display:flex;justify-content:flex-end;margin-top:6px}",
      ".gn-btn{font:600 12.5px Inter,system-ui,sans-serif;border:1px solid #B9C8DA;background:#fff;color:#1F3A5F;border-radius:999px;padding:6px 14px;min-height:32px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,.06)}",
      ".gn-btn[aria-pressed=true]{background:#E8F1FB;border-color:#1D6FD1;color:#1558B0}",
      ".gn-btn:hover{background:#F3F7FC}.gn-btn:focus-visible{outline:2px solid #1D6FD1;outline-offset:2px}",
      ".gn-ft{padding:10px 16px 12px;border-top:1px solid #EEF0F3;background:#FAFBFC;font-size:11.5px;color:#4B5563;line-height:1.5}",
      ".gn-ft b{color:#1F2328}",
      ".gn-gon{display:inline-flex;align-items:center;gap:8px;border:1.5px solid;border-radius:999px;padding:6px 12px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;background:#fff}",
      ".gn-gon .gn-dot{width:12px;height:12px;flex-basis:12px;box-shadow:none}",
      ".gn-gon .gn-caret{font-size:11px;opacity:.7}",
      ".gn-pop{margin-top:8px}",
      "@media print{.gn-btn,.gn-ctl{display:none!important}.gn-the{box-shadow:none;break-inside:avoid}}"
    ].join("\n");
    return CSS;
  }
  function css() {
    if (cssDone || typeof document === "undefined") return; cssDone = true;
    var st = document.createElement("style");
    st.textContent = cssText();
    document.head.appendChild(st);
  }
  function pill(muc, txt) { var c = MAU[muc] || MAU.xam; return '<span class="gn-pill" style="background:' + c.nen + ';color:' + c.chu + '">' + esc(txt) + "</span>"; }

  function dongMua(kq) {
    var m = kq.ngap_mua, d = m.diem_gan_nhat;
    if (!d) return '<div class="gn-main">Chưa có dữ liệu</div>';
    return '<div class="gn-main"><b>' + esc(d.ten) + "</b> · cách " + fmtM(d.khoang_cach_m) + pill(m.muc, m.ket_luan) + "</div>" +
      '<div class="gn-sub">Mức độ công bố: ' + esc(d.muc_do_cong_bo || d.muc_do || "nguồn không ghi") + (d.phuong_xa ? " · " + esc(d.phuong_xa) : "") + (d.dinh_vi === "chua_kiem_duoc" ? " · vị trí điểm: chưa kiểm được" : "") + "</div>";
  }
  function dongTrieu(kq) {
    var t = kq.ngap_trieu;
    var s = '<div class="gn-main">Nền thửa <b>' + fmtSo(t.cao_do_nen_m) + " m</b> · đỉnh triều <b>" + fmtSo(t.dinh_trieu_m) + " m</b> (Phú An 06/11/2025, Nhà Bè 18/10/2024) · chênh <b>" + esc(t.chenh_hien_thi || "—") + "</b>" + pill(t.muc, t.muc === "do" ? "Nguy cơ cao" : t.muc === "vang" ? "Cần lưu ý" : t.muc === "xanh" ? "Cao hơn đỉnh triều" : "Chưa có dữ liệu") + "</div>";
    s += '<div class="gn-sub">' + esc(t.ket_luan) + ". Tháng đỉnh triều: <b>tháng 10–11</b> (cao nhất vào tháng 11).";
    if (t.diem_ngap_trieu_gan_nhat) s += " Điểm ngập triều đã công bố gần nhất: " + esc(t.diem_ngap_trieu_gan_nhat.ten) + " · cách " + fmtM(t.diem_ngap_trieu_gan_nhat.khoang_cach_m) + ".";
    s += "</div>";
    if (t.luu_y_sai_so) s += '<div class="gn-sub">' + esc(t.luu_y_sai_so) + "</div>";
    s += '<div class="gn-sub">Hệ cao độ số liệu triều: ' + esc(t.he_cao_do_trieu) + "</div>";
    return s;
  }
  function nuocHtml(kq, pdf) {
    var t = kq.ngap_trieu;
    if (t.cao_do_nen_m == null) return "";
    var nen = t.cao_do_nen_m, dinh = t.dinh_trieu_m;
    // thang đo: từ min(0, nền, đỉnh) − 0,3 m đến max(nền, đỉnh) + 0,6 m
    var lo = Math.min(0, nen, dinh) - 0.3, hi = Math.max(nen, dinh, 0.5) + 0.6;
    function pc(v) { return Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)); }
    var hNen = pc(nen), hNuoc = pc(dinh);
    var id = "gnw" + Math.random().toString(36).slice(2, 8);
    var duoi = nen < 0 ? 0 : hNen;
    var h = '<div class="gn-water" id="' + id + '" data-nuoc="' + hNuoc.toFixed(1) + '" role="img" aria-label="Mô phỏng mực nước triều so với nền thửa">' +
      '<div class="gn-ground" style="height:' + hNen.toFixed(1) + '%"></div>' +
      '<div class="gn-wl" style="height:' + (pdf ? hNuoc.toFixed(1) : "0") + '%"></div>' +
      '<div class="gn-nenline" style="bottom:' + hNen.toFixed(1) + '%"></div>' +
      '<div class="gn-dinhline" style="bottom:' + hNuoc.toFixed(1) + '%"></div>' +
      '<span class="gn-lbl gn-lbl-nen" style="left:8px;' + (hNen > 82 ? 'bottom:calc(' + hNen.toFixed(1) + '% - 24px);color:#fff;background:rgba(60,45,25,.55)' : 'bottom:calc(' + hNen.toFixed(1) + '% + 5px)') + '">Nền thửa ' + fmtSo(nen) + " m</span>" +
      '<span class="gn-lbl gn-lbl-dinh" style="right:8px;' + (hNuoc > 82 ? 'bottom:calc(' + hNuoc.toFixed(1) + '% - 24px)' : 'bottom:calc(' + hNuoc.toFixed(1) + '% + 5px)') + ';color:#1D4F91">Đỉnh triều ' + fmtSo(dinh) + " m</span>" +
      '<span class="gn-lbl gn-lbl-chenh" style="right:8px;top:6px">Chênh ' + esc(t.chenh_hien_thi || "—") + "</span>" +
      "</div>";
    if (!pdf) h += '<div class="gn-ctl"><button type="button" class="gn-btn" data-gn-toggle="' + id + '" aria-pressed="false"><span aria-hidden="true">⏸</span> Dừng lên xuống</button></div>';
    return h;
  }
  function chayNuoc(box) {
    var ws = box.querySelectorAll(".gn-water");
    ws.forEach(function (w) {
      var wl = w.querySelector(".gn-wl"), target = parseFloat(w.getAttribute("data-nuoc"));
      var reduce = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { wl.style.height = target + "%"; return; }
      var t0 = null, run = true;
      function step(ts) {
        if (!w.isConnected) return;
        if (t0 == null) t0 = ts;
        if (run) { var k = ((ts - t0) / 5000) % 2; k = k < 1 ? k : 2 - k; var e = 0.5 - 0.5 * Math.cos(k * Math.PI); wl.style.height = (target * e).toFixed(2) + "%"; }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      var btn = box.querySelector('[data-gn-toggle="' + w.id + '"]');
      if (btn) btn.addEventListener("click", function () {
        run = !run; btn.setAttribute("aria-pressed", run ? "false" : "true");
        btn.innerHTML = run ? '<span aria-hidden="true">⏸</span> Dừng lên xuống' : '<span aria-hidden="true">▶</span> Cho nước lên xuống';
        if (!run) wl.style.height = target + "%"; else t0 = null;
      });
    });
  }

  function htmlThe(kq, o) {
    o = o || {}; var pdf = !!o.pdf;
    var c = MAU[kq.muc] || MAU.xam;
    var h = (pdf ? "<style>" + cssText() + "</style>" : "") + '<div class="gn-the' + (pdf ? " gn-pdf" : "") + '">';
    h += '<div class="gn-hd"><span>🌊 Nguy cơ ngập</span><span class="gn-tag">Ước tính tham khảo</span></div>';
    h += '<div class="gn-verdict" style="background:' + c.nen + ";border-color:" + c.vien + ";color:" + c.chu + '"><span class="gn-dot" style="background:' + c.dam + '"></span><b>' + esc(kq.ket_luan) + "</b></div>";
    h += '<div class="gn-row"><h4>🌧️ Ngập mùa mưa</h4>' + dongMua(kq) + "</div>";
    h += '<div class="gn-row"><h4>🌊 Ngập triều cường</h4>' + dongTrieu(kq) + nuocHtml(kq, pdf) + "</div>";
    var g = kq.nguy_co_toan_cau;
    h += '<div class="gn-row"><h4>🗺️ Bản đồ nguy cơ ngập toàn cầu</h4><div class="gn-main">' + esc(g.ten) + (g.lop ? " · độ sâu mô phỏng: chu kỳ 10 năm " + fmtSo(g.sau_rp10_m, 1) + " m, chu kỳ 100 năm " + fmtSo(g.sau_rp100_m, 1) + " m" : "") + "</div>" +
      (g.luu_y ? '<div class="gn-sub">' + esc(g.luu_y) + "</div>" : "") + "</div>";
    h += '<div class="gn-ft"><b>' + esc(NHAN) + "</b><br>Nguồn: " + kq.nguon.map(function (s) { return pdf ? esc(s.ten) : '<a href="' + esc(s.link) + '" target="_blank" rel="noopener">' + esc(s.ten) + "</a>"; }).join(" · ") + "</div>";
    h += "</div>";
    return h;
  }
  function htmlGon(kq) {
    var c = MAU[kq.muc] || MAU.xam;
    return '<button type="button" class="gn-gon" style="border-color:' + c.vien + ";background:" + c.nen + ";color:" + c.chu + '" aria-expanded="false" title="Ước tính tham khảo – chạm để xem chi tiết">' +
      '<span class="gn-dot" style="background:' + c.dam + '"></span><span>Nguy cơ ngập: ' + esc(kq.ket_luan) + '</span><span class="gn-caret">▾</span></button>' +
      '<div class="gn-pop" hidden></div>';
  }
  function renderThe(el, kq, o) {
    css(); el.innerHTML = htmlThe(kq, o); if (!(o && o.pdf)) chayNuoc(el); return el;
  }
  function renderGon(el, kq) {
    css(); el.innerHTML = htmlGon(kq);
    var b = el.querySelector(".gn-gon"), pop = el.querySelector(".gn-pop");
    b.addEventListener("click", function () {
      var open = pop.hidden; pop.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false");
      b.querySelector(".gn-caret").textContent = open ? "▴" : "▾";
      if (open && !pop.innerHTML) renderThe(pop, kq);
    });
    return el;
  }

  root.GnhaNgap = { kiemTra: kiemTra, renderThe: renderThe, renderGon: renderGon, htmlThe: htmlThe, htmlGon: htmlGon, taiDuLieu: taiDuLieu, NHAN: NHAN,
    cauHinh: function (o) { Object.assign(cfg, o || {}); ready = null; cache = {}; } };
})(typeof window !== "undefined" ? window : globalThis);
