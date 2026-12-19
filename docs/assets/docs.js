// LIPID+ docs: the menu button on a narrow screen, and the mark on the current "on this page" entry.
(function () {
  var menu = document.getElementById("menu");
  var sidebar = document.getElementById("sidebar");
  if (menu && sidebar) {
    menu.addEventListener("click", function () {
      var open = sidebar.classList.toggle("open");
      menu.setAttribute("aria-expanded", open ? "true" : "false");
    });
    sidebar.addEventListener("click", function (e) {
      if (e.target.closest("a")) { sidebar.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); }
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  if (!links.length || !("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[decodeURIComponent(a.getAttribute("href").slice(1))] = a; });
  var seen = {};
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { seen[entry.target.id] = entry.isIntersecting; });
    var current = null;
    document.querySelectorAll("article h2[id]").forEach(function (h) { if (seen[h.id] && !current) current = h.id; });
    if (!current) return;
    links.forEach(function (a) { a.classList.toggle("on", a === byId[current]); });
  }, { rootMargin: "-72px 0px -60% 0px" });
  document.querySelectorAll("article h2[id]").forEach(function (h) { observer.observe(h); });
})();
