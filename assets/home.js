"use strict";

(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ------------------------------------------------------------------ Platform detection & primary downloads
  const DOWNLOADS = {
    macos: {
      label: "Download for macOS",
      url: "https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-arm64.dmg"
    },
    windows: {
      label: "Download for Windows",
      url: "https://lipidplus.org/releases/v0.9.0/LIPID+-0.9.0-x64-Setup.exe"
    }
  };

  function detectPlatform() {
    const raw =
      (navigator.userAgentData && navigator.userAgentData.platform) ||
      navigator.platform ||
      navigator.userAgent ||
      "";
    return /(?:^|\b)(?:win(?:32|64)?|windows)/i.test(raw) ? "windows" : "macos";
  }

  const detectedOs = detectPlatform();
  const primaryDownload = DOWNLOADS[detectedOs];
  $$("[data-primary-download]").forEach((link) => {
    link.href = primaryDownload.url;
    const labelEl = $("[data-primary-label]", link);
    if (labelEl) {
      labelEl.textContent = primaryDownload.label;
    } else {
      link.setAttribute("aria-label", primaryDownload.label);
      link.setAttribute("title", primaryDownload.label);
    }
  });

  // ------------------------------------------------------------------ Toast
  let toastTimer = 0;
  const toastEl = $("#toast");
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2400);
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

  $$("[data-jump-cli]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      setMode("terminal");
      const target = $("#showcase");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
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
  let currentCliKey = detectedOs === "windows" ? "win" : "unix";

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
  renderCliState();

  $$("[data-cli-mode]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const key = btn.dataset.cliMode;
      if (!CLI_COMMANDS[key]) return;
      currentCliKey = key;
      renderCliState();
      closeMenus(null);
    });
  });

  if (cliCopyBtn) {
    cliCopyBtn.addEventListener("click", async () => {
      const text = getCurrentCliCommand();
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

  $$(".dl-item.disabled").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      showToast("Coming soon — macOS Apple Silicon and Windows 64-bit are currently available");
    });
  });
})();
