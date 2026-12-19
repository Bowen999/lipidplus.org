// LIPID+ docs: theme, page search, the narrow-screen menu, "on this page", copy buttons.
(function () {
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // ---- theme: light, dark, or the system's (kept in localStorage)
  var themeButtons = $$("[data-theme-set]");
  function showTheme() {
    var t = root.dataset.theme || "system";
    themeButtons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.themeSet === t ? "true" : "false"); });
  }
  themeButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.dataset.themeSet;
      if (t === "system") delete root.dataset.theme; else root.dataset.theme = t;
      try { if (t === "system") localStorage.removeItem("lipidplus-theme"); else localStorage.setItem("lipidplus-theme", t); } catch (e) {}
      showTheme();
    });
  });
  showTheme();

  // ---- menu on a narrow screen
  var menu = $("#menu"), sidebar = $("#sidebar");
  function setMenu(open) {
    sidebar.classList.toggle("open", open);
    document.body.classList.toggle("locked", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    menu.textContent = open ? "关闭" : "目录";
  }
  if (menu && sidebar) {
    menu.addEventListener("click", function () { setMenu(!sidebar.classList.contains("open")); });
    sidebar.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  }

  // ---- page search: filters the sidebar, Enter opens the first match, "/" focuses it
  var search = $("#search"), noMatch = $("#no-match");
  var links = $$(".group a").map(function (a) {
    var label = $(".label", a);
    return { a: a, label: label, text: label.textContent, li: a.parentElement, group: a.closest(".group") };
  });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function filter() {
    var q = search.value.trim().toLowerCase();
    var shown = 0;
    links.forEach(function (l) {
      var i = q ? l.text.toLowerCase().indexOf(q) : -1;
      var hit = !q || i >= 0;
      l.li.hidden = !hit;
      l.label.innerHTML = i >= 0 ? esc(l.text.slice(0, i)) + "<mark>" + esc(l.text.slice(i, i + q.length)) + "</mark>" + esc(l.text.slice(i + q.length)) : esc(l.text);
      if (hit) shown += 1;
    });
    $$(".group").forEach(function (g) { g.hidden = !$$("li", g).some(function (li) { return !li.hidden; }); });
    noMatch.hidden = shown > 0;
  }
  if (search) {
    search.addEventListener("input", filter);
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = links.filter(function (l) { return !l.li.hidden; })[0];
        if (first) location.href = first.a.href;
      } else if (e.key === "Escape") {
        search.value = ""; filter(); search.blur();
      }
    });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "") || (e.target && e.target.isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (getComputedStyle(sidebar).display === "none") setMenu(true);
        search.focus();
      } else if (e.key === "Escape" && sidebar.classList.contains("open")) {
        setMenu(false); menu.focus();
      }
    });
  }

  // ---- copy buttons on code blocks
  $$("article pre").forEach(function (pre) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy"; b.textContent = "复制";
    b.addEventListener("click", function () {
      var text = ($("code", pre) || pre).innerText.replace(/\n$/, "");
      var done = function (ok) {
        b.textContent = ok ? "已复制" : "复制失败"; b.classList.add("done");
        clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = "复制"; b.classList.remove("done"); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        try { done(document.execCommand("copy")); } catch (e) { done(false); }
        t.remove();
      }
    });
    pre.appendChild(b);
  });

  // ---- "on this page": mark the section being read
  var tocLinks = $$(".toc a");
  var heads = $$("article h2[id]");
  if (!tocLinks.length || !heads.length) return;
  var byId = {};
  tocLinks.forEach(function (a) { byId[decodeURIComponent(a.getAttribute("href").slice(1))] = a; });
  function mark() {
    var line = parseFloat(getComputedStyle(root).getPropertyValue("--top")) + window.innerHeight * 0.25;
    var current = heads[0];
    heads.forEach(function (h) { if (h.getBoundingClientRect().top <= line) current = h; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = heads[heads.length - 1];
    tocLinks.forEach(function (a) { a.classList.toggle("on", a === byId[current.id]); });
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { mark(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", mark);
  mark();
})();
