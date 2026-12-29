/* Gnhà v7 – chế độ nhúng (?embed=1): ẩn đầu trang, menu, chân trang, nút nổi của trang con.
   Không có ?embed=1 thì không làm gì, trang giữ nguyên như cũ. */
(function () {
  "use strict";
  var embedded = false;
  try { embedded = new URLSearchParams(location.search).get("embed") === "1"; } catch (e) { embedded = true; }
  if (!embedded) return;
  var root = document.documentElement;
  root.classList.add("gnha-embed");
  var css = [
    "html.gnha-embed body > header, html.gnha-embed header.hdr, html.gnha-embed header.hd, html.gnha-embed header.top,",
    "html.gnha-embed body > nav.nav, html.gnha-embed nav.bc, html.gnha-embed body > footer, html.gnha-embed footer,",
    "html.gnha-embed .fab, html.gnha-embed .gnha-suite-nav, html.gnha-embed .rail, html.gnha-embed #rail,",
    "html.gnha-embed .ga-nav, html.gnha-embed #hnTabs, html.gnha-embed .hn-tabs, html.gnha-embed .backfloat,",
    "html.gnha-embed .zalo-float, html.gnha-embed .float-contact, html.gnha-embed [class*='floating']",
    "{display:none!important}",
    "html.gnha-embed, html.gnha-embed body{padding-top:0!important;margin-top:0!important}"
  ].join("");
  var st = document.createElement("style"); st.id = "gnha-embed-css"; st.textContent = css;
  (document.head || root).appendChild(st);
  /* Giữ embed=1 khi bấm sang trang nội bộ khác trong khung nhúng */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self")) return;
    var h = a.getAttribute("href");
    if (!h || h.charAt(0) === "#") return;
    try {
      var u = new URL(h, location.href);
      if (u.origin !== location.origin || !/\.html?$/.test(u.pathname)) return;
      if (u.searchParams.get("embed") === "1") return;
      u.searchParams.set("embed", "1");
      a.setAttribute("href", u.href);
    } catch (err) {}
  }, true);
})();
