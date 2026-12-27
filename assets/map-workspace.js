(function(){
"use strict";
var GEO = window.GNHA_GEO;
var ZALO = "https://zalo.me/g/unnppt225";
var MERGE_GROUPS = {
  "TP. Hà Nội":["TP. Hà Nội"],
  "Cao Bằng":["Cao Bằng"],
  "Lạng Sơn":["Lạng Sơn"],
  "Lai Châu":["Lai Châu"],
  "Điện Biên":["Điện Biên"],
  "Sơn La":["Sơn La"],
  "Hà Tĩnh":["Hà Tĩnh"],
  "Nghệ An":["Nghệ An"],
  "Quảng Ninh":["Quảng Ninh"],
  "Thanh Hóa":["Thanh Hóa"],
  "TP. Huế":["Thừa Thiên Huế"],
  "Tuyên Quang":["Tuyên Quang","Hà Giang"],
  "Lào Cai":["Lào Cai","Yên Bái"],
  "Thái Nguyên":["Thái Nguyên","Bắc Kạn"],
  "Phú Thọ":["Phú Thọ","Vĩnh Phúc","Hòa Bình"],
  "Bắc Ninh":["Bắc Ninh","Bắc Giang"],
  "TP. Hải Phòng":["TP. Hải Phòng","Hải Dương"],
  "Hưng Yên":["Hưng Yên","Thái Bình"],
  "Ninh Bình":["Ninh Bình","Hà Nam","Nam Định"],
  "Quảng Trị":["Quảng Trị","Quảng Bình"],
  "TP. Đà Nẵng":["TP. Đà Nẵng","Quảng Nam"],
  "Quảng Ngãi":["Quảng Ngãi","Kon Tum"],
  "Gia Lai":["Gia Lai","Bình Định"],
  "Khánh Hòa":["Khánh Hòa","Ninh Thuận"],
  "Lâm Đồng":["Lâm Đồng","Đắk Nông","Bình Thuận"],
  "Đắk Lắk":["Đắk Lắk","Phú Yên"],
  "TP. Hồ Chí Minh":["TP. Hồ Chí Minh","Bình Dương","Bà Rịa - Vũng Tàu","Côn Đảo"],
  "Đồng Nai":["Đồng Nai","Bình Phước"],
  "Tây Ninh":["Tây Ninh","Long An"],
  "TP. Cần Thơ":["TP. Cần Thơ","Sóc Trăng","Hậu Giang"],
  "Vĩnh Long":["Vĩnh Long","Bến Tre","Trà Vinh"],
  "Đồng Tháp":["Đồng Tháp","Tiền Giang"],
  "Cà Mau":["Cà Mau","Bạc Liêu"],
  "An Giang":["An Giang","Kiên Giang"]
};
var MERGE = {};
Object.keys(MERGE_GROUPS).forEach(function(neu){
  MERGE_GROUPS[neu].forEach(function(old){ MERGE[old]=neu; });
});
var FROM = {};
Object.keys(MERGE_GROUPS).forEach(function(neu){
  FROM[neu]=MERGE_GROUPS[neu].filter(function(x){ return x!=="Côn Đảo"; }).map(shortOldName).join(" + ");
});
var OLD_ALIAS = {
  "TP.HCM":"TP. Hồ Chí Minh","TP HCM":"TP. Hồ Chí Minh","Hồ Chí Minh":"TP. Hồ Chí Minh",
  "Hà Nội":"TP. Hà Nội","Đà Nẵng":"TP. Đà Nẵng","Hải Phòng":"TP. Hải Phòng","Cần Thơ":"TP. Cần Thơ",
  "Huế":"Thừa Thiên Huế","TP. Huế":"Thừa Thiên Huế","Thừa Thiên Huế":"Thừa Thiên Huế",
  "Bà Rịa – Vũng Tàu":"Bà Rịa - Vũng Tàu","Bà Rịa-Vũng Tàu":"Bà Rịa - Vũng Tàu","BR-VT":"Bà Rịa - Vũng Tàu"
};
var PAL = ["#FDBA9B","#93B5E1","#FDE6B8","#99D5C9","#F8A992","#B8C5E6"]; /* Gnhà brand pastel palette */
var SEARCH = [
  {q:"Cà Mau mới", keys:["ca mau","cà mau"], lat:9.1768, lng:105.1518, zoom:16, tier:2, note:"Cà Mau mới = Cà Mau + Bạc Liêu", province:"ca-mau"},
  {q:"Bạc Liêu cũ", keys:["bac lieu","bạc liêu"], lat:9.2942, lng:105.7241, zoom:16, tier:2, note:"Nay thuộc Cà Mau mới", province:"ca-mau"},
  {q:"TP.HCM · Xuân Hoà", keys:["hcm","tp.hcm","hồ chí minh","sài gòn","xuân hoà","xuan hoa"], lat:10.7826, lng:106.6852, zoom:16, tier:2, note:"Phường Xuân Hoà, TP.HCM", province:"ho-chi-minh", ward:"xuan-hoa"},
  {q:"Đà Lạt", keys:["da lat","đà lạt","lam dong"], lat:11.9412, lng:108.4374, zoom:17, tier:3, note:"Lâm Đồng / Đà Lạt", province:"lam-dong"},
  {q:"Hà Nội", keys:["ha noi","hà nội"], lat:21.0286, lng:105.8541, zoom:16, tier:2, note:"TP. Hà Nội", province:"ha-noi"},
  {q:"Đà Nẵng", keys:["da nang","đà nẵng"], lat:16.0545, lng:108.2022, zoom:16, tier:2, note:"TP. Đà Nẵng", province:"da-nang"},
  {q:"Tờ 12 / Thửa 45 · Cà Mau", keys:["tờ 12","thửa 45","12/45"], lat:9.1768, lng:105.1516, zoom:18, tier:3, parcel:"cm-45"},
  {q:"Tờ 8 / Thửa 21 · Đà Lạt", keys:["tờ 8","thửa 21","8/21"], lat:11.9412, lng:108.4374, zoom:18, tier:3, parcel:"dl-21"},
  {q:"Tờ 12 / Thửa 45 · Xuân Hoà", keys:["trần quốc thảo","12/45 hcm","xuân hòa","xuân hoà"], lat:10.7842, lng:106.6862, zoom:18, tier:3, parcel:"hcm-xh-45"},
  {q:"Tờ 8 / Thửa 102 · Nhiêu Lộc", keys:["thửa 102","8/102","nhiêu lộc"], lat:10.7896, lng:106.6842, zoom:18, tier:3, parcel:"hcm-nl-102"},
  {q:"Tờ 24 / Thửa 18 · Đà Lạt", keys:["thửa 18","24/18"], lat:11.9418, lng:108.4374, zoom:18, tier:3, parcel:"dl-18"},
  {q:"Tờ 23 / Thửa 38 · Xuân Hòa", keys:["tờ 23","thửa 38","23/38","nguyễn đình chiểu"], lat:10.7834, lng:106.6886, zoom:18, tier:3, parcel:"hcm-xh-38"}
];
var PARCELS = [
  {id:"cm-45", area:"camau", to:"12", thua:"45", m2:186.4, lat:9.1768, lng:105.1516, addr2:"Phường Tân Thành, tỉnh Cà Mau", addr3:"Phường 1, TP. Cà Mau, tỉnh Cà Mau (cũ)", odt:78, lo:22, qd:"QĐ 1428/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:1.4, slope:"Thấp · nguy cơ ngập triều", giaNN:18500000, giaTT:42000000, poly:[[9.17655,105.15125],[9.17655,105.15195],[9.17705,105.15195],[9.17705,105.15125]]},
  {id:"cm-46", area:"camau", to:"12", thua:"46", m2:142.0, lat:9.1768, lng:105.1523, addr2:"Phường Tân Thành, tỉnh Cà Mau", addr3:"Phường 1, TP. Cà Mau, tỉnh Cà Mau (cũ)", odt:100, lo:0, qd:"QĐ 1428/QĐ-UBND", risk:"low", riskTxt:"Không thấy dính lộ giới trên lớp minh họa", dem:1.5, slope:"Thấp · nguy cơ ngập triều", giaNN:18500000, giaTT:40500000, poly:[[9.17655,105.15200],[9.17655,105.15262],[9.17705,105.15262],[9.17705,105.15200]]},
  {id:"cm-18", area:"camau", to:"7", thua:"18", m2:220.8, lat:9.1774, lng:105.1516, addr2:"Phường An Xuyên, tỉnh Cà Mau", addr3:"Phường 2, TP. Cà Mau, tỉnh Cà Mau (cũ)", odt:64, lo:36, qd:"QĐ 1428/QĐ-UBND", risk:"high", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:1.2, slope:"Thấp · nguy cơ ngập", giaNN:16200000, giaTT:36800000, poly:[[9.17712,105.15125],[9.17712,105.15195],[9.17768,105.15195],[9.17768,105.15125]]},
  {id:"bl-09", area:"baclieu", to:"5", thua:"9", m2:168.2, lat:9.2942, lng:105.7241, addr2:"Phường Bạc Liêu, tỉnh Cà Mau", addr3:"Phường 1, TP. Bạc Liêu, tỉnh Bạc Liêu (cũ)", odt:82, lo:18, qd:"QĐ 976/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:1.1, slope:"Thấp · vùng trũng", giaNN:14800000, giaTT:29500000, poly:[[9.29395,105.72375],[9.29395,105.72445],[9.29445,105.72445],[9.29445,105.72375]]},
  {id:"dl-21", area:"dalat", to:"8", thua:"21", m2:312.5, lat:11.9412, lng:108.4374, addr2:"Phường Xuân Hương - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 1, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)", odt:88, lo:12, qd:"QĐ 2145/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Độ dốc lớn · cần xem độ cao nền", dem:1482, slope:"Dốc · Đà Lạt", giaNN:9200000, giaTT:38500000, poly:[[11.94095,108.43705],[11.94095,108.43775],[11.94145,108.43775],[11.94145,108.43705]]},
  {id:"dl-22", area:"dalat", to:"8", thua:"22", m2:274.0, lat:11.9412, lng:108.4381, addr2:"Phường Xuân Hương - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 1, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)", odt:100, lo:0, qd:"QĐ 2145/QĐ-UBND", risk:"low", riskTxt:"Không thấy dính lộ giới trên lớp minh họa", dem:1476, slope:"Dốc vừa", giaNN:9200000, giaTT:37200000, poly:[[11.94095,108.43780],[11.94095,108.43845],[11.94145,108.43845],[11.94145,108.43780]]},
  {id:"hcm-69", area:"hcm", to:"11", thua:"69", m2:48.1, lat:10.7896, lng:106.6842, addr2:"Phường Nhiêu Lộc, TP. Hồ Chí Minh", addr3:"Phường 12, Quận 3, TP. Hồ Chí Minh (cũ)", odt:76, lo:24, qd:"QĐ 05/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:6.2, slope:"Thấp", giaNN:98000000, giaTT:265000000, poly:[[10.78942,106.68395],[10.78942,106.68448],[10.78982,106.68448],[10.78982,106.68395]]},
  {id:"hcm-xh-45", area:"hcm", to:"12", thua:"45", m2:70, lat:10.7842, lng:106.6862, addr2:"Phường Xuân Hòa, TP. Hồ Chí Minh", addr3:"Phường Võ Thị Sáu, Quận 3, TP.HCM (cũ)", odt:82, lo:18, qd:"QĐ phê duyệt QHPK 1/2000", risk:"mid", riskTxt:"Cảnh báo sơ bộ: có phần đất giao thông/lộ giới cần kiểm tra", dem:33.0, slope:"Thấp", giaNN:98000000, giaTT:183000000, loHem:"Hẻm 6m · lộ giới 12m", poly:[[10.78402,106.68595],[10.78402,106.68648],[10.78442,106.68648],[10.78442,106.68595]]},
  {id:"hcm-xh-38", area:"hcm", to:"23", thua:"38", m2:318, lat:10.7834, lng:106.6886, addr2:"153 Nguyễn Đình Chiểu, Xuân Hòa", addr3:"153 Nguyễn Đình Chiểu, P. Võ Thị Sáu, Q.3 (cũ)", odt:88, lo:12, qd:"QĐ phê duyệt QHPK 1/2000", risk:"mid", riskTxt:"Cảnh báo sơ bộ: có phần đất giao thông/lộ giới cần kiểm tra", dem:32.6, slope:"Thấp", giaNN:98000000, giaTT:176000000, loHem:"Mặt tiền · lộ giới 20m", poly:[[10.78312,106.68828],[10.78312,106.68896],[10.78370,106.68896],[10.78370,106.68828]]},
  {id:"hcm-nl-102", area:"hcm", to:"8", thua:"102", m2:54.2, lat:10.7896, lng:106.6842, addr2:"Phường Nhiêu Lộc, TP. Hồ Chí Minh", addr3:"Phường 12, Quận 3, TP. Hồ Chí Minh (cũ)", odt:76, lo:24, qd:"QĐ 05/QĐ-UBND", risk:"mid", riskTxt:"Cảnh báo sơ bộ: có phần đất giao thông/lộ giới cần kiểm tra", dem:32.4, slope:"Thấp", giaNN:98000000, giaTT:265000000, loHem:"Hẻm 4m · lộ giới 8m", poly:[[10.78942,106.68395],[10.78942,106.68448],[10.78982,106.68448],[10.78982,106.68395]]},
  {id:"dl-18", area:"dalat", to:"24", thua:"18", m2:198.6, lat:11.9418, lng:108.4374, addr2:"Phường Xuân Hương - Đà Lạt, tỉnh Lâm Đồng", addr3:"Phường 3, TP. Đà Lạt, tỉnh Lâm Đồng (cũ)", odt:70, lo:30, qd:"QĐ 2145/QĐ-UBND", risk:"high", riskTxt:"Cảnh báo sơ bộ: dính lộ giới và độ dốc cần xem độ cao nền", dem:1491, slope:"Dốc · Đà Lạt", giaNN:8800000, giaTT:34100000, loHem:"Đường 10m · lộ giới 16m", poly:[[11.94152,108.43705],[11.94152,108.43775],[11.94205,108.43775],[11.94205,108.43705]]},
  {id:"hcm-xh-201", area:"hcm", to:"5", thua:"201", m2:86, lat:10.7862, lng:106.6905, addr2:"Phường Xuân Hoà, TP. Hồ Chí Minh", addr3:"Phường Võ Thị Sáu, Quận 3, TP.HCM (cũ)", odt:76, lo:24, qd:"QĐ 05/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:6.1, slope:"Thấp", giaNN:98000000, giaTT:215000000, poly:[[10.78602,106.69025],[10.78602,106.69078],[10.78642,106.69078],[10.78642,106.69025]]},
  {id:"hn-12", area:"hanoi", to:"4", thua:"12", m2:96.0, lat:21.0286, lng:105.8541, addr2:"Phường Hoàn Kiếm, TP. Hà Nội", addr3:"Phường Hàng Bạc, Quận Hoàn Kiếm, TP. Hà Nội (cũ)", odt:90, lo:10, qd:"QĐ 1259/QĐ-UBND", risk:"low", riskTxt:"Khu phố cổ · kiểm tra chỉ giới xây dựng", dem:12.4, slope:"Thấp", giaNN:112000000, giaTT:310000000, poly:[[21.02838,105.85382],[21.02838,105.85438],[21.02882,105.85438],[21.02882,105.85382]]},
  {id:"dn-33", area:"danang", to:"9", thua:"33", m2:154.7, lat:16.0545, lng:108.2022, addr2:"Phường Hải Châu, TP. Đà Nẵng", addr3:"Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng (cũ)", odt:85, lo:15, qd:"QĐ 1880/QĐ-UBND", risk:"mid", riskTxt:"⚠️ Phát hiện có phần dính quy hoạch/lộ giới — cần kiểm tra chi tiết", dem:5.8, slope:"Thấp", giaNN:24600000, giaTT:72000000, poly:[[16.05428,108.20192],[16.05428,108.20248],[16.05474,108.20248],[16.05474,108.20192]]}
];
var WARDS = [
  {area:"camau", name2:"Phường Tân Thành", name3:"Phường 1, TP. Cà Mau (cũ)", color:"#FDBA74", poly:[[9.1748,105.1488],[9.1748,105.1548],[9.1786,105.1548],[9.1786,105.1488]]},
  {area:"camau", name2:"Phường An Xuyên", name3:"Phường 2, TP. Cà Mau (cũ)", color:"#86EFAC", poly:[[9.1786,105.1488],[9.1786,105.1548],[9.1818,105.1548],[9.1818,105.1488]]},
  {area:"baclieu", name2:"Phường Bạc Liêu", name3:"Phường 1, TP. Bạc Liêu (cũ)", color:"#93C5FD", poly:[[9.2918,105.7212],[9.2918,105.7272],[9.2966,105.7272],[9.2966,105.7212]]},
  {area:"dalat", name2:"Phường Xuân Hương - Đà Lạt", name3:"Phường 1, TP. Đà Lạt (cũ)", color:"#F9A8D4", poly:[[11.9388,108.4348],[11.9388,108.4408],[11.9432,108.4408],[11.9432,108.4348]]},
  {area:"hcm", name2:"Phường Xuân Hoà", name3:"P. Võ Thị Sáu, Q.3 (cũ)", color:"#FDBA74", poly:[[10.7788,106.6788],[10.7788,106.6938],[10.7918,106.6938],[10.7918,106.6788]]},
  {area:"hcm", name2:"Phường Nhiêu Lộc", name3:"Phường 12, Quận 3 (cũ)", color:"#FDBA74", poly:[[10.7868,106.6800],[10.7868,106.6888],[10.7928,106.6888],[10.7928,106.6800]]},
  {area:"hanoi", name2:"Phường Hoàn Kiếm", name3:"Phường Hàng Bạc, Q. Hoàn Kiếm (cũ)", color:"#FCA5A5", poly:[[21.0258,105.8508],[21.0258,105.8572],[21.0314,105.8572],[21.0314,105.8508]]},
  {area:"danang", name2:"Phường Hải Châu", name3:"Phường Hải Châu 1, Q. Hải Châu (cũ)", color:"#67E8F9", poly:[[16.0518,108.1988],[16.0518,108.2056],[16.0572,108.2056],[16.0572,108.1988]]}
];
var QHPK = [
  {code:"ODT", name:"Đất ở đô thị", color:"#FACC15", poly:[[9.1752,105.1494],[9.1752,105.1536],[9.1782,105.1536],[9.1782,105.1494]]},
  {code:"TMD", name:"Thương mại dịch vụ", color:"#FB7185", poly:[[9.1752,105.1536],[9.1752,105.1546],[9.1782,105.1546],[9.1782,105.1536]]},
  {code:"DGT", name:"Đất giao thông", color:"#94A3B8", poly:[[9.1782,105.1494],[9.1782,105.1546],[9.1787,105.1546],[9.1787,105.1494]]},
  {code:"ODT", name:"Đất ở đô thị", color:"#FACC15", poly:[[11.9392,108.4352],[11.9392,108.4396],[11.9426,108.4396],[11.9426,108.4352]]},
  {code:"ODT", name:"Đất ở đô thị", color:"#FACC15", poly:[[10.7792,106.6792],[10.7792,106.6932],[10.7912,106.6932],[10.7912,106.6792]]},
  {code:"DGT", name:"Đất giao thông", color:"#94A3B8", poly:[[10.7872,106.6804],[10.7872,106.6884],[10.7877,106.6884],[10.7877,106.6804]]},
  {code:"ODT", name:"Đất ở đô thị", color:"#FACC15", poly:[[16.0522,108.1992],[16.0522,108.2036],[16.0566,108.2036],[16.0566,108.1992]]},
  {code:"ODT", name:"Đất ở đô thị", color:"#FACC15", poly:[[21.0262,105.8512],[21.0262,105.8556],[21.0308,105.8556],[21.0308,105.8512]]}
];
var LO_GIOI = [
  [[9.17648,105.15110],[9.17712,105.15110]],
  [[9.17648,105.15270],[9.17712,105.15270]],
  [[11.94088,108.43690],[11.94212,108.43690]],
  [[10.78935,106.68380],[10.78990,106.68380]],
  [[10.78595,106.69020],[10.78650,106.69020]]
];
var LISTINGS = [
  {id:1, img:"assets/tin-dang/tin-01.jpg", price:12.8, gnha:12.1, area:70, specs:"70 m² · Hẻm xe hơi 6m · Nhà phố 4 tầng", addr:"Đường Trần Quốc Thảo, P. Xuân Hòa, TP.HCM", addr3:"P. Võ Thị Sáu, Q.3 (cũ)", qhWarn:true, type:"nhapho", deal:"ban", legal:"Sổ hồng riêng", huong:"Đông Nam", ketcau:"BTCT 4 tầng", to:"12", thua:"45", pin:"12,8 tỷ", lat:10.7842, lng:106.6862, parcel:"hcm-xh-45", ward:"Xuân Hòa"},
  {id:2, img:"assets/tin-dang/tin-02.jpg", price:8.6, gnha:8.9, area:54, specs:"54 m² · Hẻm 4m · Nhà phố 3 tầng", addr:"Đường Võ Văn Tần, P. Xuân Hoà, TP.HCM", addr3:"P. Võ Thị Sáu, Q.3 (cũ)", qhWarn:false, type:"nhapho", deal:"ban", legal:"Sổ hồng riêng", to:"8", thua:"112", pin:"8,6 tỷ", lat:10.7796, lng:106.6878, parcel:"hcm-xh-45", ward:"Xuân Hoà"},
  {id:3, img:"assets/tin-dang/tin-03.jpg", price:18.5, gnha:17.6, area:86, specs:"86 m² · Mặt tiền 5m · Nhà phố 5 tầng", addr:"Đường Điện Biên Phủ, P. Xuân Hoà, TP.HCM", addr3:"P. Võ Thị Sáu, Q.3 (cũ)", qhWarn:true, type:"nhapho", deal:"ban", legal:"Lộ giới một phần", to:"5", thua:"201", pin:"18,5 tỷ", lat:10.7862, lng:106.6905, parcel:"hcm-xh-201", ward:"Xuân Hoà"},
  {id:4, img:"assets/tin-dang/tin-04.jpg", price:15.2, gnha:15.0, area:72, specs:"72 m² · Hẻm xe hơi 5m · Nhà phố 3 tầng", addr:"Đường Trường Sa, P. Xuân Hoà, TP.HCM", addr3:"P. 12, Q.3 (cũ)", qhWarn:false, type:"nhapho", deal:"ban", legal:"Sổ hồng riêng", to:"3", thua:"77", pin:"15,2 tỷ", lat:10.7884, lng:106.6818, parcel:"hcm-69", ward:"Xuân Hoà"},
  {id:5, img:"assets/tin-dang/tin-05.jpg", price:24.0, gnha:23.4, area:120, specs:"120 m² · Mặt tiền 8m · Biệt thự 2 tầng", addr:"Đường Tú Xương, P. Xuân Hoà, TP.HCM", addr3:"P. Võ Thị Sáu, Q.3 (cũ)", qhWarn:false, type:"bietthu", deal:"ban", legal:"Sổ hồng riêng", to:"15", thua:"9", pin:"24 tỷ", lat:10.7805, lng:106.6822, parcel:"hcm-xh-45", ward:"Xuân Hoà"},
  {id:6, img:"assets/tin-dang/tin-06.jpg", price:6.9, gnha:7.1, area:64, specs:"64,5 m² · Hẻm 6m · Nhà phố 3 tầng", addr:"Đường Cách Mạng Tháng Tám, P. Xuân Hoà, TP.HCM", addr3:"P. 5, Q.3 (cũ)", qhWarn:false, type:"nhapho", deal:"ban", legal:"Có GPXD", to:"21", thua:"134", pin:"6,9 tỷ", lat:10.7831, lng:106.6798, parcel:"hcm-xh-45", ward:"Xuân Hoà"},
  {id:7, img:"assets/tin-dang/tin-07.jpg", price:11.5, gnha:11.2, area:78, specs:"78 m² · Hẻm xe hơi 7m · Nhà phố 2 tầng", addr:"Đường Nguyễn Đình Chiểu, P. Bàn Cờ, TP.HCM", addr3:"P. 4, Q.3 (cũ)", qhWarn:false, type:"nhapho", deal:"ban", legal:"Sổ hồng riêng", to:"17", thua:"58", pin:"11,5 tỷ", lat:10.7762, lng:106.6848, parcel:"hcm-xh-45", ward:"Bàn Cờ"},
  {id:8, img:"assets/tin-dang/tin-08.jpg", price:9.8, gnha:9.5, area:105, specs:"105 m² · Hẻm xe hơi 6m · Nhà cấp 4", addr:"Đường Nguyễn Thượng Hiền, P. Bàn Cờ, TP.HCM", addr3:"P. 5, Q.3 (cũ)", qhWarn:false, type:"nhapho", deal:"ban", legal:"Sổ hồng riêng", to:"19", thua:"88", pin:"9,8 tỷ", lat:10.7774, lng:106.6805, parcel:"hcm-xh-45", ward:"Bàn Cờ"},
  {id:9, img:"assets/tin-dang/tin-09.jpg", price:32.0, gnha:31.2, area:150, specs:"150 m² · Mặt tiền 10m · Biệt thự sân vườn", addr:"Đường Hai Bà Trưng, P. Tân Định, TP.HCM", addr3:"P. Tân Định, Q.1 (cũ)", qhWarn:false, type:"bietthu", deal:"ban", legal:"Sổ hồng riêng", to:"2", thua:"31", pin:"32 tỷ", lat:10.7898, lng:106.6892, parcel:"hcm-xh-201", ward:"Tân Định"},
  {id:10, img:"assets/tin-dang/tin-10.jpg", price:4.6, gnha:4.8, area:62, specs:"62 m² · Hẻm 5m · Căn hộ dịch vụ 4 tầng", addr:"Đường Nguyễn Thị Minh Khai, P. Xuân Hoà, TP.HCM", addr3:"P. Võ Thị Sáu, Q.3 (cũ)", qhWarn:false, type:"canho", deal:"ban", legal:"Sổ hồng riêng", to:"10", thua:"64", pin:"4,6 tỷ", lat:10.7812, lng:106.6902, parcel:"hcm-xh-45", ward:"Xuân Hoà"}
];
var PROVS = [
  {slug:"ho-chi-minh", name:"TP. Hồ Chí Minh", ll:[10.7826,106.6852]},
  {slug:"ha-noi", name:"Hà Nội", ll:[21.0286,105.8541]},
  {slug:"da-nang", name:"Đà Nẵng", ll:[16.0545,108.2022]},
  {slug:"ca-mau", name:"Cà Mau", ll:[9.1768,105.1518]},
  {slug:"lam-dong", name:"Lâm Đồng", ll:[11.9412,108.4374]},
  {slug:"dong-nai", name:"Đồng Nai", ll:[10.95,106.82]},
  {slug:"can-tho", name:"Cần Thơ", ll:[10.12,105.56]}
];
var AREAS = [
  {slug:"xuan-hoa", prov:"ho-chi-minh", ward:"Xuân Hoà", old:"Võ Thị Sáu / Q.3", ll:[10.7826,106.6852]},
  {slug:"ban-co", prov:"ho-chi-minh", ward:"Bàn Cờ", old:"Phường 4 / Phường 5", ll:[10.7735,106.6790]},
  {slug:"tan-dinh", prov:"ho-chi-minh", ward:"Tân Định", old:"Đa Kao", ll:[10.7905,106.6905]},
  {slug:"nhieu-loc", prov:"ho-chi-minh", ward:"Nhiêu Lộc", old:"Phường 12 Q.3", ll:[10.7830,106.6790]},
  {slug:"ba-dinh", prov:"ha-noi", ward:"Ba Đình", old:"Điện Biên", ll:[21.0340,105.8300]},
  {slug:"hai-chau", prov:"da-nang", ward:"Hải Châu", old:"Hải Châu 1", ll:[16.0678,108.2208]},
  {slug:"tan-thanh", prov:"ca-mau", ward:"Tân Thành", old:"Phường 1 TP. Cà Mau", ll:[9.1768,105.1518]},
  {slug:"xuan-huong", prov:"lam-dong", ward:"Xuân Hương - Đà Lạt", old:"Phường 1 Đà Lạt", ll:[11.9412,108.4374]}
];
var DOCS = [
  {k:"bd", img:"assets/kho-ban-do-quy-hoach-that.jpg", cls:"", n:"Kho bản đồ quy hoạch", s:"Tầm nhìn 2030, 2045, 2060, tầm nhìn 100 năm"},
  {k:"qd", img:"assets/quyet-dinh-quy-hoach-that.jpg", cls:" doc", n:"Quyết định đồ án quy hoạch tầm nhìn 2030, 2045, 2060, tầm nhìn 100 năm", s:"Có số hiệu, chữ ký và dấu"},
  {k:"bg", img:"assets/bang-gia-dat-that.jpg", cls:" doc", n:"Bảng giá đất hằng năm Nhà nước", s:"Theo từng tuyến đường, đoạn đường của đúng phường/xã"}
];

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }
function fmt(n,d){ return Number(n).toLocaleString("vi-VN", {maximumFractionDigits:d, minimumFractionDigits:d}); }
function money(n){ return Math.round(n).toLocaleString("vi-VN") + " đ"; }
function fmtTy(v){ return (Math.round(v*10)/10).toString().replace(".", ",") + " tỷ"; }
function toast(msg){ var t=$("toast"); t.textContent=msg; t.classList.add("on"); clearTimeout(toast._t); toast._t=setTimeout(function(){ t.classList.remove("on"); }, 2400); }
function hint(msg){ var h=$("hint"); if(!msg){ h.classList.remove("on"); return; } h.textContent=msg; h.classList.add("on"); }
function qs(){ return new URLSearchParams(location.search); }
function defaultTab(){
  var t = qs().get("tab");
  if (t==="kho" || t==="tin-dang" || t==="quy-hoach") return t;
  if (/ban-do-tin-dang-bds/i.test(location.pathname)) return "tin-dang";
  return "quy-hoach";
}

if (typeof L === "undefined") {
  document.body.insertAdjacentHTML("beforeend", "<p style='padding:20px'>Không tải được thư viện bản đồ.</p>");
  return;
}

var startTab = defaultTab();
var startZoom = window.innerWidth < 900 ? 5 : 6;
var startView = startTab==="tin-dang" ? [10.7826, 106.6852] : [16.2, 107.6];
if (startTab==="tin-dang") startZoom = 15;
var MAP_MAX_ZOOM = 22;
var MAP_MAX_NATIVE_ZOOM = 20;
var TILE_FALLBACK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
function bindTileFallback(layer){
  if (!layer) return layer;
  layer.on("tileerror", function(ev){
    if (ev && ev.tile) ev.tile.src = TILE_FALLBACK;
  });
  return layer;
}
var map = L.map("map", {zoomControl:false, attributionControl:true, minZoom:5, maxZoom:MAP_MAX_ZOOM}).setView(startView, startZoom);
var bases = {
  google: bindTileFallback(L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:MAP_MAX_NATIVE_ZOOM, attribution:"© Google", errorTileUrl:TILE_FALLBACK})),
  sat: bindTileFallback(L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:18, attribution:"Esri, Maxar", errorTileUrl:TILE_FALLBACK})),
  street: bindTileFallback(L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:19, attribution:"© OpenStreetMap", errorTileUrl:TILE_FALLBACK})),
  topo: bindTileFallback(L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:17, attribution:"© OSM © OpenTopoMap", errorTileUrl:TILE_FALLBACK})),
  dark: bindTileFallback(L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:19, attribution:"© OpenStreetMap · nền tối", errorTileUrl:TILE_FALLBACK}))
};
var nen = "google";
bases.google.addTo(map);

var state = {
  tab: startTab, mode34:true, tier: startTab==="tin-dang"?3:1, zone3:true,
  layers:{prov:true, ward:true, qh:true, cover:true, parcel:true, lo:true, tin:true, contour:false, heat:false},
  qhOp:0.48, coverOp:0.72, selected:null, listing:null, unlocked:false, measure:[], measuring:false, zoning:false, zonePts:[],
  drawing:false, drawPts:[], editing:false, vnPick:false, compare:false, giaOn:false,
  swipe:false, demOn:false, demPts:[], vnParcel:null,
  savedP: [], savedL: [], deal:"ban", price:"", type:"", legal:"", sort:"",
  tool: (qs().get("tool")==="gia"||qs().get("tool")==="thue"||qs().get("tool")==="nn"||qs().get("tool")==="xd"||qs().get("tool")==="nc"||qs().get("tool")==="all") ? qs().get("tool") : "qh",
  tinSub:"tin", khoSub:"bd", railMore:false, railWide:false, persona:"moi-gioi",
  svc: startTab==="tin-dang"?"tin-dang": startTab==="kho"?"kho":"tra-cuu",
  lookupOpen:true, lookupMode:"thua", lookupStep:1, lookupSys:"vn2000", previewResult:false,
  lookup:{prov:"TP. Hồ Chí Minh", dist:"Quận 3", ward:"Phường Xuân Hòa", to:"23", thua:"38", addr:"153 Nguyễn Đình Chiểu", x:"", y:"", lat:"", lng:""},
  khoNeed:["bd","qd","bg"], khoOk:false,
  province: qs().get("province") || (startTab==="tin-dang"?"ho-chi-minh":""),
  ward: qs().get("ward") || (startTab==="tin-dang"?"xuan-hoa":""),
  khoProv: qs().get("province") || "ho-chi-minh",
  khoWard: qs().get("ward") || "Xuân Hoà"
};
try { state.savedP = JSON.parse(localStorage.getItem("gnha_saved_parcels")||"[]"); } catch(e){}
try { state.savedL = JSON.parse(localStorage.getItem("gnha_saved_listings")||"[]"); } catch(e){}
var hist = [];
var recent = [];
var skipHist = false;
var panelOpen = true;

if (!map.getPane("provOutline")) {
  map.createPane("provOutline");
  map.getPane("provOutline").style.zIndex = 350;
  map.getPane("provOutline").style.pointerEvents = "none";
}
if (!map.getPane("gnhaCover")) {
  map.createPane("gnhaCover");
  map.getPane("gnhaCover").style.zIndex = 250;
  map.getPane("gnhaCover").style.pointerEvents = "none";
}
var gCover = bindTileFallback(L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/79/{z}/{x}/{y}.png", {
  pane:"gnhaCover",
  maxZoom:MAP_MAX_ZOOM,
  maxNativeZoom:MAP_MAX_NATIVE_ZOOM,
  opacity:0.72,
  attribution:"Nền quy hoạch Gnhà",
  errorTileUrl:TILE_FALLBACK
}));
gCover.addTo(map);
var gProv=L.layerGroup().addTo(map), gLab=L.layerGroup().addTo(map), gWard=L.layerGroup().addTo(map);
var gQh=L.layerGroup().addTo(map), gParcel=L.layerGroup().addTo(map), gLo=L.layerGroup().addTo(map);
var gTin=L.layerGroup().addTo(map), gContour=L.layerGroup().addTo(map), gDraw=L.layerGroup().addTo(map), gIsle=L.layerGroup().addTo(map), gHeat=L.layerGroup().addTo(map), gUser=L.layerGroup().addTo(map), gWardHi=L.layerGroup().addTo(map);
var vnData=null, hoverListing=null, pinMarkers={}, compareIds=[], drawnParcels=[];
var SAMPLES=[
  {id:"hcm-xh-38", label:"P. Xuân Hòa · Tờ 23 · Thửa 38"},
  {id:"hcm-xh-45", label:"Tờ 12 / Thửa 45"},
  {id:"hcm-nl-102", label:"Tờ 8 / Thửa 102"},
  {id:"dl-18", label:"Tờ 24 / Thửa 18"}
];
var TOOLS=[
  {id:"qh", n:1, title:"Thông tin QH", lead:"QH 1/2000 và lộ giới chuẩn TT16/2025/TT-BXD"},
  {id:"gia", n:2, title:"Định giá BĐS", lead:"Định giá Gnhà: đất + xây dựng, hạn mức vay ~70%"},
  {id:"thue", n:3, title:"Thuế mua bán", lead:"2% thuế TNCN + 0,5% lệ phí trước bạ"},
  {id:"nn", n:4, title:"Giá Nhà nước", lead:"Bảng giá đất hằng năm Nhà nước cho đúng thửa"},
  {id:"xd", n:5, title:"Xây dựng", lead:"GPXD lân cận, số tầng, mật độ và tổng sàn"},
  {id:"nc", n:6, title:"Ngăn chặn", lead:"Chủ sở hữu, thế chấp, kê biên, tranh chấp"}
];
var MAIN_SVCS = [
  {id:"tra-cuu", zone:"paid", icn:"🔎", label:"Bộ công cụ", short:"Bộ công cụ", sub:"6 thông tin · 99.000 đ/lượt"},
  {id:"tin-dang", zone:"paid", icn:"🏠", label:"Tin đăng BĐS", short:"Tin đăng", sub:"Chính chủ + mô hình"},
  {id:"hoi-vien", zone:"paid", icn:"👑", label:"Hội viên", short:"Hội viên", sub:"1.990.000 đ/năm"},
  {id:"phaply", zone:"paid", icn:"⚖️", label:"Dịch vụ Pháp lý", short:"Pháp lý", sub:"1.000.000 đ · 3.000.000 đ"},
  {id:"mien-phi", zone:"free", icn:"🎁", label:"Giá trị miễn phí", short:"Miễn phí", sub:"Kho · Sổ đỏ · Địa chỉ", badge:"Miễn phí"}
];
function railIdForSvc(svc){
  if (svc==="tin-dang") return "tin-dang";
  if (svc==="hoi-vien") return "hoi-vien";
  if (svc==="phaply") return "phaply";
  if (svc==="kho" || svc==="dvhc" || svc==="vn2000" || svc==="doi-tuong" || svc==="mien-phi") return "mien-phi";
  return "tra-cuu";
}
function isFreeSvc(svc){
  return railIdForSvc(svc)==="mien-phi";
}
var SUB_MENUS = {
  "tra-cuu":[
    {id:"qh", label:"Thông tin QH"},
    {id:"gia", label:"Định giá BĐS"},
    {id:"thue", label:"Thuế mua bán"},
    {id:"nn", label:"Giá Nhà nước"},
    {id:"xd", label:"Xây dựng"},
    {id:"nc", label:"Ngăn chặn"}
  ],
  "tin-dang":[
    {id:"tin", label:"Danh sách tin"},
    {id:"gia", label:"Lọc giá & DT"},
    {id:"3d", label:"Xem mô hình"},
    {id:"saved", label:"Đã lưu"}
  ],
  "kho":[
    {id:"bd", label:"Kho bản đồ QH"},
    {id:"qd", label:"Quyết định đồ án"},
    {id:"bg", label:"Bảng giá đất"},
    {id:"zalo", label:"Nhận qua Zalo"}
  ],
  "dvhc":[
    {id:"bang", label:"Đổi địa chỉ sáp nhập"},
    {id:"m34", label:"34 tỉnh mới"},
    {id:"m63", label:"63 tỉnh cũ"},
    {id:"xa", label:"Tìm xã/phường"}
  ],
  "vn2000":[
    {id:"doi", label:"Định vị đất từ Sổ đỏ"},
    {id:"ocr", label:"Quét Sổ đỏ"},
    {id:"doc", label:"Đọc trên bản đồ"}
  ],
  "hoi-vien":[
    {id:"ql", label:"Quyền lợi"},
    {id:"dk", label:"Đăng ký Hội viên"}
  ],
  "phaply":[
    {id:"mot", label:"Chuyên gia 1 thông tin"},
    {id:"goi6", label:"Trọn gói 6 thông tin"},
    {id:"dv", label:"Dịch vụ pháp lý"}
  ],
  "mien-phi":[
    {id:"moi-gioi", label:"Môi giới BĐS"},
    {id:"ngan-hang", label:"Ngân hàng"},
    {id:"tham-dinh", label:"Thẩm định giá"},
    {id:"do-ve", label:"Kỹ sư đo vẽ"},
    {id:"nha-nuoc", label:"Cán bộ NN & Nhà đầu tư"}
  ],
  "doi-tuong":[
    {id:"moi-gioi", label:"Môi giới BĐS"},
    {id:"ngan-hang", label:"Ngân hàng"},
    {id:"tham-dinh", label:"Thẩm định giá"},
    {id:"do-ve", label:"Kỹ sư đo vẽ"},
    {id:"nha-nuoc", label:"Cán bộ NN & Nhà đầu tư"}
  ]
};

