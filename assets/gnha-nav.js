(function () {
  var HOME = "./trang-chu-cu-nang-cap.html";
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (!page || page === "") page = "index.html";
  var isHome = page === "index.html" || page === "trang-chu-cu-nang-cap.html";
  var items = [
    { href: HOME, id: "home", label: "Trang chủ" },
    { href: "./ban-do-quy-hoach-mau.html", id: "ban-do-quy-hoach-mau.html", label: "Bộ công cụ & Bản đồ QH" },
    { href: "./kho-ban-do-quy-hoach-63-tinh.html", id: "kho-ban-do-quy-hoach-63-tinh.html", label: "Kho Bản đồ 63 tỉnh" },
    { href: "./ban-do-tin-dang-bds.html", id: "ban-do-tin-dang-bds.html", label: "Tin đăng BĐS 3D" },
    { href: HOME + "#dich-vu-phap-ly", id: "phap-ly", label: "Dịch vụ Pháp lý & Hội viên" }
  ];
  function isOn(it) {
    if (it.id === "phap-ly") return false;
    if (it.id === "home") return isHome;
    return page === it.id;
  }
  function linkHtml(it) {
    return '<a href="' + it.href + '"' + (isOn(it) ? ' class="on" aria-current="page"' : "") + ">" + it.label + "</a>";
  }

  var homeNav = document.querySelector("header.hdr .nav");
  if (isHome && homeNav) {
    document.body.classList.add("gnha-home-page");
    var homeLink = homeNav.querySelector('a[href="./trang-chu-cu-nang-cap.html"], a[href="./index.html"], a[href="index.html"]');
    if (homeLink) {
      homeLink.classList.add("on");
      homeLink.setAttribute("aria-current", "page");
    }
    var logo = document.querySelector("header.hdr .logo");
    if (logo) logo.setAttribute("href", HOME);
    return;
  }

  var compact = document.body.classList.contains("gnha-map-page");
  var nav = document.createElement("nav");
  nav.className = "gnha-suite-nav" + (compact ? " compact" : "");
  nav.setAttribute("aria-label", "Điều hướng hệ sinh thái Gnhà");
  var links = items.map(linkHtml).join("");
  nav.innerHTML =
    '<div class="gsn-in">' +
      '<a class="gsn-logo" href="' + HOME + '" aria-label="Gnhà — Trang chủ"><img src="./assets/cu/logo.webp" alt="Gnhà"><b>Gnhà</b></a>' +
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
  function syncNavH() {
    document.documentElement.style.setProperty("--gnha-nav-h", nav.offsetHeight + "px");
  }
  syncNavH();
  window.addEventListener("resize", syncNavH);
})();
