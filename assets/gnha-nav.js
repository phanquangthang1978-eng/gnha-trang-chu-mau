(function () {
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!page || page === "") page = "index.html";
  var items = [
    {href:"./index.html", id:"index.html", label:"Trang chủ"},
    {href:"./ban-do-quy-hoach-mau.html", id:"ban-do-quy-hoach-mau.html", label:"Bộ công cụ Tra cứu"},
    {href:"./kho-ban-do-quy-hoach-63-tinh.html", id:"kho-ban-do-quy-hoach-63-tinh.html", label:"Kho bản đồ 63 tỉnh"},
    {href:"./ban-do-tin-dang-bds.html", id:"ban-do-tin-dang-bds.html", label:"Tin đăng BĐS"},
    {href:"./index.html#tru-3", id:"phap-ly", label:"Pháp lý & Hội viên"}
  ];
  function isOn(it) {
    if (it.id === "phap-ly") return false;
    return page === it.id || (page === "index.html" && it.id === "index.html");
  }
  var compact = document.body.classList.contains("gnha-map-page");
  var nav = document.createElement("nav");
  nav.className = "gnha-suite-nav" + (compact ? " compact" : "");
  nav.setAttribute("aria-label", "Điều hướng hệ sinh thái Gnhà");
  var links = items.map(function (it) {
    return '<a href="' + it.href + '"' + (isOn(it) ? ' class="on" aria-current="page"' : "") + ">" + it.label + "</a>";
  }).join("");
  nav.innerHTML =
    '<div class="gsn-in">' +
      '<a class="gsn-logo" href="./index.html" aria-label="Gnhà"><img src="./assets/cu/logo.webp" alt="Gnhà"><b>Gnhà</b></a>' +
      '<div class="gsn-links">' + links + "</div>" +
      '<a class="gsn-cta desk" href="./ban-do-tin-dang-bds.html?action=post">Đăng tin 3D</a>' +
      '<button type="button" class="gsn-burger" aria-expanded="false" aria-label="Mở danh mục">☰</button>' +
    "</div>" +
    '<div class="gsn-drawer">' + links +
      '<a href="./ban-do-tin-dang-bds.html?action=post">Đăng tin 3D</a>' +
    "</div>";
  document.body.classList.add("gnha-has-suite-nav");
  document.body.insertBefore(nav, document.body.firstChild);
  var burger = nav.querySelector(".gsn-burger");
  var drawer = nav.querySelector(".gsn-drawer");
  burger.addEventListener("click", function () {
    var on = drawer.classList.toggle("on");
    burger.setAttribute("aria-expanded", on ? "true" : "false");
  });
  var protoText = "Giao diện mẫu thống nhất · Dữ liệu minh họa";
  if (document.querySelector(".proto")) {
    document.querySelectorAll(".proto").forEach(function (el) {
      el.textContent = protoText;
    });
  } else if (!document.querySelector(".gnha-proto-badge")) {
    var badge = document.createElement("span");
    badge.className = "gnha-proto-badge";
    badge.textContent = protoText;
    var cta = nav.querySelector(".gsn-cta");
    cta.parentNode.insertBefore(badge, cta);
  }
  function syncNavH() {
    document.documentElement.style.setProperty("--gnha-nav-h", nav.offsetHeight + "px");
  }
  syncNavH();
  window.addEventListener("resize", syncNavH);
})();