var PLAIN = {
  dem: {title:"Độ cao nền & ngập úng", short:"Độ cao nền", why:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."},
  vn: {title:"Định vị đất từ Sổ đỏ", short:"Định vị Sổ đỏ", why:"Tọa độ ghi trên Sổ đỏ là hệ riêng của Nhà nước, không gõ thẳng lên Google Maps được — bấm đổi sang vị trí thật để đi xem đất không bị môi giới chỉ nhầm lô.", note:"Ghi chú kỹ thuật cho kỹ sư đo vẽ: hệ tọa độ Sổ đỏ VN2000."},
  draw: {title:"Áp ranh Sổ đỏ kiểm tra đất", short:"Áp ranh Sổ đỏ", why:"Đặt đúng hình dáng thửa đất từ Sổ đỏ lên bản đồ quy hoạch để thấy ngay có bị chồng lấn nhà kế bên, hụt diện tích hay dính đường quy hoạch không trước khi đặt cọc."},
  swipe: {title:"So sánh hiện trạng & quy hoạch", short:"So sánh QH", why:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
  dvhc: {title:"Đổi địa chỉ sáp nhập 34↔63", short:"Đổi địa chỉ", why:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại."},
  measure: {title:"Đo diện tích & cạnh thửa", short:"Đo diện tích", why:"Đo diện tích và cạnh thửa trên bản đồ để đối chiếu với Giấy chứng nhận trước khi đặt cọc."}
};
function plainWhyHtml(kind){
  var t=PLAIN[kind]; if(!t) return "";
  return '<p class="plainwhy">'+t.why+'</p>'+(t.note?'<p class="vnfoot">'+t.note+'</p>':"");
}
var FREE_TOOLS = [
  {id:"kho", title:"Kho bản đồ 63 tỉnh", benefit:"Mở bản đồ quy hoạch miễn phí theo tỉnh đang xem."},
  {id:"kho-qd", title:"Quyết định đồ án", benefit:"Xem quyết định đồ án đi kèm bản đồ quy hoạch."},
  {id:"kho-bg", title:"Bảng giá đất Nhà nước", benefit:"Đối chiếu bảng giá đất nhà nước của địa bàn."},
  {id:"vn", title:"Định vị đất từ Sổ đỏ", benefit:"Tọa độ ghi trên Sổ đỏ là hệ riêng của Nhà nước, không gõ thẳng lên Google Maps được — bấm đổi sang vị trí thật để đi xem đất không bị môi giới chỉ nhầm lô."},
  {id:"draw", title:"Áp ranh Sổ đỏ kiểm tra đất", benefit:"Đặt đúng hình dáng thửa đất từ Sổ đỏ lên bản đồ quy hoạch để thấy ngay có bị chồng lấn nhà kế bên, hụt diện tích hay dính đường quy hoạch không trước khi đặt cọc."},
  {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
  {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."},
  {id:"dvhc", title:"Đổi địa chỉ sáp nhập 34↔63", benefit:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại."}
];
var PERSONAS = [
  {
    id:"moi-gioi",
    title:"Môi giới BĐS",
    lead:"Anh/chị dùng miễn phí kho bản đồ và đổi địa chỉ 34↔63 khi soạn tin, dẫn khách xem nhà.",
    steps:[
      "Mở kho bản đồ quy hoạch của địa bàn đang môi giới.",
      "Đối chiếu địa chỉ cũ và mới trước khi soạn tin.",
      "Khi khách chuẩn bị đặt cọc, chuyển sang Bộ công cụ hoặc Dịch vụ Pháp lý."
    ],
    tools:[
      {id:"kho", title:"Kho bản đồ quy hoạch 63 tỉnh", benefit:"Mở bản đồ quy hoạch miễn phí của địa bàn đang môi giới."},
      {id:"kho-qd", title:"Quyết định đồ án", benefit:"Xem quyết định đồ án đi kèm bản đồ quy hoạch."},
      {id:"dvhc", title:"Đổi địa chỉ sáp nhập 34↔63", benefit:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại."},
      {id:"draw", title:"Áp ranh Sổ đỏ kiểm tra đất", benefit:"Đặt đúng hình dáng thửa đất từ Sổ đỏ lên bản đồ quy hoạch để thấy ngay có bị chồng lấn nhà kế bên, hụt diện tích hay dính đường quy hoạch không trước khi đặt cọc."},
      {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
      {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."}
    ]
  },
  {
    id:"ngan-hang",
    title:"Ngân hàng",
    lead:"Cán bộ tín dụng lấy miễn phí quyết định đồ án và bảng giá đất trước khi lập hồ sơ vay.",
    steps:[
      "Mở quyết định đồ án của thửa thế chấp.",
      "Đối chiếu bảng giá đất Nhà nước.",
      "Khi cần xác minh chính thức, mở Dịch vụ Pháp lý hoặc Bộ công cụ."
    ],
    tools:[
      {id:"kho-qd", title:"Quyết định đồ án quy hoạch", benefit:"Có số quyết định đồ án để đối chiếu trong hồ sơ vay."},
      {id:"kho-bg", title:"Bảng giá đất Nhà nước", benefit:"Lấy bảng giá đất đang dùng để đối chiếu giá trị tài sản bảo đảm."},
      {id:"kho", title:"Kho bản đồ 63 tỉnh", benefit:"Mở bản đồ quy hoạch miễn phí của tỉnh đang thẩm định hồ sơ."},
      {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
      {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."}
    ]
  },
  {
    id:"tham-dinh",
    title:"Thẩm định giá",
    lead:"Công ty thẩm định lấy miễn phí bản đồ, quyết định đồ án và bảng giá đất để đối chiếu chứng thư.",
    steps:[
      "Lấy bản đồ quy hoạch của khu vực thẩm định.",
      "Đối chiếu quyết định đồ án và bảng giá đất.",
      "Khi cần bảng diện tích chính thức trên thửa, mở Bộ công cụ."
    ],
    tools:[
      {id:"kho", title:"Kho bản đồ 63 tỉnh", benefit:"Mở kho bản đồ quy hoạch theo tỉnh đang thẩm định."},
      {id:"kho-qd", title:"Quyết định đồ án", benefit:"Đối chiếu quyết định đồ án làm căn cứ lập chứng thư."},
      {id:"kho-bg", title:"Bảng giá đất Nhà nước", benefit:"Lấy bảng giá đất nhà nước để đối chiếu."},
      {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
      {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."},
      {id:"draw", title:"Áp ranh Sổ đỏ kiểm tra đất", benefit:"Đặt đúng hình dáng thửa đất từ Sổ đỏ lên bản đồ quy hoạch để thấy ngay có bị chồng lấn nhà kế bên, hụt diện tích hay dính đường quy hoạch không trước khi đặt cọc."}
    ]
  },
  {
    id:"do-ve",
    title:"Kỹ sư đo vẽ",
    lead:"Kỹ sư đo vẽ định vị đất từ Sổ đỏ, áp ranh kiểm tra đất và đổi địa chỉ sáp nhập trên cùng bản đồ.",
    steps:[
      "Định vị đất từ Sổ đỏ theo tỉnh đang đo.",
      "Áp ranh Sổ đỏ lên bản đồ quy hoạch để kiểm tra đất.",
      "Đổi địa chỉ sáp nhập 34↔63 khi ghi địa bàn đo."
    ],
    tools:[
      {id:"vn", title:"Định vị đất từ Sổ đỏ", benefit:"Tọa độ ghi trên Sổ đỏ là hệ riêng của Nhà nước, không gõ thẳng lên Google Maps được — bấm đổi sang vị trí thật để đi xem đất không bị môi giới chỉ nhầm lô."},
      {id:"draw", title:"Áp ranh Sổ đỏ kiểm tra đất", benefit:"Đặt đúng hình dáng thửa đất từ Sổ đỏ lên bản đồ quy hoạch để thấy ngay có bị chồng lấn nhà kế bên, hụt diện tích hay dính đường quy hoạch không trước khi đặt cọc."},
      {id:"ocr", title:"Quét Sổ đỏ", benefit:"Đọc tờ, thửa và góc ranh từ ảnh sổ mẫu để định vị đất."},
      {id:"dvhc-xa", title:"Đổi địa chỉ sáp nhập 34↔63", benefit:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại."},
      {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
      {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."}
    ]
  },
  {
    id:"nha-nuoc",
    title:"Cán bộ NN & Nhà đầu tư",
    lead:"Cán bộ nhà nước, chủ nhà và nhà đầu tư đối chiếu miễn phí địa chỉ sáp nhập, bản đồ và bảng giá đất.",
    steps:[
      "Đổi địa chỉ Sổ đỏ cũ sang phường/xã và tỉnh mới của thửa đang xem.",
      "Mở kho bản đồ và bảng giá đất của địa bàn.",
      "Khi chuẩn bị mua bán, mở Bộ công cụ hoặc Dịch vụ Pháp lý."
    ],
    tools:[
      {id:"dvhc", title:"Đổi địa chỉ sáp nhập 34↔63", benefit:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại."},
      {id:"kho", title:"Kho bản đồ 63 tỉnh", benefit:"Mở bản đồ quy hoạch miễn phí của địa bàn đang xem."},
      {id:"kho-bg", title:"Bảng giá đất Nhà nước", benefit:"Đối chiếu bảng giá đất trước khi làm việc với thửa."},
      {id:"swipe", title:"So sánh hiện trạng & quy hoạch", benefit:"Kéo thanh gạt để nhìn trực tiếp nhà/đất thực tế đang nằm ở đâu so với màu quy hoạch, nhận diện ngay phần đất bị cắt lộ giới."},
      {id:"dem", title:"Độ cao nền & ngập úng", benefit:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh bao nhiêu mét — biết trước có dễ ngập úng hay phải tốn tiền san lấp trước khi mua/xây."},
      {id:"vn", title:"Định vị đất từ Sổ đỏ", benefit:"Tọa độ ghi trên Sổ đỏ là hệ riêng của Nhà nước, không gõ thẳng lên Google Maps được — bấm đổi sang vị trí thật để đi xem đất không bị môi giới chỉ nhầm lô."}
    ]
  }
];
var LOOKUP_TITLES = {
  qh:"TRA CỨU THÔNG TIN QUY HOẠCH",
  gia:"TRA CỨU ĐỊNH GIÁ BĐS",
  thue:"TRA CỨU THUẾ MUA BÁN",
  nn:"TRA CỨU GIÁ NHÀ NƯỚC",
  xd:"TRA CỨU THÔNG TIN XÂY DỰNG",
  nc:"TRA CỨU NGĂN CHẶN",
  all:"TRA CỨU 6 THÔNG TIN"
};

function canonOld(name){
  var n=String(name||"").replace(/–/g,"-").replace(/\s+/g," ").trim();
  return OLD_ALIAS[n]||n;
}
function newProvName(old){
  var key=canonOld(old);
  return MERGE[key]||MERGE[old]||old;
}
function groupOldNames(neu){
  return (MERGE_GROUPS[neu]||[neu]).slice();
}
function isUnchangedProv(neu){
  return groupOldNames(neu).filter(function(x){ return x!=="Côn Đảo"; }).length<=1;
}
function shortNewName(name){
  if (name==="TP. Hồ Chí Minh") return "TP.HCM";
  if (name==="TP. Hà Nội") return "Hà Nội";
  if (name==="TP. Đà Nẵng") return "Đà Nẵng";
  if (name==="TP. Hải Phòng") return "Hải Phòng";
  if (name==="TP. Cần Thơ") return "Cần Thơ";
  if (name==="TP. Huế") return "Huế";
  return String(name||"").replace(/^TP\.\s*/,"");
}
function shortOldName(name){
  if (name==="TP. Hồ Chí Minh") return "TP.HCM";
  if (name==="TP. Hà Nội") return "Hà Nội";
  if (name==="TP. Đà Nẵng") return "Đà Nẵng";
  if (name==="TP. Hải Phòng") return "Hải Phòng";
  if (name==="TP. Cần Thơ") return "Cần Thơ";
  if (name==="Thừa Thiên Huế") return "Huế";
  if (name==="Bà Rịa - Vũng Tàu") return "Bà Rịa – Vũng Tàu";
  return name;
}
function dvhcFold(name){
  return fold(String(name||"").replace(/–/g,"-").replace(/—/g,"-"))
    .replace(/^(thanh pho|tp\.?|tinh)\s+/,"")
    .replace(/\s+/g," ")
    .trim();
}
function dvhcList34(){ return window.GNHA_DVHC_34 || []; }
function dvhcList63(){ return window.GNHA_DVHC_63 || []; }
function findDvhc34ByName(name){
  var key=dvhcFold(name);
  if (!key) return null;
  if (key==="con dao") key="ho chi minh";
  return dvhcList34().filter(function(p){ return dvhcFold(p.ten)===key; })[0] || null;
}
function findDvhc63ByName(name){
  var key=dvhcFold(name);
  if (!key || key==="con dao") return null;
  return dvhcList63().filter(function(p){ return dvhcFold(p.ten)===key; })[0] || null;
}
function findDvhc34ByMa(ma){
  return dvhcList34().filter(function(p){ return String(p.ma)===String(ma); })[0] || null;
}
function dvhc34FromGeo(old){
  if (dvhcFold(old)==="con dao") return findDvhc34ByMa("79");
  var oldRec=findDvhc63ByName(old);
  if (oldRec) return findDvhc34ByMa(oldRec.maTinhMoi);
  return findDvhc34ByName(newProvName(old)) || findDvhc34ByName(old);
}
function dvhcDisplayNew(p){
  if (!p) return "";
  if (p.loai==="Thành phố") {
    if (/^TP\./.test(p.ten)) return p.ten;
    if (p.ten==="Huế") return "TP. Huế";
    return "TP. "+p.ten;
  }
  return p.ten;
}
function dvhcDisplayOld(p, geoName){
  if (geoName && dvhcFold(geoName)==="con dao") return "Côn Đảo";
  if (!p) return geoName || "";
  if (p.loai==="Thành phố") {
    if (/^TP\./.test(p.ten)) return p.ten;
    return "TP. "+p.ten;
  }
  return p.ten;
}
function dvhcFullTitle(p){
  if (!p) return "";
  if (p.loai==="Thành phố") {
    if (/^TP\./.test(p.ten)) return "Thành phố "+p.ten;
    return "Thành phố "+p.ten;
  }
  return "Tỉnh "+p.ten;
}
function dvhcUnchanged(p){
  return p && fold(p.truocSapNhap)==="khong sap nhap";
}
function fmtArea(n){ return Number(n).toLocaleString("vi-VN",{minimumFractionDigits:2, maximumFractionDigits:2})+" km²"; }
function fmtPop(n){ return Math.round(Number(n)).toLocaleString("vi-VN")+" người"; }
function fmtDen(n){ return Number(n).toLocaleString("vi-VN",{minimumFractionDigits:1, maximumFractionDigits:2})+" người/km²"; }
function fmtKm(n){ return Number(n).toLocaleString("vi-VN",{minimumFractionDigits:0, maximumFractionDigits:2}); }
function fmtInt(n){ return Math.round(Number(n)).toLocaleString("vi-VN"); }
function mergerLine(p){
  if (!p) return "Sáp nhập: —";
  if (dvhcUnchanged(p)) return "Không sáp nhập";
  return "Sáp nhập: "+p.truocSapNhap;
}
function cardOldLabel(old, p63){
  if (dvhcFold(old)==="con dao") return "Côn Đảo";
  if (p63) return dvhcDisplayOld(p63, old);
  return shortOldName(old);
}
function cardNewLabel(p34){
  if (!p34) return "";
  if (p34.ten==="Hà Nội" || p34.ten==="TP. Hà Nội") return "Hà Nội";
  return dvhcDisplayNew(p34);
}
function mergerSubtitle(old, p34, p63){
  if (!p34) return "Chưa khớp dữ liệu địa chỉ sáp nhập";
  if (dvhcUnchanged(p34) && dvhcFold(old)!=="con dao") return "Không sáp nhập · giữ nguyên địa chỉ";
  var hovered=cardOldLabel(old, p63);
  var names=[];
  String(p34.truocSapNhap||"").split(",").forEach(function(part){
    var n=part.replace(/^\s+|\s+$/g,"");
    if (!n) return;
    if (/hồ chí minh/i.test(n)) n="TP. Hồ Chí Minh";
    names.push(n);
  });
  if (!names.length) names=groupOldNames(newProvName(old)).filter(function(x){ return x!=="Côn Đảo"; }).map(shortOldName);
  names=names.filter(function(n){ return dvhcFold(n)!==dvhcFold(hovered); });
  names.unshift(hovered);
  return 'Sáp nhập từ: '+names.map(function(n,i){
    return i===0 ? "<b>"+esc(n)+"</b>" : esc(n);
  }).join(" · ");
}
function provinceTipHtml(old){
  var p34=dvhc34FromGeo(old);
  var p63=findDvhc63ByName(old);
  var isConDao=dvhcFold(old)==="con dao";
  if (!p34) {
    return '<div class="ptbar"><span class="ptbadge">Hồ sơ ĐVHC Gnhà</span><button type="button" class="x" id="provCardClose" aria-label="Đóng thẻ tỉnh">×</button></div><div class="pthd"><span class="pth">'+esc(old)+'</span></div><span class="ptm">Chưa khớp dữ liệu địa chỉ sáp nhập</span>';
  }
  var oldName=cardOldLabel(old, p63);
  var newName=cardNewLabel(p34);
  var header;
  if (isConDao) header="Côn Đảo (cũ) → "+newName+" (mới)";
  else if (dvhcUnchanged(p34)) header=newName+" (giữ nguyên)";
  else header=oldName+" (cũ) → "+newName+" (mới)";
  var html='<div class="ptbar"><span class="ptbadge">Hồ sơ ĐVHC Gnhà</span><button type="button" class="x" id="provCardClose" aria-label="Đóng thẻ tỉnh">×</button></div>'+
    '<div class="pthd"><div><span class="pth">'+esc(header)+'</span>'+
    '<span class="ptm">'+mergerSubtitle(old, p34, p63)+'</span></div></div>'+
    '<div class="ptg">'+
      '<div><small>Diện tích</small><b>'+esc(fmtArea(p34.dienTichKm2))+'</b></div>'+
      '<div><small>Dân số</small><b>'+esc(fmtPop(p34.danSo))+'</b></div>'+
      '<div><small>Mật độ</small><b>'+esc(fmtDen(p34.matDo))+'</b></div>'+
      '<div><small>Quy mô</small><b>'+esc(fmtInt(p34.soXa))+' phường/xã/đặc khu</b></div>'+
    '</div>';
  if (p63) {
    html+='<span class="pto">'+esc(fmtInt(p63.soHuyenCu))+' huyện/quận cũ · '+esc(fmtInt(p63.soXaCu))+' xã/phường cũ · kinh tuyến Sổ đỏ '+esc(p63.kinhTuyenTruc)+'</span>';
  } else if (isConDao) {
    html+='<span class="pto">Côn Đảo nay là đặc khu thuộc '+esc(newName)+'</span>';
  }
  html+='<div class="ptacts">'+
    '<button type="button" class="pri" id="provCardDvhc">Xem bảng đối chiếu xã/phường</button>'+
    '<button type="button" id="provCardKho">Mở Kho quy hoạch tỉnh này</button>'+
    '</div>'+
    '<p class="ptlegal"><b>Góc nhìn Pháp lý Gnhà:</b> Chuẩn hóa địa chỉ công chứng, sang tên &amp; vay ngân hàng theo Nghị quyết 2025.</p>'+
    '<p class="ptsrc">Nguồn tham chiếu: Nghị quyết sáp nhập địa chỉ 2025 · TT16/2025/TT-BXD · Hệ tọa độ Sổ đỏ theo chuẩn Bộ TN&amp;MT</p>';
  return html;
}
function colorOf(name,i){ var h=0; for(var k=0;k<name.length;k++) h=(h*31+name.charCodeAt(k))>>>0; return PAL[(h+(i||0))%PAL.length]; }
function displayName(old){ if(!state.mode34) return old==="Côn Đảo"?"Côn Đảo":old; return newProvName(old); }
function parcelById(id){ return PARCELS.filter(function(p){return p.id===id;})[0]; }
function listingById(id){ return LISTINGS.filter(function(d){return d.id===+id;})[0]; }
function nearestParcel(){
  var c=map.getCenter();
  return PARCELS.slice().sort(function(a,b){ return (a.lat-c.lat)*(a.lat-c.lat)+(a.lng-c.lng)*(a.lng-c.lng) - ((b.lat-c.lat)*(b.lat-c.lat)+(b.lng-c.lng)*(b.lng-c.lng)); })[0];
}

var provFill = {};
var hoverOld = null;
var cardOld = null;
var provCardClosedOld = null;
function hideProvTip(){
  var tip=$("provTip"); if(tip){ tip.hidden=true; tip.innerHTML=""; }
  document.body.classList.remove("provcard-on");
  hoverOld=null;
  cardOld=null;
}
function bindProvCardActs(){
  var close=$("provCardClose");
  if (close) close.onclick=function(e){
    e.preventDefault(); e.stopPropagation();
    provCardClosedOld = cardOld;
    var tip=$("provTip"); if(tip){ tip.hidden=true; }
    document.body.classList.remove("provcard-on");
  };
  var openBtn=$("provCardDvhc");
  if (openBtn) openBtn.onclick=function(e){
    e.preventDefault(); e.stopPropagation();
    if (cardOld) openDvhcForGeo(cardOld);
  };
  var khoBtn=$("provCardKho");
  if (khoBtn) khoBtn.onclick=function(e){
    e.preventDefault(); e.stopPropagation();
    if (!cardOld) return;
    var slug=slugOfProv(newProvName(cardOld)) || slugOfProv(cardOld);
    if (slug) { state.province=slug; state.khoProv=slug; }
    state.lookup.prov=newProvName(cardOld);
    openKhoLive();
  };
}
function showProvTip(old){
  var tip=$("provTip"); if(!tip) return;
  if ($("dvhcMask") && $("dvhcMask").classList.contains("on")) { tip.hidden=true; document.body.classList.remove("provcard-on"); return; }
  if (provCardClosedOld && provCardClosedOld===old) { tip.hidden=true; cardOld=old; document.body.classList.remove("provcard-on"); return; }
  if (provCardClosedOld && provCardClosedOld!==old) provCardClosedOld=null;
  cardOld=old;
  tip.hidden=false;
  document.body.classList.add("provcard-on");
  tip.style.left="";
  tip.style.top="";
  tip.innerHTML=provinceTipHtml(old);
  bindProvCardActs();
}
function drawToolCapturing(){
  return !!(state.measuring || state.zoning || state.drawing || state.vnPick || state.demOn);
}
function drawToolToast(){
  var name = state.zoning ? "Khoanh vùng" : state.measuring ? "Đo diện tích & cạnh thửa" : state.drawing ? "Áp ranh Sổ đỏ" : state.demOn ? "Độ cao nền & ngập úng" : "Định vị đất từ Sổ đỏ";
  toast("Đang bật "+name+". Tắt công cụ rồi bấm tỉnh để mở bảng đổi địa chỉ.");
  hint("Công cụ "+name+" đang nhận điểm bấm trên bản đồ.");
}
function styleProvFill(old, hover){
  var layer=provFill[old]; if(!layer) return;
  var neu=newProvName(old);
  layer.eachLayer(function(path){
    if (state.mode34) {
      path.setStyle({
        color: hover?"#FD6D41":"#142646",
        weight: hover?2.4:0.9,
        fillColor: colorOf(neu),
        fillOpacity: hover?0.48:0.28
      });
    } else {
      var inGroup = hoverOld && newProvName(hoverOld)===neu;
      path.setStyle({
        color: hover?"#FD6D41":(inGroup?"#FD6D41":"#142646"),
        weight: hover?3: (inGroup?1.8:0.9),
        fillOpacity: hover?0.48:0.28
      });
    }
    if (hover && path.bringToFront) path.bringToFront();
  });
}
function setProvHover(old, latlng){
  if (hoverOld && hoverOld!==old) {
    if (state.mode34) groupOldNames(newProvName(hoverOld)).forEach(function(n){ styleProvFill(n,false); });
    else {
      styleProvFill(hoverOld,false);
      groupOldNames(newProvName(hoverOld)).forEach(function(n){ styleProvFill(n,false); });
    }
  }
  hoverOld=old;
  if (state.mode34) groupOldNames(newProvName(old)).forEach(function(n){ styleProvFill(n,true); });
  else {
    groupOldNames(newProvName(old)).forEach(function(n){ styleProvFill(n,false); });
    styleProvFill(old,true);
  }
  showProvTip(old);
}
var selectedProvOld=null;
function provinceBoundsGroup(old){
  var neu=newProvName(old);
  var group=L.featureGroup();
  GEO.features.forEach(function(ff){
    var hit = state.mode34 ? newProvName(ff.properties.name)===neu : ff.properties.name===old;
    if (hit) L.geoJSON(ff).addTo(group);
  });
  return group;
}
function applyProvinceSelection(old){
  var neu=newProvName(old);
  var p34=dvhc34FromGeo(old);
  selectedProvOld=old;
  state.lookup.prov = p34 ? dvhcDisplayNew(p34) : (state.mode34 ? neu : old);
  var slug=slugOfProv(state.lookup.prov) || slugOfProv(neu) || slugOfProv(old);
  if (slug){ state.province=slug; state.khoProv=slug; }
}
function panToProvince(old){
  applyProvinceSelection(old);
  var group=provinceBoundsGroup(old);
  hideProvTip();
  if (group.getLayers().length) {
    tierLock=Date.now()+1400;
    if (state.tier!==1) { state.tier=1; refresh(); }
    map.flyToBounds(group.getBounds().pad(0.18), {duration:0.85, maxZoom:8});
  }
  setProvHover(old, null);
}
function zoomIntoProvince(old){
  applyProvinceSelection(old);
  var neu=newProvName(old);
  var label=state.mode34?neu:old;
  var group=provinceBoundsGroup(old);
  hideProvTip();
  if (group.getLayers().length) map.flyToBounds(group.getBounds().pad(0.14), {duration:0.85});
  setTimeout(function(){
    state.tier=2; tierLock=Date.now()+1400; refresh();
    toast("Đã chọn "+label+". Tiếp theo xem phường/xã và thửa đất.");
  }, 520);
}
function selectProvinceRegion(old){
  panToProvince(old);
  openDvhcForGeo(old);
}
function renderProvinces(){
  gProv.clearLayers(); gLab.clearLayers(); provFill={};
  if (!GEO || !state.layers.prov || state.tier>1) { hideProvTip(); return; }
  var groups={};
  GEO.features.forEach(function(f){
    var neu=newProvName(f.properties.name);
    (groups[neu]=groups[neu]||[]).push(f);
  });
  Object.keys(groups).forEach(function(neu){
    var merged=groups[neu].length>1;
    if (!state.mode34 && !merged) return;
    groups[neu].forEach(function(f){
      var outline=L.geoJSON(f,{pane:"provOutline", interactive:false, style:{
        color: state.mode34?"#142646":"#FD6D41",
        weight: state.mode34?4.5:5.5,
        fill:false, opacity:0.95
      }}).addTo(gProv);
      outline.eachLayer(function(path){
        if (!path._path) return;
        path._path.setAttribute("pointer-events","none");
        if (path._path.parentNode) path._path.parentNode.setAttribute("pointer-events","none");
      });
    });
  });
  GEO.features.forEach(function(f,i){
    var old=f.properties.name, neu=newProvName(old);
    var col=state.mode34?colorOf(neu):colorOf(old,i);
    var layer=L.geoJSON(f,{style:{
      color: "#142646",
      weight: state.mode34?0.9:1,
      fillColor: col,
      fillOpacity: 0.28
    }});
    layer.on("mouseover", function(e){ setProvHover(old, e.latlng); });
    layer.on("mousemove", function(){ if (hoverOld!==old) setProvHover(old); else showProvTip(old); });
    layer.on("mouseout", function(){
      if (state.mode34) groupOldNames(neu).forEach(function(n){ styleProvFill(n,false); });
      else groupOldNames(neu).forEach(function(n){ styleProvFill(n,false); });
      hoverOld=null;
      if (selectedProvOld) setProvHover(selectedProvOld, null);
    });
    layer.on("click", function(e){
      L.DomEvent.stopPropagation(e);
      if (drawToolCapturing()) { drawToolToast(); return; }
      selectProvinceRegion(old);
    });
    layer.addTo(gProv);
    provFill[old]=layer;
  });
  var seen={};
  GEO.features.forEach(function(f){
    var old=f.properties.name, neu=newProvName(old);
    var key=state.mode34?neu:old;
    if (seen[key] || old==="Côn Đảo") return;
    if (map.getZoom()<6) return;
    seen[key]=1;
    var c=f.properties.c;
    if (state.mode34) {
      var members=groups[neu]||[f], lat=0, lng=0;
      members.forEach(function(m){ lat+=m.properties.c[0]; lng+=m.properties.c[1]; });
      c=[lat/members.length, lng/members.length];
    }
    var text=state.mode34?shortNewName(neu):shortOldName(old);
    L.marker(c, {interactive:false, icon:L.divIcon({className:"map-ico", html:'<div class="lbl">'+esc(text)+"</div>"})}).addTo(gLab);
  });
  if (selectedProvOld && provFill[selectedProvOld]) setProvHover(selectedProvOld, null);
}
function showGuide(force){
  var pop=$("guidePop");
  if (pop) pop.hidden=true;
  if (!force) return;
  openService("mien-phi");
}
function hideGuide(){
  var pop=$("guidePop"); if(pop) pop.hidden=true;
  try { sessionStorage.setItem("gnha_map_guide_seen","1"); } catch(e){}
}

var dvhcXaCache=null, dvhcXaWait=null;
var dvhcView={mode:"detail", ma:"", q:"", loai:"", geoOld:""};
function loadDvhcXa(){
  if (dvhcXaCache) return Promise.resolve(dvhcXaCache);
  if (dvhcXaWait) return dvhcXaWait;
  dvhcXaWait=fetch("./assets/dvhc-xa-3321.json").then(function(r){
    if (!r.ok) throw new Error("Không tải được bảng phường/xã");
    return r.json();
  }).then(function(data){
    dvhcXaCache=data||{};
    dvhcXaWait=null;
    return dvhcXaCache;
  }).catch(function(err){
    dvhcXaWait=null;
    throw err;
  });
  return dvhcXaWait;
}
function oldsOfNew(ma){
  return dvhcList63().filter(function(p){ return String(p.maTinhMoi)===String(ma); });
}
function pointInRing(lat, lng, ring){
  var inside=false;
  for (var i=0, j=ring.length-1; i<ring.length; j=i++) {
    var xi=ring[i][0], yi=ring[i][1], xj=ring[j][0], yj=ring[j][1];
    var intersect=((yi>lat)!==(yj>lat)) && (lng < (xj-xi)*(lat-yi)/((yj-yi)||1e-12)+xi);
    if (intersect) inside=!inside;
  }
  return inside;
}
function pointInGeom(lat, lng, geom){
  if (!geom) return false;
  if (geom.type==="Polygon") {
    if (!pointInRing(lat, lng, geom.coordinates[0])) return false;
    for (var h=1; h<geom.coordinates.length; h++) if (pointInRing(lat, lng, geom.coordinates[h])) return false;
    return true;
  }
  if (geom.type==="MultiPolygon") {
    for (var p=0; p<geom.coordinates.length; p++) {
      if (pointInGeom(lat, lng, {type:"Polygon", coordinates:geom.coordinates[p]})) return true;
    }
  }
  return false;
}
function geoFeatureAt(latlng){
  if (!GEO || !latlng) return null;
  var hits=[];
  GEO.features.forEach(function(f){
    if (pointInGeom(latlng.lat, latlng.lng, f.geometry)) hits.push(f);
  });
  if (!hits.length) return null;
  hits.sort(function(a,b){
    var aa=L.geoJSON(a).getBounds(), bb=L.geoJSON(b).getBounds();
    var as=(aa.getNorth()-aa.getSouth())*(aa.getEast()-aa.getWest());
    var bs=(bb.getNorth()-bb.getSouth())*(bb.getEast()-bb.getWest());
    return as-bs;
  });
  return hits[0];
}
function geoNameForMa(ma){
  var p34=findDvhc34ByMa(ma);
  if (!p34 || !GEO) return "";
  var hit=GEO.features.filter(function(f){
    var rec=dvhc34FromGeo(f.properties.name);
    return rec && String(rec.ma)===String(ma) && dvhcFold(f.properties.name)!=="con dao";
  })[0];
  return hit?hit.properties.name:"";
}
function closeDvhc(){
  var mask=$("dvhcMask"); if(mask) mask.classList.remove("on");
}
function openDvhcOverview(){
  dvhcView={mode:"overview", ma:"", q:"", loai:"", geoOld:selectedProvOld||""};
  renderDvhcModal();
  if ($("dvhcMask")) $("dvhcMask").classList.add("on");
}
function openDvhcProvince(ma, geoOld){
  dvhcView={mode:"detail", ma:String(ma), q:"", loai:"", geoOld:geoOld||geoNameForMa(ma)};
  renderDvhcModal();
  if ($("dvhcMask")) $("dvhcMask").classList.add("on");
  loadDvhcXa().then(function(){ if (dvhcView.mode==="detail" && dvhcView.ma===String(ma)) renderDvhcWardTable(); }).catch(function(){
    var box=$("dvhcWardBox");
    if (box) box.innerHTML='<div class="dvhc-empty">Không tải được bảng phường/xã. Thử lại sau.</div>';
  });
}
function openDvhcForGeo(old){
  var p34=dvhc34FromGeo(old);
  if (!p34) { toast("Chưa khớp dữ liệu địa chỉ sáp nhập cho tỉnh này."); return; }
  openDvhcProvince(p34.ma, old);
}
function dvhcWardRows(ma){
  var rows=(dvhcXaCache && dvhcXaCache[ma]) || [];
  var q=fold(dvhcView.q||"");
  var loai=dvhcView.loai||"";
  return rows.filter(function(r){
    if (loai && r[1]!==loai) return false;
    if (!q) return true;
    return fold(r[0]).indexOf(q)>=0 || fold(r[4]).indexOf(q)>=0 || fold(r[1]).indexOf(q)>=0;
  });
}
function renderDvhcWardTable(){
  var box=$("dvhcWardBox"); if(!box) return;
  if (!dvhcXaCache) {
    box.innerHTML='<div class="dvhc-empty">Đang tải bảng chuyển đổi phường/xã...</div>';
    return;
  }
  var all=(dvhcXaCache[dvhcView.ma]||[]);
  var rows=dvhcWardRows(dvhcView.ma);
  var html='<p class="dvhc-count" id="dvhcWardCount">Hiển thị '+fmtInt(rows.length)+' / '+fmtInt(all.length)+' đơn vị hành chính cấp xã</p>';
  if (!rows.length) {
    html+='<div class="dvhc-empty">Không thấy phường/xã khớp từ khóa.</div>';
    box.innerHTML=html;
    return;
  }
  html+='<div class="dvhc-tablewrap"><table class="dvhc-table"><thead><tr>'+
    '<th>#</th><th>Phường/xã mới</th><th>Loại</th><th>Địa chỉ cũ trên Sổ đỏ (trước sáp nhập)</th><th class="num">Diện tích (km²)</th><th class="num">Dân số</th>'+
    '</tr></thead><tbody>'+
    rows.map(function(r,i){
      return '<tr><td>'+(i+1)+'</td><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[4])+'</td><td class="num">'+esc(fmtKm(r[2]))+'</td><td class="num">'+esc(fmtInt(r[3]))+'</td></tr>';
    }).join("")+
    '</tbody></table></div>';
  box.innerHTML=html;
}
function renderDvhcOverview(){
  var q=fold(dvhcView.q||"");
  var rows=dvhcList34().filter(function(p){
    if (!q) return true;
    return fold(p.ten).indexOf(q)>=0 || fold(p.truocSapNhap).indexOf(q)>=0 || fold(dvhcDisplayNew(p)).indexOf(q)>=0 || String(p.ma).indexOf(q)>=0;
  });
  $("dvhcTitle").textContent="Đổi địa chỉ sáp nhập 34↔63";
  $("dvhcBody").innerHTML=
    '<div class="dvhc-tools">'+
      '<input id="dvhcSearch34" type="search" placeholder="Tìm tỉnh mới hoặc tỉnh cũ..." value="'+esc(dvhcView.q||"")+'">'+
    '</div>'+
    plainWhyHtml("dvhc")+'<p class="dvhc-count">Hiển thị '+fmtInt(rows.length)+' / 34 tỉnh, thành phố · 3.321 phường/xã trên cả nước</p>'+
    '<div class="dvhc-tablewrap"><table class="dvhc-table" id="dvhcTable34"><thead><tr>'+
      '<th>Mã</th><th>Tỉnh / Thành phố mới</th><th>Sáp nhập từ</th><th class="num">Diện tích (km²)</th><th class="num">Dân số</th><th class="num">Mật độ</th><th class="num">Quy mô</th>'+
    '</tr></thead><tbody>'+
    rows.map(function(p){
      return '<tr data-ma="'+esc(p.ma)+'"><td>'+esc(p.ma)+'</td><td>'+esc(dvhcFullTitle(p))+'</td><td>'+esc(dvhcUnchanged(p)?"Không sáp nhập":p.truocSapNhap)+'</td><td class="num">'+esc(fmtKm(p.dienTichKm2))+'</td><td class="num">'+esc(fmtInt(p.danSo))+'</td><td class="num">'+esc(fmtKm(p.matDo))+'</td><td class="num">'+esc(fmtInt(p.soXa))+'</td></tr>';
    }).join("")+
    '</tbody></table></div>'+
    '<div class="dvhc-foot"><button type="button" id="dvhcClose2">Đóng</button></div>'+legalViewHtml("dvhc")+paidBridgeHtml();
  var inp=$("dvhcSearch34");
  if (inp) {
    inp.oninput=function(){ dvhcView.q=this.value; renderDvhcOverview(); var again=$("dvhcSearch34"); if(again){ again.focus(); again.setSelectionRange(again.value.length, again.value.length); } };
  }
  document.querySelectorAll("#dvhcTable34 tbody tr").forEach(function(tr){
    tr.onclick=function(){
      var ma=tr.dataset.ma;
      var geo=geoNameForMa(ma);
      if (geo) panToProvince(geo);
      openDvhcProvince(ma, geo);
    };
  });
  if ($("dvhcClose2")) $("dvhcClose2").onclick=closeDvhc;
  bindPaidBridge();
}
function renderDvhcDetail(){
  var p=findDvhc34ByMa(dvhcView.ma);
  if (!p) {
    $("dvhcTitle").textContent="Đổi địa chỉ sáp nhập 34↔63";
    $("dvhcBody").innerHTML='<div class="dvhc-empty">Không thấy dữ liệu tỉnh này.</div>';
    return;
  }
  $("dvhcTitle").textContent="Đổi địa chỉ sáp nhập 34↔63";
  var olds=oldsOfNew(p.ma);
  $("dvhcBody").innerHTML=
    '<div class="dvhc-kicker"><h3>'+esc(dvhcFullTitle(p))+'</h3><span class="dvhc-badge">Mã số: '+esc(p.ma)+'</span></div>'+
    '<div class="dvhc-kpis">'+
      '<div class="dvhc-kpi"><small>Diện tích</small><b>'+esc(fmtArea(p.dienTichKm2))+'</b></div>'+
      '<div class="dvhc-kpi"><small>Dân số</small><b>'+esc(fmtPop(p.danSo))+'</b></div>'+
      '<div class="dvhc-kpi"><small>Mật độ</small><b>'+esc(fmtDen(p.matDo))+'</b></div>'+
      '<div class="dvhc-kpi"><small>Quy mô mới</small><b>'+esc(fmtInt(p.soXa))+' phường/xã mới</b></div>'+
    '</div>'+
    '<div class="dvhc-meta">'+
      '<div><b>Sáp nhập từ:</b> '+esc(dvhcUnchanged(p)?"Không sáp nhập":p.truocSapNhap)+'</div>'+
      '<div><b>Chi tiết quy mô:</b> '+esc(p.quyMo)+'</div>'+
      '<div><b>Trụ sở UBND:</b> '+esc(p.truSo)+'</div>'+
      '<div><b>Mã bưu chính:</b> '+esc(p.maBuuDien)+'</div>'+
      '<div><b>Mã vùng ĐT:</b> '+esc(p.maDienThoai)+'</div>'+
      '<div><b>Biển số xe:</b> '+esc(p.bienSoXe)+'</div>'+
    '</div>'+
    '<h4 class="dvhc-sec">Bảng tỉnh cũ hợp thành</h4>'+
    '<div class="dvhc-chips">'+
      olds.map(function(o){
        return '<div class="dvhc-chip"><b>'+esc(dvhcDisplayOld(o))+'</b><span>'+esc(fmtInt(o.soHuyenCu))+' quận/huyện cũ · '+esc(fmtInt(o.soXaCu))+' xã/phường cũ · kinh tuyến Sổ đỏ '+esc(o.kinhTuyenTruc)+'</span></div>';
      }).join("")+
    '</div>'+
    '<h4 class="dvhc-sec">Bảng chuyển đổi Phường/Xã Cũ → Mới</h4>'+
    '<div class="dvhc-tools">'+
      '<input id="dvhcSearchXa" type="search" placeholder="Tìm phường/xã cũ hoặc mới trong tỉnh..." value="'+esc(dvhcView.q||"")+'">'+
      '<div class="dvhc-pills" id="dvhcLoaiPills">'+
        ['','Phường','Xã','Đặc khu'].map(function(t){
          var label=t||"Tất cả";
          return '<button type="button" data-loai="'+esc(t)+'" class="'+(dvhcView.loai===t?"on":"")+'">'+label+'</button>';
        }).join("")+
      '</div>'+
    '</div>'+
    '<div id="dvhcWardBox"></div>'+
    '<div class="dvhc-foot">'+
      '<button type="button" class="pri" id="dvhcZoom">Phóng tới tỉnh trên bản đồ</button>'+
      '<button type="button" id="dvhcKho">Tải Kho bản đồ QH tỉnh này</button>'+
      '<button type="button" id="dvhcAll34">Xem bảng tổng hợp 34 tỉnh</button>'+
    '</div>'+legalViewHtml("dvhc")+paidBridgeHtml();
  renderDvhcWardTable();
  var inp=$("dvhcSearchXa");
  if (inp) inp.oninput=function(){ dvhcView.q=this.value; renderDvhcWardTable(); };
  document.querySelectorAll("#dvhcLoaiPills button").forEach(function(b){
    b.onclick=function(){
      dvhcView.loai=b.dataset.loai||"";
      document.querySelectorAll("#dvhcLoaiPills button").forEach(function(x){ x.classList.toggle("on", x===b); });
      renderDvhcWardTable();
    };
  });
  if ($("dvhcZoom")) $("dvhcZoom").onclick=function(){
    var geo=dvhcView.geoOld || geoNameForMa(p.ma);
    closeDvhc();
    if (geo) zoomIntoProvince(geo);
  };
  if ($("dvhcKho")) $("dvhcKho").onclick=function(){
    var slug=slugOfProv(dvhcDisplayNew(p)) || slugOfProv(p.ten);
    if (slug) { state.province=slug; state.khoProv=slug; }
    state.lookup.prov=dvhcDisplayNew(p);
    closeDvhc();
    setTab("kho");
  };
  if ($("dvhcAll34")) $("dvhcAll34").onclick=function(){ openDvhcOverview(); };
}
function renderDvhcModal(){
  if (dvhcView.mode==="overview") renderDvhcOverview();
  else renderDvhcDetail();
  bindPaidBridge();
}
function renderIsles(){
  gIsle.clearLayers();
  [{ll:[16.83,112.33], t:"Hoàng Sa (Việt Nam)"},{ll:[8.64,111.92], t:"Trường Sa (Việt Nam)"}].forEach(function(it){
    L.circleMarker(it.ll,{radius:5,color:"#fff",weight:1,fillColor:"#DC2626",fillOpacity:.9}).addTo(gIsle);
    L.marker(it.ll,{interactive:false, icon:L.divIcon({className:"map-ico", html:'<div class="lbl isle"><span class="istar" aria-hidden="true">★</span>'+it.t+"</div>"})}).addTo(gIsle);
  });
}
function renderWards(){
  gWard.clearLayers();
  if (!state.layers.ward || state.tier<2) return;
  WARDS.forEach(function(w){
    var p=L.polygon(w.poly,{color:"#0F172A", weight:1, fillColor:w.color, fillOpacity:.28});
    p.on("click", function(e){ L.DomEvent.stopPropagation(e); goTier(3); map.flyTo(w.poly[0], 17, {duration:.7}); });
    p.addTo(gWard);
    if (state.tier===2) {
      var c=[(w.poly[0][0]+w.poly[2][0])/2,(w.poly[0][1]+w.poly[2][1])/2];
      L.marker(c,{interactive:false, icon:L.divIcon({className:"map-ico", html:'<div class="wardlbl">'+w.name2+"<br>"+w.name3+"</div>"})}).addTo(gWard);
    }
  });
}
function renderCover(){
  if (!gCover) return;
  var on=!!state.layers.cover;
  if (on && !map.hasLayer(gCover)) gCover.addTo(map);
  if (!on && map.hasLayer(gCover)) map.removeLayer(gCover);
  var op=document.body.classList.contains("nen-dark") ? Math.min(state.coverOp,0.42) : state.coverOp;
  gCover.setOpacity(op);
  if ($("lyCover")) $("lyCover").checked=on;
  if ($("coverOpacity")) $("coverOpacity").value=Math.round(state.coverOp*100);
}
function renderQh(){
  gQh.clearLayers();
  if (!state.layers.qh || state.tier<2) return;
  QHPK.forEach(function(z){
    var op=document.body.classList.contains("nen-dark") ? Math.min(state.qhOp,0.30) : state.qhOp;
    L.polygon(z.poly,{color:z.color, weight:1, fillColor:z.color, fillOpacity:op}).bindTooltip(z.code+" · "+z.name).addTo(gQh);
  });
}
function renderParcels(){
  gParcel.clearLayers();
  if (!state.layers.parcel || state.tier<3) return;
  PARCELS.forEach(function(p){
    var on=state.selected===p.id;
    var poly=L.polygon(p.poly,{color:on?"#EA580C":"#fff", weight:on?3:1.4, fillColor:"#EA580C", fillOpacity:on?.45:.22});
    poly.on("click", function(e){ L.DomEvent.stopPropagation(e); state.lookupStep=2; openParcel(p); });
    poly.addTo(gParcel);
    L.marker([p.lat,p.lng],{interactive:false, icon:L.divIcon({className:"map-ico", html:'<div class="parcel-lbl">Tờ '+p.to+" / Thửa "+p.thua+"</div>"})}).addTo(gParcel);
  });
}
function renderLo(){
  gLo.clearLayers();
  if (!state.layers.lo || state.tier<3) return;
  LO_GIOI.forEach(function(line){ L.polyline(line,{color:"#DC2626", weight:2, dashArray:"6 5"}).bindTooltip("Lộ giới").addTo(gLo); });
}
function pointInPoly(lat,lng,pts){
  var inside=false;
  for (var i=0,j=pts.length-1;i<pts.length;j=i++){
    var yi=pts[i].lat!=null?pts[i].lat:pts[i][0], xi=pts[i].lng!=null?pts[i].lng:pts[i][1];
    var yj=pts[j].lat!=null?pts[j].lat:pts[j][0], xj=pts[j].lng!=null?pts[j].lng:pts[j][1];
    var intersect=((yi>lat)!==(yj>lat)) && (lng < (xj-xi)*(lat-yi)/((yj-yi)||1e-12)+xi);
    if (intersect) inside=!inside;
  }
  return inside;
}
function filterListingsByZone(){
  if (state.tab==="tin-dang") listingCards();
  refresh();
}
function filteredListings(){
  return LISTINGS.filter(function(d){
    if (state.deal && d.deal!==state.deal) return false;
    if (state.type && d.type!==state.type) return false;
    if (state.legal==="sohong" && d.legal.indexOf("Sổ hồng")<0) return false;
    if (state.legal==="khongqh" && d.qhWarn) return false;
    if (state.legal==="gpxd" && d.legal.indexOf("GPXD")<0) return false;
    if (state.price) {
      var a=state.price.split("-"), lo=+a[0], hi=+a[1];
      if (d.price<lo || d.price>hi) return false;
    }
    if (state.zonePts && state.zonePts.length>=3 && !pointInPoly(d.lat, d.lng, state.zonePts)) return false;
    return true;
  }).sort(function(a,b){
    if (state.sort==="price-asc") return a.price-b.price;
    if (state.sort==="price-desc") return b.price-a.price;
    if (state.sort==="area-desc") return b.area-a.area;
    return 0;
  });
}
function heatColor(price){
  if (price<8) return "#16A34A";
  if (price<15) return "#EA580C";
  if (price<25) return "#DC2626";
  return "#7C3AED";
}
function hidePreview(){
  var box=$("zPrev"); if(box){ box.hidden=true; box.innerHTML=""; }
}
function isCoarsePointer(){
  return window.innerWidth<900 || (window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches);
}
function showPreview(d, marker){
  var box=$("zPrev"); if(!box || !d) return;
  var pt=map.latLngToContainerPoint([d.lat,d.lng]);
  box.hidden=false;
  box.style.left=pt.x+"px";
  box.style.top=Math.max(88, pt.y)+"px";
  var legal = d.legal.indexOf("Sổ hồng")>=0 ? "✓ Sổ hồng riêng · Pháp lý chuẩn" : esc(d.legal);
  box.innerHTML='<img src="'+d.img+'" alt=""><div class="zb"><div class="pr"><b>'+fmtTy(d.price).replace("tỷ","Tỷ")+'</b><span>'+esc(d.specs)+'</span></div>'+
    '<small>'+esc(d.addr)+'</small><span class="legal'+(d.qhWarn?" warn":"")+'">'+legal+'</span></div>';
  box.onclick=function(){ openListing(d); };
}
function previewListingOnMap(d, mk){
  hoverListing=d.id;
  highlightPin(d.id, true);
  showPreview(d, mk);
  if (state.tab==="tin-dang" && !state.listing) promoteListingCard(d.id);
}
function promoteListingCard(id){
  var body=$("pBody"); if(!body) return;
  var card=body.querySelector('.card[data-id="'+id+'"]');
  if(!card) return;
  body.querySelectorAll(".card").forEach(function(c){ c.classList.remove("hl","promoted"); });
  card.classList.add("hl","promoted");
  if (card.parentNode) card.parentNode.insertBefore(card, card.parentNode.firstChild);
  var flag=card.querySelector(".hoverflag");
  if(!flag){ flag=document.createElement("div"); flag.className="hoverflag"; flag.textContent="Đang rê trên bản đồ"; card.insertBefore(flag, card.firstChild); }
}
function highlightPin(id, on){
  var mk=pinMarkers[id];
  var el=mk && mk.getElement && mk.getElement();
  var pin=el && el.querySelector(".pin");
  if (pin) pin.classList.toggle("hl", !!on);
  if (el) el.classList.toggle("pin-front", !!on);
  if (mk && mk.setZIndexOffset) mk.setZIndexOffset(on?800:0);
}
function renderTin(){
  gTin.clearLayers(); gHeat.clearLayers(); pinMarkers={};
  if (!state.layers.tin && !state.layers.heat) return;
  if (state.tab!=="tin-dang" && state.tier<3 && !state.layers.heat) return;
  filteredListings().forEach(function(d){
    if (state.layers.heat) {
      L.circleMarker([d.lat,d.lng],{radius:16, color:heatColor(d.price), fillColor:heatColor(d.price), fillOpacity:.35, weight:1}).addTo(gHeat);
    }
    if (!state.layers.tin) return;
    var hot = state.listing===d.id || hoverListing===d.id;
    var mk=L.marker([d.lat,d.lng],{zIndexOffset: hot?800:0, icon:L.divIcon({className:"pinw"+(hot?" pin-front":""), html:'<div class="pin'+(hot?" hot hl":"")+'" data-id="'+d.id+'">'+esc(d.pin)+"</div>", iconSize:[0,0]})});
    mk.on("click", function(e){
      L.DomEvent.stopPropagation(e);
      openListing(d);
    });
    mk.on("mouseover", function(){ previewListingOnMap(d, mk); });
    mk.on("mouseout", function(){
      hoverListing=null;
      highlightPin(d.id, state.listing===d.id);
      hidePreview();
      if (state.tab==="tin-dang" && !state.listing) {
        var card=$("pBody") && $("pBody").querySelector('.card[data-id="'+d.id+'"]');
        if (card) card.classList.remove("promoted");
      }
    });
    mk.addTo(gTin);
    pinMarkers[d.id]=mk;
  });
}
function demAt(lat,lng){
  if (lat>11.6 && lat<12.2 && lng>108.2 && lng<108.7) {
    var x=(lng-108.2)/0.5, y=(lat-11.6)/0.6;
    return 1462 + 26*Math.sin(x*7.4)*Math.cos(y*6.2) + 14*Math.sin((x+y)*10.5) + 9*Math.cos(x*13.2 - y*8.4);
  }
  if (lat<10.2 && lng<106.2) {
    var x2=(lng-104.7)/1.5, y2=(lat-8.5)/1.7;
    return 1.18 + 0.32*Math.sin(x2*8.6)*Math.cos(y2*7.4) + 0.18*Math.sin((x2-y2)*11.2);
  }
  if (lat>20.8 && lat<21.2) return 11 + Math.sin(lng*50)*2 + Math.cos(lat*40)*1.2;
  if (lat>15.8 && lat<16.2) return 5.5 + Math.sin(lat*60) + Math.cos(lng*48)*0.8;
  if (lng>109.2) return 0.4 + Math.sin(lat*20)*0.3;
  return Math.max(4, 18 + Math.sin(lat*7)*22 + Math.cos(lng*5)*16);
}
function renderContour(){
  gContour.clearLayers();
  if (!state.layers.contour) return;
  var b=map.getBounds().pad(0.08), z=map.getZoom(), N=z>=16?36:z>=12?28:20;
  var south=b.getSouth(), north=b.getNorth(), west=b.getWest(), east=b.getEast();
  var grid=[], zmin=Infinity, zmax=-Infinity, j,i;
  for (j=0;j<=N;j++){ grid[j]=[]; for(i=0;i<=N;i++){ var h=demAt(south+(north-south)*j/N, west+(east-west)*i/N); grid[j][i]=h; if(h<zmin)zmin=h; if(h>zmax)zmax=h; } }
  var span=Math.max(0.35,zmax-zmin), step=span/(z>=16?9:7), start=Math.ceil((zmin+step*0.15)/step)*step;
  function lerp(a,b,t){ return a+(b-a)*t; }
  for (var level=start; level<zmax-step*0.05; level+=step){
    for (j=0;j<N;j++) for (i=0;i<N;i++){
      var v00=grid[j][i], v10=grid[j][i+1], v11=grid[j+1][i+1], v01=grid[j+1][i];
      var lat0=south+(north-south)*j/N, lat1=south+(north-south)*(j+1)/N;
      var lng0=west+(east-west)*i/N, lng1=west+(east-west)*(i+1)/N, hits=[];
      function edge(va,vb,la,lna,lb,lnb){ if((va-level)*(vb-level)<0){ var t=(level-va)/(vb-va); hits.push([lerp(la,lb,t), lerp(lna,lnb,t)]); } }
      edge(v00,v10,lat0,lng0,lat0,lng1); edge(v10,v11,lat0,lng1,lat1,lng1); edge(v11,v01,lat1,lng1,lat1,lng0); edge(v01,v00,lat1,lng0,lat0,lng0);
      if (hits.length>=2){
        L.polyline([hits[0],hits[1]],{color:"#0F172A", weight:4.2, opacity:.7, interactive:false}).addTo(gContour);
        L.polyline([hits[0],hits[1]],{color:"#FDE68A", weight:2.1, opacity:1, interactive:false}).addTo(gContour);
      }
    }
  }
}
function refresh(){
  renderProvinces(); renderWards(); renderCover(); renderQh(); renderParcels(); renderLo(); renderTin(); renderContour(); renderIsles(); renderUserDraw();
  document.querySelectorAll("[data-tier]").forEach(function(b){ b.classList.toggle("on", +b.dataset.tier===state.tier); });
  syncFeatBar();
}
var tierLock=0;
function fitNationalVietnam(){
  map.flyTo([16.2,107.6], 5, {duration:.8});
  if (window.innerWidth<900 && panelOpen) collapsePanel();
}
function goTier(n, name){
  state.tier=n; tierLock=Date.now()+1400;
  if (n===1) { hideParcelCard(); fitNationalVietnam(); }
  if (n===2) {
    if (name && /Cà Mau|Bạc Liêu/.test(name)) map.flyTo([9.1768,105.1518], 16, {duration:.8});
    else if (name && /Hồ Chí Minh|Bình Dương|Vũng Tàu/.test(name)) map.flyTo([10.7826,106.6852], 16, {duration:.8});
    else if (name && /Lâm Đồng|Đà Lạt/.test(name)) map.flyTo([11.9412,108.4374], 16, {duration:.8});
    else if (name && /Hà Nội/.test(name)) map.flyTo([21.0286,105.8541], 16, {duration:.8});
    else if (name && /Đà Nẵng/.test(name)) map.flyTo([16.0545,108.2022], 16, {duration:.8});
    else if (map.getZoom()<=7) map.flyTo(startTab==="tin-dang"?[10.7826,106.6852]:[9.1768,105.1518], 16, {duration:.8});
  }
  if (n===3 && map.getZoom()<17) {
    var near = map.getZoom()<=7 ? PARCELS[0] : nearestParcel();
    map.flyTo([near.lat, near.lng], 17, {duration:.8});
  }
  refresh();
}

function vn2000(lat,lng,lon0){
  var a=6378137, f=1/298.257223563, k0=0.9999, e2=f*(2-f), ep2=e2/(1-e2);
  var φ=lat*Math.PI/180, λ=lng*Math.PI/180, λ0=lon0*Math.PI/180;
  var N=a/Math.sqrt(1-e2*Math.sin(φ)*Math.sin(φ));
  var T=Math.tan(φ)*Math.tan(φ), C=ep2*Math.cos(φ)*Math.cos(φ), A=(λ-λ0)*Math.cos(φ);
  var M=a*((1-e2/4-3*e2*e2/64)*φ - (3*e2/8+3*e2*e2/32)*Math.sin(2*φ) + (15*e2*e2/256)*Math.sin(4*φ));
  var x=k0*(M + N*Math.tan(φ)*(A*A/2 + (5-T+9*C+4*C*C)*Math.pow(A,4)/24));
  var y=500000 + k0*N*(A + (1-T+C)*Math.pow(A,3)/6 + (5-18*T+T*T+72*C-58*ep2)*Math.pow(A,5)/120);
  return {x:x,y:y};
}
function kttFor(lng){
  if (state.zone3) {
    if (lng<105.75) return {lon:104.5, label:"104°30'"};
    if (lng<108.75) return {lon:107.5, label:"107°30'"};
    return {lon:110.5, label:"110°30'"};
  }
  if (lng<108) return {lon:105, label:"105°00'"};
  return {lon:111, label:"111°00'"};
}
function updateStatus(ll){
  var lat=ll.lat, lng=ll.lng, k=kttFor(lng), p=vn2000(lat,lng,k.lon), d=demAt(lat,lng);
  $("stKtt").textContent="Hướng đo "+k.label;
  $("stVn").textContent="Sổ đỏ X "+fmt(p.x,1)+" · Y "+fmt(p.y,1);
  $("stWgs").textContent="Tọa độ bản đồ "+lat.toFixed(5)+", "+lng.toFixed(5);
  $("stDem").textContent="Độ cao nền "+(d<0?"−":"+")+(Math.abs(d)>=100?fmt(Math.abs(d),0):fmt(Math.abs(d),1))+"m";
}

function upsellHtml(kind){
  var t1 = kind==="tin"
    ? "🔓 Mở khóa kiểm tra quy hoạch &amp; định giá căn này (99.000đ/lượt)"
    : "🔓 Mở khóa báo cáo quy hoạch (99.000đ / 1 lượt)";
  var t2 = kind==="tin"
    ? "👑 Đăng tin mô hình &amp; Hội viên Môi giới (1.990.000đ/năm)"
    : "➕ Đăng bán thửa này (Tự dựng mô hình)";
  var t3 = kind==="tin"
    ? "⚖️ Luật sư Gnhà kiểm tra pháp lý căn này trước khi đặt cọc"
    : "⚖️ Kiểm tra pháp lý trước khi đặt cọc cùng ThS. LS Phan Quang Thắng";
  return '<div class="up2"><p>Môi giới / Nhà đầu tư tra nhiều thửa? Nâng cấp <b>Hội viên Gnhà — 1.990.000đ/năm</b>: tra cứu không giới hạn, Đăng tin tự dựng 3D, website tên miền riêng gắn kho Gnhà.</p>'+
    '<button type="button" class="cta o" data-open="hv">'+t2+'</button></div>'+
    '<div class="up3"><h3>'+t3+'</h3><p>Luật sư xem sổ, quy hoạch và giao dịch trước khi anh/chị đặt cọc.</p><div class="links">'+
    '<a href="./dich-vu-kiem-tra-bds-tron-goi.html">Kiểm tra BĐS trọn gói</a>'+
    '<a href="./dich-vu-mua-ban-an-toan.html">Mua bán an toàn</a>'+
    '<a href="./trang-chu-cu-nang-cap.html#dich-vu-phap-ly">Dịch vụ pháp lý Gnhà</a></div></div>';
}
function parcelCoords(p){
  var k=kttFor(p.lng), xy=vn2000(p.lat,p.lng,k.lon);
  return {k:k, xy:xy};
}
function sixCard(n, title, lead, body, open){
  return '<details class="sixcard"'+(open?" open":"")+'><summary><i>'+n+'</i><span><b>'+title+'</b><small>'+lead+'</small></span></summary><div class="sixbd">'+body+'</div></details>';
}
function paidReportHtml(p){
  var odtM=p.m2*p.odt/100, loM=p.m2*p.lo/100, c=parcelCoords(p);
  var land=p.odt>=70?"Đất ở":"Đất hỗn hợp, cần đối chiếu loại đất trên đồ án";
  var chuyen=p.odt>=80?"Có cơ sở xem xét nhà ở nếu đúng loại đất ở":"Cần kiểm tra khả năng chuyển mục đích trước khi xây";
  return '<div class="bar"><i style="width:'+p.odt+'%;background:#FACC15"></i><i style="width:'+p.lo+'%;background:#94A3B8"></i></div>'+
    '<table class="tt16"><tr><th>Loại đất TT16/2025/TT-BXD</th><th>Tỷ lệ</th><th>Diện tích</th></tr>'+
    '<tr><td><i class="swatch" style="background:#FACC15"></i>ODT · Đất ở đô thị</td><td>'+p.odt+'%</td><td>'+fmt(odtM,1)+' m²</td></tr>'+
    '<tr><td><i class="swatch" style="background:#94A3B8"></i>DGT / Lộ giới</td><td>'+p.lo+'%</td><td>'+fmt(loM,1)+' m²</td></tr></table>'+
    '<div class="kv"><div><small>Loại đất</small><b>'+land+'</b></div>'+
    '<div><small>Lộ giới hẻm/đường</small><b>'+esc(p.loHem|| (p.lo? "Có phần lộ giới cần kiểm tra":"Không thấy lộ giới trên lớp minh họa"))+'</b></div>'+
    '<div><small>Số Quyết định đồ án</small><b>'+esc(p.qd)+'</b></div>'+
    '<div><small>Khả năng chuyển mục đích</small><b>'+chuyen+'</b></div>'+
    '<div><small>Độ cao nền</small><b>+'+fmt(p.dem,1)+' m</b></div>'+
    '<div><small>Góc ranh Sổ đỏ / vị trí thật</small><b>X '+fmt(c.xy.x,1)+' · Y '+fmt(c.xy.y,1)+'<br>'+p.lat.toFixed(5)+', '+p.lng.toFixed(5)+'</b></div></div>'+
    '<p class="sixnote">QH 1/2000 và lộ giới theo lớp minh họa TT16/2025/TT-BXD. Chưa phải kết quả thẩm định.</p>';
}
function toolBodies(p){
  var totalNN=p.giaNN*p.m2, totalTT=p.giaTT*p.m2;
  var loan=totalTT*0.7;
  var tncn=totalTT*0.02, truocba=totalTT*0.005;
  var floors=p.area==="hcm"?5:p.area==="hanoi"?4:p.area==="dalat"?3:2;
  var san=p.m2*(p.odt/100)*floors;
  var locked=!state.unlocked;
  var qhPreview='<div class="bar"><i style="width:'+p.odt+'%;background:#FACC15"></i><i style="width:'+p.lo+'%;background:#94A3B8"></i></div>'+
    '<div class="kv"><div><small>Đất ở / lộ giới TT16</small><b>'+p.odt+'% · '+p.lo+'%</b></div>'+
    '<div><small>Lộ giới</small><b>'+esc(p.loHem|| (p.lo? "Có phần lộ giới cần kiểm tra":"Không thấy lộ giới trên lớp minh họa"))+'</b></div>'+
    '<div><small>Số Quyết định đồ án</small><b>'+esc(p.qd)+'</b></div>'+
    '<div><small>Độ cao nền</small><b>+'+fmt(p.dem,1)+' m</b></div></div>'+
    '<p class="sixnote">Xem trước miễn phí theo lớp minh họa TT16/2025/TT-BXD. Báo cáo đầy đủ mở khi tra cứu online.</p>';
  return {
    qh: locked ? qhPreview : paidReportHtml(p),
    gia: locked
      ? '<p>Định giá đất và phần xây dựng tham khảo, hạn mức vay khoảng 70%, mở khi tra cứu online.</p>'
      : '<div class="kv"><div><small>Định giá đất tham khảo</small><b>'+money(p.giaTT)+'/m² · '+money(totalTT)+'</b></div>'+
        '<div><small>Phần xây dựng</small><b>Tính riêng theo hiện trạng nhà, chưa gồm trong đơn giá đất</b></div>'+
        '<div><small>Hạn mức vay tham khảo ~70%</small><b>'+money(loan)+'</b></div></div>'+
        '<p class="sixnote">Tham khảo theo hướng chứng thư thẩm định giá. Chưa phải chứng thư.</p>',
    thue: locked
      ? '<p>Tính sẵn 2% thuế TNCN và 0,5% lệ phí trước bạ trên giá tham khảo. Cảnh báo rủi ro khai hai giá.</p>'
      : '<div class="kv"><div><small>Thuế TNCN 2%</small><b>'+money(tncn)+'</b></div>'+
        '<div><small>Lệ phí trước bạ 0,5%</small><b>'+money(truocba)+'</b></div>'+
        '<div><small>Giá tham khảo để tính</small><b>'+money(totalTT)+'</b></div></div>'+
        '<p class="warn">Cảnh báo: khai hai giá khi sang tên dễ bị ấn định thuế và truy thu. Nên khai đúng giá giao dịch.</p>',
    nn: locked
      ? '<p>Giá đất theo Bảng giá đất hằng năm Nhà nước áp dụng cho đúng thửa này.</p>'
      : '<div class="kv"><div><small>Bảng giá đất hằng năm Nhà nước</small><b>'+money(p.giaNN)+'/m² · '+money(totalNN)+'</b></div>'+
        '<div><small>Áp dụng cho thửa</small><b>Tờ '+p.to+' / Thửa '+p.thua+'</b></div></div>'+
        '<p class="sixnote">Lấy theo bảng giá đất hằng năm Nhà nước đang áp dụng cho thửa. Không gắn cứng một năm.</p>',
    xd: locked
      ? '<p>Đối chiếu GPXD thực tế lân cận, số tầng cho phép, mật độ và tổng diện tích sàn xây dựng.</p>'
      : '<div class="kv"><div><small>GPXD thực tế lân cận</small><b>Cần đối chiếu hồ sơ cấp phép quanh thửa</b></div>'+
        '<div><small>Số tầng tham khảo</small><b>'+floors+' tầng, theo mật độ khu vực minh họa</b></div>'+
        '<div><small>Mật độ xây dựng</small><b>'+p.odt+'% phần đất ở</b></div>'+
        '<div><small>Tổng diện tích sàn tham khảo</small><b>'+fmt(san,1)+' m²</b></div></div>'+
        '<p class="sixnote">Số tầng và tổng sàn là số liệu minh họa giao diện, chưa thay giấy phép xây dựng.</p>',
    nc: '<ul class="sixlist"><li>Chủ sở hữu / đồng sở hữu</li><li>Thế chấp ngân hàng</li><li>Kê biên thi hành án</li><li>Tranh chấp tại tòa</li></ul>'+
      '<p class="sixnote">Mục này do chuyên gia và Luật sư Gnhà kiểm tra. Bản đồ không tự kết luận thửa sạch hay đang bị ngăn chặn.</p>'+
      '<a class="cta n" href="./dich-vu-kiem-tra-bds-tron-goi.html">Luật sư kiểm chứng</a>'
  };
}
function sixInfoHtml(p){
  var b=toolBodies(p);
  return '<div class="sixbox" id="sixBox"><h3>Trọn 6 thông tin Gnhà</h3>'+
    '<p class="sixlead">Mỗi thửa cần xem đủ 6 mục trước khi đặt cọc. Bấm từng thẻ để mở chi tiết.</p>'+
    sixCard(1,"Quy hoạch","QH 1/2000 và lộ giới chuẩn TT16/2025/TT-BXD", b.qh, true)+
    sixCard(2,"Định giá thị trường","Đất và xây dựng tham khảo, hạn mức vay ~70%", b.gia, false)+
    sixCard(3,"Giá khai thuế","2% thuế TNCN + 0,5% lệ phí trước bạ", b.thue, false)+
    sixCard(4,"Bảng giá đất Nhà nước","Giá đất hằng năm Nhà nước cho đúng thửa", b.nn, false)+
    sixCard(5,"Xây dựng","GPXD lân cận, số tầng, mật độ và tổng sàn", b.xd, false)+
    sixCard(6,"Ngăn chặn / Tranh chấp","Chuyên gia và Luật sư Gnhà kiểm tra", b.nc, false)+
    '</div>';
}
function toolMeta(id){
  return TOOLS.filter(function(t){ return t.id===id; })[0] || TOOLS[0];
}
function parcelDims(p){
  var w=Math.sqrt(Math.max(p.m2,1)*0.32);
  return {w:w, l:p.m2/w};
}
function qhResultHtml(p){
  var d=parcelDims(p);
  var freeM=p.m2*p.odt/100, planM=p.m2*p.lo/100;
  var freeL=d.l*p.odt/100, planL=d.l*p.lo/100;
  var land=p.odt>=70?"Đất ở đô thị (ODT)":"Đất hỗn hợp, cần đối chiếu loại đất trên đồ án";
  var vitri=(p.loHem||"").indexOf("Hẻm")>=0 ? "Hẻm" : (p.lo? "Mặt đường / hẻm":"Mặt tiền");
  var huong=p.area==="hcm"?"Đông Nam":p.area==="dalat"?"Tây":"Nam";
  var logioi=p.loHem || (p.lo? "Có phần lộ giới cần kiểm tra":"Không thấy lộ giới trên lớp minh họa");
  return '<div class="toolcard" id="toolCard" data-tool="qh">'+
    '<div class="areapill">Diện tích thửa đất · '+fmt(p.m2,1)+' m²</div>'+
    '<div class="qhsec"><h3>Thông tin chức năng loại đất</h3>'+
    '<p class="sixnote">Theo lớp minh họa TT16/2025/TT-BXD. Chưa phải kết quả thẩm định.</p>'+
    '<table class="qhtbl"><thead><tr><th>Loại đất</th><th>Tỷ lệ</th><th>Diện tích</th></tr></thead><tbody>'+
    '<tr class="ok"><td><b>'+land+'</b></td><td>'+p.odt+'%</td><td>'+fmt(freeM,1)+' m²</td></tr>'+
    '<tr class="bad"><td><b>DGT / Lộ giới</b></td><td>'+p.lo+'%</td><td>'+fmt(planM,1)+' m²</td></tr>'+
    '</tbody></table></div>'+
    '<div class="qhsec"><h3>Bảng thông tin diện tích quy hoạch</h3>'+
    '<table class="qhtbl"><thead><tr><th>Loại</th><th>Chiều rộng</th><th>Chiều dài</th><th>Diện tích</th></tr></thead><tbody>'+
    '<tr class="ok"><td><b>Không quy hoạch</b></td><td>'+fmt(d.w,2)+' m</td><td>'+fmt(freeL,2)+' m</td><td><b>'+fmt(freeM,1)+' m²</b></td></tr>'+
    '<tr class="bad"><td><b>Bị quy hoạch</b></td><td>'+fmt(d.w,2)+' m</td><td>'+fmt(planL,2)+' m</td><td><b>'+fmt(planM,1)+' m²</b></td></tr>'+
    '<tr><td><b>Đất nông nghiệp</b></td><td>—</td><td>—</td><td>0 m²</td></tr>'+
    '<tr><td><b>Đất trồng cây</b></td><td>—</td><td>—</td><td>0 m²</td></tr>'+
    '</tbody></table>'+
    '<p class="sixnote">Chiều rộng / chiều dài suy từ diện tích thửa trên lớp minh họa.</p></div>'+
    '<div class="qhsec"><h3>Thông tin lộ giới &amp; vị trí</h3>'+
    '<div class="kv"><div><small>Vị trí</small><b>'+esc(vitri)+'</b></div>'+
    '<div><small>Hướng</small><b>'+esc(huong)+'</b></div>'+
    '<div><small>Lộ giới đường</small><b>'+esc(logioi)+'</b></div>'+
    '<div><small>Số Quyết định đồ án</small><b>'+esc(p.qd)+'</b></div></div></div>'+
    (state.unlocked
      ? '<button type="button" class="cta o" id="btnPdf">Mở báo cáo quy hoạch · 99.000đ/lượt</button><button type="button" class="relock" id="btnRelock">Khóa lại để xem trạng thái ban đầu</button>'
      : '<button type="button" class="cta o" id="btnUnlock">Mở khóa Thông tin QH · 99.000đ/lượt</button>')+
    '</div>';
}
function focusedToolHtml(p){
  if (state.tool==="all") {
    return '<div class="toolcard" id="toolCard" data-tool="all"><h3>Xem cả 6 thông tin</h3>'+
      '<p class="sixlead">Tóm tắt 6 mục của thửa đang chọn. Bấm một dòng để mở đúng công cụ.</p>'+
      '<div class="sixsum">'+TOOLS.map(function(t){
        return '<button type="button" data-tool="'+t.id+'"><i>'+t.n+'</i><span><b>'+t.title+'</b><small>'+t.lead+'</small></span></button>';
      }).join("")+'</div></div>'+priceCtaHtml();
  }
  if (state.tool==="qh") return qhResultHtml(p)+priceCtaHtml();
  var t=toolMeta(state.tool), b=toolBodies(p);
  var unlock = state.tool==="nc" ? "" :
    (state.unlocked
      ? '<button type="button" class="cta o" id="btnPdf">Mở báo cáo quy hoạch · 99.000đ/lượt</button><button type="button" class="relock" id="btnRelock">Khóa lại để xem trạng thái ban đầu</button>'
      : '<button type="button" class="cta o" id="btnUnlock">Mở khóa '+t.title+' · 99.000đ/lượt</button>');
  return '<div class="toolcard" id="toolCard" data-tool="'+t.id+'"><h3>'+t.title+'</h3>'+
    '<p class="sixlead">'+t.lead+'</p>'+b[t.id]+unlock+'</div>'+priceCtaHtml();
}
function priceCtaHtml(){
  return unlockGateHtml();
}
var CITE = {
  vn:"Căn cứ: Quyết định 05/2007/QĐ-BTNMT của Bộ TN&MT.",
  dvhc:"Căn cứ: Nghị quyết sắp xếp đơn vị hành chính năm 2025 của Quốc hội & UBTVQH.",
  qh:"Căn cứ: Luật Đất đai số 31/2024/QH15 & Thông tư 16/2025/TT-BXD.",
  kho:"Căn cứ: Luật Đất đai số 31/2024/QH15 & Thông tư 16/2025/TT-BXD.",
  swipe:"Căn cứ: Luật Đất đai số 31/2024/QH15 & Thông tư 16/2025/TT-BXD.",
  listing:"Căn cứ: Luật Đất đai số 31/2024/QH15 & Thông tư 16/2025/TT-BXD.",
  thue:"Căn cứ: Luật Đất đai 2024 (Điều 159), Luật Thuế TNCN & Nghị định 10/2022/NĐ-CP.",
  gia:"Căn cứ: Luật Đất đai 2024 (Điều 159), Luật Thuế TNCN & Nghị định 10/2022/NĐ-CP.",
  nn:"Căn cứ: Luật Đất đai 2024 (Điều 159), Luật Thuế TNCN & Nghị định 10/2022/NĐ-CP.",
  measure:"Căn cứ: Luật Đất đai 2024 & Quy chuẩn kỹ thuật đo đạc bản đồ địa chính.",
  draw:"Căn cứ: Luật Đất đai 2024 & Quy chuẩn kỹ thuật đo đạc bản đồ địa chính.",
  dem:"Căn cứ: Luật Đất đai 2024 & Quy chuẩn kỹ thuật đo đạc bản đồ địa chính.",
  hub:"Căn cứ: Luật Đất đai số 31/2024/QH15 & Thông tư 16/2025/TT-BXD."
};
var DISCLAIMER = "Lưu ý miễn trừ trách nhiệm: Thông tin bản đồ, tọa độ, địa giới và tài liệu tham khảo miễn phí trên Gnhà chỉ mang tính chất hỗ trợ tra cứu ban đầu, không thay thế văn bản cung cấp thông tin chính thức của cơ quan Nhà nước có thẩm quyền. Trước khi đặt cọc, ký công chứng hoặc lập chứng thư, khách hàng cần đối chiếu hồ sơ gốc hoặc đặt dịch vụ Kiểm tra BĐS Trọn gói do Luật sư Gnhà trực tiếp xác minh.";
function citeText(kind){
  return CITE[kind] || CITE.qh;
}
function citeForTool(id){
  if (id==="vn" || id==="ocr" || id==="csvkml") return CITE.vn;
  if (id==="dvhc" || id==="dvhc-xa") return CITE.dvhc;
  if (id==="kho-bg" || id==="thue" || id==="gia" || id==="nn") return CITE.thue;
  if (id==="draw" || id==="dem" || id==="do") return CITE.measure;
  return CITE.qh;
}
function lookupCiteKind(){
  if (state.tool==="thue" || state.tool==="nn" || state.tool==="gia") return "thue";
  return "qh";
}
function khoCiteKind(){
  var needs=state.khoNeed||[];
  if (needs.length===1 && needs[0]==="bg") return "thue";
  return "kho";
}
function citeHtml(kind){
  return '<p class="cite">'+citeText(kind)+'</p>';
}
function disclaimerHtml(){
  return '<p class="disclaimer">'+DISCLAIMER+' <button type="button" class="discopen" data-disc="1">Miễn trừ trách nhiệm</button></p>';
}
function openDisclaimer(){
  if ($("discMask")) $("discMask").classList.add("on");
}
function closeDisclaimer(){
  if ($("discMask")) $("discMask").classList.remove("on");
}
function legalViewHtml(kind){
  var copy={
    qh:"Kết quả quy hoạch giúp anh/chị thấy phần đất có thể dính lộ giới hoặc mất đất trước khi đặt cọc. Luật sư Gnhà đối chiếu đồ án với hiện trạng để xác minh trước khi ký.",
    vn:"Tọa độ trên Sổ đỏ cần đổi sang vị trí thật để đi xem đất, tránh môi giới chỉ nhầm lô. Luật sư Gnhà rà sổ và ranh thực tế trước khi anh/chị ký.",
    dvhc:"Tra nhanh địa chỉ trên Sổ đỏ cũ nay thuộc phường/xã và tỉnh mới nào để làm hồ sơ công chứng, sang tên, vay ngân hàng không bị trả lại. Luật sư Gnhà đối chiếu địa chỉ trên sổ trước khi nộp.",
    listing:"Tin đăng chỉ là thông tin rao. Trước khi đặt cọc cần kiểm tra quy hoạch, ngăn chặn và giấy tờ. Luật sư Gnhà xác minh pháp lý căn này trước khi anh/chị ký.",
    kho:"Bản đồ, quyết định đồ án và bảng giá đất dùng để đối chiếu, chưa thay giấy tờ cơ quan nhà nước. Khi chuẩn bị giao dịch, Luật sư Gnhà kiểm tra hồ sơ để tránh kẹt quy hoạch hoặc thiếu căn cứ thẩm định.",
    measure:"Số đo trên bản đồ giúp đối chiếu diện tích và cạnh thửa với Giấy chứng nhận trước khi đặt cọc. Luật sư Gnhà rà sổ và hiện trạng nếu số liệu lệch.",
    draw:"Số đo trên bản đồ giúp đối chiếu diện tích và cạnh thửa với Giấy chứng nhận trước khi đặt cọc. Luật sư Gnhà rà sổ và hiện trạng nếu số liệu lệch.",
    swipe:"Kéo thanh gạt để nhìn nhà/đất thực tế so với màu quy hoạch, nhận diện phần đất bị cắt lộ giới. Luật sư Gnhà xác minh phần diện tích còn lại trước khi ký.",
    dem:"Xem nền đất cao hay thấp hơn mặt đường và khu xung quanh để biết dễ ngập úng hay phải san lấp. Luật sư Gnhà đối chiếu quy hoạch xây dựng trước khi đặt cọc.",
    thue:"Bảng giá đất Nhà nước và thuế mua bán chỉ để đối chiếu ban đầu. Luật sư Gnhà rà hồ sơ thuế và giá trước khi anh/chị ký.",
    gia:"Định giá trên bản đồ dùng để xem trước. Luật sư Gnhà đối chiếu bảng giá đất và hồ sơ trước khi anh/chị đặt cọc.",
    nn:"Giá Nhà nước trên bản đồ dùng để đối chiếu ban đầu. Luật sư Gnhà rà bảng giá và hồ sơ trước khi anh/chị ký.",
    hub:"Công cụ miễn phí dùng để xem trước. Khi cần xác minh chính thức hoặc bảo vệ pháp lý, Luật sư Gnhà kiểm tra hồ sơ trước khi anh/chị ký hoặc đặt cọc."
  };
  return '<aside class="legalview"><b>⚖️ Góc nhìn Pháp lý Gnhà</b><p>'+(copy[kind]||copy.qh)+'</p>'+citeHtml(kind)+'</aside>'+disclaimerHtml();
}
function paidBridgeHtml(){
  return '<p class="paidbridge">Khi chuẩn bị giao dịch thật, anh/chị mở kiểm tra pháp lý Gnhà trước khi đặt cọc. <button type="button" data-paidbridge="1">Mở kiểm tra</button></p>';
}
function bindPaidBridge(){
  document.querySelectorAll("[data-paidbridge]").forEach(function(b){
    b.onclick=function(){ openService("phaply"); };
  });
}
function unlockGateHtml(){
  var tier1 = state.unlocked
    ? '<button type="button" class="cta o" id="btnPdf">Tải báo cáo</button><button type="button" class="relock" id="btnRelock">Khóa lại để xem trạng thái ban đầu</button>'
    : '<button type="button" class="cta o" id="btnUnlock">Mở tra cứu online lẻ — 99.000 đ/lượt</button>';
  return '<div class="unlockbox" id="priceCta"><h3>Chọn gói Gnhà</h3>'+
    '<div class="ladder">'+
      '<article class="tier"><small>Bậc 1 · Tra cứu online</small><b>Tra cứu online lẻ — 99.000 đ/lượt</b><p>1 thông tin · Có kết quả ngay trên bản đồ.</p>'+tier1+'</article>'+
      '<article class="tier"><small>Bậc 2 · Hội viên</small><b>Gói Hội viên Gnhà — 1.990.000 đ/năm</b><p>Tiết kiệm cho Môi giới / Ngân hàng / Thẩm định giá tra nhiều lượt + quyền lợi cộng đồng. Đến hết 31/12/2026: giá sáng lập 990.000 đ/năm đầu.</p><button type="button" class="cta n" data-open="hv">Xem quyền lợi Hội viên</button></article>'+
      '<article class="tier"><small>Bậc 3 · Chuyên gia</small><b>Chuyên gia kiểm tra 1 thông tin — 1.000.000 đ</b><p>Rà sâu 1 điểm nóng: ngăn chặn, tranh chấp hoặc quy hoạch phức tạp. Nếu kết quả sai hoặc không kiểm tra được, Gnhà hoàn lại tiền đã nhận.</p><a class="cta" href="./dich-vu-kiem-tra-bds-tron-goi.html">Đặt kiểm tra 1 thông tin</a></article>'+
      '<article class="tier best"><span class="rec">Khuyên dùng</span><small>Bậc 4 · Trọn gói</small><b>Kiểm tra BĐS Trọn gói đủ 6 thông tin — 3.000.000 đ</b>'+
        '<p>Nhận đủ 6 thông tin: Quy hoạch, Định giá, Thuế, Giá Nhà nước, Xây dựng, Ngăn chặn.</p>'+
        '<p>Cam kết: 2h có kết quả (ca khó tối đa 1 ngày) · Luật sư Gnhà trực tiếp rà · nếu kết quả sai hoặc không kiểm tra được, Gnhà hoàn lại tiền đã nhận.</p>'+
        '<div class="tieracts"><a class="cta o" href="./dich-vu-kiem-tra-bds-tron-goi.html">Đặt kiểm tra ngay</a><a class="cta n" href="tel:1900588857">Hotline 1900.58.88.57</a></div>'+
      '</article>'+
    '</div>'+
    (state.unlocked || state.previewResult ? "" : '<button type="button" class="cta" id="btnPreviewResult">👁 Xem trước mẫu kết quả đã mở khóa</button>')+
    '<p class="sixnote">Gói 99.000 đ không cam kết hoàn tiền. Gói 1.000.000 đ và 3.000.000 đ: nếu kết quả sai hoặc không kiểm tra được, Gnhà hoàn lại tiền đã nhận.</p>'+
    '</div>';
}
function valueAddHtml(){
  return '<div class="vadd"><span>Đổi địa chỉ sáp nhập 34↔63</span><span>Định vị đất từ Sổ đỏ</span><span>So sánh hiện trạng & quy hoạch</span><span>Độ cao nền & ngập úng</span></div>';
}
function parcelSummaryHtml(p){
  return '<div class="freebox"><h3>Thửa đang chọn</h3>'+
    '<div class="kv"><div><small>Địa chỉ</small><b>'+esc(p.addr2)+'</b></div><div><small>Tờ / Thửa</small><b>Tờ '+p.to+' / Thửa '+p.thua+'</b></div>'+
    '<div><small>Diện tích</small><b>'+fmt(p.m2,1)+' m²</b></div><div><small>Địa chỉ cũ ↔ mới</small><b>'+esc(p.addr3)+'</b></div></div></div>';
}
function lockMetrics(p){
  return sixInfoHtml(p)+priceCtaHtml();
}
function fold(s){
  return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"d");
}
function khoProvName(){
  if (state.lookup.prov) return state.lookup.prov;
  var p=PROVS.filter(function(x){return x.slug===state.khoProv;})[0];
  return p?p.name:"TP. Hồ Chí Minh";
}
function slugOfProv(name){
  var n=fold(name);
  var hit=PROVS.filter(function(p){ return fold(p.name).indexOf(n)>=0 || n.indexOf(fold(p.name))>=0; })[0];
  if (hit) return hit.slug;
  var t=(window.GNHA_2TIER_DATA||[]).filter(function(p){ return fold(p[1]).indexOf(n)>=0 || n.indexOf(fold(p[1]))>=0; })[0];
  return t?t[0]:"";
}
function flyProvByName(name){
  if (!GEO) return;
  var group=L.featureGroup();
  GEO.features.forEach(function(f){
    var dn=state.mode34?(MERGE[f.properties.name]||f.properties.name):f.properties.name;
    if (fold(dn)===fold(name) || fold(f.properties.name)===fold(name)) L.geoJSON(f).addTo(group);
  });
  if (group.getLayers().length) map.flyToBounds(group.getBounds().pad(0.12), {duration:.8});
}
function provinceNames(){
  if (state.mode34 && window.GNHA_DVHC_34) return window.GNHA_DVHC_34.map(function(p){ return p.ten; });
  if (!state.mode34 && window.GNHA_DVHC_63) return window.GNHA_DVHC_63.map(function(p){ return p.ten; });
  if (state.mode34) return (window.GNHA_2TIER_DATA||[]).map(function(p){ return p[1]; });
  if (vnData && vnData.provinces) return vnData.provinces.map(function(p){ return p.name; });
  if (GEO) return GEO.features.map(function(f){ return f.properties.name; });
  return PROVS.map(function(p){ return p.name; });
}
function currentProvCode63(){
  if (!vnData) return "";
  var name=khoProvName();
  var hit=vnData.provinces.filter(function(p){ return fold(p.name)===fold(name) || fold(p.name).indexOf(fold(name))>=0; })[0];
  return hit?hit.code:"";
}
function districtNames(){
  if (state.mode34 || !vnData) return [];
  var code=currentProvCode63();
  return (vnData.districts[code]||[]).map(function(d){ return d.name; });
}
function wardNames(){
  if (state.mode34) {
    var ma34=(window.GNHA_DVHC_34||[]).filter(function(p){ return fold(p.ten)===fold(khoProvName()); })[0];
    if (ma34 && dvhcXaCache && dvhcXaCache[ma34.ma]) {
      return dvhcXaCache[ma34.ma].map(function(r){ return (r[1]?r[1]+" ":"")+r[0]; });
    }
    var list=window.GNHA_2TIER_DATA||[];
    var hit=list.filter(function(p){ return fold(p[1])===fold(khoProvName()) || fold(p[1]).indexOf(fold(state.lookup.prov||""))>=0; })[0];
    if (!hit) hit=list.filter(function(p){ return p[0]===state.khoProv; })[0];
    return hit?hit[2].map(function(w){ return w[1]; }):AREAS.map(function(a){ return "Phường "+a.ward; });
  }
  if (!vnData) return AREAS.map(function(a){ return a.ward; });
  var code=currentProvCode63();
  var wards=vnData.wardsByProvince[code]||[];
  if (state.lookup.dist) {
    var dist=(vnData.districts[code]||[]).filter(function(d){ return fold(d.name)===fold(state.lookup.dist); })[0];
    if (dist) wards=wards.filter(function(w){ return w.districtCode===dist.code; });
  }
  return wards.map(function(w){ return w.name; });
}
function bindCombo(inputId, listId, sourceFn, onPick){
  var inp=$(inputId), list=$(listId);
  if (!inp || !list) return;
  function draw(){
    var q=fold(inp.value);
    var src=sourceFn()||[];
    var hits=src.filter(function(n){ return !q || fold(n).indexOf(q)>=0; }).slice(0,40);
    list.innerHTML=hits.map(function(n){ return '<button type="button">'+esc(n)+'</button>'; }).join("") || '<button type="button">Không thấy mục khớp</button>';
    list.classList.add("on");
    list.querySelectorAll("button").forEach(function(b){
      b.onclick=function(){ if (b.textContent.indexOf("Không thấy")===0) return; inp.value=b.textContent; list.classList.remove("on"); onPick(b.textContent); };
    });
  }
  inp.onfocus=draw; inp.oninput=draw;
  inp.onkeydown=function(e){ if(e.key==="Enter"){ e.preventDefault(); var first=list.querySelector("button"); if(first && first.textContent.indexOf("Không thấy")<0){ inp.value=first.textContent; list.classList.remove("on"); onPick(first.textContent);} } };
}
function highlightWardByName(name){
  var q=fold(name).replace(/^phuong\s+/,"").replace(/^xa\s+/,"").replace(/^p\.\s*/,"");
  var w=WARDS.filter(function(x){ return fold(x.name2).indexOf(q)>=0 || fold(x.name3).indexOf(q)>=0; })[0];
  state.tier=2; state.layers.ward=true;
  gWardHi.clearLayers();
  if (w) {
    var poly=L.polygon(w.poly, {color:"#EA580C", weight:3, fillColor:"#FDBA74", fillOpacity:.32});
    poly.addTo(gWardHi);
    map.flyToBounds(poly.getBounds().pad(0.35), {duration:.8});
    rememberRecent({kind:"ward", id:q, label:w.name2});
  } else {
    var a=AREAS.filter(function(x){ return fold(x.ward).indexOf(q)>=0 || fold(x.old).indexOf(q)>=0; })[0];
    if (a) {
      L.circle(a.ll, {radius:700, color:"#EA580C", weight:3, fillColor:"#FDBA74", fillOpacity:.22}).addTo(gWardHi);
      map.flyTo(a.ll, 15, {duration:.8});
    }
  }
  refresh();
}
function latLngToSoDo(ll){
  var k=kttFor(ll.lng);
  var xy=window.GnhaVn2000.wgs84ToVn2000(ll.lat, ll.lng, k.lon, state.zone3?3:6);
  return {lat:ll.lat, lng:ll.lng, x:xy.x, y:xy.y};
}
function drawMetrics(pts){
  var rows=(pts||[]).map(latLngToSoDo);
  var edges=[], peri=0, i;
  for (i=0;i<pts.length;i++){
    var a=pts[i], b=pts[(i+1)%pts.length];
    if (pts.length<2 || (i===pts.length-1 && pts.length<3)) break;
    var len=window.GnhaVn2000.haversineM(a,b);
    edges.push(len); peri+=len;
  }
  var area=rows.length>=3?window.GnhaVn2000.ringAreaM2(rows):0;
  return {rows:rows, edges:edges, peri:peri, area:area};
}
function drawResultHtml(pts, live){
  if (!pts || pts.length<2) return '<p class="plainwhy">'+PLAIN.draw.why+'</p><p class="sixnote">Bấm từng góc thửa trên bản đồ. Bấm đúp khi đủ 3 góc để chốt ranh.</p><button type="button" class="cta o" id="drawSample">Áp ranh mẫu thửa 38</button>';
  var m=drawMetrics(pts);
  return '<div class="drawbox" data-draw-live="'+(live?"1":"0")+'"><b>'+(live?"Đang áp ranh trên bản đồ":"Ranh đã chốt trên bản đồ")+'</b>'+
    '<div class="kv"><div><small>Số góc</small><b>'+pts.length+'</b></div>'+
    '<div><small>Diện tích</small><b>'+(m.area?fmt(m.area,1)+" m²":"—")+'</b></div>'+
    '<div><small>Chu vi</small><b>'+fmt(m.peri,1)+' m</b></div>'+
    '<div><small>Cạnh dài nhất</small><b>'+(m.edges.length?fmt(Math.max.apply(null,m.edges),1)+" m":"—")+'</b></div></div>'+
    '<ol class="drawedges">'+m.edges.map(function(len,i){ return '<li>Cạnh '+(i+1)+': '+fmt(len,2)+' m</li>'; }).join("")+'</ol>'+
    (pts.length>=3?'<button type="button" class="cta" id="drawCsv">Tải bảng góc ranh CSV</button><button type="button" class="cta" id="drawKml">Tải tệp ranh KML</button>':"")+
    '<button type="button" class="cta o" id="drawSample">Áp ranh mẫu thửa 38</button></div>';
}
function bindDrawDownloads(pts){
  var m=drawMetrics(pts);
  if ($("drawCsv")) $("drawCsv").onclick=function(){
    var csv="stt,vi_do,kinh_do,x_so_do,y_so_do,canh_m\n"+m.rows.map(function(p,i){
      return (i+1)+","+p.lat.toFixed(7)+","+p.lng.toFixed(7)+","+p.x.toFixed(3)+","+p.y.toFixed(3)+","+(m.edges[i]||0).toFixed(2);
    }).join("\n");
    downloadText("gnha-ap-ranh-so-do.csv", csv, "text/csv");
  };
  if ($("drawKml")) $("drawKml").onclick=function(){
    var coords=pts.concat([pts[0]]).map(function(p){ return p.lng.toFixed(7)+","+p.lat.toFixed(7)+",0"; }).join(" ");
    var kml='<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Áp ranh Sổ đỏ Gnhà</name><Placemark><name>Ranh thửa</name><Polygon><outerBoundaryIs><LinearRing><coordinates>'+coords+'</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>';
    downloadText("gnha-ap-ranh-so-do.kml", kml, "application/vnd.google-earth.kml+xml");
  };
  if ($("drawSample")) $("drawSample").onclick=applySampleParcelBoundary;
}
function renderDrawPanel(pts, live){
  hideParcelCard();
  state.svc="mien-phi";
  $("pTitle").textContent="Áp ranh Sổ đỏ kiểm tra đất";
  $("pSub").textContent="Đặt hình thửa lên bản đồ quy hoạch rồi đo diện tích, chu vi và cạnh";
  $("pBody").innerHTML=plainWhyHtml("draw")+drawResultHtml(pts, live)+legalViewHtml("draw")+paidBridgeHtml();
  bindDrawDownloads(pts||[]);
  bindPaidBridge();
  setPanelOpen(true);
}
function applySampleParcelBoundary(){
  var p=parcelById(state.selected)||parcelById("hcm-xh-38");
  if (!p) return;
  var pts=p.poly.map(function(xy){ return L.latLng(xy[0], xy[1]); });
  drawnParcels=[pts];
  state.drawPts=[];
  state.drawing=false;
  state.selected=p.id;
  flyParcel(p);
  renderUserDraw();
  renderDrawPanel(pts, false);
  toast("Đã áp ranh mẫu thửa "+p.thua+" lên bản đồ quy hoạch.");
  syncFeatBar();
}
function startDraw(){
  pushHist();
  if (state.measuring) stopMeasure();
  if (state.zoning) stopZone();
  if (state.swipe) stopSwipe();
  if (state.demOn) stopDem();
  state.drawing=true; state.drawPts=[];
  var p=parcelById(state.selected)||parcelById("hcm-xh-38");
  if (p) flyParcel(p);
  hint(PLAIN.draw.why+" Bấm các góc thửa. Bấm đúp để kết thúc.");
  renderDrawPanel([], true);
  syncFeatBar();
}
function finishDraw(){
  if (state.drawPts.length>=3) drawnParcels.push(state.drawPts.slice());
  var pts=drawnParcels.length?drawnParcels[drawnParcels.length-1]:state.drawPts.slice();
  state.drawPts=[]; state.drawing=false;
  renderUserDraw();
  if (pts.length>=3) renderDrawPanel(pts, false);
  hint(pts.length>=3?"Đã chốt ranh. Xem diện tích, chu vi và tải tệp ranh.":"Cần ít nhất 3 góc để chốt ranh.");
  syncFeatBar();
}
function renderUserDraw(){
  gUser.clearLayers();
  drawnParcels.forEach(function(pts){ if(pts.length>=3) L.polygon(pts,{color:"#1D4ED8", weight:2, fillOpacity:.18}).addTo(gUser); });
  if (state.drawPts.length) {
    L.polygon(state.drawPts,{color:"#1D4ED8", weight:2, dashArray:"4 4", fillOpacity:.12}).addTo(gUser);
    state.drawPts.forEach(function(ll,i){
      L.circleMarker(ll,{radius:5,color:"#1D4ED8",fillColor:"#fff",fillOpacity:1,weight:2}).bindTooltip(String(i+1)).addTo(gUser);
    });
  }
}
function lookupTitle(){
  return LOOKUP_TITLES[state.tool] || LOOKUP_TITLES.qh;
}
function lookupFormHtml(){
  var mode34=state.mode34, mode=state.lookupMode||"thua";
  var tabs=[["thua","Số thửa"],["diachi","Địa chỉ"],["toado","Toạ độ"],["hinhanh","Hình ảnh"]].map(function(t){
    return '<button type="button" class="'+(mode===t[0]?"on":"")+'" data-lkmode="'+t[0]+'">'+t[1]+'</button>';
  }).join("");
  var body="";
  if (mode==="thua") {
    body='<div class="modes2"><button type="button" data-lmode="34" class="'+(mode34?"on":"")+'">34 tỉnh mới (2 cấp)</button>'+
      '<button type="button" data-lmode="63" class="'+(mode34?"":"on")+'">63 tỉnh cũ (3 cấp)</button></div>'+
      '<div class="combo"><input id="qhProv" value="'+esc(state.lookup.prov)+'" placeholder="Tỉnh / Thành phố" autocomplete="off"><div class="combo-list" id="qhProvList"></div></div>'+
      (mode34?"":'<div class="combo"><input id="qhDist" value="'+esc(state.lookup.dist)+'" placeholder="Quận / Huyện" autocomplete="off"><div class="combo-list" id="qhDistList"></div></div>')+
      '<div class="combo"><input id="qhWard" value="'+esc(state.lookup.ward)+'" placeholder="Phường / Xã" autocomplete="off"><div class="combo-list" id="qhWardList"></div></div>'+
      '<div class="row2"><label>Số thửa<input id="qhThua" value="'+esc(state.lookup.thua)+'" placeholder="Nhập số thửa"></label><label>Số tờ<input id="qhTo" value="'+esc(state.lookup.to)+'" placeholder="Nhập số tờ"></label></div>'+
      '<button type="button" class="samplechip" id="btnQuickSample">Thử nhanh: P. Xuân Hòa · Tờ 23 · Thửa 38</button>';
  } else if (mode==="diachi") {
    body='<label class="addrin">Địa chỉ<input id="qhAddr" value="'+esc(state.lookup.addr)+'" placeholder="Nhập địa chỉ nhà đất"></label>'+
      '<button type="button" class="samplechip" data-addr-sample="153 Nguyễn Đình Chiểu, Xuân Hòa">Thử nhanh: 153 Nguyễn Đình Chiểu</button> '+
      '<button type="button" class="samplechip" data-addr-sample="Đường Trần Quốc Thảo, Xuân Hòa">Thử nhanh: Trần Quốc Thảo</button>';
  } else if (mode==="toado") {
    var sys=state.lookupSys||"vn2000";
    body='<div class="modes2"><button type="button" data-lsys="vn2000" class="'+(sys==="vn2000"?"on":"")+'">Sổ đỏ</button>'+
      '<button type="button" data-lsys="wgs84" class="'+(sys==="wgs84"?"on":"")+'">Tọa độ bản đồ</button></div>'+
      (sys==="vn2000"
        ? '<div class="row2"><label>X (Bắc)<input id="qhX" value="'+esc(state.lookup.x)+'" placeholder="Tọa độ X"></label><label>Y (Đông)<input id="qhY" value="'+esc(state.lookup.y)+'" placeholder="Tọa độ Y"></label></div>'+
          '<p class="sixnote">Hệ tọa độ trên Sổ đỏ đổi theo tỉnh đang tra. Ghi chú kỹ thuật cho kỹ sư đo vẽ: VN2000.</p>'
        : '<div class="row2"><label>Vĩ độ<input id="qhLat" value="'+esc(state.lookup.lat)+'" placeholder="Vĩ độ"></label><label>Kinh độ<input id="qhLng" value="'+esc(state.lookup.lng)+'" placeholder="Kinh độ"></label></div>')+
      '<button type="button" class="samplechip" id="btnCoordSample">Thử nhanh tọa độ thửa 38</button>';
  } else {
    body='<div class="ocrprev"><b>Quét Sổ đỏ</b><p class="sixnote">Tải ảnh sổ hoặc dùng mẫu. Hệ thống đọc Tờ / Thửa và tọa độ góc ranh.</p>'+
      '<div class="samples"><button type="button" data-ocr-sample="xuanhoa">Sổ mẫu Xuân Hòa</button><button type="button" data-ocr-sample="camau">Sổ mẫu Cà Mau</button></div>'+
      '<label class="upload">Tải ảnh Sổ đỏ<input type="file" id="lkOcrFile" accept="image/*"></label>'+
      '<div id="lkOcrPrev"></div></div>';
  }
  return '<div class="lk4 lookup" id="lookupBox">'+
    '<h2>'+lookupTitle()+'</h2>'+
    '<p class="help">Vui lòng nhập thông tin dưới đây hoặc chọn trực tiếp trên bản đồ. <a href="#" id="btnLookupGuide">Xem hướng dẫn</a></p>'+
    '<div class="lk4tabs" role="tablist">'+tabs+'</div>'+body+
    '<button type="button" class="cta o full" id="btnLookupGo">Tiếp tục</button></div>';
}
function bindLookupForm(){
  document.querySelectorAll("[data-lkmode]").forEach(function(b){
    b.onclick=function(){ captureLookupInputs(); state.lookupMode=b.dataset.lkmode; showLookupForm(); };
  });
  document.querySelectorAll("[data-lmode]").forEach(function(b){
    b.onclick=function(){
      captureLookupInputs();
      state.mode34 = b.dataset.lmode==="34";
      $("mode34").classList.toggle("on", state.mode34);
      $("mode63").classList.toggle("on", !state.mode34);
      showLookupForm();
    };
  });
  document.querySelectorAll("[data-lsys]").forEach(function(b){
    b.onclick=function(){ captureLookupInputs(); state.lookupSys=b.dataset.lsys; showLookupForm(); };
  });
  if ($("qhProv")) bindCombo("qhProv", "qhProvList", provinceNames, function(name){ state.lookup.prov=name; state.lookup.dist=""; state.lookup.ward=""; showLookupForm(); });
  if ($("qhDist")) bindCombo("qhDist", "qhDistList", districtNames, function(name){ state.lookup.dist=name; state.lookup.ward=""; showLookupForm(); });
  if ($("qhWard")) bindCombo("qhWard", "qhWardList", wardNames, function(name){ state.lookup.ward=name; highlightWardByName(name); });
  if ($("btnLookupGo")) $("btnLookupGo").onclick=runLookup;
  if ($("btnLookupGuide")) $("btnLookupGuide").onclick=function(e){ e.preventDefault(); showGuide(true); };
  if ($("btnQuickSample")) $("btnQuickSample").onclick=function(){
    var p=parcelById("hcm-xh-38");
    if (p){ fillLookupFromParcel(p); flyParcel(p); openParcel(p); }
  };
  document.querySelectorAll("[data-addr-sample]").forEach(function(b){
    b.onclick=function(){ state.lookup.addr=b.dataset.addrSample; if ($("qhAddr")) $("qhAddr").value=state.lookup.addr; };
  });
  if ($("btnCoordSample")) $("btnCoordSample").onclick=function(){
    var p=parcelById("hcm-xh-38"); if(!p) return;
    var k=kttFor(p.lng), xy=vn2000(p.lat,p.lng,k.lon);
    state.lookup.x=String(xy.x.toFixed(2)); state.lookup.y=String(xy.y.toFixed(2));
    state.lookup.lat=p.lat.toFixed(6); state.lookup.lng=p.lng.toFixed(6);
    showLookupForm();
  };
  document.querySelectorAll("[data-ocr-sample]").forEach(function(b){
    b.onclick=function(){
      var id=b.dataset.ocrSample==="camau"?"cm-45":"hcm-xh-38";
      var p=parcelById(id); if(!p) return;
      fillLookupFromParcel(p);
      if ($("lkOcrPrev")) $("lkOcrPrev").innerHTML='<p class="sixnote">Đã đọc mẫu: Tờ '+p.to+' / Thửa '+p.thua+' · '+esc(p.addr2)+'</p>';
      toast("Đã đọc Tờ / Thửa từ ảnh sổ mẫu.");
    };
  });
  if ($("lkOcrFile")) $("lkOcrFile").onchange=function(e){
    var f=e.target.files && e.target.files[0]; if(!f) return;
    var p=parcelById("hcm-xh-38");
    fillLookupFromParcel(p);
    if ($("lkOcrPrev")) $("lkOcrPrev").innerHTML='<img alt="Ảnh sổ đã chọn" src="'+URL.createObjectURL(f)+'"><p class="sixnote">Đã đọc Tờ '+p.to+' / Thửa '+p.thua+' và tọa độ góc ranh từ ảnh.</p>';
  };
  document.querySelectorAll("#toolCard [data-tool], .sixsum [data-tool]").forEach(function(b){
    b.onclick=function(){ setTool(b.dataset.tool); };
  });
}
function captureLookupInputs(){
  if ($("qhTo")) state.lookup.to=$("qhTo").value;
  if ($("qhThua")) state.lookup.thua=$("qhThua").value;
  if ($("qhAddr")) state.lookup.addr=$("qhAddr").value;
  if ($("qhWard")) state.lookup.ward=$("qhWard").value;
  if ($("qhProv")) state.lookup.prov=$("qhProv").value;
  if ($("qhDist")) state.lookup.dist=$("qhDist").value;
  if ($("qhX")) state.lookup.x=$("qhX").value;
  if ($("qhY")) state.lookup.y=$("qhY").value;
  if ($("qhLat")) state.lookup.lat=$("qhLat").value;
  if ($("qhLng")) state.lookup.lng=$("qhLng").value;
}
function refreshLookupPanel(){
  if (state.lookupStep===1) showLookupForm();
  else {
    var p=state.selected?parcelById(state.selected):parcelById("hcm-xh-38");
    if (p) openParcel(p);
  }
}
function showLookupForm(){
  state.svc="tra-cuu";
  state.tab="quy-hoach";
  state.lookupStep=1;
  state.listing=null;
  hideParcelCard();
  expandPanel();
  $("pTitle").textContent=toolMeta(state.tool).title;
  $("pSub").textContent="Nhập thông tin hoặc chọn thửa trên bản đồ";
  $("pBody").innerHTML=lookupFormHtml()+legalViewHtml(lookupCiteKind());
  setPanelOpen(true);
  bindLookupForm();
  renderRail();
  renderSubNav();
  syncChrome();
}
function fillLookupFromParcel(p){
  state.lookup.to=p.to; state.lookup.thua=p.thua; state.lookup.addr=p.addr2;
  state.lookup.ward = (p.addr2.split(",")[0]||"").trim();
  state.lookup.prov = (p.addr2.split(",").slice(-1)[0]||"").trim();
}
function flyParcel(p){
  state.tier=3; map.flyTo([p.lat,p.lng], 18, {duration:.8});
}
function nearestParcelTo(lat,lng){
  return PARCELS.slice().sort(function(a,b){
    return (a.lat-lat)*(a.lat-lat)+(a.lng-lng)*(a.lng-lng) - ((b.lat-lat)*(b.lat-lat)+(b.lng-lng)*(b.lng-lng));
  })[0];
}
function runLookup(){
  captureLookupInputs();
  var hit=null, mode=state.lookupMode||"thua";
  if (mode==="thua" || mode==="hinhanh") {
    hit=PARCELS.filter(function(p){
      var okTo=!state.lookup.to || String(p.to)===String(state.lookup.to).trim();
      var okThua=!state.lookup.thua || String(p.thua)===String(state.lookup.thua).trim();
      return okTo && okThua;
    })[0];
    if (!hit && state.lookup.ward) {
      hit=PARCELS.filter(function(p){ return (p.addr2+" "+p.addr3).toLowerCase().indexOf(state.lookup.ward.toLowerCase().replace(/^phường\s+/,"").replace(/^p\.\s*/,""))>=0; })[0];
    }
  } else if (mode==="diachi") {
    var q=(state.lookup.addr||"").toLowerCase();
    hit=PARCELS.filter(function(p){ return (p.addr2+" "+p.addr3).toLowerCase().indexOf(q)>=0; })[0];
    if (!hit && /xuân hòa|xuân hoà|nguyễn đình chiểu/.test(q)) hit=parcelById("hcm-xh-38");
  } else if (mode==="toado") {
    var lat, lng;
    if ((state.lookupSys||"vn2000")==="wgs84") {
      lat=parseFloat(String(state.lookup.lat).replace(",", "."));
      lng=parseFloat(String(state.lookup.lng).replace(",", "."));
    } else if (window.GnhaVn2000) {
      var x=parseFloat(String(state.lookup.x).replace(",", "."));
      var y=parseFloat(String(state.lookup.y).replace(",", "."));
      if (isFinite(x) && isFinite(y)) {
        var ll=window.GnhaVn2000.vn2000ToWgs84(x, y, 105.75, 3);
        lat=ll.lat; lng=ll.lng;
      }
    }
    if (isFinite(lat) && isFinite(lng)) hit=nearestParcelTo(lat, lng);
  }
  if (!hit) { toast("Chưa thấy thửa mẫu khớp. Dùng nút Thử nhanh hoặc chọn thửa trên bản đồ."); return; }
  fillLookupFromParcel(hit); flyParcel(hit); openParcel(hit);
}
function bindParcelActs(p){
  var u=$("btnUnlock"); if(u) u.onclick=function(){ state.unlocked=true; state.previewResult=false; state.lookupStep=3; openParcel(p); toast("Đã mở khóa kết quả mẫu."); };
  var r=$("btnRelock"); if(r) r.onclick=function(){ state.unlocked=false; state.previewResult=false; state.lookupStep=2; openParcel(p); };
  var pv=$("btnPreviewResult"); if(pv) pv.onclick=function(){ state.previewResult=true; state.lookupStep=3; openParcel(p); };
  var back=$("btnBackLookup"); if(back) back.onclick=function(){ state.lookupStep=1; state.previewResult=false; showLookupForm(); };
  var pdf=$("btnPdf"); if(pdf) pdf.onclick=function(){ openPdf(p); };
  var d3=$("btnParcel3d"); if(d3) d3.onclick=function(){ open3d(p.area==="dalat"?"dalat":"camau"); };
  var sv=$("btnSaveP"); if(sv) sv.onclick=function(){ toggleSaveP(p.id); };
  document.querySelectorAll("[data-open=hv]").forEach(function(b){ b.onclick=function(){ $("hvMask").classList.add("on"); }; });
  document.querySelectorAll("[data-open=wiz]").forEach(function(b){ b.onclick=function(){ openWiz(p); }; });
  bindPaidBridge();
}
function openParcel(p){
  if (!p) return;
  if (state.selected!==p.id || state.tab!=="quy-hoach") pushHist();
  state.svc="tra-cuu";
  state.tab="quy-hoach";
  state.selected=p.id; state.listing=null; refresh();
  rememberRecent({kind:"parcel", id:p.id, label:"Tờ "+p.to+" / Thửa "+p.thua});
  expandPanel();
  fillLookupFromParcel(p);
  if (state.lookupStep<2) state.lookupStep=2;
  var showFull = state.unlocked || state.previewResult || state.lookupStep===3;
  if (showFull) state.lookupStep=3;
  var t=toolMeta(state.tool);
  $("pTitle").textContent = showFull ? (state.tool==="all" ? "Xem cả 6 · Tờ "+p.to+" / Thửa "+p.thua : t.title) : "Mở kết quả thửa";
  $("pSub").textContent = "Tờ "+p.to+" / Thửa "+p.thua+" · "+p.addr2;
  $("pBody").innerHTML = '<button type="button" class="backlk" id="btnBackLookup">← Quay lại nhập thông tin</button>'+
    parcelSummaryHtml(p)+
    (showFull
      ? valueAddHtml()+focusedToolHtml(p)+
        '<button type="button" class="cta o" id="btnTaiFull">Tải báo cáo</button>'+
        '<button type="button" class="cta n" id="btnParcel3d">⛰️ Xem mô hình thửa này</button>'+
        '<button type="button" class="cta" id="btnShareParcel">Chia sẻ vị trí thửa</button>'+
        '<button type="button" class="cta" id="btnSaveP">'+(state.savedP.indexOf(p.id)>=0?"❤️ Đã lưu thửa này":"🤍 Lưu thửa này")+'</button>'
      : unlockGateHtml())+
    legalViewHtml(lookupCiteKind());
  setPanelOpen(true);
  bindParcelActs(p);
  if ($("btnShareParcel")) $("btnShareParcel").onclick=function(){ openShareCard(p.lat, p.lng, "quy-hoach"); };
  if ($("btnTaiFull")) $("btnTaiFull").onclick=function(){ openPdf(p); };
  showParcelCard(p);
  renderRail();
  renderSubNav();
  syncChrome();
}
var parcelCardDismissed=null;
function hideParcelCard(){
  var card=$("parcelCard"); if(card) card.hidden=true;
}
function dismissParcelCard(){
  parcelCardDismissed=state.selected||true;
  hideParcelCard();
}
function showParcelCard(p){
  var card=$("parcelCard"); if(!card || !p) return;
  if (map.getZoom()<12) { card.hidden=true; return; }
  card.hidden=false;
  card.innerHTML='<button type="button" class="pcx" id="pcClose" aria-label="Đóng thẻ thửa đất" title="Đóng">×</button>'+
    '<b>'+esc(p.addr2)+'</b>'+
    '<small>Thửa '+p.thua+', Tờ '+p.to+' | Diện tích: '+fmt(p.m2,0)+' m²</small>'+
    '<p class="pclegal">Đối chiếu diện tích và ranh với Giấy chứng nhận trước khi đặt cọc.</p>'+
    '<div class="pacts"><button type="button" class="sell" id="pcSell">Đăng bán</button>'+
    '<button type="button" class="share" id="pcShare">Chia sẻ</button></div>';
  placeParcelCard(p);
  if ($("pcSell")) $("pcSell").onclick=function(e){ e.stopPropagation(); openWiz(p); };
  if ($("pcShare")) $("pcShare").onclick=function(e){ e.stopPropagation(); openShareCard(p.lat, p.lng, "quy-hoach"); };
  if ($("pcClose")) $("pcClose").onclick=function(e){ e.preventDefault(); e.stopPropagation(); dismissParcelCard(); };
  if (window.L && L.DomEvent) { L.DomEvent.disableClickPropagation(card); L.DomEvent.disableScrollPropagation(card); }
}
function placeParcelCard(p){
  var card=$("parcelCard"); if(!card || card.hidden || !p) return;
  card.style.right="";
  card.style.bottom="";
  card.style.width="";
  if (window.innerWidth<900 && !panelOpen) {
    card.style.left="90px";
    card.style.right="56px";
    card.style.width="auto";
    card.style.top="auto";
    card.style.bottom="calc(var(--status) + 12px)";
    return;
  }
  var pt=map.latLngToContainerPoint([p.lat, p.lng]);
  var w=card.offsetWidth||260, h=card.offsetHeight||120;
  var left=Math.max(8, Math.min(pt.x-w/2, card.parentNode.clientWidth-w-64));
  var maxBottom=card.parentNode.clientHeight-8;
  if (window.innerWidth<900 && panelOpen && $("sidep")) {
    var sheet=$("sidep").getBoundingClientRect();
    var mapBox=card.parentNode.getBoundingClientRect();
    maxBottom=Math.max(h+8, sheet.top-mapBox.top-8);
  }
  var top=Math.max(8, Math.min(pt.y-h-18, maxBottom-h));
  card.style.left=left+"px";
  card.style.top=top+"px";
}
function listingCards(){
  hideParcelCard();
  state.svc="tin-dang";
  state.tab="tin-dang";
  state.tinSub=state.tinSub||"tin";
  var list=filteredListings();
  $("pTitle").textContent="Tin đăng BĐS";
  $("pSub").textContent=list.length+" tin chính chủ trong khu vực đang xem";
  $("pBody").innerHTML = list.map(function(d){
    return '<article class="card'+(state.listing===d.id?" hl":"")+'" data-id="'+d.id+'">'+
      '<div class="hoverflag">Đang rê trên bản đồ</div>'+
      '<div class="ph"><img src="'+d.img+'" alt="Tin đăng '+esc(d.addr)+'"><span class="badge">'+esc(d.legal)+'</span>'+
      '<button type="button" class="heart'+(state.savedL.indexOf(d.id)>=0?" on":"")+'" data-save="'+d.id+'">❤</button></div>'+
      '<div class="cb"><div class="pr"><b>'+fmtTy(d.price)+'</b><span>'+d.area+' m²</span></div>'+
      '<div class="gnha-gia">Định giá Gnhà: '+fmtTy(d.gnha)+'</div>'+
      '<div class="specs">'+esc(d.specs)+'</div><div class="ad">'+esc(d.addr)+'</div>'+
      '<div class="ad">'+esc(d.addr3)+' · Tờ '+d.to+' / Thửa '+d.thua+'</div>'+
      '<span class="legal'+(d.qhWarn?" warn":"")+'">'+(d.legal.indexOf("Sổ hồng")>=0?"Sổ hồng riêng / Pháp lý sạch":esc(d.legal))+'</span></div></article>';
  }).join("") || '<div class="empty"><b>Chưa có tin khớp bộ lọc</b>Thử nới khoảng giá hoặc loại BĐS.</div>';
  $("pBody").innerHTML += legalViewHtml("listing");
  $("pBody").querySelectorAll(".card").forEach(function(c){
    c.onclick=function(e){
      if (e.target.closest("[data-save]")) return;
      if (state.compare) {
        var id=+c.dataset.id;
        if (compareIds.indexOf(id)<0) compareIds.push(id);
        if (compareIds.length>2) compareIds.shift();
        renderCompare();
        return;
      }
      var d=listingById(c.dataset.id);
      openListing(d);
    };
    c.onmouseenter=function(){
      hoverListing=+c.dataset.id;
      highlightPin(hoverListing, true);
      var d=listingById(hoverListing); if(d) showPreview(d);
    };
    c.onmouseleave=function(){
      highlightPin(+c.dataset.id, state.listing===+c.dataset.id);
      hoverListing=null; hidePreview();
    };
  });
  $("pBody").querySelectorAll("[data-save]").forEach(function(b){
    b.onclick=function(e){ e.stopPropagation(); toggleSaveL(+b.dataset.save); listingCards(); };
  });
  renderRail();
  renderSubNav();
}
function galleryOf(d){
  var ids=[d.id, d.id%10+1, (d.id+1)%10+1, (d.id+2)%10+1];
  return ids.map(function(n,i){ var src="assets/tin-dang/tin-"+String(((n-1)%10)+1).padStart(2,"0")+".jpg"; return '<img src="'+src+'" alt="" class="'+(i===0?"on":"")+'" data-gal="'+src+'">'; }).join("");
}
function mortgagePay(price, loanPct, years, rate){
  var loan=price*(loanPct/100), mrate=rate/12, n=years*12;
  if (!mrate) return loan/n;
  return loan*mrate*Math.pow(1+mrate,n)/(Math.pow(1+mrate,n)-1);
}
function mortgageHtml(d){
  var price=d.price*1e9, loanPct=70, years=20, rate=0.09;
  var pay=mortgagePay(price, loanPct, years, rate);
  var tax=price*0.005;
  return '<div class="calc" id="mortCalc"><b>Ước tính trả góp &amp; thuế trước bạ</b>'+
    '<label>Tỷ lệ vay <span id="mLoanV">'+loanPct+'%</span></label>'+
    '<input id="mLoan" type="range" min="50" max="90" step="5" value="'+loanPct+'">'+
    '<label>Thời hạn <span id="mYearV">'+years+' năm</span></label>'+
    '<input id="mYear" type="range" min="5" max="30" step="1" value="'+years+'">'+
    '<label>Lãi suất năm <input id="mRate" value="9"> %</label>'+
    '<p style="margin:8px 0 0;font-weight:800">Trả góp ước tính: <span id="mPay">'+money(pay)+'</span>/tháng</p>'+
    '<p style="margin:4px 0 0;font-size:12.5px">Thuế trước bạ ước tính 0,5%: '+money(tax)+'</p>'+
    '<p style="margin:4px 0 0;font-size:11.5px;color:#64748B">Số liệu minh họa, chưa phải báo giá ngân hàng.</p></div>';
}
function openListing(d){
  if (!d) return;
  if (String(state.listing)!==String(d.id) || state.tab!=="tin-dang") pushHist();
  state.svc="tin-dang";
  state.tab="tin-dang";
  state.tinSub="tin";
  state.listing=d.id;
  rememberRecent({kind:"listing", id:String(d.id), label:fmtTy(d.price)+" · "+d.addr.split(",")[0]});
  expandPanel();
  var p=parcelById(d.parcel) || nearestParcel();
  state.selected=p.id;
  if (state.tier<3) state.tier=3;
  refresh();
  map.flyTo([d.lat,d.lng], 17, {duration:.7});
  $("pTitle").textContent="Chi tiết tin đăng";
  $("pSub").textContent=d.addr;
  var cmp = d.price>d.gnha ? "Cao hơn Định giá Gnhà "+fmtTy(d.price-d.gnha) : "Thấp hơn hoặc bằng Định giá Gnhà";
  var list=filteredListings();
  var idx=list.findIndex(function(x){ return x.id===d.id; });
  var legal = d.legal.indexOf("Sổ hồng")>=0 ? "✓ Sổ hồng riêng · Pháp lý chuẩn" : esc(d.legal);
  $("pBody").innerHTML =
    '<div class="lnav"><button type="button" id="btnPrevTin">← Tin trước</button><button type="button" id="btnNextTin">Tin sau →</button></div>'+
    '<div class="galwrap"><div class="heroimg"><img id="heroPic" src="'+d.img+'" alt=""></div>'+
    '<button type="button" class="btn-3dgal" id="btnParcel3d">Xem mô hình nhà / tham quan</button></div>'+
    '<div class="gal">'+galleryOf(d)+'</div>'+
    '<div class="pr"><b>'+fmtTy(d.price).replace("tỷ","Tỷ")+'</b><span>'+esc(d.specs)+'</span></div>'+
    '<div class="kv"><div><small>Tờ / Thửa</small><b>Tờ '+d.to+' / Thửa '+d.thua+'</b></div><div><small>Diện tích</small><b>'+d.area+' m²</b></div>'+
    '<div><small>Hướng</small><b>'+esc(d.huong||"Đang cập nhật")+'</b></div><div><small>Kết cấu</small><b>'+esc(d.ketcau||d.specs)+'</b></div></div>'+
    '<div class="addr"><div><small>Địa chỉ 2 cấp mới</small><b>'+esc(d.addr)+'</b></div><div><small>Địa chỉ 3 cấp cũ</small><b>'+esc(d.addr3)+'</b></div></div>'+
    '<span class="legal'+(d.qhWarn?" warn":"")+'">'+legal+'</span>'+
    mortgageHtml(d)+
    '<div class="vban" id="banGia"><h3>Định giá BĐS này</h3><p>So sánh giá rao với Định giá Gnhà và Bảng giá đất Nhà nước.</p>'+
    '<button type="button" class="cta o" id="btnXemGia">Xem chi tiết</button>'+
    '<div class="more"><div class="kv"><div><small>Giá rao</small><b>'+fmtTy(d.price)+'</b></div><div><small>Định giá Gnhà</small><b>'+fmtTy(d.gnha)+'</b></div>'+
    '<div><small>Bảng giá đất Nhà nước</small><b>'+money(p.giaNN)+'/m² · '+money(p.giaNN*d.area)+'</b></div><div><small>Chênh lệch</small><b>'+cmp+'</b></div></div></div></div>'+
    '<div class="vban"><h3>Kiểm tra quy hoạch 1 chạm trên thửa này</h3><p>Mở ngay 6 thông tin quy hoạch và pháp lý của thửa gắn với tin này.</p>'+
    '<button type="button" class="cta o" id="btnToQh">Kiểm tra quy hoạch 1 chạm</button></div>'+
    '<div class="circacts">'+
    '<a id="btnDir" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+d.lat+','+d.lng+'"><i>➤</i>Dẫn đường</a>'+
    '<button type="button" id="btnShareListing"><i>↗</i>Chia sẻ</button>'+
    '<a id="btnZaloOwner" href="'+ZALO+'" target="_blank" rel="noopener"><i>💬</i>Zalo chính chủ</a>'+
    '<button type="button" id="btnCallOwner"><i>☎</i>Gọi chính chủ</button></div>'+
    unlockGateHtml()+
    legalViewHtml("listing");
  setPanelOpen(true);
  syncBackUi();
  $("btnToQh").onclick=function(){ setTab("quy-hoach"); state.tool="qh"; openParcel(p); };
  $("btnCallOwner").onclick=function(){ toast("Bản mẫu: cuộc gọi tới chính chủ mở khi tin được duyệt."); };
  if ($("btnShareListing")) $("btnShareListing").onclick=function(){ openShareCard(d.lat, d.lng, "tin-dang"); };
  if ($("btnParcel3d")) $("btnParcel3d").onclick=function(){ open3d(p.area==="dalat"?"dalat":"camau"); };
  if ($("btnXemGia")) $("btnXemGia").onclick=function(){ $("banGia").classList.toggle("open"); };
  if ($("btnPrevTin")) $("btnPrevTin").onclick=function(){ var n=list[(idx-1+list.length)%list.length]; if(n) openListing(n); };
  if ($("btnNextTin")) $("btnNextTin").onclick=function(){ var n=list[(idx+1)%list.length]; if(n) openListing(n); };
  $("pBody").querySelectorAll("[data-gal]").forEach(function(img){
    img.onclick=function(){ $("heroPic").src=img.dataset.gal; $("pBody").querySelectorAll("[data-gal]").forEach(function(x){ x.classList.toggle("on", x===img); }); };
  });
  function recalc(){
    var rate=(+$("mRate").value||9)/100, years=+$("mYear").value||20, loanPct=+$("mLoan").value||70, price=d.price*1e9;
    $("mLoanV").textContent=loanPct+"%";
    $("mYearV").textContent=years+" năm";
    $("mPay").textContent=money(mortgagePay(price, loanPct, years, rate));
  }
  if ($("mRate")) $("mRate").oninput=recalc;
  if ($("mYear")) $("mYear").oninput=recalc;
  if ($("mLoan")) $("mLoan").oninput=recalc;
  bindParcelActs(p);
  renderRail();
  renderSubNav();
  syncChrome();
}
function khoLabel(){
  var p=PROVS.filter(function(x){return x.slug===state.khoProv;})[0];
  return (state.khoWard? "P. "+state.khoWard+", " : "") + (p?p.name:"TP. Hồ Chí Minh");
}
function renderKho(){
  hideParcelCard();
  state.svc="kho";
  state.tab="kho";
  $("pTitle").textContent="Kho bản đồ 63 tỉnh";
  $("pSub").textContent="Chọn địa bàn, chọn bộ dữ liệu, nhận miễn phí qua Zalo";
  var needs=state.khoNeed||["bd","qd","bg"];
  $("pBody").innerHTML =
    '<div class="lookup"><h2>Khung chọn &amp; nhập địa bàn nhận dữ liệu</h2>'+
    '<div class="modes2"><button type="button" data-kmode="34" class="'+(state.mode34?"on":"")+'">34 tỉnh mới (2 cấp)</button>'+
    '<button type="button" data-kmode="63" class="'+(state.mode34?"":"on")+'">63 tỉnh cũ (3 cấp)</button></div>'+
    '<div class="combo"><input id="khoProvInp" value="'+esc(khoProvName())+'" placeholder="Tỉnh / Thành phố" autocomplete="off"><div class="combo-list" id="khoProvList"></div></div>'+
    (state.mode34?"":'<div class="combo"><input id="khoDistInp" value="'+esc(state.lookup.dist||"")+'" placeholder="Quận / Huyện" autocomplete="off"><div class="combo-list" id="khoDistList"></div></div>')+
    '<div class="combo"><input id="khoWardInp" value="'+esc(state.khoWard)+'" placeholder="Phường / Xã" autocomplete="off"><div class="combo-list" id="khoWardList"></div></div>'+
    '<p style="margin:0;font-size:12.5px;color:#64748B">'+esc(khoLabel())+' · gõ để lọc ngay, vẫn sửa được</p></div>'+
    DOCS.map(function(D,i){
      var on=needs.indexOf(D.k)>=0;
      return '<label class="kpick'+(on?" on":"")+'"><input type="checkbox" data-kneed="'+D.k+'"'+(on?" checked":"")+'>'+
        '<img class="'+D.cls+'" src="'+D.img+'" alt=""><div><b>'+(i+1)+'. '+esc(D.n)+'</b><small>'+esc(D.s)+' · '+esc(khoLabel())+'</small></div></label>';
    }).join("")+
    '<form class="zform" id="zaloForm">'+
    '<h3 style="margin:0 0 8px">Nhận miễn phí qua Zalo</h3>'+
    '<div class="field"><label>Họ và tên</label><input id="zfName" placeholder="Nhập họ tên"></div>'+
    '<div class="field"><label>Số điện thoại / Zalo</label><input id="zfPhone" placeholder="Nhập số điện thoại hoặc Zalo"></div>'+
    '<div class="field"><label>Nhóm nhu cầu</label><div class="rolepills">'+
    '<label><input type="radio" name="zfRole" value="Môi giới BĐS"> Môi giới BĐS</label>'+
    '<label><input type="radio" name="zfRole" value="Ngân hàng"> Ngân hàng</label>'+
    '<label><input type="radio" name="zfRole" value="Thẩm định giá"> Thẩm định giá</label>'+
    '<label><input type="radio" name="zfRole" value="Người mua nhà"> Người mua nhà</label></div></div>'+
    '<button type="submit" class="cta o">Nhận miễn phí &amp; Vào cộng đồng Zalo Gnhà</button>'+
    (state.khoOk?'<div class="zok">Đã ghi nhận yêu cầu. Bản xem trước: '+needs.length+' bộ dữ liệu tại '+esc(khoLabel())+'. Đang mở cộng đồng Zalo Gnhà.</div>':'')+
    '</form>'+legalViewHtml(khoCiteKind())+paidBridgeHtml();
  document.querySelectorAll("[data-kmode]").forEach(function(b){
    b.onclick=function(){
      state.mode34=b.dataset.kmode==="34";
      $("mode34").classList.toggle("on", state.mode34);
      $("mode63").classList.toggle("on", !state.mode34);
      renderKho();
    };
  });
  bindCombo("khoProvInp","khoProvList", provinceNames, function(name){
    state.lookup.prov=name; state.lookup.dist="";
    var slug=slugOfProv(name); if(slug){ state.khoProv=slug; state.province=slug; }
    var p=PROVS.filter(function(x){return x.slug===state.khoProv;})[0];
    if (p) map.flyTo(p.ll, 13, {duration:.8});
    else flyProvByName(name);
    renderKho();
  });
  if ($("khoDistInp")) bindCombo("khoDistInp","khoDistList", districtNames, function(name){ state.lookup.dist=name; renderKho(); });
  bindCombo("khoWardInp","khoWardList", wardNames, function(name){
    state.khoWard=name.replace(/^Phường\s+/,"").replace(/^Xã\s+/,"");
    highlightWardByName(name);
    renderKho();
  });
  $("pBody").querySelectorAll("[data-kneed]").forEach(function(inp){
    inp.onchange=function(){
      var k=inp.dataset.kneed, i=state.khoNeed.indexOf(k);
      if (inp.checked && i<0) state.khoNeed.push(k);
      if (!inp.checked && i>=0) state.khoNeed.splice(i,1);
      renderKho();
    };
  });
  $("zaloForm").onsubmit=function(e){
    e.preventDefault();
    var name=($("zfName").value||"").trim(), phone=($("zfPhone").value||"").trim();
    var role=(document.querySelector('input[name="zfRole"]:checked')||{}).value;
    if (!name || !phone || !role) { toast("Nhập họ tên, số điện thoại/Zalo và nhóm nhu cầu."); return; }
    if (!state.khoNeed.length) { toast("Chọn ít nhất một bộ dữ liệu."); return; }
    state.khoOk=true;
    renderKho();
    window.open(ZALO, "_blank", "noopener");
  };
  bindPaidBridge();
  syncJourney();
  setPanelOpen(true);
  renderSubNav();
}
function renderSaved(){
  hideParcelCard();
  $("pTitle").textContent="Đã lưu";
  $("pSub").textContent="Thửa đất và tin đăng đã lưu trên máy này";
  var html="";
  state.savedP.forEach(function(id){ var p=parcelById(id); if(p) html+='<div class="saved-it"><span>Thửa Tờ '+p.to+' / '+p.thua+' · '+esc(p.addr2)+'</span><button type="button" data-p="'+p.id+'">Mở</button></div>'; });
  state.savedL.forEach(function(id){ var d=listingById(id); if(d) html+='<div class="saved-it"><span>Tin '+fmtTy(d.price)+' · '+esc(d.addr)+'</span><button type="button" data-l="'+d.id+'">Mở</button></div>'; });
  $("pBody").innerHTML = html || '<div class="empty"><b>Chưa lưu mục nào</b>Bấm tim trên tin hoặc Lưu thửa.</div>';
  $("pBody").querySelectorAll("[data-p]").forEach(function(b){ b.onclick=function(){ setTab("quy-hoach"); openParcel(parcelById(b.dataset.p)); }; });
  $("pBody").querySelectorAll("[data-l]").forEach(function(b){ b.onclick=function(){ setTab("tin-dang"); openListing(listingById(b.dataset.l)); }; });
  setPanelOpen(true);
}
function snapNow(){
  var c = map.getCenter();
  return {
    mode: state.tab,
    selectedParcel: state.selected,
    selectedListing: state.listing,
    ward: state.ward,
    khoWard: state.khoWard,
    khoProv: state.khoProv,
    province: state.province,
    panelOpen: panelOpen,
    mapCenter: [c.lat, c.lng],
    mapZoom: map.getZoom(),
    tier: state.tier,
    unlocked: state.unlocked,
    layers: JSON.parse(JSON.stringify(state.layers)),
    measuring: state.measuring,
    zoning: state.zoning,
    nen: nen,
    terrain: $("terrain") && $("terrain").classList.contains("on"),
    ocr: $("ocrMask") && $("ocrMask").classList.contains("on")
  };
}
function sameSnap(a,b){
  return a && b && a.mode===b.mode && a.selectedParcel===b.selectedParcel && a.selectedListing===b.selectedListing &&
    a.ward===b.ward && a.panelOpen===b.panelOpen && a.tier===b.tier &&
    a.measuring===b.measuring && a.zoning===b.zoning && a.nen===b.nen && a.terrain===b.terrain && a.ocr===b.ocr &&
    JSON.stringify(a.layers||{})===JSON.stringify(b.layers||{}) &&
    Math.abs(a.mapCenter[0]-b.mapCenter[0])<1e-6 && Math.abs(a.mapCenter[1]-b.mapCenter[1])<1e-6 && a.mapZoom===b.mapZoom;
}
function syncBackUi(){
  var can = hist.length>0 || (state.tab==="tin-dang" && !!state.listing);
  if ($("btnBack")) $("btnBack").disabled = !can;
  if ($("backFloat")) $("backFloat").hidden = !(can && !panelOpen);
}
function pushHist(){
  if (skipHist) return;
  var s = snapNow();
  if (sameSnap(hist[hist.length-1], s)) return;
  hist.push(s);
  if (hist.length>40) hist.shift();
  syncBackUi();
}
function edgeTabLabel(){
  if (state.svc==="tin-dang") return "Tin đăng";
  if (state.svc==="kho" || state.svc==="dvhc" || state.svc==="vn2000" || state.svc==="doi-tuong" || state.svc==="mien-phi") return "Giá trị miễn phí";
  if (state.svc==="hoi-vien") return "Hội viên";
  if (state.svc==="phaply") return "Pháp lý";
  return "Tra cứu";
}
function syncEdgeTab(){
  var tab=$("edgeTab"); if(!tab) return;
  var lab=tab.querySelector(".edge-lab"), ch=tab.querySelector(".edge-ch");
  if (lab) lab.textContent=edgeTabLabel();
  if (ch) ch.textContent=panelOpen?"◂":"▸";
  tab.setAttribute("aria-label", panelOpen?"Thu gọn bảng "+edgeTabLabel():"Mở bảng "+edgeTabLabel());
}
function setPanelOpen(on){
  panelOpen = !!on;
  $("app").classList.toggle("panel-off", !panelOpen);
  $("app").classList.toggle("rail-wide", !!state.railWide);
  $("sidep").classList.toggle("on", panelOpen);
  if ($("reopenPanel")) $("reopenPanel").hidden = true;
  syncEdgeTab();
  syncBackUi();
  setTimeout(function(){
    map.invalidateSize();
    if (state.selected) {
      var p=parcelById(state.selected);
      if (p) placeParcelCard(p);
    }
  }, 80);
}
function collapsePanel(){
  if (!panelOpen) return;
  pushHist();
  setPanelOpen(false);
}
function expandPanel(){
  if (panelOpen) return;
  setPanelOpen(true);
}
function rememberRecent(item){
  recent = recent.filter(function(x){ return !(x.kind===item.kind && x.id===item.id); });
  recent.unshift(item);
  recent = recent.slice(0,5);
  renderRecent();
}
function renderRecent(){
  var box=$("recentStrip"), list=$("recentList");
  if (!box || !list) return;
  if (!recent.length){ box.hidden=true; list.innerHTML=""; return; }
  box.hidden=false;
  list.innerHTML = recent.map(function(x){
    var on = (x.kind==="parcel" && state.selected===x.id) || (x.kind==="listing" && String(state.listing)===String(x.id)) || (x.kind==="ward" && state.ward===x.id);
    return '<button type="button" class="'+(on?"on":"")+'" data-rk="'+x.kind+'" data-rid="'+esc(x.id)+'">'+esc(x.label)+'</button>';
  }).join("");
  list.querySelectorAll("button").forEach(function(b){
    b.onclick=function(){
      var kind=b.dataset.rk, id=b.dataset.rid;
      if (kind==="parcel"){ setTab("quy-hoach"); var p=parcelById(id); if(p){ map.flyTo([p.lat,p.lng],18,{duration:.6}); openParcel(p); } }
      else if (kind==="listing"){ setTab("tin-dang"); openListing(listingById(id)); }
      else if (kind==="ward"){
        var a=AREAS.filter(function(x){return x.slug===id;})[0];
        if (a){ state.ward=a.slug; state.khoWard=a.ward; state.khoProv=a.prov; map.flyTo(a.ll,15,{duration:.6}); if(state.tab==="kho") renderKho(); }
      }
      expandPanel();
    };
  });
}
function restoreSnap(s){
  skipHist = true;
  state.tab = s.mode;
  state.selected = s.selectedParcel;
  state.listing = s.selectedListing;
  state.ward = s.ward;
  state.khoWard = s.khoWard;
  state.khoProv = s.khoProv;
  state.province = s.province;
  state.tier = s.tier;
  state.unlocked = s.unlocked;
  if (s.layers) {
    Object.keys(s.layers).forEach(function(k){ state.layers[k]=s.layers[k]; });
    setLayer("prov", state.layers.prov); setLayer("ward", state.layers.ward); setLayer("qh", state.layers.qh);
    setLayer("cover", state.layers.cover!==false);
    setLayer("parcel", state.layers.parcel); setLayer("lo", state.layers.lo); setLayer("tin", state.layers.tin);
  }
  state.measuring = !!s.measuring;
  state.zoning = !!s.zoning;
  if (s.nen && s.nen!==nen) setNen(s.nen);
  if ($("terrain")) $("terrain").classList.toggle("on", !!s.terrain);
  if ($("ocrMask")) $("ocrMask").classList.toggle("on", !!s.ocr);
  map.setView(s.mapCenter, s.mapZoom);
  setTab(s.mode);
  if (s.mode==="quy-hoach" && s.selectedParcel){ var p=parcelById(s.selectedParcel); if(p) openParcel(p); }
  if (s.mode==="tin-dang" && s.selectedListing){ var d=listingById(s.selectedListing); if(d) openListing(d); }
  setPanelOpen(s.panelOpen);
  skipHist = false;
  syncBackUi();
  renderRecent();
}
function goBack(){
  if (state.tab==="tin-dang" && state.listing) {
    state.listing=null;
    listingCards();
    syncBackUi();
    return;
  }
  if (!hist.length) return;
  restoreSnap(hist.pop());
}
function nenLabel(){
  return nen==="google"?"Bản đồ Gnhà":nen==="sat"?"Vệ tinh":nen==="street"?"OpenStreetMap":nen==="topo"?"Địa hình":"Nền tối";
}
function setLayer(key, on){
  state.layers[key]=!!on;
  var id = {prov:"lyProv", ward:"lyWard", qh:"lyQh", cover:"lyCover", parcel:"lyParcel", lo:"lyLo", tin:"lyTin"}[key];
  if (id && $(id)) $(id).checked=!!on;
}
function setNen(next){
  if (!bases[next]) next="google";
  if (bases[nen]) map.removeLayer(bases[nen]);
  nen=next; bases[nen].addTo(map);
  document.body.classList.toggle("nen-dark", nen==="dark");
  if ($("nenList")) [].forEach.call($("nenList").children, function(x){ x.classList.toggle("on", x.dataset.nen===nen); });
  if ($("btnNen")) $("btnNen").classList.remove("on");
}
function stopMeasure(){
  state.measuring=false; state.measure=[]; gDraw.clearLayers();
  if ($("btnDo")) $("btnDo").classList.remove("on");
  hint("");
}
function stopZone(){
  state.zoning=false; state.zonePts=[];
  if ($("btnZone")) $("btnZone").classList.remove("on");
  hint("");
}
function drawZone(){
  gDraw.clearLayers();
  if (state.zonePts.length) L.polygon(state.zonePts,{color:"#EA580C", weight:2, fillOpacity:.18}).addTo(gDraw);
}
function activeFeatures(){
  var list=[];
  if (nen!=="google") list.push({id:"nen", icon: nen==="sat"?"🛰️":nen==="street"?"🗺️":nen==="topo"?"⛰️":"🌑", label:nenLabel(), focus:function(){ $("panNen").classList.add("on"); $("panLop").classList.remove("on"); }, off:function(){ setNen("google"); }});
  if (state.layers.cover) list.push({id:"cover", icon:"🟨", label:"Nền quy hoạch", focus:function(){ $("panLop").classList.add("on"); }, off:function(){ setLayer("cover", false); renderCover(); }});
  if (state.layers.qh) list.push({id:"qh", icon:"📐", label:"QHPK TT16", focus:function(){ $("panLop").classList.add("on"); }, off:function(){ setLayer("qh", false); }});
  if (state.layers.parcel) list.push({id:"parcel", icon:"▦", label:"Xem thửa", focus:function(){ $("panLop").classList.add("on"); }, off:function(){ setLayer("parcel", false); }});
  if (state.layers.lo) list.push({id:"lo", icon:"🛣️", label:"Lộ giới", focus:function(){ $("panLop").classList.add("on"); }, off:function(){ setLayer("lo", false); }});
  if (state.layers.tin && state.tab==="tin-dang") list.push({id:"tin", icon:"🏠", label:"Tin đăng BĐS", focus:function(){ setTab("tin-dang"); }, off:function(){ setLayer("tin", false); }});
  if (state.layers.contour) list.push({id:"contour", icon:"〰️", label:"Đường đồng mức", focus:function(){ $("btnContour").classList.add("on"); }, off:function(){ setContour(false); }});
  if ($("terrain") && $("terrain").classList.contains("on")) list.push({id:"d3", icon:"⛰️", label:"Xem độ cao nền nổi", focus:function(){ $("terrain").classList.add("on"); draw3d(); }, off:closeTerrain});
  if (state.measuring) list.push({id:"do", icon:"📏", label:"Đo diện tích & cạnh thửa", focus:function(){ hint(PLAIN.measure.why+" Bấm các điểm trên bản đồ. Bấm đúp để kết thúc."); }, off:stopMeasure});
  if (state.zoning) list.push({id:"zone", icon:"⬠", label:"Khoanh vùng", focus:function(){ hint("Bấm các điểm để khoanh vùng. Bấm đúp để kết thúc."); }, off:function(){ stopZone(); gDraw.clearLayers(); }});
  if (state.drawing) list.push({id:"draw", icon:"✏️", label:"Áp ranh Sổ đỏ", focus:function(){ hint(PLAIN.draw.why+" Bấm các góc thửa trên bản đồ. Bấm đúp để kết thúc."); }, off:stopDraw});
  if (state.editing) list.push({id:"edit", icon:"✂️", label:"Sửa ranh", focus:function(){ hint("Kéo các đỉnh ranh thửa đang chọn."); }, off:function(){ state.editing=false; }});
  if (state.vnPick) list.push({id:"vn", icon:"📍", label:"Định vị đất từ Sổ đỏ", focus:function(){ hint("Bấm trên bản đồ để định vị đất từ Sổ đỏ."); }, off:function(){ state.vnPick=false; hint(""); }});
  if ($("vnMask") && $("vnMask").classList.contains("on")) list.push({id:"vncv", icon:"⌖", label:"Định vị đất từ Sổ đỏ", focus:function(){ openVnConvert(); }, off:closeVnConvert});
  if (state.swipe) list.push({id:"swipe", icon:"⇔", label:"So sánh hiện trạng & quy hoạch", focus:function(){ hint(PLAIN.swipe.why); }, off:stopSwipe});
  if (state.demOn) list.push({id:"dem", icon:"〰", label:"Độ cao nền & ngập úng", focus:function(){ hint(PLAIN.dem.why); }, off:stopDem});
  if ($("shareMask") && $("shareMask").classList.contains("on")) list.push({id:"qr", icon:"▣", label:"Chia sẻ vị trí thửa", focus:function(){ $("shareMask").classList.add("on"); }, off:closeShareCard});
  if (state.layers.heat) list.push({id:"heat", icon:"🌡️", label:"Bản đồ nhiệt giá", focus:function(){ setTab("tin-dang"); }, off:function(){ state.layers.heat=false; }});
  if (state.compare) list.push({id:"cmp", icon:"⚖️", label:"So sánh BĐS", focus:function(){ renderCompare(); }, off:function(){ state.compare=false; compareIds=[]; renderCompare(); }});
  if (state.giaOn) list.push({id:"gia", icon:"💰", label:"Định giá Gnhà", focus:function(){ setTab("tin-dang"); }, off:function(){ state.giaOn=false; }});
  if ($("ocrMask") && $("ocrMask").classList.contains("on")) list.push({id:"ocr", icon:"📸", label:"Quét Sổ đỏ", focus:function(){ $("ocrMask").classList.add("on"); }, off:function(){ $("ocrMask").classList.remove("on"); }});
  if ($("wizMask") && $("wizMask").classList.contains("on")) list.push({id:"wiz", icon:"➕", label:"Đăng tin mô hình", focus:function(){ $("wizMask").classList.add("on"); }, off:function(){ $("wizMask").classList.remove("on"); }});
  return list;
}
function stopDraw(){
  state.drawing=false; state.drawPts=[];
  hint("");
  renderUserDraw();
}
function renderCompare(){
  var bar=$("cmpBar"); if(!bar) return;
  if (!state.compare) { bar.hidden=true; bar.innerHTML=""; return; }
  bar.hidden=false;
  var items=compareIds.map(listingById).filter(Boolean);
  bar.innerHTML='<div class="ci">So sánh BĐS: '+(items.map(function(d){ return fmtTy(d.price)+" · "+d.area+" m²"; }).join("  |  ") || "Bấm 2 tin trên danh sách")+'</div>'+
    '<button type="button" class="dpill" id="cmpClose">Xong</button>'+
    '<button type="button" class="cmpx" id="cmpCloseX" aria-label="Đóng so sánh" title="Đóng">×</button>';
  function closeCmp(){ state.compare=false; compareIds=[]; renderCompare(); syncFeatBar(); }
  if ($("cmpClose")) $("cmpClose").onclick=closeCmp;
  if ($("cmpCloseX")) $("cmpCloseX").onclick=closeCmp;
}
var DOCK_CORE={
  "quy-hoach":["btnOcr","btnVnConvert","btnDo","btnSwipe"],
  "tin-dang":["btnZone","btnFilter","btn3dTin","btnGiaGnha"],
  "kho":["btnKhoMode","btnKhoRanh","btnKhoZalo"]
};
var DOCK_LABEL={"quy-hoach":"Tra cứu","tin-dang":"Tin đăng","kho":"Kho bản đồ"};
var DOCK_HOME={
  btnOcr:"thua", btnVnConvert:"thua", btnDo:"thua", btnSwipe:"thua",
  btnZone:"tin", btnFilter:"tin", btn3dTin:"tin", btnGiaGnha:"tin",
  btnKhoMode:"kho", btnKhoRanh:"kho", btnKhoZalo:"kho"
};
var DOCK_SHORT={
  btnOcr:"Quét Sổ đỏ", btnVnConvert:"Định vị Sổ đỏ", btnDo:"Đo diện tích", btnSwipe:"So sánh QH",
  btnZone:"Khoanh vùng", btnFilter:"Bộ lọc nhanh", btn3dTin:"Xem mô hình", btnGiaGnha:"Định giá",
  btnKhoMode:"Chọn 34/63", btnKhoRanh:"Bo ranh xã", btnKhoZalo:"Nhận Zalo"
};
function closeAdvPop(){
  var pop=$("advPop"), btn=$("btnAdvTools");
  if (pop) pop.hidden=true;
  if (btn) btn.setAttribute("aria-expanded","false");
}
function toggleAdvPop(){
  var pop=$("advPop"), btn=$("btnAdvTools");
  if (!pop) return;
  pop.hidden=!pop.hidden;
  if (btn) btn.setAttribute("aria-expanded", pop.hidden?"false":"true");
}
function asDockPill(btn){
  if (!btn) return;
  btn.classList.add("dpill");
  btn.classList.remove("advitem");
  var label=DOCK_SHORT[btn.id];
  if (label) btn.textContent=label;
}
function asAdvItem(btn){
  if (!btn) return;
  btn.classList.add("advitem");
  btn.classList.remove("dpill","on");
  var x=btn.querySelector(".dx"); if (x) x.remove();
  if (!btn.querySelector("small")) {
    var label=DOCK_SHORT[btn.id]||btn.textContent;
    btn.innerHTML="<b>"+label+"</b><small>Công cụ của dịch vụ khác, mở khi cần</small>";
  }
}
function orderDock(){
  var svc=$("dockSvc"); if(!svc) return;
  var core=DOCK_CORE[state.tab]||DOCK_CORE["quy-hoach"];
  if ($("dockSvcLabel")) $("dockSvcLabel").textContent=DOCK_LABEL[state.tab]||"Tra cứu";
  Object.keys(DOCK_HOME).forEach(function(id){
    var btn=$(id); if(!btn) return;
    if (core.indexOf(id)>=0) {
      asDockPill(btn);
      svc.appendChild(btn);
    } else {
      var home=document.querySelector('.advsec[data-adv="'+DOCK_HOME[id]+'"]');
      asAdvItem(btn);
      if (home) home.appendChild(btn);
    }
  });
}
function armDockX(btn, on, offFn){
  if (!btn) return;
  var x=btn.querySelector(".dx");
  if (!x){
    x=document.createElement("span");
    x.className="dx";
    x.setAttribute("role","button");
    x.setAttribute("aria-label","Tắt tính năng này");
    x.textContent="×";
    btn.appendChild(x);
    x.addEventListener("click", function(e){
      e.preventDefault(); e.stopPropagation();
      pushHist();
      if (btn._off) btn._off();
      refresh();
    });
  }
  btn._off = offFn;
  btn.classList.toggle("on", !!on);
}
function syncPopupChecks(){
  if ($("lyContour")) $("lyContour").checked = !!state.layers.contour;
  if ($("ly3d")) $("ly3d").checked = !!( $("terrain") && $("terrain").classList.contains("on") );
  if ($("lyDo")) $("lyDo").checked = !!state.measuring;
}
function closeTerrain(){
  if ($("terrain")) $("terrain").classList.remove("on");
  if ($("btn3d")) $("btn3d").classList.remove("on");
  syncPopupChecks();
}
function setContour(on){
  state.layers.contour = !!on;
  if ($("btnContour")) $("btnContour").classList.toggle("on", !!on);
  renderContour();
}
function setMeasure(on){
  if (on){
    if (state.zoning) stopZone();
    state.measuring = true;
    if ($("btnDo")) $("btnDo").classList.add("on");
    state.measure = [];
    gDraw.clearLayers();
    hint(PLAIN.measure.why+" Bấm các điểm trên bản đồ. Bấm đúp để kết thúc.");
  } else stopMeasure();
}
var lastFeatIds="";
function syncFeatBar(){
  var bar=$("featBar"), chips=$("featChips"), all=$("featAll");
  if (!bar || !chips) return;
  syncPopupChecks();
  orderDock();
  var list=activeFeatures().filter(function(f){
    if (f.id==="nen" && nen==="google") return false;
    if (f.id==="qh" || f.id==="parcel" || f.id==="lo" || f.id==="cover") return false;
    if (f.id==="tin" && state.tab==="tin-dang") return false;
    return true;
  });
  var ids=list.map(function(f){return f.id;}).join(",");
  bar.hidden = !list.length;
  chips.innerHTML = list.map(function(f){
    return '<span class="fchip" data-fid="'+f.id+'"><span class="ico">'+f.icon+'</span><button type="button" class="fbody" data-fid="'+f.id+'">'+esc(f.label)+'</button><button type="button" class="fx" data-off="'+f.id+'" aria-label="Tắt '+esc(f.label)+'">×</button></span>';
  }).join("");
  if (all) all.hidden = list.length<2;
  if (ids!==lastFeatIds){
    var newest=chips.querySelector(".fchip:last-child");
    if (newest && chips.scrollWidth>chips.clientWidth) newest.scrollIntoView({inline:"nearest", block:"nearest"});
    lastFeatIds=ids;
  }
  chips.querySelectorAll(".fbody").forEach(function(b){
    b.onclick=function(){ var f=list.filter(function(x){return x.id===b.dataset.fid;})[0]; if(f&&f.focus) f.focus(); };
  });
  chips.querySelectorAll(".fx").forEach(function(b){
    b.onclick=function(e){
      e.stopPropagation();
      var f=list.filter(function(x){return x.id===b.dataset.off;})[0];
      if (!f) return;
      pushHist();
      if (f.off) f.off();
      refresh();
    };
  });
  if ($("btnNen")) { $("btnNen").classList.remove("on"); var nx=$("btnNen").querySelector(".dx"); if(nx) nx.remove(); }
  if ($("btnLop")) { $("btnLop").classList.remove("on"); var lx=$("btnLop").querySelector(".dx"); if(lx) lx.remove(); }
  renderMapTools();
  armDockX($("btnContour"), !!state.layers.contour, function(){ setContour(false); });
  armDockX($("btnDo"), !!state.measuring, stopMeasure);
  armDockX($("btnZone"), !!state.zoning, function(){ stopZone(); gDraw.clearLayers(); });
  armDockX($("btn3d"), $("terrain") && $("terrain").classList.contains("on"), closeTerrain);
  armDockX($("btn3dTin"), $("terrain") && $("terrain").classList.contains("on"), closeTerrain);
  armDockX($("btnQhpk"), !!state.layers.qh, function(){ setLayer("qh", false); });
  armDockX($("btnLo"), !!state.layers.lo, function(){ setLayer("lo", false); });
  armDockX($("btnXemThua"), !!state.layers.parcel, function(){ setLayer("parcel", false); });
  armDockX($("btnDraw"), !!state.drawing, stopDraw);
  armDockX($("btnEditRanh"), !!state.editing, function(){ state.editing=false; });
  armDockX($("btnVn2000"), !!state.vnPick, function(){ state.vnPick=false; hint(""); });
  armDockX($("btnVnConvert"), $("vnMask") && $("vnMask").classList.contains("on"), closeVnConvert);
  armDockX($("btnSwipe"), !!state.swipe, stopSwipe);
  armDockX($("btnDem"), !!state.demOn, stopDem);
  armDockX($("btnShareQr"), $("shareMask") && $("shareMask").classList.contains("on"), closeShareCard);
  armDockX($("btnHeat"), !!state.layers.heat, function(){ state.layers.heat=false; });
  armDockX($("btnCompare"), !!state.compare, function(){ state.compare=false; compareIds=[]; renderCompare(); });
  armDockX($("btnGiaGnha"), !!state.giaOn, function(){ state.giaOn=false; });
  armDockX($("btnOcr"), $("ocrMask") && $("ocrMask").classList.contains("on"), function(){ $("ocrMask").classList.remove("on"); });
}
function turnOffAllFeatures(){
  pushHist();
  ["qh","parcel","lo","tin"].forEach(function(k){ setLayer(k,false); });
  state.layers.contour=false; state.layers.heat=false;
  state.layers.prov=true; state.layers.ward=true; state.layers.cover=true;
  if ($("lyProv")) $("lyProv").checked=true;
  if ($("lyWard")) $("lyWard").checked=true;
  if ($("lyCover")) $("lyCover").checked=true;
  stopMeasure(); stopZone(); stopDraw(); gDraw.clearLayers();
  state.editing=false; state.vnPick=false; state.compare=false; state.giaOn=false; compareIds=[];
  stopSwipe(); stopDem(); closeVnConvert(); closeShareCard();
  if (nen!=="google") setNen("google");
  closeTerrain();
  $("ocrMask").classList.remove("on");
  $("wizMask").classList.remove("on");
  $("panNen").classList.remove("on"); $("panLop").classList.remove("on");
  if (state.tab==="tin-dang") setLayer("tin", true);
  renderCompare();
  refresh();
  toast("Đã tắt lớp phụ. Nền bản đồ và ranh hành chính vẫn giữ.");
}

function persistSaved(){
  localStorage.setItem("gnha_saved_parcels", JSON.stringify(state.savedP));
  localStorage.setItem("gnha_saved_listings", JSON.stringify(state.savedL));
}
function toggleSaveP(id){
  var i=state.savedP.indexOf(id); if(i>=0) state.savedP.splice(i,1); else state.savedP.push(id);
  persistSaved(); toast(i>=0?"Đã bỏ lưu thửa.":"Đã lưu thửa.");
}
function toggleSaveL(id){
  var i=state.savedL.indexOf(id); if(i>=0) state.savedL.splice(i,1); else state.savedL.push(id);
  persistSaved();
}

function railL1Active(id){
  return railIdForSvc(state.svc)===id;
}
function subNavActive(id){
  if (state.svc==="tra-cuu") return state.tool===id;
  if (state.svc==="tin-dang") return state.tinSub===id;
  if (state.svc==="kho") return state.khoSub===id;
  if (state.svc==="dvhc") return (state.dvhcSub||"bang")===id;
  if (state.svc==="vn2000") return (state.vnSub||"doi")===id;
  if (state.svc==="hoi-vien") return (state.hvSub||"ql")===id;
  if (state.svc==="phaply") return (state.plSub||"mot")===id;
  if (state.svc==="mien-phi" || state.svc==="doi-tuong") return (state.persona||"moi-gioi")===id;
  return false;
}
function renderSubNav(){
  var box=$("subNav"); if(!box) return;
  var key=state.svc;
  if (key==="doi-tuong") key="mien-phi";
  var items=(SUB_MENUS[key]||SUB_MENUS["tra-cuu"]).slice();
  if (state.svc==="kho" || state.svc==="dvhc" || state.svc==="vn2000") {
    items=[{id:"hub", label:"← Giá trị miễn phí"}].concat(items);
  }
  box.innerHTML=items.map(function(it){
    return '<button type="button" class="'+(subNavActive(it.id)?"on":"")+'" data-sub="'+it.id+'">'+esc(it.label)+'</button>';
  }).join("");
  box.querySelectorAll("[data-sub]").forEach(function(b){
    b.onclick=function(){ runSubNav(b.dataset.sub); };
  });
}
function renderRail(){
  var l1=$("railL1");
  if (!l1) return;
  var html='<div class="rail-zone">'+(state.railWide?"Dịch vụ trả phí":"Dịch vụ")+'</div>';
  MAIN_SVCS.forEach(function(it){
    if (it.zone==="free") {
      html+='<div class="rail-split" role="separator"><span>'+(state.railWide?"Giá trị miễn phí":"Miễn phí")+'</span></div>';
    }
    var lab=state.railWide?it.label:(it.short||it.label);
    html+='<button type="button" class="'+(railL1Active(it.id)?"on":"")+(it.zone==="free"?" free":"")+'" data-svc="'+it.id+'">'+
      (it.badge?'<span class="freebdg">'+esc(it.badge)+'</span>':'')+
      '<span class="icn">'+it.icn+'</span><span class="rail-lbl">'+esc(lab)+'<small>'+esc(it.sub)+'</small></span></button>';
  });
  l1.innerHTML=html;
  l1.querySelectorAll("[data-svc]").forEach(function(b){ b.onclick=function(){ openService(b.dataset.svc); }; });
  if ($("railToggle")) $("railToggle").setAttribute("aria-expanded", state.railWide?"true":"false");
  $("app").classList.toggle("rail-wide", !!state.railWide);
  renderSubNav();
  renderMapTools();
  syncEdgeTab();
}
function runRailL1(id){ openService(id); }
function runSubNav(id){
  if (id==="hub") { openService("mien-phi"); return; }
  if (state.svc==="tra-cuu") { setTool(id); return; }
  if (state.svc==="tin-dang") {
    state.tinSub=id;
    if (id==="tin") { listingCards(); }
    else if (id==="gia") { listingCards(); if ($("fPrice")) $("fPrice").focus(); toast("Chọn khoảng giá và diện tích trên thanh lọc."); }
    else if (id==="3d") { open3d(map.getCenter().lat>11?"dalat":"camau"); }
    else if (id==="saved") { renderSaved(); }
    renderRail();
    return;
  }
  if (state.svc==="kho") {
    state.khoSub=id;
    expandPanel();
    renderKho();
    if (id==="zalo") { var f=$("zaloForm"); if(f) f.scrollIntoView({block:"center"}); }
    else {
      if (state.khoNeed.indexOf(id)<0) state.khoNeed.push(id);
      renderKho();
    }
    renderRail();
    return;
  }
  if (state.svc==="dvhc") {
    state.dvhcSub=id;
    if (id==="bang" || id==="xa") openDvhcOverview();
    if (id==="m34") { state.mode34=true; $("mode34").classList.add("on"); $("mode63").classList.remove("on"); refresh(); }
    if (id==="m63") { state.mode34=false; $("mode63").classList.add("on"); $("mode34").classList.remove("on"); refresh(); }
    renderDvhcPanel();
    return;
  }
  if (state.svc==="vn2000") {
    state.vnSub=id;
    if (id==="doi") openVnConvert();
    if (id==="ocr") { $("ocrMask").classList.add("on"); syncFeatBar(); }
    if (id==="doc") { state.vnPick=true; hint("Bấm trên bản đồ để định vị đất từ Sổ đỏ."); syncFeatBar(); }
    renderVnPanel();
    return;
  }
  if (state.svc==="hoi-vien") {
    state.hvSub=id;
    if (id==="dk") $("hvMask").classList.add("on");
    renderHoiVienPanel();
    return;
  }
  if (state.svc==="phaply") {
    state.plSub=id;
    renderPhapLyPanel();
    return;
  }
  if (state.svc==="mien-phi" || state.svc==="doi-tuong") {
    state.persona=id;
    renderValueHub();
  }
}
function openService(id){
  expandPanel();
  if (id==="tra-cuu" || id==="bo-cong-cu") {
    state.svc="tra-cuu";
    state.tab="quy-hoach";
    if (state.lookupStep>=2 && state.selected) openParcel(parcelById(state.selected));
    else showLookupForm();
    return;
  }
  if (id==="tin-dang") { setTab("tin-dang"); return; }
  if (id==="kho") { setTab("kho"); return; }
  if (id==="dvhc") { state.svc="dvhc"; state.tab="quy-hoach"; renderDvhcPanel(); return; }
  if (id==="vn2000") { state.svc="vn2000"; state.tab="quy-hoach"; renderVnPanel(); return; }
  if (id==="hoi-vien") { state.svc="hoi-vien"; state.tab="quy-hoach"; renderHoiVienPanel(); return; }
  if (id==="phaply") { state.svc="phaply"; state.tab="quy-hoach"; renderPhapLyPanel(); return; }
  if (id==="mien-phi" || id==="doi-tuong") { state.svc="mien-phi"; state.tab="quy-hoach"; renderValueHub(); return; }
}
function renderDvhcPanel(){
  hideParcelCard();
  $("pTitle").textContent="Đổi địa chỉ sáp nhập 34↔63";
  $("pSub").textContent="Đổi địa chỉ Sổ đỏ cũ sang phường/xã và tỉnh mới";
  $("pBody").innerHTML='<div class="svcintro"><h3>Đổi địa chỉ sáp nhập 34↔63</h3>'+plainWhyHtml("dvhc")+
    '<button type="button" class="cta o" id="btnOpenDvhcPanel">Mở bảng đổi địa chỉ sáp nhập 34↔63</button></div>'+legalViewHtml("dvhc")+paidBridgeHtml();
  if ($("btnOpenDvhcPanel")) $("btnOpenDvhcPanel").onclick=function(){ openDvhcOverview(); };
  bindPaidBridge();
  setPanelOpen(true); renderRail(); syncChrome();
}
function renderVnPanel(){
  hideParcelCard();
  $("pTitle").textContent="Định vị đất từ Sổ đỏ";
  $("pSub").textContent="Đổi tọa độ Sổ đỏ sang vị trí thật để đi xem đất";
  $("pBody").innerHTML='<div class="svcintro"><h3>Định vị đất từ Sổ đỏ</h3>'+plainWhyHtml("vn")+
    '<button type="button" class="cta o" id="btnOpenVnPanel">Định vị đất từ Sổ đỏ</button>'+
    '<button type="button" class="cta" id="btnOpenOcrPanel">Quét Sổ đỏ</button></div>'+legalViewHtml("vn")+paidBridgeHtml();
  if ($("btnOpenVnPanel")) $("btnOpenVnPanel").onclick=function(){ openVnConvert(); };
  if ($("btnOpenOcrPanel")) $("btnOpenOcrPanel").onclick=function(){ $("ocrMask").classList.add("on"); syncFeatBar(); };
  bindPaidBridge();
  setPanelOpen(true); renderRail(); syncChrome();
}
function renderHoiVienPanel(){
  hideParcelCard();
  state.svc="hoi-vien";
  $("pTitle").textContent="Hội viên Gnhà";
  $("pSub").textContent="1.990.000 đ/năm · môi giới, ngân hàng, thẩm định giá";
  $("pBody").innerHTML='<div class="svcintro"><h3>Gói Hội viên Gnhà — 1.990.000 đ/năm</h3>'+
    '<p>Tiết kiệm cho Môi giới / Ngân hàng / Thẩm định giá tra nhiều lượt. Web nhà đất mang tên hội viên, gắn công cụ tra cứu, kho tin, thưởng giới thiệu 25% phí Hội viên.</p>'+
    '<p>Đến hết 31/12/2026: giá sáng lập 990.000 đ/năm đầu.</p>'+
    '<button type="button" class="cta o" data-open="hv">Mở quyền lợi Hội viên</button>'+
    '<a class="cta" href="./dich-vu-hoi-vien-moi-gioi.html">Xem trang Hội viên</a></div>';
  bindParcelActs(parcelById(state.selected)||parcelById("hcm-xh-38"));
  setPanelOpen(true); renderRail(); syncChrome();
}
function renderPhapLyPanel(){
  hideParcelCard();
  state.svc="phaply";
  $("pTitle").textContent="Dịch vụ Pháp lý";
  $("pSub").textContent="1.000.000 đ kiểm tra 1 thông tin · 3.000.000 đ trọn gói 6 thông tin";
  $("pBody").innerHTML='<div class="svcintro"><h3>Dịch vụ Pháp lý Gnhà</h3><p>Luật sư Gnhà rà hồ sơ trước khi đặt cọc. Chọn gói chuyên gia 1 thông tin hoặc trọn gói đủ 6 thông tin.</p></div>'+
    unlockGateHtml()+
    '<a class="cta n" href="./trang-chu-cu-nang-cap.html#dich-vu-phap-ly">Xem dịch vụ pháp lý</a>'+
    '<a class="cta o" href="./dich-vu-kiem-tra-bds-tron-goi.html">Đặt kiểm tra ngay</a>';
  bindParcelActs(parcelById(state.selected)||parcelById("hcm-xh-38"));
  setPanelOpen(true); renderRail(); syncChrome();
}
function personaById(id){
  return PERSONAS.filter(function(p){ return p.id===id; })[0] || PERSONAS[0];
}
function hubToolsFor(persona){
  var seen={}, out=[];
  (persona.tools||[]).concat(FREE_TOOLS).forEach(function(t){
    if (seen[t.id]) return;
    seen[t.id]=1;
    var base=FREE_TOOLS.filter(function(x){ return x.id===t.id; })[0];
    out.push(base?{id:t.id, title:base.title, benefit:base.benefit}:t);
  });
  return out;
}
function renderValueHub(){
  hideParcelCard();
  state.svc="mien-phi";
  state.tab="quy-hoach";
  var persona=personaById(state.persona||"moi-gioi");
  state.persona=persona.id;
  $("pTitle").textContent="Giá trị miễn phí";
  $("pSub").textContent="Kho bản đồ, định vị Sổ đỏ, áp ranh, đổi địa chỉ sáp nhập";
  $("pBody").innerHTML='<div class="hub">'+
    '<div class="hubhd"><span class="freebdg hubfree">Miễn phí</span><h2>Giá trị miễn phí</h2></div>'+
    '<p class="hublead">Chọn nhóm của anh/chị. Mỗi thẻ mở đúng công cụ miễn phí trên bản đồ.</p>'+
    '<div class="hubtabs" role="tablist">'+PERSONAS.map(function(p){
      return '<button type="button" class="'+(p.id===persona.id?"on":"")+'" data-persona="'+p.id+'">'+esc(p.title)+'</button>';
    }).join("")+'</div>'+
    '<div class="hubwelcome"><b>'+esc(persona.title)+'</b><p>'+esc(persona.lead)+'</p></div>'+
    '<ol class="hubsteps">'+persona.steps.map(function(s){ return '<li>'+esc(s)+'</li>'; }).join("")+'</ol>'+
    hubToolsFor(persona).map(function(t){
      return '<article class="hubcard"><b>'+esc(t.title)+'</b><p>'+esc(t.benefit)+'</p>'+(t.id==="vn"?'<p class="vnfoot">Ghi chú kỹ thuật cho kỹ sư đo vẽ: hệ tọa độ Sổ đỏ VN2000.</p>':"")+
        '<p class="cite">'+citeForTool(t.id)+'</p>'+
        '<button type="button" class="cta o" data-hubtool="'+t.id+'">Mở dùng ngay →</button></article>';
    }).join("")+
    '<div class="hubup"><b>Khi cần xác minh chính thức hoặc bảo vệ pháp lý</b>'+
      '<p>Mở 4 dịch vụ chính của Gnhà:</p>'+
      '<button type="button" class="cta o" data-paid="tra-cuu">Bộ công cụ · 99.000 đ/lượt</button>'+
      '<button type="button" class="cta" data-paid="tin-dang">Tin đăng BĐS</button>'+
      '<button type="button" class="cta n" data-paid="hoi-vien">Hội viên · 1.990.000 đ/năm</button>'+
      '<button type="button" class="cta o" data-paid="phaply">Dịch vụ Pháp lý · 1.000.000 đ / 3.000.000 đ</button>'+
    '</div>'+legalViewHtml("hub")+'</div>';
  $("pBody").querySelectorAll("[data-persona]").forEach(function(b){
    b.onclick=function(){ state.persona=b.dataset.persona; renderValueHub(); };
  });
  $("pBody").querySelectorAll("[data-hubtool]").forEach(function(b){
    b.onclick=function(){ activateHubTool(b.dataset.hubtool); };
  });
  $("pBody").querySelectorAll("[data-paid]").forEach(function(b){
    b.onclick=function(){ openService(b.dataset.paid); };
  });
  setPanelOpen(true); renderRail(); syncChrome();
}
function openLookupTool(tool){
  state.tool=tool||"qh";
  state.svc="tra-cuu";
  state.tab="quy-hoach";
  var p=parcelById(state.selected)||parcelById("hcm-xh-38");
  state.lookupStep=Math.max(state.lookupStep||1, 2);
  if (p){ flyParcel(p); openParcel(p); }
  else showLookupForm();
}
function flyKhoProvince(){
  state.layers.cover=true;
  renderCover();
  var p=PROVS.filter(function(x){return x.slug===state.khoProv;})[0];
  if (p) map.flyTo(p.ll, 13, {duration:.8});
  else flyProvByName(khoProvName());
}
function openKhoLive(need){
  state.khoNeed=need?[need]:["bd","qd","bg"];
  state.khoSub=need||"bd";
  state.svc="kho";
  setTab("kho");
  flyKhoProvince();
  loadDvhcXa().then(function(){ if (state.tab==="kho") renderKho(); }).catch(function(){});
  setTimeout(function(){ var f=$("zaloForm"); if(f) f.scrollIntoView({block:"center"}); }, 80);
}
function openVnLive(){
  openService("vn2000");
  openVnConvert();
  map.flyTo([10.7834,106.6886], 17, {duration:.7});
  setTimeout(function(){
    if ($("vnPasteSample")) $("vnPasteSample").click();
    if ($("vnDrawParcel")) $("vnDrawParcel").click();
  }, 40);
}
function openDvhcLive(){
  openService("dvhc");
  openDvhcOverview();
  loadDvhcXa().catch(function(){});
  flyKhoProvince();
}
function activateHubTool(id){
  if (id==="lookup6") { openLookupTool("all"); return; }
  if (id==="kho") { openKhoLive(); return; }
  if (id==="kho-qd") { openKhoLive("qd"); return; }
  if (id==="kho-bg") { openKhoLive("bg"); return; }
  if (id==="tin3d") { setTab("tin-dang"); open3d(map.getCenter().lat>11?"dalat":"camau"); return; }
  if (id==="dvhc" || id==="dvhc-xa") { openDvhcLive(); return; }
  if (id==="draw") { startDraw(); return; }
  if (id==="share") { var p=parcelById(state.selected)||parcelById("hcm-xh-38"); openShareCard(p.lat, p.lng, "quy-hoach"); return; }
  if (id==="gia") { openLookupTool("gia"); return; }
  if (id==="nc") { openLookupTool("nc"); return; }
  if (id==="tt16") { openLookupTool("qh"); return; }
  if (id==="report") {
    openLookupTool("qh");
    if (state.unlocked) openPdf(parcelById(state.selected)||parcelById("hcm-xh-38"));
    else toast("Mở khóa hoặc xem trước mẫu rồi tải báo cáo.");
    return;
  }
  if (id==="swipe") { if (!state.swipe) startSwipe(); syncFeatBar(); return; }
  if (id==="dem") { if (!state.demOn) startDem(); sampleDemRoute(); syncFeatBar(); return; }
  if (id==="vn") { openVnLive(); return; }
  if (id==="ocr") { $("ocrMask").classList.add("on"); $("ocrSteps").classList.remove("on"); syncFeatBar(); return; }
  if (id==="csvkml") { openVnLive(); return; }
  if (id==="do") { setMeasure(true); syncFeatBar(); return; }
  if (id==="xd") { openLookupTool("xd"); return; }
  if (id==="thue") { openLookupTool("thue"); return; }
  if (id==="goi6") { state.plSub="goi6"; openService("phaply"); return; }
}
function showDrawBridge(){
  expandPanel();
  if ($("pBody") && !$("pBody").querySelector("[data-plain-draw]")) {
    $("pBody").insertAdjacentHTML("afterbegin", '<div data-plain-draw="1"><b>Áp ranh Sổ đỏ kiểm tra đất</b>'+plainWhyHtml("draw")+'</div>');
  }
  if ($("pBody") && !$("pBody").querySelector("[data-paidbridge]")) {
    $("pBody").insertAdjacentHTML("beforeend", paidBridgeHtml());
    bindPaidBridge();
  }
}
function syncJourney(){
  document.querySelectorAll("#chipsQh [data-tool]").forEach(function(b){
    var on = b.dataset.tool===state.tool;
    b.classList.toggle("on", on);
    if (b.getAttribute("role")==="tab") b.setAttribute("aria-selected", on?"true":"false");
  });
  document.querySelectorAll("#chipsKho [data-kho]").forEach(function(b){
    b.classList.toggle("on", (state.khoNeed||[]).indexOf(b.dataset.kho)>=0);
  });
  renderRail();
}
function setTool(tool){
  if (!tool) return;
  state.tool=tool;
  state.svc="tra-cuu";
  syncJourney();
  if (state.lookupStep>=2 && state.selected) {
    var p=parcelById(state.selected);
    if (p) openParcel(p);
    return;
  }
  showLookupForm();
}
function openSvcDrawer(){ state.railMore=true; renderRail(); }
function closeSvcDrawer(){ state.railMore=false; renderRail(); }
function runSvc(svc){
  closeSvcDrawer();
  if (svc==="quy-hoach" || svc==="tin-dang" || svc==="kho") { setTab(svc); return; }
  if (svc==="ocr") { $("ocrMask").classList.add("on"); $("ocrSteps").classList.remove("on"); $("ocrCard").classList.remove("on"); $("ocrPrev").style.display="none"; syncFeatBar(); return; }
  if (svc==="vn2000") { openVnConvert(); return; }
  if (svc==="wiz") { openWiz(); syncFeatBar(); return; }
  if (svc==="hv") { $("hvMask").classList.add("on"); return; }
  if (svc==="saved") { renderSaved(); }
}
function syncChrome(){
  document.querySelectorAll("[data-tab]").forEach(function(b){ b.classList.toggle("on", b.dataset.tab===state.tab); });
  if ($("chipsQh")) $("chipsQh").style.display = "none";
  $("chipsTin").style.display = state.tab==="tin-dang" ? "flex" : "none";
  if ($("chipsKho")) $("chipsKho").style.display = "none";
  syncJourney();
  var url=new URL(location.href);
  url.searchParams.set("tab", state.tab);
  if (state.tab==="quy-hoach" && state.tool && state.tool!=="qh") url.searchParams.set("tool", state.tool); else url.searchParams.delete("tool");
  if (state.province) url.searchParams.set("province", state.province); else url.searchParams.delete("province");
  if (state.ward) url.searchParams.set("ward", state.ward); else url.searchParams.delete("ward");
  history.replaceState(null, "", url.pathname + "?" + url.searchParams.toString());
}
function setTab(tab){
  if (tab!==state.tab) pushHist();
  var nested = skipHist;
  skipHist = true;
  state.tab=tab;
  if (tab==="tin-dang") { state.svc="tin-dang"; state.layers.tin=true; if ($("lyTin")) $("lyTin").checked=true; }
  else if (tab==="kho") state.svc="kho";
  else if (state.svc!=="dvhc" && state.svc!=="vn2000" && state.svc!=="phaply" && state.svc!=="hoi-vien" && state.svc!=="doi-tuong" && state.svc!=="mien-phi") state.svc="tra-cuu";
  syncChrome();
  if (tab==="quy-hoach") {
    if (state.svc==="dvhc") renderDvhcPanel();
    else if (state.svc==="vn2000") renderVnPanel();
    else if (state.svc==="hoi-vien") renderHoiVienPanel();
    else if (state.svc==="phaply") renderPhapLyPanel();
    else if (state.svc==="doi-tuong" || state.svc==="mien-phi") renderValueHub();
    else if (state.lookupStep>=2 && state.selected) {
      var p0=parcelById(state.selected);
      if (p0) openParcel(p0);
      else showLookupForm();
    } else showLookupForm();
  } else if (tab==="tin-dang") {
    if (state.listing) openListing(listingById(state.listing));
    else listingCards();
  } else {
    renderKho();
    highlightWardByName(state.khoWard || "Xuân Hoà");
  }
  setPanelOpen(true);
  skipHist = nested;
  refresh();
  renderRecent();
  renderMapTools();
  setTimeout(function(){ map.invalidateSize(); }, 80);
}

function openPdf(p){
  $("pdfBody").innerHTML='<p style="margin:0 0 8px;font-weight:800">Gnhà · Báo cáo thông tin quy hoạch (mẫu)</p>'+
    '<p>Tờ '+p.to+' / Thửa '+p.thua+' · '+fmt(p.m2,1)+' m²</p><p>'+esc(p.addr2)+'</p><p>'+esc(p.addr3)+'</p>'+
    '<p>'+p.odt+'% ODT · '+p.lo+'% lộ giới · '+esc(p.qd)+'</p>'+
    '<p style="color:#64748B;font-size:13px">Bản xem trước giao diện. Tệp báo cáo thật sẽ gắn dữ liệu kho khi lên production.</p>'+
    '<button type="button" class="cta o" id="pdfOk">Đã xem bản mẫu</button>';
  $("pdfMask").classList.add("on");
  $("pdfOk").onclick=function(){ $("pdfMask").classList.remove("on"); toast("Đã mở bản xem trước Báo cáo TTQH."); };
}

function runOcr(sample){
  $("ocrSteps").classList.add("on");
  var ktt = sample==="dalat" ? "107°30'" : "104°30'";
  $("ocrKtt").textContent = "Đổi góc ranh Sổ đỏ (kinh tuyến "+ktt+") sang vị trí thật";
  var steps=[].slice.call($("ocrSteps").children);
  steps.forEach(function(s){ s.classList.remove("on","done"); });
  var i=0;
  (function tick(){
    if (i>0) steps[i-1].classList.replace("on","done");
    if (i<steps.length){ steps[i].classList.add("on"); i++; setTimeout(tick, 375); }
    else {
      var p=parcelById(sample==="dalat"?"dl-21":"cm-45");
      $("ocrMask").classList.remove("on");
      syncFeatBar();
      $("q").value="Tờ "+p.to+" / Thửa "+p.thua;
      setTab("quy-hoach");
      state.tier=3; refresh();
      map.flyTo([p.lat,p.lng], 18, {duration:1});
      setTimeout(function(){ openParcel(p); }, 1100);
    }
  })();
}

var wizStep=1, wizParcel=null;
function openWiz(p){
  wizParcel=p|| (state.selected?parcelById(state.selected):null);
  wizStep=1; renderWiz(); $("wizMask").classList.add("on");
}
function renderWiz(){
  $("wizSteps").innerHTML='<span class="'+(wizStep===1?"on":"")+'">1. Thông tin</span><span class="'+(wizStep===2?"on":"")+'">2. Dựng mô hình</span><span class="'+(wizStep===3?"on":"")+'">3. Đăng tin</span>';
  if (wizStep===1) {
    $("wizBody").innerHTML='<div class="field"><label>Địa chỉ / thửa</label><input id="wAddr" value="'+(wizParcel?esc(wizParcel.addr2+" · Tờ "+wizParcel.to+" / Thửa "+wizParcel.thua):"")+'"></div>'+
      '<div class="field"><label>Giá rao (tỷ)</label><input id="wPrice" value="12,8"></div>'+
      '<div class="field"><label>Mô tả ngắn</label><textarea id="wDesc">Nhà phố chính chủ, xem sổ và quy hoạch trên Gnhà.</textarea></div>'+
      '<button type="button" class="cta o" id="wNext">Tiếp: tự dựng mô hình</button>';
  } else if (wizStep===2) {
    $("wizBody").innerHTML='<p>Gnhà tự dựng khối nhà trên nền đất của thửa. Anh/chị xem trước rồi mới đăng.</p>'+
      '<button type="button" class="cta n" id="w3d">⛰️ Xem mô hình thửa tự động</button>'+
      '<button type="button" class="cta o" id="wNext">Tiếp: xác nhận đăng tin</button>';
    $("w3d").onclick=function(){ open3d(wizParcel && wizParcel.area==="dalat"?"dalat":"camau"); };
  } else {
    $("wizBody").innerHTML='<p>Tin mẫu sẽ hiện trên Bản đồ tin đăng BĐS. Đây là giao diện minh họa, chưa gửi lên máy chủ.</p>'+
      '<button type="button" class="cta o" id="wDone">Hoàn tất đăng tin mô hình</button>';
    $("wDone").onclick=function(){ $("wizMask").classList.remove("on"); setTab("tin-dang"); toast("Đã tạo tin mô hình mẫu trên bản đồ."); };
  }
  var n=$("wNext"); if(n) n.onclick=function(){ wizStep++; renderWiz(); };
}

/* 3D */
var tcan=$("tcan"), pcan=$("pcan");
var tstate={scene:"dalat", yaw:0.7, pitch:0.85, exag:1.6, contour:true, parcel:true, house:true, heightCap:false, feng:false, drag:null};
function heightFn(scene,x,y){
  if (scene==="dalat") return 0.20 + 0.42*Math.sin(x*4.6)*Math.cos(y*3.1) + 0.26*Math.sin(x*6.8 + y*2.4) + 0.12*Math.cos(y*7.2);
  return 0.08 + 0.07*Math.sin(x*5.1)*Math.cos(y*4.2) + 0.04*Math.sin((x-y)*8.4);
}
function draw3d(){
  var dpr=Math.min(window.devicePixelRatio||1,2), w=tcan.clientWidth, h=tcan.clientHeight;
  tcan.width=w*dpr; tcan.height=h*dpr;
  var ctx=tcan.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  var N=36, cells=[], j,i;
  for(j=0;j<N;j++) for(i=0;i<N;i++) cells.push({i:i,j:j,x:i/(N-1)-0.5,y:j/(N-1)-0.5,z:heightFn(tstate.scene,i/(N-1),j/(N-1))*tstate.exag});
  var cy=Math.cos(tstate.yaw), sy=Math.sin(tstate.yaw), cp=Math.cos(tstate.pitch), sp=Math.sin(tstate.pitch);
  function proj(x,y,z){ var X=x*cy-y*sy, Y=x*sy+y*cy, Y2=Y*cp-z*sp, s=Math.min(w,h)*0.78; return [w/2+X*s, h*0.52+Y2*s]; }
  var faces=[];
  for(j=0;j<N-1;j++) for(i=0;i<N-1;i++){
    var a=cells[j*N+i], b=cells[j*N+i+1], c=cells[(j+1)*N+i+1], d=cells[(j+1)*N+i];
    faces.push({pts:[a,b,c,d], z:(a.z+b.z+c.z+d.z)/4, depth:(a.x+b.x)*sy+(a.y+b.y)*cy});
  }
  faces.sort(function(p,q){ return p.depth-q.depth; });
  faces.forEach(function(f){
    var elev=f.z/tstate.exag, col=tstate.scene==="dalat"?(elev>0.55?"#A3E635":elev>0.35?"#65A30D":"#3F6212"):(elev>0.12?"#86EFAC":"#38BDF8");
    ctx.beginPath(); f.pts.forEach(function(p,idx){ var XY=proj(p.x,p.y,p.z); idx?ctx.lineTo(XY[0],XY[1]):ctx.moveTo(XY[0],XY[1]); });
    ctx.closePath(); ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle="rgba(15,23,42,.18)"; ctx.stroke();
  });
  if (tstate.parcel){
    var ring=[[-0.12,-0.08],[-0.12,0.10],[0.10,0.10],[0.10,-0.08],[-0.12,-0.08]];
    ctx.beginPath(); ring.forEach(function(p,idx){ var z=heightFn(tstate.scene,p[0]+0.5,p[1]+0.5)*tstate.exag+0.02; var XY=proj(p[0],p[1],z); idx?ctx.lineTo(XY[0],XY[1]):ctx.moveTo(XY[0],XY[1]); });
    ctx.strokeStyle="#EA580C"; ctx.lineWidth=3; ctx.stroke();
  }
  if (tstate.heightCap){
    var hz=heightFn(tstate.scene,0.5,0.5)*tstate.exag + (tstate.scene==="dalat"?0.28:0.18);
    var cap=[[-0.16,-0.12],[0.16,-0.12],[0.16,0.12],[-0.16,0.12]];
    ctx.beginPath(); cap.forEach(function(pt,idx){ var XY=proj(pt[0],pt[1],hz); idx?ctx.lineTo(XY[0],XY[1]):ctx.moveTo(XY[0],XY[1]); });
    ctx.closePath(); ctx.fillStyle="rgba(253,109,65,.22)"; ctx.fill(); ctx.strokeStyle="#FD6D41"; ctx.lineWidth=2; ctx.stroke();
  }
  if (tstate.house){
    var z0=heightFn(tstate.scene,0.5,0.5)*tstate.exag, hh=tstate.scene==="dalat"?0.15:0.09;
    var base=[[-0.038,-0.028],[0.038,-0.028],[0.038,0.028],[-0.038,0.028]];
    ctx.strokeStyle="#EA580C"; ctx.lineWidth=1.4;
    for(i=0;i<4;i++){
      var p=base[i], q=base[(i+1)%4];
      var A=proj(p[0],p[1],z0), B=proj(q[0],q[1],z0), C=proj(q[0],q[1],z0+hh), D=proj(p[0],p[1],z0+hh);
      ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.lineTo(C[0],C[1]); ctx.lineTo(D[0],D[1]); ctx.closePath();
      ctx.fillStyle=i%2?"#FB923C":"#FDBA74"; ctx.fill(); ctx.stroke();
    }
  }
  var pw=pcan.clientWidth, ph=pcan.clientHeight;
  pcan.width=pw*dpr; pcan.height=ph*dpr;
  var pctx=pcan.getContext("2d"); pctx.setTransform(dpr,0,0,dpr,0,0); pctx.clearRect(0,0,pw,ph);
  var samples=[], zmin=Infinity, zmax=-Infinity;
  for(i=0;i<pw;i++){ var s=heightFn(tstate.scene,i/(pw-1),0.38); samples.push(s); if(s<zmin)zmin=s; if(s>zmax)zmax=s; }
  var zspan=Math.max(0.04,zmax-zmin);
  pctx.beginPath();
  for(i=0;i<pw;i++){ var Y=ph-8-((samples[i]-zmin)/zspan)*(ph-18); i?pctx.lineTo(i,Y):pctx.moveTo(i,Y); }
  pctx.strokeStyle="#FDBA74"; pctx.lineWidth=2; pctx.stroke();
}
function open3d(scene){
  tstate.scene=scene||"dalat";
  document.querySelectorAll("[data-scene]").forEach(function(b){ b.classList.toggle("on", b.dataset.scene===tstate.scene); });
  $("terrain").classList.add("on");
  requestAnimationFrame(draw3d);
  syncFeatBar();
}

function renderSugg(val){
  var v=(val||"").trim().toLowerCase();
  var list=!v?SEARCH.slice(0,6):SEARCH.filter(function(s){ return s.q.toLowerCase().indexOf(v)>=0 || s.keys.some(function(k){ return k.indexOf(v)>=0 || v.indexOf(k)>=0; }); });
  $("sugg").innerHTML=list.map(function(s){ return '<button type="button" data-i="'+SEARCH.indexOf(s)+'"><b>'+esc(s.q)+'</b><span>'+esc(s.note||"Nhảy tới vị trí mẫu")+"</span></button>"; }).join("") || '<button type="button"><b>Không thấy mẫu khớp</b><span>Thử: Xuân Hoà, Cà Mau mới, Đà Lạt</span></button>';
  $("sugg").classList.add("on");
}

var swipeMap=null, swipeBase=null, swipeQh=null, swipeRatio=0.5, swipeDrag=false;
var VN_SAMPLE = "1192520.537, 602577.944\n1192520.558, 602584.945\n1192530.495, 602584.915\n1192530.473, 602577.914";
var vnState = { mode:"vn2wgs", zone:3, prov:"TP. Hồ Chí Minh", ktt:"105°45'", q:"" };

function closeVnConvert(){
  if ($("vnMask")) $("vnMask").classList.remove("on");
}
function vnProvinceOptions(){
  var olds=(window.GNHA_DVHC_63||[]).map(function(p){
    return {name:p.ten, ktt:p.kinhTuyenTruc, group:"63 tỉnh cũ"};
  });
  var news=(window.GNHA_DVHC_34||[]).map(function(p){
    var first=String(p.truocSapNhap||"").split(",")[0].replace(/^\s+|\s+$/g,"");
    if (fold(p.truocSapNhap)==="khong sap nhap") first=p.ten;
    var rec=(window.GNHA_DVHC_63||[]).filter(function(o){ return dvhcFold(o.ten)===dvhcFold(first) || dvhcFold(o.ten)===dvhcFold(p.ten); })[0];
    return {name:p.ten+" (mới)", ktt: rec?rec.kinhTuyenTruc:"105°00'", group:"34 tỉnh mới"};
  });
  return olds.concat(news);
}
function vnCurrentLon0(){
  if (vnState.zone===6) return window.GnhaVn2000.zone6Lon0(map.getCenter().lng);
  return window.GnhaVn2000.parseKtt(vnState.ktt);
}
function renderVnConvert(){
  var body=$("vnBody"); if(!body || !window.GnhaVn2000) return;
  var opts=vnProvinceOptions().filter(function(p){
    if (!vnState.q) return true;
    return fold(p.name).indexOf(fold(vnState.q))>=0 || fold(p.ktt).indexOf(fold(vnState.q))>=0;
  });
  body.innerHTML=
    plainWhyHtml("vn")+'<p class="vn-note">X là hướng Bắc, Y là hướng Đông trên Sổ đỏ.</p>'+
    '<div class="vn-grid">'+
      '<label class="field"><span>Chiều chuyển</span><select id="vnMode"><option value="vn2wgs"'+(vnState.mode==="vn2wgs"?" selected":"")+'>Sổ đỏ → vị trí thật</option><option value="wgs2vn"'+(vnState.mode==="wgs2vn"?" selected":"")+'>Vị trí thật → Sổ đỏ</option></select></label>'+
      '<label class="field"><span>Cách đo theo tỉnh</span><select id="vnZone"><option value="3"'+(vnState.zone===3?" selected":"")+'>Đo hẹp 3°</option><option value="6"'+(vnState.zone===6?" selected":"")+'>Đo rộng 6°</option></select></label>'+
    '</div>'+
    '<label class="field"><span>Tìm tỉnh / hướng đo</span><input id="vnProvQ" value="'+esc(vnState.q)+'" placeholder="Gõ tên tỉnh, ví dụ Bình Thuận"></label>'+
    '<label class="field"><span>Tỉnh đang dùng hướng đo</span><select id="vnProv">'+
      opts.map(function(p){ return '<option value="'+esc(p.name)+'" data-ktt="'+esc(p.ktt)+'"'+(p.name===vnState.prov?" selected":"")+'>'+esc(p.name)+' · hướng đo '+esc(p.ktt)+'</option>'; }).join("")+
    '</select></label>'+
    '<p class="vn-note" id="vnKttNow">Hướng đo đang dùng: '+esc(vnState.zone===6?(vnCurrentLon0()===105?"105°00'":"111°00'"):vnState.ktt)+' · cách đo '+vnState.zone+'°</p>'+
    '<div class="vn-grid">'+
      '<label class="field"><span>Một điểm · X hoặc vĩ độ</span><input id="vnA" placeholder="X trên Sổ đỏ hoặc vĩ độ"></label>'+
      '<label class="field"><span>Một điểm · Y hoặc kinh độ</span><input id="vnB" placeholder="Y trên Sổ đỏ hoặc kinh độ"></label>'+
    '</div>'+
    '<button type="button" class="cta" id="vnOne">Chuyển một điểm</button>'+
    '<button type="button" class="cta n" id="vnPin">Ghim lên bản đồ</button>'+
    '<div class="vn-out" id="vnOut">Kết quả hiện ở đây.</div>'+
    '<label class="field"><span>Dán bảng góc ranh Sổ đỏ (mỗi dòng X, Y)</span><textarea id="vnBatch" placeholder="1192520.537, 602577.944"></textarea></label>'+
    '<button type="button" class="cta" id="vnPasteSample">Dán tọa độ mẫu Sổ đỏ</button>'+
    '<button type="button" class="cta o" id="vnDrawParcel">Áp ranh Sổ đỏ lên bản đồ Gnhà</button>'+
    '<div id="vnParcelBox"></div>'+
    legalViewHtml("vn")+
    paidBridgeHtml()+
    '<p class="ptsrc">Nguồn tham chiếu: Nghị quyết sáp nhập địa chỉ 2025 · TT16/2025/TT-BXD · Hệ tọa độ Sổ đỏ theo chuẩn Bộ TN&amp;MT</p>';
  $("vnMode").onchange=function(){ vnState.mode=this.value; };
  $("vnZone").onchange=function(){ vnState.zone=+this.value; renderVnConvert(); };
  $("vnProvQ").oninput=function(){ vnState.q=this.value; renderVnConvert(); var again=$("vnProvQ"); if(again){ again.focus(); again.setSelectionRange(again.value.length, again.value.length); } };
  $("vnProv").onchange=function(){
    vnState.prov=this.value;
    var opt=this.options[this.selectedIndex];
    vnState.ktt=opt && opt.getAttribute("data-ktt") || vnState.ktt;
    if ($("vnKttNow")) $("vnKttNow").textContent="Hướng đo đang dùng: "+(vnState.zone===6?(vnCurrentLon0()===105?"105°00'":"111°00'"):vnState.ktt)+" · cách đo "+vnState.zone+"°";
  };
  $("vnOne").onclick=convertVnOne;
  $("vnPin").onclick=pinVnPoint;
  $("vnPasteSample").onclick=function(){
    vnState.prov="TP. Hồ Chí Minh"; vnState.ktt="105°45'"; vnState.zone=3; vnState.mode="vn2wgs";
    renderVnConvert();
    if ($("vnBatch")) $("vnBatch").value=VN_SAMPLE;
    toast("Đã dán 4 góc mẫu Sổ đỏ TP.HCM.");
  };
  $("vnDrawParcel").onclick=convertAndDrawParcel;
  bindPaidBridge();
}
function openVnConvert(){
  if (!$("vnMask")) return;
  $("vnMask").classList.add("on");
  renderVnConvert();
  syncFeatBar();
}
function convertVnOne(){
  var a=parseFloat(String(($("vnA")&&$("vnA").value)||"").replace(",", "."));
  var b=parseFloat(String(($("vnB")&&$("vnB").value)||"").replace(",", "."));
  if (!isFinite(a) || !isFinite(b)) { toast("Nhập đủ hai số tọa độ."); return null; }
  var lon0=vnCurrentLon0(), out=$("vnOut");
  if (vnState.mode==="wgs2vn") {
    var xy=window.GnhaVn2000.wgs84ToVn2000(a,b,lon0,vnState.zone);
    if (out) out.innerHTML="Sổ đỏ X "+fmt(xy.x,3)+" · Y "+fmt(xy.y,3)+"<br>Vị trí thật "+a.toFixed(6)+", "+b.toFixed(6);
    return {lat:a, lng:b, x:xy.x, y:xy.y};
  }
  var ll=window.GnhaVn2000.vn2000ToWgs84(a,b,lon0,vnState.zone);
  if (out) out.innerHTML="Vị trí thật "+ll.lat.toFixed(6)+", "+ll.lng.toFixed(6)+"<br>Sổ đỏ X "+fmt(a,3)+" · Y "+fmt(b,3);
  return {lat:ll.lat, lng:ll.lng, x:a, y:b};
}
function pinVnPoint(){
  var p=convertVnOne(); if(!p) return;
  state.tier=3; map.flyTo([p.lat,p.lng], 18, {duration:.8});
  L.circleMarker([p.lat,p.lng],{radius:8,color:"#EA580C",weight:2,fillColor:"#FDBA74",fillOpacity:.9}).addTo(gUser);
  toast("Đã ghim điểm lên bản đồ Gnhà.");
}
function downloadText(name, text, mime){
  var blob=new Blob([text], {type:mime||"text/plain"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
}
function convertAndDrawParcel(){
  var rows=window.GnhaVn2000.parseXyLines(($("vnBatch")&&$("vnBatch").value)||"");
  if (rows.length<3) { toast("Cần ít nhất 3 góc ranh X, Y."); return; }
  var lon0=vnCurrentLon0();
  var pts=rows.map(function(r){
    var ll=window.GnhaVn2000.vn2000ToWgs84(r.x, r.y, lon0, vnState.zone);
    return {x:r.x, y:r.y, lat:ll.lat, lng:ll.lng};
  });
  var area=window.GnhaVn2000.ringAreaM2(pts);
  var peri=window.GnhaVn2000.ringPerimeterM(pts);
  state.vnParcel={pts:pts, area:area, peri:peri, lon0:lon0, zone:vnState.zone};
  gUser.clearLayers();
  L.polygon(pts.map(function(p){ return [p.lat,p.lng]; }), {color:"#EA580C", weight:3, fillColor:"#FDBA74", fillOpacity:.35}).addTo(gUser);
  var bounds=L.latLngBounds(pts.map(function(p){ return [p.lat,p.lng]; }));
  state.tier=3; map.fitBounds(bounds.pad(0.8), {maxZoom:19});
  var box=$("vnParcelBox");
  if (box) {
    box.innerHTML='<div class="vn-out"><b>Thửa đã áp ranh trên bản đồ Gnhà</b><br>Diện tích '+fmt(area,1)+' m² · Chu vi '+fmt(peri,1)+' m<br>Tọa độ bản đồ góc 1: '+pts[0].lat.toFixed(5)+', '+pts[0].lng.toFixed(5)+'</div>'+
      '<table class="vn-table"><thead><tr><th>#</th><th>X</th><th>Y</th><th>Vĩ độ</th><th>Kinh độ</th></tr></thead><tbody>'+
      pts.map(function(p,i){ return '<tr><td>'+(i+1)+'</td><td>'+fmt(p.x,3)+'</td><td>'+fmt(p.y,3)+'</td><td>'+p.lat.toFixed(6)+'</td><td>'+p.lng.toFixed(6)+'</td></tr>'; }).join("")+
      '</tbody></table>'+
      '<button type="button" class="cta" id="vnCsv">Tải bảng góc ranh</button>'+
      '<button type="button" class="cta" id="vnKml">Tải tệp ranh</button>'+
      '<button type="button" class="cta o" id="vnUnlock">Mở khóa báo cáo quy hoạch &amp; Định giá thửa này · 99.000đ/lượt</button>'+
      '<a class="cta n" href="./dich-vu-kiem-tra-bds-tron-goi.html">Nhờ Luật sư Gnhà kiểm tra sổ</a>'+
      legalViewHtml("vn");
    $("vnCsv").onclick=function(){
      var csv="stt,x_so_do,y_so_do,vi_do,kinh_do\n"+pts.map(function(p,i){ return (i+1)+","+p.x.toFixed(3)+","+p.y.toFixed(3)+","+p.lat.toFixed(7)+","+p.lng.toFixed(7); }).join("\n");
      downloadText("gnha-thua-so-do.csv", csv, "text/csv");
    };
    $("vnKml").onclick=function(){
      var coords=pts.concat([pts[0]]).map(function(p){ return p.lng.toFixed(7)+","+p.lat.toFixed(7)+",0"; }).join(" ");
      var kml='<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Thửa Gnhà</name><Placemark><name>Ranh thửa Sổ đỏ</name><Polygon><outerBoundaryIs><LinearRing><coordinates>'+coords+'</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark></Document></kml>';
      downloadText("gnha-thua-so-do.kml", kml, "application/vnd.google-earth.kml+xml");
    };
    $("vnUnlock").onclick=function(){
      closeVnConvert();
      setTab("quy-hoach");
      var near=nearestParcel();
      if (near) openParcel(near);
      toast("Mở báo cáo TTQH mẫu cho khu vực thửa vừa vẽ.");
    };
  }
  toast("Đã áp ranh Sổ đỏ lên bản đồ Gnhà.");
}

function syncSwipeClip(){
  var clip=$("swipeClip"), handle=$("swipeHandle");
  if (!clip || !handle) return;
  var pct=Math.round(swipeRatio*1000)/10;
  clip.style.clipPath="inset(0 0 0 "+pct+"%)";
  handle.style.left=pct+"%";
}
function ensureSwipeMap(){
  if (swipeMap || !$("mapSwipe")) return;
  swipeMap=L.map("mapSwipe", {zoomControl:false, attributionControl:false, minZoom:5, maxZoom:MAP_MAX_ZOOM, dragging:false, scrollWheelZoom:false, doubleClickZoom:false, boxZoom:false, keyboard:false, tap:false});
  swipeBase=bindTileFallback(L.tileLayer("https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:MAP_MAX_NATIVE_ZOOM, errorTileUrl:TILE_FALLBACK}));
  swipeBase.addTo(swipeMap);
  bindTileFallback(L.tileLayer("https://tiles.gnha.vn/services/cover/tiles/79/{z}/{x}/{y}.png", {maxZoom:MAP_MAX_ZOOM, maxNativeZoom:MAP_MAX_NATIVE_ZOOM, opacity:0.72, errorTileUrl:TILE_FALLBACK})).addTo(swipeMap);
  swipeQh=L.layerGroup().addTo(swipeMap);
}
function paintSwipeQh(){
  if (!swipeQh) return;
  swipeQh.clearLayers();
  PARCELS.forEach(function(p){
    L.polygon(p.poly,{color:"#0F2744", weight:1, fillColor:"#EA580C", fillOpacity:.12}).addTo(swipeQh);
  });
}
function syncSwipeView(){
  if (!swipeMap) return;
  swipeMap.setView(map.getCenter(), map.getZoom(), {animate:false});
  swipeMap.invalidateSize();
}
function startSwipe(){
  if (state.demOn) stopDem();
  if (state.drawing) stopDraw();
  state.swipeCoverWasOn = state.layers.cover!==false;
  state.layers.cover=false;
  renderCover();
  if (nen!=="google") setNen("google");
  state.swipe=true;
  ensureSwipeMap();
  paintSwipeQh();
  if ($("swipeBox")) $("swipeBox").hidden=false;
  swipeRatio=0.5;
  syncSwipeClip();
  var p=parcelById(state.selected)||parcelById("hcm-xh-38");
  if (p) map.flyTo([p.lat,p.lng], 17, {duration:.6});
  setTimeout(syncSwipeView, 40);
  hint(PLAIN.swipe.why);
  syncFeatBar();
}
function stopSwipe(){
  state.swipe=false;
  if ($("swipeBox")) $("swipeBox").hidden=true;
  if (state.swipeCoverWasOn) { state.layers.cover=true; renderCover(); }
  hint("");
}
function bindSwipeHandle(){
  var handle=$("swipeHandle"), wrap=$("map") && $("map").parentNode;
  if (!handle || !wrap) return;
  function moveTo(clientX){
    var rect=wrap.getBoundingClientRect();
    swipeRatio=Math.max(0.08, Math.min(0.92, (clientX-rect.left)/rect.width));
    syncSwipeClip();
  }
  handle.addEventListener("pointerdown", function(e){
    swipeDrag=true; handle.setPointerCapture(e.pointerId); moveTo(e.clientX);
  });
  handle.addEventListener("pointermove", function(e){ if (swipeDrag) moveTo(e.clientX); });
  handle.addEventListener("pointerup", function(){ swipeDrag=false; });
  handle.addEventListener("pointercancel", function(){ swipeDrag=false; });
}

function stopDem(){
  state.demOn=false; state.demPts=[];
  if ($("demProf")) $("demProf").hidden=true;
  gDraw.clearLayers();
  hint("");
}
function startDem(){
  if (state.swipe) stopSwipe();
  if (state.measuring) stopMeasure();
  if (state.zoning) stopZone();
  if (state.drawing) stopDraw();
  state.demOn=true; state.demPts=[];
  hint(PLAIN.dem.why+" Bấm từ 2 điểm trên bản đồ, hoặc chọn Tuyến mẫu qua thửa.");
  toast("Độ cao nền & ngập úng đang bật. Bấm các điểm trên bản đồ.");
  renderDemProfile();
  syncFeatBar();
}
function sampleDemRoute(){
  var p=state.selected?parcelById(state.selected):parcelById("hcm-xh-45");
  if (!p) return;
  state.demPts=[
    L.latLng(p.poly[0][0], p.poly[0][1]),
    L.latLng(p.lat, p.lng),
    L.latLng(p.poly[2][0], p.poly[2][1])
  ];
  map.flyTo([p.lat,p.lng], 18, {duration:.7});
  renderDemProfile();
}
function renderDemProfile(){
  var box=$("demProf"), svgBox=$("demSvg"), stat=$("demStat");
  if (!box || !svgBox) return;
  box.hidden=false;
  gDraw.clearLayers();
  if (state.demPts.length) {
    L.polyline(state.demPts,{color:"#EA580C", weight:3}).addTo(gDraw);
    state.demPts.forEach(function(ll){ L.circleMarker(ll,{radius:5,color:"#0F2744",fillColor:"#fff",fillOpacity:1,weight:2}).addTo(gDraw); });
  }
  if ($("demLegal")) $("demLegal").innerHTML=legalViewHtml("dem");
  if (state.demPts.length<2) {
    svgBox.innerHTML='<p class="vn-note">Bấm ít nhất 2 điểm, hoặc chọn Tuyến mẫu qua thửa.</p><button type="button" class="cta o" id="demSample">Tuyến mẫu qua thửa</button>';
    if (stat) stat.innerHTML="";
    if ($("demSample")) $("demSample").onclick=sampleDemRoute;
    return;
  }
  var samples=[], dist=0, i, prev=state.demPts[0];
  samples.push({d:0, z:demAt(prev.lat, prev.lng)});
  for (i=1;i<state.demPts.length;i++){
    var a=state.demPts[i-1], b=state.demPts[i];
    var seg=window.GnhaVn2000.haversineM(a,b);
    var steps=Math.max(8, Math.round(seg/4));
    for (var s=1;s<=steps;s++){
      var t=s/steps;
      var lat=a.lat+(b.lat-a.lat)*t, lng=a.lng+(b.lng-a.lng)*t;
      samples.push({d:dist+seg*t, z:demAt(lat,lng)});
    }
    dist+=seg;
  }
  var zs=samples.map(function(p){return p.z;});
  var zmin=Math.min.apply(null,zs), zmax=Math.max.apply(null,zs);
  var span=Math.max(0.4, zmax-zmin);
  var w=640, h=132, pad=18;
  var path=samples.map(function(p,idx){
    var x=pad+(p.d/(dist||1))*(w-pad*2);
    var y=h-pad-((p.z-zmin)/span)*(h-pad*2);
    return (idx?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);
  }).join(" ");
  svgBox.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-label="Biểu đồ độ cao nền">'+
    '<rect width="'+w+'" height="'+h+'" fill="#FFF7F1"/>'+
    '<path d="'+path+'" fill="none" stroke="#EA580C" stroke-width="3"/>'+
    '<text x="'+pad+'" y="14" fill="#0F2744" font-size="11" font-weight="700">0 m</text>'+
    '<text x="'+(w-pad-48)+'" y="14" fill="#0F2744" font-size="11" font-weight="700">'+fmt(dist,0)+' m</text>'+
    '</svg><button type="button" class="cta" id="demSample">Tuyến mẫu qua thửa</button>';
  var slope=dist? ((zmax-zmin)/dist*100) : 0;
  if (stat) stat.innerHTML='<span>Dài '+fmt(dist,1)+' m</span><span>Thấp '+fmt(zmin,1)+' m</span><span>Cao '+fmt(zmax,1)+' m</span><span>Dốc '+fmt(slope,1)+'%</span>';
  if ($("demSample")) $("demSample").onclick=sampleDemRoute;
}

function shareUrl(lat, lng, tab){
  var url=new URL(location.href);
  url.searchParams.set("tab", tab || state.tab || "quy-hoach");
  url.searchParams.set("lat", Number(lat).toFixed(5));
  url.searchParams.set("lng", Number(lng).toFixed(5));
  return url.pathname.split("/").pop() + "?" + url.searchParams.toString();
}
function closeShareCard(){
  if ($("shareMask")) $("shareMask").classList.remove("on");
}
function openShareCard(lat, lng, tab){
  if (lat==null || lng==null) {
    var c=map.getCenter(); lat=c.lat; lng=c.lng;
  }
  var rel=shareUrl(lat, lng, tab);
  var abs=new URL(rel, location.href).href;
  var body=$("shareBody");
  if (!body) return;
  body.innerHTML='<div class="share-card"><div class="qrbox" id="shareQr">'+(window.GnhaQr?window.GnhaQr.toSvg(abs, 180):"")+'</div>'+
    '<div><p class="vn-note">Gửi vị trí thửa cho người nhà hoặc đồng nghiệp. Mã chia sẻ do Gnhà tạo tại chỗ.</p>'+
    '<input id="shareUrl" readonly value="'+esc(abs)+'">'+
    '<div class="share-acts">'+
      '<button type="button" class="cta o" id="shareCopy">Sao chép link gửi Zalo</button>'+
      '<a class="cta n" href="'+ZALO+'" target="_blank" rel="noopener">Mở Zalo Gnhà</a>'+
    '</div>'+
    '<p class="ptsrc">Nguồn tham chiếu: Nghị quyết sáp nhập địa chỉ 2025 · TT16/2025/TT-BXD · Hệ tọa độ Sổ đỏ theo chuẩn Bộ TN&amp;MT</p>'+
    '</div></div>';
  $("shareMask").classList.add("on");
  $("shareCopy").onclick=function(){
    var inp=$("shareUrl");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(function(){ toast("Đã sao chép link vị trí."); }).catch(function(){ inp.select(); document.execCommand("copy"); toast("Đã sao chép link vị trí."); });
    else { inp.select(); document.execCommand("copy"); toast("Đã sao chép link vị trí."); }
  };
  syncFeatBar();
}

function toolIsOn(id){
  if (id==="nen") return $("panNen") && $("panNen").classList.contains("on");
  if (id==="lop") return $("panLop") && $("panLop").classList.contains("on");
  if (id==="ocr") return $("ocrMask") && $("ocrMask").classList.contains("on");
  if (id==="vn") return ($("vnMask") && $("vnMask").classList.contains("on")) || !!state.vnPick;
  if (id==="do") return !!state.measuring;
  if (id==="draw") return !!state.drawing;
  if (id==="swipe") return !!state.swipe;
  if (id==="dem") return !!state.demOn;
  if (id==="d3") return $("terrain") && $("terrain").classList.contains("on");
  if (id==="zone") return !!state.zoning;
  if (id==="heat") return !!state.layers.heat;
  if (id==="dvhc") return $("dvhcMask") && $("dvhcMask").classList.contains("on");
  if (id==="qhpk") return !!state.layers.qh;
  if (id==="share") return $("shareMask") && $("shareMask").classList.contains("on");
  return false;
}
function clickHidden(id){ var b=$(id); if (b) b.click(); }
function runMapTool(id){
  if (id==="nen") { $("panNen").classList.toggle("on"); $("panLop").classList.remove("on"); return; }
  if (id==="lop") { $("panLop").classList.toggle("on"); $("panNen").classList.remove("on"); return; }
  if (id==="ocr") { clickHidden("btnOcr"); return; }
  if (id==="vn") { openVnConvert(); return; }
  if (id==="do") { clickHidden("btnDo"); return; }
  if (id==="draw") { clickHidden("btnDraw"); return; }
  if (id==="swipe") { clickHidden("btnSwipe"); return; }
  if (id==="dem") { clickHidden("btnDem"); return; }
  if (id==="d3") { clickHidden("btn3d"); return; }
  if (id==="zone") { setTab("tin-dang"); clickHidden("btnZone"); return; }
  if (id==="filter") { setTab("tin-dang"); if ($("fPrice")) $("fPrice").focus(); return; }
  if (id==="heat") { clickHidden("btnHeat"); return; }
  if (id==="gia") { clickHidden("btnGiaGnha"); return; }
  if (id==="kho") { setTab("kho"); return; }
  if (id==="zalo") { setTab("kho"); expandPanel(); var f=$("zaloForm"); if(f) f.scrollIntoView({block:"center"}); return; }
  if (id==="dvhc") { openDvhcOverview(); return; }
  if (id==="m34") { state.mode34=true; $("mode34").classList.add("on"); $("mode63").classList.remove("on"); refresh(); return; }
  if (id==="qhpk") { clickHidden("btnQhpk"); return; }
  if (id==="thua") { clickHidden("btnXemThua"); return; }
  if (id==="share") { clickHidden("btnShareQr"); return; }
  if (id==="print") { window.print(); return; }
  if (id==="shot") { toast("Bản mẫu: ảnh bản đồ lưu khi anh/chị chụp màn hình."); return; }
}
function offMapTool(id){
  if (id==="ocr") { $("ocrMask").classList.remove("on"); }
  else if (id==="vn") { closeVnConvert(); state.vnPick=false; hint(""); }
  else if (id==="do") stopMeasure();
  else if (id==="draw") stopDraw();
  else if (id==="swipe") stopSwipe();
  else if (id==="dem") stopDem();
  else if (id==="d3") closeTerrain();
  else if (id==="zone") { stopZone(); gDraw.clearLayers(); }
  else if (id==="heat") state.layers.heat=false;
  else if (id==="dvhc") closeDvhc();
  else if (id==="qhpk") setLayer("qh", false);
  else if (id==="cover") { setLayer("cover", false); renderCover(); }
  else if (id==="share") closeShareCard();
  refresh();
  syncFeatBar();
}
function mapToolGroups(){
  var base=[
    {id:"nen", icn:"🗺️", label:"Bản đồ Gnhà", core:true},
    {id:"lop", icn:"▦", label:"Lớp pháp lý", core:true}
  ];
  var svc={
    "tra-cuu":[
      {id:"ocr", icn:"📸", label:"Quét Sổ đỏ"},
      {id:"thua", icn:"▣", label:"Xem thửa"},
      {id:"qhpk", icn:"🟨", label:"QHPK TT16"},
      {id:"vn", icn:"⌖", label:"Định vị Sổ đỏ", full:"Định vị đất từ Sổ đỏ"}
    ],
    "tin-dang":[
      {id:"zone", icn:"⬠", label:"Khoanh vùng"},
      {id:"filter", icn:"₾", label:"Lọc giá & DT"},
      {id:"d3", icn:"⛰️", label:"Xem mô hình"},
      {id:"gia", icn:"💰", label:"Định giá"},
      {id:"heat", icn:"🌡️", label:"Bản đồ nhiệt"}
    ],
    "kho":[
      {id:"kho", icn:"📂", label:"Kho bản đồ"},
      {id:"zalo", icn:"💬", label:"Nhận Zalo"},
      {id:"qhpk", icn:"🟨", label:"Lớp quy hoạch"},
      {id:"m34", icn:"🔁", label:"Chọn 34/63"}
    ],
    "dvhc":[
      {id:"dvhc", icn:"🔁", label:"Đổi địa chỉ", full:"Đổi địa chỉ sáp nhập 34↔63"},
      {id:"m34", icn:"3️⃣", label:"34 tỉnh mới"}
    ],
    "vn2000":[
      {id:"vn", icn:"⌖", label:"Định vị Sổ đỏ", full:"Định vị đất từ Sổ đỏ"},
      {id:"ocr", icn:"📸", label:"Quét Sổ đỏ"}
    ],
    "phaply":[
      {id:"thua", icn:"▣", label:"Xem thửa"},
      {id:"ocr", icn:"📸", label:"Quét Sổ đỏ"}
    ],
    "mien-phi":[
      {id:"kho", icn:"📂", label:"Kho bản đồ"},
      {id:"vn", icn:"⌖", label:"Định vị Sổ đỏ", full:"Định vị đất từ Sổ đỏ"},
      {id:"dvhc", icn:"🔁", label:"Đổi địa chỉ", full:"Đổi địa chỉ sáp nhập 34↔63"},
      {id:"draw", icn:"✏️", label:"Áp ranh Sổ đỏ", full:"Áp ranh Sổ đỏ kiểm tra đất"},
      {id:"swipe", icn:"⇔", label:"So sánh QH", full:"So sánh hiện trạng & quy hoạch"},
      {id:"dem", icn:"〰", label:"Độ cao nền", full:"Độ cao nền & ngập úng"}
    ],
    "doi-tuong":[
      {id:"kho", icn:"📂", label:"Kho bản đồ"},
      {id:"vn", icn:"⌖", label:"Định vị Sổ đỏ", full:"Định vị đất từ Sổ đỏ"},
      {id:"dvhc", icn:"🔁", label:"Đổi địa chỉ", full:"Đổi địa chỉ sáp nhập 34↔63"}
    ],
    "hoi-vien":[
      {id:"thua", icn:"▣", label:"Xem thửa"},
      {id:"kho", icn:"📂", label:"Kho bản đồ"}
    ]
  };
  var util=[
    {id:"do", icn:"📏", label:"Đo diện tích & cạnh thửa"},
    {id:"draw", icn:"✏️", label:"Áp ranh Sổ đỏ", full:"Áp ranh Sổ đỏ kiểm tra đất"},
    {id:"swipe", icn:"⇔", label:"So sánh QH", full:"So sánh hiện trạng & quy hoạch"},
    {id:"dem", icn:"〰", label:"Độ cao nền", full:"Độ cao nền & ngập úng"},
    {id:"shot", icn:"📷", label:"Chụp bản đồ"},
    {id:"print", icn:"🖨️", label:"In/Chia sẻ"}
  ];
  return [
    {key:"base", items:base},
    {key:"svc", items:svc[state.svc]||svc["tra-cuu"]},
    {key:"util", items:util}
  ];
}
function renderMapTools(){
  var box=$("mapTools"); if(!box) return;
  box.innerHTML=mapToolGroups().map(function(g){
    return '<div class="mtg" data-mtg="'+g.key+'">'+g.items.map(function(it){
      var on=toolIsOn(it.id);
      var tip=it.full||it.label;
      return '<button type="button" class="mtico'+(it.core?" core":"")+(on?" on":"")+'" data-mt="'+it.id+'" title="'+esc(tip)+'" aria-label="'+esc(tip)+'"><span class="mi">'+it.icn+'</span><span class="ml">'+esc(it.label)+'</span><span class="mx" data-off="'+it.id+'" aria-label="Tắt '+esc(tip)+'">×</span></button>';
    }).join("")+'</div>';
  }).join("");
  box.querySelectorAll("[data-mt]").forEach(function(b){
    b.onclick=function(e){
      if (e.target.closest("[data-off]")) return;
      runMapTool(b.dataset.mt);
      renderMapTools();
    };
  });
  box.querySelectorAll("[data-off]").forEach(function(x){
    x.onclick=function(e){
      e.preventDefault(); e.stopPropagation();
      var id=x.dataset.off;
      var btn=x.closest(".mtico");
      if (btn && btn.classList.contains("core")) return;
      offMapTool(id);
      renderMapTools();
    };
  });
}

/* bindings */
$("q").addEventListener("focus", function(){ renderSugg($("q").value); });
$("q").addEventListener("input", function(){ renderSugg($("q").value); });
$("sugg").addEventListener("click", function(e){
  var b=e.target.closest("button"); if(!b || b.dataset.i==null) return;
  var s=SEARCH[+b.dataset.i];
  $("q").value=s.q; $("sugg").classList.remove("on");
  if (s.province) state.province=s.province;
  if (s.ward) state.ward=s.ward;
  state.tier=s.tier; map.flyTo([s.lat,s.lng], s.zoom, {duration:.9}); refresh();
  if (s.parcel){ var p=parcelById(s.parcel); if(p) setTimeout(function(){ setTab("quy-hoach"); openParcel(p); }, 1000); }
});
document.addEventListener("click", function(e){ if(!e.target.closest(".searchwrap")) $("sugg").classList.remove("on"); });

$("mode34").onclick=function(){ state.mode34=true; $("mode34").classList.add("on"); $("mode63").classList.remove("on"); refresh(); };
$("mode63").onclick=function(){ state.mode34=false; $("mode63").classList.add("on"); $("mode34").classList.remove("on"); refresh(); };
if ($("btnGuide")) $("btnGuide").onclick=function(){ showGuide(true); };
if ($("closeGuide")) $("closeGuide").onclick=function(){ hideGuide(); };
if ($("btnDvhc")) $("btnDvhc").onclick=function(){ openDvhcOverview(); };
if ($("closeDvhc")) $("closeDvhc").onclick=closeDvhc;
if ($("dvhcMask")) $("dvhcMask").addEventListener("click", function(e){ if (e.target===$("dvhcMask")) closeDvhc(); });
document.addEventListener("keydown", function(e){
  if (e.key==="Escape" && $("dvhcMask") && $("dvhcMask").classList.contains("on")) closeDvhc();
  if (e.key==="Escape" && state.railWide) { state.railWide=false; renderRail(); }
  if (e.key==="Escape") hideParcelCard();
});
document.querySelectorAll("[data-tab]").forEach(function(b){ b.onclick=function(){ setTab(b.dataset.tab); }; });
document.querySelectorAll("[data-tier]").forEach(function(b){ b.onclick=function(){ goTier(+b.dataset.tier); }; });
$("fDeal").onchange=function(){ state.deal=this.value; if(state.tab==="tin-dang") listingCards(); refresh(); };
$("fPrice").onchange=function(){ state.price=this.value; this.classList.toggle("on", !!this.value); if(state.tab==="tin-dang") listingCards(); refresh(); };
$("fType").onchange=function(){ state.type=this.value; this.classList.toggle("on", !!this.value); if(state.tab==="tin-dang") listingCards(); refresh(); };
$("fLegal").onchange=function(){ state.legal=this.value; this.classList.toggle("on", !!this.value); if(state.tab==="tin-dang") listingCards(); refresh(); };
if ($("fSort")) $("fSort").onchange=function(){ state.sort=this.value; this.classList.toggle("on", !!this.value); if(state.tab==="tin-dang") listingCards(); refresh(); };
document.querySelectorAll("#chipsQh [data-tool]").forEach(function(b){ b.onclick=function(){ setTool(b.dataset.tool); }; });
document.querySelectorAll("#chipsKho [data-kho]").forEach(function(b){
  b.onclick=function(){
    var k=b.dataset.kho, i=state.khoNeed.indexOf(k);
    if (i>=0 && state.khoNeed.length>1) state.khoNeed.splice(i,1);
    else if (i<0) state.khoNeed.push(k);
    setTab("kho");
    var card=document.querySelector('[data-kneed="'+k+'"]');
    if (card) card.closest(".kpick").scrollIntoView({block:"nearest"});
  };
});
if ($("chipKhoZalo")) $("chipKhoZalo").onclick=function(){ setTab("kho"); expandPanel(); var f=$("zaloForm"); if(f) f.scrollIntoView({block:"center"}); };
if ($("railToggle")) $("railToggle").onclick=function(){ state.railWide=!state.railWide; renderRail(); setTimeout(function(){ map.invalidateSize(); }, 80); };
if ($("edgeTab")) $("edgeTab").onclick=function(){ if (panelOpen) collapsePanel(); else expandPanel(); };

$("btnNen").onclick=function(){ $("panNen").classList.toggle("on"); $("panLop").classList.remove("on"); };
$("btnLop").onclick=function(){ $("panLop").classList.toggle("on"); $("panNen").classList.remove("on"); };
$("nenList").onclick=function(e){
  var b=e.target.closest("button"); if(!b) return;
  pushHist();
  setNen(b.dataset.nen);
  $("panNen").classList.remove("on"); renderQh(); syncFeatBar();
};
["lyProv","lyWard","lyQh","lyCover","lyParcel","lyLo","lyTin"].forEach(function(id){
  if (!$(id)) return;
  $(id).onchange=function(){ pushHist(); state.layers[id.slice(2).toLowerCase()]=this.checked; refresh(); syncFeatBar(); };
});
$("qhOpacity").oninput=function(){ state.qhOp=this.value/100; renderQh(); };
if ($("coverOpacity")) $("coverOpacity").oninput=function(){ state.coverOp=this.value/100; renderCover(); };
$("btnContour").onclick=function(){ pushHist(); setContour(!state.layers.contour); syncFeatBar(); toast(state.layers.contour?"Đã bật đường đồng mức.":"Đã tắt đường đồng mức."); };
$("btn3d").onclick=function(){ pushHist(); if ($("terrain").classList.contains("on")) closeTerrain(); else { open3d(map.getCenter().lat>11?"dalat":"camau"); $("btn3d").classList.add("on"); } syncFeatBar(); };
$("btnDo").onclick=function(){ pushHist(); setMeasure(!state.measuring); syncFeatBar(); };
if ($("lyContour")) $("lyContour").onchange=function(){ pushHist(); setContour(this.checked); $("panLop").classList.remove("on"); refresh(); toast(this.checked?"Đã bật đường đồng mức.":"Đã tắt đường đồng mức."); };
if ($("ly3d")) $("ly3d").onchange=function(){ pushHist(); if (this.checked) { open3d(map.getCenter().lat>11?"dalat":"camau"); $("btn3d").classList.add("on"); } else closeTerrain(); $("panLop").classList.remove("on"); syncFeatBar(); };
if ($("lyDo")) $("lyDo").onchange=function(){ pushHist(); setMeasure(this.checked); $("panLop").classList.remove("on"); syncFeatBar(); };
$("btnZone").onclick=function(){ pushHist(); if(state.measuring) stopMeasure(); state.zoning=!state.zoning; this.classList.toggle("on", state.zoning); state.zonePts=[]; gDraw.clearLayers(); hint(state.zoning?"Bấm các điểm để khoanh vùng. Bấm đúp để kết thúc.":""); syncFeatBar(); };
$("btnReset").onclick=function(){ state.measure=[]; gDraw.clearLayers(); setContour(false); goTier(1); toast("Đã đưa bản đồ về toàn quốc."); };
if ($("btnOcr")) $("btnOcr").onclick=function(){ $("ocrMask").classList.add("on"); $("ocrSteps").classList.remove("on"); syncFeatBar(); };
if ($("btnTra")) $("btnTra").onclick=function(){ state.lookupStep=1; showLookupForm(); if($("qhThua")) $("qhThua").focus(); };
if ($("btnQhpk")) $("btnQhpk").onclick=function(){ pushHist(); setLayer("qh", !state.layers.qh); if(state.tier<2) goTier(2); refresh(); toast(state.layers.qh?"Đã bật QHPK TT16.":"Đã tắt QHPK TT16."); };
if ($("btnLo")) $("btnLo").onclick=function(){ pushHist(); setLayer("lo", !state.layers.lo); if(state.tier<3) goTier(3); refresh(); };
if ($("btnXemThua")) $("btnXemThua").onclick=function(){ var p=state.selected?parcelById(state.selected):parcelById("hcm-xh-45"); if(p){ setLayer("parcel", true); flyParcel(p); setTab("quy-hoach"); openParcel(p);} };
if ($("btnDraw")) $("btnDraw").onclick=function(){ if(state.drawing) stopDraw(); else startDraw(); };
if ($("btnEditRanh")) $("btnEditRanh").onclick=function(){ pushHist(); state.editing=!state.editing; hint(state.editing?"Chế độ sửa ranh: bấm gần đỉnh rồi bấm vị trí mới.":""); syncFeatBar(); toast(state.editing?"Đã bật sửa ranh thửa.":"Đã tắt sửa ranh."); };
if ($("btnClearDraw")) $("btnClearDraw").onclick=function(){ drawnParcels=[]; state.drawPts=[]; gDraw.clearLayers(); renderUserDraw(); toast("Đã xóa nét vẽ."); };
if ($("btnVn2000")) $("btnVn2000").onclick=function(){ state.vnPick=!state.vnPick; hint(state.vnPick?"Bấm trên bản đồ để định vị đất từ Sổ đỏ.":""); syncFeatBar(); };
if ($("btnVnConvert")) $("btnVnConvert").onclick=function(){ openVnConvert(); };
if ($("closeVn")) $("closeVn").onclick=function(){ closeVnConvert(); syncFeatBar(); };
if ($("vnMask")) $("vnMask").addEventListener("click", function(e){ if (e.target===$("vnMask")) { closeVnConvert(); syncFeatBar(); } });
if ($("btnSwipe")) $("btnSwipe").onclick=function(){ if (state.swipe) stopSwipe(); else startSwipe(); syncFeatBar(); };
if ($("btnDem")) $("btnDem").onclick=function(){ if (state.demOn) stopDem(); else startDem(); syncFeatBar(); };
if ($("demClose")) $("demClose").onclick=function(){ stopDem(); syncFeatBar(); };
if ($("btnAdvTools")) $("btnAdvTools").onclick=function(e){ e.stopPropagation(); toggleAdvPop(); };
if ($("closeAdv")) $("closeAdv").onclick=function(){ closeAdvPop(); };
if ($("advPop")) $("advPop").addEventListener("click", function(e){
  var item=e.target.closest(".advitem, .dpill");
  if (item) setTimeout(closeAdvPop, 0);
});
document.addEventListener("click", function(e){
  var pop=$("advPop");
  if (!pop || pop.hidden) return;
  if (e.target.closest("#advPop") || e.target.closest("#btnAdvTools")) return;
  closeAdvPop();
});
if ($("btnShareQr")) $("btnShareQr").onclick=function(){
  var p=state.selected?parcelById(state.selected):null;
  if (p) openShareCard(p.lat, p.lng, state.tab);
  else openShareCard(map.getCenter().lat, map.getCenter().lng, state.tab);
};
if ($("btnDisclaimer")) $("btnDisclaimer").onclick=openDisclaimer;
if ($("closeDisc")) $("closeDisc").onclick=closeDisclaimer;
if ($("discMask")) $("discMask").addEventListener("click", function(e){ if (e.target===$("discMask")) closeDisclaimer(); });
document.addEventListener("click", function(e){
  if (e.target && e.target.closest && e.target.closest("[data-disc]")) openDisclaimer();
});
if ($("closeShare")) $("closeShare").onclick=function(){ closeShareCard(); syncFeatBar(); };
if ($("shareMask")) $("shareMask").addEventListener("click", function(e){ if (e.target===$("shareMask")) { closeShareCard(); syncFeatBar(); } });
bindSwipeHandle();
map.on("move", function(){ if (state.swipe) syncSwipeView(); });
map.on("zoom", function(){ if (state.swipe) syncSwipeView(); });
if ($("btnFilter")) $("btnFilter").onclick=function(){ setTab("tin-dang"); $("chipsTin").scrollIntoView({inline:"nearest"}); toast("Dùng bộ lọc Giá / Diện tích / Loại BĐS / Pháp lý phía trên."); };
if ($("btn3dTin")) $("btn3dTin").onclick=function(){ pushHist(); if ($("terrain").classList.contains("on")) closeTerrain(); else { open3d(map.getCenter().lat>11?"dalat":"camau"); } syncFeatBar(); };
if ($("btnHeat")) $("btnHeat").onclick=function(){ pushHist(); state.layers.heat=!state.layers.heat; setTab("tin-dang"); refresh(); toast(state.layers.heat?"Đã bật bản đồ nhiệt giá.":"Đã tắt bản đồ nhiệt giá."); };
if ($("btnCompare")) $("btnCompare").onclick=function(){ state.compare=!state.compare; compareIds=[]; setTab("tin-dang"); listingCards(); renderCompare(); syncFeatBar(); toast(state.compare?"Bấm 2 tin để so sánh.":"Đã tắt so sánh."); };
if ($("btnGiaGnha")) $("btnGiaGnha").onclick=function(){ state.giaOn=!state.giaOn; setTab("tin-dang"); var d=listingById(state.listing||1); if(d) openListing(d); syncFeatBar(); };
if ($("btnSavedDock")) $("btnSavedDock").onclick=function(){ renderSaved(); };
if ($("btnKhoMode")) $("btnKhoMode").onclick=function(){ setTab("kho"); expandPanel(); };
if ($("btnKhoRanh")) $("btnKhoRanh").onclick=function(){ setTab("kho"); state.layers.ward=true; highlightWardByName(state.khoWard||"Xuân Hòa"); };
if ($("btnKhoQh")) $("btnKhoQh").onclick=function(){ setLayer("qh", true); if(state.tier<2) goTier(2); refresh(); toast("Đã bật lớp quy hoạch."); };
if ($("btnKhoQd")) $("btnKhoQd").onclick=function(){ setTab("kho"); expandPanel(); toast("Quyết định đồ án nằm trong 3 bộ dữ liệu nhận miễn phí."); };
if ($("btnKhoGia")) $("btnKhoGia").onclick=function(){ setTab("kho"); expandPanel(); toast("Bảng giá đất Nhà nước nằm trong 3 bộ dữ liệu nhận miễn phí."); };
if ($("btnKhoZalo")) $("btnKhoZalo").onclick=function(){ setTab("kho"); expandPanel(); var f=$("zaloForm"); if(f) f.scrollIntoView({block:"center"}); };
if ($("featAll")) $("featAll").onclick=function(){ turnOffAllFeatures(); };
$("z3").onclick=function(){ state.zone3=true; $("z3").classList.add("on"); $("z6").classList.remove("on"); updateStatus(map.getCenter()); };
$("z6").onclick=function(){ state.zone3=false; $("z6").classList.add("on"); $("z3").classList.remove("on"); updateStatus(map.getCenter()); };

if ($("hdWiz")) $("hdWiz").onclick=function(){ openWiz(); syncFeatBar(); };
$("closeOcr").onclick=function(){ $("ocrMask").classList.remove("on"); syncFeatBar(); };
$("closeWiz").onclick=function(){ $("wizMask").classList.remove("on"); syncFeatBar(); };
$("closeHv").onclick=function(){ $("hvMask").classList.remove("on"); };
$("closePdf").onclick=function(){ $("pdfMask").classList.remove("on"); };
$("close3d").onclick=function(){ closeTerrain(); syncFeatBar(); };
if ($("close3dBadge")) $("close3dBadge").onclick=function(){ pushHist(); closeTerrain(); syncFeatBar(); };
if ($("closePanel")) $("closePanel").onclick=function(){ collapsePanel(); };
if ($("collapsePanel")) $("collapsePanel").onclick=function(){ collapsePanel(); };
if ($("panelHandle")) $("panelHandle").onclick=function(){ if (panelOpen) collapsePanel(); else expandPanel(); };
if ($("reopenPanel")) $("reopenPanel").onclick=function(){ expandPanel(); };
if ($("btnTaiBaoCao")) $("btnTaiBaoCao").onclick=function(){
  var p=state.selected?parcelById(state.selected):parcelById("hcm-xh-45");
  if (p) openPdf(p);
};
$("btnBack").onclick=function(){ goBack(); };
$("backFloat").onclick=function(){ goBack(); };
$("closeNen").onclick=function(){ $("panNen").classList.remove("on"); };
$("closeLop").onclick=function(){ $("panLop").classList.remove("on"); };
document.querySelectorAll("[data-sample]").forEach(function(b){
  b.onclick=function(){
    var dalat=b.dataset.sample==="dalat";
    $("ocrCard").classList.add("on");
    $("ocrCardT").textContent=dalat?"Sổ đỏ mẫu Đà Lạt":"Sổ đỏ mẫu Cà Mau mới";
    $("ocrCardS").textContent=dalat?"Tờ 8 / Thửa 21 · Phường Xuân Hương - Đà Lạt · hệ Sổ đỏ, kinh tuyến 107°30'":"Tờ 12 / Thửa 45 · Phường Tân Thành, tỉnh Cà Mau · hệ Sổ đỏ, kinh tuyến 104°30'";
    if (dalat){ $("ocrPrev").style.display="block"; $("ocrImg").src="./assets/so-mau-trang-3.jpg"; }
    else $("ocrPrev").style.display="none";
    runOcr(b.dataset.sample);
  };
});
$("ocrFile").onchange=function(e){
  var f=e.target.files && e.target.files[0]; if(!f) return;
  $("ocrCard").classList.remove("on");
  $("ocrPrev").style.display="block"; $("ocrImg").src=URL.createObjectURL(f);
  runOcr("camau");
};
document.querySelectorAll("[data-scene]").forEach(function(b){ b.onclick=function(){ tstate.scene=b.dataset.scene; document.querySelectorAll("[data-scene]").forEach(function(x){ x.classList.toggle("on", x===b); }); draw3d(); }; });
$("exag").oninput=function(){ tstate.exag=this.value/10; $("exagV").textContent=tstate.exag.toFixed(1)+"x"; draw3d(); };
$("tContour").onclick=function(){ tstate.contour=!tstate.contour; this.classList.toggle("on", tstate.contour); draw3d(); };
$("tParcel").onclick=function(){ tstate.parcel=!tstate.parcel; this.classList.toggle("on", tstate.parcel); draw3d(); };
$("tHouse").onclick=function(){ tstate.house=!tstate.house; this.classList.toggle("on", tstate.house); draw3d(); };
if ($("tHeight")) $("tHeight").onclick=function(){ tstate.heightCap=!tstate.heightCap; this.classList.toggle("on", tstate.heightCap); if ($("heightCap")) $("heightCap").classList.toggle("on", tstate.heightCap); draw3d(); };
if ($("tFeng")) $("tFeng").onclick=function(){ tstate.feng=!tstate.feng; this.classList.toggle("on", tstate.feng); if ($("fengPan")) $("fengPan").classList.toggle("on", tstate.feng); draw3d(); };
function ptr(e){ var t=e.touches?e.touches[0]:e; return {x:t.clientX,y:t.clientY}; }
tcan.addEventListener("pointerdown", function(e){ tstate.drag=ptr(e); tcan.setPointerCapture(e.pointerId); });
tcan.addEventListener("pointermove", function(e){ if(!tstate.drag) return; var p=ptr(e); tstate.yaw+=(p.x-tstate.drag.x)*0.008; tstate.pitch=Math.max(0.25, Math.min(1.25, tstate.pitch+(p.y-tstate.drag.y)*0.006)); tstate.drag=p; draw3d(); });
tcan.addEventListener("pointerup", function(){ tstate.drag=null; });

var provPtrDown=null;
map.on("mousedown", function(e){ provPtrDown=e.containerPoint; });
map.on("mouseup", function(e){
  if (!provPtrDown) return;
  var dx=e.containerPoint.x-provPtrDown.x, dy=e.containerPoint.y-provPtrDown.y;
  provPtrDown=null;
  if (dx*dx+dy*dy>25) return;
  if (drawToolCapturing()) { if (state.tier===1) drawToolToast(); return; }
  if (state.tier!==1 || !state.layers.prov) return;
  if ($("dvhcMask") && $("dvhcMask").classList.contains("on")) return;
  var hit=geoFeatureAt(e.latlng);
  if (hit) selectProvinceRegion(hit.properties.name);
});
map.on("click", function(e){
  if (state.measuring){ state.measure.push(e.latlng); gDraw.clearLayers(); L.polyline(state.measure,{color:"#EA580C", weight:3}).addTo(gDraw); return; }
  if (state.zoning){ state.zonePts.push(e.latlng); drawZone(); filterListingsByZone(); return; }
  if (state.drawing){ state.drawPts.push(e.latlng); renderUserDraw(); renderDrawPanel(state.drawPts, true); return; }
  if (state.demOn){ state.demPts.push(e.latlng); renderDemProfile(); return; }
  if (state.vnPick){ updateStatus(e.latlng); toast($("stVn").textContent+" · "+$("stWgs").textContent); return; }
  $("panNen").classList.remove("on"); $("panLop").classList.remove("on");
  if (window.innerWidth<900 && panelOpen && state.tab!=="quy-hoach") collapsePanel();
  if (!e.originalEvent || !e.originalEvent.target.closest || !e.originalEvent.target.closest("#parcelCard")) {
    /* keep card when clicking the parcel itself */
  }
  if (state.svc==="tra-cuu" || state.tab==="quy-hoach") {
    if (state.tier===1 && map.getZoom()>=8) goTier(2);
    else if (state.tier===2 && map.getZoom()>=15) goTier(3);
    else if (state.tier>=3) { var p=nearestParcel(); if(p){ state.lookupStep=2; openParcel(p); } }
  }
});
map.on("dblclick", function(e){
  if(state.measuring){ L.DomEvent.stop(e); state.measure=[]; gDraw.clearLayers(); hint("Đã kết thúc đo."); }
  if(state.zoning){ L.DomEvent.stop(e); hint("Đã khoanh vùng xong."); filterListingsByZone(); }
  if(state.drawing){ L.DomEvent.stop(e); finishDraw(); }
});
map.on("mousemove", function(e){ updateStatus(e.latlng); });
map.on("move", function(){ updateStatus(map.getCenter()); if (hoverListing){ var d=listingById(hoverListing); if(d) showPreview(d); } if (state.selected){ var pc=parcelById(state.selected); if(pc) placeParcelCard(pc); } });
map.on("zoomend", function(){
  if (map.getZoom()<12 || state.tier===1) hideParcelCard();
  if (Date.now()<tierLock){ refresh(); return; }
  var z=map.getZoom();
  if (z<=7 && state.tier!==1){ state.tier=1; refresh(); }
  else if (z>=11 && z<17 && state.tier===1){ state.tier=2; refresh(); }
  else if (z>=17 && state.tier<3){ state.tier=3; refresh(); }
  else if (state.tier===1) renderProvinces();
  if (state.layers.contour) renderContour();
});
map.on("moveend", function(){ if(state.layers.contour) renderContour(); });
window.addEventListener("resize", function(){ map.invalidateSize(); if($("terrain").classList.contains("on")) draw3d(); });

/* deep links from Trang chủ: ?ocr=1, ?q= / ?query=, ?goi=, ?tab=kho */
function applyHomeDeepLinks(qv){
  var P=qs();
  if (!qv) {
    qv=(P.get("query")||"").trim();
    if (qv && $("q")) {
      $("q").value=qv;
      var ql=qv.toLowerCase();
      var hit=SEARCH.filter(function(s){
        return s.keys.some(function(k){ return ql.indexOf(k)>=0 || k.indexOf(ql)>=0; }) || s.q.toLowerCase().indexOf(ql)>=0;
      })[0];
      if (hit) {
        map.setView([hit.lat, hit.lng], hit.zoom);
        if (hit.tier) state.tier=hit.tier;
        if (hit.province) { state.province=hit.province; state.khoProv=hit.province; }
        if (hit.ward) { state.ward=hit.ward; state.khoWard=hit.ward; }
      }
    }
  }
  if (qv && $("q")) {
    $("q").value=qv;
    if (state.tab==="quy-hoach" && state.lookupStep===1 && $("lookupBox")) {
      var isParcelNo=/^(tờ|to|thửa|thua)\b|^\d+(\s*[\/]\s*\d+)?$/i.test(qv);
      if (!isParcelNo) {
        state.lookupMode="diachi";
        state.lookup.addr=qv;
        showLookupForm();
      }
    }
    if (state.tab==="tin-dang" && $("sugg")) renderSugg(qv);
  }
  if (P.get("ocr")==="1") {
    state.svc="tra-cuu";
    state.tab="quy-hoach";
    state.lookupStep=1;
    state.lookupMode="hinhanh";
    showLookupForm();
    var hb=document.querySelector('[data-lkmode="hinhanh"]');
    if (hb) hb.focus({preventScroll:true});
  }
  var goi=(P.get("goi")||"").trim();
  if (goi) {
    state.svc="tra-cuu";
    state.tab="quy-hoach";
    if (!(state.lookupStep>=2 && state.selected)) {
      var gp=parcelById("hcm-xh-38") || PARCELS[0];
      if (gp) { state.tier=3; map.setView([gp.lat, gp.lng], 18); state.lookupStep=2; openParcel(gp); }
      else showLookupForm();
    }
    highlightGoiTier(goi);
  }
  if (P.get("tab")==="kho") {
    var kp=P.get("province") || P.get("tinh");
    if (kp) {
      var kpl=kp.toLowerCase();
      var kpr=PROVS.filter(function(x){ return x.slug===kp || x.name.toLowerCase().indexOf(kpl)>=0; })[0];
      state.lookup.prov = kpr ? kpr.name : kp.replace(/-/g," ").replace(/\b\w/g, function(c){ return c.toUpperCase(); });
      if (kpr) { state.khoProv=kpr.slug; state.province=kpr.slug; }
    }
    openService("mien-phi");
    if (P.get("ward")) highlightWardByName(state.khoWard);
  }
}
function highlightGoiTier(goi){
  var box=$("priceCta");
  if (!box) return;
  var tiers=box.querySelectorAll(".tier");
  if (!tiers.length) return;
  var g=String(goi).toLowerCase(), idx=-1;
  if (g==="1" || g==="le" || g==="tra-le") idx=0;
  else if (g==="hoi-vien" || g==="hv" || g==="1990") idx=1;
  else if (g==="chuyen-gia" || g==="chuyen_gia") idx=2;
  else if (g==="tron-goi" || g==="6" || g==="goi6") idx=3;
  if (idx<0 || !tiers[idx]) return;
  var t=tiers[idx];
  t.setAttribute("data-goi-selected", g);
  t.setAttribute("aria-current", "true");
  t.style.outline="3px solid #FD6D41";
  t.style.outlineOffset="2px";
  setTimeout(function(){ try { t.scrollIntoView({block:"center", behavior:"smooth"}); } catch(e){} }, 250);
}

/* deep link */
(function applyQuery(){
  skipHist = true;
  var p=qs().get("parcel");
  var province=qs().get("province") || qs().get("tinh"), ward=qs().get("ward");
  var modeQ=qs().get("mode");
  if (modeQ==="3cap" || modeQ==="63") { state.mode34=false; if ($("mode34")) $("mode34").classList.remove("on"); if ($("mode63")) $("mode63").classList.add("on"); }
  if (modeQ==="2cap" || modeQ==="34") { state.mode34=true; if ($("mode34")) $("mode34").classList.add("on"); if ($("mode63")) $("mode63").classList.remove("on"); }
  if (province) {
    var pr=PROVS.filter(function(x){ return x.slug===province || x.name.toLowerCase().indexOf(province.toLowerCase())>=0; })[0];
    if (pr) { state.khoProv=pr.slug; state.province=pr.slug; if (startTab!=="tin-dang") map.setView(pr.ll, 13); }
  }
  if (ward) {
    state.ward=ward; state.khoWard=ward.replace(/-/g," ");
    var a=AREAS.filter(function(x){ return x.slug===ward || x.ward.toLowerCase().indexOf(ward.replace(/-/g," ").toLowerCase())>=0; })[0];
    if (a) { state.khoWard=a.ward; map.setView(a.ll, 15); state.tier=2; }
  }
  fetch("./assets/vn-admin-63-tinh.json").then(function(r){ return r.json(); }).then(function(data){ vnData=data; }).catch(function(){ vnData=null; });
  setTab(startTab);
  if (startTab==="quy-hoach") { state.lookupStep=1; showLookupForm(); }
  var qv = (qs().get("q") || "").trim();
  if (qv) {
    $("q").value = qv;
    var hit = SEARCH.filter(function(s){
      var n = (qv + " " + s.q + " " + (s.keys||[]).join(" ")).toLowerCase();
      return s.keys.some(function(k){ return qv.toLowerCase().indexOf(k)>=0 || k.indexOf(qv.toLowerCase())>=0; }) || s.q.toLowerCase().indexOf(qv.toLowerCase())>=0;
    })[0];
    if (hit) {
      map.setView([hit.lat, hit.lng], hit.zoom);
      if (hit.tier) state.tier = hit.tier;
      if (hit.province) { state.province = hit.province; state.khoProv = hit.province; }
      if (hit.ward) { state.ward = hit.ward; state.khoWard = hit.ward; }
    }
  }
  if (p) { var pc=parcelById(p); if(pc){ state.tier=3; map.setView([pc.lat,pc.lng], 18); openParcel(pc); } }
  else if (qs().get("lat") && qs().get("lng")) {
    var dlat=parseFloat(qs().get("lat")), dlng=parseFloat(qs().get("lng"));
    if (isFinite(dlat) && isFinite(dlng)) { state.tier=3; map.setView([dlat, dlng], 18); }
  }
  else if (startTab==="quy-hoach" && !qv) { state.tier=3; map.setView([10.7834,106.6886], 17); showLookupForm(); }
  applyHomeDeepLinks(qv);
  refresh();
  updateStatus(map.getCenter());
  skipHist = false;
  hist = [];
  syncBackUi();
  renderRecent();
  setTimeout(function(){ map.invalidateSize(); }, 200);
  hideGuide();
})();

/* every modal mask: close with × (wired above), backdrop click, or Escape */
(function wireMaskClose(){
  ["ocrMask","wizMask","hvMask","pdfMask","dvhcMask","vnMask","shareMask","discMask"].forEach(function(id){
    var m=$(id); if(!m) return;
    m.addEventListener("click", function(e){
      if (e.target!==m) return;
      m.classList.remove("on");
      if (id==="dvhcMask") closeDvhc();
      syncFeatBar();
    });
  });
  document.addEventListener("keydown", function(e){
    if (e.key!=="Escape") return;
    ["ocrMask","wizMask","hvMask","pdfMask","vnMask","shareMask","discMask"].forEach(function(id){
      var m=$(id); if (m && m.classList.contains("on")) m.classList.remove("on");
    });
    ["advPop","guidePop"].forEach(function(id){ var p=$(id); if (p && !p.hidden) p.hidden=true; });
    dismissParcelCard();
    syncFeatBar();
  });
})();

window.__gnhaWorkspace = { map:map, state:state, setTab:setTab, setTool:setTool, openParcel:openParcel, openListing:openListing, goBack:goBack, collapsePanel:collapsePanel, expandPanel:expandPanel, hist:hist, recent:recent, showGuide:showGuide, hideGuide:hideGuide, provinceTipHtml:provinceTipHtml, dvhc34FromGeo:dvhc34FromGeo, findDvhc63ByName:findDvhc63ByName, openDvhcForGeo:openDvhcForGeo, openDvhcOverview:openDvhcOverview, goTier:goTier, GEO:GEO, openVnConvert:openVnConvert, startSwipe:startSwipe, startDem:startDem, openShareCard:openShareCard, openSvcDrawer:openSvcDrawer, closeSvcDrawer:closeSvcDrawer, showLookupForm:showLookupForm, openService:openService, renderMapTools:renderMapTools, renderValueHub:renderValueHub, activateHubTool:activateHubTool };
})();
