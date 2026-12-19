// LIPID+ docs: theme switch, the contents drawer on a narrow screen, page search, Copy on code blocks, "On this page".
(function () {
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // ---- theme: light -> system -> dark, one button that cycles (kept in localStorage)
  var ORDER = ["light", "system", "dark"];
  var NAME = { light: "浅色", system: "跟随系统", dark: "深色" };
  var themeBtn = $("#theme");
  function pref() { var t = root.getAttribute("data-theme"); return t === "light" || t === "dark" ? t : "system"; }
  function showTheme() {
    var p = pref(), next = ORDER[(ORDER.indexOf(p) + 1) % ORDER.length];
    $$("[data-theme-icon]", themeBtn).forEach(function (g) { g.hidden = g.getAttribute("data-theme-icon") !== p; });
    themeBtn.title = "外观：" + NAME[p] + "（点击切换为" + NAME[next] + "）";
    themeBtn.setAttribute("aria-label", "外观：" + NAME[p]);
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = ORDER[(ORDER.indexOf(pref()) + 1) % ORDER.length];
      if (next === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", next);
      try { if (next === "system") localStorage.removeItem("lipidplus.theme"); else localStorage.setItem("lipidplus.theme", next); } catch (e) {}
      showTheme();
    });
    showTheme();
  }

  // ---- contents drawer (narrow screens)
  var docs = $("#docs"), menu = $("#docs-menu"), backdrop = $("#docs-backdrop"), nav = $("#docs-nav");
  function setNav(open) {
    docs.classList.toggle("nav-open", open);
    menu.setAttribute("aria-expanded", open ? "true" : "false");
  }
  menu.addEventListener("click", function () { setNav(true); });
  backdrop.addEventListener("click", function () { setNav(false); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });

  // ---- page search: filters the contents; Enter opens the first match; "/" focuses it; Esc clears
  var search = $("#docs-search"), noMatch = $("#docs-nomatch");
  var links = $$(".docs-link").map(function (a) {
    var label = $(".label", a);
    return { a: a, label: label, text: label.textContent, section: a.closest(".docs-nav-section") };
  });
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function filter() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    links.forEach(function (l) {
      var i = q ? l.text.toLowerCase().indexOf(q) : -1, hit = !q || i >= 0;
      l.a.hidden = !hit;
      l.label.innerHTML = i >= 0 ? esc(l.text.slice(0, i)) + "<mark>" + esc(l.text.slice(i, i + q.length)) + "</mark>" + esc(l.text.slice(i + q.length)) : esc(l.text);
      if (hit) shown += 1;
    });
    $$(".docs-nav-section").forEach(function (s) { s.hidden = !$$(".docs-link", s).some(function (a) { return !a.hidden; }); });
    noMatch.hidden = shown > 0;
  }
  search.addEventListener("input", filter);
  search.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var first = links.filter(function (l) { return !l.a.hidden; })[0];
      if (first) location.href = first.a.href;
    } else if (e.key === "Escape") {
      e.stopPropagation(); search.value = ""; filter(); search.blur();
    }
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target, typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (getComputedStyle(menu).display !== "none") setNav(true);
      search.focus();
    } else if (e.key === "Escape" && docs.classList.contains("nav-open")) {
      setNav(false); menu.focus();
    }
  });

  // ---- Copy on code blocks
  $$(".doc-copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var code = $("pre", b.parentElement), text = (code ? code.innerText : "").replace(/\n$/, "");
      var done = function (ok) {
        b.textContent = ok ? "已复制" : "复制失败"; b.classList.toggle("done", ok);
        b.setAttribute("aria-label", ok ? "已复制" : "复制失败");
        clearTimeout(b._t);
        b._t = setTimeout(function () { b.textContent = "复制"; b.classList.remove("done"); b.setAttribute("aria-label", "复制代码"); }, 1600);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { done(document.execCommand("copy")); } catch (err) { done(false); }
        ta.remove();
      }
    });
  });

  // ---- "On this page": the heading last scrolled past is marked; a click scrolls smoothly
  var tocLinks = $$(".docs-toc-link");
  var heads = tocLinks.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))); });
  if (!tocLinks.length) return;
  function spy() {
    var cur = 0;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 110) cur = i; });
    tocLinks.forEach(function (a, i) { a.classList.toggle("active", i === cur); });
  }
  tocLinks.forEach(function (a, i) {
    a.addEventListener("click", function (e) {
      if (!heads[i]) return;
      e.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      heads[i].scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", a.getAttribute("href"));
    });
  });
  window.addEventListener("scroll", spy, { passive: true });
  spy();
})();
