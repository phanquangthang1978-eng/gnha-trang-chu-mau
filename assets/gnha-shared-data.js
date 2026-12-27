/* Dữ liệu minh họa dùng chung cho Bộ công cụ Tra cứu + Tin đăng Gnhà */
(function (w) {
  var PARCELS = [
    {id:"cm-45", area:"camau", to:"12", thua:"45", m2:186.4, lat:9.1768, lng:105.1516,
      addr2:"Phường Tân Thành, tỉnh Cà Mau", addr3:"Phường 1, TP. Cà Mau, tỉnh Cà Mau (cũ)",
      odt:78, lo:22, qd:"QĐ 1428/QĐ-UBND", year:"2024", risk:"mid", riskTxt:"Một phần dính lộ giới mở rộng 20m",
      dem:1.4, slope:"Thấp · nguy cơ ngập triều", giaNN:18500000, giaTT:42000000,
      province2:"Cà Mau", province3:"Cà Mau", ward2:"Phường Tân Thành", ward3:"Phường 1",
      poly:[[9.17655,105.15125],[9.17655,105.15195],[9.17705,105.15195],[9.17705,105.15125]]},
    {id:"cm-46", area:"camau", to:"12", thua:"46", m2:142.0, lat:9.1768, lng:105.1523,
      addr2:"Phường Tân Thành, tỉnh Cà Mau", addr3:"Phường 1, TP. Cà Mau, tỉnh Cà Mau (cũ)",
      odt:100, lo:0, qd:"QĐ 1428/QĐ-UBND", year:"2024", risk:"low", riskTxt:"Không dính lộ giới trên lớp minh họa",
      dem:1.5, slope:"Thấp · nguy cơ ngập triều", giaNN:18500000, giaTT:40500000,
      province2:"Cà Mau", province3:"Cà Mau", ward2:"Phường Tân Thành", ward3:"Phường 1",
      poly:[[9.17655,105.15200],[9.17655,105.15262],[9.17705,105.15262],[9.17705,105.15200]]},
    {id:"cm-18", area:"camau", to:"7", thua:"18", m2:220.8, lat:9.1774, lng:105.1516,
      addr2:"Phường An Xuyên, tỉnh Cà Mau", addr3:"Phường 2, TP. Cà Mau, tỉnh Cà Mau (cũ)",
      odt:64, lo:36, qd:"QĐ 1428/QĐ-UBND", year:"2024", risk:"high", riskTxt:"Tỷ lệ lộ giới cao trên lớp minh họa",
      dem:1.2, slope:"Thấp · nguy cơ ngập", giaNN:16200000, giaTT:36800000,
      province2:"Cà Mau", province3:"Cà Mau", ward2:"Phường An Xuyên", ward3:"Phường 2",
      poly:[[9.17712,105.15125],[9.17712,105.15195],[9.17768,105.15195],[9.17768,105.15125]]},
    {id:"bl-09", area:"baclieu", to:"5", thua:"9", m2:168.2, lat:9.2942, lng:105.7241,
      addr2:"Phường Bạc Liêu, tỉnh Cà Mau", addr3:"Phường 1, TP. Bạc Liêu, tỉnh Bạc Liêu (cũ)",
      odt:82, lo:18, qd:"QĐ 976/QĐ-UBND", year:"2023", risk:"mid", riskTxt:"Dính một phần lộ giới",
      dem:1.1, slope:"Thấp · vùng trũng", giaNN:14800000, giaTT:29500000,
      province2:"Cà Mau", province3:"Bạc Liêu", ward2:"Phường Bạc Liêu", ward3:"Phường 1",
      poly:[[9.29395,105.72375],[9.29395,105.72445],[9.29445,105.72445],[9.29445,105.72375]]},
    {id:"dl-21", area:"dalat", to:"8", thua:"21", m2:312.5, lat:11.9412, lng:108.4374,
      addr2:"Phường Xuân Hương - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 1, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)",
      odt:88, lo:12, qd:"QĐ 2145/QĐ-UBND", year:"2022", risk:"mid", riskTxt:"Độ dốc lớn · cần xem cao độ DEM",
      dem:1482, slope:"Dốc · Đà Lạt", giaNN:9200000, giaTT:38500000,
      province2:"Lâm Đồng", province3:"Lâm Đồng", ward2:"Phường Xuân Hương - Đà Lạt", ward3:"Phường 1",
      poly:[[11.94095,108.43705],[11.94095,108.43775],[11.94145,108.43775],[11.94145,108.43705]]},
    {id:"dl-22", area:"dalat", to:"8", thua:"22", m2:274.0, lat:11.9412, lng:108.4381,
      addr2:"Phường Xuân Hương - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 1, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)",
      odt:100, lo:0, qd:"QĐ 2145/QĐ-UBND", year:"2022", risk:"low", riskTxt:"Không dính lộ giới trên lớp minh họa",
      dem:1476, slope:"Dốc vừa", giaNN:9200000, giaTT:37200000,
      province2:"Lâm Đồng", province3:"Lâm Đồng", ward2:"Phường Xuân Hương - Đà Lạt", ward3:"Phường 1",
      poly:[[11.94095,108.43780],[11.94095,108.43845],[11.94145,108.43845],[11.94145,108.43780]]},
    {id:"dl-07", area:"dalat", to:"3", thua:"7", m2:198.6, lat:11.9418, lng:108.4374,
      addr2:"Phường Cam Ly - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 3, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)",
      odt:70, lo:30, qd:"QĐ 2145/QĐ-UBND", year:"2022", risk:"high", riskTxt:"Dính lộ giới + độ dốc",
      dem:1491, slope:"Dốc · Đà Lạt", giaNN:8800000, giaTT:34100000,
      province2:"Lâm Đồng", province3:"Lâm Đồng", ward2:"Phường Cam Ly - Đà Lạt", ward3:"Phường 3",
      poly:[[11.94152,108.43705],[11.94152,108.43775],[11.94205,108.43775],[11.94205,108.43705]]},
    {id:"hcm-69", area:"hcm", to:"11", thua:"69", m2:48.1, lat:10.7896, lng:106.6842,
      addr2:"Phường Nhiêu Lộc, TP. Hồ Chí Minh", addr3:"Phường 12, Quận 3, TP. Hồ Chí Minh (cũ)",
      odt:76, lo:24, qd:"QĐ 05/QĐ-UBND", year:"2008", risk:"mid", riskTxt:"Lộ giới hẻm theo ghi chú Sổ đỏ mẫu",
      dem:6.2, slope:"Thấp", giaNN:98000000, giaTT:265000000,
      province2:"TP. Hồ Chí Minh", province3:"TP. Hồ Chí Minh", ward2:"Phường Nhiêu Lộc", ward3:"Phường 12",
      poly:[[10.78942,106.68395],[10.78942,106.68448],[10.78982,106.68448],[10.78982,106.68395]]},
    {id:"hn-12", area:"hanoi", to:"4", thua:"12", m2:96.0, lat:21.0286, lng:105.8541,
      addr2:"Phường Hoàn Kiếm, TP. Hà Nội", addr3:"Phường Hàng Bạc, Quận Hoàn Kiếm, TP. Hà Nội (cũ)",
      odt:90, lo:10, qd:"QĐ 1259/QĐ-UBND", year:"2021", risk:"low", riskTxt:"Khu phố cổ · kiểm tra chỉ giới xây dựng",
      dem:12.4, slope:"Thấp", giaNN:112000000, giaTT:310000000,
      province2:"TP. Hà Nội", province3:"TP. Hà Nội", ward2:"Phường Hoàn Kiếm", ward3:"Phường Hàng Bạc",
      poly:[[21.02838,105.85382],[21.02838,105.85438],[21.02882,105.85438],[21.02882,105.85382]]},
    {id:"dn-33", area:"danang", to:"9", thua:"33", m2:154.7, lat:16.0545, lng:108.2022,
      addr2:"Phường Hải Châu, TP. Đà Nẵng", addr3:"Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng (cũ)",
      odt:85, lo:15, qd:"QĐ 1880/QĐ-UBND", year:"2023", risk:"mid", riskTxt:"Dính một phần lộ giới",
      dem:5.8, slope:"Thấp", giaNN:24600000, giaTT:72000000,
      province2:"TP. Đà Nẵng", province3:"TP. Đà Nẵng", ward2:"Phường Hải Châu", ward3:"Phường Hải Châu 1",
      poly:[[16.05428,108.20192],[16.05428,108.20248],[16.05474,108.20248],[16.05474,108.20192]]}
  ];

  var LISTINGS = [
    {id:"tin-cm-45", parcelId:"cm-45", img:"./assets/tin-dang/tin-01.jpg", priceTy:7.8, giaGnhaTy:7.83,
      type:"nhapho", deal:"ban", legalLawyer:true, sachQh:false, has3d:true,
      broker:"Hội viên Môi giới Gnhà · Cà Mau", phone:"1900588857",
      specs:"186,4 m² · Nhà phố · Tờ 12 / Thửa 45", pin:"7,8 tỷ"},
    {id:"tin-dl-21", parcelId:"dl-21", img:"./assets/tin-dang/tin-05.jpg", priceTy:12.4, giaGnhaTy:12.03,
      type:"bietthu", deal:"ban", legalLawyer:true, sachQh:false, has3d:true,
      broker:"Hội viên Môi giới Gnhà · Đà Lạt", phone:"1900588857",
      specs:"312,5 m² · Biệt thự đồi · Tờ 8 / Thửa 21", pin:"12,4 tỷ"},
    {id:"tin-hcm-69", parcelId:"hcm-69", img:"./assets/tin-dang/tin-04.jpg", priceTy:12.8, giaGnhaTy:12.75,
      type:"nhapho", deal:"ban", legalLawyer:true, sachQh:false, has3d:true,
      broker:"Hội viên Môi giới Gnhà · TP.HCM", phone:"1900588857",
      specs:"48,1 m² · Nhà phố hẻm · Tờ 11 / Thửa 69", pin:"12,8 tỷ"},
    {id:"tin-hn-12", parcelId:"hn-12", img:"./assets/tin-dang/tin-09.jpg", priceTy:29.8, giaGnhaTy:29.76,
      type:"nhapho", deal:"ban", legalLawyer:true, sachQh:true, has3d:true,
      broker:"Hội viên Môi giới Gnhà · Hà Nội", phone:"1900588857",
      specs:"96 m² · Nhà phố cổ · Tờ 4 / Thửa 12", pin:"29,8 tỷ"},
    {id:"tin-dn-33", parcelId:"dn-33", img:"./assets/tin-dang/tin-03.jpg", priceTy:11.2, giaGnhaTy:11.14,
      type:"nhapho", deal:"ban", legalLawyer:false, sachQh:false, has3d:true,
      broker:"Hội viên Môi giới Gnhà · Đà Nẵng", phone:"1900588857",
      specs:"154,7 m² · Nhà phố · Tờ 9 / Thửa 33", pin:"11,2 tỷ"}
  ];

  var FOCUS = {
    "ca-mau": {lat:9.1768, lng:105.1516, zoom:16, mode:"2cap", parcel:"cm-45"},
    "camau": {lat:9.1768, lng:105.1516, zoom:16, mode:"2cap", parcel:"cm-45"},
    "cà mau": {lat:9.1768, lng:105.1516, zoom:16, mode:"2cap", parcel:"cm-45"},
    "bac-lieu": {lat:9.2942, lng:105.7241, zoom:16, mode:"3cap", parcel:"bl-09"},
    "lam-dong": {lat:11.9412, lng:108.4374, zoom:17, mode:"2cap", parcel:"dl-21"},
    "da-lat": {lat:11.9412, lng:108.4374, zoom:17, mode:"2cap", parcel:"dl-21"},
    "ho-chi-minh": {lat:10.7896, lng:106.6842, zoom:17, mode:"2cap", parcel:"hcm-69"},
    "ha-noi": {lat:21.0286, lng:105.8541, zoom:17, mode:"2cap", parcel:"hn-12"},
    "da-nang": {lat:16.0545, lng:108.2022, zoom:17, mode:"2cap", parcel:"dn-33"},
    "hcm": {lat:10.7896, lng:106.6842, zoom:17, mode:"2cap", parcel:"hcm-69"}
  };

  function parcelById(id) {
    return PARCELS.filter(function (p) { return p.id === id; })[0] || null;
  }
  function listingByParcel(id) {
    return LISTINGS.filter(function (x) { return x.parcelId === id; })[0] || null;
  }
  function money(n) {
    return Math.round(n).toLocaleString("vi-VN") + " đ";
  }
  function mapUrl(opts) {
    opts = opts || {};
    var q = [];
    if (opts.province) q.push("province=" + encodeURIComponent(opts.province));
    if (opts.ward) q.push("ward=" + encodeURIComponent(opts.ward));
    if (opts.mode) q.push("mode=" + encodeURIComponent(opts.mode));
    if (opts.parcel) q.push("parcel=" + encodeURIComponent(opts.parcel));
    if (opts.layer) q.push("layer=" + encodeURIComponent(opts.layer));
    return "./ban-do-quy-hoach-mau.html" + (q.length ? "?" + q.join("&") : "");
  }
  function postUrl(parcelId) {
    return "./ban-do-tin-dang-bds.html?action=post&parcel=" + encodeURIComponent(parcelId || "");
  }
  function focusFromQuery(params) {
    var parcel = params.get("parcel");
    if (parcel && parcelById(parcel)) {
      var p = parcelById(parcel);
      return {lat:p.lat, lng:p.lng, zoom:18, parcel:p.id, mode: params.get("mode") || "2cap"};
    }
    var province = (params.get("province") || params.get("tinh") || "").toLowerCase();
    var ward = (params.get("ward") || "").toLowerCase();
    var key = ward || province;
    if (FOCUS[key]) return FOCUS[key];
    if (FOCUS[province]) return FOCUS[province];
    var hit = PARCELS.filter(function (p) {
      var hay = (p.addr2 + " " + p.addr3 + " " + p.province2 + " " + p.ward2).toLowerCase();
      return (province && hay.indexOf(province.replace(/-/g, " ")) >= 0) ||
             (ward && hay.indexOf(ward.replace(/-/g, " ")) >= 0);
    })[0];
    if (hit) return {lat:hit.lat, lng:hit.lng, zoom:17, parcel:hit.id, mode: params.get("mode") || "2cap"};
    return null;
  }

  w.GNHA_SHARED = {
    PARCELS: PARCELS,
    LISTINGS: LISTINGS,
    FOCUS: FOCUS,
    ZALO: "https://zalo.me/g/unnppt225",
    parcelById: parcelById,
    listingByParcel: listingByParcel,
    money: money,
    mapUrl: mapUrl,
    postUrl: postUrl,
    focusFromQuery: focusFromQuery
  };
})(window);
