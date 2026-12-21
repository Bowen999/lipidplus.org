"use strict";

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------ Release URLs & platform configs
  const INSTALLERS = {
    macos: {
      url: "https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-arm64.dmg"
    },
    windows: {
      url: "https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-x64-Setup.exe",
      toast: "Downloading for Windows — if SmartScreen appears, click More info → Run anyway"
    }
  };

  const PLATFORM_CTA = {
    "macos-arm": {
      label: "Download for macOS",
      navLabel: "Download",
      href: INSTALLERS.macos.url,
      downloadPlatform: "macos",
      jumpCli: false,
      note: "",
      secondary: { label: "Install CLI", href: "#showcase", jumpCli: true },
      defaultCli: "unix",
      defaultTab: "desktop"
    },
    windows: {
      label: "Download for Windows",
      navLabel: "Download",
      href: INSTALLERS.windows.url,
      downloadPlatform: "windows",
      jumpCli: false,
      note: "",
      secondary: { label: "Install CLI", href: "#showcase", jumpCli: true },
      defaultCli: "win",
      defaultTab: "desktop"
    },
    "macos-intel": {
      label: "Install CLI for macOS",
      navLabel: "Install CLI",
      href: "#showcase",
      downloadPlatform: "",
      jumpCli: true,
      note: "Intel Mac detected — Desktop requires Apple Silicon (M1–M4); use the Terminal CLI below.",
      secondary: { label: "Install Guide", href: "docs/install", jumpCli: false },
      defaultCli: "unix",
      defaultTab: "desktop"
    },
    linux: {
      label: "Install CLI for Linux",
      navLabel: "Install CLI",
      href: "#showcase",
      downloadPlatform: "",
      jumpCli: true,
      note: "",
      secondary: { label: "Install Guide", href: "docs/install", jumpCli: false },
      defaultCli: "unix",
      defaultTab: "terminal"
    },
    mobile: {
      label: "View Install Guide",
      navLabel: "Install Guide",
      href: "docs/install",
      downloadPlatform: "",
      jumpCli: false,
      note: "Desktop app for macOS & Windows; CLI for Linux/macOS/Windows.",
      secondary: { label: "Install CLI", href: "#showcase", jumpCli: true },
      defaultCli: "unix",
      defaultTab: "desktop"
    }
  };

  function detectPlatform(nav = navigator) {
    const uad = nav && nav.userAgentData;
    const platform = (uad && uad.platform) || (nav && nav.platform) || "";
    const ua = (nav && nav.userAgent) || "";
    const touchPoints = Number((nav && nav.maxTouchPoints) || 0);

    if (
      (uad && uad.mobile === true) ||
      /android|iphone|ipad|ipod|mobile|iemobile|blackberry|opera mini/i.test(ua) ||
      /android|iphone|ipad|ipod/i.test(platform) ||
      (/mac/i.test(platform) && touchPoints > 1)
    ) {
      return "mobile";
    }

    const combined = platform || ua;
    if (/(?:^|\b)(?:win(?:32|64)?|windows)/i.test(combined)) {
      return "windows";
    }

    if (/linux|x11|cros/i.test(combined) && !/android/i.test(ua)) {
      return "linux";
    }

    if (/mac|darwin/i.test(combined) || /mac os x|macintosh/i.test(ua)) {
      return "macos-arm";
    }

    return "macos-arm";
  }

  async function detectPlatformAsync(nav = navigator) {
    const base = detectPlatform(nav);
    if (base !== "macos-arm") return base;
    const uad = nav && nav.userAgentData;
    if (uad && typeof uad.getHighEntropyValues === "function") {
      try {
        const info = await uad.getHighEntropyValues(["architecture"]);
        const arch = String((info && info.architecture) || "").toLowerCase();
        if (arch === "x86" || arch === "x86_64" || arch === "x64") {
          return "macos-intel";
        }
      } catch (_) {
        // Keep macos-arm fallback when high-entropy hints are unavailable
      }
    }
    return "macos-arm";
  }

  // ------------------------------------------------------------------ Clipboard & Toast
  let toastTimer = 0;
  const toastEl = $("#toast");
  function showToast(msg, durationMs = 2400) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), durationMs);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  // ------------------------------------------------------------------ Split dropdown menus
  function closeMenus(except) {
    $$(".split-wrap.open, .cli-os-wrap.open").forEach((wrap) => {
      if (wrap === except) return;
      wrap.classList.remove("open");
      const btn = $("[aria-expanded]", wrap);
      const menu = $(".dl-menu", wrap);
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  }

  $$("[data-menu-toggle]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const wrap = btn.closest(".split-wrap, .cli-os-wrap");
      const menu = $(".dl-menu", wrap);
      const willOpen = !wrap.classList.contains("open");
      closeMenus(willOpen ? wrap : null);
      wrap.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
      if (menu) menu.hidden = !willOpen;
    });
  });

  document.addEventListener("click", () => closeMenus(null));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenus(null);
  });

  // ------------------------------------------------------------------ Showcase Tabs (Desktop / Terminal)
  const stageFrame = $("#stage-frame");
  const tabs = $$("[data-tab]");
  const panels = $$("[data-panel]");
  const actionBars = $$("[data-actions]");

  function setMode(mode) {
    if (stageFrame) stageFrame.dataset.mode = mode;
    tabs.forEach((btn) => {
      const on = btn.dataset.tab === mode;
      btn.setAttribute("aria-selected", String(on));
      btn.tabIndex = on ? 0 : -1;
    });
    panels.forEach((el) => {
      el.hidden = el.dataset.panel !== mode;
    });
    actionBars.forEach((el) => {
      el.hidden = el.dataset.actions !== mode;
    });
    closeMenus(null);
  }

  function jumpToCli(e) {
    if (e) e.preventDefault();
    setMode("terminal");
    const target = $("#showcase");
    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  tabs.forEach((btn, idx) => {
    btn.addEventListener("click", () => setMode(btn.dataset.tab));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const next = tabs[(idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        setMode(next.dataset.tab);
      }
    });
  });

  document.addEventListener("click", (e) => {
    const jumper = e.target && e.target.closest ? e.target.closest("[data-jump-cli]") : null;
    if (!jumper) return;
    jumpToCli(e);
  });

  // ------------------------------------------------------------------ Download click hints
  document.addEventListener("click", (e) => {
    const link = e.target && e.target.closest ? e.target.closest("a[data-download-platform]") : null;
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === "number" && e.button !== 0)) return;
    const platform = link.dataset.downloadPlatform;
    closeMenus(null);
    // macOS .dmg downloads natively with no modal/toast (2-step guide lives inside the .dmg window)
    if (platform === "windows" && INSTALLERS.windows.toast) {
      showToast(INSTALLERS.windows.toast, 6000);
    }
  });

  // ------------------------------------------------------------------ Terminal Install Selector, mzML Toggle & Copy
  const CLI_COMMANDS = {
    unix: {
      label: "macOS / Linux",
      base: "curl -fsSL https://lipidplus.org/install.sh | bash",
      mzml: "curl -fsSL https://lipidplus.org/install.sh | LIPID_PLUS_WITH_MZML=1 bash"
    },
    win: {
      label: "Windows",
      base: "irm https://lipidplus.org/install.ps1 | iex",
      mzml: "$env:LIPID_PLUS_WITH_MZML='1'; irm https://lipidplus.org/install.ps1 | iex"
    }
  };

  const cliCodeEl = $("#cli-code");
  const cliOsLabel = $("#cli-os-label");
  const cliCopyBtn = $("#cli-copy");
  const cliMzmlInput = $("#cli-mzml");
  const cliMzmlNote = $("#cli-mzml-note");
  let currentCliKey = "unix";
  let userPickedCli = false;

  function getCurrentCliCommand() {
    const entry = CLI_COMMANDS[currentCliKey] || CLI_COMMANDS.unix;
    const withMzml = Boolean(cliMzmlInput && cliMzmlInput.checked);
    return withMzml ? entry.mzml : entry.base;
  }

  function renderCliState() {
    const entry = CLI_COMMANDS[currentCliKey] || CLI_COMMANDS.unix;
    const withMzml = Boolean(cliMzmlInput && cliMzmlInput.checked);
    if (cliOsLabel) cliOsLabel.textContent = entry.label;
    if (cliCodeEl) cliCodeEl.textContent = getCurrentCliCommand();
    if (cliMzmlNote) cliMzmlNote.hidden = !withMzml;
  }

  if (cliMzmlInput) {
    cliMzmlInput.checked = false;
    cliMzmlInput.addEventListener("change", renderCliState);
  }

  $$("[data-cli-mode]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const key = btn.dataset.cliMode;
      if (!CLI_COMMANDS[key]) return;
      userPickedCli = true;
      currentCliKey = key;
      renderCliState();
      closeMenus(null);
    });
  });

  if (cliCopyBtn) {
    cliCopyBtn.addEventListener("click", async () => {
      await copyText(getCurrentCliCommand());
      cliCopyBtn.classList.add("copied");
      const copyIcon = $(".icon-copy", cliCopyBtn);
      const checkIcon = $(".icon-check", cliCopyBtn);
      if (copyIcon && checkIcon) {
        copyIcon.hidden = true;
        checkIcon.hidden = false;
      }
      showToast("Install command copied");
      setTimeout(() => {
        cliCopyBtn.classList.remove("copied");
        if (copyIcon && checkIcon) {
          copyIcon.hidden = false;
          checkIcon.hidden = true;
        }
      }, 1800);
    });
  }

  // ------------------------------------------------------------------ Apply platform bucket to CTAs & Showcase
  const heroNoteEl = $("#hero-platform-note");
  const heroSecondaryEl = $("#hero-secondary-cta");

  function applyPlatform(bucket, isInitial = false) {
    const cfg = PLATFORM_CTA[bucket] || PLATFORM_CTA["macos-arm"];

    $$("[data-primary-download]").forEach((link) => {
      link.setAttribute("href", cfg.href);
      if (cfg.downloadPlatform) {
        link.dataset.downloadPlatform = cfg.downloadPlatform;
      } else {
        delete link.dataset.downloadPlatform;
      }
      if (cfg.jumpCli) {
        link.dataset.jumpCli = "";
      } else {
        delete link.dataset.jumpCli;
      }
      const labelEl = $("[data-primary-label]", link);
      if (labelEl) {
        labelEl.textContent = cfg.label;
        const iconEl = $("svg", link);
        if (iconEl) iconEl.hidden = !cfg.downloadPlatform && !cfg.jumpCli;
      } else {
        link.textContent = cfg.navLabel;
        link.setAttribute("aria-label", cfg.label);
        link.setAttribute("title", cfg.label);
      }
    });

    if (heroSecondaryEl && cfg.secondary) {
      heroSecondaryEl.textContent = cfg.secondary.label;
      heroSecondaryEl.setAttribute("href", cfg.secondary.href);
      if (cfg.secondary.jumpCli) {
        heroSecondaryEl.dataset.jumpCli = "";
      } else {
        delete heroSecondaryEl.dataset.jumpCli;
      }
    }

    if (heroNoteEl) {
      heroNoteEl.textContent = cfg.note;
      heroNoteEl.hidden = !cfg.note;
      heroNoteEl.dataset.bucket = bucket;
    }

    if (!userPickedCli) {
      currentCliKey = cfg.defaultCli;
      renderCliState();
    }

    if (isInitial && cfg.defaultTab === "terminal") {
      setMode("terminal");
    }
  }

  const initialBucket = detectPlatform();
  applyPlatform(initialBucket, true);
  detectPlatformAsync().then((resolvedBucket) => {
    if (resolvedBucket !== initialBucket) {
      applyPlatform(resolvedBucket, false);
    }
  });

  $$(".dl-item.disabled").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      showToast("macOS Apple Silicon & Windows 64-bit Desktop available; Intel Mac & Linux supported via CLI");
    });
  });

  // Expose pure helpers for deterministic automated tests
  if (typeof window !== "undefined") {
    window.__LIPID_PLUS_HOME__ = {
      detectPlatform,
      detectPlatformAsync,
      applyPlatform,
      showToast,
      INSTALLERS,
      PLATFORM_CTA,
      CLI_COMMANDS
    };
  }
})();
