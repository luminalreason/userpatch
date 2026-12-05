// ==UserScript==
// @name         HDHub4u + HUBLinks Redesign
// @namespace    https://github.com/luminalreason/userpatch
// @version      0.5.4
// @description  Reworks HDHub4u and HUBLinks with a shared responsive, system-themed interface and clearer release links.
// @author       luminalreason
// @match        *://*/*
// @run-at       document-start
// @inject-into  content
// @grant        GM_xmlhttpRequest
// @noframes
// ==/UserScript==

// Generated from src/ — do not edit by hand.
;(function installLoadingCover(force = false, timeoutMs = 8000) {
  const root = document.documentElement
  if (!root) {
    // Some injection paths run before the parser creates <html>. Retry in the
    // mutation microtask instead of waiting for the much later body event.
    let timeout = 0
    const pending = new MutationObserver(() => {
      if (document.documentElement) {
        pending.disconnect()
        window.clearTimeout(timeout)
        installLoadingCover(force, timeoutMs)
      }
    })
    pending.observe(document, { childList: true })
    timeout = window.setTimeout(() => pending.disconnect(), timeoutMs)
    window.addEventListener(
      "pagehide",
      () => {
        pending.disconnect()
        window.clearTimeout(timeout)
      },
      { once: true }
    )
    return null
  }
  const isChallenge = () =>
    /just a moment|attention required|checking your browser/i.test(
      document.title
    ) ||
    location.pathname.startsWith("/cdn-cgi/") ||
    Boolean(
      document.querySelector(
        "#challenge-form, #challenge-running, #cf-challenge-running, .cf-turnstile"
      )
    )
  if (isChallenge()) {
    return null
  }
  if (
    !force &&
    (!/(^|\.)(4khdhub|hdhub4u|hblinks|hubcloud|hubcdn)\./i.test(
      location.hostname
    ) ||
      /\.(mkv|mp4|avi|mov|webm|zip|rar|7z|iso|mp3|flac)$/i.test(
        location.pathname
      ))
  ) {
    return null
  }
  const existing = document.getElementById("userpatch-page-loader")
  if (existing) {
    return existing
  }
  let style = document.getElementById("userpatch-page-loader-style")
  if (!style) {
    style = document.createElement("style")
    style.id = "userpatch-page-loader-style"
    style.textContent = `
      html[data-userpatch-loading] { background: #0a0a0a !important; color-scheme: light dark !important; }
      /* Visibility alone can be overridden by the source's visible children.
         Opacity suppresses the entire body, including its white background. */
      html[data-userpatch-loading] > body {
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #userpatch-page-loader {
        all: initial !important; position: fixed !important; inset: 0 !important;
        z-index: 2147483647 !important; display: grid !important;
        place-items: center !important; visibility: visible !important;
        background: #0a0a0a !important; color: #fafafa !important;
      }
      #userpatch-page-loader progress, progress.userpatch-loading-spinner {
        appearance: none !important; display: block !important;
        inline-size: 2rem !important; block-size: 2rem !important;
        box-sizing: border-box !important; margin: auto !important;
        border: 2px solid #444 !important; border-block-start-color: #fafafa !important;
        border-radius: 50% !important; background: transparent !important;
        animation: userpatch-loader-spin 1s linear infinite !important;
      }
      #userpatch-page-loader progress::-webkit-progress-bar,
      progress.userpatch-loading-spinner::-webkit-progress-bar { display: none; }
      #userpatch-page-loader progress::-moz-progress-bar,
      progress.userpatch-loading-spinner::-moz-progress-bar { background: transparent; }
      @keyframes userpatch-loader-spin { to { transform: rotate(360deg); } }
      @media (prefers-color-scheme: light) {
        html[data-userpatch-loading] { background: #ffffff !important; }
        #userpatch-page-loader { background: #ffffff !important; color: #0a0a0a !important; }
        #userpatch-page-loader progress, progress.userpatch-loading-spinner {
          border-color: #ddd !important;
          border-block-start-color: #0a0a0a !important;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        #userpatch-page-loader progress, progress.userpatch-loading-spinner { animation-duration: 6s !important; }
      }
    `
    root.append(style)
  }
  const cover = document.createElement("div")
  cover.id = "userpatch-page-loader"
  cover.setAttribute("aria-busy", "true")
  const spinner = document.createElement("progress")
  spinner.setAttribute("aria-label", "Loading page")
  cover.append(spinner)
  root.dataset.userpatchLoading = ""
  root.append(cover)
  let timer = 0
  const cleanup = () => {
    delete root.dataset.userpatchLoading
    cover.remove()
    observer.disconnect()
    window.clearTimeout(timer)
  }
  const observer = new MutationObserver(() => {
    if (!Object.hasOwn(root.dataset, "userpatchLoading") || isChallenge()) {
      cleanup()
      return
    }
    // Some themes rebuild body/head during startup. Keep the cover and its
    // stylesheet outside those containers until the redesign explicitly reveals.
    if (!style.isConnected) {
      root.append(style)
    }
    if (!cover.isConnected) {
      root.append(cover)
    }
  })
  observer.observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-userpatch-loading"],
  })
  timer = window.setTimeout(cleanup, timeoutMs)
  window.addEventListener(
    "pagehide",
    () => {
      // Do not uncover a partially parsed outgoing document during navigation.
      observer.disconnect()
      window.clearTimeout(timer)
    },
    { once: true }
  )
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      cleanup()
    }
  })
  return cover
})()

;("use strict")

;(function () {
  // src/shared/cloudflare.js
  const isCloudflareChallenge$1 = () => {
    try {
      return (
        /just a moment|attention required|checking your browser/i.test(
          document.title || ""
        ) ||
        Boolean(
          document.querySelector(
            "#challenge-running, #cf-challenge-running, #challenge-form, .cf-turnstile, [name='cf-turnstile-response'], script[src*='/cdn-cgi/challenge-platform/']"
          )
        )
      )
    } catch {
      return true
    }
  }

  // src/shared/icons.js
  const LUCIDE_ICON_TEMPLATES = new Map()
  const createLucideIcon$2 = (name, shapes, decorate) => {
    const cached = LUCIDE_ICON_TEMPLATES.get(name)
    if (cached) {
      return cached.cloneNode(true)
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
    svg.setAttribute("width", "24")
    svg.setAttribute("height", "24")
    svg.setAttribute("viewBox", "0 0 24 24")
    svg.setAttribute("fill", "none")
    svg.setAttribute("stroke", "currentColor")
    svg.setAttribute("stroke-width", "2")
    svg.setAttribute("stroke-linecap", "round")
    svg.setAttribute("stroke-linejoin", "round")
    svg.setAttribute("aria-hidden", "true")
    svg.setAttribute("focusable", "false")
    if (decorate) {
      decorate(svg, name)
    }
    for (const [tagName, attributes] of shapes[name] || []) {
      const shape = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tagName
      )
      for (const [attribute, value] of Object.entries(attributes)) {
        shape.setAttribute(attribute, value)
      }
      svg.append(shape)
    }
    LUCIDE_ICON_TEMPLATES.set(name, svg)
    return svg.cloneNode(true)
  }

  // src/shared/select.js
  const createSelectTrigger = (id, label, icon) => {
    const trigger = document.createElement("button")
    trigger.type = "button"
    trigger.className = "userpatch-season-trigger"
    trigger.setAttribute("role", "combobox")
    trigger.setAttribute("aria-haspopup", "listbox")
    trigger.setAttribute("aria-expanded", "false")
    trigger.setAttribute("aria-controls", id)
    trigger.setAttribute("aria-label", label)
    const value = document.createElement("span")
    value.className = "userpatch-season-value"
    icon.classList.add("userpatch-season-chevron")
    trigger.append(value, icon)
    return {
      trigger,
      value,
    }
  }
  const createSelectOption = (key, text, icon) => {
    const option = document.createElement("div")
    option.className = "userpatch-season-option"
    option.setAttribute("role", "option")
    option.tabIndex = -1
    option.dataset.selectKey = key
    const label = document.createElement("span")
    label.className = "userpatch-season-option-label"
    label.textContent = text
    icon.classList.add("userpatch-season-option-check")
    option.append(label, icon)
    return option
  }
  const SELECT_CSS = `
html.userpatch-maia .userpatch-season-trigger {
  display: flex;
  inline-size: 100%;
  box-sizing: border-box;
  min-inline-size: 0;
  block-size: 2.125rem;
  align-items: center;
  justify-content: space-between;
  gap: 0.375rem;
  padding: calc(0.375rem + 1px) calc(0.75rem + 1px);
  border: 0;
  border-radius: 0.75rem;
  background: var(--maia-selection-bg, rgb(255 255 255 / 0.15));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px rgb(255 255 255 / 0.12));
  color: var(--maia-foreground);
  font: inherit;
  font-size: 0.875rem !important;
  font-weight: 400;
  line-height: 1.25;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 140ms ease;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-season-trigger:hover:not(:disabled) {
    background: var(--maia-select-hover-bg, rgb(255 255 255 / 0.2));
  }
}

html.userpatch-maia .userpatch-season-trigger:active:not(:disabled) {
  background: var(--maia-select-hover-bg, rgb(255 255 255 / 0.25));
}

html.userpatch-maia .userpatch-season-trigger:focus-visible {
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

html.userpatch-maia .userpatch-season-trigger:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

html.userpatch-maia .userpatch-season-value {
  min-inline-size: 0;
  flex: 1 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
}

html.userpatch-maia .userpatch-season-popup {
  display: flex;
  inline-size: var(--userpatch-anchor-width, 100%);
  min-inline-size: min(max(var(--userpatch-anchor-width, 0px), 9rem), calc(100vw - 1rem));
  max-inline-size: calc(100vw - 1rem);
  max-block-size: var(--userpatch-popup-height, 22rem);
  flex-direction: column;
  box-sizing: border-box;
  pointer-events: auto;
  border: 1px solid
    color-mix(in oklch, var(--maia-foreground) 8%, transparent);
  border-radius: 1rem;
  background: var(--maia-popover);
  color: var(--maia-popover-foreground);
  box-shadow: 0 16px 40px rgb(0 0 0 / 0.28);
  overflow: hidden;
  opacity: 1;
  transform: scale(1);
  transform-origin: top left;
  transition:
    opacity 140ms var(--ease-out),
    transform 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-season-popup[data-side="top"] {
  transform-origin: bottom left;
}

@starting-style {
  html.userpatch-maia .userpatch-season-popup {
    opacity: 0;
    transform: scale(0.96);
  }
}

html.userpatch-maia .userpatch-season-menu {
  position: relative;
  display: block;
  inline-size: 100%;
  min-inline-size: 0;
  min-block-size: 0;
  max-block-size: var(--userpatch-menu-height, 22rem);
  flex: 0 1 auto;
  box-sizing: border-box;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
  padding: 0.25rem;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

html.userpatch-maia .userpatch-season-menu::-webkit-scrollbar {
  display: none;
}

html.userpatch-maia .userpatch-season-option {
  position: relative;
  display: flex;
  inline-size: 100%;
  min-block-size: 2.25rem;
  block-size: auto;
  box-sizing: border-box;
  align-items: center;
  gap: 0.625rem;
  padding: 0.5rem 2.25rem 0.5rem 0.75rem;
  border-radius: 0.75rem;
  color: var(--maia-popover-foreground);
  font-size: 0.875rem;
  line-height: 1.35;
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
  cursor: default;
  user-select: none;
  outline: none;
  transition:
    background-color 140ms var(--ease-out),
    color 140ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-season-option:hover {
    background: var(--maia-accent);
    color: var(--maia-accent-foreground);
  }
}

html.userpatch-maia .userpatch-season-option:focus-visible,
html.userpatch-maia .userpatch-season-option[data-highlighted] {
  outline: none;
  background: var(--maia-accent);
  color: var(--maia-accent-foreground);
}

html.userpatch-maia .userpatch-season-option-label {
  min-inline-size: 0;
  flex: 1 1 auto;
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: normal;
  line-height: 1.35;
}

html.userpatch-maia .userpatch-season-option-check {
  position: absolute;
  inset-inline-end: 0.5rem;
  inset-block-start: 50%;
  transform: translateY(-50%);
  inline-size: 1rem;
  block-size: 1rem;
  opacity: 0;
  transition: opacity 120ms var(--ease-out);
  pointer-events: none;
}

html.userpatch-maia .userpatch-season-option[aria-selected="true"] .userpatch-season-option-check {
  opacity: 1;
}

html.userpatch-maia .userpatch-season-chevron {
  display: block;
  flex: none;
  inline-size: 1rem;
  block-size: 1rem;
  color: var(--maia-muted-foreground);
  pointer-events: none;
}

`

  // src/shared/storage.js
  const storageGet = (key) => {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  }
  const storageSet = (key, value) => {
    try {
      if (value === null || value === undefined) {
        window.localStorage.removeItem(key)
      } else {
        window.localStorage.setItem(key, String(value))
      }
    } catch {}
  }
  let openedReleasesKey = ""
  const initStorage = (context) => {
    openedReleasesKey = context.openedReleasesKey
  }
  const getOpenedReleases = () => {
    try {
      const raw = storageGet(openedReleasesKey)
      if (!raw) {
        return new Set()
      }
      const parsed = JSON.parse(raw)
      return new Set(Array.isArray(parsed) ? parsed : [])
    } catch {
      return new Set()
    }
  }
  const saveOpenedRelease = (...identifiers) => {
    const valid = identifiers.filter(
      (id) => Boolean(id) && typeof id === "string"
    )
    if (!valid.length) {
      return
    }
    const items = getOpenedReleases()
    for (const identifier of valid) {
      items.delete(identifier)
      items.add(identifier)
    }
    storageSet(openedReleasesKey, JSON.stringify([...items].slice(-1e3)))
  }
  const markReleaseOpened = (row, item) => {
    if (row) {
      row.dataset.userpatchOpened = "true"
    }
    if (item) {
      item.dataset.userpatchOpened = "true"
    }
  }
  const isReleaseOpened = (identifier, linksRoot, openedReleases) => {
    if (identifier && openedReleases.has(identifier)) {
      return true
    }
    if (linksRoot) {
      for (const anchor of linksRoot.querySelectorAll("a[href]")) {
        if (openedReleases.has(anchor.href)) {
          return true
        }
      }
    }
    return false
  }

  // src/shared/system-theme.js
  const themeSettingKey = "userpatch-theme-setting"
  const getThemeSetting = () => {
    const saved = storageGet(themeSettingKey)
    return saved === "light" || saved === "dark" ? saved : "system"
  }
  const resolveTheme = () => {
    const saved = getThemeSetting()
    if (saved !== "system") {
      return saved
    }
    return preference.matches ? "dark" : "light"
  }
  let preference = null
  const updateSystemTheme = () => {
    const root = document.documentElement
    if (!root || !Object.hasOwn(root.dataset, "userpatchTheme")) {
      return
    }
    const theme = resolveTheme()
    if (root.dataset.userpatchTheme !== theme) {
      root.dataset.userpatchTheme = theme
    }
    if (Object.hasOwn(root.dataset, "detailTheme")) {
      root.classList.toggle("dark", theme === "dark")
      root.classList.toggle("light", theme === "light")
      root.dataset.detailTheme = theme
    }
    for (const meta of document.querySelectorAll(
      'meta[id^="userpatch-"][name="theme-color"]'
    )) {
      meta.content = theme === "dark" ? "#0a0a0a" : "#ffffff"
    }
  }
  const ensureSystemTheme = () => {
    if (!preference) {
      preference = window.matchMedia("(prefers-color-scheme: dark)")
      preference.addEventListener("change", updateSystemTheme)
      window.addEventListener("pagehide", () => {
        preference.removeEventListener("change", updateSystemTheme)
      })
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
          preference.addEventListener("change", updateSystemTheme)
          updateSystemTheme()
        }
      })
    }
    const theme = resolveTheme()
    document.documentElement.dataset.userpatchTheme = theme
    updateSystemTheme()
    return theme
  }
  const systemThemeCss = (legacyHsl = false) => {
    const light = {
      background: "1 0 0",
      foreground: "0.145 0 0",
      card: "1 0 0",
      "card-foreground": "0.145 0 0",
      popover: "1 0 0",
      "popover-foreground": "0.145 0 0",
      primary: "0.205 0 0",
      "primary-foreground": "0.985 0 0",
      secondary: "0.97 0 0",
      "secondary-foreground": "0.205 0 0",
      muted: "0.97 0 0",
      "muted-foreground": "0.556 0 0",
      accent: "0.97 0 0",
      "accent-foreground": "0.205 0 0",
      destructive: "0.577 0.245 27.325",
      border: "0.922 0 0",
      input: "0.922 0 0",
      ring: "0.708 0 0",
    }
    const hsl = {
      background: "0 0% 100%",
      foreground: "0 0% 3.94%",
      card: "0 0% 100%",
      "card-foreground": "0 0% 3.94%",
      popover: "0 0% 100%",
      "popover-foreground": "0 0% 3.94%",
      primary: "0 0% 9%",
      "primary-foreground": "0 0% 98%",
      secondary: "0 0% 96%",
      "secondary-foreground": "0 0% 9%",
      muted: "0 0% 96%",
      "muted-foreground": "0 0% 45%",
      accent: "0 0% 96%",
      "accent-foreground": "0 0% 9%",
      destructive: "0 72% 51%",
      border: "0 0% 90%",
      input: "0 0% 90%",
      ring: "0 0% 64%",
    }
    const tokens = Object.entries(light)
      .map(
        ([name, value]) =>
          `--maia-${name}: oklch(${value}) !important; --${name}: ${legacyHsl ? hsl[name] : `oklch(${value})`} !important;`
      )
      .join("\n")
    return `
    html.userpatch-maia, html[data-userpatch-theme] {
      color-scheme: light dark !important;
      --maia-poster-border: rgb(255 255 255 / 15%);
      --maia-card-depth-shadow: inset 0 1px 2px rgb(255 255 255 / 0.09),
        0 2px 4px rgb(0 0 0 / 0.5), 0 4px 8px rgb(0 0 0 / 0.3);
      --maia-poster-gloss: inset 0 1px 2px rgb(255 255 255 / 0.12);
    }
    html[data-userpatch-theme="dark"] { color-scheme: dark !important; }
    html[data-userpatch-theme="light"] {
        color-scheme: light !important;
        ${tokens}
        --maia-control-surface: oklch(0.98 0 0 / 90%);
        --maia-control-border-opacity: 0.14;
        --maia-ongoing-orange: #c65a00;
        --maia-ongoing-gold: #d97706;
        --maia-ongoing-deep-orange: #b45309;
        --maia-ongoing-glow-opacity: 0.32;
        --maia-ongoing-glow-blur: 12px;
        --maia-ongoing-shadow: 0 0 12px rgb(198 90 0 / 0.28),
          0 0 24px rgb(180 83 9 / 0.18);
        --maia-hdhub-running-border: linear-gradient(135deg in oklch,
          #c2410c, #d63d32 52%, #b91c1c);
        --maia-hdhub-running-shadow: 0 0 12px rgb(194 65 12 / 0.28),
          0 0 24px rgb(185 28 28 / 0.18);
        --maia-selection-bg: linear-gradient(180deg in oklch,
          oklch(0.90 0 0), oklch(0.84 0 0));
        --maia-select-hover-bg: linear-gradient(180deg in oklch,
          oklch(0.87 0 0), oklch(0.81 0 0));
        --maia-selection-shadow: inset 0 1px 0 rgb(255 255 255 / 0.9),
          inset 0 0 0 1px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.06);
        --maia-glass-shadow: 0 1px 2px rgb(0 0 0 / 0.04),
          0 2px 6px rgb(0 0 0 / 0.02);
        --maia-poster-border: rgb(0 0 0 / 15%);
        --maia-card-depth-shadow: inset 0 1px 2px rgb(255 255 255 / 0.31),
          0 2px 4px rgb(0 0 0 / 0.19), 0 4px 8px rgb(0 0 0 / 0.08);
        --maia-poster-gloss: inset 0 1px 2px rgb(255 255 255 / 0.25);
      }
      html.userpatch-maia[data-userpatch-theme="light"] .userpatch-media-badge img,
      html.userpatch-maia[data-userpatch-theme="light"] .userpatch-quality-tab img,
      html.userpatch-maia[data-userpatch-theme="light"] .userpatch-quality-filter img {
        filter: none !important;
      }
      html.userpatch-maia[data-userpatch-theme="light"] .userpatch-quality-tab:disabled img {
        filter: opacity(0.45) !important;
      }
  `
  }

  // src/shared/redesign-settings.js
  const dialogId = "userpatch-settings"
  const icons = {
    x: [["path", { d: "m18 6-12 12M6 6l12 12" }]],
    "chevron-down": [["path", { d: "m6 9 6 6 6-6" }]],
    check: [["path", { d: "M20 6 9 17l-5-5" }]],
    settings: [
      [
        "path",
        {
          d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
        },
      ],
      [
        "circle",
        {
          cx: 12,
          cy: 12,
          r: 3,
        },
      ],
    ],
  }
  const isEnabledByDefault = (key) => storageGet(key) !== "false"
  const syncShortNames = (enabled) => {
    document.documentElement.toggleAttribute(
      "data-userpatch-short-episodes",
      enabled
    )
  }
  const applyEpisodeNameSetting = (key) => {
    syncShortNames(isEnabledByDefault(key))
  }
  const applyFetchLinksSetting = (key) => {
    document.documentElement.toggleAttribute(
      "data-userpatch-fetch-links",
      typeof GM_xmlhttpRequest === "function" && isEnabledByDefault(key)
    )
  }
  const createThemeSelect = () => {
    const id = "userpatch-theme-options"
    const { trigger, value } = createSelectTrigger(
      id,
      "Theme",
      createLucideIcon$2("chevron-down", icons)
    )
    const picker = document.createElement("div")
    picker.id = id
    picker.className = "userpatch-season-popup userpatch-theme-picker"
    picker.setAttribute("popover", "auto")
    const list = document.createElement("div")
    list.className = "userpatch-season-menu"
    list.setAttribute("role", "listbox")
    list.setAttribute("aria-label", "Theme")
    list.id = `${id}-list`
    trigger.setAttribute("aria-controls", list.id)
    trigger.setAttribute("popovertarget", id)
    const options = ["System", "Light", "Dark"].map((label) =>
      createSelectOption(
        label.toLowerCase(),
        label,
        createLucideIcon$2("check", icons)
      )
    )
    list.append(...options)
    picker.append(list)
    const selectTheme = (theme) => {
      for (const option of options) {
        const selected = option.dataset.selectKey === theme
        option.setAttribute("aria-selected", String(selected))
        if (selected) {
          value.textContent = option.firstElementChild.textContent
          trigger.setAttribute("aria-valuetext", value.textContent)
        }
      }
    }
    const commitTheme = (option) => {
      const theme = option.dataset.selectKey
      selectTheme(theme)
      storageSet(themeSettingKey, theme === "system" ? null : theme)
      ensureSystemTheme()
      picker.hidePopover()
      trigger.focus()
    }
    selectTheme(getThemeSetting())
    const positionPicker = () => {
      if (CSS.supports("position-area: block-end span-inline-start")) {
        return
      }
      const anchor = trigger.getBoundingClientRect()
      const width = picker.offsetWidth
      const height = picker.offsetHeight
      picker.style.left = `${Math.max(8, anchor.right - width)}px`
      picker.style.top = `${anchor.bottom + height + 12 <= innerHeight ? anchor.bottom + 4 : Math.max(8, anchor.top - height - 4)}px`
    }
    picker.addEventListener("beforetoggle", (event) => {
      trigger.setAttribute("aria-expanded", String(event.newState === "open"))
    })
    picker.addEventListener("toggle", (event) => {
      if (event.newState === "open") {
        positionPicker()
        list.querySelector('[aria-selected="true"]')?.focus()
      }
    })
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        picker.showPopover({ source: trigger })
      }
    })
    list.addEventListener("click", (event) => {
      const option = event.target.closest('[role="option"]')
      if (option) {
        commitTheme(option)
      }
    })
    list.addEventListener("keydown", (event) => {
      const index = options.indexOf(event.target)
      switch (event.key) {
        case "Enter":
        case " ":
          commitTheme(event.target)
          break
        case "ArrowUp":
          options[Math.max(0, index - 1)].focus()
          break
        case "ArrowDown":
          options[Math.min(options.length - 1, index + 1)].focus()
          break
        case "Home":
          options[0].focus()
          break
        case "End":
          options.at(-1).focus()
          break
        case "Tab":
          picker.hidePopover()
          trigger.focus()
          return
        default: {
          if (
            event.key.length !== 1 ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey
          ) {
            return
          }
          const next = options.find((option) =>
            option.dataset.selectKey.startsWith(event.key.toLowerCase())
          )
          next?.focus()
        }
      }
      event.preventDefault()
    })
    return {
      trigger,
      picker,
    }
  }
  const ensureSettings = ({
    storageKeys,
    shortEpisodeNamesKey,
    fetchLinksKey,
  }) => {
    const existing = document.getElementById(dialogId)
    if (existing) {
      return existing
    }
    const dialog = document.createElement("dialog")
    dialog.id = dialogId
    dialog.className = "userpatch-settings-dialog"
    dialog.setAttribute("aria-labelledby", "userpatch-settings-title")
    dialog.innerHTML = `
    <div class="userpatch-settings-header">
      <h2 id="userpatch-settings-title">Settings</h2>
      <form method="dialog">
        <button type="submit" class="userpatch-settings-close" aria-label="Close settings" autofocus></button>
      </form>
    </div>
    <div class="userpatch-settings-fields">
      <div class="userpatch-settings-row userpatch-settings-theme"><span>Theme</span></div>
    </div>
    <div class="userpatch-settings-footer">
      <button type="button" class="userpatch-settings-button userpatch-clear-cache" aria-haspopup="dialog">Reset settings</button>
    </div>
  `
    dialog
      .querySelector(".userpatch-settings-close")
      .append(createLucideIcon$2("x", icons))
    const { trigger, picker } = createThemeSelect()
    dialog.querySelector(".userpatch-settings-theme").append(trigger, picker)
    const addSwitch = (labelText, descriptionText, key, apply) => {
      const label = document.createElement("label")
      label.className = "userpatch-settings-row"
      const text = document.createElement("span")
      text.id = `${key}-label`
      text.textContent = labelText
      const toggle = document.createElement("input")
      toggle.type = "checkbox"
      toggle.className = "userpatch-settings-switch"
      toggle.setAttribute("role", "switch")
      toggle.checked = isEnabledByDefault(key)
      toggle.addEventListener("change", () => {
        storageSet(key, String(toggle.checked))
        apply(key)
      })
      if (descriptionText) {
        const description = document.createElement("span")
        description.id = `${key}-description`
        description.className = "userpatch-settings-description"
        description.textContent = descriptionText
        const copy = document.createElement("span")
        copy.append(text, description)
        label.append(copy, toggle)
        toggle.setAttribute("aria-describedby", description.id)
      } else {
        label.append(text, toggle)
      }
      toggle.setAttribute("aria-labelledby", text.id)
      dialog.querySelector(".userpatch-settings-fields").append(label)
    }
    if (shortEpisodeNamesKey) {
      addSwitch(
        "Shorten episode filenames",
        "",
        shortEpisodeNamesKey,
        applyEpisodeNameSetting
      )
    }
    if (fetchLinksKey && typeof GM_xmlhttpRequest === "function") {
      addSwitch(
        "Show links on this page",
        "Use Show links to see download options without leaving the title page.",
        fetchLinksKey,
        applyFetchLinksSetting
      )
    }
    const confirmation = document.createElement("dialog")
    confirmation.id = "userpatch-cache-confirmation"
    confirmation.className =
      "userpatch-settings-dialog userpatch-cache-confirmation"
    confirmation.setAttribute("role", "alertdialog")
    confirmation.setAttribute("aria-labelledby", "userpatch-cache-title")
    confirmation.setAttribute("aria-describedby", "userpatch-cache-description")
    confirmation.innerHTML = `
    <div class="userpatch-cache-header">
      <h2 id="userpatch-cache-title">Reset settings?</h2>
      <p id="userpatch-cache-description">Restore default settings and clear your opened-link history, saved tabs, and filters for this site.</p>
    </div>
    <form method="dialog" class="userpatch-settings-footer">
      <button class="userpatch-settings-button" type="submit" autofocus>Cancel</button>
      <button class="userpatch-settings-button userpatch-settings-destructive" type="button">Reset settings</button>
    </form>
  `
    dialog
      .querySelector(".userpatch-clear-cache")
      .addEventListener("click", () => {
        confirmation.showModal()
      })
    confirmation
      .querySelector(".userpatch-settings-destructive")
      .addEventListener("click", () => {
        for (const [name, key] of Object.entries(storageKeys)) {
          if (name !== "seriesSeasonPrefix") {
            storageSet(key, null)
          }
        }
        for (const key of [
          themeSettingKey,
          shortEpisodeNamesKey,
          fetchLinksKey,
        ]) {
          if (key) {
            storageSet(key, null)
          }
        }
        try {
          if (storageKeys.seriesSeasonPrefix) {
            for (const key of Object.keys(localStorage)) {
              if (key.startsWith(storageKeys.seriesSeasonPrefix)) {
                localStorage.removeItem(key)
              }
            }
          }
        } catch {}
        location.reload()
      })
    document.body.append(dialog, confirmation)
    return dialog
  }
  const createSettingsButton = (config, labelVisible = false) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = labelVisible
      ? "userpatch-mobile-nav-item"
      : "userpatch-settings-trigger"
    button.setAttribute("aria-label", "Settings")
    button.setAttribute("aria-haspopup", "dialog")
    button.setAttribute("aria-controls", dialogId)
    const icon = createLucideIcon$2("settings", icons)
    if (labelVisible) {
      const iconWrapper = document.createElement("span")
      iconWrapper.className = "userpatch-mobile-nav-icon"
      iconWrapper.append(icon)
      const text = document.createElement("span")
      text.textContent = "Settings"
      button.append(iconWrapper, text)
    } else {
      button.append(icon)
    }
    button.addEventListener("click", () => ensureSettings(config).showModal())
    return button
  }
  const removeSettings = () => {
    document.getElementById(dialogId)?.remove()
    document.getElementById("userpatch-cache-confirmation")?.remove()
    delete document.documentElement.dataset.userpatchShortEpisodes
    delete document.documentElement.dataset.userpatchFetchLinks
  }
  const SETTINGS_CSS = `
${SELECT_CSS}
html.userpatch-maia dialog.userpatch-settings-dialog {
  position: fixed;
  inset: 0;
  box-sizing: border-box;
  inline-size: min(28rem, calc(100% - 2rem));
  max-block-size: calc(100dvh - 2rem);
  margin: auto;
  padding: 1.5rem;
  overflow: auto;
  overscroll-behavior: contain;
  border: 0;
  border-radius: 1.625rem;
  background: var(--maia-popover);
  color: var(--maia-popover-foreground);
  box-shadow: 0 0 0 1px color-mix(in oklch, var(--maia-foreground) 5%, transparent);
  font-size: 0.875rem;
}
html.userpatch-maia .userpatch-settings-dialog[open] {
  display: grid;
  gap: 1.5rem;
}
html.userpatch-maia .userpatch-settings-dialog::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
  background: rgb(0 0 0 / 80%);
  backdrop-filter: blur(2px);
}
html.userpatch-maia .userpatch-settings-header,
html.userpatch-maia .userpatch-settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
html.userpatch-maia .userpatch-settings-header form,
html.userpatch-maia .userpatch-settings-dialog :is(h2, p) {
  margin: 0;
}
html.userpatch-maia .userpatch-settings-header h2 {
  color: inherit;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1;
}
html.userpatch-maia .userpatch-settings-close,
html.userpatch-maia .userpatch-settings-button {
  display: inline-grid;
  place-items: center;
  flex: none;
  margin: 0;
  border: 1px solid transparent;
  border-radius: 1.625rem;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}
html.userpatch-maia .userpatch-settings-close {
  inline-size: 2rem;
  block-size: 2rem;
  margin-block: -0.25rem;
  margin-inline-end: -0.25rem;
  padding: 0;
}
html.userpatch-maia .userpatch-settings-close svg {
  inline-size: 1rem;
  block-size: 1rem;
}
html.userpatch-maia .userpatch-settings-close:hover {
  background: var(--maia-muted);
}
html.userpatch-maia .userpatch-settings-description {
  display: block;
  margin-block-start: 0.25rem;
  color: var(--maia-muted-foreground);
  font-size: 0.875rem;
  line-height: 1.4;
}
html.userpatch-maia .userpatch-settings-fields {
  display: grid;
  gap: 0.75rem;
}
html.userpatch-maia .userpatch-settings-row {
  min-block-size: 2.25rem;
  font: inherit;
  font-weight: 400;
}
html.userpatch-maia .userpatch-settings-row :is(span, .userpatch-settings-description),
html.userpatch-maia .userpatch-settings-row {
  font-size: inherit !important;
}
html.userpatch-maia .userpatch-settings-theme .userpatch-season-trigger {
  inline-size: 9rem;
  block-size: 2.25rem;
  margin: 0;
  font-size: inherit !important;
  anchor-name: --userpatch-theme-trigger;
}
html.userpatch-maia .userpatch-theme-picker {
  position: fixed;
  inset: 0 auto auto 0;
  inline-size: 9rem;
  margin: 0;
  padding: 0;
}
html.userpatch-maia .userpatch-theme-picker:not(:popover-open) {
  display: none;
}
@supports (position-area: block-end span-inline-start) {
  html.userpatch-maia .userpatch-theme-picker {
    inset: auto;
    position-anchor: --userpatch-theme-trigger;
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    margin-block: 0.25rem;
  }
}
html.userpatch-maia .userpatch-settings-switch {
  appearance: none;
  display: inline-flex;
  align-items: center;
  flex: none;
  inline-size: 2.75rem;
  block-size: 1.5rem;
  margin: 0 0.125rem 0 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 999px;
  background: var(--maia-input);
  cursor: pointer;
}
html.userpatch-maia .userpatch-settings-switch::before {
  inline-size: 1.25rem;
  block-size: 1.25rem;
  margin-inline: 1px;
  border-radius: 50%;
  background: light-dark(var(--maia-background), var(--maia-foreground));
  content: "";
}
html.userpatch-maia .userpatch-settings-switch:checked {
  background: var(--maia-primary);
}
html.userpatch-maia .userpatch-settings-switch:checked::before {
  margin-inline-start: auto;
  background: var(--maia-primary-foreground);
}
html.userpatch-maia .userpatch-settings-footer {
  display: flex;
  flex-direction: column-reverse;
  gap: 0.5rem;
  margin: 0;
}
html.userpatch-maia .userpatch-settings-button {
  block-size: 2.25rem;
  padding: 0 0.75rem;
  line-height: 1;
  border-color: var(--maia-border);
  background: color-mix(in oklch, var(--maia-input) 30%, transparent);
}
html.userpatch-maia .userpatch-settings-button:hover {
  background: color-mix(in oklch, var(--maia-input) 50%, transparent);
}
html.userpatch-maia .userpatch-settings-destructive {
  border-color: transparent;
  background: color-mix(in oklch, var(--maia-destructive) 15%, transparent);
  color: var(--maia-destructive);
}
html.userpatch-maia .userpatch-settings-destructive:hover {
  background: color-mix(in oklch, var(--maia-destructive) 25%, transparent);
}
html.userpatch-maia .userpatch-cache-header {
  display: grid;
  gap: 0.375rem;
  text-align: center;
}
html.userpatch-maia .userpatch-cache-header h2 {
  font-size: 1.125rem;
  font-weight: 500;
}
html.userpatch-maia .userpatch-cache-header p {
  color: var(--maia-muted-foreground);
}
@media (max-width: 39.99rem) {
  html.userpatch-maia .userpatch-cache-confirmation {
    max-inline-size: 20rem;
  }
}
@media (min-width: 40rem) {
  html.userpatch-maia .userpatch-settings-footer {
    flex-direction: row;
    justify-content: flex-end;
  }
  html.userpatch-maia .userpatch-cache-header {
    text-align: start;
  }
}
html.userpatch-maia .userpatch-settings-dialog :is(button:not(:where(.userpatch-season-trigger)), input):focus-visible {
  outline: 2px solid var(--maia-ring);
  outline-offset: 2px;
}
`

  // src/hblinks/branding.js
  const settings = {
    storageKeys: {},
    fetchLinksKey: "userpatch-hblinks-fetch-links",
  }
  const hblinksFetchLinksKey = settings.fetchLinksKey
  const LOGO_SVG = `<svg width="45" height="45" viewBox="0 0 45 45" fill="none" xmlns="http://www.w3.org/2000/svg"><g filter="url(#a)" clip-path="url(#c)"><rect x=".5" y=".358" width="44" height="44" rx="9.5" fill="#e67401"/><rect x="1.417" y="1.275" width="42.167" height="42.167" rx="8.583" stroke="url(#d)" stroke-width="1.833"/><path fill-rule="evenodd" clip-rule="evenodd" d="M17.244 22.054c-1.502-1.34-3.59-1.824-5.94-1.824v-5.872c3.003 0 6.8.596 9.847 3.313a12.3 12.3 0 0 1 2.141 2.506v-5.819c3.002 0 6.8.596 9.846 3.313C36.246 20.441 38 24.895 38 31.352h-5.871c0-5.438-1.457-8.014-2.898-9.298-1.494-1.333-3.57-1.82-5.905-1.824 1.738 2.709 2.686 6.374 2.686 11.122h-5.87c0-5.438-1.458-8.014-2.898-9.298m-5.848 1.723-.093-.059-.094.059c-.152.095-.422.264-.536.345a9.5 9.5 0 0 0-1.074.884C8.827 25.746 8 26.828 8 28.087c0 1.805 1.479 3.268 3.303 3.268s3.302-1.463 3.302-3.268c0-1.26-.827-2.34-1.598-3.081a9.5 9.5 0 0 0-1.074-.884c-.115-.081-.385-.25-.537-.345" fill="#fff"/></g><rect x=".431" y=".29" width="44.138" height="44.138" rx="9.569" stroke="#000" stroke-opacity=".6" stroke-width=".138"/><defs><linearGradient id="d" x1="22.5" y1=".358" x2="22.5" y2="44.358" gradientUnits="userSpaceOnUse"><stop stop-color="#f4820f"/><stop offset="1" stop-color="#d86600"/></linearGradient><clipPath id="c"><rect x=".5" y=".358" width="44" height="44" rx="9.5" fill="#fff"/></clipPath><filter id="a" x=".5" y="-17.517" width="44" height="61.875" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"/><feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feColorMatrix in="SourceAlpha" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/><feOffset dy="-17.875"/><feGaussianBlur stdDeviation="30"/><feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix values="0 0 0 0 0.901961 0 0 0 0 0.454902 0 0 0 0 0.00392157 0 0 0 0.2 0"/><feBlend in2="shape" result="effect1_innerShadow_467_3292"/></filter></defs></svg>`
  const LOGO_URI = `data:image/svg+xml,${encodeURIComponent(LOGO_SVG)}`
  const watchHblinksFavicon = () => {
    const start = () => {
      const head = document.head
      if (!head || !document.querySelector("#masthead .site-branding")) {
        return
      }
      const update = () => {
        if (isCloudflareChallenge$1()) {
          return
        }
        const icons = [...head.querySelectorAll('link[rel~="icon" i]')]
        const favicon = icons.find(
          (icon) => icon.getAttribute("href") === LOGO_URI
        )
        for (const icon of icons) {
          if (icon !== favicon) {
            icon.remove()
          }
        }
        if (!favicon) {
          const link = document.createElement("link")
          link.rel = "icon"
          link.type = "image/svg+xml"
          link.href = LOGO_URI
          link.sizes = "any"
          head.append(link)
        }
      }
      update()
      const observer = new MutationObserver(update)
      observer.observe(head, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["rel", "href"],
      })
      window.setTimeout(() => observer.disconnect(), 8e3)
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", start, { once: true })
    } else {
      start()
    }
  }
  const ensureHblinksBranding = () => {
    const brand = document.querySelector("#masthead .site-branding a")
    if (!brand || brand.querySelector(".userpatch-hblinks-logo")) {
      return
    }
    const logo = document.createElement("img")
    logo.className = "userpatch-hblinks-logo"
    logo.src = LOGO_URI
    logo.alt = ""
    logo.width = 38
    logo.height = 38
    brand.replaceChildren(logo, document.createTextNode("HUBLinks"))
    brand.closest(".site-branding").append(createSettingsButton(settings))
  }

  // src/hdhub4u/dom.js
  const normalizeText = (value) =>
    (value || "")
      .replaceAll(/[\uE000-\uF8FF]/gu, " ")
      .replaceAll(/\s+/g, " ")
      .trim()

  // src/shared/provider-logos.js
  const makeSvgDataUri$1 = (svg) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const HUBCLOUD_LOGO_SVG = String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.043 0.659 177.311 122.029" width="177" height="123">
  <defs>
    <linearGradient id="grad-left" gradientUnits="userSpaceOnUse" x1="31.00" y1="47.00" x2="11.00" y2="117.00">
      <stop offset="0" stop-color="#00aaef"/>
      <stop offset="1" stop-color="#0084e9"/>
    </linearGradient>
    <linearGradient id="grad-cyan" gradientUnits="userSpaceOnUse" x1="82.00" y1="-6.00" x2="59.60" y2="101.00">
      <stop offset="0" stop-color="#00f1f2"/>
      <stop offset="1" stop-color="#00a5ec"/>
    </linearGradient>
    <linearGradient id="grad-mid" gradientUnits="userSpaceOnUse" x1="138.00" y1="0.00" x2="65.30" y2="103.00">
      <stop offset="0" stop-color="#00d5f2"/>
      <stop offset="1" stop-color="#0064e3"/>
    </linearGradient>
    <linearGradient id="grad-white" gradientUnits="userSpaceOnUse" x1="123.00" y1="51.00" x2="123.00" y2="121.00" gradientTransform="matrix(1, 0, 0, 1.001083, 0, -0.055333)">
      <stop offset="0" stop-color="#fcfafb"/>
      <stop offset="1" stop-color="#f7f7f7"/>
    </linearGradient>
    <path id="left-blue-path" d="M 39.20 44.60 A 38.99 38.99 0 0 0 33.22 122.10 L 71.00 122.10 L 71.00 44.60 Z"/>
    <path id="cyan-dome-path" d="M 128.40 27.85 C 118.50 11.20, 100.50 0.93, 82.50 1.05 C 53.60 0.02, 28.14 26.14, 27.57 54.50 C 26.56 70.83, 36.41 86.79, 51.31 93.50 C 58.00 96.40, 66.00 98.00, 78.00 98.60 L 113.00 69.00 Z"/>
    <path id="mid-blue-path" d="M 131.80 27.73 L 128.40 27.85 C 99.62 27.66, 73.17 48.02, 63.30 74.50 C 57.02 89.28, 56.34 107.24, 64.40 122.10 L 145.00 122.10 L 169.17 98.00 A 45.07 45.07 0 0 0 131.80 27.73 Z"/>
    <path id="white-cloud-path" d="M 96.00 122.05 C 83.84 120.65, 73.97 109.64, 73.33 96.30 A 24.98 24.98 0 0 1 96.06 71.41 A 28.49 28.49 0 0 1 150.56 71.19 A 25.30 25.30 0 0 1 168.43 102.55 A 28.55 28.55 0 0 1 143.00 122.05 Z"/>
    <clipPath id="blue-silhouette">
      <path d="M 39.20 44.60 A 38.99 38.99 0 0 0 33.22 122.10 L 71.00 122.10 L 71.00 44.60 Z"/>
      <path d="M 128.40 27.85 C 118.50 11.20, 100.50 0.93, 82.50 1.05 C 53.60 0.02, 28.14 26.14, 27.57 54.50 C 26.56 70.83, 36.41 86.79, 51.31 93.50 C 58.00 96.40, 66.00 98.00, 78.00 98.60 L 113.00 69.00 Z"/>
      <path d="M 131.80 27.73 L 128.40 27.85 C 99.62 27.66, 73.17 48.02, 63.30 74.50 C 57.02 89.28, 56.34 107.24, 64.40 122.10 L 145.00 122.10 L 169.17 98.00 A 45.07 45.07 0 0 0 131.80 27.73 Z"/>
    </clipPath>
    <filter id="white-shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="blur"/>
      <feOffset in="blur" dx="-0.6" dy="-0.2" result="offsetBlur"/>
      <feFlood flood-color="#001950" flood-opacity="0.42" result="shadowColor"/>
      <feComposite in="shadowColor" in2="offsetBlur" operator="in"/>
    </filter>
  </defs>
  <path d="M 39.20 44.60 A 38.99 38.99 0 0 0 33.22 122.10 L 71.00 122.10 L 71.00 44.60 Z" fill="url(#grad-left)"/>
  <path d="M 128.40 27.85 C 118.50 11.20, 100.50 0.93, 82.50 1.05 C 53.60 0.02, 28.14 26.14, 27.57 54.50 C 26.56 70.83, 36.41 86.79, 51.31 93.50 C 58.00 96.40, 66.00 98.00, 78.00 98.60 L 113.00 69.00 Z" fill="url(#grad-cyan)"/>
  <path d="M 131.80 27.73 L 128.40 27.85 C 99.62 27.66, 73.17 48.02, 63.30 74.50 C 57.02 89.28, 56.34 107.24, 64.40 122.10 L 145.00 122.10 L 169.17 98.00 A 45.07 45.07 0 0 0 131.80 27.73 Z" fill="url(#grad-mid)"/>
  <path d="M 58.52 95.50 C 64.00 97.40, 70.00 98.20, 79.00 98.80 L 90.00 122.10 L 64.40 122.10 C 59.92 113.83, 58.14 104.61, 58.52 95.50 Z" fill="#005fd8"/>
  <g clip-path="url(#blue-silhouette)">
    <path d="M 96.00 122.05 C 83.84 120.65, 73.97 109.64, 73.33 96.30 A 24.98 24.98 0 0 1 96.06 71.41 A 28.49 28.49 0 0 1 150.56 71.19 A 25.30 25.30 0 0 1 168.43 102.55 A 28.55 28.55 0 0 1 143.00 122.05 Z" fill="#000000" filter="url(#white-shadow)"/>
  </g>
  <path d="M 96 122.127 C 83.84 120.725 73.97 109.703 73.33 96.349 C 73.324 83.406 83.184 72.598 96.06 71.432 C 102.375 50.406 129.058 44.108 144.089 60.096 C 147.064 63.259 149.277 67.061 150.56 71.212 C 164.237 74.834 172.289 88.98 168.43 102.606 C 164.745 113.711 156.691 121.445 145.022 122.127 L 96 122.127 Z" fill="url(#grad-white)" style=""/>
</svg>`
  const HUBCLOUD_LOGO_DATA_URI = makeSvgDataUri$1(HUBCLOUD_LOGO_SVG)
  const HUBDRIVE_LOGO_SVG = String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 249 249" width="249" height="249">
  <defs>
    <linearGradient id="bg-blue" gradientUnits="userSpaceOnUse" x1="35.36" y1="35.07" x2="165.36" y2="165.07">
      <stop offset="0" stop-color="#5492f0"/>
      <stop offset="1" stop-color="#468aef"/>
    </linearGradient>
    <linearGradient id="long-shadow" gradientUnits="userSpaceOnUse" x1="116.86" y1="162.07" x2="156.86" y2="231.37">
      <stop offset="0" stop-color="#001450" stop-opacity="0.068"/>
      <stop offset="1" stop-color="#001450" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="circle-clip">
      <circle cx="124.50" cy="124.50" r="123.88"/>
    </clipPath>
  </defs>
  <circle cx="124.50" cy="124.50" r="123.88" fill="url(#bg-blue)"/>
  <g clip-path="url(#circle-clip)">
    <path d="M 310.50 227.06 L 160.50 77.06 A 50.95 50.95 0 0 1 175.12 107.56 A 33.99 33.99 0 1 1 175.18 175.54 L 79.38 175.54 A 39.62 39.62 0 0 1 51.36 163.94 L 201.36 313.94 Z" fill="url(#long-shadow)"/>
  </g>
  <path d="M 175.18 175.54 L 79.38 175.54 A 39.62 39.62 0 0 1 76.32 96.42 A 50.95 50.95 0 0 1 175.12 107.56 A 33.99 33.99 0 1 1 175.18 175.54 Z M 108.39 97.26 H 141.59 V 125.44 H 158.42 L 125.09 158.69 L 91.83 125.44 H 108.39 Z" fill="#ffffff" fill-rule="evenodd"/>
</svg>`
  const HUBDRIVE_LOGO_DATA_URI = makeSvgDataUri$1(HUBDRIVE_LOGO_SVG)
  const HUBCDN_LOGO_SVG = String.raw`<svg width="216" height="260" viewBox="0 0 216 260" xmlns="http://www.w3.org/2000/svg"><title>undraw_handcrafts_heart</title><g fill="none"><path d="M94.612 259.442c-52.87-27.61-89.83-83.546-94.497-143.008-2.677-34.116 42-57.722 73.18-43.618s45.416 52.377 42.057 86.433c-3.36 34.055-20.522 64.984-20.74 100.193" fill="#b9fff4"/><path d="m180.8 59.136-.002-.002.022.057.002.002z" fill="#000"/><path d="M210.18 49.32c-9.959-27.16-41.17-31.961-64.158-17.966a102 102 0 0 0-10.83 7.159C126.986 22.216 114.311 6.342 96.626.665c-18.734-3.47-38.053 7.13-50.715 20.369C34.808 33.217 29.554 49.242 23.814 64.39c-7.425 19.42-5.637 40.524-.681 60.308 5.518 24.51 19.25 46.018 34.14 65.883 17.341 23.568 36.811 45.456 55.79 67.695-16.404-27.606-34.051-54.514-48.789-83.074-9.574-18.305-15.647-32.086-19.093-55.445a155 155 0 0 1-1.548-21.374c.179-8.247.613-8.191.746-9.59 2.97-15.129 15.054-38.773 20.212-45.34a39 39 0 0 1 4.92-4.745 27 27 0 0 1 3.381-2.086c4.253-2.02 2.698-2 12.054-4.589h.004c.699-.03 1.345-.032 1.868-.023.23.134.461.265.686.407 8.802 8.28 6.196 6.106 10.328 11.3l1.05 1.484a87.4 87.4 0 0 1 6.546 11.272c1.768 2.63 7.162 26.82 29.194 21.615a28.8 28.8 0 0 0 10.114-5.904 574 574 0 0 0 7.158-5.542c2.509-1.853 7.729-5.67 9.68-6.699a48 48 0 0 1 5.05-2.73 40 40 0 0 1 6.261-1.897c.41-.025.818-.085 1.228-.079.167.002.332.031.498.037.793.196 1.903.478 3.011.821.21.12.422.236.627.365a34 34 0 0 1 1.71 1.71q.766 1.148 1.387 2.381c1.5 4.087 2.738 8.265 3.704 12.51 3.598 14.583 2.86 25.085.322 37.42-10.04 46.747-36.895 82.132-64.628 125.968a621 621 0 0 1-9.546 13.878c10.995-10.373 21.466-21.286 31.577-32.52 21.612-23.877 43.757-47.96 57.517-77.437 7.013-14.537 13.001-29.855 14.723-46.011a112.4 112.4 0 0 0-4.835-45.038" fill="#6366f1"/></g></svg>`
  const HUBCDN_LOGO_DATA_URI = makeSvgDataUri$1(HUBCDN_LOGO_SVG)
  const GDFLIX_LOGO_DATA_URI = makeSvgDataUri$1(
    String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 13.5 100 100"><defs><clipPath id="a"><rect x="14" y="13.5" width="100" height="100" rx="22" ry="22"/></clipPath></defs><g clip-path="url(#a)"><path fill="#377ef0" d="M14 13.5h100v100H14z"/><path fill="#52b529" d="M14 13.5v100l12-3.5 19-32 19-32-17-32.5z"/><path fill="#f8c63d" d="M47 13.5h67V78H83L64 46z"/><path fill="#439422" d="M47 13.5 64 46h-7z"/><path fill="#2d67c5" d="m26 110 19-32h8z"/><path fill="#d5a425" d="M114 78H83v-6z"/><path fill="#fff" d="m64 46 19 32H45z"/></g></svg>`
  )
  const GOFILE_LOGO_DATA_URI = makeSvgDataUri$1(
    String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 55 294.5 189"><g fill="#e7af1e"><path d="M139 118h9v36h-12v-19.5l3-12z"/><path d="m40 128 99-5.5-3 12z"/></g><path fill="#e6e7e8" d="m74 62 83-5.5-2 11.5zm49 21 30-4-1 8zm35-28h98c0 13-2.5 27-5.5 35.5 14.5.5 27.5 2 37.5 3.5l-2 56H145z"/><path d="m256 55 32 39c-10-1.5-23-3-37.5-3.5C253.5 82 256 68 256 55" fill="#bdbfc1"/><g fill="#e7af1e"><path d="m77 167 38-4 1 8zM1 203l117-4 2 8z"/><path d="M114.5 154H168l20-17h107.5l-28 107h-144z"/></g></svg>`
  )

  // src/hdhub4u/provider-marks.js
  const HUB_PROVIDERS = Object.freeze([
    Object.freeze({
      name: "HubCloud",
      slug: "hubcloud",
      logo: HUBCLOUD_LOGO_DATA_URI,
    }),
    Object.freeze({
      name: "HubDrive",
      slug: "hubdrive",
      logo: HUBDRIVE_LOGO_DATA_URI,
    }),
    Object.freeze({
      name: "HubCDN",
      slug: "hubcdn",
      logo: HUBCDN_LOGO_DATA_URI,
    }),
  ])
  /**
   * Resolves a download link to its provider entry. Host prefixes win because
   * the domains rotate TLDs constantly (hubcloud.pw, hubcloud.mov, ...); when
   * the host is masked by a redirect service, a provider name in the link
   * text is still identifiable. Returns null for anything else.
   */
  const getHubProvider = (href, text = "") => {
    let host = ""
    try {
      host = new URL(href, location.href).hostname.toLowerCase()
    } catch {}
    for (const provider of HUB_PROVIDERS) {
      if (new RegExp(`(?:^|\\.)${provider.slug}\\.`).test(host)) {
        return provider
      }
    }
    const label = text.toLowerCase()
    for (const provider of HUB_PROVIDERS) {
      if (label.includes(provider.slug)) {
        return provider
      }
    }
    return null
  }

  // src/hdhub4u/download-parsing.js
  const extractSize = (text) => {
    const match = text.match(/(\d[\d.,]*)\s*(GB|MB)\b/i)
    return match ? `${match[1]}${match[2].toUpperCase()}` : ""
  }
  const cleanRowTitle = (text, size) => {
    let out = size ? text.replace(size, " ") : text
    out = out.replaceAll(/\[([^[\]]*)\]/g, (_match, inner) => {
      const cleaned = normalizeText(inner.replaceAll(/[-–—|]/g, " "))
      return cleaned ? ` ${cleaned} ` : " "
    })
    out = out.replaceAll(/\p{Extended_Pictographic}/gu, " ")
    out = out.replaceAll(/\s*[-–—|]\s*$/g, "")
    return normalizeText(out)
  }
  const RELEASE_PROVIDERS = Object.freeze({
    drive: {
      label: "Drive",
      icon: "download",
    },
    instant: {
      label: "Instant",
      icon: "zap",
    },
    watch: {
      label: "Watch online",
      icon: "play",
    },
    download: {
      label: "Download",
      icon: "download",
    },
  })
  const classifyHost = (href) => {
    try {
      const host = new URL(href, location.href).hostname.toLowerCase()
      if (/(?:^|\.)hubdrive\./.test(host)) {
        return "drive"
      }
      if (/(?:^|\.)hubcdn\./.test(host)) {
        return "instant"
      }
      if (/(?:^|\.)(?:playdrive|hdstream4u)\./.test(host)) {
        return "watch"
      }
      return ""
    } catch {
      return ""
    }
  }
  const isReleaseAnchor = (anchor) => {
    try {
      if (!/^https?:/i.test(anchor.getAttribute("href") || "")) {
        return false
      }
      const url = new URL(anchor.href, location.href)
      if (url.origin === location.origin) {
        return false
      }
      const text = normalizeText(anchor.textContent)
      return (
        /(?:hubdrive|hubcdn|playdrive|hdstream4u|greenmotors|4khdhub)\./.test(
          url.hostname.toLowerCase()
        ) ||
        /download|watch|trailer|(?:^|[^a-z0-9])(?:2160p|1080p|720p|480p|4k)(?=$|[^a-z0-9])|[\d.]+\s*(?:gb|mb)\b/i.test(
          text
        )
      )
    } catch {
      return false
    }
  }
  const parseReleaseAnchor = (anchor) => {
    const text = normalizeText(anchor.textContent)
    const href = anchor.href
    const size = extractSize(text)
    const title = cleanRowTitle(text, size) || text
    const isWatch = /watch|player/i.test(text) || classifyHost(href) === "watch"
    const external = /4khdhub\.one/i.test(href)
    const hubProvider = getHubProvider(href, text)
    return {
      title,
      href,
      size,
      isWatch,
      external,
      audio: "",
      provider: hubProvider,
    }
  }
  const classifyEpisodeLink = (anchor) => {
    const text = normalizeText(anchor.textContent)
    const lower = text.toLowerCase()
    let kind = classifyHost(anchor.href)
    if (!kind) {
      if (/watch/.test(lower)) {
        kind = "watch"
      } else {
        kind = "download"
      }
    }
    let host = ""
    try {
      host = new URL(anchor.href, location.href).hostname
    } catch {}
    const provider = RELEASE_PROVIDERS[kind] || RELEASE_PROVIDERS.download
    const hubProvider = getHubProvider(anchor.href, text)
    return {
      href: anchor.href,
      kind,
      icon: provider.icon,
      provider: hubProvider,
      tooltip: hubProvider
        ? hubProvider.name
        : `${provider.label}${host ? ` · ${host}` : ""}`,
    }
  }

  // src/shared/4khdhub-icon.js
  const SITE_ICON_SVG$1 = String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="17.94 17.564 152.818 156.906" width="192" height="192">
  <defs>
    <style>
      :root {
        color: #000000;
        --brand-text: #000000;
        --play-icon: #ff931e;
      }
      .play-icon {
        stroke: var(--play-icon, #ff931e);
      }
      .brand-text {
        fill: var(--brand-text, currentColor);
      }
      @media (prefers-color-scheme: dark) {
        :root {
          color: #ffffff;
          --brand-text: #ffffff;
        }
        .brand-text {
          fill: var(--brand-text, #ffffff) !important;
        }
      }
      .dark .brand-text,
      [data-theme="dark"] .brand-text,
      [data-detail-theme="dark"] .brand-text {
        fill: #ffffff !important;
      }
      .light .brand-text,
      [data-theme="light"] .brand-text,
      [data-detail-theme="light"] .brand-text {
        fill: #000000 !important;
      }
    </style>
  </defs>
  <path id="play-triangle" class="play-icon" d="M 45.5 23.5 L 164.5 96 L 45.5 168.5 Z" fill="none" stroke="#ff931e" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>
  <g id="brand-4k" class="brand-text" fill="currentColor">
    <path d="M 52.84 59.98 C 52.82 60 52.85 60.06 52.9 60.13 C 52.95 60.19 53.01 60.3 53.03 60.38 C 53.05 60.47 53.18 60.57 53.43 60.7 C 53.64 60.81 53.85 60.93 53.9 60.98 C 53.95 61.03 54.12 61.13 54.27 61.19 C 54.42 61.25 54.62 61.37 54.71 61.44 C 54.8 61.52 54.97 61.61 55.08 61.66 C 55.19 61.7 55.38 61.81 55.49 61.89 C 55.6 61.97 55.8 62.09 55.93 62.15 C 56.06 62.21 56.21 62.3 56.26 62.34 C 56.31 62.39 56.51 62.5 56.71 62.6 C 56.91 62.69 57.09 62.8 57.11 62.83 C 57.13 62.87 57.32 62.98 57.52 63.06 C 57.72 63.15 57.91 63.26 57.93 63.29 C 57.95 63.33 58.12 63.42 58.31 63.51 C 58.49 63.59 58.69 63.7 58.76 63.76 C 58.82 63.82 58.98 63.91 59.11 63.97 C 59.24 64.02 59.43 64.13 59.53 64.2 C 59.64 64.28 59.85 64.4 60 64.46 C 60.15 64.52 60.33 64.63 60.4 64.69 C 60.46 64.75 60.66 64.87 60.85 64.94 C 61.03 65.02 61.21 65.13 61.25 65.18 C 61.29 65.23 61.48 65.34 61.67 65.43 C 61.86 65.52 62.05 65.62 62.08 65.66 C 62.12 65.71 62.26 65.79 62.4 65.85 C 62.54 65.91 62.74 66.03 62.85 66.11 C 62.96 66.19 63.14 66.29 63.25 66.33 C 63.36 66.37 63.52 66.46 63.6 66.54 C 63.68 66.61 63.89 66.74 64.07 66.82 C 64.25 66.9 64.42 67 64.45 67.04 C 64.47 67.08 64.66 67.19 64.86 67.27 C 65.06 67.36 65.25 67.46 65.27 67.5 C 65.29 67.54 65.48 67.64 65.67 67.73 C 66 67.88 66.05 67.92 66.14 68.17 L 66.25 68.45 L 66.1 68.6 C 66.02 68.69 65.91 68.85 65.86 68.95 C 65.81 69.06 65.74 69.14 65.71 69.14 C 65.66 69.14 65.53 69.32 65.08 70.02 C 64.98 70.18 64.82 70.4 64.72 70.52 C 64.61 70.63 64.53 70.75 64.53 70.78 C 64.53 70.81 64.44 70.93 64.34 71.05 C 64.23 71.17 64.09 71.35 64.03 71.45 C 63.85 71.74 63.58 72.1 63.34 72.39 C 63.22 72.54 63.12 72.68 63.12 72.71 C 63.12 72.73 63.03 72.86 62.93 72.99 C 62.82 73.12 62.67 73.34 62.57 73.48 C 62.36 73.82 62.15 74.11 61.97 74.32 C 61.89 74.41 61.75 74.61 61.65 74.76 C 61.39 75.16 61.21 75.41 61.01 75.67 C 60.79 75.96 60.59 76.23 60.38 76.57 C 60.29 76.71 60.13 76.92 60.03 77.04 C 59.92 77.16 59.84 77.29 59.84 77.32 C 59.84 77.35 59.75 77.47 59.65 77.58 C 59.54 77.7 59.39 77.9 59.29 78.04 C 59.08 78.38 58.89 78.66 58.66 78.94 C 58.44 79.23 58.24 79.5 58.03 79.84 C 57.94 79.98 57.78 80.19 57.68 80.3 C 57.57 80.42 57.49 80.53 57.49 80.56 C 57.49 80.58 57.4 80.71 57.3 80.82 C 57.19 80.94 57.03 81.16 56.94 81.31 C 56.73 81.65 56.55 81.93 56.32 82.22 C 56.09 82.52 55.8 82.91 55.62 83.19 C 55.36 83.58 55.12 83.9 54.95 84.11 C 54.86 84.23 54.72 84.41 54.66 84.51 C 54.47 84.81 54.09 85.37 53.93 85.58 C 53.5 86.14 53.38 86.3 53.22 86.54 C 52.97 86.93 52.79 87.18 52.58 87.45 C 52.37 87.71 52.19 87.98 51.94 88.36 C 51.85 88.51 51.7 88.7 51.62 88.8 C 51.47 88.97 51.28 89.23 51.08 89.53 C 50.55 90.31 50.44 90.47 50.24 90.73 C 49.89 91.18 49.55 91.67 49.45 91.86 C 49.4 91.97 49.33 92.05 49.3 92.05 C 49.27 92.05 49.18 92.15 49.11 92.27 C 49.04 92.39 48.91 92.57 48.83 92.67 C 48.75 92.77 48.61 92.97 48.51 93.11 C 48.3 93.45 48.11 93.73 47.88 94.01 C 47.6 94.37 47.33 94.74 47.21 94.95 C 47.15 95.05 47 95.24 46.91 95.35 C 46.8 95.47 46.72 95.59 46.72 95.62 C 46.72 95.66 46.63 95.78 46.53 95.9 C 46.42 96.02 46.27 96.24 46.18 96.39 C 46.1 96.54 45.97 96.71 45.9 96.77 C 45.83 96.83 45.78 96.91 45.78 96.95 C 45.78 96.99 45.7 97.11 45.6 97.22 C 45.41 97.44 45.22 97.69 44.97 98.08 C 44.88 98.22 44.71 98.46 44.59 98.6 C 44.47 98.75 44.37 98.89 44.37 98.92 C 44.37 98.95 44.27 99.09 44.15 99.23 C 44.03 99.37 43.88 99.56 43.82 99.66 C 43.62 99.98 43.31 100.42 43.17 100.56 C 43.09 100.64 43 100.77 42.96 100.85 C 42.92 100.93 42.82 101.07 42.74 101.17 C 42.6 101.35 42.35 101.7 42.02 102.21 C 41.91 102.37 41.81 102.49 41.78 102.49 C 41.76 102.49 41.69 102.58 41.63 102.68 C 41.51 102.91 41.13 103.45 40.83 103.82 C 40.71 103.97 40.61 104.11 40.61 104.14 C 40.61 104.16 40.52 104.29 40.42 104.42 C 40.31 104.55 40.16 104.77 40.06 104.91 C 39.85 105.25 39.64 105.54 39.46 105.75 C 39.38 105.84 39.24 106.04 39.14 106.19 C 38.88 106.59 38.7 106.84 38.5 107.1 C 38.29 107.36 38.11 107.62 37.86 108.01 C 37.77 108.16 37.6 108.38 37.5 108.51 C 37.4 108.64 37.24 108.86 37.13 108.98 C 37.02 109.11 36.87 109.34 36.78 109.48 C 36.57 109.81 36.38 110.1 36.15 110.38 C 35.69 110.98 35.56 111.16 35.41 111.42 C 35.32 111.58 35.23 111.7 35.2 111.7 C 35.18 111.7 35.09 111.8 35.02 111.92 C 34.95 112.04 34.81 112.24 34.71 112.35 C 34.53 112.56 34.32 112.88 34.05 113.32 C 33.99 113.43 33.86 113.6 33.78 113.68 C 33.7 113.77 33.57 113.94 33.5 114.06 C 33.42 114.18 33.34 114.28 33.31 114.28 C 33.28 114.28 33.2 114.39 33.13 114.53 C 33.06 114.67 32.91 114.88 32.81 115 C 32.7 115.12 32.61 115.24 32.61 115.27 C 32.61 115.31 32.51 115.45 32.39 115.59 C 32.16 115.86 32.03 116.05 31.75 116.5 C 31.66 116.64 31.5 116.85 31.4 116.97 C 31.29 117.09 31.21 117.22 31.21 117.25 C 31.21 117.29 31.15 117.36 31.09 117.42 C 31.02 117.48 30.88 117.67 30.77 117.83 C 30.66 117.99 30.52 118.19 30.44 118.28 C 30.25 118.48 29.88 118.96 29.74 119.18 C 29.68 119.27 29.49 119.53 29.34 119.74 C 29.18 119.95 29 120.2 28.94 120.29 C 28.89 120.38 28.76 120.56 28.66 120.67 C 28.55 120.79 28.34 121.03 28.17 121.22 C 28.01 121.4 27.87 121.58 27.87 121.6 C 27.87 121.62 27.8 121.72 27.72 121.82 C 27.64 121.91 27.53 122.07 27.48 122.17 C 27.43 122.26 27.29 122.46 27.18 122.59 C 27.06 122.72 26.87 122.97 26.75 123.12 C 26.63 123.27 26.46 123.5 26.37 123.61 C 26.28 123.72 26.14 123.91 26.07 124.02 C 25.99 124.13 25.85 124.32 25.75 124.44 C 25.65 124.56 25.47 124.78 25.36 124.93 C 25.25 125.08 25.06 125.3 24.94 125.42 C 24.82 125.54 24.69 125.71 24.64 125.81 C 24.59 125.91 24.51 126.03 24.45 126.07 C 24.4 126.12 24.3 126.26 24.23 126.39 C 24.17 126.52 24.04 126.71 23.94 126.81 C 23.69 127.07 23.35 127.48 23.17 127.75 C 23.09 127.88 22.89 128.13 22.75 128.31 C 22.6 128.49 22.44 128.71 22.38 128.81 C 22.33 128.9 22.2 129.06 22.12 129.16 C 22.03 129.25 21.89 129.44 21.81 129.56 C 21.73 129.68 21.65 129.78 21.62 129.78 C 21.6 129.78 21.49 129.9 21.39 130.06 C 21.04 130.58 20.77 130.95 20.64 131.07 C 20.56 131.13 20.46 131.27 20.42 131.36 C 20.37 131.45 20.28 131.56 20.21 131.59 C 20.15 131.63 20.03 131.77 19.97 131.9 C 19.84 132.15 19.64 132.42 19.25 132.85 C 19.13 132.98 19.03 133.14 19.03 133.18 C 19.03 133.23 19.08 133.31 19.14 133.36 C 19.23 133.45 19.77 133.46 24.66 133.47 C 29.03 133.49 30.12 133.51 30.28 133.57 C 30.43 133.63 30.54 133.63 30.84 133.58 C 31.1 133.53 36.23 133.52 48.69 133.52 L 66.17 133.52 L 66.27 133.68 C 66.37 133.83 66.38 134.27 66.39 141.33 C 66.4 145.45 66.38 148.9 66.35 149.01 C 66.31 149.16 66.24 149.23 66 149.34 C 65.84 149.42 65.65 149.53 65.59 149.59 C 65.53 149.64 65.36 149.74 65.21 149.8 C 65.06 149.86 64.92 149.95 64.89 149.99 C 64.87 150.03 64.69 150.14 64.5 150.22 C 64.31 150.31 64.09 150.44 64.02 150.51 C 63.96 150.57 63.77 150.68 63.6 150.75 C 63.44 150.82 63.25 150.93 63.19 150.98 C 63.13 151.04 62.97 151.13 62.84 151.19 C 62.71 151.24 62.53 151.34 62.43 151.42 C 62.34 151.49 62.12 151.62 61.95 151.7 C 61.79 151.79 61.63 151.89 61.6 151.92 C 61.58 151.96 61.41 152.05 61.23 152.13 C 61.05 152.21 60.85 152.32 60.78 152.38 C 60.72 152.44 60.56 152.53 60.43 152.59 C 60.3 152.64 60.12 152.74 60.02 152.82 C 59.93 152.89 59.71 153.02 59.54 153.1 C 59.38 153.19 59.22 153.29 59.19 153.32 C 59.17 153.36 59 153.45 58.82 153.53 C 58.64 153.61 58.44 153.72 58.37 153.78 C 58.31 153.84 58.11 153.96 57.92 154.03 C 57.74 154.11 57.56 154.22 57.52 154.28 C 57.48 154.33 57.31 154.44 57.16 154.52 C 57.01 154.6 56.88 154.69 56.88 154.73 C 56.88 154.76 56.97 154.83 57.09 154.88 C 57.27 154.95 59.35 154.96 72.52 154.96 C 83.94 154.96 87.81 154.94 88.01 154.89 C 88.16 154.85 88.28 154.78 88.3 154.75 C 88.31 154.7 88.21 154.62 88.04 154.55 C 87.89 154.49 87.69 154.37 87.61 154.29 C 87.53 154.21 87.33 154.1 87.17 154.03 C 87.01 153.96 86.82 153.85 86.76 153.8 C 86.7 153.74 86.52 153.64 86.37 153.58 C 86.22 153.52 86.08 153.43 86.05 153.39 C 86.03 153.35 85.85 153.24 85.66 153.16 C 85.47 153.07 85.25 152.94 85.18 152.87 C 85.12 152.81 84.93 152.7 84.76 152.63 C 84.6 152.56 84.41 152.45 84.35 152.4 C 84.29 152.34 84.11 152.24 83.96 152.18 C 83.81 152.12 83.67 152.03 83.64 151.99 C 83.62 151.95 83.44 151.84 83.25 151.76 C 83.06 151.67 82.84 151.54 82.77 151.47 C 82.71 151.41 82.52 151.3 82.35 151.23 C 82.19 151.16 82 151.05 81.94 151 C 81.88 150.94 81.72 150.85 81.59 150.79 C 81.46 150.74 81.28 150.64 81.18 150.56 C 81.09 150.49 80.87 150.36 80.7 150.28 C 80.54 150.19 80.38 150.09 80.36 150.06 C 80.34 150.02 80.15 149.92 79.96 149.83 C 79.77 149.74 79.51 149.6 79.4 149.51 C 79.29 149.43 79.13 149.32 79.05 149.27 C 78.74 149.05 78.75 149.36 78.75 141.42 C 78.75 133.26 78.73 133.79 79.13 133.62 C 79.3 133.55 80.11 133.54 84.07 133.54 C 88.46 133.54 88.82 133.53 89.01 133.43 L 89.22 133.33 L 89.24 128.78 C 89.25 124.6 89.25 124.22 89.16 124.15 C 89.08 124.08 88.19 124.06 84.04 124.04 C 80.11 124.02 78.99 123.99 78.89 123.93 L 78.76 123.85 L 78.75 101.94 C 78.73 80.48 78.73 80.02 78.62 79.9 C 78.46 79.72 78.3 79.75 78.19 79.96 C 78.14 80.07 77.99 80.26 77.87 80.41 C 77.75 80.55 77.65 80.69 77.65 80.72 C 77.65 80.75 77.57 80.86 77.48 80.97 C 77.39 81.08 77.27 81.26 77.21 81.37 C 77.15 81.48 77.02 81.67 76.91 81.8 C 76.8 81.92 76.71 82.05 76.71 82.08 C 76.71 82.11 76.62 82.24 76.52 82.36 C 76.41 82.48 76.26 82.7 76.17 82.85 C 76.09 83 75.96 83.17 75.89 83.23 C 75.82 83.29 75.77 83.38 75.77 83.42 C 75.77 83.46 75.69 83.57 75.61 83.66 C 75.52 83.75 75.38 83.95 75.29 84.09 C 75.2 84.24 75.09 84.39 75.04 84.44 C 74.99 84.48 74.88 84.64 74.79 84.8 C 74.71 84.96 74.61 85.09 74.59 85.09 C 74.57 85.09 74.47 85.21 74.37 85.37 C 74.16 85.69 73.98 85.96 73.74 86.29 C 73.65 86.41 73.52 86.6 73.46 86.71 C 73.4 86.81 73.25 87 73.16 87.11 C 73.05 87.23 72.97 87.34 72.97 87.37 C 72.97 87.39 72.85 87.57 72.71 87.76 C 72.56 87.95 72.45 88.14 72.45 88.16 C 72.45 88.19 72.37 88.31 72.27 88.42 C 71.94 88.81 71.7 89.16 71.54 89.43 C 71.46 89.59 71.37 89.71 71.34 89.71 C 71.31 89.71 71.21 89.83 71.11 89.99 C 71.01 90.15 70.88 90.34 70.82 90.42 C 70.76 90.5 70.64 90.67 70.55 90.8 C 70.26 91.24 70.11 91.44 69.93 91.68 C 69.71 91.97 69.51 92.24 69.3 92.58 C 69.21 92.72 69.05 92.94 68.95 93.07 C 68.84 93.2 68.76 93.33 68.76 93.35 C 68.76 93.38 68.66 93.52 68.54 93.66 C 68.42 93.8 68.27 93.99 68.22 94.09 C 68.05 94.37 67.72 94.84 67.6 94.96 C 67.54 95.02 67.45 95.16 67.39 95.26 C 67.34 95.36 67.21 95.55 67.1 95.68 C 66.99 95.81 66.86 96 66.8 96.08 C 66.75 96.17 66.64 96.34 66.55 96.45 L 66.4 96.65 L 66.4 110.26 C 66.4 123.37 66.39 123.88 66.29 123.96 C 66.19 124.05 65.17 124.06 52.79 124.06 C 43.78 124.06 39.33 124.04 39.19 124 C 39.07 123.96 38.96 123.91 38.94 123.88 C 38.92 123.85 38.97 123.75 39.05 123.65 C 39.13 123.55 39.2 123.45 39.2 123.42 C 39.2 123.39 39.3 123.25 39.42 123.11 C 39.54 122.97 39.68 122.78 39.74 122.68 C 39.91 122.4 40.24 121.94 40.4 121.75 C 40.58 121.53 40.79 121.24 41 120.91 C 41.09 120.77 41.25 120.55 41.36 120.42 C 41.46 120.29 41.55 120.16 41.55 120.14 C 41.55 120.11 41.65 119.97 41.77 119.82 C 42.07 119.45 42.45 118.92 42.57 118.68 C 42.62 118.58 42.69 118.49 42.72 118.49 C 42.75 118.49 42.84 118.39 42.91 118.27 C 42.98 118.15 43.11 117.97 43.19 117.87 C 43.27 117.77 43.41 117.57 43.51 117.43 C 43.72 117.09 43.91 116.81 44.14 116.53 C 44.42 116.17 44.69 115.8 44.81 115.59 C 44.87 115.49 45.02 115.3 45.12 115.19 C 45.22 115.07 45.31 114.95 45.31 114.92 C 45.31 114.88 45.4 114.76 45.5 114.64 C 45.61 114.52 45.76 114.3 45.85 114.15 C 45.93 114 46.06 113.83 46.13 113.77 C 46.2 113.71 46.25 113.63 46.25 113.59 C 46.25 113.55 46.33 113.43 46.43 113.32 C 46.62 113.1 46.81 112.85 47.06 112.46 C 47.15 112.32 47.32 112.08 47.45 111.94 C 47.57 111.79 47.67 111.65 47.67 111.62 C 47.67 111.59 47.76 111.47 47.86 111.35 C 47.96 111.23 48.1 111.05 48.16 110.95 C 48.34 110.66 48.61 110.29 48.81 110.05 C 48.91 109.93 49.03 109.77 49.07 109.69 C 49.11 109.61 49.21 109.46 49.29 109.37 C 49.43 109.19 49.68 108.84 50.01 108.33 C 50.12 108.18 50.22 108.05 50.25 108.05 C 50.27 108.05 50.34 107.96 50.4 107.86 C 50.52 107.63 50.9 107.1 51.2 106.73 C 51.32 106.58 51.42 106.44 51.42 106.41 C 51.42 106.39 51.51 106.26 51.61 106.13 C 51.71 106 51.87 105.78 51.96 105.64 C 52.17 105.3 52.38 105.01 52.56 104.8 C 52.64 104.7 52.78 104.51 52.88 104.36 C 53.14 103.96 53.32 103.71 53.52 103.45 C 53.73 103.19 53.91 102.93 54.16 102.54 C 54.32 102.3 54.44 102.14 54.87 101.58 C 55.03 101.37 55.42 100.82 55.6 100.51 C 55.66 100.41 55.79 100.23 55.88 100.12 C 56.2 99.73 56.44 99.39 56.6 99.11 C 56.69 98.96 56.78 98.83 56.81 98.83 C 56.83 98.83 56.92 98.73 56.99 98.61 C 57.06 98.49 57.2 98.3 57.3 98.18 C 57.4 98.06 57.53 97.89 57.59 97.8 C 57.88 97.33 58.11 96.98 58.23 96.84 C 58.31 96.76 58.43 96.59 58.5 96.46 C 58.58 96.34 58.66 96.24 58.69 96.24 C 58.72 96.24 58.8 96.13 58.87 95.99 C 58.94 95.86 59.09 95.64 59.19 95.52 C 59.3 95.4 59.39 95.28 59.39 95.25 C 59.39 95.21 59.49 95.07 59.61 94.93 C 59.83 94.66 59.97 94.47 60.25 94.02 C 60.34 93.88 60.5 93.67 60.61 93.55 C 60.71 93.43 60.8 93.31 60.8 93.29 C 60.8 93.27 60.89 93.15 60.99 93.03 C 61.09 92.91 61.25 92.7 61.34 92.56 C 61.55 92.22 61.74 91.94 61.97 91.66 C 62.17 91.4 62.35 91.15 62.61 90.75 C 62.71 90.6 62.85 90.4 62.93 90.31 C 63.12 90.09 63.32 89.81 63.53 89.47 C 63.62 89.33 63.78 89.11 63.89 88.98 C 63.99 88.85 64.08 88.72 64.08 88.7 C 64.08 88.67 64.18 88.53 64.3 88.38 C 64.54 88.09 64.81 87.72 64.99 87.44 C 65.05 87.34 65.2 87.15 65.3 87.04 C 65.4 86.92 65.49 86.8 65.49 86.77 C 65.49 86.73 65.58 86.61 65.68 86.49 C 65.79 86.37 65.95 86.15 66.04 86 C 66.24 85.67 66.44 85.37 66.63 85.15 C 66.81 84.94 67.15 84.46 67.29 84.22 C 67.34 84.13 67.49 83.93 67.61 83.79 C 67.73 83.65 67.83 83.51 67.83 83.48 C 67.83 83.45 67.93 83.31 68.05 83.17 C 68.17 83.03 68.31 82.84 68.37 82.74 C 68.52 82.5 68.86 82.01 69.03 81.81 C 69.22 81.59 69.42 81.29 69.62 80.96 C 69.71 80.81 69.87 80.6 69.98 80.47 C 70.09 80.35 70.17 80.23 70.17 80.19 C 70.17 80.16 70.26 80.04 70.36 79.92 C 70.46 79.8 70.6 79.62 70.66 79.52 C 70.84 79.23 71.11 78.87 71.35 78.58 C 71.47 78.43 71.57 78.29 71.57 78.26 C 71.57 78.24 71.66 78.11 71.76 77.98 C 71.86 77.85 72.02 77.63 72.11 77.49 C 72.32 77.15 72.53 76.86 72.71 76.65 C 72.79 76.55 72.93 76.36 73.03 76.21 C 73.29 75.81 73.47 75.56 73.67 75.3 C 73.89 75.01 74.09 74.74 74.3 74.4 C 74.39 74.26 74.55 74.05 74.66 73.93 C 74.76 73.81 74.85 73.68 74.85 73.65 C 74.85 73.62 74.94 73.5 75.04 73.39 C 75.14 73.27 75.3 73.07 75.39 72.93 C 75.6 72.59 75.79 72.31 76.02 72.03 C 76.24 71.74 76.44 71.47 76.65 71.13 C 76.74 70.99 76.9 70.78 77.01 70.67 C 77.11 70.55 77.2 70.44 77.2 70.41 C 77.2 70.39 77.28 70.27 77.39 70.16 C 77.55 69.97 77.78 69.65 78.06 69.17 C 78.12 69.08 78.25 68.91 78.35 68.79 C 78.45 68.67 78.59 68.48 78.66 68.36 C 78.73 68.24 78.81 68.14 78.84 68.14 C 78.86 68.14 78.96 68.02 79.05 67.86 C 79.21 67.59 79.45 67.25 79.77 66.86 C 79.86 66.75 79.99 66.57 80.05 66.47 C 80.35 65.98 80.72 65.46 80.84 65.36 C 80.91 65.3 80.96 65.23 80.96 65.19 C 80.96 65.16 81.05 65.04 81.15 64.91 C 81.25 64.79 81.41 64.58 81.5 64.44 C 81.71 64.1 81.9 63.82 82.13 63.54 C 82.33 63.28 82.51 63.03 82.77 62.63 C 82.87 62.48 83.01 62.28 83.09 62.19 C 83.28 61.97 83.48 61.69 83.69 61.35 C 83.78 61.21 83.94 60.99 84.05 60.86 C 84.15 60.73 84.24 60.6 84.24 60.56 C 84.26 60.35 84.22 60.07 84.16 60.04 C 84.08 59.99 52.91 59.98 52.86 60.03 L 52.84 59.98 Z M 90.12 34.13 C 90.03 34.19 89.91 34.3 89.86 34.36 C 89.78 34.46 89.77 40.42 89.77 81.05 L 89.77 127.62 L 89.99 127.82 L 90.2 128.03 L 95.66 128.03 C 99.94 128.03 101.14 128.01 101.21 127.96 C 101.26 127.92 101.34 127.81 101.41 127.73 C 101.5 127.59 101.51 124.15 101.51 81.08 C 101.51 46.76 101.49 34.54 101.44 34.44 C 101.4 34.37 101.31 34.24 101.24 34.16 L 101.12 34.03 L 95.7 34.03 C 90.56 34.03 90.27 34.04 90.11 34.14 L 90.12 34.13 Z M 143.87 34.12 C 143.68 34.19 143.46 34.38 143.01 34.86 C 142.67 35.21 142.2 35.72 141.95 35.99 C 141.7 36.25 141.26 36.72 140.97 37.02 C 140.68 37.33 140.26 37.78 140.02 38.02 C 139.79 38.26 139.36 38.72 139.07 39.04 C 138.78 39.35 138.37 39.8 138.15 40.04 C 137.93 40.27 137.43 40.81 137.05 41.23 C 136.67 41.65 136.29 42.06 136.2 42.15 C 136.11 42.24 135.73 42.65 135.34 43.07 C 134.95 43.49 134.53 43.94 134.39 44.08 C 134.26 44.22 133.82 44.69 133.41 45.12 C 133.01 45.55 132.6 45.99 132.5 46.1 C 132.4 46.2 131.92 46.72 131.44 47.26 C 130.95 47.8 130.48 48.31 130.39 48.4 C 130.3 48.49 130 48.82 129.71 49.13 C 129.42 49.44 128.98 49.91 128.73 50.18 C 128.48 50.44 128.04 50.91 127.75 51.21 C 127.46 51.52 127.03 51.98 126.79 52.24 C 126.55 52.5 126.23 52.83 126.09 52.99 C 125.85 53.24 125.22 53.93 124.15 55.09 C 123.45 55.86 122.35 57.03 122.1 57.3 C 121.97 57.44 121.54 57.89 121.15 58.31 C 120.76 58.73 120.34 59.18 120.2 59.31 C 119.84 59.68 118.76 60.85 117.97 61.73 C 117.18 62.6 117 62.8 116.66 63.16 C 116.53 63.3 116.1 63.75 115.71 64.17 C 115.32 64.59 114.8 65.14 114.55 65.41 C 114.3 65.68 113.87 66.13 113.6 66.42 C 113.33 66.71 113 67.06 112.87 67.2 C 112.74 67.34 112.35 67.76 112.01 68.12 C 111.67 68.49 111.21 69 110.97 69.25 C 110.74 69.51 110.32 69.95 110.05 70.25 C 109.78 70.54 109.35 71 109.1 71.27 C 108.45 71.96 107.8 72.67 107.69 72.84 C 107.63 72.92 107.53 73.05 107.46 73.13 C 107.28 73.31 106.83 73.89 106.68 74.13 C 106.62 74.23 106.51 74.37 106.45 74.44 C 106.39 74.51 106.28 74.73 106.22 74.92 C 106.16 75.11 106.04 75.35 105.95 75.45 C 105.86 75.55 105.77 75.77 105.73 75.98 C 105.69 76.18 105.58 76.58 105.48 76.89 C 105.31 77.39 105.28 77.54 105.24 78.69 C 105.17 80.26 105.25 82.07 105.42 82.7 C 105.69 83.68 105.82 84.06 106.02 84.43 C 106.14 84.64 106.23 84.86 106.23 84.9 C 106.23 84.95 106.32 85.08 106.42 85.2 C 106.61 85.42 106.71 85.55 107.08 86.07 C 107.36 86.46 108.1 87.31 108.89 88.14 C 109.18 88.45 109.46 88.75 110.11 89.48 C 110.38 89.78 110.72 90.15 110.85 90.3 C 110.99 90.45 111.38 90.88 111.71 91.25 C 112.04 91.62 112.38 92 112.46 92.08 C 112.55 92.17 112.83 92.47 113.08 92.75 C 113.33 93.03 113.65 93.37 113.78 93.51 C 113.91 93.65 114.24 94.01 114.51 94.31 C 114.78 94.61 115.1 94.95 115.21 95.07 C 115.33 95.19 115.56 95.46 115.74 95.65 C 116.58 96.6 117.21 97.31 117.35 97.45 C 117.44 97.54 117.73 97.85 118 98.15 C 118.27 98.45 118.59 98.8 118.7 98.91 C 118.82 99.03 119.13 99.37 119.4 99.67 C 119.86 100.18 119.97 100.31 120.54 100.91 C 120.66 101.04 120.95 101.36 121.18 101.63 C 121.63 102.15 121.84 102.39 122.19 102.76 C 122.31 102.88 122.62 103.22 122.89 103.52 C 123.16 103.82 123.49 104.17 123.62 104.32 C 123.75 104.46 124.07 104.8 124.32 105.08 C 124.57 105.37 124.86 105.68 124.97 105.78 C 125.07 105.88 125.42 106.26 125.73 106.61 C 126.04 106.96 126.41 107.38 126.55 107.53 C 126.68 107.68 127.02 108.05 127.29 108.35 C 127.56 108.65 127.88 109 127.99 109.13 C 128.11 109.25 128.42 109.59 128.69 109.89 C 128.96 110.19 129.29 110.54 129.42 110.69 C 129.55 110.83 129.75 111.04 129.85 111.15 C 129.95 111.26 130.65 112.04 131.4 112.88 C 132.15 113.72 132.83 114.48 132.92 114.57 C 133.01 114.66 133.3 114.97 133.57 115.27 C 133.84 115.56 134.14 115.89 134.24 115.99 C 134.34 116.09 135.16 116.99 136.04 117.98 C 136.93 118.97 137.74 119.87 137.84 119.97 C 137.94 120.08 138.23 120.39 138.48 120.67 C 138.73 120.95 139.02 121.26 139.13 121.37 C 139.23 121.47 139.93 122.24 140.68 123.09 C 142.05 124.63 142.22 124.81 142.67 125.29 C 142.8 125.43 143.13 125.79 143.4 126.09 C 143.67 126.38 143.99 126.73 144.1 126.85 C 144.22 126.98 144.47 127.25 144.66 127.46 C 144.89 127.73 145.08 127.87 145.27 127.94 C 145.5 128.02 146.6 128.03 154.11 128.03 L 162.68 128.03 L 162.64 127.75 C 162.6 127.52 162.54 127.41 162.24 127.1 C 161.88 126.72 161.58 126.4 160.17 124.89 C 159.77 124.46 159.23 123.89 158.98 123.64 C 158.73 123.38 158.19 122.81 157.79 122.39 C 157.39 121.96 156.85 121.4 156.6 121.14 C 155.98 120.5 155.32 119.79 154.37 118.78 C 152.02 116.26 151.17 115.35 150.67 114.84 C 150.42 114.58 149.88 114.01 149.48 113.59 C 149.08 113.16 148.54 112.6 148.29 112.34 C 148.04 112.08 147.49 111.5 147.07 111.06 C 146.65 110.61 146.23 110.16 146.12 110.05 C 146.02 109.95 145.45 109.34 144.87 108.7 C 144.28 108.06 143.59 107.33 143.34 107.07 C 143.09 106.81 142.55 106.24 142.15 105.81 C 141.75 105.38 141.21 104.82 140.96 104.56 C 140.71 104.3 140.17 103.74 139.77 103.31 C 139.37 102.88 138.85 102.33 138.61 102.08 C 138.38 101.84 138.06 101.51 137.91 101.34 C 136.6 99.92 135.41 98.65 135.04 98.26 C 134.79 98 134.25 97.43 133.85 97 C 133.45 96.57 132.91 96.01 132.66 95.75 C 132.41 95.49 131.87 94.92 131.47 94.5 C 131.07 94.07 130.53 93.51 130.28 93.25 C 130.03 92.99 129.23 92.14 128.51 91.35 C 127.79 90.57 126.99 89.71 126.74 89.45 C 126.49 89.19 125.95 88.62 125.55 88.2 C 125.15 87.77 124.61 87.21 124.36 86.95 C 124.11 86.69 123.57 86.13 123.17 85.7 C 122.77 85.27 122.25 84.72 122.01 84.48 C 121.78 84.24 121.4 83.85 121.18 83.61 C 120.5 82.87 118.83 81.07 118.37 80.59 C 118.13 80.34 117.94 80.11 117.94 80.07 C 117.96 79.8 118.2 79.49 119.03 78.62 C 119.55 78.08 120.3 77.32 120.68 76.92 C 121.07 76.52 121.82 75.74 122.36 75.18 C 122.9 74.62 123.55 73.95 123.8 73.69 C 124.05 73.43 124.73 72.72 125.3 72.12 C 126.46 70.9 127.42 69.89 127.69 69.61 C 127.79 69.51 128.31 68.96 128.85 68.4 C 129.39 67.83 130.15 67.05 130.53 66.65 C 130.92 66.25 131.67 65.47 132.21 64.91 C 132.75 64.35 133.51 63.56 133.89 63.17 C 134.28 62.77 135.03 61.98 135.57 61.41 C 136.11 60.85 136.6 60.33 136.68 60.26 C 136.75 60.19 137.35 59.55 138.03 58.85 C 138.7 58.14 139.32 57.49 139.4 57.41 C 139.49 57.32 139.99 56.79 140.53 56.23 C 141.07 55.66 141.83 54.87 142.21 54.47 C 142.6 54.07 143.37 53.28 143.92 52.7 C 144.48 52.13 145.25 51.33 145.63 50.93 C 146.02 50.53 146.77 49.74 147.31 49.17 C 147.85 48.61 148.36 48.08 148.44 47.99 C 148.57 47.86 149.87 46.49 151.44 44.84 C 151.66 44.61 152.05 44.21 152.3 43.95 C 152.55 43.69 153.2 43.01 153.74 42.46 C 154.28 41.9 155.04 41.11 155.42 40.71 C 155.81 40.31 156.58 39.52 157.13 38.94 C 157.69 38.37 158.44 37.58 158.81 37.2 C 160.49 35.48 161.26 34.64 161.3 34.51 C 161.32 34.44 161.34 34.31 161.34 34.21 L 161.35 34.04 L 152.74 34.05 C 145.33 34.05 144.09 34.07 143.88 34.14 L 143.87 34.12 Z"/>
  </g>
</svg>`
  const FAVICON_DATA_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SITE_ICON_SVG$1)}`
  const SITE_ICON_DATA_URI$1 = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SITE_ICON_SVG$1)}`

  // src/shared/badges.js
  const USERPATCH_BADGE_DATA = Object.freeze({
    "4k": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNiIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDI2IDE1Ij48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTIuNzM3IDBoMjAuNTI4QTIuNzMgMi43MyAwIDAgMSAyNiAyLjcyN3Y5LjU0NUEyLjczIDIuNzMgMCAwIDEgMjMuMjY1IDE1SDIuNzM3QTIuNzMgMi43MyAwIDAgMSAwIDEyLjI3MlYyLjcyN0EyLjczIDIuNzMgMCAwIDEgMi43MzcgMG03LjA3OCAxMS42SDExLjV2LTEuNWgxLjFWOC42ODFoLTEuMXYtNS41M0g5YTU2IDU2IDAgMCAwLTMuMzkgNS40NDJWMTAuMWg0LjIwNXpNNy4xNjIgOC42ODZBNDAgNDAgMCAwIDEgOS44MTUgNC40aC4wMzV2NC4zMzNINy4xNjJ6bTguMjczIDIuOTE0VjkuMDJsLjc5MS0uOTQ5IDIuNTA3IDMuNTI5aDIuMTE0TDE3LjUgNi45bDMuMTMtMy43NDloLTEuOTY4bC0zLjE3NCAzLjg1NGgtLjA1M1YzLjE1MWgtMS43NjlWMTEuNnoiLz48L3N2Zz4=",
    hd: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNiIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDI2IDE1Ij48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTIuNzM3IDBoMjAuNTI4QTIuNzMgMi43MyAwIDAgMSAyNiAyLjcyN3Y5LjU0NUEyLjczIDIuNzMgMCAwIDEgMjMuMjY1IDE1SDIuNzM3QTIuNzMgMi43MyAwIDAgMSAwIDEyLjI3MlYyLjcyN0EyLjczIDIuNzMgMCAwIDEgMi43MzcgME0xMi41IDExLjc3OFYzLjMyNmgtMS43NzJ2My40MzNINi45MjFWMy4zMjZINS4xNTJ2OC40NTJoMS43NjlWOC4yMTdoMy44MDd2My41NjF6bTEuNDA5LTguNDUydjguNDUyaDMuMjU3YzIuNTM2IDAgNC4wMy0xLjU3NiA0LjAzLTQuMjU4UzE5LjcgMy4zMjYgMTcuMTYzIDMuMzI2aC0zLjI1N3ptMS43NjkgMS40NThoMS4yNzdjMS41NTggMCAyLjQzNy45NzIgMi40MzcgMi43NDEgMCAxLjgyNy0uODU1IDIuNzg4LTIuNDM3IDIuNzg4aC0xLjI4VjQuNzg1eiIvPjwvc3ZnPg==",
    sd: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNiIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDI2IDE1Ij48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTIuNzM3IDBoMjAuNTI4QTIuNzMgMi43MyAwIDAgMSAyNiAyLjcyN3Y5LjU0NUEyLjczIDIuNzMgMCAwIDEgMjMuMjY1IDE1SDIuNzM3QTIuNzMgMi43MyAwIDAgMSAwIDEyLjI3MlYyLjcyN0EyLjczIDIuNzMgMCAwIDEgMi43MzcgME01LjMgOS4zNzNDNS4zNTQgMTEuMDA1IDYuNjY2IDEyIDguNzI4IDEyYzIuMTMgMCAzLjQ3NS0xLjA2NyAzLjQ3NS0yLjc1NCAwLTEuMzI2LS43NDktMi4wNzMtMi40NjYtMi40NDZsLTEuMDQtLjIyN2MtLjk4NS0uMjI5LTEuNDAxLS41My0xLjQwMS0xLjA2Ni4wNDYtLjM0Ni4yMy0uNjU4LjUxLS44Ni4yOC0uMjA0LjYzMS0uMjguOTY5LS4yMTJhMS40IDEuNCAwIDAgMSAxLjU5MiAxLjE4MWgxLjY4MUMxMi4wMTggNC4wNDIgMTAuNzY1IDMgOC43NjggMyA2Ljg1NyAzIDUuNDkyIDQuMDYgNS40OTIgNS42NjNjMCAxLjI3Mi43NzggMi4wODUgMi4zNTggMi40MjhsMS4xMTUuMjQ3YzEuMDM0LjIzNCAxLjQ0NC41NDggMS40NDQgMS4xMTUgMCAuNjM5LS42NTQgMS4xMDMtMS42MSAxLjEwMy0uOC4xMi0xLjU2Mi0uMzktMS43Ny0xLjE4M0g1LjMwNHptOC02LjIyM3Y4LjY5MmgzLjMwM2MyLjU3MiAwIDQuMDg3LTEuNjIyIDQuMDg3LTQuMzggMC0yLjc2LTEuNTA4LTQuMzEyLTQuMDgzLTQuMzEyem0xLjc5OCAxLjUwMWgxLjI5NWMxLjU4IDAgMi40NzIgMSAyLjQ3MiAyLjgyIDAgMS44OC0uODY3IDIuODY4LTIuNDcyIDIuODY4aC0xLjI5NXoiLz48L3N2Zz4=",
    imax: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0ODkuMjIiIGhlaWdodD0iOTQuNzI3Ij48dGl0bGU+SU1BWCBsb2dvIChibGFjayk8L3RpdGxlPjxnIGZpbGwtcnVsZT0iZXZlbm9kZCIgc3R5bGU9ImZpbGw6IzAwMCIgdHJhbnNmb3JtPSJzY2FsZSguNSkiPjxwYXRoIGQ9Im0yNzcuMDEgMTg5LjI5IDY2LjgzLTEzNi40NTRoMTAuODdsLS4wMSAxMzYuNjE0aDUzLjM2Vi41NzNoLTk2LjEyTDI1NC45OCAxMTMuNTEgMTk3LjQ4LjcyM2wtOTUuNjkuMjk4LS4xNCAxODguNDI5aDUzLjI1bC4wNy0xMzYuNjE0aDEwLjY4bDY2LjggMTM2LjQ1NHpNMCAxODkuNDRoNTkuNzU5Vi41NzNIMHpNNTE0LjU2LjU3M2wtOTUuOTk0IDE4OC44OGg2My44NDRsMTYuNzAzLTMyLjEyM2gxMTkuMjlsMTYuMjczIDMyLjEyM2g2My45OThMNjAyLjYyOC41NzN6bTQ3LjA4OSA0Mi45MzVoLTUuODc2bC0zNi4zMzkgNzEuNTMzaDc4LjE0OXpNNzc5Ljk5IDE4OS40NWw2MC4xNS02OC4yNSA1OS40OCA2OC4yNWg3OC44MUw4ODkuNTUgODkuMTMzIDk2My45OC41NzNoLTcyLjg1bC01MS40OSA2MS4zNjVMNzg5LjYzLjU3M2gtNzQuMTdsNzQuODYgODguNjQ1LTg5LjM5IDEwMC4yMzJ6Ii8+PC9nPjwvc3ZnPg==",
    "hdr10-plus":
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NCIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDU0IDE1Ij48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Ik01MS4yNzMgMEEyLjcyNyAyLjcyNyAwIDAgMSA1NCAyLjcyN3Y5LjU0NkEyLjcyNyAyLjcyNyAwIDAgMSA1MS4yNzMgMTVIMi43MjdBMi43MjcgMi43MjcgMCAwIDEgMCAxMi4yNzNWMi43MjdBMi43MjcgMi43MjcgMCAwIDEgMi43MjcgMHptLTEyLjU0IDMuMThjLTIuMTEzIDAtMy4zOTYgMS42NzQtMy4zOTYgNC4zNjF2LjAxMmwuMDA0LjI0OWMuMDc3IDIuNTQxIDEuMzQ1IDQuMTE4IDMuMzkzIDQuMTE4IDIuMTE0IDAgMy4zOTctMS42OCAzLjM5Ny00LjM2N1Y3LjU0bC0uMDA0LS4yNDljLS4wNzctMi41NC0xLjM0NS00LjExMi0zLjM5My00LjExMlptLTMxLjgzOC4xNDZINS4xNXY4LjQ0OGgxLjc0NXYtMy41NmgzLjc1NXYzLjU2aDEuNzQ0VjMuMzI2SDEwLjY1djMuNDNINi44OTV6bTEwLjAzNCAwaC0zLjE4M3Y4LjQ0OGgzLjE4M2MyLjUwMSAwIDMuOTc0LTEuNTc1IDMuOTc0LTQuMjU2di0uMDEyYzAtMi42NzUtMS40NzgtNC4xOC0zLjk3NC00LjE4bTguNTEgMGgtMy40NDR2OC40NDhoMS43NDVWOC43MTJoMS4zOThsMS41NTQgMy4wNjJoMS45NzZMMjYuOTEgOC40NDljLjkyNS0uMzcgMS41MDgtMS4yOTQgMS41MDgtMi40MDZWNi4wM2MwLTEuNjk4LTEuMTA5LTIuNzA1LTIuOTgtMi43MDVabTcuODA0IDBIMzEuNTFsLTIuMTU1IDEuNTE3VjYuNDFsMi4xMjYtMS40NjNoLjAzNXY2LjgyNmgxLjcyN3ptMTMuNTMgMS4zMWgtMS40NzR2Mi4yNTNoLTIuMzk3djEuNDkzaDIuMzk3djIuMjQ4aDEuNDczVjguMzgyaDIuNDAzVjYuODg5aC0yLjQwM1Y0LjYzNVptLTguMDQtLjA0YzEuMDQgMCAxLjYzNiAxLjA5IDEuNjM2IDIuOTQ1di4wMTJsLS4wMDMuMjI4Yy0uMDQ4IDEuNzE3LS42MzYgMi43MjItMS42MzIgMi43MjItMS4wNCAwLTEuNjM1LTEuMDk0LTEuNjM1LTIuOTVWNy41NGwuMDAzLS4yMjhjLjA0Ny0xLjcxNi42MzUtMi43MTYgMS42MzItMi43MTZabS0yMi4wMTIuMTg4YzEuNTMgMCAyLjQwMy45NjYgMi40MDMgMi43Mjh2LjAxMmMwIDEuODI2LS44NDMgMi43ODYtMi40MDMgMi43ODZoLTEuMjNWNC43ODR6bTguNTA0LS4wNzZjLjg2IDAgMS40MS41MTUgMS40MSAxLjMyM3YuMDEyYzAgLjgzLS41MiAxLjMyOC0xLjM4NyAxLjMyOEgyMy43NFY0LjcwOHoiLz48L3N2Zz4=",
    hdr: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzNCIgaGVpZ2h0PSIxNSIgdmlld0JveD0iMCAwIDM0IDE1Ij48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTIuNzIgMGgyOC41NTdBMi43MjQgMi43MjQgMCAwIDEgMzQgMi43Mjd2OS41NDVBMi43MjQgMi43MjQgMCAwIDEgMzEuMjc3IDE1SDIuNzJBMi43MjMgMi43MjMgMCAwIDEgMCAxMi4yNzJWMi43MjdBMi43MjMgMi43MjMgMCAwIDEgMi43MiAwbTkuNjcyIDExLjZWMy4xNTFoLTEuNzY5djMuNDMzSDYuODE2VjMuMTUxSDUuMDQ3VjExLjZoMS43NjlWOC4wNDJoMy44MDdWMTEuNnpNMTMuOCAzLjE1MVYxMS42aDMuMjU3YzIuNTM2IDAgNC4wMy0xLjU3NiA0LjAzLTQuMjU4cy0xLjQ5NC00LjE5NC00LjAzLTQuMTk0SDEzLjh6bTEuNzcgMS40NTloMS4yNzdjMS41NTggMCAyLjQzNy45NzIgMi40MzcgMi43NDEgMCAxLjgyNy0uODU1IDIuNzg4LTIuNDM3IDIuNzg4SDE1LjU3ek0yNCA0LjUzNGgxLjUzYTEuMyAxLjMgMCAwIDEgMS40MjkgMS4zNDcgMS4yNjggMS4yNjggMCAwIDEtMS40MTIgMS4zNDdIMjR6bTAgMy45NzdoMS40NDdsMS41NzEgMy4wODloMkwyNy4yNCA4LjI0N2EyLjQ4IDIuNDggMCAwIDAgMS41MzUtMi40YzAtMS42NjktMS4xMTMtMi42OTQtMy4wNTctMi42OTRoLTMuNDkxVjExLjZIMjR6Ii8+PC9zdmc+",
    "dolby-vision":
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MiIgaGVpZ2h0PSIyMiIgdmlld0JveD0iMCAwIDUyIDIyIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Im05LjcyIDE0Ljg3IDEuOTI3IDUuNDU0aC4wNGwxLjk0Ni01LjQ1M2gxLjM0NGwtMi44MDYgNy4wODRoLTEuMDc3bC0yLjc2Ny03LjA4NHptNy44MzkgMHY3LjA4NWgtMS4yNDV2LTcuMDg0em05LjM2OSAwdjcuMDg1aC0xLjI0NXYtNy4wODR6bTUuMjI3IDBxLjc4IDAgMS40MzguMjQ4LjY1OC4yNDcgMS4xMzguNzA1dC43NDggMS4xMS4yNjggMS40NnEwIC43OTItLjI2OCAxLjQ0NGEzLjMgMy4zIDAgMCAxLS43NDggMS4xMjNxLS40OC40NzEtMS4xMzguNzMzYTMuOSAzLjkgMCAwIDEtMS40MzguMjYycS0uNzczIDAtMS40MjUtLjI2MmEzLjM1IDMuMzUgMCAwIDEtMS4xMjgtLjczMyAzLjQgMy40IDAgMCAxLS43NDMtMS4xMjMgMy44IDMuOCAwIDAgMS0uMjY4LTEuNDQzcTAtLjgxLjI2OC0xLjQ2Mi4yNjctLjY1MS43NDMtMS4xMDkuNDc0LS40NTggMS4xMjgtLjcwNS42NTItLjI0NyAxLjQyNS0uMjQ3em02Ljk4NSAwIDMuMjUgNS4zMDRoLjAydi01LjMwM2gxLjI0NXY3LjA4NGgtMS41OGwtMy4zMi01LjQ3M2gtLjAydjUuNDczaC0xLjI0NnYtNy4wODR6bS0xNy4yOC4wMDJxLjUwNiAwIDEuMDI2LjE4LjQxNi4xNDUuNzQ2LjQwNWwuMTU5LjEzNy0uNzY5Ljg1NGExLjQ0IDEuNDQgMCAwIDAtLjUzLS40MTMgMS41NyAxLjU3IDAgMCAwLTEuMS0uMTE0IDEuMyAxLjMgMCAwIDAtLjM3Ni4xNjIuOS45IDAgMCAwLS4yNzYuMjg0LjguOCAwIDAgMC0uMTA4LjQyMy43Ni43NiAwIDAgMCAuMzUxLjY2NHEuMTY0LjExNC4zOTkuMi4yMzQuMDg1LjUxNS4xNy4zMi4xMDUuNjYxLjIzOC4zNDMuMTMzLjYyOC4zNTFjLjI4NS4yMTguMzQ3LjMzLjQ2OS41NXEuMTgzLjMzMy4xODMuODI2IDAgLjU0MS0uMTk3Ljk0NWExLjk0IDEuOTQgMCAwIDEtLjUyNS42NyAyLjIgMi4yIDAgMCAxLS43NjkuMzk4IDMuMiAzLjIgMCAwIDEtLjkyOC4xMzMgMy40IDMuNCAwIDAgMS0xLjI2NS0uMjQyIDIuNSAyLjUgMCAwIDEtLjg3NS0uNTY1bC0uMTM4LS4xNTIuODQ0LS43OTdxLjI0My4zNDIuNjUyLjU0LjQwNy4yLjgwMS4yLjIwNiAwIC40MjItLjA1MmExLjEgMS4xIDAgMCAwIC4zODktLjE3NiAxIDEgMCAwIDAgLjI4MS0uMzA4LjkuOSAwIDAgMCAuMTA4LS40Ni43Ni43NiAwIDAgMC0uMTIyLS40NDIgMS4xIDEuMSAwIDAgMC0uMzI4LS4zMDRxLS4yMDctLjEyOC0uNDg4LS4yMjNsLS41OS0uMnEtLjMtLjA5My0uNi0uMjI3LS4zLS4xMzMtLjU0LS4zNTFhMS43IDEuNyAwIDAgMS0uMzg4LS41MzdxLS4xNS0uMzE4LS4xNS0uNzkyIDAtLjUxMy4yMS0uODgzLjIxMi0uMzcuNTU0LS42MTIuMzQyLS4yNDMuNzc4LS4zNjEuNDM1LS4xMi44ODYtLjExOW0xMC4zMDQgMS4xNXEtLjQ5OCAwLS45LjE4My0uNDAyLjE4NC0uNjkyLjUwNGEyLjMgMi4zIDAgMCAwLS40NDcuNzUxIDIuNyAyLjcgMCAwIDAtLjE1OS45MzRxMCAuNTIzLjE1OS45NTcuMTU4LjQzNS40NTIuNzU2LjI5NC4zMi42OTYuNWMuNDAyLjE4LjU2Ni4xNzguODkxLjE3OHEuNDg5IDAgLjg5NS0uMTc5Yy40MDYtLjE3OS41MDUtLjI4NS43MDEtLjQ5OXEuMjk0LS4zMjEuNDUzLS43NTYuMTU4LS40MzUuMTU4LS45NTdhMi43IDIuNyAwIDAgMC0uMTU4LS45MzQgMi4zIDIuMyAwIDAgMC0uNDQ4LS43NSAyLjEgMi4xIDAgMCAwLS42OTctLjUwNSAyLjIgMi4yIDAgMCAwLS45MDQtLjE4M000Ni4zMjUgMy4xNWwxLjk5MyA0LjUzNiAxLjk5My00LjUzNmgxLjY3MWwtMy45NjIgOC45NjZhMS45NzUgMS45NzUgMCAwIDEtMi40NyAxLjA3NWwtLjE0Mi0uMDU4LS41My0uMjRoLS4wMDNsLjE5LS40MzEuNDI4LS45NzMuMjE5LjFhLjgxLjgxIDAgMCAwIDEuMDI1LS4zMmwuMDUyLS4xLjAwNC0uMDEuNjEzLTEuNDAyLjAyLS4wNDQuMDU3LS4xMjUtMi44MjktNi40Mzh6TTM5LjIxLjAwMnYzLjc4NGEzLjQ1IDMuNDUgMCAwIDEgMi0uNjM4YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NDFzLTEuNTY4IDMuNTQtMy40OTYgMy41NGEzLjQ1IDMuNDUgMCAwIDEtMi0uNjM4di42NGgtMS41MzJWLjAwMnptLTIuODE4IDB2MTAuMjNoLTEuNTNWLjAwMnptLTYuMDE2IDMuMTQ2YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NCAwIDEuOTUzLTEuNTY4IDMuNTQxLTMuNDk2IDMuNTQxLTEuOTI5IDAtMy40OTctMS41ODgtMy40OTctMy41NCAwLTEuOTUzIDEuNTY4LTMuNTQxIDMuNDk3LTMuNTQxTTIxLjA1NyAwYzIuNzgyIDAgNS4wNDYgMi4yOTIgNS4wNDYgNS4xMXMtMi4yNjQgNS4xMS01LjA0NiA1LjExaC0zLjY0NVYwem0tNi43IDB2MTAuMjJoLTEuNDljLTIuNzggMC01LjA0NS0yLjI5NS01LjA0NS01LjExIDAtMi43NDMgMi4xNTEtNC45OTIgNC44MzMtNS4xMDVMMTIuODY4IDB6TTEuNDg4IDBjMi43OCAwIDUuMDQ2IDIuMjk1IDUuMDQ2IDUuMTEgMCAyLjc0My0yLjE1MiA0Ljk5MS00LjgzMyA1LjEwNWwtLjIxMy4wMDRoLTEuNDlWMHptMzkuNzIgNC41NDFjLS45MjYgMC0xLjcxOS42MS0xLjk5OSAxLjQ2MWEyLjE1IDIuMTUgMCAwIDAgMCAxLjM0NiAyLjExIDIuMTEgMCAwIDAgMiAxLjQ2M2MxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcyLS45NTEtMi4xMzUtMi4xMDgtMi4xMzV6bS0xMC44MzMgMGMtMS4xNTcgMC0yLjEwOS45NS0yLjEwOSAyLjEzNCAwIDEuMTcyLjkzOSAyLjEzNSAyLjEwOSAyLjEzNSAxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcxLS45NTEtMi4xMzUtMi4xMDgtMi4xMzV6bS05LjMyLTIuOTkyaC0yLjExNFY4LjY3aDIuMTE1YzEuOTM3IDAgMy41MTYtMS41OTkgMy41MTYtMy41NnMtMS41OC0zLjU2LTMuNTE2LTMuNTZ6Ii8+PC9zdmc+",
    av1: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNzggMTU1Ij48ZGVmcz48bWFzayBpZD0ibSI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0id2hpdGUiLz48cGF0aCBmaWxsPSJibGFjayIgZD0ibTIwOC42IDUyLjUtOC40IDguMy04LjktOS40IDE5LjUtMTloMTMuNnY0OC4yaC0xNS44eiIvPjwvbWFzaz48L2RlZnM+PGcgbWFzaz0idXJsKCNtKSI+PHBhdGggZmlsbD0iY3VycmVudENvbG9yIiBkPSJNMjc4IDExMi43IDIxMy4yIDBsLTY0LjcgMTEyLjd6IiBvcGFjaXR5PSIuNiIvPjxwYXRoIGZpbGw9ImN1cnJlbnRDb2xvciIgZD0ibTI3OCAxMTIuNy0yNC4zLTI4LjItMTYuMiAyOC4yek0xNzIuOCA4NC41bC0yNC4zIDI4LjJIMTg5eiIgb3BhY2l0eT0iLjMiLz48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Im0yMTMuMiAxNTUgNDAuNS03MC41aC04MC45ek0zNS42IDgyLjJoMTguMmwtOS4xLTI4LjN6bTI0LjUgMjAuMkgyOS40bC0zLjEgMTAuNEgwbDI5LjUtODAuNEg2MGwyOS41IDgwLjRINjMuMnpNNzMuNiAzMi40aDI3LjVsMTcuMiA1NC4xIDE3LjMtNTQuMWgyNy41bC0yOS41IDgwLjRoLTMwLjV6Ii8+PC9nPjwvc3ZnPg==",
    "dolby-atmos":
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MiIgaGVpZ2h0PSIyMiIgdmlld0JveD0iMCAwIDUyIDIyIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Im0xMi4xMTQgMTQuODcgMy4wMTQgNy4wODVoLTEuNDIzbC0uNjUzLTEuNjJIMTAuMDJsLS42MzIgMS42Mkg3Ljk5M2wzLjA0NC03LjA4NHptOC4zODYgMHYxLjEwMWgtMi4xNDR2NS45ODRIMTcuMTF2LTUuOTg0aC0yLjE0NHYtMS4xem0zLjUgMCAxLjgxOCA1LjAzNGguMDNsMS43OTgtNS4wMzNoMS45NTZ2Ny4wODRoLTEuMjM1di01LjY5M2gtLjAybC0yLjEyNCA1LjY5M2gtLjg3bC0yLjA5NC01LjY5M2gtLjAydjUuNjkzaC0xLjE4NnYtNy4wODR6bTEwLjY1MiAwcS43OCAwIDEuNDM4LjI0OC42NTguMjQ3IDEuMTM4LjcwNXQuNzQ4IDEuMTFxLjI2Ny42NTEuMjY4IDEuNDYgMCAuNzkyLS4yNjggMS40NDRhMy4zIDMuMyAwIDAgMS0uNzQ4IDEuMTIzcS0uNDguNDcxLTEuMTM4LjczM2EzLjkgMy45IDAgMCAxLTEuNDM4LjI2MnEtLjc3MiAwLTEuNDI1LS4yNjJhMy4zNSAzLjM1IDAgMCAxLTEuMTI4LS43MzMgMy40IDMuNCAwIDAgMS0uNzQzLTEuMTIzIDMuOCAzLjggMCAwIDEtLjI2OC0xLjQ0M3EwLS44MS4yNjgtMS40NjJhMy4yIDMuMiAwIDAgMSAuNzQzLTEuMTEgMy4zIDMuMyAwIDAgMSAxLjEyOC0uNzA0IDQgNCAwIDAgMSAxLjQyNS0uMjQ3em03LjM1OS4wMTJxLjUwNiAwIDEuMDI2LjE4dC45MDUuNTQxbC0uNzY5Ljg1NGExLjQ0IDEuNDQgMCAwIDAtLjUzLS40MTIgMS41NyAxLjU3IDAgMCAwLTEuMTAxLS4xMTQgMS4zIDEuMyAwIDAgMC0uMzc1LjE2MS45LjkgMCAwIDAtLjI3Ny4yODUuOC44IDAgMCAwLS4xMDcuNDIyLjc2Ljc2IDAgMCAwIC4wOTMuMzkuOS45IDAgMCAwIC4yNTguMjc1cS4xNjUuMTEzLjM5OC4yLjIzNS4wODQuNTE2LjE3LjMxOS4xMDUuNjYuMjM3LjM0My4xMzMuNjMuMzUyLjI4NS4yMTguNDY4LjU1dC4xODMuODI2cTAgLjU0MS0uMTk3Ljk0NGExLjk0IDEuOTQgMCAwIDEtLjUyNS42NyAyLjMgMi4zIDAgMCAxLS43NjkuMzk5IDMuMiAzLjIgMCAwIDEtLjkyOC4xMzIgMy40IDMuNCAwIDAgMS0xLjI2NS0uMjQycS0uNjE5LS4yNDEtMS4wMTMtLjcxN2wuODQ0LS43OTdhMS43IDEuNyAwIDAgMCAuNjUxLjU0MXEuNDA4LjIuODAyLjIuMjA2IDAgLjQyMi0uMDUzLjIxNS0uMDUxLjM4OS0uMTc1YTEgMSAwIDAgMCAuMjgtLjMwOS45LjkgMCAwIDAgLjEwOS0uNDYuNzYuNzYgMCAwIDAtLjEyMi0uNDQyIDEuMSAxLjEgMCAwIDAtLjMyOC0uMzAzcS0uMjA2LS4xMjktLjQ4OC0uMjIzbC0uNTktLjJxLS4zLS4wOTQtLjYtLjIyOC0uMy0uMTMyLS41NC0uMzVhMS43IDEuNyAwIDAgMS0uMzg4LS41MzdxLS4xNS0uMzE4LS4xNS0uNzkzIDAtLjUxMy4yMS0uODgzLjIxMi0uMzY5LjU1NC0uNjEyLjM0Mi0uMjQyLjc3OC0uMzYuNDM1LS4xMi44ODYtLjEyem0tNy4zNSAxLjE0YTIuMDggMi4wOCAwIDAgMC0xLjU5Mi42ODcgMi4zIDIuMyAwIDAgMC0uNDQ3Ljc1MSAyLjcgMi43IDAgMCAwLS4xNTkuOTM0cTAgLjUyMi4xNTkuOTU3LjE1OC40MzUuNDUyLjc1Ni4yOTQuMzIuNjk2LjVjLjQwMi4xOC41NjYuMTc4Ljg5MS4xNzhxLjQ4OSAwIC44OTYtLjE3OWEyLjEgMi4xIDAgMCAwIC43LS40OTlxLjI5NC0uMzIxLjQ1My0uNzU2LjE1OC0uNDM1LjE1OC0uOTU3YTIuNyAyLjcgMCAwIDAtLjE1OC0uOTM0IDIuMyAyLjMgMCAwIDAtLjQ0OC0uNzUgMi4xIDIuMSAwIDAgMC0uNjk2LS41MDUgMi4yIDIuMiAwIDAgMC0uOTA1LS4xODNtLTIzLjEyLjM1LTEuMDk3IDIuODgyaDIuMTc0ek00Ni4zMjUgMy4xNWwxLjk5MyA0LjUzNyAxLjk5My00LjUzN2gxLjY3MWwtMy45NjIgOC45NjZhMS45NzMgMS45NzMgMCAwIDEtMi42MTIgMS4wMTdsLS41My0uMjRoLS4wMDNsLjE5LS40MzIuNDI3LS45NzIuMjIuMWEuODEzLjgxMyAwIDAgMCAxLjA3Ny0uNDJsLjAwNC0uMDEuNjEzLTEuNDAyLjAyLS4wNDQuMDU2LS4xMjUtMi44MjgtNi40Mzh6TTM2LjM5Mi4wMDJ2MTAuMjNoLTEuNTNWLjAwMnptMi44MTggMHYzLjc4NGEzLjQ1IDMuNDUgMCAwIDEgMi0uNjM4YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NHMtMS41NjggMy41NDItMy40OTYgMy41NDJhMy40NSAzLjQ1IDAgMCAxLTItLjYzOXYuNjRoLTEuNTMyVi4wMDJ6bS04LjgzNCAzLjE0NmMxLjkyOCAwIDMuNDk2IDEuNTg4IDMuNDk2IDMuNTRzLTEuNTY4IDMuNTQxLTMuNDk2IDMuNTQxYy0xLjkyOSAwLTMuNDk3LTEuNTg4LTMuNDk3LTMuNTRzMS41NjgtMy41NDEgMy40OTctMy41NDFNMS40ODkgMGMyLjc4IDAgNS4wNDUgMi4yOTUgNS4wNDUgNS4xMXMtMi4yNjYgNS4xMS01LjA0NSA1LjExSDBWMHptMTIuODY3IDB2MTAuMjJoLTEuNDg4Yy0yLjc4IDAtNS4wNDYtMi4yOTUtNS4wNDYtNS4xMVMxMC4wODggMCAxMi44NjggMHptNi43IDBjMi43ODMgMCA1LjA0NyAyLjI5MiA1LjA0NyA1LjExcy0yLjI2NCA1LjExLTUuMDQ2IDUuMTFoLTMuNjQ1VjB6bTkuMzIgNC41NGMtMS4xNTcgMC0yLjEwOS45NS0yLjEwOSAyLjEzNSAwIDEuMTcyLjkzOSAyLjEzNSAyLjEwOSAyLjEzNSAxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcxLS45NTEtMi4xMzUtMi4xMDgtMi4xMzVtMTAuODM0IDBjLS45MjcgMC0xLjcyLjYxLTIgMS40NjJhMi4xNSAyLjE1IDAgMCAwIDAgMS4zNDYgMi4xMSAyLjExIDAgMCAwIDIgMS40NjNjMS4xNTcgMCAyLjEwOC0uOTUgMi4xMDgtMi4xMzUgMC0xLjE3Mi0uOTUxLTIuMTM1LTIuMTA4LTIuMTM1ek0yMS4wNTcgMS41NWgtMi4xMTV2Ny4xMmgyLjExNWMxLjkzNyAwIDMuNTE2LTEuNTk5IDMuNTE2LTMuNTZzLTEuNTgtMy41Ni0zLjUxNi0zLjU2Ii8+PC9zdmc+",
    "dolby-audio":
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MiIgaGVpZ2h0PSIyMiIgdmlld0JveD0iMCAwIDUyIDIyIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Im00Ni4zMjUgMy4xNSAxLjk5MyA0LjUzNiAxLjk5My00LjUzNmgxLjY3MWwtMy45NjIgOC45NjZhMS45NzUgMS45NzUgMCAwIDEtMi40NyAxLjA3NWwtLjE0Mi0uMDU4LS41My0uMjRoLS4wMDNsLjE5LS40MzEuNDI4LS45NzMuMjE5LjFhLjgxLjgxIDAgMCAwIDEuMDI1LS4zMmwuMDUyLS4xLjAwNC0uMDEuNjEzLTEuNDAyLjAyLS4wNDQuMDU3LS4xMjUtMi44MjktNi40Mzh6TTM5LjIxLjAwMnYzLjc4NGEzLjQ1IDMuNDUgMCAwIDEgMi0uNjM4YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NDFzLTEuNTY4IDMuNTQtMy40OTYgMy41NGEzLjQ1IDMuNDUgMCAwIDEtMi0uNjM4di42NGgtMS41MzJWLjAwMnptLTIuODE4IDB2MTAuMjNoLTEuNTNWLjAwMnptLTYuMDE2IDMuMTQ2YzEuOTI4IDAgMy40OTYgMS41ODggMy40OTYgMy41NCAwIDEuOTUzLTEuNTY4IDMuNTQxLTMuNDk2IDMuNTQxLTEuOTI5IDAtMy40OTctMS41ODgtMy40OTctMy41NCAwLTEuOTUzIDEuNTY4LTMuNTQxIDMuNDk3LTMuNTQxTTIxLjA1NyAwYzIuNzgyIDAgNS4wNDYgMi4yOTIgNS4wNDYgNS4xMXMtMi4yNjQgNS4xMS01LjA0NiA1LjExaC0zLjY0NVYwem0tNi43IDB2MTAuMjJoLTEuNDljLTIuNzggMC01LjA0NS0yLjI5NS01LjA0NS01LjExIDAtMi43NDMgMi4xNTEtNC45OTIgNC44MzMtNS4xMDVMMTIuODY4IDB6TTEuNDg4IDBjMi43OCAwIDUuMDQ2IDIuMjk1IDUuMDQ2IDUuMTEgMCAyLjc0My0yLjE1MiA0Ljk5MS00LjgzMyA1LjEwNWwtLjIxMy4wMDRoLTEuNDlWMHptMzkuNzIgNC41NDFjLS45MjYgMC0xLjcxOS42MS0xLjk5OSAxLjQ2MWEyLjE1IDIuMTUgMCAwIDAgMCAxLjM0NiAyLjExIDIuMTEgMCAwIDAgMiAxLjQ2M2MxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcyLS45NTEtMi4xMzUtMi4xMDgtMi4xMzV6bS0xMC44MzMgMGMtMS4xNTcgMC0yLjEwOS45NS0yLjEwOSAyLjEzNCAwIDEuMTcyLjkzOSAyLjEzNSAyLjEwOSAyLjEzNSAxLjE1NyAwIDIuMTA4LS45NSAyLjEwOC0yLjEzNSAwLTEuMTcxLS45NTEtMi4xMzUtMi4xMDgtMi4xMzV6bS05LjMyLTIuOTkyaC0yLjExNFY4LjY3aDIuMTE1YzEuOTM3IDAgMy41MTYtMS41OTkgMy41MTYtMy41NnMtMS41OC0zLjU2LTMuNTE2LTMuNTZ6Ii8+PHRleHQgeD0iOS43MiIgeT0iMjAuNDgiIGZpbGw9ImN1cnJlbnRDb2xvciIgZm9udC1mYW1pbHk9IidBdmVuaXJOZXh0LURlbWlCb2xkJywgJ0F2ZW5pck5leHRMVFByby1NZWRpdW0nLCAnQXZlbmlyIE5leHQnLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjkuNSIgZm9udC13ZWlnaHQ9IjYwMCIgbGV0dGVyLXNwYWNpbmc9Ii43IiB0cmFuc2Zvcm09InNjYWxlKDEgMS4wNSkiPkFVRElPPC90ZXh0Pjwvc3ZnPg==",
    "dts-x":
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjQwLjkgMzcgMTM5IDQwLjgiPjxzdHlsZSB0eXBlPSJ0ZXh0L2NzcyI+LnN0MHtmaWxsOm5vbmU7fQoJLnN0MXtmaWxsOmN1cnJlbnRDb2xvcjt9PC9zdHlsZT48cGF0aCBkPSJtMTI4LjkgNjQuNS00LjUtNC41Yy0uNi0uNi0uOS0xLjQtLjktMi4zIDAtMS44IDEuNC0zLjIgMy4yLTMuMmgyLjJjLjcgMCAxLjMtLjYgMS4zLTEuM3YtMi40aC0xOC40Yy0zLjEgMC01LjYgMi41LTUuNiA1LjYgMCAxLjYuNiAzIDEuNiA0bDQuNSA0LjVjLjYuNi45IDEuNC45IDIuMyAwIDEuOC0xLjQgMy4yLTMuMiAzLjJoLTYuOWMtMi43IDAtNC45LTIuMi00LjktNC45VjU0LjZoNC4yYy43IDAgMS4zLS42IDEuMy0xLjN2LTIuNGgtNS41di0xMmwtMTQuNCA2LjN2NS43aC03VjM3SDY2Yy0yLjEgMC0zLjcgMS43LTMuNyAzLjd2MTBoLTcuN2MtOCAwLTEzLjcgNC40LTEzLjcgMTEuNyAwIDYuNSA2LjYgMTEuNiAxMy43IDExLjZoMTcuMmMyLjcgMCA0LjktMi4yIDQuOS00LjlWNTQuNWg3VjY0YzAgNS40IDMuMyAxMCA5LjkgMTBoMzEuMmMzLjEgMCA1LjYtMi41IDUuNi01LjYuMS0xLjUtLjUtMi45LTEuNS0zLjltLTY2LjYgNS4xYzAgLjQtLjQuOC0uOC44SDYxYy01IDAtNi45LTMuNS02LjktNy45LjEtNC42IDItNy45IDYuOS03LjloMS4zek0xNTUuNSA1NS4ybC00LjUtNC40aC0xMi40bDEwLjYgMTAuN3pNMTc5LjkgNDcuMUgxNjhsLTMwLjcgMzAuN2gxMS45bDguMi04LjIgNC40IDQuNWgxMi41bC0xMC43LTEwLjd6IiBjbGFzcz0ic3QxIi8+PC9zdmc+",
    dts: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHJvbGU9ImltZyIgdmlld0JveD0iMCA3IDI0IDEwIj48dGl0bGU+RFRTPC90aXRsZT48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGQ9Im0yMy41NTYgMTQuMzQ2LTEuMTk0LTEuMTczYS44NDEuODQxIDAgMCAxIC42MDQtMS40NDVoLjU5YS4zNDYuMzQ2IDAgMCAwIC4zNDktLjM0M3YtLjYzNkgxOC45N2ExLjQ5IDEuNDkgMCAwIDAtMS41MDcgMS40Nzd2LjAwM2MwIC4zOTYuMTYuNzc1LjQ0NCAxLjA1bDEuMjAxIDEuMThhLjg0MS44NDEgMCAwIDEtLjYwNCAxLjQ0NmgtMS44NDlhMS4zMDYgMS4zMDYgMCAwIDEtMS4zMTctMS4yOTR2LTIuODc2aDEuMTM1YS4zNDYuMzQ2IDAgMCAwIC4zNS0uMzQzdi0uNjM2aC0xLjQ4NVY3LjU4N2wtMy44NjYgMS42NnYxLjQ5NGgtMS44N1Y3LjEyM2gtMi44N2EuOTg2Ljk4NiAwIDAgMC0uOTk3Ljk4djIuNjM4SDMuNjdDMS41MTQgMTAuNzQxIDAgMTEuODkzIDAgMTMuODFjMCAxLjcxIDEuNzc2IDMuMDY4IDMuNjc2IDMuMDY4aDQuNjE1YTEuMzA2IDEuMzA2IDAgMCAwIDEuMzE4LTEuMjk0di0zLjg1NWgxLjg2M3YyLjUwM2MwIDEuNDIzLjg3NCAyLjY0NiAyLjY1IDIuNjQ2aDguMzcxQTEuNDkgMS40OSAwIDAgMCAyNCAxNS40di0uMDAzYTEuNDQgMS40NCAwIDAgMC0uNDQ0LTEuMDUxTTUuNzI5IDE1LjY4M2EuMjE3LjIxNyAwIDAgMS0uMjE5LjIxNGgtLjEzYy0xLjM0IDAtMS44MzUtLjkwOC0xLjg1LTIuMDg4LjAxNS0xLjIxNi41MjUtMi4wODggMS44NS0yLjA4OGguMzQ5eiIvPjwvc3ZnPg==",
  })
  const POSTER_BADGE_LABELS = Object.freeze({
    "4k": "4K",
    hd: "HD",
    sd: "SD",
    imax: "IMAX",
    "hdr10-plus": "HDR10+",
    hdr: "HDR",
    "dolby-vision": "Dolby Vision",
    av1: "AV1",
    "dolby-atmos": "Dolby Atmos",
    "dolby-audio": "Dolby Audio",
    "dts-x": "DTS:X",
    dts: "DTS",
  })
  const POSTER_BADGE_ASPECT_RATIOS = Object.freeze({
    "4k": "26 / 15",
    hd: "26 / 15",
    sd: "26 / 15",
    imax: "489.22 / 94.727",
    "hdr10-plus": "54 / 15",
    hdr: "34 / 15",
    "dolby-vision": "52 / 22",
    av1: "278 / 155",
    "dolby-atmos": "52 / 22",
    "dolby-audio": "52 / 22",
    "dts-x": "139 / 40.8",
    dts: "24 / 10",
  })
  const IMDB_PRIMARY_LOGO_DATA_URI =
    "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjEzMCAxMjIgNjYzIDI1NiI+PHBhdGggZmlsbD0iI2Y1YzUxOCIgZD0iTTE5NyAxMjIuN3YyNTUuNGgtNjYuMlYxMjIuN3ptMTQxLjQgMC0xNS4zIDExOS40LTkuNC02NC45Yy0yLjgtMjAuOC01LjQtMzktOC01NC41aC04NS45djI1NS40aDU4LjFsLjMtMTY4LjYgMjQuNCAxNjguNkgzNDRsMjMuMy0xNzIuM3YxNzIuM2g1OC4xVjEyMi43aC04Ni43Wm0xMDkuMyAyNTUuNFYxMjIuN2g0OS40YzMyLjEgMCA1MC42IDEuNSA2MS45IDQuNXMxOS45IDcuOCAyNS43IDE0LjVjNiA2LjcgOS43IDE0LjIgMTEuMSAyMi40IDEuNCA4LjMgMi40IDI0LjUgMi40IDQ4Ljd2ODkuNmMwIDIyLjktMS4yIDM4LjMtMy41IDQ1LjktMi4xIDcuNy01LjkgMTMuNy0xMS4zIDE4LjEtNS4zIDQuNS0xMiA3LjQtMTkuOCA5LjItNy45IDEuNy0xOS44IDIuNi0zNS43IDIuNmgtODAuNFptNjYuMi0yMTEuN1YzMzRjOS41IDAgMTUuNC0xLjkgMTcuNi01LjdzMy40LTE0LjIgMy40LTMxLjN2LTk4LjljMC0xMS41LS40LTE4LjktMS4xLTIyLjJzLTIuNS01LjctNS4xLTcuMmMtMi42LTEuNi03LjYtMi4zLTE0LjctMi4zWm0xNzAuOC00My43djgzLjFjNS4zLTYuMSAxMS4zLTEwLjYgMTcuNy0xMy42IDYuNi0zLjEgMTYuMy00LjYgMjMuOS00LjZzMTYuNCAxLjQgMjIuOSA0LjFjNi40IDIuNyAxMS4zIDYuNiAxNC43IDExLjUgMy4zIDUgNS40IDkuOCA2LjEgMTQuNXMxIDE0LjcgMSAzMC4ydjcxLjdjMCAxNS4yLTEgMjYuNi0zLjEgMzQuMi0yIDcuNC02LjggMTQtMTQuNSAxOS40LTcuNiA1LjYtMTYuNyA4LjMtMjcuMSA4LjNzLTE3LjItMS42LTIzLjgtNC44Yy02LjYtMy40LTEyLjUtOC4yLTE3LjgtMTQuN2wtNC4yIDE2LjJoLTU5LjdWMTIyLjd6bTIyLjQgMTI4YzAtMTAuOC0uNy0xNy44LTIuMS0yMS4yLTEuNC0zLjItNi44LTUtMTAuOS01cy02LjQgMS41LTcuNyA0LjNjLTEuMSAzLTEuNyAxMC4yLTEuNyAyMS44djY3LjVjMCAxMS4zLjcgMTguNCAyIDIxLjUgMS40IDMuMiA0IDQuNyA3LjkgNC43czkuNC0xLjYgMTAuNy00LjhjMS4yLTMuMiAxLjktMTEuMSAxLjktMjMuNHYtNjUuNVoiLz48L3N2Zz4="

  // src/hubcloud/icons.js
  const LUCIDE_ICON_SHAPES$1 = Object.freeze({
    "refresh-cw": Object.freeze([
      ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
      ["path", { d: "M21 3v5h-5" }],
      ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
      ["path", { d: "M8 16H3v5" }],
    ]),
    "chevron-down": Object.freeze([["path", { d: "m6 9 6 6 6-6" }]]),
    copy: Object.freeze([
      [
        "rect",
        {
          width: "14",
          height: "14",
          x: "8",
          y: "8",
          rx: "2",
          ry: "2",
        },
      ],
      [
        "path",
        { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" },
      ],
    ]),
    check: Object.freeze([["path", { d: "m20 6-11 11-5-5" }]]),
    download: Object.freeze([
      ["path", { d: "M12 15V3" }],
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
      ["path", { d: "m7 10 5 5 5-5" }],
    ]),
    "file-video": Object.freeze([
      [
        "path",
        { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" },
      ],
      ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4" }],
      ["path", { d: "m10 11 5 3-5 3v-6Z" }],
    ]),
    "hard-drive": Object.freeze([
      ["path", { d: "M10 16h.01" }],
      [
        "path",
        {
          d: "M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
        },
      ],
      ["path", { d: "M21.946 12.013H2.054" }],
      ["path", { d: "M6 16h.01" }],
    ]),
    rss: Object.freeze([
      ["path", { d: "M4 11a9 9 0 0 1 9 9" }],
      ["path", { d: "M4 4a16 16 0 0 1 16 16" }],
      [
        "circle",
        {
          cx: "5",
          cy: "19",
          r: "1",
        },
      ],
    ]),
    info: Object.freeze([
      [
        "circle",
        {
          cx: "12",
          cy: "12",
          r: "10",
        },
      ],
      ["path", { d: "M12 16v-4" }],
      ["path", { d: "M12 8h.01" }],
    ]),
    "loader-2": Object.freeze([["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]]),
    smartphone: Object.freeze([
      [
        "rect",
        {
          width: "14",
          height: "20",
          x: "5",
          y: "2",
          rx: "2",
          ry: "2",
        },
      ],
      ["path", { d: "M12 18h.01" }],
    ]),
    sparkles: Object.freeze([
      [
        "path",
        {
          d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
        },
      ],
      ["path", { d: "M20 2v4" }],
      ["path", { d: "M22 4h-4" }],
      [
        "circle",
        {
          cx: "4",
          cy: "20",
          r: "2",
        },
      ],
    ]),
    "external-link": Object.freeze([
      ["path", { d: "M15 3h6v6" }],
      ["path", { d: "M10 14 21 3" }],
      [
        "path",
        { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" },
      ],
    ]),
    "arrow-down-to-line": Object.freeze([
      ["path", { d: "M12 17V3" }],
      ["path", { d: "m6 11 6 6 6-6" }],
      ["path", { d: "M19 21H5" }],
    ]),
    x: Object.freeze([
      ["path", { d: "M18 6 6 18" }],
      ["path", { d: "m6 6 12 12" }],
    ]),
    "share-2": Object.freeze([
      [
        "circle",
        {
          cx: "18",
          cy: "5",
          r: "3",
        },
      ],
      [
        "circle",
        {
          cx: "6",
          cy: "12",
          r: "3",
        },
      ],
      [
        "circle",
        {
          cx: "18",
          cy: "19",
          r: "3",
        },
      ],
      [
        "line",
        {
          x1: "8.59",
          x2: "15.42",
          y1: "13.51",
          y2: "17.49",
        },
      ],
      [
        "line",
        {
          x1: "15.41",
          x2: "8.59",
          y1: "6.51",
          y2: "10.49",
        },
      ],
    ]),
  })
  const createSpinnerIcon = () => {
    const spinner = createLucideIcon$1("loader-2")
    spinner.classList.add("userpatch-spinner")
    return spinner
  }
  let telegramIconTemplate = null
  const createTelegramIcon = () => {
    if (telegramIconTemplate) {
      return telegramIconTemplate.cloneNode(true)
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
    svg.setAttribute("viewBox", "0 0 256 256")
    svg.setAttribute("width", "24")
    svg.setAttribute("height", "24")
    svg.setAttribute("preserveAspectRatio", "xMidYMid")
    svg.setAttribute("aria-hidden", "true")
    svg.setAttribute("focusable", "false")
    svg.setAttribute("class", "preview-icon userpatch-telegram-icon")
    svg.dataset.userpatchLucideIcon = "telegram"
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs")
    const linearGradient = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "linearGradient"
    )
    linearGradient.setAttribute("id", "telegram__a")
    linearGradient.setAttribute("x1", "50%")
    linearGradient.setAttribute("x2", "50%")
    linearGradient.setAttribute("y1", "0%")
    linearGradient.setAttribute("y2", "100%")
    const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop")
    stop1.setAttribute("offset", "0%")
    stop1.setAttribute("stop-color", "#2AABEE")
    const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop")
    stop2.setAttribute("offset", "100%")
    stop2.setAttribute("stop-color", "#229ED9")
    linearGradient.append(stop1, stop2)
    defs.append(linearGradient)
    const circlePath = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    )
    circlePath.setAttribute("fill", "url(#telegram__a)")
    circlePath.setAttribute(
      "d",
      "M128 0C94.06 0 61.48 13.494 37.5 37.49A128.038 128.038 0 0 0 0 128c0 33.934 13.5 66.514 37.5 90.51C61.48 242.506 94.06 256 128 256s66.52-13.494 90.5-37.49c24-23.996 37.5-56.576 37.5-90.51 0-33.934-13.5-66.514-37.5-90.51C194.52 13.494 161.94 0 128 0Z"
    )
    const planePath = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path"
    )
    planePath.setAttribute("fill", "#FFF")
    planePath.setAttribute(
      "d",
      "M57.94 126.648c37.32-16.256 62.2-26.974 74.64-32.152 35.56-14.786 42.94-17.354 47.76-17.441 1.06-.017 3.42.245 4.96 1.49 1.28 1.05 1.64 2.47 1.82 3.467.16.996.38 3.266.2 5.038-1.92 20.24-10.26 69.356-14.5 92.026-1.78 9.592-5.32 12.808-8.74 13.122-7.44.684-13.08-4.912-20.28-9.63-11.26-7.386-17.62-11.982-28.56-19.188-12.64-8.328-4.44-12.906 2.76-20.386 1.88-1.958 34.64-31.748 35.26-34.45.08-.338.16-1.598-.6-2.262-.74-.666-1.84-.438-2.64-.258-1.14.256-19.12 12.152-54 35.686-5.1 3.508-9.72 5.218-13.88 5.128-4.56-.098-13.36-2.584-19.9-4.708-8-2.606-14.38-3.984-13.82-8.41.28-2.304 3.46-4.662 9.52-7.072Z"
    )
    svg.append(defs, circlePath, planePath)
    telegramIconTemplate = svg
    return telegramIconTemplate.cloneNode(true)
  }
  const normalizeLucideIcons = (root = document) => {
    for (const icon of root.querySelectorAll(
      "i.fa-file-download, i.fa-download"
    )) {
      icon.replaceWith(createLucideIcon$1("download"))
    }
    for (const icon of root.querySelectorAll("i.fa-copy, i.fa-clone")) {
      icon.replaceWith(createLucideIcon$1("copy"))
    }
    for (const icon of root.querySelectorAll("i.fa-video")) {
      icon.replaceWith(createLucideIcon$1("file-video"))
    }
    for (const icon of root.querySelectorAll("i.fa-android")) {
      icon.replaceWith(createLucideIcon$1("smartphone"))
    }
    for (const icon of root.querySelectorAll("i.fa-telegram")) {
      icon.replaceWith(createTelegramIcon())
    }
  }
  const createLucideIcon$1 = (name) =>
    createLucideIcon$2(name, LUCIDE_ICON_SHAPES$1, (svg, iconName) => {
      svg.setAttribute("class", `lucide lucide-${iconName} preview-icon`)
      svg.dataset.userpatchLucideIcon = iconName
    })

  // src/hubcloud/clipboard.js
  const copyToClipboard = async (text) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch {}
    const textarea = document.createElement("textarea")
    try {
      textarea.value = text
      textarea.style.position = "fixed"
      textarea.style.opacity = "0"
      document.body?.append(textarea)
      textarea.select()
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      textarea.remove()
    }
  }
  const copyFeedbackTimers = new WeakMap()
  const showCopiedFeedback = (
    button,
    {
      label,
      copiedLabel,
      icon = "copy",
      text = "",
      copiedText = "",
      showTitle = true,
    }
  ) => {
    const render = (copied) => {
      const currentLabel = copied ? copiedLabel : label
      button.replaceChildren(createLucideIcon$1(copied ? "check" : icon))
      const currentText = copied ? copiedText : text
      if (currentText) {
        const span = document.createElement("span")
        span.textContent = currentText
        button.append(span)
      }
      button.setAttribute("aria-label", currentLabel)
      if (showTitle) {
        button.title = currentLabel
      }
      button.classList.toggle("userpatch-copied", copied)
    }
    window.clearTimeout(copyFeedbackTimers.get(button))
    render(true)
    copyFeedbackTimers.set(
      button,
      window.setTimeout(() => {
        render(false)
        copyFeedbackTimers.delete(button)
      }, 1500)
    )
  }

  // src/hubcloud/config.js
  const CONFIG$1 = Object.freeze({
    themeColor: "#121212",
    brandName: "HubCloud",
    filenameLineHeight: 1.45,
    logoWidth: 38,
    logoHeight: 38,
  })
  const STYLE_ID$1 = "userpatch-hubcloud-redesign-style"
  const FONT_STYLE_ID$1 = "userpatch-hubcloud-font"
  const COLOR_SCHEME_META_ID$1 = "userpatch-hubcloud-color-scheme"
  const THEME_COLOR_META_ID$1 = "userpatch-hubcloud-theme-color"
  const HEADER_ID = "userpatch-hubcloud-header"
  const GUIDE_ROW_ID = "userpatch-guide-row"
  const BUTTON_GROUP_CLASS = "userpatch-btn-group"
  const BUTTON_MAIN_CLASS = "userpatch-btn-main"
  const COPY_BUTTON_CLASS = "userpatch-copy-btn"
  const DIRECT_DOWNLOAD_BUTTON_CLASS = "userpatch-direct-download-btn"

  // src/shared/button-group.js
  const KUMO_PRIMARY_BUTTON_TOKENS = `
  --userpatch-btn-bg: light-dark(
    oklch(0.5772 0.2324 260),
    color-mix(in oklch, oklch(0.5772 0.2324 260), black 10%)
  );
  --userpatch-btn-color: #fff;
`
  const KUMO_BUTTON_PAINT = `
  --userpatch-button-base: var(--userpatch-btn-bg, light-dark(#fff, #27272a));
  --userpatch-button-highlight: light-dark(rgb(255 255 255 / 75%), rgb(255 255 255 / 50%));
  --userpatch-button-tint: 15%;
  border: 1px solid color-mix(in oklch, var(--userpatch-button-base), black 10%) !important;
  border-radius: 0.625rem !important;
  background: linear-gradient(
    to bottom,
    color-mix(in oklch, var(--userpatch-button-base), white var(--userpatch-button-tint)),
    var(--userpatch-button-base)
  ) !important;
  color: var(--userpatch-btn-color, light-dark(#18181b, #f4f4f5)) !important;
  box-shadow: inset 0 1px var(--userpatch-button-highlight),
    0 1px 2px light-dark(rgb(0 0 0 / 9%), rgb(0 0 0 / 24%)) !important;
`
  const BUTTON_GROUP_CSS = `
.userpatch-btn-group > :is(button, a) + :is(button, a) {
  border-inline-start: 1px solid color-mix(in oklch, currentColor 22%, transparent) !important;
}
`

  // src/hubcdn/detect.js
  const isHubCdnGeneratedPage = () =>
    Boolean(
      document.querySelector("#download_container .loading") &&
      /hubcdn/i.test(document.querySelector("main > header")?.textContent || "")
    )
  const getHubCdnUnavailableMessage = () => {
    if (!/(?:^|\.)hubcdn\.[a-z]+$/i.test(location.hostname)) {
      return null
    }
    return (
      Array.from(document.body?.querySelectorAll("h4") || []).find((heading) =>
        /file is deleted or unavailable/i.test(heading.textContent)
      ) || null
    )
  }

  // src/hubcloud/generated-page.js
  const isHubCloudGeneratedPage = () =>
    Boolean(
      document.querySelector("main #loadingState.state") &&
      /hubcloud/i.test(
        document.querySelector("header .logo-text")?.textContent || ""
      )
    )

  // src/hubcloud/pixeldrain.js
  const proxyListUrl = "https://pixeldrain-bypass.gamedrive.org/api/proxy.json"
  const cacheKey = "userpatch-pixeldrain-proxies"
  const cacheLifetime = 24 * 60 * 60 * 1e3
  let pendingProxyList
  const getPixelDrainMirrorPath = (href) => {
    const url = URL.parse(href)
    if (
      !url ||
      !/^https?:$/.test(url.protocol) ||
      !/^(?:www\.)?(?:pixeldrain\.(?:com|net|dev)|pixeldra\.in)$/.test(
        url.hostname
      )
    ) {
      return null
    }
    const match = url.pathname.match(/^\/(u|l|d)\/([\w-]+)\/?$/)
    if (!match) {
      return null
    }
    const [, type, id] = match
    return {
      u: id,
      l: `zip/${id}`,
      d: `dzip/${id}`,
    }[type]
  }
  const normalizePixelDrainProxies = (payload) => {
    const entries = Array.isArray(payload) ? payload : payload?.proxies
    const list = Array.isArray(entries) ? entries : [payload?.proxy]
    return list.flatMap((entry) => {
      if (typeof entry !== "string" || !entry.trim()) {
        return []
      }
      const value = entry.trim()
      const base = URL.parse(
        /^[a-z][\w+.-]*:\/\//i.test(value) ? value : `https://${value}`
      )
      if (
        base?.protocol !== "https:" ||
        base.username ||
        base.password ||
        base.search ||
        base.hash
      ) {
        return []
      }
      return [`${base.href.replace(/\/+$/, "")}/`]
    })
  }
  const getProxyList = () => {
    let cached
    try {
      cached = JSON.parse(storageGet(cacheKey))
    } catch {}
    const fallback = normalizePixelDrainProxies(cached?.proxies)
    if (fallback.length && Date.now() - cached.time < cacheLifetime) {
      return Promise.resolve(fallback)
    }
    if (typeof GM_xmlhttpRequest !== "function") {
      return Promise.resolve(fallback)
    }
    pendingProxyList ??= new Promise((resolve) => {
      try {
        GM_xmlhttpRequest({
          method: "GET",
          url: proxyListUrl,
          anonymous: true,
          responseType: "json",
          timeout: 5e3,
          onload: ({ status, response }) => {
            const proxies =
              status === 200 ? normalizePixelDrainProxies(response) : []
            if (proxies.length) {
              storageSet(
                cacheKey,
                JSON.stringify({
                  time: Date.now(),
                  proxies,
                })
              )
            }
            resolve(proxies.length ? proxies : fallback)
          },
          onerror: () => resolve(fallback),
          ontimeout: () => resolve(fallback),
          onabort: () => resolve(fallback),
        })
      } catch {
        resolve(fallback)
      }
    }).finally(() => {
      pendingProxyList = undefined
    })
    return pendingProxyList
  }
  const resolvePixelDrainMirror = async (path) => {
    const proxies = await getProxyList()
    const base = proxies[Math.floor(Math.random() * proxies.length)]
    return base ? new URL(path, base).href : null
  }

  // src/hubcloud/mirror-rows.js
  const isWatchOnlineButton = (button) => {
    if (!button) {
      return false
    }
    const text = (button.textContent || "").toLowerCase()
    const href = (button.getAttribute("href") || "").toLowerCase()
    return (
      text.includes("watch online") ||
      text.includes("play online") ||
      href.includes("hbplay.pages.dev") ||
      href.includes("hbplay.")
    )
  }
  const cleanMirrorLabel = (text) => {
    const clean = text
      .replace(/^\s*download\s*:?\s*/i, "")
      .replaceAll("[", "")
      .replaceAll("]", "")
      .replaceAll(/\s+/g, " ")
      .trim()
    const lower = clean.toLowerCase()
    if (lower.includes("gofile")) {
      return "GoFile"
    }
    if (/\bzipdisk\b/.test(lower)) {
      return "ZipDisk Server"
    }
    if (lower.includes("10gbps") || lower.includes("10 gbps")) {
      return "10Gbps Server"
    }
    if (lower === "pixeldrain bypass") {
      return "PixelDrain Bypass"
    }
    if (lower.includes("pixel")) {
      return "PixelDrain"
    }
    if (lower.includes("telegram")) {
      return "Get File in Telegram"
    }
    if (/\bt3\b/i.test(clean)) {
      return "T3 Server"
    }
    if (
      lower.includes("fsl") &&
      (lower.includes("v2") || lower.includes("2"))
    ) {
      return "FSL Server v2"
    }
    if (lower.includes("fsl")) {
      return "FSL Server"
    }
    return clean
  }
  const isCloudflareMirror = (value) => {
    try {
      const url = new URL(value, location.href)
      return (
        /^https?:$/.test(url.protocol) &&
        /(?:^|\.)(?:workers\.dev|r2\.dev)$/i.test(url.hostname)
      )
    } catch {
      return false
    }
  }
  const getButtonVariant = (button) => {
    const text = (button.textContent || "").toLowerCase()
    const id = (button.dataset?.originalId || button.id || "").toLowerCase()
    const href = (button.getAttribute("href") || "").toLowerCase()
    if (
      id === "tgbtn" ||
      id.includes("telegram") ||
      text.includes("telegram") ||
      href.includes("t.me/") ||
      href.includes("telegram.me/")
    ) {
      return "telegram"
    }
    if (
      id.includes("gofile") ||
      text.includes("gofile") ||
      href.includes("gofile.io") ||
      href.includes("gofile")
    ) {
      return "gofile"
    }
    if (id === "t3dl" || /\bt3\b/.test(text)) {
      return "t3"
    }
    if (/\bbuzz\b/.test(text) || id.includes("buzz")) {
      return "buzz"
    }
    if (
      id.startsWith("fsl") ||
      id.includes("fsl") ||
      id === "s3" ||
      text.includes("fsl") ||
      text.includes("file server") ||
      text.includes("fileserver")
    ) {
      return "fsl"
    }
    if (
      id.startsWith("pxl") ||
      id.includes("pixel") ||
      text.includes("pixeldrain") ||
      text.includes("pixel drain") ||
      href.includes("pixeldrain")
    ) {
      return "pixeldrain"
    }
    if (
      text.includes("10gbps") ||
      text.includes("10 gbps") ||
      /\bzipdisk\b/.test(text) ||
      text.includes("fast cloud")
    ) {
      return "10gbps"
    }
    return isCloudflareMirror(href) ? "cloudflare" : "default"
  }
  const RESUMABLE_THEME = Object.freeze({
    bg: "#0051c3",
    color: "#ffffff",
  })
  const MIRROR_THEMES = Object.freeze({
    fsl: RESUMABLE_THEME,
    t3: RESUMABLE_THEME,
    cloudflare: RESUMABLE_THEME,
    "10gbps": Object.freeze({
      bg: "#c2410c",
      color: "#ffffff",
    }),
    gofile: Object.freeze({
      bg: "#7c3aed",
      color: "#ffffff",
    }),
    pixeldrain: Object.freeze({
      bg: "#065b45",
      color: "#ffffff",
    }),
    "pixeldrain-bypass": Object.freeze({
      bg: "#087557",
      color: "#ffffff",
    }),
    telegram: Object.freeze({
      bg: "#1e293b",
      color: "#ffffff",
    }),
    default: Object.freeze({
      bg: "#27272a",
      color: "#f4f4f5",
    }),
  })
  const DIALOG_ID = "userpatch-mirror-guide-dialog"
  const TRIGGER_ID = "userpatch-mirror-guide-trigger"
  const orderDownloadButtons = (root = document) => {
    const groups = Array.from(root.querySelectorAll(`.${BUTTON_GROUP_CLASS}`))
    if (groups.length <= 1) {
      return
    }
    const getPriority = (group) => {
      const variant = group.dataset.mirrorType
      if (variant === "t3") {
        return 12
      }
      if (variant === "fsl") {
        const button = group.querySelector(`.${BUTTON_MAIN_CLASS}`)
        const text = (button?.textContent || "").toLowerCase()
        const id = button?.dataset.originalId || ""
        return text.includes("2") || id === "fsl2" || id === "s3" ? 11 : 10
      }
      return (
        {
          cloudflare: 13,
          "10gbps": 20,
          gofile: 25,
          pixeldrain: 30,
          "pixeldrain-bypass": 31,
          telegram: 50,
        }[variant] || 40
      )
    }
    const parent = groups[0].parentElement
    if (!parent) {
      return
    }
    const sorted = groups.toSorted((a, b) => getPriority(a) - getPriority(b))
    const guideRow = parent.querySelector(`:scope > #${GUIDE_ROW_ID}`)
    const isAlreadySorted = groups.every((group, i) => group === sorted[i])
    const isGuideRowAtStart =
      !guideRow || guideRow.nextElementSibling === sorted[0]
    if (isAlreadySorted && isGuideRowAtStart) {
      return
    }
    if (guideRow) {
      parent.append(guideRow)
    }
    for (const group of sorted) {
      parent.append(group)
    }
  }
  const wrapDownloadButtons = (
    root = document,
    { preserveIds = false, guide = true } = {}
  ) => {
    const buttons = root.querySelectorAll(
      `a.btn:not(.${BUTTON_MAIN_CLASS}), button.btn:not(.${BUTTON_MAIN_CLASS}), a[class*="btn-"]:not(.${BUTTON_MAIN_CLASS}), a[id^="pxl"]:not(.${BUTTON_MAIN_CLASS}), a#s3:not(.${BUTTON_MAIN_CLASS}), a#fsl:not(.${BUTTON_MAIN_CLASS}), a#fsl2:not(.${BUTTON_MAIN_CLASS}), a#tgbtn:not(.${BUTTON_MAIN_CLASS})`
    )
    for (const button of buttons) {
      const text = (button.textContent || "").toLowerCase()
      const id = (button.id || "").toLowerCase()
      if (
        id === "download" ||
        id === "button1" ||
        id.includes("generate") ||
        id.includes("copy") ||
        text.includes("generate") ||
        text.includes("copy link") ||
        text.includes("copy share link") ||
        button.classList.contains("nav-link") ||
        button.classList.contains("userpatch-copy-btn") ||
        button.classList.contains("userpatch-direct-download-btn") ||
        button.classList.contains("userpatch-mirror-guide-trigger") ||
        button.classList.contains("userpatch-share-btn") ||
        button.classList.contains("userpatch-pack-copy-btn") ||
        button.classList.contains("userpatch-dialog-close-btn") ||
        button.classList.contains("userpatch-dialog-btn") ||
        button.closest(
          `[data-slot="button-group"], .${"userpatch-btn-group"}, .input-group`
        )
      ) {
        continue
      }
      if (
        id === "android_launch" ||
        id.includes("android") ||
        text.includes("android app")
      ) {
        button.remove()
        continue
      }
      if (isWatchOnlineButton(button)) {
        button.remove()
        continue
      }
      const href = button.getAttribute("href")
      if (!href || !/^https?:$/.test(button.protocol)) {
        continue
      }
      const bypass = button.dataset.userpatchPixelDrainBypass === "true"
      const variant = bypass ? "pixeldrain-bypass" : getButtonVariant(button)
      const theme = MIRROR_THEMES[variant] || MIRROR_THEMES.default
      button.classList.remove(
        "btn-danger",
        "btn-primary",
        "btn-secondary",
        "btn-success",
        "btn-warning",
        "btn-info",
        "btn-dark",
        "btn-light"
      )
      button.style.removeProperty("background")
      button.style.removeProperty("background-color")
      const oldIcons = button.querySelectorAll("svg, i")
      for (const icon of oldIcons) {
        icon.remove()
      }
      const cleanLabel =
        variant === "cloudflare" &&
        button.dataset.userpatchProvider !== "HubCDN"
          ? "Cloudflare Server"
          : cleanMirrorLabel(button.textContent || "")
      button.textContent = ""
      if (
        button.protocol === "https:" &&
        [
          "storage.googleapis.com",
          "video-downloads.googleusercontent.com",
        ].includes(button.hostname)
      ) {
        button.dataset.userpatchDirectMirror = "true"
      }
      const externalMirror =
        button.dataset.userpatchDirectMirror !== "true" &&
        (["HubDrive", "HubCloud"].includes(button.dataset.userpatchProvider) ||
          ["10gbps", "pixeldrain", "buzz"].includes(variant))
      const mirrorIcon =
        variant === "telegram"
          ? createTelegramIcon()
          : createLucideIcon$1(
              externalMirror ? "external-link" : "arrow-down-to-line"
            )
      const labelSpan = document.createElement("span")
      labelSpan.className = "userpatch-btn-label"
      labelSpan.textContent = cleanLabel
      button.append(mirrorIcon, labelSpan)
      button.dataset.slot = "button"
      button.dataset.mirrorType = variant
      button.className = ""
      button.classList.add(
        BUTTON_MAIN_CLASS,
        "btn",
        `userpatch-mirror-${variant}`
      )
      if (button.id && !preserveIds) {
        button.dataset.originalId = button.id
        button.removeAttribute("id")
      }
      button.style.setProperty("background", "transparent", "important")
      button.style.setProperty("background-color", "transparent", "important")
      button.style.setProperty("background-image", "none", "important")
      button.style.setProperty("border", "none", "important")
      button.style.setProperty("box-shadow", "none", "important")
      button.style.setProperty("color", "inherit", "important")
      const group = document.createElement("div")
      group.setAttribute("role", "group")
      group.dataset.slot = "button-group"
      group.dataset.orientation = "horizontal"
      group.dataset.mirrorType = variant
      group.className = `${BUTTON_GROUP_CLASS} userpatch-group-${variant}`
      group.setAttribute("aria-label", cleanLabel)
      group.style.setProperty("--userpatch-btn-bg", theme.bg)
      group.style.setProperty("--userpatch-btn-color", theme.color)
      const copyBtn = document.createElement("button")
      copyBtn.type = "button"
      copyBtn.dataset.slot = "button"
      copyBtn.dataset.variant = "secondary"
      copyBtn.dataset.size = "icon"
      copyBtn.className = COPY_BUTTON_CLASS
      copyBtn.setAttribute("aria-label", "Copy download link")
      copyBtn.setAttribute("title", "Copy download link")
      copyBtn.append(createLucideIcon$1("copy"))
      copyBtn.addEventListener("click", async (event) => {
        event.preventDefault()
        event.stopPropagation()
        const currentHref = button.href || button.getAttribute("href")
        if (!currentHref) {
          return
        }
        const copied = await copyToClipboard(currentHref)
        if (copied) {
          showCopiedFeedback(copyBtn, {
            label: "Copy download link",
            copiedLabel: "Download link copied",
          })
        }
      })
      button.before(group)
      group.append(button, copyBtn)
      const mirrorPath =
        !bypass &&
        variant === "pixeldrain" &&
        getPixelDrainMirrorPath(button.href)
      if (mirrorPath) {
        void resolvePixelDrainMirror(mirrorPath).then((url) => {
          if (!url || !group.isConnected) {
            return
          }
          const mirror = document.createElement("a")
          mirror.href = url
          mirror.target = "_blank"
          mirror.rel = "noopener noreferrer"
          mirror.dataset.noSwup = ""
          mirror.dataset.userpatchPixelDrainBypass = "true"
          mirror.dataset.userpatchDirectMirror = "true"
          mirror.className = "btn"
          mirror.textContent = "PixelDrain Bypass"
          const staging = document.createDocumentFragment()
          staging.append(mirror)
          wrapDownloadButtons(staging, { guide: false })
          group.after(staging)
        })
      }
    }
    orderDownloadButtons(root)
    if (guide) {
      ensureMirrorGuide()
    }
  }

  // src/hubcloud/mirror-guide.js
  let supportsDisplayTransition
  const canTransitionDisplay = () => {
    if (supportsDisplayTransition !== undefined) {
      return supportsDisplayTransition
    }
    if (
      !document.body ||
      !window.CSS?.supports?.("transition-behavior", "allow-discrete")
    ) {
      return false
    }
    const probe = document.createElement("div")
    probe.style.cssText =
      "position: fixed; visibility: hidden; transition: display 1s allow-discrete !important; display: block;"
    document.body.append(probe)
    try {
      const displayBefore = getComputedStyle(probe).display
      probe.style.display = "none"
      const displayDuringTransition = getComputedStyle(probe).display
      supportsDisplayTransition =
        displayBefore === "block" && displayDuringTransition === "block"
    } catch {
      supportsDisplayTransition = false
    } finally {
      probe.remove()
    }
    return supportsDisplayTransition
  }
  const supportsDiscreteDialogExit = () => {
    return window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay()
  }
  const isDialogBackdropClick = (event, dialog) => {
    if (event.target !== dialog) {
      return false
    }
    const bounds = dialog.getBoundingClientRect()
    return (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
  }
  const openMirrorGuideDialog = () => {
    const dialog = document.getElementById(DIALOG_ID)
    if (dialog instanceof HTMLDialogElement) {
      if (dialog.open) {
        delete dialog.dataset.closing
        return
      }
      try {
        dialog.showModal()
      } catch {
        return
      }
    }
  }
  const closeMirrorGuideDialog = () => {
    const dialog = document.getElementById(DIALOG_ID)
    if (
      !(dialog instanceof HTMLDialogElement) ||
      !dialog.open ||
      dialog.dataset.closing !== undefined
    ) {
      return
    }
    if (supportsDiscreteDialogExit()) {
      dialog.close()
      return
    }
    dialog.dataset.closing = "true"
    let animations = []
    try {
      animations = dialog.getAnimations({ subtree: true })
    } catch {
      dialog.close()
      return
    }
    let timeoutId = 0
    const finishClose = () => {
      window.clearTimeout(timeoutId)
      if (dialog.open && dialog.dataset.closing !== undefined) {
        dialog.close()
      }
    }
    if (animations.length === 0) {
      finishClose()
      return
    }
    timeoutId = window.setTimeout(finishClose, 1e3)
    Promise.allSettled(animations.map((animation) => animation.finished)).then(
      finishClose
    )
  }
  const refreshId = "userpatch-refresh-mirrors"
  const refreshActions = new WeakMap()
  const ensureMirrorGuide = ({ hubCdn = false, onRefresh } = {}) => {
    if (
      !("HTMLDialogElement" in window) ||
      typeof window.HTMLDialogElement.prototype.showModal !== "function"
    ) {
      return
    }
    const allGroups = Array.from(
      document.querySelectorAll(`.${BUTTON_GROUP_CLASS}`)
    ).filter(
      (grp) =>
        !grp.closest(".loading, .d-none") &&
        grp.querySelector(`.${"userpatch-btn-main"}`)
    )
    const existingRow = document.getElementById(GUIDE_ROW_ID)
    if (allGroups.length === 0) {
      if (existingRow) {
        existingRow.remove()
      }
      return
    }
    const firstGroup = allGroups[0]
    let guideRow = existingRow
    if (!guideRow) {
      guideRow = document.createElement("div")
      guideRow.id = GUIDE_ROW_ID
      guideRow.className = "userpatch-guide-row"
    }
    let trigger = document.getElementById(TRIGGER_ID)
    if (!trigger) {
      trigger = document.createElement("button")
      trigger.id = TRIGGER_ID
      trigger.type = "button"
      trigger.className = "userpatch-mirror-guide-trigger"
      trigger.dataset.slot = "button"
      trigger.dataset.variant = "ghost"
      trigger.dataset.size = "icon"
      trigger.setAttribute("aria-haspopup", "dialog")
      trigger.setAttribute("aria-controls", DIALOG_ID)
      trigger.setAttribute("aria-label", "Server and mirror guide")
      trigger.setAttribute("title", "Server and mirror guide")
      const infoIcon = createLucideIcon$1("info")
      trigger.append(infoIcon)
      trigger.addEventListener("click", (event) => {
        event.preventDefault()
        openMirrorGuideDialog()
      })
    }
    if (trigger.parentElement !== guideRow) {
      guideRow.append(trigger)
    }
    if (!hubCdn && (onRefresh || isDownloadPage)) {
      let refresh = document.getElementById(refreshId)
      if (!refresh) {
        refresh = document.createElement("button")
        refresh.id = refreshId
        refresh.type = "button"
        refresh.className = "userpatch-mirror-guide-trigger"
        refresh.setAttribute("aria-label", "Refresh links")
        refresh.title = "Refresh links"
        refresh.append(createLucideIcon$1("refresh-cw"))
        refresh.addEventListener("click", async () => {
          const action = refreshActions.get(refresh)
          refresh.disabled = true
          refresh.setAttribute("aria-busy", "true")
          refresh.setAttribute("aria-label", "Refreshing links")
          refresh.replaceChildren(createSpinnerIcon())
          guideRow.setAttribute("aria-busy", "true")
          if (!action) {
            requestAnimationFrame(() =>
              requestAnimationFrame(() => location.reload())
            )
            return
          }
          try {
            await action()
          } finally {
            refresh.disabled = false
            refresh.removeAttribute("aria-busy")
            refresh.setAttribute("aria-label", "Refresh links")
            refresh.replaceChildren(createLucideIcon$1("refresh-cw"))
            guideRow.removeAttribute("aria-busy")
          }
        })
        guideRow.insertBefore(refresh, trigger)
      }
      if (onRefresh) {
        refreshActions.set(refresh, onRefresh)
      }
    }
    if (guideRow.nextElementSibling !== firstGroup) {
      firstGroup.before(guideRow)
    }
    if (!document.getElementById("userpatch-mirror-guide-dialog")) {
      const dialog = document.createElement("dialog")
      dialog.id = DIALOG_ID
      dialog.className = "userpatch-dialog"
      dialog.dataset.slot = "dialog-content"
      dialog.setAttribute("closedby", "any")
      dialog.setAttribute("aria-labelledby", "userpatch-dialog-title")
      dialog.setAttribute("aria-describedby", "userpatch-dialog-description")
      const header = document.createElement("div")
      header.className = "userpatch-dialog-header"
      const title = document.createElement("h2")
      title.id = "userpatch-dialog-title"
      title.className = "userpatch-dialog-title"
      title.tabIndex = -1
      title.autofocus = true
      title.textContent = "Server & Mirror Guide"
      const desc = document.createElement("p")
      desc.id = "userpatch-dialog-description"
      desc.className = "userpatch-dialog-description"
      desc.textContent = hubCdn
        ? "Speed and resume support for each download server."
        : "Speed, resume support, and bandwidth limits for each download mirror."
      const closeBtn = document.createElement("button")
      closeBtn.type = "button"
      closeBtn.className = "userpatch-dialog-close-btn"
      closeBtn.setAttribute("aria-label", "Close dialog")
      closeBtn.append(createLucideIcon$1("x"))
      closeBtn.addEventListener("click", closeMirrorGuideDialog)
      header.append(title, desc, closeBtn)
      const body = document.createElement("ul")
      body.className = "userpatch-dialog-body"
      const guides = [
        {
          badge: hubCdn ? "Cloudflare" : "FSL / FSL v2 / T3",
          variant: "fsl",
          icon: "arrow-down-to-line",
          heading: "Supports Resume",
          text: "Interrupted downloads can resume without restarting from the beginning.",
        },
        {
          badge: "10Gbps Server",
          variant: "10gbps",
          icon: "external-link",
          heading: "No Resume Support",
          text: "Opens a high-speed download page. Interrupted downloads cannot resume and must restart from the beginning.",
        },
        {
          badge: "PixelDrain",
          variant: "pixeldrain",
          icon: "external-link",
          heading: "6 GB Daily Bandwidth Limit for Free and Guest Users",
          text: "High-speed mirror, but download traffic is capped at 6 GB per day per IP address for free and guest users.",
        },
      ]
      for (const item of guides) {
        if (hubCdn && item.variant === "pixeldrain") {
          continue
        }
        const row = document.createElement("li")
        row.className = "userpatch-guide-item"
        const badge = document.createElement("div")
        const theme = MIRROR_THEMES[item.variant] || MIRROR_THEMES.default
        badge.className = "userpatch-guide-button"
        badge.dataset.mirrorType = item.variant
        badge.style.setProperty("--userpatch-btn-bg", theme.bg)
        badge.style.setProperty("--userpatch-btn-color", theme.color)
        const badgeIcon =
          item.icon === "telegram"
            ? createTelegramIcon()
            : createLucideIcon$1(item.icon)
        const badgeText = document.createElement("span")
        badgeText.textContent = item.badge
        badge.append(badgeIcon, badgeText)
        const heading = document.createElement("h3")
        heading.className = "userpatch-guide-heading"
        heading.textContent = item.heading
        const text = document.createElement("p")
        text.className = "userpatch-guide-text"
        text.textContent = item.text
        row.append(badge, heading, text)
        body.append(row)
      }
      dialog.append(header, body)
      if (!("closedBy" in window.HTMLDialogElement.prototype)) {
        let pressedOutside = false
        dialog.addEventListener("pointerdown", (event) => {
          pressedOutside = isDialogBackdropClick(event, dialog)
        })
        dialog.addEventListener("pointerup", (event) => {
          if (pressedOutside && isDialogBackdropClick(event, dialog)) {
            closeMirrorGuideDialog()
          }
          pressedOutside = false
        })
        dialog.addEventListener("pointercancel", () => {
          pressedOutside = false
        })
      }
      dialog.addEventListener("cancel", (event) => {
        if (supportsDiscreteDialogExit()) {
          return
        }
        event.preventDefault()
        closeMirrorGuideDialog()
      })
      dialog.addEventListener("close", () => {
        delete dialog.dataset.closing
      })
      document.body?.append(dialog)
    }
  }

  // src/shared/generated-page.js
  const getGeneratedPage = () => {
    if (isHubCloudGeneratedPage()) {
      return "HubCloud"
    }
    if (isHubCdnGeneratedPage() || getHubCdnUnavailableMessage()) {
      return "HubCDN"
    }
    return null
  }
  const isDownloadHref = (value) => {
    try {
      const url = new URL(value)
      return /^https?:$/.test(url.protocol) && url.href !== location.href
    } catch {
      return false
    }
  }
  const getGeneratedMirrorDetails = (href) => {
    try {
      const host = new URL(href).hostname.toLowerCase()
      if (host === "video-downloads.googleusercontent.com") {
        return {
          label: "10Gbps Server",
          variant: "10gbps",
        }
      }
      if (isCloudflareMirror(href)) {
        return {
          label: "Cloudflare Server",
          variant: "cloudflare",
        }
      }
    } catch {}
    return {
      label: "Download here",
      variant: "default",
    }
  }
  const normalizeGeneratedPage = () => {
    const root = document.documentElement
    root.classList.add("userpatch-generated-page")
    const unavailable = getHubCdnUnavailableMessage()
    if (unavailable) {
      if (!unavailable.closest(".userpatch-generated-error")) {
        const error = document.createElement("main")
        error.className = "userpatch-generated-error"
        error.setAttribute("role", "alert")
        unavailable.before(error)
        error.append(unavailable)
        unavailable.textContent = "File is deleted or unavailable."
        for (const node of document.body.childNodes) {
          if (
            node.nodeType === Node.TEXT_NODE &&
            /no URL found|failed to get data from gserver/i.test(
              node.textContent
            )
          ) {
            node.remove()
          }
        }
      }
      document.querySelector(".userpatch-generated-status")?.remove()
      return true
    }
    const container =
      document.querySelector("#download_container") ||
      document.querySelector("body > main")
    if (!container) {
      return false
    }
    let status = container.querySelector(".userpatch-generated-status")
    if (!status) {
      status = document.createElement("div")
      status.className = "userpatch-generated-status"
      const spinner = document.createElement("progress")
      spinner.className = "userpatch-loading-spinner"
      spinner.setAttribute("aria-label", "Preparing download link")
      status.append(spinner)
      container.prepend(status)
    }
    const button = container.querySelector("a#vd, a#downloadBtn")
    const parameter = new URLSearchParams(location.search).get("link")
    if (button && isDownloadHref(parameter)) {
      button.href = parameter
    }
    const ready = Boolean(button && isDownloadHref(button.getAttribute("href")))
    root.dataset.userpatchGeneratedReady = String(ready)
    status.hidden = ready
    if (!ready) {
      return false
    }
    if (!button.classList.contains("userpatch-btn-main")) {
      button.replaceChildren(document.createTextNode("Download here"))
      button.className = "btn"
      wrapDownloadButtons(container, {
        preserveIds: true,
        guide: false,
      })
    }
    const { label, variant } = getGeneratedMirrorDetails(button.href)
    const labelElement = button.querySelector(".userpatch-btn-label")
    if (labelElement && labelElement.textContent !== label) {
      labelElement.textContent = label
    }
    const group = button.closest(".userpatch-btn-group")
    if (group && group.dataset.mirrorType !== variant) {
      const theme = MIRROR_THEMES[variant]
      group.classList.replace(
        `userpatch-group-${group.dataset.mirrorType}`,
        `userpatch-group-${variant}`
      )
      button.classList.replace(
        `userpatch-mirror-${button.dataset.mirrorType}`,
        `userpatch-mirror-${variant}`
      )
      group.dataset.mirrorType = variant
      button.dataset.mirrorType = variant
      group.style.setProperty("--userpatch-btn-bg", theme.bg)
      group.style.setProperty("--userpatch-btn-color", theme.color)
    }
    ensureMirrorGuide({ hubCdn: getGeneratedPage() === "HubCDN" })
    return true
  }
  const GENERATED_PAGE_CSS = `
html.userpatch-generated-page body {
  display: block !important;
  min-block-size: 100dvh !important;
  background: var(--background) !important;
  color: var(--foreground) !important;
}
html.userpatch-generated-page body > main {
  display: block !important;
  min-block-size: 0 !important;
  width: 100% !important;
  max-width: 42rem !important;
  inline-size: 100% !important;
  max-inline-size: 42rem !important;
  box-sizing: border-box !important;
  margin: 0 auto !important;
  padding: 1rem calc(clamp(0.75rem, 3vw, 1.25rem) + 0.25rem) !important;
}
html.userpatch-generated-page #download_container,
html.userpatch-generated-page #download_container .container.main {
  display: block !important;
  min-block-size: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  inline-size: 100% !important;
  max-inline-size: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
}
html.userpatch-generated-page :is(.state, .vd) {
  /* A ready link can precede the source's hidden-class removal. Its absolute
     positioning otherwise sizes the button against the wider padding box. */
  position: static !important;
  width: 100% !important;
  inline-size: 100% !important;
  box-sizing: border-box !important;
  margin: 0 !important;
  padding: 0 !important;
  text-align: start !important;
  background: transparent !important;
  box-shadow: none !important;
  border: 0 !important;
  max-inline-size: 100% !important;
}
html.userpatch-generated-page :is(.state .title, .vd h2, #loadingState, .loading, .badge, .wave, footer, .vd > section, .state > center, br, .ads-core-ads) {
  display: none !important;
}
html.userpatch-generated-page[data-userpatch-generated-ready="false"] :is(.vd, #successState) {
  display: none !important;
}
html.userpatch-generated-page[data-userpatch-generated-ready="true"] :is(.vd, #successState) {
  display: block !important;
  /* The source's hidden state also uses opacity/visibility for its fake wait. */
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
  animation: none !important;
  transition: none !important;
  pointer-events: auto !important;
}
html.userpatch-generated-page .userpatch-generated-status:not([hidden]) {
  display: grid !important;
  place-items: center;
  min-block-size: 7rem;
}
html.userpatch-generated-page .userpatch-generated-status[hidden] {
  display: none !important;
}
/* Generator templates animate every circle as a preloader. Keep our icon
   geometry static without changing their actual loading indicator. */
html.userpatch-generated-page svg[data-userpatch-lucide-icon] circle {
  animation: none !important;
  transform: none !important;
  stroke-dasharray: none !important;
  stroke-dashoffset: 0 !important;
  stroke-width: inherit !important;
  will-change: auto !important;
}
html.userpatch-generated-page .userpatch-btn-group {
  margin-block: 0 !important;
}
html.userpatch-generated-page :is(.note, .note-text) {
  display: none !important;
}
`

  // src/hubcloud/action-buttons.js
  const normalizeActionButtons = (root = document) => {
    const loading = root.querySelector(".loading")
    if (loading) {
      loading.remove()
    }
    const vd = root.querySelector(".vd")
    if (vd) {
      vd.classList.remove("d-none")
      vd.style.setProperty("display", "flex", "important")
    }
    for (const copyBtn of root.querySelectorAll(
      `#button1 .${COPY_BUTTON_CLASS}, #download .${COPY_BUTTON_CLASS}, .userpatch-btn-group > #button1 ~ .${COPY_BUTTON_CLASS}, .userpatch-btn-group > #download ~ .${COPY_BUTTON_CLASS}`
    )) {
      copyBtn.remove()
    }
    for (const group of root.querySelectorAll(
      `.${BUTTON_GROUP_CLASS}:has(#button1), .${BUTTON_GROUP_CLASS}:has(#download)`
    )) {
      const actionBtn = group.querySelector("#button1, #download")
      if (actionBtn) {
        group.before(actionBtn)
      }
      group.remove()
    }
    const actionBtns = root.querySelectorAll(
      `#download, a#download, button#download, #button1, a#button1, button#button1, .${DIRECT_DOWNLOAD_BUTTON_CLASS}`
    )
    for (const btn of actionBtns) {
      if (
        btn.dataset.userpatchInlineLinks ||
        btn.dataset.userpatchLoading === "true"
      ) {
        continue
      }
      if (!btn.querySelector('[data-userpatch-lucide-icon="sparkles"]')) {
        const oldIcons = btn.querySelectorAll("i, svg")
        for (const icon of oldIcons) {
          icon.remove()
        }
        btn.prepend(createLucideIcon$1("sparkles"))
      }
      btn.dataset.slot = "button"
      for (const node of btn.childNodes) {
        if (
          node.nodeType === Node.TEXT_NODE &&
          /generate\s+(direct\s+)?download\s+link/i.test(node.textContent || "")
        ) {
          node.textContent = "Show links"
        } else if (
          node.nodeType === Node.ELEMENT_NODE &&
          node.tagName !== "svg" &&
          /generate\s+(direct\s+)?download\s+link/i.test(node.textContent || "")
        ) {
          node.textContent = "Show links"
        }
      }
      if (!btn.dataset.userpatchLoadingBound) {
        btn.dataset.userpatchLoadingBound = "true"
        btn.addEventListener("click", () => {
          btn.dataset.userpatchLoading = "true"
          btn.setAttribute("aria-busy", "true")
          btn.setAttribute("aria-disabled", "true")
          const oldIcon = btn.querySelector("[data-userpatch-lucide-icon]")
          const spinner = createSpinnerIcon()
          if (oldIcon) {
            oldIcon.replaceWith(spinner)
          } else {
            btn.prepend(spinner)
          }
        })
      }
    }
  }
  const isCopyLinkControl = (button) => {
    const label = (button?.textContent || "").trim().toLowerCase()
    const handler = button?.getAttribute("onclick") || ""
    return (
      /\bcopy(?:\s+share)?\s+link\b/.test(label) ||
      /copy_link\s*\(/i.test(handler)
    )
  }
  const getGeneratedDirectDownloadButton = (root) => {
    for (const link of root.querySelectorAll("a[href]")) {
      if (link.classList.contains("userpatch-direct-download-btn")) {
        return link
      }
      const label = (link.textContent || "").replaceAll(/\s+/g, " ").trim()
      if (!/generate\s+(direct\s+)?download\s+link/i.test(label)) {
        continue
      }
      if (isHubCloudDownloadUrl(link.href)) {
        return link
      }
    }
    return null
  }
  const moveDownloadAction = (button, container) => {
    const oldVd = button.closest(".vd")
    const oldCenter = button.closest("center")
    container.append(button)
    if (oldCenter && oldCenter !== container && !oldCenter.textContent.trim()) {
      oldCenter.remove()
    }
    if (oldVd && oldVd !== container && !oldVd.textContent.trim()) {
      oldVd.remove()
    }
  }

  // src/hubcloud/share.js
  const createShareButton = (id = "userpatch-share-btn") => {
    const shareBtn = document.createElement("button")
    shareBtn.id = id
    shareBtn.type = "button"
    shareBtn.className = "userpatch-share-btn"
    shareBtn.dataset.slot = "button"
    shareBtn.dataset.variant = "ghost"
    shareBtn.dataset.size = "sm"
    shareBtn.setAttribute("aria-label", "Share link")
    shareBtn.setAttribute("title", "Share link")
    const icon = createLucideIcon$1("share-2")
    const text = document.createElement("span")
    text.textContent = "Share Link"
    shareBtn.append(icon, text)
    shareBtn.addEventListener("click", async (event) => {
      event.preventDefault()
      const input = document.getElementById("ilink")
      const inputUrl =
        shareBtn.id === "userpatch-pack-share-btn" ? "" : input?.value?.trim()
      const shareUrl =
        shareBtn.dataset.userpatchShareUrl || inputUrl || location.href
      if (navigator.share) {
        try {
          await navigator.share({ url: shareUrl })
          return
        } catch (err) {
          if (err && err.name === "AbortError") {
            return
          }
        }
      }
      const copied = await copyToClipboard(shareUrl)
      if (copied) {
        showCopiedFeedback(shareBtn, {
          label: "Share link",
          copiedLabel: "Share link copied",
          icon: "share-2",
          text: "Share Link",
          copiedText: "Share Link Copied",
        })
      }
    })
    return shareBtn
  }

  // src/hubcloud/file-details.js
  const FILENAME_DELIMITER_PATTERN = /([._/-]+)/
  const createFilenameFragment = (name = "") => {
    const fragment = document.createDocumentFragment()
    const parts = name.split(FILENAME_DELIMITER_PATTERN)
    for (const part of parts) {
      if (!part) {
        continue
      }
      fragment.append(document.createTextNode(part))
      if (/^[._/-]+$/.test(part)) {
        fragment.append(document.createElement("wbr"))
      }
    }
    return fragment
  }
  const applyFilenameBreaks = (element) => {
    if (!element || element.dataset.userpatchWbr === "true") {
      return
    }
    const name = element.textContent.trim()
    if (!name) {
      return
    }
    element.dataset.userpatchWbr = "true"
    element.replaceChildren(createFilenameFragment(name))
  }
  const normalizeFileDetails = (root = document) => {
    const card = root.querySelector("#section2 .card, .main > .card")
    if (!card || card.dataset.userpatchNormalized === "true") {
      const fileInfo = root.querySelector(".userpatch-file-info")
      if (fileInfo) {
        applyFilenameBreaks(fileInfo.querySelector(".userpatch-file-title"))
      }
      const generatedDownloadBtn = getGeneratedDirectDownloadButton(root)
      if (
        fileInfo &&
        generatedDownloadBtn &&
        !fileInfo.contains(generatedDownloadBtn)
      ) {
        generatedDownloadBtn.classList.add(DIRECT_DOWNLOAD_BUTTON_CLASS)
        normalizeActionButtons(root)
        moveDownloadAction(generatedDownloadBtn, fileInfo)
      }
      return
    }
    const header = card.querySelector(".card-header")
    const filename = header?.textContent?.trim()
    if (!filename) {
      return
    }
    let fileSize = ""
    let shareDate = ""
    for (const item of card.querySelectorAll(".list-group-item")) {
      const text = item.textContent.toLowerCase()
      if (text.includes("size")) {
        fileSize =
          item.querySelector("i")?.textContent?.trim() ||
          item.textContent.replace(/file\s*size/i, "").trim()
      } else if (text.includes("date")) {
        shareDate =
          item.querySelector("i")?.textContent?.trim() ||
          item.textContent.replace(/share\s*date/i, "").trim()
      }
    }
    const container = document.createElement("div")
    container.className = "userpatch-file-info"
    container.dataset.userpatchNormalized = "true"
    const titleEl = document.createElement("div")
    titleEl.className = "userpatch-file-title"
    titleEl.textContent = filename
    applyFilenameBreaks(titleEl)
    const metaContainer = document.createElement("div")
    metaContainer.className = "userpatch-file-meta"
    if (fileSize) {
      const sizeItem = document.createElement("div")
      sizeItem.className = "userpatch-meta-item"
      const sizeValue = document.createElement("span")
      sizeValue.id = "size"
      sizeValue.textContent = fileSize
      sizeItem.append(createLucideIcon$1("hard-drive"), sizeValue)
      metaContainer.append(sizeItem)
    }
    if (shareDate) {
      const dateItem = document.createElement("div")
      dateItem.className = "userpatch-meta-item"
      const dateValue = document.createElement("span")
      dateValue.textContent = shareDate
      dateItem.append(createLucideIcon$1("rss"), dateValue)
      metaContainer.append(dateItem)
    }
    const shareBtn = createShareButton()
    shareBtn.classList.add("userpatch-meta-item")
    shareBtn.dataset.userpatchShareUrl =
      root.querySelector("#ilink")?.value?.trim() || ""
    metaContainer.append(shareBtn)
    container.append(titleEl, metaContainer)
    const generatedDownloadBtn = getGeneratedDirectDownloadButton(root)
    const fallbackButton1 = Array.from(root.querySelectorAll("#button1")).find(
      (button) =>
        !button.closest(".nav-tabs, .tab-content") && !isCopyLinkControl(button)
    )
    const downloadBtn =
      card.querySelector("#download") ||
      card.parentElement?.querySelector("#download") ||
      root.querySelector("#download") ||
      generatedDownloadBtn ||
      fallbackButton1
    if (downloadBtn) {
      if (downloadBtn === generatedDownloadBtn) {
        downloadBtn.classList.add(DIRECT_DOWNLOAD_BUTTON_CLASS)
      }
      normalizeActionButtons(document)
      moveDownloadAction(downloadBtn, container)
    }
    card.replaceWith(container)
  }

  // src/hubcloud/pack-page.js
  const isHubCloudPackPage = (root = document) => {
    const header = root.querySelector(".pack-header")
    return Boolean(
      header?.querySelector(".pack-name, #packName") &&
      header.querySelector(".pack-meta #totalSize") &&
      root.querySelector(".file-list, #fileList")
    )
  }
  const normalizePackPage = (root = document) => {
    const packHeader = root.querySelector(".pack-header")
    const packMeta = packHeader?.querySelector(".pack-meta")
    const packNameEl = packHeader?.querySelector(".pack-name, #packName")
    const totalSizeEl = root.querySelector("#totalSize")
    const fileList = root.querySelector(".file-list, #fileList")
    if (packHeader) {
      delete packHeader.dataset.slot
    }
    for (const divider of root.querySelectorAll("hr.userpatch-pack-divider")) {
      divider.remove()
    }
    applyFilenameBreaks(packNameEl)
    if (packMeta) {
      for (const item of packMeta.querySelectorAll(".pack-meta-item")) {
        if (item.querySelector("#fileCount")) {
          item.style.setProperty("display", "none", "important")
        }
      }
      if (totalSizeEl) {
        const sizeItem = totalSizeEl.closest(".pack-meta-item")
        if (sizeItem) {
          const oldSvg = sizeItem.querySelector(
            "svg:not([data-userpatch-lucide-icon])"
          )
          if (oldSvg) {
            oldSvg.replaceWith(createLucideIcon$1("hard-drive"))
          }
        }
      }
      let shareBtn = packMeta.querySelector("#userpatch-pack-share-btn")
      if (!shareBtn) {
        shareBtn = createShareButton("userpatch-pack-share-btn")
        shareBtn.dataset.userpatchShareUrl = ""
        packMeta.append(shareBtn)
      }
    }
    if (fileList) {
      delete fileList.dataset.slot
      const items = fileList.querySelectorAll(
        ".file-item:not([data-userpatch-normalized='true'])"
      )
      for (const item of items) {
        delete item.dataset.slot
        const fileTitleCode = item.querySelector(".file-title code")
        const fileTitleEl = item.querySelector(".file-title")
        const targetTitle = fileTitleCode || fileTitleEl
        applyFilenameBreaks(targetTitle)
        const iconContainer = item.querySelector(".file-icon")
        if (iconContainer) {
          iconContainer.remove()
        }
        let videoUrl = item.dataset.userpatchVideoUrl
        if (!videoUrl) {
          const originalLink = item.querySelector("a.file-link, a")
          const onclickAttr = item.getAttribute("onclick") || ""
          const match = onclickAttr.match(/window\.open\('([^']+)'/i)
          if (match && match[1]) {
            videoUrl = match[1]
          } else if (originalLink?.href) {
            videoUrl = originalLink.href
          }
          if (videoUrl) {
            item.dataset.userpatchVideoUrl = videoUrl
          }
        }
        if (videoUrl) {
          try {
            const parsedUrl = new URL(videoUrl, location.href)
            videoUrl = /^https?:$/.test(parsedUrl.protocol)
              ? parsedUrl.href
              : ""
          } catch {
            videoUrl = ""
          }
        }
        if (videoUrl) {
          item.dataset.userpatchVideoUrl = videoUrl
        } else {
          delete item.dataset.userpatchVideoUrl
        }
        const oldFileLink = item.querySelector("a.file-link")
        if (oldFileLink) {
          oldFileLink.style.setProperty("display", "none", "important")
        }
        const filename = item.querySelector(".file-title")?.textContent.trim()
        const openLabel = filename ? `Open ${filename}` : "Open video link"
        const copyLabel = filename
          ? `Copy link for ${filename}`
          : "Copy video link"
        const copiedLabel = filename
          ? `Link copied for ${filename}`
          : "Video link copied"
        let openLink = item.querySelector(".userpatch-pack-open-link")
        if (videoUrl) {
          if (!openLink) {
            openLink = document.createElement("a")
            openLink.className = "userpatch-pack-open-link"
            openLink.target = "_blank"
            openLink.rel = "noopener noreferrer"
            const accessibleName = document.createElement("span")
            accessibleName.className = "userpatch-sr-only"
            openLink.append(accessibleName)
            item.append(openLink)
          }
          let accessibleName = openLink.querySelector(".userpatch-sr-only")
          if (!accessibleName) {
            accessibleName = document.createElement("span")
            accessibleName.className = "userpatch-sr-only"
            openLink.append(accessibleName)
          }
          openLink.href = videoUrl
          openLink.target = "_blank"
          openLink.rel = "noopener noreferrer"
          openLink.setAttribute("aria-label", openLabel)
          accessibleName.textContent = openLabel
          item.removeAttribute("onclick")
        } else {
          openLink?.remove()
        }
        let copyBtn = item.querySelector(".userpatch-pack-copy-btn")
        if (!copyBtn) {
          copyBtn = document.createElement("button")
          copyBtn.type = "button"
          copyBtn.className = "userpatch-pack-copy-btn"
          copyBtn.setAttribute("aria-label", copyLabel)
          copyBtn.setAttribute("title", copyLabel)
          copyBtn.append(createLucideIcon$1("copy"))
          copyBtn.addEventListener("click", async (event) => {
            event.preventDefault()
            event.stopPropagation()
            const url = item.dataset.userpatchVideoUrl
            if (!url) {
              return
            }
            const success = await copyToClipboard(url)
            if (success) {
              showCopiedFeedback(copyBtn, {
                label: copyBtn.dataset.userpatchCopyLabel,
                copiedLabel: copyBtn.dataset.userpatchCopiedLabel,
              })
            }
          })
          item.append(copyBtn)
        }
        copyBtn.dataset.userpatchCopyLabel = copyLabel
        copyBtn.dataset.userpatchCopiedLabel = copiedLabel
        if (!copyBtn.classList.contains("userpatch-copied")) {
          copyBtn.setAttribute("aria-label", copyLabel)
          copyBtn.setAttribute("title", copyLabel)
        }
        if (videoUrl) {
          item.dataset.userpatchNormalized = "true"
        }
      }
    }
  }

  // src/hubcloud/detect.js
  const isCloudflareChallenge = () => {
    try {
      return (
        location.pathname.startsWith("/cdn-cgi/challenge-platform/") ||
        /^(Just a moment|Attention Required|Checking your browser)/i.test(
          document.title || ""
        ) ||
        Boolean(
          document.querySelector(
            "#challenge-form, #challenge-running, #cf-challenge-running"
          )
        )
      )
    } catch {
      return true
    }
  }
  const isDirectFileLink = (url) => {
    try {
      const parsed = new URL(url)
      const host = parsed.hostname.toLowerCase()
      if (
        /(^|\.)r2\.dev$/.test(host) ||
        /(^|\.)cloudflarestorage\.com$/.test(host)
      ) {
        return true
      }
      return /\.(mkv|mp4|avi|mov|webm|ts|m2ts|zip|rar|7z|iso|mp3|flac)(\?|#|$)/i.test(
        parsed.pathname
      )
    } catch {
      return false
    }
  }
  const isHubCloudDownloadUrl = (value) => {
    try {
      const url = new URL(value, location.href)
      return (
        /^https?:$/.test(url.protocol) &&
        url.pathname === "/hubcloud.php" &&
        /^(hubcloud|hubvid)$/.test(url.searchParams.get("host")) &&
        /^[a-z0-9_]+$/i.test(url.searchParams.get("id") || "") &&
        Boolean(url.searchParams.get("token")?.trim())
      )
    } catch {
      return false
    }
  }
  const isDownloadPage = (() => {
    try {
      const url = new URL(
        performance.getEntriesByType("navigation")[0]?.name || location.href
      )
      return url.origin === location.origin && isHubCloudDownloadUrl(url.href)
    } catch {
      return false
    }
  })()
  const hasHubCloudDomSignatures = (root = document) => {
    if (getGeneratedPage() || isHubCloudPackPage(root)) {
      return true
    }
    const card = root.querySelector("#section2 .card, .main > .card")
    const hasFileDetails = Boolean(
      card?.querySelector(".card-header") &&
      card.querySelector(".list-group-item")
    )
    return Boolean(
      hasFileDetails &&
      (isDownloadPage || getGeneratedDirectDownloadButton(root))
    )
  }

  // src/hubcloud/recover-url.js
  const isHubCloudRecoveryUrl = (url) =>
    Boolean(
      url &&
      /^(?:www\.)?hubcloud\.[a-z]+$/i.test(url.hostname) &&
      url.pathname === "/drive/search-recover.php" &&
      url.searchParams.get("from_ac") &&
      url.searchParams.get("q")
    )

  // src/shared/fetch-mirrors.js
  const isHubCloudShare = (url) =>
    Boolean(
      url &&
      /^(?:www\.)?hubcloud\.[a-z]+$/i.test(url.hostname) &&
      /^\/drive\/[a-z0-9]{15}\/?$/i.test(url.pathname)
    )
  const isRelay = (url) =>
    /^greenmotors\.[a-z]+$/.test(url.hostname) && url.searchParams.has("id")
  const isArchive = (url) =>
    /^(?:www\.)?hblinks\.[a-z]+$/.test(url.hostname) &&
    /^\/archives\/\d+\/?$/.test(url.pathname)
  const isDrivePack = (url) =>
    /^hubdrive\.[a-z]+$/.test(url.hostname) &&
    /^\/packs\/[a-z0-9]+\/?$/i.test(url.pathname)
  const isHubCdn = (url) => /^(?:www\.)?hubcdn\.[a-z]+$/.test(url.hostname)
  const isHubCdnShare = (url) =>
    isHubCdn(url) && /^\/file\/[a-z0-9_-]+\/?$/i.test(url.pathname)
  const isHubCdnWrapper = (url) =>
    isHubCdn(url) &&
    /^\/dl\/?$/.test(url.pathname) &&
    url.searchParams.has("link")
  const httpsUrl = (value, base) => {
    try {
      const url = new URL(value, base)
      return url.protocol === "https:" &&
        !url.username &&
        !url.password &&
        !url.port
        ? url
        : null
    } catch {
      return null
    }
  }
  const providerUrl = (value, base) => {
    const url = httpsUrl(value, base)
    if (!url || isDirectFileLink(url.href)) {
      return null
    }
    return canonicalShareUrl(url.href) ||
      isRelay(url) ||
      isArchive(url) ||
      isHubCloudRecoveryUrl(url) ||
      isHubCdnShare(url) ||
      isHubCdnWrapper(url) ||
      (isHubCloudDownloadUrl(url.href) &&
        (url.hostname === "gamerxyt.com" ||
          /^hubcloud\.([a-z]+)$/.test(url.hostname)))
      ? url
      : null
  }
  const canonicalShareUrl = (value, base) => {
    const share = httpsUrl(value, base)
    if (!share) {
      return null
    }
    if (isHubCloudShare(share)) {
      return share
    }
    if (
      /^hubdrive\.[a-z]+$/.test(share.hostname) &&
      (/^\/file\/\d+\/?$/.test(share.pathname) || isDrivePack(share))
    ) {
      share.hostname = "hubdrive.bar"
      return share
    }
    return null
  }
  const getRelayShareUrl = ({ root, url }) => {
    if (!isRelay(url)) {
      return null
    }
    for (const script of root.querySelectorAll("script:not([src])")) {
      const payload = script.textContent.match(
        /\bs\(\s*['"]o['"]\s*,\s*['"]([A-Za-z0-9+/=]+)['"]/
      )?.[1]
      if (!payload) {
        continue
      }
      try {
        const decoded = atob(atob(payload)).replaceAll(/[a-z]/gi, (char) => {
          const start = char <= "Z" ? 65 : 97
          return String.fromCharCode(
            start + ((char.charCodeAt(0) - start + 13) % 26)
          )
        })
        const target = httpsUrl(atob(JSON.parse(atob(decoded)).o))
        const share =
          target && (isArchive(target) ? target : providerUrl(target))
        if (share && !isRelay(share)) {
          return share
        }
      } catch {}
    }
    return null
  }
  const getReleaseProvider = (href, label) => {
    const url = providerUrl(href)
    if (!url) {
      return null
    }
    if (isHubCdnShare(url) || isHubCdnWrapper(url)) {
      return "HubCDN"
    }
    if (isArchive(url)) {
      return "HUBLinks"
    }
    if (isHubCloudRecoveryUrl(url)) {
      return "HubCloud"
    }
    if (isRelay(url)) {
      return ["HubCloud", "HubDrive"].includes(label) ? label : "Source"
    }
    const share = canonicalShareUrl(url.href)
    if (!share) {
      return null
    }
    return share.hostname === "hubdrive.bar" ? "HubDrive" : "HubCloud"
  }
  const getHubCdnWrapper = ({ root, url }) => {
    if (isHubCdnWrapper(url)) {
      return url
    }
    if (!isHubCdnShare(url)) {
      return null
    }
    for (const script of root.querySelectorAll("script:not([src])")) {
      const redirect = httpsUrl(
        script.textContent.match(/\bvar\s+reurl\s*=\s*["']([^"']+)["']/)?.[1]
      )
      if (!redirect) {
        continue
      }
      try {
        const wrapped = isHubCdnWrapper(redirect)
          ? redirect
          : httpsUrl(atob(redirect.searchParams.get("r") || ""))
        if (wrapped && isHubCdnWrapper(wrapped)) {
          return wrapped
        }
      } catch {}
    }
    return null
  }
  const readProviderPage = async (url, streamHandoff = false, json = false) => {
    if (!url || typeof GM_xmlhttpRequest !== "function") {
      return null
    }
    return await new Promise((resolve) => {
      const maxBytes = 768 * 1024
      const request = GM_xmlhttpRequest({
        method: "GET",
        url: url.href,
        anonymous: true,
        timeout: 6500,
        responseType: "text",
        headers: { Accept: json ? "application/json" : "text/html" },
        onprogress: ({ loaded }) => {
          if (loaded > maxBytes) {
            resolve(null)
            request.abort()
          }
        },
        onload: (response) => {
          const finalUrl = streamHandoff
            ? httpsUrl(response.finalUrl || url.href)
            : providerUrl(response.finalUrl || url.href)
          if (
            !finalUrl ||
            response.status !== 200 ||
            !(
              json
                ? /^content-type:\s*application\/json\b/im
                : /^content-type:\s*(?:text\/html|application\/xhtml\+xml)\b/im
            ).test(response.responseHeaders || "") ||
            typeof response.responseText !== "string" ||
            response.responseText.length > maxBytes
          ) {
            resolve(null)
            return
          }
          if (json) {
            try {
              resolve(JSON.parse(response.responseText))
            } catch {
              resolve(null)
            }
            return
          }
          const template = document.createElement("template")
          template.innerHTML = response.responseText
          const root = template.content
          const title = root.querySelector("title")?.textContent || ""
          if (
            /just a moment|attention required|mediator page|checking your browser/i.test(
              title
            ) ||
            root.querySelector(
              "#challenge-form, #challenge-running, #cf-challenge-running"
            )
          ) {
            resolve({ requiresBrowser: true })
            return
          }
          resolve({
            root,
            url: finalUrl,
          })
        },
        onerror: () => resolve(null),
        onabort: () => resolve(null),
        ontimeout: () => resolve(null),
      })
    }).catch(() => null)
  }
  const resolveProviderShare = async (href, provider) => {
    if (provider === "Source" || provider === "HUBLinks") {
      return providerUrl(href)
    }
    if (provider === "HubCDN") {
      const url = providerUrl(href)
      if (url && (isHubCdnShare(url) || isHubCdnWrapper(url))) {
        return url
      }
      return null
    }
    if (provider === "HubCloud" && isHubCloudRecoveryUrl(providerUrl(href))) {
      return providerUrl(href)
    }
    const matchesProvider = (share) =>
      provider === "HubCloud"
        ? isHubCloudShare(share)
        : share?.hostname === "hubdrive.bar"
    const direct = canonicalShareUrl(href)
    if (matchesProvider(direct)) {
      return direct
    }
    const page = await readProviderPage(direct || providerUrl(href))
    if (!page?.root) {
      return null
    }
    const share = getRelayShareUrl(page) || page.url
    if (provider === "HubCloud" && isHubCloudRecoveryUrl(share)) {
      return share
    }
    const canonical = canonicalShareUrl(share.href)
    if (matchesProvider(canonical)) {
      return canonical
    }
    const targetPage =
      share.href !== page.url.href ? await readProviderPage(share) : page
    for (const anchor of targetPage?.root?.querySelectorAll("a[href]") || []) {
      const linkedShare = canonicalShareUrl(
        anchor.getAttribute("href"),
        targetPage.url.href
      )
      if (matchesProvider(linkedShare)) {
        return linkedShare
      }
    }
    return null
  }
  const resolvePlayableMirror = async (mirror) => {
    if (mirror.variant !== "10gbps") {
      return mirror
    }
    const wrapper = httpsUrl(mirror.url)
    if (
      !wrapper ||
      !wrapper.searchParams.get("id") ||
      isDirectFileLink(wrapper.href)
    ) {
      return mirror
    }
    const page = await readProviderPage(wrapper, true)
    if (
      !page?.root?.querySelector("main #loadingState.state") ||
      !/hubcloud/i.test(
        page.root.querySelector("header .logo-text")?.textContent || ""
      ) ||
      !page.root.querySelector("a#vd, a#downloadBtn")
    ) {
      return mirror
    }
    const playable = httpsUrl(page.url.searchParams.get("link"))
    return playable &&
      playable.href !== page.url.href &&
      playable.href !== wrapper.href
      ? {
          ...mirror,
          url: playable.href,
          playable: true,
        }
      : mirror
  }
  const getMirrors = (page, requestedDownload = false) => {
    const { root, url } = page
    const card = root.querySelector("#section2 .card, .main > .card")
    if (
      !card?.querySelector(".card-header") ||
      !card.querySelector(".list-group-item") ||
      !(
        requestedDownload ||
        /^(?:hubcloud)\./i.test(url.hostname) ||
        isHubCloudDownloadUrl(url.href)
      )
    ) {
      return []
    }
    const shareControls = root
      .querySelector("input#ilink[readonly]")
      ?.closest(".input-group")
    const mirrors = new Map()
    for (const link of root.querySelectorAll(
      "a.btn[href], a[id^=pxl][href], a:is(#fsl, #fsl2, #s3, #tgbtn)[href]"
    )) {
      const mirror = httpsUrl(link.getAttribute("href"), url.href)
      const label = cleanMirrorLabel(link.textContent)
      const variant = getButtonVariant(link)
      const isUnrecognizedServer =
        shareControls &&
        link.parentElement === shareControls.parentElement &&
        Boolean(
          shareControls.compareDocumentPosition(link) &
          Node.DOCUMENT_POSITION_FOLLOWING
        ) &&
        (/^\s*download\b/i.test(link.textContent) ||
          link.querySelector(".fa-file-download, .fa-download"))
      if (
        mirror &&
        label &&
        !isWatchOnlineButton(link) &&
        (variant !== "default" ||
          isDirectFileLink(mirror.href) ||
          isUnrecognizedServer) &&
        !mirrors.has(mirror.href)
      ) {
        mirrors.set(mirror.href, {
          url: mirror.href,
          label,
          id: link.id,
          variant,
        })
      }
    }
    return [...mirrors.values()]
  }
  const getPackEntries = ({ root, url }) => {
    if (!isDrivePack(url)) {
      return []
    }
    const entries = []
    for (const row of root.querySelectorAll(
      ".pack-clean-list .pack-clean-file"
    )) {
      const file = httpsUrl(
        row.querySelector("a.pack-clean-link")?.getAttribute("href"),
        url.href
      )
      const title = row.querySelector(".pack-clean-title")?.textContent.trim()
      const size = row.querySelector(".pack-clean-size")?.textContent.trim()
      if (
        title &&
        file?.origin === url.origin &&
        /^\/file\/\d+\/?$/.test(file.pathname)
      ) {
        entries.push({
          url: file.href,
          label: size ? `${title} (${size})` : title,
          id: "",
          variant: "default",
          provider: "HubDrive",
        })
      }
    }
    return entries
  }
  const getArchiveSources = ({ root, url }) => {
    const sources = new Map()
    for (const link of root.querySelectorAll(
      "main article.post .entry-content a[href]"
    )) {
      const href = httpsUrl(link.getAttribute("href"), url.href)?.href
      const provider = getReleaseProvider(href)
      if (["HubCloud", "HubDrive", "HubCDN"].includes(provider)) {
        if (sources.has(provider) && sources.get(provider).href !== href) {
          return null
        }
        sources.set(provider, { href })
      }
    }
    return sources
  }
  const getRecoveryEntries = async ({ root, url }) => {
    const script = [...root.querySelectorAll("script:not([src])")].find(
      (node) => node.textContent.includes("const Q_INITIAL")
    )
    const literal = script?.textContent.match(
      /\bconst Q_INITIAL\s*=\s*("(?:[^"\\]|\\.)*");/
    )?.[1]
    if (!literal) {
      return []
    }
    let query
    try {
      query = JSON.parse(literal)
    } catch {
      return []
    }
    if (!query) {
      return []
    }
    const readPage = (page) => {
      const request = new URL(url)
      request.search = new URLSearchParams({
        api: "search",
        q: query,
        page: String(page),
        from_ac: url.searchParams.get("from_ac"),
      })
      return readProviderPage(request, false, true)
    }
    const first = await readPage(1)
    if (!Array.isArray(first?.hits)) {
      return []
    }
    const exact = query.match(
      /^(.*?)\bS(\d{1,2})[ ._-]*Episode[ ._-]*(\d{1,3})\b/i
    )
    const quality = query
      .match(/\b(?:480p|720p|1080p|2160p|4k)\b/i)?.[0]
      .toLowerCase()
    const normalizeTitle = (value) =>
      value
        .toLowerCase()
        .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
        .trim()
    const matches = (label) => {
      if (!exact) {
        return true
      }
      const episode = label.match(
        /^(.*?)\bS(\d{1,2})[ ._-]*E(?:p(?:isode)?)?[ ._-]*(\d{1,3})\b(?![ ._-]*[-–][ ._-]*\d)/i
      )
      return (
        episode &&
        Number(episode[2]) === Number(exact[2]) &&
        Number(episode[3]) === Number(exact[3]) &&
        normalizeTitle(episode[1]).endsWith(normalizeTitle(exact[1])) &&
        (!quality || label.toLowerCase().includes(quality))
      )
    }
    const toEntries = (hits) =>
      hits.flatMap((hit) => {
        const share = providerUrl(hit?.url)
        const label = typeof hit?.file_name === "string" && hit.file_name.trim()
        return label && share && isHubCloudShare(share) && matches(label)
          ? [
              {
                url: share.href,
                label,
                id: "",
                variant: "default",
                provider: "HubCloud",
              },
            ]
          : []
      })
    const entries = toEntries(first.hits.slice(0, 20))
    if (!exact || entries.length || !(first.per_page > 0)) {
      return entries
    }
    const additional = Math.min(4, Math.ceil(first.found / first.per_page) - 1)
    const pages = await Promise.all(
      Array.from({ length: additional }, (_, index) => readPage(index + 2))
    )
    return toEntries(
      pages.flatMap((page) =>
        Array.isArray(page?.hits) ? page.hits.slice(0, 20) : []
      )
    )
  }
  const fetchReleaseMirrors = async (providers) => {
    const visited = new Set()
    let requiresBrowser = false
    const readChain = async (url, remaining) => {
      if (!url || !remaining || visited.has(url.href)) {
        return null
      }
      visited.add(url.href)
      let page = await readProviderPage(url)
      const canonical = canonicalShareUrl(url.href)
      if (
        !page?.requiresBrowser &&
        !page?.root &&
        canonical &&
        canonical.href !== url.href
      ) {
        if (visited.has(canonical.href)) {
          return null
        }
        visited.add(canonical.href)
        page = await readProviderPage(canonical)
      }
      if (!page) {
        return null
      }
      if (page.requiresBrowser) {
        requiresBrowser = true
        return null
      }
      const share = getRelayShareUrl(page)
      if (share) {
        return readChain(share, remaining - 1)
      }
      if (isArchive(page.url)) {
        const sources = getArchiveSources(page)
        const mirrors = sources?.size ? await resolveSources(sources) : []
        return mirrors.length ? mirrors : null
      }
      if (isHubCloudRecoveryUrl(page.url)) {
        const entries = await getRecoveryEntries(page)
        if (entries.length === 1) {
          return (
            (await readChain(providerUrl(entries[0].url), remaining - 1)) ||
            entries
          )
        }
        return entries.length ? entries : null
      }
      const entries = getPackEntries(page)
      if (entries.length) {
        return entries
      }
      const mirrors = getMirrors(page)
      if (mirrors.length) {
        return mirrors
      }
      const handoff = [...page.root.querySelectorAll("a[href]")].find(
        (link) => {
          const candidate = providerUrl(
            link.getAttribute("href"),
            page.url.href
          )
          return (
            candidate &&
            !visited.has(candidate.href) &&
            ((isHubCloudDownloadUrl(candidate.href) &&
              (candidate.hostname === page.url.hostname ||
                candidate.hostname === "gamerxyt.com") &&
              /generate\s+(?:direct\s+)?download\s+link/i.test(
                link.textContent
              )) ||
              isHubCloudShare(candidate))
          )
        }
      )
      if (!handoff) {
        return null
      }
      return readChain(
        providerUrl(handoff.getAttribute("href"), page.url.href),
        remaining - 1
      )
    }
    const readShare = async (href) =>
      (await readChain(providerUrl(href), 4)) ||
      readChain(canonicalShareUrl(href), 4)
    const resolveCloud = async (sources) =>
      (await readShare(
        sources.get("Source")?.href || sources.get("HUBLinks")?.href
      )) ||
      (await readShare(sources.get("HubCloud")?.href)) ||
      (await readShare(sources.get("HubDrive")?.href)) ||
      []
    const resolveCdn = async (href) => {
      const url = providerUrl(href)
      if (!url) {
        return null
      }
      const page = isHubCdnWrapper(url) ? { url } : await readProviderPage(url)
      requiresBrowser ||= Boolean(page?.requiresBrowser)
      const wrapper = page && !page.requiresBrowser && getHubCdnWrapper(page)
      const target = wrapper && httpsUrl(wrapper.searchParams.get("link"))
      if (!target || !isDirectFileLink(target.href)) {
        return null
      }
      return {
        url: target.href,
        id: "",
        label: "HubCDN Server",
        provider: "HubCDN",
        variant: "cloudflare",
        playable: true,
      }
    }
    const resolveSources = async (sources) => {
      const [mirrors, cdn] = await Promise.all([
        resolveCloud(sources),
        resolveCdn(sources.get("HubCDN")?.href),
      ])
      if (cdn && !mirrors.some((mirror) => mirror.url === cdn.url)) {
        mirrors.push(cdn)
      }
      return mirrors
    }
    return {
      mirrors: await resolveSources(providers),
      requiresBrowser,
    }
  }
  const fetchHubCloudMirrors = async (href) => {
    const url = httpsUrl(href)
    if (!url || !isHubCloudDownloadUrl(url.href)) {
      return {
        mirrors: [],
        requiresBrowser: false,
      }
    }
    const page = await readProviderPage(url, true)
    return {
      mirrors: page?.root ? getMirrors(page, true) : [],
      requiresBrowser: Boolean(page?.requiresBrowser),
    }
  }
  const renderFetchedMirrors = (output, mirrors, onOpen) => {
    output.replaceChildren()
    for (const { url, label, id, playable, provider } of mirrors) {
      const link = document.createElement("a")
      link.href = url
      link.target = "_blank"
      link.rel = "noopener noreferrer"
      link.dataset.noSwup = ""
      link.dataset.originalId = id
      if (provider) {
        link.dataset.userpatchProvider = provider
      }
      if (playable) {
        link.dataset.userpatchDirectMirror = "true"
      }
      link.className = "btn"
      link.textContent = label
      if (onOpen) {
        link.addEventListener("click", () => onOpen(url))
      }
      output.append(link)
    }
    wrapDownloadButtons(output, { guide: false })
    return output.querySelector(".userpatch-btn-group") !== null
  }

  // src/shared/fetch-links.js
  const copyResolvedShare = async (url) => {
    try {
      if (typeof GM_setClipboard === "function") {
        await GM_setClipboard(url.href, "text")
        return true
      }
    } catch {}
    return copyToClipboard(url.href)
  }
  const providerLogos = {
    HubCloud: HUBCLOUD_LOGO_DATA_URI,
    HubDrive: HUBDRIVE_LOGO_DATA_URI,
    HubCDN: HUBCDN_LOGO_DATA_URI,
  }
  let menuId = 0
  const createAction = (label, icon) => {
    const button = document.createElement("button")
    button.type = "button"
    button.append(createLucideIcon$1(icon))
    button.setAttribute("aria-label", label)
    return button
  }
  const addFetchLinks = (row, actions) => {
    if (!actions) {
      return
    }
    const providers = new Map(
      [...actions.querySelectorAll("a[href]")]
        .map((anchor) => [
          getReleaseProvider(anchor.href, anchor.getAttribute("aria-label")),
          anchor,
        ])
        .filter(([provider]) => provider)
    )
    const sources = [...providers]
    if (!sources.length || typeof GM_xmlhttpRequest !== "function") {
      return
    }
    const group = document.createElement("div")
    group.className = `${BUTTON_GROUP_CLASS} userpatch-fetch-group`
    group.setAttribute("role", "group")
    group.setAttribute("aria-label", "Release links")
    const show = createAction("Show links", "chevron-down")
    show.className = BUTTON_MAIN_CLASS
    const showLabel = document.createElement("span")
    showLabel.className = "userpatch-btn-label"
    let hasMirrors = false
    const renderShowState = (loading = false) => {
      let label = hasMirrors ? "Refresh" : "Show links"
      if (loading) {
        label = "Working…"
      }
      group.classList.toggle("userpatch-fetch-loaded", hasMirrors)
      show.disabled = loading
      if (loading) {
        show.setAttribute("aria-busy", "true")
      } else {
        show.removeAttribute("aria-busy")
      }
      show.setAttribute("aria-label", label)
      showLabel.textContent = label
      const readyIcon = hasMirrors
        ? createLucideIcon$1("refresh-cw")
        : createLucideIcon$1("sparkles")
      show.replaceChildren(loading ? createSpinnerIcon() : readyIcon, showLabel)
    }
    renderShowState()
    const more = createAction("More link options", "chevron-down")
    more.className = "userpatch-fetch-more"
    const menu = document.createElement("div")
    menu.id = `userpatch-fetch-menu-${++menuId}`
    menu.className = "userpatch-fetch-menu"
    menu.setAttribute("popover", "auto")
    more.setAttribute("popovertarget", menu.id)
    more.setAttribute("aria-controls", menu.id)
    const anchored = CSS.supports("position-area: block-end span-inline-start")
    let menuListeners
    menu.addEventListener("toggle", ({ newState }) => {
      more.setAttribute("aria-expanded", String(newState === "open"))
      menuListeners?.abort()
      if (newState === "open" && !anchored) {
        const rect = more.getBoundingClientRect()
        menu.style.insetInlineEnd = `${Math.max(8, innerWidth - rect.right)}px`
        if (innerHeight - rect.bottom >= menu.offsetHeight + 4) {
          menu.style.insetBlockStart = `${rect.bottom + 4}px`
          menu.style.insetBlockEnd = "auto"
        } else {
          menu.style.insetBlockStart = "auto"
          menu.style.insetBlockEnd = `${innerHeight - rect.top + 4}px`
        }
        menuListeners = new AbortController()
        const { signal } = menuListeners
        window.addEventListener(
          "scroll",
          (event) => {
            if (!menu.contains(event.target)) {
              menu.hidePopover()
              menuListeners.abort()
            }
          },
          {
            capture: true,
            signal,
          }
        )
        window.addEventListener("resize", () => menu.hidePopover(), { signal })
      }
    })
    const results = document.createElement("div")
    results.className = "userpatch-fetch-results"
    const status = document.createElement("div")
    status.setAttribute("role", "status")
    const output = document.createElement("div")
    output.className = "userpatch-fetch-output"
    results.append(status, output)
    for (const [provider, anchor] of sources) {
      const source = provider === "Source"
      const label = source ? "Copy link" : `Copy ${provider}`
      const button = createAction(label, "copy")
      button.classList.add("userpatch-fetch-menu-action")
      const copyLabel = document.createElement("span")
      copyLabel.textContent = label
      button.append(copyLabel)
      button.addEventListener("click", async () => {
        button.disabled = true
        button.setAttribute("aria-busy", "true")
        status.textContent = ""
        try {
          const share = await resolveProviderShare(anchor.href, provider)
          if (!share) {
            status.textContent = `Could not resolve the ${provider} share link.`
            return
          }
          if (await copyResolvedShare(share)) {
            showCopiedFeedback(button, {
              label,
              text: label,
              copiedLabel: source ? "Link copied" : `${provider} copied`,
              copiedText: "Copied",
              showTitle: false,
            })
          } else {
            status.textContent = "Could not copy the link."
          }
        } finally {
          button.disabled = false
          button.removeAttribute("aria-busy")
        }
      })
      const open = document.createElement("a")
      open.href = anchor.href
      open.target = "_blank"
      open.rel = "noopener noreferrer"
      open.className = "userpatch-fetch-menu-action"
      const openLabel = document.createElement("span")
      openLabel.textContent = source ? "Open link" : `Open ${provider}`
      open.append(createLucideIcon$1("external-link"), openLabel)
      if (providerLogos[provider]) {
        const logo = `url("${providerLogos[provider]}")`
        open.style.setProperty("--userpatch-provider-logo", logo)
        button.style.setProperty("--userpatch-provider-logo", logo)
      }
      menu.append(button, open)
      anchor.classList.add("userpatch-fetch-original")
    }
    const recordOpened = (url) => {
      const item = row.closest(".userpatch-release-item")
      if (item) {
        markReleaseOpened(row, item)
        saveOpenedRelease(item.dataset.userpatchFilename, url)
      }
    }
    show.addEventListener("click", async () => {
      recordOpened()
      renderShowState(true)
      status.textContent = ""
      try {
        const { mirrors, requiresBrowser } =
          await fetchReleaseMirrors(providers)
        if (!results.isConnected) {
          return
        }
        if (!mirrors.length) {
          status.textContent = requiresBrowser
            ? "Provider verification is required."
            : "No mirrors found."
          return
        }
        const resolved = await Promise.all(mirrors.map(resolvePlayableMirror))
        if (!results.isConnected) {
          return
        }
        hasMirrors = renderFetchedMirrors(output, resolved, recordOpened)
        status.textContent = hasMirrors ? "" : "No mirrors found."
      } catch {
        status.textContent = "Could not load mirrors. Try again."
      } finally {
        renderShowState()
      }
    })
    group.append(show, more)
    actions.append(group, menu)
    row.append(results)
  }
  const fetchLinksCss = (mobileLayoutBreakpointRem) => `
${BUTTON_GROUP_CSS}
html.userpatch-maia[data-userpatch-fetch-links] {
  --userpatch-fetch-label-size: 0.875rem;
  --userpatch-fetch-control-inner-size: calc(var(--userpatch-fetch-label-size) + 1.25rem);
}
@media (min-width: ${mobileLayoutBreakpointRem + 0.01}rem) {
  html.userpatch-maia[data-userpatch-fetch-links] {
    --userpatch-fetch-label-size: 1rem;
  }
}
html.userpatch-maia :is(.userpatch-fetch-group, .userpatch-fetch-results) {
  display: none;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-original {
  display: none;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-results {
  display: grid;
  min-inline-size: 0;
  gap: 0.375rem;
}
html.userpatch-maia .userpatch-fetch-results > :is([role="status"], .userpatch-fetch-output):empty {
  display: none;
}
html.userpatch-maia .userpatch-fetch-results > [role="status"] {
  color: light-dark(#a51029, #ff9ca5) !important;
}
html.userpatch-maia .userpatch-fetch-results:has([role="status"]:empty):has(.userpatch-fetch-output:empty) {
  display: none;
}
html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group,
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group {
  ${KUMO_BUTTON_PAINT}
  display: inline-flex;
  align-items: stretch;
  max-inline-size: 100%;
  box-sizing: border-box;
}
html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group {
  overflow: hidden;
}
html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group > :is(button, a) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: var(--userpatch-fetch-control-inner-size);
  gap: 0.375rem;
  padding: 0.25rem 0.75rem;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit !important;
  font: inherit;
  text-decoration: none;
  cursor: pointer;
}
html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group > :is(button, a):hover {
  background: color-mix(in oklch, currentColor 9%, transparent) !important;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group {
  ${KUMO_PRIMARY_BUTTON_TOKENS}
  isolation: isolate;
  white-space: nowrap;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  gap: 0.375rem;
  min-block-size: var(--userpatch-fetch-control-inner-size);
  padding: 0.375rem 0.75rem;
  margin: 0;
  border: 0 !important;
  border-radius: 0.5rem;
  background: transparent !important;
  color: inherit !important;
  box-shadow: none !important;
  font: inherit;
  font-weight: 500;
  line-height: 1.25rem;
  cursor: pointer;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:first-child {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:last-child {
  box-sizing: border-box;
  inline-size: var(--userpatch-fetch-control-inner-size);
  min-inline-size: var(--userpatch-fetch-control-inner-size);
  padding: 0 !important;
  display: grid;
  place-items: center;
  border-inline-start: 1px solid color-mix(in oklch, currentColor 22%, transparent) !important;
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group:hover {
  --userpatch-button-tint: 22%;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group.userpatch-fetch-loaded {
  --userpatch-btn-bg: light-dark(#d7e6f7, #244767);
  --userpatch-btn-color: light-dark(#112a46, #f1f7ff);
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:focus-visible {
  z-index: 1;
  outline: 2px solid var(--maia-ring) !important;
  outline-offset: 1px;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:disabled {
  opacity: 0.6;
  cursor: wait;
}
html.userpatch-maia :is(.userpatch-fetch-group, .userpatch-fetch-output) svg {
  inline-size: var(--userpatch-fetch-label-size);
  block-size: var(--userpatch-fetch-label-size);
  flex: none;
}
/* The smaller chevron path needs a larger view box to match the other glyphs. */
html.userpatch-maia .userpatch-fetch-group > .userpatch-fetch-more svg {
  inline-size: calc(var(--userpatch-fetch-label-size) + 0.25rem);
  block-size: calc(var(--userpatch-fetch-label-size) + 0.25rem);
}
html.userpatch-maia[data-userpatch-fetch-links] :is(.userpatch-fetch-group, .userpatch-fetch-output) .userpatch-btn-label {
  font-size: var(--userpatch-fetch-label-size) !important;
  font-weight: 500 !important;
  /* Both the trigger and the server links need a real medium face. */
  font-family: var(--userpatch-font-sans) !important;
  line-height: 1.25;
  text-box: trim-both cap alphabetic;
}
html.userpatch-maia .userpatch-fetch-output .userpatch-copy-btn {
  inline-size: var(--userpatch-fetch-control-inner-size);
  flex: none;
}
html.userpatch-maia :is(.userpatch-fetch-group, .userpatch-fetch-output) svg {
  stroke: currentColor !important;
  fill: none !important;
}
@keyframes userpatch-fetch-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: no-preference) {
  html.userpatch-maia .userpatch-fetch-group .userpatch-spinner {
    animation: userpatch-fetch-spin 1s linear infinite;
  }
}
html.userpatch-maia .userpatch-fetch-output {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
html.userpatch-maia .userpatch-fetch-menu:not(:popover-open) {
  display: none;
}
html.userpatch-maia .userpatch-fetch-menu {
  position: fixed;
  inset: auto;
  inline-size: max-content;
  max-inline-size: calc(100vw - 1rem);
  max-block-size: calc(100dvh - 1rem);
  overflow: auto;
  margin: 0;
  padding: 0.25rem;
  border: 1px solid var(--maia-border);
  border-radius: 0.75rem;
  background: var(--maia-popover);
  color: var(--maia-popover-foreground);
  box-shadow: 0 8px 24px rgb(0 0 0 / 18%);
}
@supports (position-area: block-end span-inline-start) {
  html.userpatch-maia .userpatch-fetch-menu {
    position-area: block-end span-inline-start;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    position-visibility: anchors-visible;
    margin-block: 0.25rem;
  }
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-menu .userpatch-fetch-menu-action {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.5rem;
  inline-size: 100%;
  box-sizing: border-box;
  margin: 0 !important;
  text-align: start;
  text-decoration: none;
  white-space: nowrap;
  min-block-size: calc(var(--userpatch-fetch-control-inner-size) + 2px);
  padding: 0.375rem 0.75rem;
  font: inherit;
  font-family: var(--userpatch-font-sans) !important;
  font-size: 0.875rem !important;
  font-weight: 400 !important;
  line-height: 1.35;
  border: 0;
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-menu .userpatch-fetch-menu-action > span {
  font: inherit !important;
}
html.userpatch-maia .userpatch-fetch-menu .userpatch-fetch-menu-action[style]::after {
  content: "";
  flex: none;
  inline-size: 1.125rem;
  block-size: 1.125rem;
  margin-inline-start: auto;
  background: var(--userpatch-provider-logo) center / contain no-repeat;
}
html.userpatch-maia .userpatch-fetch-menu .userpatch-fetch-menu-action:hover {
  background: var(--maia-accent);
}
html.userpatch-maia .userpatch-fetch-menu svg {
  flex: none;
  inline-size: 1em !important;
  block-size: 1em !important;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-rows: auto auto;
  column-gap: 0.75rem;
  row-gap: 0;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row > .userpatch-release-actions:has(.userpatch-fetch-group) {
  grid-column: 2;
  grid-row: 1;
}
html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row > .userpatch-fetch-results {
  grid-column: 1 / -1;
  grid-row: 2;
  margin-block-start: 0.5rem;
}
@media (max-width: ${mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia[data-userpatch-fetch-links] {
    --userpatch-fetch-control-inner-size: 2.625rem;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    row-gap: 0.625rem;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row > .userpatch-release-actions:has(.userpatch-fetch-group),
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row > .userpatch-fetch-results {
    grid-column: 1;
    grid-row: auto;
    margin: 0;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group,
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:first-child {
    flex: 1 1 auto;
  }
  html.userpatch-maia .userpatch-fetch-output:not(:empty) {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: stretch;
    gap: 0.625rem;
  }
  html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group > a {
    flex: 1 1 auto;
    justify-content: flex-start !important;
    gap: 0.375rem;
    min-inline-size: 0;
    padding-inline: 0.75rem;
    text-align: start;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-fetch-group > button:first-child {
    justify-content: flex-start;
  }
  html.userpatch-maia .userpatch-fetch-output .userpatch-btn-group > button {
    padding-inline: 0;
  }
  html.userpatch-maia .userpatch-fetch-output .userpatch-btn-label {
    overflow-wrap: anywhere;
    white-space: normal;
  }
}
`

  // src/shared/quality.js
  const QUALITY_LABELS = Object.freeze({
    all: "All",
    "4k": "4K (2160p)",
    hd: "HD (1080p)",
    sd: "SD (720p or 480p)",
  })
  const RELEASE_QUALITY_PATTERNS = [
    ["4k", /(?:^|[^A-Z0-9])(?:2160P|DS4K|RM4K|4K)(?=$|[^A-Z0-9])/i],
    ["hd", /(?:^|[^A-Z0-9])1080P(?=$|[^A-Z0-9])/i],
    ["sd", /(?:^|[^A-Z0-9])(?:720P|480P)(?=$|[^A-Z0-9])/i],
  ]
  const getReleaseQuality = (value) => {
    return (
      RELEASE_QUALITY_PATTERNS.find(([, pattern]) =>
        pattern.test(value)
      )?.[0] || "unknown"
    )
  }

  // src/hdhub4u/icons.js
  const LUCIDE_ICON_SHAPES = {
    info: [
      [
        "circle",
        {
          cx: "12",
          cy: "12",
          r: "10",
        },
      ],
      ["path", { d: "M12 16v-4" }],
      ["path", { d: "M12 8h.01" }],
    ],
    "arrow-left": [
      ["path", { d: "m12 19-7-7 7-7" }],
      ["path", { d: "M19 12H5" }],
    ],
    "arrow-right": [
      ["path", { d: "M5 12h14" }],
      ["path", { d: "m12 5 7 7-7 7" }],
    ],
    "audio-lines": [
      ["path", { d: "M2 10v3" }],
      ["path", { d: "M6 6v11" }],
      ["path", { d: "M10 3v18" }],
      ["path", { d: "M14 8v7" }],
      ["path", { d: "M18 5v13" }],
      ["path", { d: "M22 10v3" }],
    ],
    "chevron-down": [["path", { d: "m6 9 6 6 6-6" }]],
    "external-link": [
      ["path", { d: "M15 3h6v6" }],
      ["path", { d: "M10 14 21 3" }],
      [
        "path",
        { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" },
      ],
    ],
    film: [
      [
        "rect",
        {
          width: "18",
          height: "18",
          x: "3",
          y: "3",
          rx: "2",
        },
      ],
      ["path", { d: "M7 3v18" }],
      ["path", { d: "M3 7.5h4" }],
      ["path", { d: "M3 12h18" }],
      ["path", { d: "M3 16.5h4" }],
      ["path", { d: "M17 3v18" }],
      ["path", { d: "M17 7.5h4" }],
      ["path", { d: "M17 16.5h4" }],
    ],
    "file-archive": [
      [
        "path",
        {
          d: "M13.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v11.5",
        },
      ],
      ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
      ["path", { d: "M8 12v-1" }],
      ["path", { d: "M8 18v-2" }],
      ["path", { d: "M8 7V6" }],
      [
        "circle",
        {
          cx: "8",
          cy: "20",
          r: "2",
        },
      ],
    ],
    "file-play": [
      [
        "path",
        {
          d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
        },
      ],
      ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5" }],
      [
        "path",
        {
          d: "M15.033 13.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56v-4.704a.645.645 0 0 1 .967-.56z",
        },
      ],
    ],
    download: [
      ["path", { d: "M12 15V3" }],
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
      ["path", { d: "m7 10 5 5 5-5" }],
    ],
    "loader-2": [["path", { d: "M21 12a9 9 0 1 1-6.219-8.56" }]],
    menu: [
      ["path", { d: "M4 5h16" }],
      ["path", { d: "M4 12h16" }],
      ["path", { d: "M4 19h16" }],
    ],
    play: [
      [
        "path",
        {
          d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
        },
      ],
    ],
    search: [
      ["path", { d: "m21 21-4.34-4.34" }],
      [
        "circle",
        {
          cx: "11",
          cy: "11",
          r: "8",
        },
      ],
    ],
    x: [
      ["path", { d: "M18 6 6 18" }],
      ["path", { d: "m6 6 12 12" }],
    ],
    zap: [
      [
        "path",
        {
          d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
        },
      ],
    ],
  }
  const createLucideIcon = (name) =>
    createLucideIcon$2(name, LUCIDE_ICON_SHAPES, (svg, iconName) => {
      svg.dataset.userpatchLucideIcon = iconName
    })

  // src/hdhub4u/download-rows.js
  const getDetailBadgeNames = (data) => {
    const pool = [
      data.title,
      data.metaRows.map(([, value]) => value).join(" "),
      ...data.releases.map((row) => `${row.title} ${row.size || ""}`),
      ...data.episodes.flatMap((episode) =>
        episode.groups.map(
          (group) =>
            `${group.quality} ${group.links.map((link) => link.tooltip).join(" ")}`
        )
      ),
    ]
      .join(" ")
      .toUpperCase()
    const hasToken = (token) =>
      new RegExp(`(?:^|[^A-Z0-9])${token}(?=$|[^A-Z0-9])`).test(pool)
    const hasAnyToken = (tokens) => tokens.some(hasToken)
    const badges = []
    for (const [badge, pattern] of RELEASE_QUALITY_PATTERNS) {
      if (pattern.test(pool)) {
        badges.push(badge)
      }
    }
    if (hasToken("IMAX")) {
      badges.push("imax")
    }
    if (hasAnyToken(["HDR10P", "HDR10PLUS", "HDRP10\\+", "HDR10\\+"])) {
      badges.push("hdr10-plus")
    } else if (hasAnyToken(["HDR", "HDR10"])) {
      badges.push("hdr")
    }
    if (hasToken("AV1")) {
      badges.push("av1")
    }
    const hasDolbyVision = hasAnyToken(["DV", "DOVI"])
    const hasAtmos = hasToken("ATMOS")
    const hasDtsX = /(?:^|[^A-Z0-9])DTS(?:[:._ -]*X)(?=$|[^A-Z0-9])/.test(pool)
    const hasDts = hasToken("DTS") || hasDtsX
    const hasDolby =
      hasAnyToken(["DOLBY", "AC3", "EAC3"]) ||
      /(?:^|[^A-Z0-9])DDP?(?=$|[^A-Z0-9])/.test(pool) ||
      /(?:^|[^A-Z0-9])DD[0-9]/.test(pool)
    if (hasDolbyVision) {
      badges.push("dolby-vision")
    }
    if (hasAtmos) {
      badges.push("dolby-atmos")
    } else if (hasDolby && !hasDts) {
      badges.push("dolby-audio")
    }
    if (hasDtsX) {
      badges.push("dts-x")
    } else if (hasDts) {
      badges.push("dts")
    }
    return badges
  }
  const buildPosterBadges = (badges) => {
    const list = document.createElement("div")
    list.className = "userpatch-poster-badges"
    list.setAttribute("role", "list")
    list.setAttribute("aria-label", "Release format badges")
    for (const name of badges) {
      const item = document.createElement("span")
      item.className = "userpatch-media-badge"
      item.setAttribute("role", "listitem")
      item.title = POSTER_BADGE_LABELS[name]
      const image = document.createElement("img")
      image.src = USERPATCH_BADGE_DATA[name]
      image.alt = POSTER_BADGE_LABELS[name]
      image.width = 52
      image.height = 22
      image.decoding = "async"
      image.style.aspectRatio = POSTER_BADGE_ASPECT_RATIOS[name]
      item.append(image)
      list.append(item)
    }
    return list
  }
  const buildReleaseRow = (row, openedReleases) => {
    const fetchable =
      !row.external &&
      !row.isWatch &&
      typeof GM_xmlhttpRequest === "function" &&
      getReleaseProvider(row.href, row.provider?.name)
    const item = document.createElement(fetchable ? "div" : "a")
    item.className = "userpatch-release-item"
    const source = fetchable ? document.createElement("a") : item
    source.href = row.href
    source.target = "_blank"
    source.rel = "noopener noreferrer nofollow"
    item.dataset.userpatchFilename = row.title
    item.dataset.userpatchQuality = row.external
      ? "unknown"
      : getReleaseQuality(`${row.title} ${row.size || ""}`)
    const rowLayout = document.createElement("div")
    rowLayout.className = "userpatch-release-row"
    if (isReleaseOpened(row.href, null, openedReleases)) {
      markReleaseOpened(rowLayout, item)
    }
    const copy = document.createElement("div")
    copy.className = "userpatch-release-copy"
    const title = document.createElement("div")
    title.className = "userpatch-release-file-title"
    title.textContent = row.external ? "More formats on 4KHDHub" : row.title
    copy.append(title)
    const meta = document.createElement("div")
    meta.className = "userpatch-release-meta"
    if (!row.external && row.size) {
      const size = document.createElement("span")
      size.textContent = row.size
      meta.append(size)
    }
    if (!row.external && row.audio) {
      const audioBadge = document.createElement("span")
      audioBadge.className = "userpatch-series-language-badge"
      audioBadge.setAttribute("aria-label", `Audio: ${row.audio}`)
      const audioIcon = createLucideIcon("audio-lines")
      audioIcon.classList.add("userpatch-series-language-icon")
      const audioText = document.createElement("span")
      audioText.className = "userpatch-series-language-text"
      audioText.textContent = row.audio
      audioBadge.append(audioIcon, audioText)
      meta.append(audioBadge)
    }
    if (meta.childElementCount) {
      copy.append(meta)
    }
    const action = document.createElement("span")
    action.className = "userpatch-release-action"
    action.setAttribute("aria-hidden", "true")
    if (row.external || row.provider) {
      const image = document.createElement("img")
      image.src = row.external ? SITE_ICON_DATA_URI$1 : row.provider.logo
      image.alt = ""
      image.width = 36
      image.height = 36
      image.decoding = "async"
      action.append(image)
    } else {
      let actionIcon = "download"
      if (row.isWatch) {
        actionIcon = "play"
      }
      action.append(createLucideIcon(actionIcon))
    }
    rowLayout.append(copy)
    item.append(rowLayout)
    if (!fetchable) {
      rowLayout.append(action)
      return item
    }
    source.className = "userpatch-release-source"
    source.setAttribute("aria-label", `Open ${fetchable}: ${row.title}`)
    source.append(action)
    const actions = document.createElement("div")
    actions.className = "userpatch-release-actions"
    actions.append(source)
    rowLayout.append(actions)
    addFetchLinks(rowLayout, actions)
    return item
  }
  const buildEpisodeRow = (episode, group, openedReleases) => {
    const item = document.createElement("div")
    item.className = "userpatch-release-item"
    const label = `Episode ${episode.number}`
    item.dataset.userpatchFilename = `${label} ${group.quality}`.trim()
    item.dataset.userpatchQuality = getReleaseQuality(
      `${group.quality} ${label}`
    )
    const rowLayout = document.createElement("div")
    rowLayout.className = "userpatch-release-row"
    const opened =
      openedReleases.has(item.dataset.userpatchFilename) ||
      group.links.some((link) => openedReleases.has(link.href))
    if (opened) {
      markReleaseOpened(rowLayout, item)
    }
    const copy = document.createElement("div")
    copy.className = "userpatch-release-copy"
    const title = document.createElement("div")
    title.className = "userpatch-release-file-title"
    title.textContent = label
    copy.append(title)
    const meta = document.createElement("div")
    meta.className = "userpatch-release-meta"
    if (group.quality) {
      const quality = document.createElement("span")
      quality.textContent = group.quality.toUpperCase()
      meta.append(quality)
    }
    if (group.size) {
      const size = document.createElement("span")
      size.textContent = group.size
      meta.append(size)
    }
    if (meta.childElementCount) {
      copy.append(meta)
    }
    const actions = document.createElement("div")
    actions.className = "userpatch-release-actions"
    let watchActions
    for (const link of group.links) {
      const anchor = document.createElement("a")
      anchor.className = "userpatch-provider-link"
      anchor.href = link.href
      anchor.target = "_blank"
      anchor.rel = "noopener noreferrer nofollow"
      anchor.dataset.tooltip = link.tooltip
      anchor.setAttribute("aria-label", link.tooltip)
      if (link.provider) {
        const image = document.createElement("img")
        image.src = link.provider.logo
        image.alt = ""
        image.width = 36
        image.height = 36
        image.decoding = "async"
        anchor.append(image)
      } else {
        anchor.append(createLucideIcon(link.icon))
      }
      if (isReleaseOpened(link.href, null, openedReleases)) {
        markReleaseOpened(null, anchor)
      }
      if (link.kind === "watch") {
        if (!watchActions) {
          watchActions = document.createElement("span")
          watchActions.className = "userpatch-episode-watch"
          actions.append(watchActions)
        }
        watchActions.append(anchor)
      } else {
        actions.append(anchor)
      }
    }
    rowLayout.append(copy, actions)
    if (group.quality || group.links.some(({ provider }) => provider)) {
      addFetchLinks(rowLayout, actions)
    }
    item.append(rowLayout)
    return item
  }
  let detailTooltipCleanup = null
  const clearDetailTooltipCleanup = () => {
    detailTooltipCleanup?.()
    detailTooltipCleanup = null
  }
  const setDetailTooltipCleanup = (cleanup) => {
    clearDetailTooltipCleanup()
    detailTooltipCleanup = cleanup
  }

  // src/shared/provider-tooltip.js
  const setupProviderTooltip = (root) => {
    const tooltip = document.createElement("div")
    tooltip.id = "userpatch-provider-tooltip"
    tooltip.className = "userpatch-provider-tooltip"
    tooltip.setAttribute("role", "tooltip")
    tooltip.setAttribute("aria-hidden", "true")
    tooltip.hidden = true
    document.body.append(tooltip)
    let hoveredTrigger = null
    let focusedTrigger = null
    let activeTrigger = null
    let openFrame = 0
    let closeTimer = 0
    const getTrigger = (target) => {
      if (!(target instanceof Element)) {
        return null
      }
      const trigger = target.closest(
        ".userpatch-provider-link, .userpatch-hblinks-action"
      )
      return trigger instanceof HTMLElement && root.contains(trigger)
        ? trigger
        : null
    }
    const positionTooltip = () => {
      if (!activeTrigger?.isConnected) {
        return
      }
      const triggerRect = activeTrigger.getBoundingClientRect()
      const tooltipWidth = tooltip.offsetWidth
      const tooltipHeight = tooltip.offsetHeight
      if (
        triggerRect.bottom < 0 ||
        triggerRect.top > window.innerHeight ||
        triggerRect.right < 0 ||
        triggerRect.left > window.innerWidth
      ) {
        closeTooltip()
        return
      }
      const offset = 8
      const side = triggerRect.top >= tooltipHeight + offset ? "top" : "bottom"
      const halfWidth = tooltipWidth / 2
      const center = triggerRect.left + triggerRect.width / 2
      const left = Math.min(
        Math.max(center, halfWidth + 4),
        window.innerWidth - halfWidth - 4
      )
      const top =
        side === "top"
          ? triggerRect.top - tooltipHeight - offset
          : triggerRect.bottom + offset
      tooltip.dataset.side = side
      const arrow = center - (left - halfWidth)
      tooltip.style.setProperty(
        "--userpatch-tooltip-arrow",
        `${Math.min(Math.max(arrow, 12), tooltipWidth - 12)}px`
      )
      tooltip.style.left = `${left}px`
      tooltip.style.top = `${Math.max(4, top)}px`
    }
    const closeTooltip = () => {
      if (!activeTrigger) {
        return
      }
      activeTrigger.removeAttribute("aria-describedby")
      activeTrigger = null
      tooltip.dataset.state = "closed"
      tooltip.setAttribute("aria-hidden", "true")
      window.clearTimeout(closeTimer)
      closeTimer = window.setTimeout(() => {
        if (!activeTrigger) {
          tooltip.hidden = true
        }
      }, 140)
    }
    const syncTooltip = () => {
      const nextTrigger = hoveredTrigger || focusedTrigger
      if (!nextTrigger) {
        closeTooltip()
        return
      }
      window.clearTimeout(closeTimer)
      if (activeTrigger !== nextTrigger) {
        activeTrigger?.removeAttribute("aria-describedby")
        activeTrigger = nextTrigger
        tooltip.textContent = nextTrigger.dataset.tooltip || ""
        nextTrigger.setAttribute("aria-describedby", tooltip.id)
      }
      tooltip.hidden = false
      tooltip.setAttribute("aria-hidden", "false")
      positionTooltip()
      window.cancelAnimationFrame(openFrame)
      openFrame = window.requestAnimationFrame(() => {
        if (activeTrigger === nextTrigger) {
          tooltip.dataset.state = "open"
        }
      })
    }
    const onPointerOver = (event) => {
      if (
        (event.pointerType !== "mouse" && event.pointerType !== "pen") ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        return
      }
      const trigger = getTrigger(event.target)
      if (!trigger || trigger.contains(event.relatedTarget)) {
        return
      }
      hoveredTrigger = trigger
      syncTooltip()
    }
    const onPointerOut = (event) => {
      const trigger = getTrigger(event.target)
      if (
        !trigger ||
        trigger !== hoveredTrigger ||
        trigger.contains(event.relatedTarget)
      ) {
        return
      }
      hoveredTrigger = null
      syncTooltip()
    }
    const onFocusIn = (event) => {
      focusedTrigger = getTrigger(event.target)
      if (focusedTrigger) {
        syncTooltip()
      }
    }
    const onFocusOut = (event) => {
      const trigger = getTrigger(event.target)
      if (
        trigger &&
        trigger === focusedTrigger &&
        !trigger.contains(event.relatedTarget)
      ) {
        focusedTrigger = null
        syncTooltip()
      }
    }
    const onProviderClick = (event) => {
      if (event.type === "auxclick" && event.button !== 1) {
        return
      }
      const trigger = getTrigger(event.target)
      if (!trigger) {
        return
      }
      const item = trigger.closest(".userpatch-release-item")
      const row =
        trigger.closest(".userpatch-release-row") ||
        item?.querySelector(".userpatch-release-row")
      markReleaseOpened(row, item)
      const filename = item?.dataset.userpatchFilename
      const href = trigger instanceof HTMLAnchorElement ? trigger.href : ""
      saveOpenedRelease(filename, href)
    }
    root.addEventListener("click", onProviderClick, true)
    root.addEventListener("auxclick", onProviderClick, true)
    root.addEventListener("pointerover", onPointerOver)
    root.addEventListener("pointerout", onPointerOut)
    root.addEventListener("focusin", onFocusIn)
    root.addEventListener("focusout", onFocusOut)
    window.addEventListener("resize", positionTooltip)
    document.addEventListener("scroll", positionTooltip, true)
    return () => {
      root.removeEventListener("click", onProviderClick, true)
      root.removeEventListener("auxclick", onProviderClick, true)
      root.removeEventListener("pointerover", onPointerOver)
      root.removeEventListener("pointerout", onPointerOut)
      root.removeEventListener("focusin", onFocusIn)
      root.removeEventListener("focusout", onFocusOut)
      window.removeEventListener("resize", positionTooltip)
      document.removeEventListener("scroll", positionTooltip, true)
      window.cancelAnimationFrame(openFrame)
      window.clearTimeout(closeTimer)
      activeTrigger?.removeAttribute("aria-describedby")
      tooltip.remove()
    }
  }

  // src/hblinks/page.js
  const isHblinksHost = () =>
    location.hostname.toLowerCase().replace(/^www\./, "") === "hblinks.lol"
  const isHblinksArchiveRoute = () =>
    isHblinksHost() && /^\/archives\/\d+\/?$/.test(location.pathname)
  const getHblinksEntryContent = () =>
    document.querySelector("main#main.site-main article.post .entry-content")
  const getArchiveProvider = (href) => {
    const hub = getHubProvider(href)
    if (hub) {
      return hub
    }
    const host = URL.parse(href, location.href)?.hostname.toLowerCase()
    if (/^(?:[^.]+\.)*gdflix\.[^.]+$/.test(host)) {
      return {
        name: "GDFlix",
        logo: GDFLIX_LOGO_DATA_URI,
      }
    }
    if (host === "gofile.io" || host?.endsWith(".gofile.io")) {
      return {
        name: "GoFile",
        logo: GOFILE_LOGO_DATA_URI,
      }
    }
    if (host === "t.me" || host === "telegram.me") {
      return {
        name: "Telegram",
        icon: createTelegramIcon,
      }
    }
    return null
  }
  const collectHblinksRows = (content) =>
    Array.from(content.querySelectorAll("h2, h3, h4, h5, h6, p")).filter(
      (element) => {
        if (!/^H[2-6]$/.test(element.tagName) && element.tagName !== "P") {
          return false
        }
        const anchors = Array.from(element.querySelectorAll(":scope > a[href]"))
        if (!anchors.length) {
          return false
        }
        return (
          /\b(?:480p|720p|1080p|2160p|4k)\b/i.test(element.textContent || "") ||
          (anchors.every((anchor) => getArchiveProvider(anchor.href)) &&
            (element.tagName !== "P" ||
              anchors.every((anchor) => anchor.querySelector("img"))))
        )
      }
    )
  const countRowLinks = (rows) =>
    rows.reduce(
      (count, row) => count + row.querySelectorAll(":scope > a[href]").length,
      0
    )
  const isEnoughHblinksRows = (rows) =>
    rows.length >= 2 && countRowLinks(rows) >= 3
  const isHblinksArchivePage = () => {
    if (
      !isHblinksArchiveRoute() ||
      !document.body?.classList.contains("single-post") ||
      !document.querySelector("#masthead.site-header")
    ) {
      return false
    }
    const content = getHblinksEntryContent()
    if (content?.dataset.userpatchHblinksReady === "true") {
      return true
    }
    if (!content) {
      return false
    }
    return isEnoughHblinksRows(collectHblinksRows(content))
  }
  const ensureHblinksPage = () => {
    const content = getHblinksEntryContent()
    if (!content) {
      return false
    }
    ensureHblinksBranding()
    if (content.dataset.userpatchHblinksReady === "true") {
      return true
    }
    const rows = collectHblinksRows(content)
    if (!isEnoughHblinksRows(rows)) {
      return false
    }
    const titleText = normalizeText(
      document.title
        .replace(/\s*[–—-]\s*HUBLinks\s*$/i, "")
        .replaceAll(/[._]+/g, " ")
    )
    const episodeMatch = titleText.match(/\bS(\d{1,2})E(\d{1,2})\b/i)
    const displayTitle =
      normalizeText(titleText.replace(/\bS\d{1,2}E\d{1,2}\b/i, "")) ||
      "Download options"
    const pageHeader = document.createElement("header")
    pageHeader.className = "userpatch-hblinks-titlebar"
    const title = document.createElement("h1")
    title.className = "userpatch-hblinks-title"
    title.textContent = displayTitle
    pageHeader.append(title)
    if (episodeMatch) {
      const episode = document.createElement("p")
      episode.className = "userpatch-hblinks-episode"
      const seasonLabel = document.createElement("span")
      seasonLabel.textContent = `Season ${Number(episodeMatch[1])}`
      const episodeLabel = document.createElement("span")
      episodeLabel.textContent = `Episode ${Number(episodeMatch[2])}`
      episode.append(seasonLabel, episodeLabel)
      pageHeader.append(episode)
    }
    const note = Array.from(content.children).find(
      (element) =>
        element.tagName === "P" &&
        /^note\b/i.test(normalizeText(element.textContent))
    )
    note?.remove()
    const options = document.createElement("div")
    options.className = "userpatch-hblinks-options"
    content.append(options)
    const anchorRows = rows.map((row) => [
      ...row.querySelectorAll(":scope > a[href]"),
    ])
    const standaloneProviders = anchorRows.map(([anchor]) =>
      getArchiveProvider(anchor.href)
    )
    const combined =
      rows.every(
        (row, i) =>
          row.matches("p") &&
          !normalizeText(row.textContent) &&
          anchorRows[i].length === 1 &&
          HUB_PROVIDERS.includes(standaloneProviders[i])
      ) && new Set(standaloneProviders).size === rows.length
    for (const [index, row] of rows.entries()) {
      const anchors = combined ? anchorRows.flat() : anchorRows[index]
      const firstAnchor = anchors[0]
      let leadingText = ""
      for (const child of row.childNodes) {
        if (
          child === firstAnchor ||
          (child instanceof Element && child.contains(firstAnchor))
        ) {
          break
        }
        leadingText += child.textContent || ""
      }
      const heading = normalizeText(leadingText).replace(/[\s|–—:-]+$/, "")
      const isStandaloneLink = !heading
      const anchorText = normalizeText(firstAnchor.textContent)
      const releaseLabel =
        !combined &&
        isStandaloneLink &&
        anchors.length === 1 &&
        /\b(?:\d{3,4}p|4k)\b/i.test(anchorText)
          ? anchorText
          : ""
      const sizeSuffix = releaseLabel.match(
        /\s*\[\s*\d[\d.,]*\s*(?:GB|MB)\s*\]$/i
      )
      const optionTitle = document.createElement("span")
      optionTitle.className = "userpatch-hblinks-option-title"
      optionTitle.textContent =
        (combined ? "Servers" : heading) ||
        (sizeSuffix ? releaseLabel.slice(0, sizeSuffix.index) : releaseLabel) ||
        getArchiveProvider(firstAnchor.href)?.name ||
        anchorText ||
        "Open link"
      if (sizeSuffix) {
        const size = document.createElement("span")
        size.className = "userpatch-hblinks-option-size"
        size.textContent = extractSize(sizeSuffix[0])
        optionTitle.append(size)
      }
      const actions = document.createElement("span")
      actions.className = "userpatch-hblinks-actions"
      const providerOrder = (anchor) => {
        const provider = getArchiveProvider(anchor.href)
        const rank = HUB_PROVIDERS.indexOf(provider)
        return rank < 0 ? HUB_PROVIDERS.length : rank
      }
      anchors.sort((a, b) => providerOrder(a) - providerOrder(b))
      for (const anchor of anchors) {
        anchor.classList.add("userpatch-hblinks-action")
        const hubProvider = getArchiveProvider(anchor.href)
        if (hubProvider?.logo) {
          const image = document.createElement("img")
          image.src = hubProvider.logo
          image.alt = ""
          image.width = 36
          image.height = 36
          image.decoding = "async"
          anchor.replaceChildren(image)
          anchor.dataset.tooltip = hubProvider.name
          anchor.setAttribute("aria-label", hubProvider.name)
        } else if (hubProvider?.icon) {
          anchor.replaceChildren(hubProvider.icon())
          anchor.dataset.tooltip = hubProvider.name
          anchor.setAttribute("aria-label", hubProvider.name)
        } else if (hubProvider || isStandaloneLink) {
          anchor.textContent = hubProvider?.name || "Open link"
        }
        if (anchor.target === "_blank") {
          anchor.relList.add("noopener", "noreferrer")
        }
        actions.append(anchor)
      }
      const option = document.createElement("div")
      option.className = "userpatch-hblinks-option-row"
      option.append(optionTitle, actions)
      addFetchLinks(option, actions)
      options.append(option)
      if (combined) {
        for (const original of rows) {
          original.remove()
        }
        break
      }
      row.remove()
    }
    for (const wrapper of content.querySelectorAll(":scope > div")) {
      if (
        !wrapper.querySelector("a, img") &&
        !normalizeText(wrapper.textContent)
      ) {
        wrapper.remove()
      }
    }
    content.prepend(pageHeader)
    for (const separator of content.querySelectorAll(":scope > hr")) {
      separator.remove()
    }
    content.dataset.userpatchHblinksReady = "true"
    setDetailTooltipCleanup(setupProviderTooltip(content))
    return true
  }

  // src/shared/loading-cover.mjs
  function installLoadingCover(force = false, timeoutMs = 8e3) {
    const root = document.documentElement
    if (!root) {
      let timeout = 0
      const pending = new MutationObserver(() => {
        if (document.documentElement) {
          pending.disconnect()
          window.clearTimeout(timeout)
          installLoadingCover(force, timeoutMs)
        }
      })
      pending.observe(document, { childList: true })
      timeout = window.setTimeout(() => pending.disconnect(), timeoutMs)
      window.addEventListener(
        "pagehide",
        () => {
          pending.disconnect()
          window.clearTimeout(timeout)
        },
        { once: true }
      )
      return null
    }
    const isChallenge = () =>
      /just a moment|attention required|checking your browser/i.test(
        document.title
      ) ||
      location.pathname.startsWith("/cdn-cgi/") ||
      Boolean(
        document.querySelector(
          "#challenge-form, #challenge-running, #cf-challenge-running, .cf-turnstile"
        )
      )
    if (isChallenge()) {
      return null
    }
    if (
      !force &&
      (!/(^|\.)(4khdhub|hdhub4u|hblinks|hubcloud|hubcdn)\./i.test(
        location.hostname
      ) ||
        /\.(mkv|mp4|avi|mov|webm|zip|rar|7z|iso|mp3|flac)$/i.test(
          location.pathname
        ))
    ) {
      return null
    }
    const existing = document.getElementById("userpatch-page-loader")
    if (existing) {
      return existing
    }
    let style = document.getElementById("userpatch-page-loader-style")
    if (!style) {
      style = document.createElement("style")
      style.id = "userpatch-page-loader-style"
      style.textContent = `
      html[data-userpatch-loading] { background: #0a0a0a !important; color-scheme: light dark !important; }
      /* Visibility alone can be overridden by the source's visible children.
         Opacity suppresses the entire body, including its white background. */
      html[data-userpatch-loading] > body {
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      #userpatch-page-loader {
        all: initial !important; position: fixed !important; inset: 0 !important;
        z-index: 2147483647 !important; display: grid !important;
        place-items: center !important; visibility: visible !important;
        background: #0a0a0a !important; color: #fafafa !important;
      }
      #userpatch-page-loader progress, progress.userpatch-loading-spinner {
        appearance: none !important; display: block !important;
        inline-size: 2rem !important; block-size: 2rem !important;
        box-sizing: border-box !important; margin: auto !important;
        border: 2px solid #444 !important; border-block-start-color: #fafafa !important;
        border-radius: 50% !important; background: transparent !important;
        animation: userpatch-loader-spin 1s linear infinite !important;
      }
      #userpatch-page-loader progress::-webkit-progress-bar,
      progress.userpatch-loading-spinner::-webkit-progress-bar { display: none; }
      #userpatch-page-loader progress::-moz-progress-bar,
      progress.userpatch-loading-spinner::-moz-progress-bar { background: transparent; }
      @keyframes userpatch-loader-spin { to { transform: rotate(360deg); } }
      @media (prefers-color-scheme: light) {
        html[data-userpatch-loading] { background: #ffffff !important; }
        #userpatch-page-loader { background: #ffffff !important; color: #0a0a0a !important; }
        #userpatch-page-loader progress, progress.userpatch-loading-spinner {
          border-color: #ddd !important;
          border-block-start-color: #0a0a0a !important;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        #userpatch-page-loader progress, progress.userpatch-loading-spinner { animation-duration: 6s !important; }
      }
    `
      root.append(style)
    }
    const cover = document.createElement("div")
    cover.id = "userpatch-page-loader"
    cover.setAttribute("aria-busy", "true")
    const spinner = document.createElement("progress")
    spinner.setAttribute("aria-label", "Loading page")
    cover.append(spinner)
    root.dataset.userpatchLoading = ""
    root.append(cover)
    let timer = 0
    const cleanup = () => {
      delete root.dataset.userpatchLoading
      cover.remove()
      observer.disconnect()
      window.clearTimeout(timer)
    }
    const observer = new MutationObserver(() => {
      if (!Object.hasOwn(root.dataset, "userpatchLoading") || isChallenge()) {
        cleanup()
        return
      }
      if (!style.isConnected) {
        root.append(style)
      }
      if (!cover.isConnected) {
        root.append(cover)
      }
    })
    observer.observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-userpatch-loading"],
    })
    timer = window.setTimeout(cleanup, timeoutMs)
    window.addEventListener(
      "pagehide",
      () => {
        observer.disconnect()
        window.clearTimeout(timer)
      },
      { once: true }
    )
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        cleanup()
      }
    })
    return cover
  }

  // src/shared/page-loader.js
  const PAGE_LOADER_ID = "userpatch-page-loader"
  const PAGE_SPINNER_CLASS = "userpatch-page-spinner"
  let revealPending = false
  const showRedesignLoader = (hostPattern) => {
    if (hostPattern.test(location.hostname)) {
      installLoadingCover()
    }
  }
  const showInitialPageLoader = (guard, _buildSpinner, timeoutMs) => {
    if (guard()) {
      installLoadingCover(true, timeoutMs)
    }
  }
  const dismissPageLoader = (immediate = false) => {
    if (immediate) {
      delete document.documentElement?.dataset.userpatchLoading
      document.getElementById(PAGE_LOADER_ID)?.remove()
      revealPending = false
      return
    }
    if (revealPending || !document.getElementById(PAGE_LOADER_ID)) {
      return
    }
    revealPending = true
    const reveal = () =>
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => dismissPageLoader(true))
      })
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", reveal, { once: true })
    } else {
      reveal()
    }
  }

  // src/shared/bootstrap.js
  let pageLoop = null
  const initPageLoop = (context) => {
    pageLoop = context
  }
  let pageObserver = null
  let waitTimer = 0
  let pageProcessingTimer = 0
  const stopWaiting = () => {
    if (pageObserver) {
      pageObserver.disconnect()
      pageObserver = null
    }
    if (waitTimer) {
      window.clearTimeout(waitTimer)
      waitTimer = 0
    }
    if (pageProcessingTimer) {
      window.clearTimeout(pageProcessingTimer)
      pageProcessingTimer = 0
    }
  }
  const runPageProcessing = () => {
    pageObserver?.disconnect()
    try {
      if (pageLoop.processPage()) {
        dismissPageLoader()
      }
      if (isCloudflareChallenge$1()) {
        stopWaiting()
      }
    } catch {
      dismissPageLoader(true)
    } finally {
      pageObserver?.observe(document, {
        attributes: true,
        attributeFilter: pageLoop.attributeFilter,
        characterData: pageLoop.characterData,
        childList: true,
        subtree: true,
      })
    }
  }
  const schedulePageProcessing = () => {
    if (pageProcessingTimer) {
      return
    }
    pageProcessingTimer = window.setTimeout(() => {
      pageProcessingTimer = 0
      runPageProcessing()
    }, 0)
  }
  const watchCurrentPage = () => {
    stopWaiting()
    pageObserver = new MutationObserver(schedulePageProcessing)
    waitTimer = window.setTimeout(() => {
      runPageProcessing()
      stopWaiting()
      dismissPageLoader()
    }, pageLoop.discoveryTimeoutMs)
    runPageProcessing()
  }

  // src/shared/site-discovery.js
  const discoverSite = (signature, start) => {
    let timeout = 0
    const observer = new MutationObserver(check)
    function check() {
      if (!signature()) {
        return
      }
      observer.disconnect()
      window.clearTimeout(timeout)
      start()
    }
    observer.observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    })
    timeout = window.setTimeout(() => observer.disconnect(), 3e4)
    check()
    window.addEventListener(
      "pagehide",
      () => {
        observer.disconnect()
        window.clearTimeout(timeout)
      },
      { once: true }
    )
  }

  // src/shared/typography.js
  const FONT_STYLESHEET_URL =
    "https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.3.0/index.css"
  const iconSelectors =
    "svg, svg *, .material-icons, .material-symbols-outlined, .fa, .fas, .far, .fab, .fal, .fad, .fa-solid, .fa-regular, .fa-brands, .dashicons, .genericon, .glyphicon"
  const textElements = `:not(:where(${iconSelectors}))`
  const normalizeInlineFonts = () => {
    for (const element of document.body.querySelectorAll(
      `[style*="font" i]${textElements}`
    )) {
      if (element.style?.getPropertyPriority("font-family") === "important") {
        element.style.removeProperty("font-family")
      }
    }
  }
  const TYPOGRAPHY_CSS = `
html:is(.userpatch-maia, .userpatch-hubcloud-typography) {
  --userpatch-font-sans: "Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
@layer userpatch-typography {
  html:is(.userpatch-maia, .userpatch-hubcloud-typography),
  html:is(.userpatch-maia, .userpatch-hubcloud-typography) body,
  html:is(.userpatch-maia, .userpatch-hubcloud-typography) body ${textElements} {
    font-family: var(--userpatch-font-sans) !important;
  }
}
`

  // src/shared/styles.js
  let maiaStyles = null
  const initMaiaStyles = (context) => {
    maiaStyles = {
      ...context,
      css: context.css + TYPOGRAPHY_CSS,
    }
  }
  const MAIA_CLASS = "userpatch-maia"
  const ensureStyles = () => {
    try {
      if (isCloudflareChallenge$1() || !maiaStyles.siteSignature()) {
        return false
      }
      const styleTarget = document.head || document.documentElement
      if (!styleTarget) {
        return false
      }
      if (maiaStyles.preInject) {
        maiaStyles.preInject()
      }
      const theme = ensureSystemTheme()
      normalizeInlineFonts()
      if (!document.getElementById(maiaStyles.fontStyleId)) {
        const fontStylesheet = document.createElement("link")
        fontStylesheet.id = maiaStyles.fontStyleId
        fontStylesheet.rel = "stylesheet"
        fontStylesheet.href = FONT_STYLESHEET_URL
        fontStylesheet.crossOrigin = "anonymous"
        styleTarget.append(fontStylesheet)
      }
      if (document.head) {
        const ensureManagedMeta = (id, name, content) => {
          let meta = document.getElementById(id)
          if (!meta) {
            meta = document.querySelector(`meta[name="${name}"]`)
            if (meta) {
              meta.dataset.originalId = meta.id
              meta.id = id
              meta.dataset.originalContent = meta.content || ""
            } else {
              meta = document.createElement("meta")
              meta.id = id
              meta.name = name
              document.head.append(meta)
            }
          }
          meta.content = content
        }
        ensureManagedMeta(
          maiaStyles.colorSchemeMetaId,
          "color-scheme",
          "light dark"
        )
        ensureManagedMeta(
          maiaStyles.themeColorMetaId,
          "theme-color",
          theme === "dark" ? maiaStyles.themeColor : "#ffffff"
        )
        const viewportMeta = document.querySelector('meta[name="viewport"]')
        if (viewportMeta) {
          const current = viewportMeta.content || ""
          const tokens = current
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
          const missing = [
            "viewport-fit=cover",
            "interactive-widget=resizes-content",
          ].filter((token) => !tokens.includes(token))
          if (missing.length) {
            if (viewportMeta.dataset.originalContent === undefined) {
              viewportMeta.dataset.originalContent = current
            }
            viewportMeta.content = [...tokens, ...missing].join(", ")
          }
        }
      }
      const existingStyle = document.getElementById(maiaStyles.styleId)
      if (existingStyle) {
        if (existingStyle.textContent !== maiaStyles.css) {
          existingStyle.textContent = maiaStyles.css
        }
        document.documentElement.classList.add(MAIA_CLASS)
        return true
      }
      const style = document.createElement("style")
      style.id = maiaStyles.styleId
      style.textContent = maiaStyles.css
      styleTarget.append(style)
      document.documentElement.classList.add(MAIA_CLASS)
      return true
    } catch {
      return false
    }
  }

  // src/hdhub4u/branding.js
  const makeSvgDataUri = (svg) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const HEADER_WORDMARK_SVG = String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="10.435 7.939 224.971 68.462" width="260" height="82">
  <style>
    @media (prefers-color-scheme: light) {
      g[filter="url(#bevel-white)"] { fill: #202020; }
    }
  </style>
  <defs>
    <filter id="outer-shadow" filterUnits="userSpaceOnUse" x="-10" y="-10" width="280" height="102">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.35" result="haloMask"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.9" result="blur"/>
      <feOffset in="blur" dx="0" dy="1.3" result="offsetBlur"/>
      <feFlood flood-color="#000000" flood-opacity="0.28" result="shadowColor"/>
      <feComposite in="shadowColor" in2="offsetBlur" operator="in" result="softShadow"/>
      <feComposite in="softShadow" in2="haloMask" operator="out" result="maskedShadow"/>
      <feMerge>
        <feMergeNode in="maskedShadow"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="bevel-red" filterUnits="userSpaceOnUse" x="-5" y="-5" width="270" height="92">
      <feOffset in="SourceAlpha" dx="-1.1" dy="1.1" result="offHL"/>
      <feComposite in="SourceAlpha" in2="offHL" operator="out" result="edgeHL"/>
      <feGaussianBlur in="edgeHL" stdDeviation="0.3" result="blurHL"/>
      <feComposite in="blurHL" in2="SourceAlpha" operator="in" result="clipHL"/>
      <feFlood flood-color="#ff857a" flood-opacity="0.9" result="colHL"/>
      <feComposite in="colHL" in2="clipHL" operator="in" result="highlight"/>
      <feOffset in="SourceAlpha" dx="1.1" dy="-1.1" result="offSH"/>
      <feComposite in="SourceAlpha" in2="offSH" operator="out" result="edgeSH"/>
      <feGaussianBlur in="edgeSH" stdDeviation="0.3" result="blurSH"/>
      <feComposite in="blurSH" in2="SourceAlpha" operator="in" result="clipSH"/>
      <feFlood flood-color="#7a0000" flood-opacity="0.72" result="colSH"/>
      <feComposite in="colSH" in2="clipSH" operator="in" result="bevelShadow"/>
      <feOffset in="SourceAlpha" dx="-0.65" dy="0.65" result="offRim"/>
      <feFlood flood-color="#261212" flood-opacity="0.58" result="colRim"/>
      <feComposite in="colRim" in2="offRim" operator="in" result="darkRim"/>
      <feMerge>
        <feMergeNode in="darkRim"/>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelShadow"/>
        <feMergeNode in="highlight"/>
      </feMerge>
    </filter>
    <filter id="bevel-white" filterUnits="userSpaceOnUse" x="-5" y="-5" width="270" height="92">
      <feOffset in="SourceAlpha" dx="-1.1" dy="1.1" result="offHL"/>
      <feComposite in="SourceAlpha" in2="offHL" operator="out" result="edgeHL"/>
      <feGaussianBlur in="edgeHL" stdDeviation="0.3" result="blurHL"/>
      <feComposite in="blurHL" in2="SourceAlpha" operator="in" result="clipHL"/>
      <feFlood flood-color="#ffffff" flood-opacity="0.98" result="colHL"/>
      <feComposite in="colHL" in2="clipHL" operator="in" result="highlight"/>
      <feOffset in="SourceAlpha" dx="1.1" dy="-1.1" result="offSH"/>
      <feComposite in="SourceAlpha" in2="offSH" operator="out" result="edgeSH"/>
      <feGaussianBlur in="edgeSH" stdDeviation="0.3" result="blurSH"/>
      <feComposite in="blurSH" in2="SourceAlpha" operator="in" result="clipSH"/>
      <feFlood flood-color="#969696" flood-opacity="0.72" result="colSH"/>
      <feComposite in="colSH" in2="clipSH" operator="in" result="bevelShadow"/>
      <feOffset in="SourceAlpha" dx="-0.65" dy="0.65" result="offRim"/>
      <feFlood flood-color="#2b2525" flood-opacity="0.55" result="colRim"/>
      <feComposite in="colRim" in2="offRim" operator="in" result="darkRim"/>
      <feMerge>
        <feMergeNode in="darkRim"/>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelShadow"/>
        <feMergeNode in="highlight"/>
      </feMerge>
    </filter>
    <filter id="bevel-orange" filterUnits="userSpaceOnUse" x="-5" y="-5" width="270" height="92">
      <feOffset in="SourceAlpha" dx="-0.95" dy="0.95" result="offHL"/>
      <feComposite in="SourceAlpha" in2="offHL" operator="out" result="edgeHL"/>
      <feGaussianBlur in="edgeHL" stdDeviation="0.22" result="blurHL"/>
      <feComposite in="blurHL" in2="SourceAlpha" operator="in" result="clipHL"/>
      <feFlood flood-color="#ffd200" flood-opacity="0.95" result="colHL"/>
      <feComposite in="colHL" in2="clipHL" operator="in" result="highlight"/>
      <feOffset in="SourceAlpha" dx="0.95" dy="-0.95" result="offSH"/>
      <feComposite in="SourceAlpha" in2="offSH" operator="out" result="edgeSH"/>
      <feGaussianBlur in="edgeSH" stdDeviation="0.22" result="blurSH"/>
      <feComposite in="blurSH" in2="SourceAlpha" operator="in" result="clipSH"/>
      <feFlood flood-color="#9e2a00" flood-opacity="0.78" result="colSH"/>
      <feComposite in="colSH" in2="clipSH" operator="in" result="bevelShadow"/>
      <feMerge>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelShadow"/>
        <feMergeNode in="highlight"/>
      </feMerge>
    </filter>
  </defs>
  <g filter="url(#outer-shadow)">
    <path filter="url(#bevel-orange)" fill="#ff7800" d="M 12.0 11.1 C 12.0 10.1 12.7 9.5 13.6 9.5 H 50.8 C 51.8 9.5 52.4 10.1 52.4 11.05 C 52.4 12.0 51.8 12.6 50.8 12.6 H 15.1 V 36.8 C 15.1 37.8 14.5 38.4 13.55 38.4 C 12.6 38.4 12.0 37.8 12.0 36.8 Z"/>
    <g filter="url(#bevel-red)" fill="#d7201e" fill-rule="evenodd">
      <path d="M 24.4 20.8 H 33.4 V 33.8 H 45.0 V 24.3 L 41.5 20.8 H 50.8 V 65.4 L 45.0 67.4 V 39.8 H 33.4 V 65.4 L 27.8 67.4 V 24.3 Z"/>
      <path d="M 52.0 20.8 H 69.5 C 76.2 20.8 83.6 29.0 83.6 42.5 C 83.6 52.5 80.2 57.2 74.0 60.2 L 55.3 67.4 V 24.3 Z M 61.0 26.2 V 58.2 C 70.2 55.4 78.2 51.5 78.2 42.0 C 78.2 31.8 73.6 26.2 67.2 26.2 Z"/>
      <path d="M 188.9 20.8 H 190.2 V 53.6 H 192.8 Q 193.9 53.2 194.6 50.9 H 195.4 V 58.6 C 195.2 59.8 194.9 61.2 194.9 62.4 C 194.9 63.5 193.6 63.5 193.6 62.4 C 193.6 61.2 193.3 59.6 192.6 58.8 H 190.0 V 64.2 C 190.9 65.8 192.2 66.8 193.6 67.6 H 180.2 C 181.8 66.8 183.2 65.7 184.0 64.2 V 58.8 H 182.3 C 181.6 59.6 181.5 61.2 181.5 62.4 C 181.5 63.5 180.3 63.5 180.3 62.4 C 180.3 61.2 180.1 59.6 179.4 58.8 H 178.3 C 177.9 60.9 176.3 60.9 175.9 58.8 H 175.0 C 174.4 59.6 174.3 62.2 174.3 64.4 C 174.3 65.6 173.1 65.6 173.1 64.4 C 173.1 62.2 173.0 59.6 172.4 58.8 H 171.9 C 171.5 61.0 170.1 61.0 169.7 58.8 H 168.3 Z M 184.0 40.4 L 182.3 43.6 V 50.7 C 182.3 51.8 181.1 51.8 181.1 50.7 V 45.8 L 177.2 53.6 H 184.0 Z"/>
      <path d="M 198.2 29.2 H 206.8 V 48.6 L 217.8 44.8 V 29.2 H 224.2 V 54.3 L 217.8 56.6 V 51.4 L 201.2 56.6 V 33.0 Z"/>
    </g>
    <g filter="url(#bevel-white)" fill="#e0e0e0" fill-rule="evenodd">
      <path d="M 82.6 20.8 H 91.6 V 33.8 H 103.2 V 24.3 L 99.7 20.8 H 109.0 V 65.4 L 103.2 67.4 V 39.8 H 91.6 V 65.4 L 86.0 67.4 V 24.3 Z"/>
      <path d="M 110.2 29.2 H 118.8 V 48.6 L 129.8 44.8 V 29.2 H 136.2 V 54.3 L 129.8 56.6 V 51.4 L 113.2 56.6 V 33.0 Z"/>
      <path d="M 136.8 20.6 H 156.0 C 161.2 20.6 163.0 24.4 163.0 29.2 C 163.0 32.5 161.6 34.0 160.4 34.8 C 163.8 36.2 166.3 40.2 166.3 46.5 C 166.3 54.0 163.4 57.8 157.8 60.4 L 140.2 67.4 V 24.3 Z M 147.2 26.2 V 33.8 H 152.8 C 155.8 33.8 157.5 32.0 157.5 29.6 C 157.5 27.2 155.8 26.2 152.8 26.2 Z M 147.2 39.8 V 58.2 C 154.2 55.4 161.6 52.2 161.6 46.2 C 161.6 41.4 158.6 39.8 153.8 39.8 Z"/>
    </g>
    <path filter="url(#bevel-orange)" fill="#ff7800" d="M 232.2 47.2 C 233.15 47.2 233.75 47.8 233.75 48.75 V 73.2 C 233.75 74.2 233.1 74.8 232.15 74.8 H 198.6 C 197.6 74.8 197.0 74.2 197.0 73.25 C 197.0 72.3 197.6 71.7 198.6 71.7 H 230.65 V 48.75 C 230.65 47.8 231.25 47.2 232.2 47.2 Z"/>
  </g>
</svg>`
  const SITE_ICON_SVG = String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="3.442 15.457 185.245 159.194" width="192" height="192">
  <defs>
    <filter id="outer-shadow" filterUnits="userSpaceOnUse" x="-16" y="-16" width="224" height="224">
      <feMorphology in="SourceAlpha" operator="dilate" radius="2.0" result="haloMask"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="4.8" result="blur"/>
      <feOffset in="blur" dx="0" dy="2.2" result="offsetBlur"/>
      <feFlood flood-color="#000000" flood-opacity="0.28" result="shadowColor"/>
      <feComposite in="shadowColor" in2="offsetBlur" operator="in" result="softShadow"/>
      <feComposite in="softShadow" in2="haloMask" operator="out" result="maskedShadow"/>
      <feMerge>
        <feMergeNode in="maskedShadow"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="bevel-red" filterUnits="userSpaceOnUse" x="-10" y="-10" width="212" height="212">
      <feOffset in="SourceAlpha" dx="-2.4" dy="2.4" result="offHL"/>
      <feComposite in="SourceAlpha" in2="offHL" operator="out" result="edgeHL"/>
      <feGaussianBlur in="edgeHL" stdDeviation="0.65" result="blurHL"/>
      <feComposite in="blurHL" in2="SourceAlpha" operator="in" result="clipHL"/>
      <feFlood flood-color="#ff857a" flood-opacity="0.9" result="colHL"/>
      <feComposite in="colHL" in2="clipHL" operator="in" result="highlight"/>
      <feOffset in="SourceAlpha" dx="2.4" dy="-2.4" result="offSH"/>
      <feComposite in="SourceAlpha" in2="offSH" operator="out" result="edgeSH"/>
      <feGaussianBlur in="edgeSH" stdDeviation="0.65" result="blurSH"/>
      <feComposite in="blurSH" in2="SourceAlpha" operator="in" result="clipSH"/>
      <feFlood flood-color="#7a0000" flood-opacity="0.72" result="colSH"/>
      <feComposite in="colSH" in2="clipSH" operator="in" result="bevelShadow"/>
      <feOffset in="SourceAlpha" dx="-1.3" dy="1.3" result="offRim"/>
      <feFlood flood-color="#261212" flood-opacity="0.58" result="colRim"/>
      <feComposite in="colRim" in2="offRim" operator="in" result="darkRim"/>
      <feMerge>
        <feMergeNode in="darkRim"/>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelShadow"/>
        <feMergeNode in="highlight"/>
      </feMerge>
    </filter>
    <filter id="bevel-orange" filterUnits="userSpaceOnUse" x="-10" y="-10" width="212" height="212">
      <feOffset in="SourceAlpha" dx="-2.0" dy="2.0" result="offHL"/>
      <feComposite in="SourceAlpha" in2="offHL" operator="out" result="edgeHL"/>
      <feGaussianBlur in="edgeHL" stdDeviation="0.45" result="blurHL"/>
      <feComposite in="blurHL" in2="SourceAlpha" operator="in" result="clipHL"/>
      <feFlood flood-color="#ffd200" flood-opacity="0.95" result="colHL"/>
      <feComposite in="colHL" in2="clipHL" operator="in" result="highlight"/>
      <feOffset in="SourceAlpha" dx="2.0" dy="-2.0" result="offSH"/>
      <feComposite in="SourceAlpha" in2="offSH" operator="out" result="edgeSH"/>
      <feGaussianBlur in="edgeSH" stdDeviation="0.45" result="blurSH"/>
      <feComposite in="blurSH" in2="SourceAlpha" operator="in" result="clipSH"/>
      <feFlood flood-color="#9e2a00" flood-opacity="0.78" result="colSH"/>
      <feComposite in="colSH" in2="clipSH" operator="in" result="bevelShadow"/>
      <feMerge>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelShadow"/>
        <feMergeNode in="highlight"/>
      </feMerge>
    </filter>
  </defs>
  <g filter="url(#outer-shadow)">
    <path filter="url(#bevel-orange)" fill="#ff7800" d="M 6.0 21.4 C 6.0 19.3 7.4 18.0 9.4 18.0 H 78.6 C 80.7 18.0 82.0 19.3 82.0 21.3 C 82.0 23.3 80.7 24.6 78.6 24.6 H 12.6 V 86.6 C 12.6 88.7 11.3 90.0 9.3 90.0 C 7.3 90.0 6.0 88.7 6.0 86.6 Z"/>
    <g filter="url(#bevel-red)" fill="#d7201e" fill-rule="evenodd">
      <path transform="translate(-31.5, -10.0) scale(2.25, 2.4)" d="M 24.4 20.8 H 33.4 V 33.8 H 45.0 V 24.3 L 41.5 20.8 H 50.8 V 65.4 L 45.0 67.4 V 39.8 H 33.4 V 65.4 L 27.8 67.4 V 24.3 Z"/>
      <path transform="translate(-21.0, -10.0) scale(2.25, 2.4)" d="M 52.0 20.8 H 69.5 C 76.2 20.8 83.6 29.0 83.6 42.5 C 83.6 52.5 80.2 57.2 74.0 60.2 L 55.3 67.4 V 24.3 Z M 61.0 26.2 V 58.2 C 70.2 55.4 78.2 51.5 78.2 42.0 C 78.2 31.8 73.6 26.2 67.2 26.2 Z"/>
    </g>
    <path filter="url(#bevel-orange)" fill="#ff7800" d="M 182.7 98.0 C 184.7 98.0 186.0 99.3 186.0 101.4 V 168.6 C 186.0 170.7 184.6 172.0 182.6 172.0 H 113.4 C 111.3 172.0 110.0 170.7 110.0 168.7 C 110.0 166.7 111.3 165.4 113.4 165.4 H 179.4 V 101.4 C 179.4 99.3 180.7 98.0 182.7 98.0 Z"/>
  </g>
</svg>`
  const HEADER_WORDMARK_DATA_URI = makeSvgDataUri(HEADER_WORDMARK_SVG)
  const SITE_ICON_DATA_URI = makeSvgDataUri(SITE_ICON_SVG)
  const applySiteBranding = () => {
    try {
      for (const iconLink of document.querySelectorAll('link[rel~="icon"]')) {
        if (iconLink.getAttribute("href") !== SITE_ICON_DATA_URI) {
          iconLink.type = "image/svg+xml"
          iconLink.removeAttribute("sizes")
          iconLink.setAttribute("href", SITE_ICON_DATA_URI)
        }
      }
    } catch {
      return false
    }
    return true
  }

  // src/hdhub4u/config.js
  const CONFIG = Object.freeze({
    fetchLinksKey: "userpatch-hdhub4u-fetch-links",
    themeColor: "#0a0a0a",
    pageDiscoveryTimeoutMs: 4e3,
    pageLoaderTimeoutMs: 4e3,
    mobileLayoutBreakpointRem: 52,
    searchPagePath: "/search.html",
    mobileMenuId: "userpatch-mobile-menu",
    mobileNavigationWidth: "320px",
    storageKeys: Object.freeze({
      detailTab: "userpatch-hdhub4u-detail-tab",
      movieQualityTab: "userpatch-hdhub4u-quality-tab",
      seriesTab: "userpatch-hdhub4u-series-tab",
      openedReleases: "userpatch-hdhub4u-opened-releases",
    }),
    mobileNavigationItems: Object.freeze([
      Object.freeze(["/", "Home"]),
      Object.freeze(["menu", "Menu"]),
      Object.freeze(["search", "Search"]),
    ]),
  })
  const STYLE_ID = "userpatch-hdhub4u-maia-style"
  const FONT_STYLE_ID = "userpatch-hdhub4u-inter-font"
  const COLOR_SCHEME_META_ID = "userpatch-hdhub4u-color-scheme"
  const THEME_COLOR_META_ID = "userpatch-hdhub4u-theme-color"
  const DETAIL_PAGE_CLASS = "userpatch-detail-page"
  const HBLINKS_PAGE_CLASS = "userpatch-hblinks-page"
  const LISTING_READY_CLASS = "userpatch-listing-ready"
  const KEEP_CLASS = "userpatch-keep"

  // src/hblinks/css.js
  const HBLINKS_CSS = `
/* HUBLinks archive pages share the same dark surfaces, spacing, and type. */
html.userpatch-maia.userpatch-hblinks-page,
html.userpatch-maia.userpatch-hblinks-page body {
  min-block-size: 100%;
  margin: 0 !important;
  background: var(--maia-background) !important;
}

html.userpatch-maia.userpatch-hblinks-page body {
  min-block-size: 100dvh;
}

html.userpatch-maia.userpatch-hblinks-page #page {
  inline-size: 100%;
  max-inline-size: 100%;
  min-block-size: 100dvh;
  margin: 0;
  background: transparent;
}

/* The brand sits centered above the title, and the
   zeroed margins keep it from collapsing a gap through #page at the top. */
html.userpatch-maia.userpatch-hblinks-page #masthead.site-header {
  position: static;
  z-index: auto;
  inline-size: 100% !important;
  max-inline-size: 42rem !important;
  margin: 0 auto;
  padding: 1.25rem 1rem 0.5rem !important;
  border: 0;
  background: transparent;
}

html.userpatch-maia.userpatch-hblinks-page #masthead #header-top {
  display: flex;
  inline-size: 100% !important;
  min-block-size: 0;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin: 0 !important;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

html.userpatch-maia.userpatch-hblinks-page #masthead #header-middle {
  display: none !important;
}

html.userpatch-maia.userpatch-hblinks-page #masthead .site-branding {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}
html.userpatch-maia.userpatch-hblinks-page #masthead .userpatch-settings-trigger {
  display: inline-grid !important;
  place-items: center;
  flex: none;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--maia-foreground);
  box-shadow: none;
  cursor: pointer;
}
html.userpatch-maia.userpatch-hblinks-page #masthead .userpatch-settings-trigger:hover {
  background: var(--maia-accent);
}
html.userpatch-maia.userpatch-hblinks-page #masthead .userpatch-settings-trigger svg {
  inline-size: 1.25rem;
  block-size: 1.25rem;
}

/* WordPress custom CSS gives every div negative side margins. Bound our
   controls to their archive row or dialog before flex and grid size them. */
html.userpatch-maia.userpatch-hblinks-page :is(
  .userpatch-fetch-group,
  .userpatch-fetch-results,
  .userpatch-fetch-output,
  .userpatch-fetch-output .userpatch-btn-group,
  .userpatch-settings-dialog div
) {
  margin-inline: 0;
}
html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-option-row > .userpatch-fetch-results {
  grid-column: 1 / -1;
}
html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-actions:has(.userpatch-fetch-group) {
  flex-wrap: wrap;
}

html.userpatch-maia.userpatch-hblinks-page #masthead .site-branding,
html.userpatch-maia.userpatch-hblinks-page #masthead .site-branding a {
  margin: 0;
  /* Brand sizing matches the HubCloud redesign header. */
  color: var(--maia-foreground) !important;
  font-size: 1.35rem !important;
  font-weight: 700 !important;
  letter-spacing: -0.025em;
  text-decoration: none;
}

html.userpatch-maia.userpatch-hblinks-page #masthead .site-branding :is(p, h1, h2) {
  margin: 0;
  text-align: center;
}

html.userpatch-maia.userpatch-hblinks-page #masthead :is(.site-description, .social-top) {
  display: none !important;
}

html.userpatch-maia.userpatch-hblinks-page #masthead .menu-toggle-container {
  display: none !important;
}

html.userpatch-maia.userpatch-hblinks-page #content {
  display: block !important;
  inline-size: 100% !important;
  max-inline-size: 42rem !important;
  margin-inline: auto;
  padding-inline: calc(clamp(0.75rem, 3vw, 1.25rem) + 0.25rem) !important;
}

html.userpatch-maia.userpatch-hblinks-page #primary.content-area {
  inline-size: 100% !important;
  max-inline-size: 42rem !important;
  min-inline-size: 0;
  flex: 1 1 auto;
  margin-inline: auto;
}

html.userpatch-maia.userpatch-hblinks-page main.site-main {
  inline-size: 100% !important;
  max-inline-size: 42rem !important;
  margin: 0 auto !important;
  padding: 0;
}

html.userpatch-maia.userpatch-hblinks-page main.site-main > article.post {
  overflow: visible;
  inline-size: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--maia-foreground);
  box-shadow: none;
}

html.userpatch-maia.userpatch-hblinks-page .entry-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 0 !important;
  padding: 0;
  border: 0 !important;
  background: transparent !important;
  color: var(--maia-foreground);
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-titlebar {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 0;
  text-align: start;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-title {
  margin: 0;
  color: var(--maia-foreground) !important;
  font-size: 1.125rem !important;
  font-weight: 400 !important;
  font-family: inherit !important;
  letter-spacing: -0.025em;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-episode {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-episode span {
  display: inline-flex;
  min-block-size: 1.75rem;
  align-items: center;
  padding-inline: 0.625rem;
  border: 1px solid var(--maia-border);
  border-radius: 9999px;
  background: var(--maia-muted);
  color: var(--maia-muted-foreground);
  font-size: 0.8125rem !important;
  line-height: 1;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-options {
  inline-size: 100%;
  min-inline-size: 0;
  box-sizing: border-box;
  margin: 0 !important;
  padding: 0 !important;
  border-block-start: 1px solid var(--maia-border);
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-option-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem 1rem;
  margin: 0 !important;
  padding: 16px 0 !important;
  min-block-size: 4rem;
  min-inline-size: 0;
  border: 0 !important;
  border-block-end: 1px solid var(--maia-border) !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  /* The theme's display font stylizes digits ("480p" becomes glyph soup);
     the list reads like 4KHDHub's rows, so it uses the clean sans stack. */
  font-family: "Inter Variable", ui-sans-serif, system-ui, -apple-system,
    BlinkMacSystemFont, "Segoe UI", sans-serif !important;
  line-height: 1.4;
  text-align: start !important;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-option-title {
  min-inline-size: 0;
  overflow-wrap: anywhere;
  font-family: inherit !important;
  font-size: 1.125rem !important;
  font-weight: 400 !important;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-option-size {
  display: block;
  margin-block-start: 0.25rem;
  color: var(--maia-muted-foreground);
  font-size: 0.875rem !important;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-hblinks-actions {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.75rem;
}

html.userpatch-maia.userpatch-hblinks-page[data-userpatch-fetch-links] a.userpatch-hblinks-action.userpatch-fetch-original {
  display: none;
}

html.userpatch-maia.userpatch-hblinks-page .userpatch-settings-dialog :is(h2, .userpatch-settings-row, .userpatch-settings-description) {
  font-family: "Inter Variable", ui-sans-serif, system-ui, sans-serif !important;
}

/* Flat icon actions like the 4KHDHub release rows: no pill chrome, the
   provider mark is the button. */
html.userpatch-maia.userpatch-hblinks-page a.userpatch-hblinks-action {
  display: inline-flex;
  min-inline-size: 2.75rem;
  min-block-size: 2.75rem;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  font-size: 0.875rem !important;
  font-weight: 500;
  line-height: 1;
  text-decoration: none !important;
  overflow: visible !important;
  transition:
    opacity 140ms ease,
    transform 140ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia.userpatch-hblinks-page a.userpatch-hblinks-action:hover {
    opacity: 0.78;
  }
}

html.userpatch-maia.userpatch-hblinks-page a.userpatch-hblinks-action:active {
  transform: scale(0.95);
}

html.userpatch-maia.userpatch-hblinks-page a.userpatch-hblinks-action :is(img, .userpatch-telegram-icon) {
  display: block !important;
  margin: 0 !important;
  inline-size: 36px !important;
  block-size: 36px !important;
  object-fit: contain;
}

@media (max-width: 40rem) {
  html.userpatch-maia.userpatch-hblinks-page #content {
    padding-inline: calc(clamp(0.75rem, 3vw, 1.25rem) + 0.25rem) !important;
  }

}

html.userpatch-maia.userpatch-hblinks-page #content {
  margin-block: 0 !important;
  box-sizing: border-box;
  padding-block: 1rem 0.5rem !important;
}
html.userpatch-maia.userpatch-hblinks-page :is(#secondary, #colophon, .entry-header, .entry-footer, .post-navigation, #comments) {
  display: none !important;
}
html.userpatch-maia.userpatch-hblinks-page #masthead .site-branding a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  font-family: "Inter Variable", ui-sans-serif, system-ui, sans-serif !important;
  line-height: 38px;
}
html.userpatch-maia.userpatch-hblinks-page #masthead .userpatch-hblinks-logo {
  display: block;
  inline-size: 38px;
  block-size: 38px;
  flex: none;
  margin: 0;
}
html.userpatch-maia.userpatch-hblinks-page #page > br {
  display: none !important;
}
`

  // src/shared/detail-info.js
  const createDetailInfoList = (entries) => {
    const list = document.createElement("dl")
    list.className = "userpatch-info-list"
    list.id = "userpatch-detail-info-list"
    const seen = new Set()
    for (const [label, rawValue] of entries) {
      const value = (rawValue || "").trim().replaceAll(/\s+/g, " ")
      if (!value || seen.has(label)) {
        continue
      }
      seen.add(label)
      const term = document.createElement("dt")
      term.textContent = `${label}:`
      const description = document.createElement("dd")
      description.textContent = value
      list.append(term, description)
    }
    return list
  }
  const DETAIL_INFO_CSS = `
html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info {
  container: detail-info / inline-size;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  align-items: baseline;
  gap: 0.65rem 0.5rem;
  margin: 0;
  padding: 0;
  font-family: "Inter Variable", ui-sans-serif, system-ui, sans-serif !important;
  font-style: normal !important;
  font-size: 14px !important;
  line-height: 1.45;
  text-align: start;
}
html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list > dt {
  margin: 0;
  padding: 0;
  font-family: inherit !important;
  font-style: normal !important;
  font-size: inherit !important;
  line-height: inherit !important;
  font-weight: 400 !important;
  color: var(--maia-foreground) !important;
  -webkit-text-fill-color: currentColor !important;
}
html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list > dd {
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  font-family: inherit !important;
  font-style: normal !important;
  font-size: inherit !important;
  line-height: inherit !important;
  font-weight: 400 !important;
  color: var(--maia-muted-foreground) !important;
  -webkit-text-fill-color: currentColor !important;
  overflow-wrap: anywhere;
}
/* The site's late label formatter inserts styled spans into our terms.
   Keep their text consistent with the term even after that formatter runs. */
html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list > :is(dt, dd) :where(*) {
  color: inherit !important;
  -webkit-text-fill-color: currentColor !important;
  font-family: inherit !important;
  font-size: inherit !important;
  font-style: inherit !important;
  font-weight: inherit !important;
  line-height: inherit !important;
}
@media (min-width: 761px) {
  html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list {
    font-size: 18px !important;
  }
}
@container detail-info (max-width: 36rem) {
  html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.25rem;
  }
  html.userpatch-maia.userpatch-detail-page body .userpatch-detail-info #userpatch-detail-info-list > dd:not(:last-child) {
    margin-block-end: 0.875rem;
  }
}
html.userpatch-maia .userpatch-mode-tab svg,
html.userpatch-maia.userpatch-detail-page .userpatch-detail-tabs .userpatch-quality-tab svg {
  width: 1rem !important;
  height: 1rem !important;
  inline-size: 1rem !important;
  block-size: 1rem !important;
  flex: 0 0 1rem !important;
}
`

  // src/shared/mobile-menu.js
  const createMobileMenu = (id, logo, siteName, closeIcon) => {
    const menu = document.createElement("dialog")
    menu.className = "userpatch-mobile-menu"
    menu.id = id
    menu.setAttribute("aria-label", "Site menu")
    const header = document.createElement("header")
    header.className = "userpatch-mobile-menu-header"
    const brand = document.createElement("a")
    brand.className = "userpatch-mobile-menu-brand"
    brand.href = "/"
    brand.dataset.noSwup = ""
    const image = document.createElement("img")
    image.src = logo
    image.alt = siteName
    brand.append(image)
    const close = document.createElement("button")
    close.type = "button"
    close.className = "userpatch-mobile-menu-close"
    close.autofocus = true
    close.setAttribute("aria-label", "Close menu")
    close.append(closeIcon)
    close.addEventListener("click", () => menu.close())
    header.append(brand, close)
    menu.append(header)
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a[href]")) {
        menu.close()
      }
    })
    return menu
  }
  const bindMobileMenuButton = (button, id, openMenu) => {
    button.setAttribute("aria-haspopup", "dialog")
    button.setAttribute("aria-controls", id)
    button.addEventListener("click", openMenu)
  }
  const MOBILE_MENU_CSS = `
html.userpatch-maia .userpatch-mobile-menu[open] {
  position: fixed;
  inset: 0;
  display: flex;
  inline-size: 100%;
  block-size: 100%;
  max-inline-size: none;
  max-block-size: none;
  flex-direction: column;
  box-sizing: border-box;
  margin: 0;
  padding: max(0.75rem, env(safe-area-inset-top, 0px))
    max(0.75rem, env(safe-area-inset-right, 0px))
    max(0.75rem, env(safe-area-inset-bottom, 0px))
    max(0.75rem, env(safe-area-inset-left, 0px));
  overflow: hidden;
  overscroll-behavior: contain;
  border: 0;
  background: var(--maia-background);
  color: var(--maia-foreground);
}

html.userpatch-maia .userpatch-mobile-menu-header {
  display: flex;
  min-block-size: 3.5rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0 0.5rem 0.75rem;
  border-bottom: 1px solid var(--maia-border);
}

html.userpatch-maia .userpatch-mobile-menu-close {
  display: inline-flex;
  inline-size: 2.5rem;
  block-size: 2.5rem;
  flex: none;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--maia-foreground);
  cursor: pointer;
}
html.userpatch-maia .userpatch-mobile-menu-close:focus-visible {
  outline: 2px solid var(--maia-ring) !important;
  outline-offset: -2px;
  box-shadow: none !important;
}
html.userpatch-maia .userpatch-mobile-menu::backdrop {
  overflow: hidden;
  overscroll-behavior: contain;
}

html.userpatch-maia .userpatch-mobile-menu-brand img {
  display: block;
  inline-size: 7rem;
  block-size: 2.5rem;
  object-fit: contain;
}

`

  // src/shared/mode-tabs.js
  const createModeTab = (label, icon) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "userpatch-mode-tab"
    const text = document.createElement("span")
    text.textContent = label
    button.append(text, icon)
    return button
  }
  const modeTabsCss = (mobileLayoutBreakpointRem) => `
html.userpatch-maia .userpatch-mode-tabs,
html.userpatch-maia .userpatch-quality-tabs {
  position: relative;
  display: inline-flex;
  inline-size: fit-content;
  max-inline-size: 100%;
  align-items: center;
  gap: 2px;
  overflow: hidden !important;
  padding: 0.25rem;
  border-radius: 1rem;
  isolation: isolate;
  box-sizing: border-box;
}

/* Scroll the whole glass group so its indicator and border stay aligned. */
html.userpatch-maia .userpatch-mode-scroll {
  flex: 0 1 auto;
  min-inline-size: 0;
  inline-size: fit-content;
  max-inline-size: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 1rem;
  scrollbar-width: none;
}
html.userpatch-maia .userpatch-mode-scroll::-webkit-scrollbar {
  display: none;
}
html.userpatch-maia .userpatch-mode-scroll > .userpatch-mode-tabs {
  inline-size: max-content;
  max-inline-size: none;
  margin: 0;
}
@media (max-width: ${mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-mode-scroll {
    inline-size: calc(100% + 2 * var(--maia-gutter));
    max-inline-size: none;
    margin-inline: calc(-1 * var(--maia-gutter));
    border-radius: 0;
  }
  html.userpatch-maia .userpatch-mode-scroll > .userpatch-mode-tabs {
    display: flex;
    margin-inline: auto;
  }
}

html.userpatch-maia .userpatch-mode-tabs::before,
html.userpatch-maia .userpatch-quality-tabs::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: inherit;
  background: var(--maia-control-surface, color-mix(in oklch, var(--maia-card) 60%, transparent));
  box-shadow: var(--maia-glass-shadow, 0 10px 40px rgb(0 0 0 / 0.2));
  backdrop-filter: saturate(2.2) blur(16px);
  -webkit-backdrop-filter: saturate(2.2) blur(16px);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-mode-tabs::after,
html.userpatch-maia .userpatch-quality-tabs::after {
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0.5px 0.5px var(--maia-foreground),
    inset 0.5px -0.5px var(--maia-foreground),
    inset -0.5px 0.5px var(--maia-foreground),
    inset -0.5px -0.5px var(--maia-foreground);
  opacity: var(--maia-control-border-opacity, 0.2);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-mode-tab,
html.userpatch-maia .userpatch-quality-tab {
  position: relative;
  z-index: 2;
  display: inline-flex;
  margin: 0;
  block-size: 2.5rem !important;
  min-block-size: 2.5rem !important;
  max-block-size: 2.5rem !important;
  box-sizing: border-box !important;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 4px !important;
  padding: 0 0.875rem !important;
  border: 0 !important;
  border-radius: 0.75rem !important;
  background: transparent !important;
  color: var(--maia-muted-foreground) !important;
  font: inherit;
  font-size: 0.875rem !important;
  font-weight: 500 !important;
  letter-spacing: normal !important;
  line-height: 1 !important;
  white-space: nowrap !important;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  transition:
    transform 140ms var(--ease-out),
    color 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-mode-tab[aria-pressed="true"],
html.userpatch-maia .userpatch-quality-tab[aria-pressed="true"] {
  border-color: transparent !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
}

html.userpatch-maia .userpatch-mode-tab svg {
  flex: 0 0 1rem;
  inline-size: 1rem;
  block-size: 1rem;
  color: currentColor;
  fill: none;
}

html.userpatch-maia .userpatch-mode-indicator,
html.userpatch-maia .userpatch-quality-indicator {
  position: absolute;
  z-index: 0;
  inset-block-start: 0;
  inset-inline-start: 0;
  display: block;
  inline-size: 100px;
  block-size: 36px;
  border-radius:
    var(--userpatch-quality-radius-x, var(--userpatch-mode-radius-x, 0.75rem)) /
    var(--userpatch-quality-radius-y, var(--userpatch-mode-radius-y, 0.75rem));
  opacity: 0;
  pointer-events: none;
  transform-origin: left top;
  transition: opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-mode-indicator {
  background: var(--maia-selection-bg, rgb(255 255 255 / 0.15));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px rgb(255 255 255 / 0.12));
  transform: translate3d(
      var(--userpatch-mode-x, 0px),
      var(--userpatch-mode-y, 0px),
      0
    )
    scale(
      var(--userpatch-mode-scale-x, 1),
      var(--userpatch-mode-scale-y, 1)
    );
}

html.userpatch-maia .userpatch-quality-indicator {
  background: var(--maia-selection-bg, rgb(255 255 255 / 0.15));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px rgb(255 255 255 / 0.12));
  transform: translate3d(
      var(--userpatch-quality-x, 0px),
      var(--userpatch-quality-y, 0px),
      0
    )
    scale(
      var(--userpatch-quality-scale-x, 1),
      var(--userpatch-quality-scale-y, 1)
    );
}

html.userpatch-maia .userpatch-mode-tabs .userpatch-mode-indicator[data-ready="true"],
html.userpatch-maia .userpatch-mode-tabs .userpatch-quality-indicator[data-ready="true"],
html.userpatch-maia .userpatch-quality-tabs .userpatch-quality-indicator[data-ready="true"] {
  opacity: 1;
}

html.userpatch-maia .userpatch-mode-tabs .userpatch-mode-indicator[data-animate="true"],
html.userpatch-maia .userpatch-mode-tabs .userpatch-quality-indicator[data-animate="true"],
html.userpatch-maia .userpatch-quality-tabs .userpatch-quality-indicator[data-animate="true"] {
  transition:
    transform 240ms cubic-bezier(0.77, 0, 0.175, 1),
    opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-quality-tabs[hidden] {
  display: none !important;
}

html.userpatch-maia .userpatch-quality-tab[data-tab-content="label"] {
  min-inline-size: 3rem;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-mode-tab:hover:not(:disabled),
  html.userpatch-maia .userpatch-quality-tab:hover:not(:disabled) {
    color: var(--maia-foreground) !important;
  }
}

html.userpatch-maia .userpatch-mode-tab:active:not(:disabled),
html.userpatch-maia .userpatch-quality-tab:active:not(:disabled) {
  transform: scale(0.96);
}

html.userpatch-maia .userpatch-mode-tab:focus-visible,
html.userpatch-maia .userpatch-quality-tab:focus-visible {
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

html.userpatch-maia .userpatch-quality-tab:disabled {
  color: var(--maia-muted-foreground);
  cursor: not-allowed;
}

html.userpatch-maia .userpatch-quality-tab img {
  display: block;
  inline-size: auto;
  block-size: 1.125rem;
  filter: invert(1);
}

html.userpatch-maia .userpatch-quality-tab:disabled img {
  filter: invert(1) grayscale(1) opacity(0.45);
}

@media (max-width: ${mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-mode-tabs {
    inline-size: fit-content;
    max-inline-size: 100%;
    margin-inline: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  html.userpatch-maia :is(.userpatch-mode-tab, .userpatch-mode-indicator) {
    transition: none;
  }
}
`

  // src/shared/poster-frame.js
  const POSTER_FRAME_CSS = `
html.userpatch-maia :is(.movie-card-image, .content-sidebar .poster-image,
  .userpatch-poster-frame, main#main-content.userpatch-listing-ready li.thumb figure > a) {
  position: relative;
}

html.userpatch-maia :is(.movie-card-image, .content-sidebar .poster-image,
  .userpatch-poster-frame, main#main-content.userpatch-listing-ready li.thumb figure > a)::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  box-shadow: var(--maia-poster-gloss);
  pointer-events: none;
}
`

  // src/shared/progressive-images.js
  const preparedImages = new WeakSet()
  const pendingImages = new Map()
  let imageObserver = null
  const getSmallImageUrl = (source) => {
    try {
      const url = new URL(source, location.href)
      if (
        url.hostname === "image.tmdb.org" &&
        /^\/t\/p\/(w\d+|original)\//.test(url.pathname)
      ) {
        url.pathname = url.pathname.replace(/^\/t\/p\/[^/]+\//, "/t/p/w92/")
        return url.href
      }
    } catch {}
    return source
  }
  const setupProgressiveImage = (img, highResUrl) => {
    if (!(img instanceof HTMLImageElement) || preparedImages.has(img)) {
      return
    }
    preparedImages.add(img)
    img.classList.add("userpatch-progressive-image")
    img.draggable = false
    img.decoding = "async"
    const original = img.src
    const full = highResUrl || original
    const finish = () => img.classList.add("userpatch-image-loaded")
    if (img.complete && img.naturalWidth && full === original) {
      finish()
      return
    }
    const start = () => {
      const small =
        highResUrl || img.srcset ? original : getSmallImageUrl(original)
      let upgrading = false
      const upgrade = () => {
        if (upgrading) {
          return
        }
        upgrading = true
        img.removeEventListener("load", upgrade)
        img.removeEventListener("error", upgrade)
        const high = new Image()
        high.decoding = "async"
        high.fetchPriority = img.fetchPriority
        high.addEventListener(
          "load",
          async () => {
            try {
              await high.decode()
            } catch {}
            if (img.isConnected) {
              img.src = full
              finish()
            }
          },
          { once: true }
        )
        high.addEventListener("error", finish, { once: true })
        high.src = full
      }
      if (small !== full) {
        img.addEventListener("load", upgrade, { once: true })
        img.addEventListener("error", upgrade, { once: true })
        img.src = small
        if (img.complete && img.naturalWidth) {
          img.removeEventListener("load", upgrade)
          img.removeEventListener("error", upgrade)
          upgrade()
        }
      } else if (img.complete && img.naturalWidth) {
        finish()
      } else {
        img.addEventListener("load", finish, { once: true })
        img.addEventListener("error", finish, { once: true })
      }
    }
    if (img.loading === "lazy" && "IntersectionObserver" in window) {
      imageObserver ||= new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              imageObserver.unobserve(entry.target)
              pendingImages.get(entry.target)?.()
              pendingImages.delete(entry.target)
            }
          }
        },
        { rootMargin: "200px" }
      )
      pendingImages.set(img, start)
      imageObserver.observe(img)
    } else {
      start()
    }
  }
  const PROGRESSIVE_IMAGE_CSS = `
html.userpatch-maia img.userpatch-progressive-image {
  filter: blur(10px) !important;
  opacity: 0.85;
  transition: filter 280ms ease, opacity 280ms ease !important;
}
html.userpatch-maia img.userpatch-progressive-image.userpatch-image-loaded {
  filter: none !important;
  opacity: 1 !important;
}
@media (prefers-reduced-motion: reduce) {
  html.userpatch-maia img.userpatch-progressive-image { transition: none !important; }
}
`
  window.addEventListener("pagehide", () => imageObserver?.disconnect())
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      for (const image of pendingImages.keys()) {
        if (image.isConnected) {
          imageObserver?.observe(image)
        } else {
          pendingImages.delete(image)
        }
      }
    }
  })

  // src/shared/trailer.js
  const findTrailerUrl = (root) => {
    const candidate =
      root.querySelector("[data-trailer-url]")?.dataset.trailerUrl
    const links = Array.from(root.querySelectorAll("a[href]"))
      .filter((link) => /trailer/i.test(link.textContent))
      .map((link) => link.href)
    const frames = Array.from(root.querySelectorAll("iframe[src]")).map(
      (frame) => frame.getAttribute("src")
    )
    for (const source of [candidate, ...links, ...frames]) {
      try {
        const url = new URL(source, location.href)
        let id = ""
        if (
          /^(www\.)?(youtube\.com|youtube-nocookie\.com)$/.test(url.hostname)
        ) {
          id =
            url.searchParams.get("v") ||
            url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ||
            ""
        } else if (url.hostname === "youtu.be") {
          id = url.pathname.slice(1)
        }
        if (/^[\w-]{11}$/.test(id)) {
          return `https://www.youtube-nocookie.com/embed/${id}`
        }
        if (/^(?:player\.)?vimeo\.com$/.test(url.hostname)) {
          const video = url.pathname.match(/^\/(?:video\/)?(\d+)\/?$/)?.[1]
          if (video) {
            return `https://player.vimeo.com/video/${video}`
          }
        }
      } catch {}
    }
    return null
  }
  const createTrailer = (url) => {
    if (!url) {
      return null
    }
    const section = document.createElement("div")
    section.className = "userpatch-trailer"
    const frame = document.createElement("div")
    frame.className = "userpatch-trailer-frame"
    const player = document.createElement("iframe")
    player.src = url
    player.title = "Trailer"
    player.loading = "lazy"
    player.allow = "encrypted-media; fullscreen; picture-in-picture"
    player.allowFullscreen = true
    player.referrerPolicy = "strict-origin-when-cross-origin"
    frame.append(player)
    section.append(frame)
    return section
  }
  const TRAILER_CSS = `
html.userpatch-maia .userpatch-detail-info .userpatch-trailer {
  display: block;
  inline-size: 100%;
  margin: 1.5rem 0 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
@media (min-width: 52.01rem) {
  html.userpatch-maia .userpatch-detail-info .userpatch-trailer {
    max-inline-size: 640px;
  }
}
html.userpatch-maia .userpatch-trailer-frame {
  aspect-ratio: 16 / 9;
  inline-size: 100%;
  overflow: clip;
  border: 0 !important;
  box-shadow: none !important;
  border-radius: 1rem;
  background: var(--maia-card);
}
html.userpatch-maia .userpatch-trailer-frame > iframe {
  display: block !important;
  position: static !important;
  inline-size: 100% !important;
  block-size: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
}
`

  // src/hdhub4u/images.js
  const recoveredPosters = new WeakSet()
  const setupPosterRecovery = (image) => {
    if (recoveredPosters.has(image)) {
      return
    }
    recoveredPosters.add(image)
    let retried = false
    const parent = image.parentElement
    const showFallback = () => {
      if (!parent || parent.querySelector(".userpatch-poster-fallback")) {
        return
      }
      const fallback = document.createElement("span")
      fallback.className = "userpatch-poster-fallback"
      fallback.textContent = "Poster unavailable"
      parent.classList.add("userpatch-poster-missing")
      parent.append(fallback)
    }
    const failed = () => {
      if (!retried) {
        retried = true
        try {
          const url = new URL(image.currentSrc || image.src)
          if (
            url.hostname === "myimg.bid" &&
            url.pathname.startsWith("/images/")
          ) {
            url.hostname = "myimg.click"
            image.removeAttribute("srcset")
            image.src = url.href
            return
          }
        } catch {}
      }
      showFallback()
    }
    image.addEventListener("error", failed)
    image.addEventListener("load", () => {
      parent?.classList.remove("userpatch-poster-missing")
      parent?.querySelector(".userpatch-poster-fallback")?.remove()
    })
    if (image.complete && !image.naturalWidth) {
      failed()
    }
  }
  const POSTER_RECOVERY_CSS = `
html.userpatch-maia li.thumb .userpatch-poster-missing {
  position: relative;
}
html.userpatch-maia li.thumb .userpatch-poster-missing > img {
  visibility: hidden !important;
}
html.userpatch-maia li.thumb .userpatch-poster-fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  text-align: center;
  background: var(--maia-card);
  color: var(--maia-muted-foreground);
  font: 400 0.875rem/1.45 "Inter Variable", ui-sans-serif, system-ui, sans-serif;
}
`

  // src/hdhub4u/landing.js
  const isLandingPage = () =>
    Boolean(
      document.querySelector("#xwrapper .mwh-logox a.new-tab img") &&
      document.querySelector("#action-button a.new-tab") &&
      document.querySelector("#stx")
    ) || Boolean(document.getElementById("userpatch-landing"))
  let landingRedirected = false
  const redirectLandingPage = () => {
    if (landingRedirected) {
      return true
    }
    if (
      location.pathname !== "/" ||
      new URLSearchParams(location.search).has("re")
    ) {
      return false
    }
    for (const script of document.querySelectorAll("script:not([src])")) {
      const source = script.textContent
      const route = source.match(
        /\b_pg\s*=\s*["'](\/\?re=hdhub&t=\d+)["']/
      )?.[1]
      if (
        route &&
        source.includes('querySelectorAll("a.new-tab")') &&
        /(?:\?|:)\s*_pg\b/.test(source)
      ) {
        landingRedirected = true
        location.replace(route)
        return true
      }
    }
    return false
  }
  const ensureLandingPage = () => {
    document.documentElement.classList.add("userpatch-landing-page")
    if (!document.getElementById("userpatch-landing")) {
      const action = document.querySelector("#action-button a.new-tab")
      const brand = document.querySelector(".mwh-logox a.new-tab")
      const status = document.getElementById("stx")
      if (!action || !brand || !status) {
        return false
      }
      const root = document.createElement("main")
      root.id = "userpatch-landing"
      const image = document.createElement("img")
      image.src = HEADER_WORDMARK_DATA_URI
      image.alt = "HDHub4u"
      image.width = 180
      image.height = 55
      brand.replaceChildren(image)
      brand.classList.add("userpatch-landing-brand")
      for (const control of [brand, action]) {
        control.setAttribute("role", "button")
        control.tabIndex = 0
        control.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            control.click()
          }
        })
      }
      const label = document.createElement("span")
      label.textContent = "View Full Site"
      action.replaceChildren(createLucideIcon("external-link"), label)
      action.classList.add("userpatch-landing-action")
      const header = document.createElement("header")
      header.append(brand)
      const footer = document.createElement("footer")
      const copyright = document.querySelector(".copyright")
      if (copyright) {
        footer.append(copyright)
      }
      root.append(header, action, status, footer)
      document.body.append(root)
    }
    const footer = document.querySelector("#userpatch-landing footer")
    const copyright = document.querySelector("#xwrapper .copyright")
    if (footer && copyright) {
      footer.append(copyright)
    }
    watchRefreshNotice()
    return true
  }
  let refreshObserver = null
  let lifecycleBound = false
  const normalizeRefreshNotice = () => {
    for (const notice of document.querySelectorAll("body > div")) {
      if (
        notice.textContent.trim() ===
          "New version available! Click to refresh" &&
        (notice.style.position === "fixed" ||
          notice.classList.contains("userpatch-landing-refresh"))
      ) {
        notice.classList.add("userpatch-landing-refresh")
        notice.setAttribute("role", "button")
        notice.tabIndex = 0
        if (!notice.dataset.userpatchKeyboard) {
          notice.dataset.userpatchKeyboard = "true"
          notice.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              notice.click()
            }
          })
        }
      }
    }
  }
  const watchRefreshNotice = () => {
    normalizeRefreshNotice()
    if (refreshObserver) {
      return
    }
    refreshObserver = new MutationObserver(normalizeRefreshNotice)
    refreshObserver.observe(document.body, { childList: true })
    if (!lifecycleBound) {
      lifecycleBound = true
      window.addEventListener("pagehide", () => {
        refreshObserver?.disconnect()
        refreshObserver = null
      })
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
          watchRefreshNotice()
        }
      })
    }
  }
  const LANDING_CSS = `
html.userpatch-landing-page body {
  display: block !important;
  min-block-size: 100dvh !important;
  margin: 0 !important;
  background: var(--maia-background) !important;
}
html.userpatch-landing-page #xwrapper { display: none !important; }
html.userpatch-landing-page #userpatch-landing {
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  max-inline-size: 42rem;
  min-block-size: 100dvh;
  box-sizing: border-box;
  margin-inline: auto;
  padding: 1.25rem 1.5rem;
  gap: 1rem;
  font-family: "Inter Variable", ui-sans-serif, system-ui, sans-serif !important;
}
html.userpatch-landing-page #userpatch-landing > header {
  min-block-size: 46px;
}
html.userpatch-landing-page .userpatch-landing-brand {
  display: flex;
  justify-content: center;
  margin: 0;
}
html.userpatch-landing-page .userpatch-landing-brand img {
  display: block;
  inline-size: 180px;
  block-size: 38px;
  object-fit: contain;
}
html.userpatch-landing-page #userpatch-landing .userpatch-landing-action {
  display: flex !important;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  min-block-size: 56px;
  padding: 0.75rem 1rem !important;
  ${KUMO_PRIMARY_BUTTON_TOKENS}
  ${KUMO_BUTTON_PAINT}
  font: 400 18px/1.45 "Inter Variable", ui-sans-serif, system-ui, sans-serif !important;
  text-decoration: none !important;
  transform: none !important;
  cursor: pointer;
}
html.userpatch-landing-page #userpatch-landing .userpatch-landing-action > span {
  font: inherit !important;
}
html.userpatch-landing-page .userpatch-landing-action svg {
  inline-size: 20px; block-size: 20px; flex: none;
}
html.userpatch-landing-page #userpatch-landing footer {
  margin-block-start: auto !important;
  padding-block-start: 1rem;
  text-align: center !important;
}
html.userpatch-landing-page #userpatch-landing .copyright {
  margin: 0 !important;
  text-align: center !important;
  color: var(--maia-muted-foreground) !important;
}
html.userpatch-landing-page #stx { display: none !important; }
html.userpatch-landing-page #stx { text-align: center; }
html.userpatch-landing-page #stx h5 { margin: 0 !important; }
html.userpatch-landing-page .userpatch-landing-refresh {
  position: static !important;
  max-inline-size: 39rem;
  box-sizing: border-box;
  margin: 1rem auto !important;
  padding: 0.75rem 1rem !important;
  border: 1px solid var(--maia-border);
  border-radius: 0.625rem;
  background: var(--maia-secondary) !important;
  color: var(--maia-foreground) !important;
  text-align: center;
}
html.userpatch-landing-page :is(.userpatch-landing-action, .userpatch-landing-refresh):focus-visible {
  outline: 2px solid currentColor !important;
  outline-offset: 3px;
}
@media (hover: hover) and (pointer: fine) {
  html.userpatch-landing-page .userpatch-landing-action:hover {
    --userpatch-button-tint: 22%;
  }
}
`

  // src/hdhub4u/screenshot-viewer.js
  let viewer = null
  const resetScreenshotViewer = () => {
    if (viewer?.open) {
      viewer.close()
    }
    viewer?.remove()
    viewer = null
  }
  const openScreenshotViewer = (source, alt, fallback) => {
    if (!viewer) {
      viewer = document.createElement("dialog")
      viewer.className = "userpatch-screenshot-viewer"
      viewer.setAttribute("aria-label", "Screenshot viewer")
      const close = document.createElement("button")
      close.type = "button"
      close.autofocus = true
      close.setAttribute("aria-label", "Close fullscreen screenshot")
      const image = document.createElement("img")
      image.decoding = "async"
      image.addEventListener("error", () => {
        const fallbackUrl = image.dataset.fallback
        if (fallbackUrl && image.src !== fallbackUrl) {
          image.src = fallbackUrl
        }
      })
      close.append(image)
      close.addEventListener("click", () => viewer.close())
      viewer.append(close)
      document.body.append(viewer)
    }
    const image = viewer.querySelector("img")
    image.alt = alt || "Screenshot"
    image.dataset.fallback = fallback || ""
    image.src = source
    viewer.showModal()
  }
  const SCREENSHOT_VIEWER_CSS = `
html.userpatch-maia dialog.userpatch-screenshot-viewer {
  position: fixed; inset: 0; inline-size: 100%; block-size: 100dvh;
  max-inline-size: none; max-block-size: none; margin: 0; padding: 0;
  border: 0; background: #0a0a0a; color: #fafafa;
}
html.userpatch-maia dialog.userpatch-screenshot-viewer:modal { overscroll-behavior: contain; }
html.userpatch-maia dialog.userpatch-screenshot-viewer::backdrop {
  background: #0a0a0a; overflow: hidden; overscroll-behavior: contain;
}
html.userpatch-maia dialog.userpatch-screenshot-viewer button {
  display: grid; place-items: center; inline-size: 100%; block-size: 100%;
  max-inline-size: none; margin: 0; padding: 0; border: 0; border-radius: 0;
  background: transparent; cursor: zoom-out;
}
html.userpatch-maia dialog.userpatch-screenshot-viewer button:focus-visible {
  outline: 2px solid #fafafa; outline-offset: -4px;
}
html.userpatch-maia dialog.userpatch-screenshot-viewer img {
  display: block; inline-size: 100%; block-size: 100%;
  max-inline-size: 100% !important; max-block-size: 100dvh !important;
  margin: 0; object-fit: contain;
}
html.userpatch-maia .userpatch-screenshot { cursor: zoom-in; }
`

  // src/shared/results-grid.js
  const RESULTS_GRID_CSS = `
html.userpatch-maia .card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  grid-auto-rows: 1fr;
  align-items: stretch;
  column-gap: 1rem !important;
  row-gap: 2rem !important;
  padding: 0 !important;
}

html.userpatch-maia .movie-card {
  display: flex;
  min-inline-size: 0;
  flex-direction: column;
  align-items: stretch;
  overflow: visible;
  gap: 0;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  box-shadow: none !important;
  text-decoration: none !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-image {
  position: relative;
  display: block;
  inline-size: 100%;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid var(--maia-poster-border) !important;
  border-radius: 1rem !important;
  background: var(--maia-muted) !important;
  box-shadow: var(--maia-card-depth-shadow) !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-image > img {
  position: absolute;
  inset: 0;
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  transform: none !important;
  transition: none !important;
}

html.userpatch-maia .quality-badges,
html.userpatch-maia .movie-card-overlay {
  display: none !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-content {
  display: flex;
  min-block-size: 3rem;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 0.25rem;
  align-items: center;
  padding: 0.75rem 0.25rem 0 !important;
  background: transparent !important;
  color: var(--maia-card-foreground) !important;
}

html.userpatch-maia .movie-card-title {
  display: -webkit-box;
  overflow: hidden;
  margin: 0 !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  text-align: center !important;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

html.userpatch-maia .movie-card-meta {
  padding-block-start: 0.125rem !important;
  color: var(--maia-muted-foreground) !important;
  font-size: 1rem !important;
  line-height: 1.4 !important;
  text-align: center;
}

html.userpatch-maia .pagination-container {
  display: flex;
  justify-content: center;
  margin-block: 2rem 1rem !important;
}

html.userpatch-maia .pagination {
  display: flex;
  align-items: center;
  gap: 0.375rem !important;
  border: 0 !important;
  background: transparent !important;
}

html.userpatch-maia .pagination-item,
html.userpatch-maia .page-item,
html.userpatch-maia .page-link {
  display: inline-flex;
  inline-size: 2.5rem;
  min-inline-size: 2.5rem;
  block-size: 2.5rem;
  min-block-size: 2.5rem;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  border: 1px solid transparent !important;
  border-radius: var(--maia-radius-xl) !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 500 !important;
  text-decoration: none !important;
  transition:
    transform 140ms var(--ease-out),
    background-color 140ms ease,
    border-color 140ms ease;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .pagination-item:hover,
  html.userpatch-maia .page-link:hover {
    background: var(--maia-muted) !important;
  }
}

html.userpatch-maia .pagination-item:active,
html.userpatch-maia .page-link:active {
  transform: scale(0.96);
  background: var(--maia-muted) !important;
}

html.userpatch-maia .pagination-item.active,
html.userpatch-maia .page-item.active .page-link,
html.userpatch-maia .page-link[aria-current="page"] {
  border-color: var(--maia-border) !important;
  background: color-mix(in oklch, var(--maia-input) 30%, transparent) !important;
  color: var(--maia-foreground) !important;
}

@media (max-width: 46rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 0.75rem !important;
    row-gap: 1.5rem !important;
  }
}

@media (min-width: 40rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }

  html.userpatch-maia .movie-card-image {
    border-radius: 1.5rem !important;
  }
}

@media (min-width: 48rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  }
}

@media (min-width: 64rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
  }
}
`

  // src/hdhub4u/titles.js
  const parseDisplayTitle = (source) => {
    const original = normalizeText(source)
    const season = original.match(
      /\(Seasons?\s+(\d{1,2})(?:\s*[-–&]\s*(?:Season\s*)?(\d{1,2}))?\)/i
    )
    const year = original.match(/\((?:19|20)\d{2}\)/)
    const boundary =
      season?.index ?? (year ? year.index + year[0].length : null)
    const title =
      boundary === null
        ? original
        : original.slice(0, boundary).trim() || original
    const metadata = season
      ? original.slice(season.index + season[0].length)
      : ""
    const complete =
      /\b(?:all\s+episodes|complete(?:d)?(?:\s+season)?|season\s+finale)\b/i.test(
        metadata
      )
    const episode = metadata.match(
      /\bEP(?:ISODES?)?\s*[-:]?\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s+ADDED\b/i
    )
    const ongoing = Boolean(
      season && episode && Number(episode[2] || episode[1]) > 0 && !complete
    )
    const pad = (value) => String(Number(value)).padStart(2, "0")
    let progress = season ? `S${pad(season[1])}` : ""
    if (season?.[2]) {
      progress += `-S${pad(season[2])}`
    }
    if (ongoing) {
      progress += `-EP${pad(episode[2] || episode[1])}`
    }
    return {
      title,
      progress,
      ongoing,
    }
  }
  const createSeriesProgress = (progress) => {
    if (!progress) {
      return null
    }
    const label = document.createElement("span")
    label.className = "userpatch-series-progress"
    label.textContent = progress
    return label
  }
  const normalizeListingTitles = (root) => {
    for (const card of root.querySelectorAll("li.thumb")) {
      const caption = card.querySelector("figcaption p")
      if (!caption) {
        continue
      }
      const source = normalizeText(caption.textContent)
      if (caption.dataset.userpatchDisplayTitle === source) {
        continue
      }
      const { title, progress, ongoing } = parseDisplayTitle(source)
      caption.textContent = title
      caption.dataset.userpatchDisplayTitle = title
      card.querySelector(".userpatch-series-progress")?.remove()
      const label = createSeriesProgress(progress)
      if (label) {
        card.querySelector("figcaption").append(label)
      }
      card
        .querySelector("figure > a")
        ?.classList.toggle("userpatch-ongoing-poster", ongoing)
      const accessibleTitle = [title, progress].filter(Boolean).join(" ")
      for (const link of card.querySelectorAll("a")) {
        link.setAttribute("aria-label", accessibleTitle)
      }
      for (const image of card.querySelectorAll("img")) {
        image.alt = title
        image.title = accessibleTitle
      }
    }
  }

  // src/hdhub4u/search-page.js
  const isSearchResultsPage = () =>
    location.pathname === CONFIG.searchPagePath &&
    /(?:^|\.)hdhub4u\.[a-z]+$/i.test(location.hostname) &&
    Boolean(document.querySelector(".search-header #main-search-input")) &&
    Boolean(document.querySelector("#app-content #results-grid.movie-grid"))
  const normalizeSearchResultsPage = () => {
    document.documentElement.classList.add("userpatch-hdhub4u-search")
    const grid = document.getElementById("results-grid")
    grid.classList.add("card-grid")
    grid.closest("#app-content").setAttribute("role", "main")
    grid.setAttribute("aria-labelledby", "page-title")
    for (const card of grid.querySelectorAll(
      ".movie-card:not([data-userpatch-search-card])"
    )) {
      const poster = card.querySelector(".poster-wrapper")
      const title = card.querySelector(".movie-title")
      if (!poster || !title) {
        continue
      }
      card.dataset.userpatchSearchCard = ""
      poster.classList.add("movie-card-image")
      title.classList.add("movie-card-title")
      const { title: name, progress } = parseDisplayTitle(title.textContent)
      title.textContent = name
      title.title = name
      const caption = document.createElement("div")
      caption.className = "movie-card-content"
      title.before(caption)
      caption.append(title)
      if (progress) {
        const meta = document.createElement("span")
        meta.className = "movie-card-meta"
        meta.textContent = progress
        caption.append(meta)
      }
      const image = poster.querySelector("img")
      if (image) {
        image.alt = ""
        setupProgressiveImage(image)
      }
    }
    for (const current of document.querySelectorAll(
      "#pagination-list .page-link.active:not([aria-current])"
    )) {
      current.setAttribute("aria-current", "page")
    }
    return true
  }
  const SEARCH_RESULTS_CSS = `
${RESULTS_GRID_CSS}
html.userpatch-hdhub4u-search body {
  margin: 0;
  padding: 0;
}
html.userpatch-hdhub4u-search body > .container {
  inline-size: 100%;
  max-inline-size: 88rem;
  margin-inline: auto;
  padding: clamp(0.75rem, 1.5vw, 1rem);
  padding-block-end: clamp(4rem, 8vw, 6rem);
}
html.userpatch-hdhub4u-search :is(.search-header, #trending-modal) {
  display: none !important;
}
html.userpatch-hdhub4u-search #app-content .movie-card > a {
  display: block;
  color: inherit;
  text-decoration: none;
}
html.userpatch-hdhub4u-search #app-content .movie-title {
  height: auto;
}
html.userpatch-hdhub4u-search #app-content .poster-wrapper {
  margin: 0;
  transform: none !important;
}
html.userpatch-hdhub4u-search #app-content .poster-wrapper > img:not(.userpatch-progressive-image) {
  opacity: 1;
}
html.userpatch-hdhub4u-search #app-content #results-grid > :not(.movie-card) {
  grid-column: 1 / -1;
  color: var(--maia-muted-foreground) !important;
}
html.userpatch-hdhub4u-search #pagination-list {
  flex-wrap: wrap;
  justify-content: center;
  padding: 0;
  list-style: none;
}
@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-hdhub4u-search body > .container {
    padding-block-end: calc(7rem + env(safe-area-inset-bottom, 0px));
  }
}
`

  // src/hdhub4u/css.js
  const MAIA_CSS = `
${HBLINKS_CSS}
html.userpatch-maia {
  --maia-background: oklch(0.145 0 0);
  --maia-gutter: clamp(0.75rem, 1.5vw, 1rem);
  background: var(--maia-background) !important;
  --maia-foreground: oklch(0.985 0 0);
  --maia-card: oklch(0.205 0 0);
  --maia-card-foreground: oklch(0.985 0 0);
  --maia-popover: oklch(0.205 0 0);
  --maia-popover-foreground: oklch(0.985 0 0);
  --maia-primary: oklch(0.922 0 0);
  --maia-primary-foreground: oklch(0.205 0 0);
  --maia-secondary: oklch(0.269 0 0);
  --maia-secondary-foreground: oklch(0.985 0 0);
  --maia-muted: oklch(0.269 0 0);
  --maia-muted-foreground: oklch(0.708 0 0);
  --maia-accent: oklch(0.269 0 0);
  --maia-accent-foreground: oklch(0.985 0 0);
  --maia-border: oklch(1 0 0 / 10%);
  --maia-destructive: oklch(0.704 0.191 22.216);
  --maia-input: oklch(1 0 0 / 15%);
  --maia-ring: oklch(0.556 0 0);
  --maia-opened-blue: oklch(0.58 0.2 250);
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
  --maia-radius: 0.625rem;
  --maia-card-depth-shadow: inset 0 1px 2px rgb(255 255 255 / 0.09),
    0 2px 4px rgb(0 0 0 / 0.5), 0 4px 8px rgb(0 0 0 / 0.3);
  --maia-radius-xl: calc(var(--maia-radius) * 1.4);
  --maia-radius-2xl: calc(var(--maia-radius) * 1.8);
  --maia-radius-4xl: calc(var(--maia-radius) * 2.6);
}

/* Base */

html.userpatch-maia {
  -webkit-tap-highlight-color: transparent;
  -webkit-text-size-adjust: 100%;
  color-scheme: dark;
}

html.userpatch-maia button,
html.userpatch-maia [role="button"],
html.userpatch-maia .userpatch-nav-link,
html.userpatch-maia .userpatch-header-action,
html.userpatch-maia .userpatch-mobile-nav-item,
html.userpatch-maia .userpatch-quality-tab,
html.userpatch-maia .userpatch-mode-tab,
html.userpatch-maia .userpatch-provider-link,
html.userpatch-maia .userpatch-mobile-menu-link,
html.userpatch-maia .userpatch-mobile-menu-summary,
html.userpatch-maia .userpatch-mobile-menu-close {
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

@media (pointer: coarse) {
  html.userpatch-maia input,
  html.userpatch-maia textarea,
  html.userpatch-maia select {
    font-size: 16px !important;
  }
}

html.userpatch-maia,
html.userpatch-maia body {
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  line-height: 1.5;
  overscroll-behavior-x: auto;
  overscroll-behavior-y: none;
  font-family: var(--userpatch-font-sans) !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

html.userpatch-maia,
html.userpatch-maia body,
html.userpatch-maia :where(*) {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}

html.userpatch-maia::-webkit-scrollbar,
html.userpatch-maia body::-webkit-scrollbar,
html.userpatch-maia :where(*)::-webkit-scrollbar {
  display: none !important;
  inline-size: 0 !important;
  block-size: 0 !important;
}

html.userpatch-maia body {
  background: var(--maia-background) !important;
  color: var(--maia-foreground) !important;
}

/* The site clamps html/body overflow (overflow-x:hidden plus an
   overflow:hidden rule), which turns the body into a clipped scroll box and
   stops position:sticky from ever engaging. clip on the horizontal axis
   keeps the cutoff without creating a scroll box, and the vertical axis is
   returned to visible so the viewport scrolls normally again. */
html.userpatch-maia,
html.userpatch-maia body {
  overflow-x: clip !important;
  overflow-y: visible !important;
}

/* Normalize the theme's scattered 14px/15px/17px sizes to the interface's
   single reading size, exactly like the sibling redesign does. Rules that
   need a different size are prefixed with html.userpatch-maia, so they
   out-rank this zero-specificity sweep. */
html.userpatch-maia body :where(
    p,
    span,
    div,
    a,
    li,
    td,
    th,
    strong,
    b,
    em,
    i,
    u,
    label,
    figcaption,
    blockquote,
    dd,
    dt
  ) {
  font-size: 1rem !important;
}

html.userpatch-maia body :where(.text-xs, .text-sm, .small, small) {
  font-size: 1rem !important;
}

html.userpatch-maia body,
html.userpatch-maia main#main-content {
  transition: none !important;
}

html.userpatch-maia a:focus-visible,
html.userpatch-maia button:focus-visible:not(:where(.userpatch-season-trigger)),
html.userpatch-maia summary:focus-visible,
html.userpatch-maia [role="button"]:focus-visible {
  outline: 1px solid var(--maia-ring) !important;
  outline-offset: 0;
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--maia-ring) 50%, transparent) !important;
}

html.userpatch-maia button,
html.userpatch-maia input,
html.userpatch-maia select,
html.userpatch-maia textarea {
  font-family: inherit;
}

html.userpatch-maia svg[data-userpatch-lucide-icon] {
  fill: none !important;
  stroke: currentColor !important;
  flex: none;
}

/* Legacy chrome that the redesign replaces or silences */

html.userpatch-maia header.primary-header,
html.userpatch-maia footer.primay-footer,
html.userpatch-maia ins,
html.userpatch-maia body > br,
html.userpatch-maia .hd-dns-notice,
html.userpatch-maia section.sitewide-notice,
html.userpatch-maia .home-categories,
html.userpatch-maia .code-block,
html.userpatch-maia #wpd-editor-source-code-wrapper {
  display: none !important;
}

/* Header pill */

html.userpatch-maia .userpatch-header {
  position: sticky;
  inset-block-start: 3rem;
  z-index: 100;
  display: flex;
  justify-content: safe center;
  margin-block: 2.5rem;
  padding: 0;
  pointer-events: none;
}

html.userpatch-maia .userpatch-header-inner {
  position: relative;
  display: flex;
  inline-size: fit-content;
  max-inline-size: calc(100% - 1.5rem);
  block-size: 3.75rem;
  min-block-size: 3.75rem;
  box-sizing: border-box;
  align-items: center;
  isolation: isolate;
  overflow: visible;
  margin-inline: auto;
  border-radius: 1.25rem;
  /* 6px inset keeps the 14px brand radius concentric with the 20px pill */
  padding: 0.375rem;
  pointer-events: auto;
}

html.userpatch-maia .userpatch-header-inner::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: inherit;
  background: var(--maia-control-surface, color-mix(in oklch, var(--maia-card) 60%, transparent));
  box-shadow: var(--maia-glass-shadow, 0 10px 40px rgb(0 0 0 / 0.2));
  backdrop-filter: saturate(2.2) blur(16px);
  -webkit-backdrop-filter: saturate(2.2) blur(16px);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-header-inner::after {
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0.5px 0.5px var(--maia-foreground),
    inset 0.5px -0.5px var(--maia-foreground),
    inset -0.5px 0.5px var(--maia-foreground),
    inset -0.5px -0.5px var(--maia-foreground);
  opacity: var(--maia-control-border-opacity, 0.2);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-header-container {
  position: relative;
  z-index: 3;
  display: flex;
  inline-size: fit-content;
  max-inline-size: 100%;
  block-size: 100%;
  min-block-size: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  isolation: isolate;
  margin: 0;
  padding: 0;
  border-radius: inherit;
}

html.userpatch-maia .userpatch-brand {
  position: relative;
  z-index: 1;
  display: inline-flex;
  box-sizing: border-box !important;
  min-inline-size: 3rem;
  block-size: 3rem !important;
  min-block-size: 3rem;
  align-items: center;
  justify-content: center;
  padding-inline: 0.375rem;
  border-radius: 0.875rem;
  text-decoration: none;
  transition: transform 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-brand img {
  display: block;
  inline-size: 6.375rem;
  max-inline-size: none;
  max-block-size: 2.25rem;
  object-fit: contain;
}

html.userpatch-maia .userpatch-nav-list {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 0.1875rem;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: visible;
  min-inline-size: 0;
  isolation: isolate;
}

html.userpatch-maia .userpatch-brand,
html.userpatch-maia .userpatch-header-action {
  flex: none;
}

/* Measured against the real nav width: full padding needs ~84rem, compact
   padding fits down to ~68rem, and below that the drawer takes over. */
@media (max-width: 68rem) {
  html.userpatch-maia .userpatch-nav {
    display: none !important;
  }
}

html.userpatch-maia .userpatch-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
}

html.userpatch-maia .userpatch-nav-item.dropdown.open,
html.userpatch-maia .userpatch-nav-item.dropdown:hover,
html.userpatch-maia .userpatch-nav-item.dropdown:focus-within {
  z-index: 100;
}

html.userpatch-maia .userpatch-nav-item.dropdown::after {
  position: absolute;
  inset-block-start: calc(100% - 0.125rem);
  inset-inline: 0;
  z-index: 2;
  block-size: 0.75rem;
  content: "";
}

/* Fallback for links the redesign does not rebuild (raw mirror-homepage
   cards): give their keyboard focus the same ring the styled cards use. */
html.userpatch-maia main a:focus-visible {
  outline: none !important;
  box-shadow:
    0 0 0 2px var(--maia-background),
    0 0 0 4px var(--maia-ring) !important;
}

html.userpatch-maia .userpatch-nav-link {
  position: relative;
  z-index: 1;
  display: inline-flex;
  box-sizing: border-box !important;
  margin: 0;
  block-size: auto !important;
  min-block-size: 3rem;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: 0.625rem 1.125rem !important;
  border: 0 !important;
  border-radius: 0.875rem !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  font: inherit;
  font-size: 1rem !important;
  font-weight: 500 !important;
  line-height: 1.25 !important;
  text-decoration: none !important;
  white-space: nowrap !important;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  transition:
    transform 140ms var(--ease-out),
    background-color 140ms ease,
    color 140ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-header-action:hover {
    background: color-mix(in oklch, var(--maia-foreground) 9%, transparent) !important;
    color: var(--maia-foreground) !important;
  }
}

/* The shared header indicator supplies this hover fill where it is visible. */
@media (min-width: 46.01rem) and (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-header-action:hover {
    background: transparent !important;
  }
}

html.userpatch-maia .userpatch-nav-link svg {
  inline-size: 1rem;
  block-size: 1rem;
  color: var(--maia-muted-foreground);
}

@media (min-width: 68.01rem) and (max-width: 84rem) {
  html.userpatch-maia .userpatch-nav-link {
    padding: 0.625rem 0.625rem !important;
    font-size: 0.875rem !important;
  }

  html.userpatch-maia .userpatch-brand {
    padding-inline: 0.25rem;
  }
}

html.userpatch-maia .userpatch-nav-indicator {
  position: absolute;
  z-index: 0;
  inset-block-start: 0;
  inset-inline-start: 0;
  display: block;
  inline-size: 6.25rem;
  block-size: 2.75rem;
  border-radius:
    var(--userpatch-nav-radius-x, 0.875rem) /
    var(--userpatch-nav-radius-y, 0.875rem);
  background: var(--maia-selection-bg, color-mix(in oklch, var(--maia-foreground) 9%, transparent));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px color-mix(in oklch, var(--maia-foreground) 12%, transparent));
  opacity: 0;
  pointer-events: none;
  transform: translate3d(
      var(--userpatch-nav-x, 0px),
      var(--userpatch-nav-y, 0px),
      0
    )
    scale(
      var(--userpatch-nav-scale-x, 1),
      var(--userpatch-nav-scale-y, 1)
    );
  transform-origin: left top;
  transition: opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-nav-indicator[data-ready="true"] {
  opacity: 1;
}

html.userpatch-maia .userpatch-nav-indicator[data-animate="true"] {
  transition:
    transform 240ms cubic-bezier(0.77, 0, 0.175, 1),
    opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-dropdown-menu {
  position: absolute;
  /* 1px below the trigger, matching 4K-HDHub's flush dropdowns. */
  inset-block-start: calc(100% + 1px);
  inset-inline-start: 0;
  z-index: 1000;
  min-inline-size: 12rem;
  /* Keep long menus scrollable without letting them run below the viewport. */
  max-block-size: min(24rem, calc(100dvh - 7rem));
  overflow-y: auto;
  margin: 0;
  padding: 0.375rem;
  border-radius: var(--maia-radius-2xl);
  background: var(--maia-popover);
  color: var(--maia-popover-foreground);
  box-shadow:
    0 25px 50px -12px rgb(0 0 0 / 0.5),
    0 0 0 1px color-mix(in oklch, var(--maia-foreground) 10%, transparent);
  list-style: none;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(4px);
  transition:
    opacity 140ms var(--ease-out),
    transform 140ms var(--ease-out),
    visibility 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-nav-item.dropdown.open > .userpatch-dropdown-menu,
html.userpatch-maia .userpatch-nav-item.dropdown:hover > .userpatch-dropdown-menu,
html.userpatch-maia .userpatch-nav-item.dropdown:focus-within > .userpatch-dropdown-menu {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
}

html.userpatch-maia .userpatch-dropdown-item {
  display: flex;
  min-block-size: 2.25rem;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border-radius: var(--maia-radius-xl);
  color: var(--maia-popover-foreground);
  font-size: 1rem;
  font-weight: 400;
  text-decoration: none;
  white-space: nowrap;
}

html.userpatch-maia .userpatch-dropdown-item:focus-visible {
  background: var(--maia-muted);
  color: var(--maia-foreground);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-dropdown-item:hover {
    background: var(--maia-muted);
    color: var(--maia-foreground);
  }
}

html.userpatch-maia .userpatch-dropdown-item:active {
  background: var(--maia-accent);
  color: var(--maia-foreground);
}

html.userpatch-maia .userpatch-header-action {
  position: relative;
  z-index: 1;
  display: inline-flex;
  inline-size: 3rem;
  min-inline-size: 3rem;
  block-size: 3rem;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0 !important;
  border-radius: 0.875rem !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  cursor: pointer;
  transition:
    transform 140ms var(--ease-out),
    color 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-menu-toggle {
  display: none;
}

@media (max-width: 68rem) {
  html.userpatch-maia .userpatch-menu-toggle {
    display: inline-flex;
  }
}

html.userpatch-maia .userpatch-header-action svg {
  inline-size: 1.25rem;
  block-size: 1.25rem;
}

html.userpatch-maia .userpatch-header-action:active {
  transform: scale(0.96);
}

html.userpatch-maia .userpatch-header-action:focus-visible {
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

@media (max-width: 46rem) {
  html.userpatch-maia .userpatch-header {
    inset-block-start: 1rem;
    block-size: auto;
    min-block-size: 0;
    margin-block: 1rem 1.5rem;
    padding: 0;
    overflow: visible;
  }

  html.userpatch-maia .userpatch-header-inner {
    inline-size: calc(100% - 2rem);
    max-inline-size: calc(100% - 2rem);
    margin-inline: auto;
  }

  html.userpatch-maia .userpatch-header-container {
    inline-size: 100% !important;
    max-inline-size: 100%;
    justify-content: space-between;
    gap: 0.25rem;
  }

  html.userpatch-maia .userpatch-nav-indicator {
    display: none !important;
  }

  html.userpatch-maia .userpatch-brand {
    margin-inline-end: auto;
    padding-inline: 0.25rem;
  }
}

/* Search dialog */

html.userpatch-maia dialog.userpatch-search-dialog[open] {
  position: fixed;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  display: flex;
  inline-size: min(45rem, calc(100dvw - 2rem));
  max-inline-size: none;
  max-block-size: calc(100dvh - 2rem);
  margin: 0;
  padding: 0;
  overflow: visible;
  transform: translate(-50%, -50%) scale(1);
  opacity: 1;
  border: 0;
  background: transparent;
  color: var(--maia-foreground);
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

@starting-style {
  html.userpatch-maia dialog.userpatch-search-dialog[open] {
    transform: translate(-50%, -50%) scale(0.96);
    opacity: 0;
  }
}

html.userpatch-maia dialog.userpatch-search-dialog::backdrop {
  overflow: hidden;
  background: rgb(0 0 0 / 80%);
  backdrop-filter: blur(2px);
  overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
  -webkit-backdrop-filter: blur(2px);
  transition: opacity 160ms var(--ease-out);
}

html.userpatch-maia dialog.userpatch-search-dialog:modal {
  overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-form {
  display: flex;
  flex: 1 1 auto;
  inline-size: 100%;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-input-container {
  display: flex;
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  block-size: 3.5rem;
  min-block-size: 3.5rem;
  align-items: center;
  gap: 0;
  padding: 0 0.25rem 0 0;
  border: 1px solid color-mix(in oklch, var(--maia-foreground) 24%, transparent);
  border-radius: 20px;
  background: var(--maia-control-surface, rgb(38 38 40 / 60%));
  backdrop-filter: saturate(2.2) blur(16px);
  -webkit-backdrop-filter: saturate(2.2) blur(16px);
  transition: border-color 140ms ease-out;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-input-container:has(
  .search-input-overlay:focus-visible
) {
  border-color: transparent;
  outline: 2px solid var(--maia-ring);
  outline-offset: 0;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia dialog.userpatch-search-dialog .search-input-container:hover:not(:focus-within) {
    border-color: color-mix(in oklch, var(--maia-foreground) 38%, transparent);
  }
}

html.userpatch-maia .userpatch-input-group-addon {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  padding-inline-start: 1rem;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-icon-overlay {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: static !important;
  transform: none !important;
  flex: 0 0 1.25rem;
  inline-size: 1.25rem;
  block-size: 1.25rem;
  color: var(--maia-muted-foreground);
  pointer-events: none;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-input-overlay {
  appearance: none;
  -webkit-appearance: none;
  flex: 1 1 auto;
  inline-size: auto;
  min-inline-size: 0;
  box-sizing: border-box;
  align-self: stretch;
  margin: 0 !important;
  block-size: auto;
  min-block-size: 0;
  padding: 0 0.75rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--maia-foreground);
  font-family: inherit;
  font-size: 1.125rem;
  font-weight: 400;
  line-height: 1.4;
  box-shadow: none;
  outline: 0;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-input-overlay::placeholder {
  color: var(--maia-muted-foreground);
  font-size: inherit;
  opacity: 1;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-input-overlay::-webkit-search-cancel-button {
  display: none;
}

html.userpatch-maia dialog.userpatch-search-dialog .search-submit[hidden] {
  display: none !important;
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia dialog.userpatch-search-dialog[open] {
    inset-block-start: calc(12px + env(safe-area-inset-top, 0px));
    max-block-size: calc(100dvh - 12px - 1rem - env(safe-area-inset-top, 0px));
    transform: translateX(-50%);
  }
}

/* Mobile bottom navigation and menu drawer */

html.userpatch-maia .userpatch-mobile-nav {
  display: none !important;
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia:not(.userpatch-detail-page) .userpatch-mobile-nav {
    position: fixed;
    z-index: 2147483600;
    inset-inline: 0;
    inset-block-end: calc(20px + env(safe-area-inset-bottom, 0px));
    display: flex !important;
    inline-size: min(${CONFIG.mobileNavigationWidth}, calc(100vw - 48px));
    min-block-size: 72px;
    block-size: 72px;
    align-items: center;
    gap: 4px;
    box-sizing: border-box;
    margin-inline: auto;
    padding: 5px;
    border: 1px solid color-mix(in oklch, var(--maia-foreground) 10%, transparent);
    border-radius: 20px;
    background: color-mix(in oklch, var(--maia-card) 98%, transparent);
    box-shadow: 0 8px 30px rgb(0 0 0 / 0.38);
    backdrop-filter: saturate(1.8) blur(20px);
    -webkit-backdrop-filter: saturate(1.8) blur(20px);
  }
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia:not(.userpatch-detail-page) .userpatch-header {
    display: none !important;
  }
}

html.userpatch-maia .userpatch-mobile-nav-item {
  display: flex;
  min-inline-size: 0;
  min-block-size: 62px;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  margin-block: 0 !important;
  margin-inline: 0 !important;
  padding: 4px 2px;
  border: 0;
  border-radius: 16px;
  background: transparent;
  color: var(--maia-muted-foreground);
  font: inherit;
  font-size: 0.75rem;
  line-height: 1.25;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 140ms var(--ease-out),
    background-color 140ms ease,
    color 140ms ease;
}

html.userpatch-maia .userpatch-mobile-nav-item:focus-visible {
  background: color-mix(in oklch, var(--maia-foreground) 10%, transparent);
  color: var(--maia-foreground);
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-mobile-nav-item:hover {
    background: color-mix(in oklch, var(--maia-foreground) 10%, transparent);
    color: var(--maia-foreground);
  }
}

html.userpatch-maia .userpatch-mobile-nav-item:active {
  transform: scale(0.95);
  background: color-mix(in oklch, var(--maia-foreground) 12%, transparent);
}

html.userpatch-maia .userpatch-mobile-nav-item[aria-current="page"] {
  background: var(--maia-selection-bg, color-mix(in oklch, var(--maia-foreground) 9%, transparent));
  box-shadow: inset 0 1px 2px
    color-mix(in oklch, var(--maia-foreground) 12%, transparent);
  color: var(--maia-foreground);
}

html.userpatch-maia .userpatch-mobile-nav-icon {
  display: inline-flex;
  inline-size: 2rem;
  block-size: 2rem;
  flex: none;
  align-items: center;
  justify-content: center;
}

html.userpatch-maia .userpatch-mobile-nav-icon svg,
html.userpatch-maia .userpatch-mobile-nav-icon img {
  display: block;
  inline-size: 1.5rem;
  block-size: 1.5rem;
  object-fit: contain;
}

html.userpatch-maia .userpatch-mobile-nav-icon-brand {
  inline-size: 2rem;
  block-size: 2rem;
}

html.userpatch-maia .userpatch-mobile-nav-brand-logo {
  inline-size: 2rem !important;
  block-size: 2rem !important;
}

html.userpatch-maia .userpatch-mobile-menu-close svg,
html.userpatch-maia .userpatch-mobile-menu-summary svg {
  inline-size: 1.25rem;
  block-size: 1.25rem;
}

html.userpatch-maia .userpatch-mobile-menu-nav {
  min-block-size: 0;
  flex: 1 1 auto;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
  padding-block: 0.75rem;
}

html.userpatch-maia .userpatch-mobile-menu-list,
html.userpatch-maia .userpatch-mobile-menu-sublist {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

html.userpatch-maia .userpatch-mobile-menu-item {
  min-inline-size: 0;
  margin: 0;
  padding: 0;
}

html.userpatch-maia .userpatch-mobile-menu-link,
html.userpatch-maia .userpatch-mobile-menu-summary {
  display: flex;
  inline-size: 100%;
  min-block-size: 3rem;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  box-sizing: border-box;
  padding: 0.75rem 0.875rem;
  border: 0;
  border-radius: var(--maia-radius-xl);
  background: transparent;
  color: var(--maia-foreground);
  font: inherit;
  font-size: 1rem;
  font-weight: 500;
  line-height: 1.25;
  text-align: start;
  text-decoration: none;
  cursor: pointer;
  list-style: none;
}

html.userpatch-maia .userpatch-mobile-menu-summary::-webkit-details-marker {
  display: none;
}

html.userpatch-maia .userpatch-mobile-menu-link:focus-visible,
html.userpatch-maia .userpatch-mobile-menu-summary:focus-visible {
  background: var(--maia-selection-bg, color-mix(in oklch, var(--maia-foreground) 9%, transparent));
  color: var(--maia-foreground);
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-mobile-menu-link:hover,
  html.userpatch-maia .userpatch-mobile-menu-summary:hover {
    background: var(--maia-selection-bg, color-mix(in oklch, var(--maia-foreground) 9%, transparent));
    color: var(--maia-foreground);
  }
}

html.userpatch-maia .userpatch-mobile-menu-link:active,
html.userpatch-maia .userpatch-mobile-menu-summary:active {
  background: color-mix(in oklch, var(--maia-foreground) 14%, transparent);
}

html.userpatch-maia .userpatch-mobile-menu-summary svg {
  flex: none;
  transition: transform 140ms ease-out;
}

html.userpatch-maia .userpatch-mobile-menu-group[open]
  .userpatch-mobile-menu-summary svg {
  transform: rotate(180deg);
}

html.userpatch-maia .userpatch-mobile-menu-sublist {
  gap: 0.125rem;
  padding: 0.125rem 0.25rem 0.5rem 0.75rem;
}

html.userpatch-maia .userpatch-mobile-menu-sublist .userpatch-mobile-menu-link {
  min-block-size: 2.5rem;
  padding-inline: 0.75rem;
  color: var(--maia-muted-foreground);
  font-size: 0.9375rem;
  font-weight: 400;
}

/* Listing pages (home, categories, search landings, pagination) */

html.userpatch-maia main#main-content.userpatch-listing-ready {
  display: block;
  inline-size: 100%;
  max-inline-size: 88rem;
  margin-inline: auto;
  padding: 0 var(--maia-gutter) clamp(2rem, 5vw, 4rem);
  padding-block-start: 1.5rem;
}

html.userpatch-maia main#main-content.userpatch-listing-ready > :not(.userpatch-keep) {
  display: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready > .userpatch-keep {
  float: none !important;
  inline-size: 100% !important;
  max-inline-size: none !important;
  box-sizing: border-box;
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready h2.category-name {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin-block: 0.25rem 1rem !important;
  padding: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--maia-foreground) !important;
  font-size: 1.25rem !important;
  font-weight: 600 !important;
  letter-spacing: -0.02em;
  line-height: 1.3;
  height: auto !important;
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
}

html.userpatch-maia main#main-content.userpatch-listing-ready h2.category-name i.material-icons {
  display: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready h2.category-name .material-text {
  color: var(--maia-foreground) !important;
  font-size: inherit !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  align-items: stretch;
  column-gap: 1rem !important;
  row-gap: 2rem !important;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}

@media (min-width: 40rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }
}

@media (min-width: 48rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies {
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  }
}

@media (min-width: 64rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies {
    grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
  }
}

html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies li.thumb {
  position: static !important;
  float: none !important;
  inline-size: auto !important;
  /* The mirror theme forces min-width: 208px !important on these cards;
     without this reset the cards overflow their grid tracks and overlap. */
  min-inline-size: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  list-style: none !important;
}

html.userpatch-maia h2.category-name,
html.userpatch-maia .category-name,
html.userpatch-maia .page-title,
html.userpatch-maia .widget-title,
html.userpatch-maia .left-wrapper > h2,
html.userpatch-maia .home-wrapper > h2,
html.userpatch-maia .home-categories,
html.userpatch-maia .userpatch-detail-chips,
html.userpatch-maia .userpatch-metadata-card,
html.userpatch-maia .kp-header,
html.userpatch-maia .page-meta {
  display: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure,
html.userpatch-maia .thumbnail-wrapper figure,
html.userpatch-maia figure {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  box-shadow: none !important;
  outline: none !important;
  background: transparent !important;
  border-radius: 0 !important;
  overflow: visible !important;
  }

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a {
  position: relative;
  display: block;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid var(--maia-poster-border) !important;
  border-radius: 1rem !important;
  background: var(--maia-muted);
  box-shadow: var(--maia-card-depth-shadow);
  transition: box-shadow 140ms ease;
  text-decoration: none !important;
  user-select: none !important;
  -webkit-user-select: none !important;
  -webkit-user-drag: none !important;
  outline: none !important;
}

/* Keep the poster border steady against the source theme's hover styling. */
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a:hover {
  border-color: var(--maia-poster-border) !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a:focus,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a:active {
  outline: none !important;
  box-shadow: var(--maia-card-depth-shadow) !important;
}

/* The focus ring lives on the card (not the poster link) so it wraps the
   poster and its title together, matching 4K-HDHub's listing cards. */
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb:focus-within {
  border-radius: 1rem !important;
  box-shadow:
    0 0 0 2px var(--maia-background),
    0 0 0 4px var(--maia-ring) !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a:focus-visible {
  outline: none !important;
  box-shadow: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb *,
html.userpatch-maia li.thumb figure a:focus,
html.userpatch-maia li.thumb figure a:active {
  outline: none !important;
  -webkit-user-drag: none !important;
  user-drag: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a > img {
  position: absolute;
  inset: 0;
  display: block;
  inline-size: 100%;
  block-size: 100% !important;
  max-inline-size: none;
  object-fit: cover;
  user-select: none !important;
  -webkit-user-select: none !important;
  -webkit-user-drag: none !important;
  pointer-events: none !important;
  transition: none !important;
}

/* The theme scales card images to 1.2 on hover; the redesign keeps posters
   still, so kill every transform the theme can apply. */
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb img,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb:hover img,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure:hover img,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure a:hover img {
  transform: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb .thumb-hover,
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb .sr-only {
  display: none !important;
}

html.userpatch-maia li.thumb figcaption,
html.userpatch-maia .thumbnail-wrapper figcaption {
  position: static !important;
  top: auto !important;
  bottom: auto !important;
  inset: auto !important;
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
  padding: 0.75rem 0.25rem 0 !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

html.userpatch-maia li.thumb figcaption a,
html.userpatch-maia .thumbnail-wrapper figcaption a {
  color: inherit !important;
  text-decoration: none !important;
}

html.userpatch-maia li.thumb figcaption p,
html.userpatch-maia .thumbnail-wrapper figcaption p {
  display: -webkit-box !important;
  overflow: hidden !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  height: auto !important;
  text-align: center !important;
  text-overflow: ellipsis !important;
  -webkit-box-orient: vertical !important;
  -webkit-line-clamp: 2 !important;
  line-clamp: 2 !important;
}

@media (min-width: 40rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a {
    border-radius: 1.5rem !important;
  }
}

html.userpatch-maia main#main-content.userpatch-listing-ready .pagination-wrapper {
  display: flex !important;
  justify-content: center;
  inline-size: 100%;
  min-inline-size: 0;
  container: pagination / inline-size;
  margin-block: 2rem 1rem !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready .pagination-wrap,
html.userpatch-maia main#main-content.userpatch-listing-ready ul.pagination {
  display: flex;
  align-items: center;
  gap: 0.375rem !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}

html.userpatch-maia .pagination-wrapper .material-left,
html.userpatch-maia .pagination-wrapper .material-icons,
html.userpatch-maia .page-numbers .material-left,
html.userpatch-maia .page-numbers .material-icons,
html.userpatch-maia ul.pagination .material-left,
html.userpatch-maia ul.pagination .material-icons {
  display: none !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready ul.pagination > li {
  display: flex;
  float: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers {
  display: inline-flex;
  inline-size: 2.5rem;
  min-inline-size: 2.5rem;
  block-size: 2.5rem;
  min-block-size: 2.5rem;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  border: 1px solid transparent !important;
  border-radius: var(--maia-radius-xl) !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 500 !important;
  text-decoration: none !important;
  transition:
    transform 140ms var(--ease-out),
    background-color 140ms ease,
    border-color 140ms ease;
}

html.userpatch-maia .pagination-wrapper .page-numbers.next,
html.userpatch-maia .pagination-wrapper .page-numbers.prev,
html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers.next,
html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers.prev,
html.userpatch-maia .page-numbers.next,
html.userpatch-maia .page-numbers.prev {
  inline-size: 2.5rem !important;
  min-inline-size: 2.5rem !important;
  max-inline-size: 2.5rem !important;
  block-size: 2.5rem !important;
  min-block-size: 2.5rem !important;
  padding: 0 !important;
  font-size: 0 !important;
  line-height: 0 !important;
  color: transparent !important;
  overflow: hidden !important;
  position: relative !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers svg,
html.userpatch-maia .pagination-wrapper .page-numbers svg,
html.userpatch-maia .page-numbers.next svg,
html.userpatch-maia .page-numbers.prev svg {
  display: block !important;
  inline-size: 1rem !important;
  block-size: 1rem !important;
  color: var(--maia-foreground) !important;
  margin: auto !important;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers:hover {
    background: var(--maia-muted) !important;
  }
}

html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers:active {
  transform: scale(0.96);
  background: var(--maia-muted) !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers.current {
  border-color: var(--maia-border) !important;
  background: color-mix(in oklch, var(--maia-input) 30%, transparent) !important;
}

html.userpatch-maia main#main-content.userpatch-listing-ready .page-numbers.dots {
  inline-size: 1.5rem;
  min-inline-size: 1.5rem;
  color: var(--maia-muted-foreground);
  pointer-events: none;
}

@container pagination (max-width: 36rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready ul.pagination {
    gap: 0.25rem !important;
  }
  html.userpatch-maia main#main-content.userpatch-listing-ready ul.pagination > .userpatch-pagination-neighbor {
    display: none !important;
  }
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia main#main-content.userpatch-listing-ready {
    padding-block-start: 1rem !important;
    padding-block-end: calc(120px + env(safe-area-inset-bottom, 0px)) !important;
  }

  html.userpatch-maia main#main-content.userpatch-listing-ready .pagination-wrapper {
    margin-block-end: calc(112px + env(safe-area-inset-bottom, 0px)) !important;
  }

  html.userpatch-maia main#main-content.userpatch-listing-ready ul.recent-movies {
    column-gap: 0.75rem !important;
    row-gap: 1.5rem !important;
  }
}

/* Detail pages */

html.userpatch-maia.userpatch-detail-page main#main-content,
html.userpatch-maia.userpatch-detail-page .userpatch-header,
html.userpatch-maia.userpatch-detail-page .userpatch-mobile-nav {
  display: none !important;
}

@media (min-width: ${CONFIG.mobileLayoutBreakpointRem + 0.01}rem) {
  html.userpatch-maia.userpatch-detail-page,
  html.userpatch-maia.userpatch-detail-page body {
    block-size: 100%;
    overflow: hidden;
  }
}

html.userpatch-maia .userpatch-detail-root {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: var(--maia-gutter);
  inline-size: 100%;
  max-inline-size: 88rem;
  box-sizing: border-box;
  margin-inline: auto;
  padding: 1rem var(--maia-gutter) clamp(2rem, 5vw, 4rem);
}

@media (min-width: ${CONFIG.mobileLayoutBreakpointRem + 0.01}rem) {
  html.userpatch-maia .userpatch-detail-root {
    grid-template-columns: minmax(17rem, min(21rem, 30vw)) minmax(0, 1fr);
    align-items: stretch;
    column-gap: 2rem;
    block-size: 100dvh;
    padding-block: 0;
  }
}

/* Keep the poster stack and its viewport-aware sizing in step with 4KHDHub. */
html.userpatch-maia .userpatch-poster-panel {
  display: flex;
  inline-size: min(100%, 21rem, 42dvh);
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  box-sizing: border-box;
  margin-inline: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

@media (min-width: ${CONFIG.mobileLayoutBreakpointRem + 0.01}rem) {
  html.userpatch-maia .userpatch-poster-panel {
    position: sticky;
    inset-block-start: 1rem;
    align-self: start;
    inline-size: min(100%, 21rem, 42dvh);
    max-block-size: calc(100dvh - 2rem);
    /* Keep the scrollport beyond the glow without moving or shrinking the
       poster. Overflow must stay scrollable for shorter desktop windows. */
    box-sizing: content-box;
    padding-inline: 1.5rem;
    margin-inline: -1.5rem;
    overflow: auto;
    overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
  }

  /* Overflow scrolls inside the panel; children must never flex-shrink. */
  html.userpatch-maia .userpatch-poster-panel > * {
    flex: none;
  }
}

html.userpatch-maia .userpatch-detail-brand {
  display: flex;
  inline-size: min(100%, 18rem);
  block-size: 4rem;
  min-block-size: 4rem;
  flex: none;
  align-items: center;
  justify-content: center;
}

html.userpatch-maia .userpatch-detail-brand img {
  display: block;
  inline-size: 100%;
  block-size: 4rem;
  max-block-size: 4rem;
  object-fit: contain;
}

html.userpatch-maia .userpatch-poster-frame {
  inline-size: min(100%, min(21rem, max(9rem, calc(66.667dvh - 7.333rem))));
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid var(--maia-poster-border);
  border-radius: 1rem;
  background: var(--maia-muted);
  box-shadow: var(--maia-card-depth-shadow);
}

html.userpatch-maia .userpatch-poster-frame[hidden] {
  display: none !important;
}

html.userpatch-maia .userpatch-poster-frame img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

@media (min-width: 40rem) {
  html.userpatch-maia .userpatch-poster-frame {
    border-radius: 1.5rem;
  }
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-poster-panel {
    inline-size: min(100%, 28rem);
    margin-inline: auto;
  }

  html.userpatch-maia .userpatch-poster-frame {
    inline-size: min(65vw, 17rem);
  }
}

html.userpatch-maia .userpatch-detail-title {
  max-inline-size: 100%;
  margin: 0;
  color: var(--maia-foreground) !important;
  font-size: 1.25rem !important;
  font-weight: 500 !important;
  letter-spacing: -0.02em;
  line-height: 1.25;
  text-align: center;
  overflow-wrap: anywhere;
}

html.userpatch-maia .userpatch-detail-date {
  margin: 0;
  color: var(--maia-muted-foreground);
  font-size: 0.8125rem !important;
}

html.userpatch-maia .userpatch-imdb-score {
  display: inline-flex;
  min-block-size: 1.5rem;
  align-items: center;
  gap: 0.375rem;
  color: var(--maia-foreground);
  font-size: 1rem;
  line-height: 1;
}

html.userpatch-maia .userpatch-imdb-score a {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  color: inherit;
  text-decoration: none;
}

html.userpatch-maia .userpatch-imdb-score img {
  display: block;
  inline-size: auto;
  block-size: 1rem;
  object-fit: contain;
}

html.userpatch-maia .userpatch-imdb-rating {
  font-size: 1rem;
  font-weight: 500;
}

html.userpatch-maia .userpatch-poster-badges {
  display: flex;
  max-inline-size: 100%;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-block-start: 0.125rem;
}

html.userpatch-maia .userpatch-poster-badges[hidden] {
  display: none !important;
}

html.userpatch-maia .userpatch-media-badge {
  display: inline-flex;
  min-inline-size: 0;
  min-block-size: 0;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

html.userpatch-maia .userpatch-media-badge img {
  display: block;
  inline-size: auto;
  max-inline-size: none;
  block-size: 1rem;
  object-fit: contain;
  filter: invert(1) grayscale(1);
}


html.userpatch-maia .userpatch-detail-main {
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  min-block-size: 0;
  gap: 1rem;
}

@media (min-width: ${CONFIG.mobileLayoutBreakpointRem + 0.01}rem) {
  html.userpatch-maia .userpatch-detail-main {
    block-size: 100%;
    box-sizing: border-box;
    /* Reserves the tab-bar band at the top of the scroll column, the way
       4KHDHub's grid rows do, so the list never rides up against it. */
    padding-block-start: 1rem;
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior-x: auto;
  overscroll-behavior-y: contain;
    scrollbar-gutter: auto;
  }
  html.userpatch-maia .userpatch-detail-main:has(.userpatch-release-list:not([hidden])),
  html.userpatch-maia .userpatch-detail-main:has(.userpatch-screens:not([hidden])),
  html.userpatch-maia .userpatch-detail-main:has(.userpatch-detail-info:not([hidden]) .userpatch-trailer) {
    padding-block-end: calc(8rem + env(safe-area-inset-bottom, 0px));
  }
}

html.userpatch-maia .userpatch-detail-toolbar {
  position: sticky;
  /* The scroll column reserves a gutter band for this bar (see
     .userpatch-detail-main), so it rests level with 4KHDHub's tab bar and
     pins there when the list scrolls under it. */
  inset-block-start: 0;
  z-index: 5;
  display: flex;
  max-inline-size: 100%;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-block-end: 0;
  box-sizing: border-box;
  min-block-size: 4rem;
  flex: none;
  padding: 0;
  scrollbar-width: none;
}

html.userpatch-maia .userpatch-detail-toolbar > .userpatch-quality-tabs {
  margin-inline-start: auto;
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-detail-root:has(.userpatch-release-list:not([hidden])),
  html.userpatch-maia .userpatch-detail-root:has(.userpatch-detail-info:not([hidden]) .userpatch-trailer),
  html.userpatch-maia .userpatch-detail-root:has(.userpatch-screens:not([hidden])) {
    padding-block-end: calc(8rem + env(safe-area-inset-bottom, 0px));
  }
  html.userpatch-maia .userpatch-detail-root,
  html.userpatch-maia .userpatch-detail-main {
    gap: 0.75rem !important;
  }
  html.userpatch-maia .userpatch-detail-toolbar {
    inset-block-start: calc(12px + env(safe-area-inset-top, 0px));
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem !important;
    min-block-size: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  html.userpatch-maia .userpatch-detail-toolbar > .userpatch-quality-tabs {
    margin-inline: auto;
  }
}

html.userpatch-maia .userpatch-detail-info[hidden] { display: none !important; }

html.userpatch-maia .userpatch-detail-toolbar > :only-child {
  margin-inline-start: auto;
}

${modeTabsCss(CONFIG.mobileLayoutBreakpointRem)}

/* Release rows */

html.userpatch-maia .userpatch-release-list {
  display: flex;
  flex-direction: column;
  border-block-start: 1px solid color-mix(in oklch, var(--maia-foreground) 16%, transparent);
}

html.userpatch-maia .userpatch-release-item {
  display: block;
  min-inline-size: 0;
  color: var(--maia-foreground);
  text-decoration: none;
}

html.userpatch-maia a.userpatch-release-item {
  cursor: pointer;
}

html.userpatch-maia .userpatch-release-row {
  display: flex;
  inline-size: 100%;
  min-block-size: 4rem;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  padding: 16px;
  border-block-end: 1px solid color-mix(in oklch, var(--maia-foreground) 16%, transparent);
  color: var(--maia-foreground);
  transition: background 160ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-release-row:hover {
    background: color-mix(in oklch, var(--maia-muted) 42%, transparent);
  }
}

html.userpatch-maia .userpatch-release-row[data-userpatch-opened="true"],
html.userpatch-maia .userpatch-release-item[data-userpatch-opened="true"] .userpatch-release-row {
  background: color-mix(in oklch, var(--maia-opened-blue) 30%, transparent) !important;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-release-row[data-userpatch-opened="true"]:hover,
  html.userpatch-maia .userpatch-release-item[data-userpatch-opened="true"]:hover .userpatch-release-row {
    background: color-mix(in oklch, var(--maia-opened-blue) 38%, transparent) !important;
  }
}

html.userpatch-maia .userpatch-release-copy {
  display: flex;
  min-inline-size: 0;
  flex: 1;
  flex-direction: column;
  gap: 4px;
}

html.userpatch-maia .userpatch-release-file-title {
  color: var(--maia-foreground);
  font-size: 1.125rem !important;
  font-weight: 400;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

html.userpatch-maia .userpatch-release-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  color: var(--maia-muted-foreground);
  font-size: 0.875rem !important;
  font-weight: 400;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

html.userpatch-maia .userpatch-release-meta > span:not(.userpatch-series-language-badge) {
  font-size: inherit !important;
}

html.userpatch-maia .userpatch-series-language-badge {
  display: inline-flex;
  min-inline-size: 0;
  align-items: center;
  isolation: isolate;
  gap: 0.375rem;
  min-block-size: 1.25rem;
  padding: 0.125rem 0.5rem;
  border: 1px solid color-mix(in oklch, var(--maia-foreground) 10%, transparent);
  border-radius: var(--maia-radius-4xl);
  background: transparent;
  color: var(--maia-foreground);
  font-size: 0.875rem !important;
  font-weight: 400;
  line-height: 1.25;
}

html.userpatch-maia .userpatch-series-language-text {
  max-inline-size: 100%;
  min-inline-size: 0;
  overflow-wrap: anywhere;
}

html.userpatch-maia .userpatch-series-language-icon {
  inline-size: 1rem;
  block-size: 1rem;
  flex: none;
}

html.userpatch-maia .userpatch-release-actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
}

html.userpatch-maia .userpatch-release-action {
  display: inline-flex;
  inline-size: 40px;
  block-size: 40px;
  align-items: center;
  justify-content: center;
  color: var(--maia-foreground);
}

html.userpatch-maia .userpatch-release-action svg {
  inline-size: 20px;
  block-size: 20px;
}

html.userpatch-maia .userpatch-release-action img {
  inline-size: 36px;
  block-size: 36px;
  object-fit: contain;
}

html.userpatch-maia .userpatch-provider-link {
  position: relative;
  display: inline-flex;
  inline-size: 40px;
  block-size: 40px;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  outline-offset: 3px;
  background: transparent !important;
  color: inherit;
  box-shadow: none !important;
  text-decoration: none;
  transition:
    transform 140ms var(--ease-out),
    opacity 140ms var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-provider-link:hover {
    background: transparent !important;
    opacity: 0.78;
  }
}

html.userpatch-maia .userpatch-provider-link:active {
  transform: scale(0.95);
  opacity: 0.6;
}

html.userpatch-maia .userpatch-provider-link:focus-visible {
  outline: 2px solid var(--maia-ring);
}

html.userpatch-maia .userpatch-provider-link svg {
  inline-size: 20px;
  block-size: 20px;
}

html.userpatch-maia .userpatch-provider-link img {
  inline-size: 36px;
  block-size: 36px;
  object-fit: contain;
}

html.userpatch-maia body .userpatch-provider-tooltip {
  position: fixed;
  z-index: 2147483647;
  display: inline-flex;
  width: max-content;
  max-width: min(20rem, calc(100vw - 8px));
  align-items: center;
  padding: 0.375rem 0.75rem;
  border-radius: 1rem;
  background: var(--maia-foreground);
  color: var(--maia-background);
  font-size: 0.75rem !important;
  font-weight: 400;
  line-height: 1.25;
  overflow-wrap: anywhere;
  opacity: 0;
  visibility: hidden;
  transform: translate(-50%, 2px) scale(0.95);
  transform-origin: center bottom;
  pointer-events: none;
  transition:
    opacity 120ms var(--ease-out),
    transform 120ms var(--ease-out),
    visibility 120ms var(--ease-out);
}

html.userpatch-maia body .userpatch-provider-tooltip[hidden] {
  display: none !important;
}

html.userpatch-maia body .userpatch-provider-tooltip[data-state="open"] {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0) scale(1);
}

html.userpatch-maia body .userpatch-provider-tooltip::after {
  position: absolute;
  left: var(--userpatch-tooltip-arrow, 50%);
  z-index: 0;
  inline-size: 0.625rem;
  block-size: 0.625rem;
  background: inherit;
  content: "";
  transform: translateX(-50%) rotate(45deg);
}

html.userpatch-maia body .userpatch-provider-tooltip[data-side="top"]::after {
  inset-block-start: calc(100% - 0.3125rem);
}

html.userpatch-maia body .userpatch-provider-tooltip[data-side="bottom"] {
  transform-origin: center top;
}

html.userpatch-maia body .userpatch-provider-tooltip[data-side="bottom"]::after {
  inset-block-end: calc(100% - 0.3125rem);
}

html.userpatch-maia .userpatch-release-item.userpatch-filter-hidden {
  display: none !important;
}

html.userpatch-maia .userpatch-screens[hidden],
html.userpatch-maia .userpatch-release-list[hidden],
html.userpatch-maia .userpatch-mode-tabs[hidden] {
  display: none !important;
}

html.userpatch-maia .userpatch-detail-empty {
  padding: 1.5rem 0.25rem;
  color: var(--maia-muted-foreground);
  font-size: 0.9375rem;
  text-align: center;
}

/* Detail sections */

html.userpatch-maia .userpatch-detail-section {
  margin-block: 1.75rem 0;
}

html.userpatch-maia .userpatch-section-title {
  margin-block: 0 1rem;
  padding-block-end: 0.75rem;
  border-bottom: 1px solid var(--maia-border);
  color: var(--maia-foreground) !important;
  font-size: 1.25rem !important;
  font-weight: 600 !important;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

/* One screenshot per row, full width — a vertical stack, not a grid. */
html.userpatch-maia .userpatch-screens {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-block: 0;
  margin-inline: 0;
}

html.userpatch-maia .userpatch-screenshot {
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  min-block-size: 14rem;
  overflow: hidden;
  border: 0 !important;
  border-radius: 1rem;
  background: var(--maia-muted);
  text-decoration: none !important;
  transition: none !important;
}

html.userpatch-maia .userpatch-screenshot:hover {
  border-color: transparent !important;
  transform: none !important;
}

html.userpatch-maia .userpatch-screenshot img {
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

html.userpatch-maia .userpatch-trailer {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px solid var(--maia-border);
  border-radius: var(--maia-radius-2xl);
  background: var(--maia-muted);
}

html.userpatch-maia .userpatch-trailer iframe {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  border: 0;
}

html.userpatch-maia .userpatch-story {
  max-inline-size: 72ch;
  margin: 0;
  color: var(--maia-muted-foreground) !important;
  font-size: 1rem !important;
  line-height: 1.7 !important;
}

@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-release-row {
    padding: 16px 8px;
  }

  html.userpatch-maia .userpatch-release-actions {
    gap: 8px;
  }

  html.userpatch-maia .userpatch-provider-link,
  html.userpatch-maia .userpatch-release-action {
    inline-size: 34px;
    block-size: 34px;
  }


}

@media (prefers-reduced-motion: reduce) {
  html.userpatch-maia .userpatch-nav-link,
  html.userpatch-maia .userpatch-header-action,
  html.userpatch-maia .userpatch-brand,
  html.userpatch-maia .userpatch-nav-indicator,
  html.userpatch-maia .userpatch-quality-tab,
  html.userpatch-maia .userpatch-mode-tab,
  html.userpatch-maia .userpatch-provider-link,
  html.userpatch-maia .userpatch-provider-tooltip,
  html.userpatch-maia .userpatch-mobile-nav-item,
  html.userpatch-maia .userpatch-mobile-menu,
  html.userpatch-maia dialog.userpatch-search-dialog,
  html.userpatch-maia .page-numbers,
  html.userpatch-maia .userpatch-release-row {
    transform: none !important;
    transition:
      opacity 120ms ease,
      background-color 120ms ease,
      color 120ms ease !important;
  }
}

#userpatch-page-loader {
  position: fixed;
  inset: 0;
  z-index: 2147483640;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--maia-background, #0a0a0a);
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition: opacity 250ms ease, visibility 250ms ease;
}

#userpatch-page-loader.userpatch-page-loader-hidden {
  opacity: 0 !important;
  visibility: hidden !important;
  pointer-events: none !important;
}

.userpatch-page-spinner {
  inline-size: 2.75rem;
  block-size: 2.75rem;
  color: var(--maia-foreground, #ffffff);
  animation: userpatch-page-spin 0.8s linear infinite;
}

@keyframes userpatch-page-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  #userpatch-page-loader {
    transition: none !important;
  }
  .userpatch-page-spinner {
    animation-duration: 1.5s !important;
  }
}

${PROGRESSIVE_IMAGE_CSS}

${SCREENSHOT_VIEWER_CSS}
${POSTER_RECOVERY_CSS}
${LANDING_CSS}
${TRAILER_CSS}
${POSTER_FRAME_CSS}
${DETAIL_INFO_CSS}

html.userpatch-maia .userpatch-series-progress {
  display: block;
  margin-block-start: 0.25rem;
  color: var(--maia-muted-foreground);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.4;
  text-align: center;
}
html.userpatch-maia .userpatch-poster-panel > .userpatch-series-progress {
  margin-block-start: -0.5rem;
}
html.userpatch-maia main#main-content.userpatch-listing-ready li.thumb figure > a.userpatch-ongoing-poster,
html.userpatch-maia .userpatch-poster-frame.userpatch-ongoing-poster {
  border: 2px solid transparent !important;
  background:
    linear-gradient(var(--maia-muted), var(--maia-muted)) padding-box,
    var(--maia-hdhub-running-border, linear-gradient(135deg, #ff931e, #ff4938 52%, #dc2626)) border-box !important;
  box-shadow: var(--maia-hdhub-running-shadow,
    0 0 16px rgb(255 147 30 / 0.16),
    0 0 28px rgb(220 38 38 / 0.14)) !important;
}
${MOBILE_MENU_CSS}
${SETTINGS_CSS}
${SEARCH_RESULTS_CSS}
${fetchLinksCss(CONFIG.mobileLayoutBreakpointRem)}
html.userpatch-maia .userpatch-episode-watch {
  display: flex;
  align-items: center;
  gap: inherit;
}
@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results):has(.userpatch-episode-watch) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results) > .userpatch-release-actions:has(> .userpatch-episode-watch) {
    display: contents;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results) .userpatch-episode-watch {
    grid-area: 1 / 2;
    gap: 0.5rem;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row > .userpatch-release-actions:has(> .userpatch-episode-watch) > .userpatch-fetch-group {
    grid-area: 2 / 1 / auto / -1;
  }
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(.userpatch-episode-watch) > .userpatch-fetch-results,
  html.userpatch-maia[data-userpatch-fetch-links] .userpatch-release-row:has(> .userpatch-fetch-results) > .userpatch-release-actions:has(> .userpatch-episode-watch) > .userpatch-provider-link {
    grid-column: 1 / -1;
  }
}

html.userpatch-maia:not([data-userpatch-fetch-links]) .userpatch-release-row:has(.userpatch-release-source) {
  position: relative;
}
html.userpatch-maia:not([data-userpatch-fetch-links]) .userpatch-release-actions:has(> .userpatch-release-source) {
  position: static;
}
html.userpatch-maia:not([data-userpatch-fetch-links]) .userpatch-release-source::before {
  position: absolute;
  inset: 0;
  content: "";
}


${systemThemeCss()}
`

  // src/shared/quality-tabs.js
  const QUALITY_TAB_KEYS = ["all", "4k", "hd", "sd"]
  const setupIndicatorHover = (container, position, onFocus) => {
    const getButton = (target) => {
      const button = target instanceof Element ? target.closest("button") : null
      return button && container.contains(button) && !button.disabled
        ? button
        : null
    }
    const onPointerOver = (event) => {
      if (
        (event.pointerType === "mouse" || event.pointerType === "pen") &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        const button = getButton(event.target)
        if (button) {
          position(button)
        }
      }
    }
    const restore = () => position()
    const onFocusIn = (event) => {
      const button = getButton(event.target)
      if (button) {
        onFocus?.(button)
        position(button)
      }
    }
    const onFocusOut = (event) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !container.contains(event.relatedTarget)
      ) {
        restore()
      }
    }
    container.addEventListener("pointerover", onPointerOver)
    container.addEventListener("pointerleave", restore)
    container.addEventListener("focusin", onFocusIn)
    container.addEventListener("focusout", onFocusOut)
    return () => {
      container.removeEventListener("pointerover", onPointerOver)
      container.removeEventListener("pointerleave", restore)
      container.removeEventListener("focusin", onFocusIn)
      container.removeEventListener("focusout", onFocusOut)
    }
  }
  const positionSelectionIndicator = (indicator, container, target, kind) => {
    if (!target || !container.contains(target)) {
      indicator.dataset.ready = "false"
      return
    }
    const containerRect = container.getBoundingClientRect()
    const targetRect = target.getBoundingClientRect()
    if (
      !indicator.offsetWidth ||
      !indicator.offsetHeight ||
      !targetRect.width ||
      !targetRect.height
    ) {
      return
    }
    const scaleX = targetRect.width / indicator.offsetWidth
    const scaleY = targetRect.height / indicator.offsetHeight
    const radius =
      Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 12
    const prefix = `--userpatch-${kind}`
    indicator.style.setProperty(
      `${prefix}-x`,
      `${targetRect.left - containerRect.left - container.clientLeft}px`
    )
    indicator.style.setProperty(
      `${prefix}-y`,
      `${targetRect.top - containerRect.top - container.clientTop}px`
    )
    indicator.style.setProperty(`${prefix}-scale-x`, String(scaleX))
    indicator.style.setProperty(`${prefix}-scale-y`, String(scaleY))
    indicator.style.setProperty(`${prefix}-radius-x`, `${radius / scaleX}px`)
    indicator.style.setProperty(`${prefix}-radius-y`, `${radius / scaleY}px`)
    if (indicator.dataset.ready === "true") {
      indicator.dataset.animate = "true"
    }
    indicator.dataset.ready = "true"
  }
  const createQualityTabs = ({ storageKey, onQualityChange }) => {
    const element = document.createElement("div")
    element.className = "userpatch-quality-tabs"
    element.setAttribute("role", "group")
    element.setAttribute("aria-label", "Filter releases by quality")
    const indicator = document.createElement("span")
    indicator.className = "userpatch-quality-indicator"
    indicator.setAttribute("aria-hidden", "true")
    indicator.dataset.ready = "false"
    element.append(indicator)
    const buttons = new Map()
    for (const quality of QUALITY_TAB_KEYS) {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "userpatch-quality-tab"
      button.dataset.quality = quality
      button.dataset.tabContent = quality === "all" ? "label" : "icon"
      button.setAttribute("aria-pressed", quality === "all" ? "true" : "false")
      const label = QUALITY_LABELS[quality]
      button.setAttribute("aria-label", label)
      button.title = label
      if (quality === "all") {
        button.textContent = "All"
      } else {
        const icon = document.createElement("img")
        icon.src = USERPATCH_BADGE_DATA[quality]
        icon.alt = ""
        icon.width = 26
        icon.height = 15
        icon.decoding = "async"
        button.append(icon)
      }
      element.append(button)
      buttons.set(quality, button)
    }
    const savedQuality = storageGet(storageKey)
    let activeQuality =
      savedQuality && QUALITY_TAB_KEYS.includes(savedQuality)
        ? savedQuality
        : "all"
    const positionIndicator = (target) => {
      if (!element.hidden) {
        positionSelectionIndicator(
          indicator,
          element,
          target || buttons.get(activeQuality) || buttons.get("all"),
          "quality"
        )
      }
    }
    const positionActiveIndicator = () => {
      positionIndicator()
    }
    const getEventButton = (target) => {
      if (!(target instanceof Element)) {
        return null
      }
      const button = target.closest(".userpatch-quality-tab")
      return button instanceof HTMLElement && element.contains(button)
        ? button
        : null
    }
    const onClick = (event) => {
      const button = getEventButton(event.target)
      if (!button || button.disabled) {
        return
      }
      const newQuality = button.dataset.quality || "all"
      activeQuality = newQuality
      storageSet(storageKey, newQuality)
      for (const [q, btn] of buttons) {
        btn.setAttribute("aria-pressed", q === activeQuality ? "true" : "false")
      }
      positionIndicator()
      onQualityChange?.(activeQuality)
    }
    element.addEventListener("click", onClick)
    const cleanupIndicatorHover = setupIndicatorHover(
      element,
      positionIndicator
    )
    element.addEventListener("scroll", positionActiveIndicator, {
      passive: true,
    })
    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(positionActiveIndicator)
    resizeObserver?.observe(element)
    for (const button of buttons.values()) {
      resizeObserver?.observe(button)
    }
    if (!resizeObserver) {
      window.addEventListener("resize", positionActiveIndicator)
    }
    const refreshButtons = (availableQualities) => {
      const availableSet =
        availableQualities instanceof Set
          ? availableQualities
          : new Set(availableQualities)
      const saved = storageGet(storageKey)
      if (saved && QUALITY_TAB_KEYS.includes(saved)) {
        if (saved === "all" || availableSet.has(saved)) {
          activeQuality = saved
        } else if (!availableSet.has(activeQuality)) {
          activeQuality = "all"
        }
      } else if (activeQuality !== "all" && !availableSet.has(activeQuality)) {
        activeQuality = "all"
      }
      for (const [quality, button] of buttons) {
        const unavailable = quality !== "all" && !availableSet.has(quality)
        button.disabled = unavailable
        if (unavailable) {
          button.dataset.status = "unavailable"
        } else {
          delete button.dataset.status
        }
        button.setAttribute(
          "aria-pressed",
          quality === activeQuality ? "true" : "false"
        )
      }
      positionIndicator()
      return activeQuality
    }
    const cleanup = () => {
      element.removeEventListener("click", onClick)
      cleanupIndicatorHover()
      element.removeEventListener("scroll", positionActiveIndicator)
      if (resizeObserver) {
        resizeObserver.disconnect()
      } else {
        window.removeEventListener("resize", positionActiveIndicator)
      }
    }
    return {
      element,
      getActiveQuality: () => activeQuality,
      positionIndicator,
      refreshButtons,
      cleanup,
    }
  }

  // src/hdhub4u/detail.js
  const findPlay4uPlayer = (body, title) => {
    let candidate = null
    let trailerSection = /\btrailer\b/i.test(title)
    for (const element of body.querySelectorAll(
      "h2, h3, h4, h5, iframe[src]"
    )) {
      if (!element.matches("iframe")) {
        const heading = normalizeText(element.textContent)
        if (/\btrailer\b/i.test(heading)) {
          trailerSection = true
        } else if (/\b(?:watch online|full movie)\b/i.test(heading)) {
          trailerSection = false
        }
        continue
      }
      const url = URL.parse(element.getAttribute("src"), location.href)
      if (
        url?.origin === "https://play4u.org" &&
        /^\/video\/[a-z0-9]+\/?$/i.test(url.pathname)
      ) {
        if (trailerSection) {
          return {
            trailer: url.href,
            candidate: null,
          }
        }
        candidate ??= url.href
      }
    }
    return {
      trailer: null,
      candidate,
    }
  }
  const verifyPlay4uTrailer = (url, onTrailer) => {
    if (!url || typeof GM_xmlhttpRequest !== "function") {
      return
    }
    GM_xmlhttpRequest({
      method: "GET",
      url,
      anonymous: true,
      timeout: 5e3,
      responseType: "text",
      onload: (response) => {
        const finalUrl = URL.parse(response.finalUrl || url)
        if (
          response.status !== 200 ||
          finalUrl?.origin !== "https://play4u.org"
        ) {
          return
        }
        const title = response.responseText.match(
          /<title\b[^>]*>([^<]*)<\/title>/i
        )?.[1]
        if (/\btrailer\b/i.test(title || "")) {
          onTrailer(url)
        }
      },
    })
  }
  const extractDetail = () => {
    try {
      const main = document.querySelector("main#main-content.content-wrapper")
      const heading = main?.querySelector("h1.page-title")
      const body = main?.querySelector("main.page-body")
      if (!main || !heading || !body) {
        return null
      }
      const title = normalizeText(
        heading.querySelector(".material-text")?.textContent ||
          heading.textContent
      ).replace(
        /\s*[|–-]\s*(?:Full\s+(?:Movie|Series|Show)\s*)?HDHub4u.*$/i,
        ""
      )
      if (!title) {
        return null
      }
      const metaBox = main.querySelector(".page-meta")
      const date = normalizeText(
        metaBox?.querySelector("span")?.textContent || ""
      )
      const categories = []
      for (const link of metaBox?.querySelectorAll("a[href]") || []) {
        const label = normalizeText(
          link.querySelector("em")?.textContent || link.textContent
        )
        const href = link.getAttribute("href")
        if (label && href) {
          categories.push({
            label,
            href,
          })
        }
      }
      let poster = ""
      for (const image of body.querySelectorAll("img")) {
        const src = image.getAttribute("src") || ""
        if (!src || image.closest("h3") || /\.th\.jpg$/i.test(src)) {
          continue
        }
        if (image.closest(".code-block") || image.closest(".kp-header")) {
          continue
        }
        poster = image.src || src
        break
      }
      const metaValues = new Map()
      for (const strong of body.querySelectorAll(".kp-header strong")) {
        const cell = strong.closest("div")
        if (!cell) {
          continue
        }
        const label = normalizeText(strong.textContent).replace(/:$/, "")
        const full = normalizeText(cell.textContent)
        const value =
          label && full.startsWith(label)
            ? normalizeText(full.slice(label.length).replace(/^:/, ""))
            : full
        if (label && value && !metaValues.has(label)) {
          metaValues.set(label, value)
        }
      }
      const ratingValue =
        metaValues.get("iMDB Rating") || metaValues.get("IMDb Rating") || ""
      const ratingMatch = ratingValue.match(/([0-9]+(?:\.[0-9]+)?)\s*\/\s*10/)
      const imdbLink = body.querySelector('.kp-header a[href*="imdb.com"]')
      const metaRows = []
      for (const key of [
        "Stars",
        "Creator",
        "Director",
        "Genre",
        "Language",
        "Quality",
      ]) {
        const value = metaValues.get(key)
        if (value) {
          metaRows.push([key, value])
        }
      }
      if (date) {
        metaRows.push(["Posted", date])
      }
      const releases = []
      const episodes = []
      const screenshots = []
      const groupedWatchHeadings = new Set()
      let episodeHint = false
      const headingNodes = Array.from(body.querySelectorAll("h2, h3, h4, h5"))
      for (const node of headingNodes) {
        if (groupedWatchHeadings.has(node)) {
          continue
        }
        const text = normalizeText(node.textContent)
        const lower = text.toLowerCase()
        if (/screen\s*-?\s*shots?/.test(lower)) {
          continue
        }
        if (/download\s*links/.test(lower)) {
          continue
        }
        if (/single\s*episode/.test(lower)) {
          episodeHint = true
          continue
        }
        const anchors = Array.from(node.querySelectorAll("a[href]"))
        if (
          anchors.length &&
          anchors.every((anchor) => anchor.querySelector("img"))
        ) {
          for (const anchor of anchors) {
            const image = anchor.querySelector("img")
            if (image?.src) {
              const full = image.src.replace(/\.th(\.[a-z]+)$/i, "$1")
              screenshots.push({
                href: anchor.href,
                src: image.src,
                full: full === image.src ? "" : full,
                alt: image?.alt || "",
              })
            }
          }
          continue
        }
        const episodeMatch = text.match(
          /episodes?\s*0*(\d{1,3})(?:\s*(?:[-–—&]|to|and)\s*0*(\d{1,3}))?/i
        )
        const isEpisodeRow =
          Boolean(episodeMatch) || (episodeHint && node.matches("h3, h4"))
        if (isEpisodeRow) {
          if (episodeMatch && anchors.length) {
            for (
              let sibling = node.nextElementSibling;
              sibling?.matches("h3, h4");
              sibling = sibling.nextElementSibling
            ) {
              if (normalizeText(sibling.textContent) === "|") {
                continue
              }
              const playerLinks = Array.from(
                sibling.querySelectorAll("a[href]")
              )
              if (
                !playerLinks.length ||
                !playerLinks.every(
                  (anchor) => classifyEpisodeLink(anchor).kind === "watch"
                )
              ) {
                break
              }
              anchors.push(...playerLinks)
              groupedWatchHeadings.add(sibling)
            }
          }
          const episodeLinks = anchors.filter((anchor) => {
            const url = URL.parse(anchor.href)
            return (
              url &&
              /^https?:$/.test(url.protocol) &&
              url.origin !== location.origin &&
              !/(?:^|\.)hdhub4u\.[a-z]+$/i.test(url.hostname)
            )
          })
          if (
            !episodeMatch &&
            (!episodeLinks.length ||
              !/drive|instant|watch|download/i.test(text))
          ) {
            continue
          }
          let number = ""
          if (episodeMatch) {
            number = episodeMatch[2]
              ? `${episodeMatch[1]}-${episodeMatch[2]}`
              : episodeMatch[1]
          }
          let current = episodes.at(-1)
          if (!current || (number && current.number !== number)) {
            current = {
              number: number || `${episodes.length + 1}`,
              groups: [],
            }
            episodes.push(current)
          }
          if (!episodeLinks.length) {
            continue
          }
          const qualityToken =
            text.match(/(?:2160p|1080p|720p|480p|4k)/i)?.[0] || ""
          const size = extractSize(text)
          let group = current.groups.at(-1)
          if (!group || group.quality !== qualityToken) {
            group = {
              quality: qualityToken,
              size,
              links: [],
            }
            current.groups.push(group)
          }
          for (const anchor of episodeLinks) {
            group.links.push(classifyEpisodeLink(anchor))
          }
          continue
        }
        if (!anchors.length) {
          continue
        }
        const releaseAnchors = anchors.filter(isReleaseAnchor)
        if (!releaseAnchors.length) {
          continue
        }
        const rows = releaseAnchors.map(parseReleaseAnchor)
        const next = node.nextElementSibling
        if (next?.matches("h5")) {
          const note = normalizeText(next.textContent)
            .replace(/^\[/, "")
            .replace(/\]$/, "")
            .trim()
          if (note && rows.length) {
            rows.at(-1).audio = note
          }
        }
        releases.push(...rows)
      }
      let storyline = ""
      for (const node of headingNodes) {
        if (!/storyline/i.test(node.textContent)) {
          continue
        }
        let cursor = node.nextElementSibling
        for (let hops = 0; cursor && hops < 6; hops += 1) {
          const desc = cursor.matches(".kno-rdesc")
            ? cursor
            : cursor.querySelector(".kno-rdesc")
          if (desc) {
            const clone = desc.cloneNode(true)
            for (const label of clone.querySelectorAll("strong, em, span")) {
              label.remove()
            }
            storyline = normalizeText(clone.textContent)
            break
          }
          cursor = cursor.nextElementSibling
        }
        break
      }
      if (storyline.length < 24 || /^n\/?a\b/i.test(storyline)) {
        storyline = ""
      }
      const isSeries =
        episodes.length > 0 || /\b(?:season|series|episode)\b/i.test(title)
      const play4u = findPlay4uPlayer(body, title)
      return {
        title,
        date,
        categories,
        poster,
        rating: ratingMatch
          ? {
              score: `${ratingMatch[1]}/10`,
              href: imdbLink?.href || "",
            }
          : null,
        metaRows,
        releases,
        episodes,
        isSeries,
        screenshots,
        storyline,
        trailer: findTrailerUrl(body) || play4u.trailer,
        trailerCandidate: play4u.candidate,
      }
    } catch (error) {
      console.warn("userpatch extract failed:", error)
      return null
    }
  }
  const buildDetailPage = (data) => {
    const root = document.createElement("div")
    root.className = "userpatch-detail-root"
    const panel = document.createElement("aside")
    panel.className = "userpatch-poster-panel"
    const brand = document.createElement("a")
    brand.className = "userpatch-detail-brand"
    brand.href = "/"
    brand.setAttribute("aria-label", "HDHub4u home")
    const brandImage = document.createElement("img")
    brandImage.src = HEADER_WORDMARK_DATA_URI
    brandImage.alt = "HDHub4u"
    brandImage.decoding = "async"
    brand.append(brandImage)
    panel.append(brand)
    const frame = document.createElement("div")
    frame.className = "userpatch-poster-frame"
    const displayTitle = parseDisplayTitle(data.title)
    frame.classList.toggle("userpatch-ongoing-poster", displayTitle.ongoing)
    if (data.poster) {
      const image = document.createElement("img")
      image.src = data.poster
      image.alt = ""
      image.decoding = "async"
      image.fetchPriority = "high"
      image.loading = "eager"
      setupProgressiveImage(image)
      frame.append(image)
      panel.append(frame)
    }
    const title = document.createElement("h1")
    title.className = "userpatch-detail-title"
    title.textContent = displayTitle.title
    panel.append(title)
    const progress = createSeriesProgress(displayTitle.progress)
    if (progress) {
      panel.append(progress)
    }
    if (data.rating) {
      const score = document.createElement("div")
      score.className = "userpatch-imdb-score"
      const link = document.createElement("a")
      if (data.rating.href) {
        link.href = data.rating.href
        link.target = "_blank"
        link.rel = "noopener noreferrer"
      }
      link.setAttribute("aria-label", `IMDb rating ${data.rating.score}`)
      const logo = document.createElement("img")
      logo.src = IMDB_PRIMARY_LOGO_DATA_URI
      logo.alt = "IMDb"
      logo.decoding = "async"
      const value = document.createElement("span")
      value.className = "userpatch-imdb-rating"
      value.textContent = data.rating.score
      link.append(logo, value)
      score.append(link)
      panel.append(score)
    }
    const badges = getDetailBadgeNames(data)
    if (badges.length) {
      panel.append(buildPosterBadges(badges))
    }
    const mainColumn = document.createElement("div")
    mainColumn.className = "userpatch-detail-main"
    const toolbar = document.createElement("div")
    toolbar.className = "userpatch-detail-toolbar"
    const list = document.createElement("div")
    list.className = "userpatch-release-list"
    const emptyNote = document.createElement("p")
    emptyNote.className = "userpatch-detail-empty"
    emptyNote.hidden = true
    emptyNote.textContent = "No links match this filter"
    const qualityTabs = createQualityTabs({
      storageKey: CONFIG.storageKeys.movieQualityTab,
      onQualityChange: () => {
        applyQualityFilter()
      },
    })
    const applyQualityFilter = () => {
      const items = Array.from(
        list.querySelectorAll(":scope > .userpatch-release-item")
      )
      const available = new Set(
        items
          .map((item) => item.dataset.userpatchQuality)
          .filter((quality) => quality && quality !== "unknown")
      )
      const canFilter = available.size > 1
      qualityTabs.element.hidden = !canFilter
      const selectedQuality = qualityTabs.refreshButtons(available)
      const activeQuality = canFilter ? selectedQuality : "all"
      let visible = 0
      for (const item of items) {
        const quality = item.dataset.userpatchQuality || "unknown"
        const hidden = activeQuality !== "all" && quality !== activeQuality
        item.classList.toggle("userpatch-filter-hidden", hidden)
        if (!hidden) {
          visible += 1
        }
      }
      emptyNote.hidden = visible > 0
    }
    const hasLinksTab = !data.isSeries && data.releases.length > 0
    const hasArchiveTab =
      data.isSeries &&
      data.releases.some((row) => !row.external && !row.isWatch)
    const hasEpisodesTab = data.isSeries && data.episodes.length > 0
    let activeMode = "archive"
    if (data.isSeries && !hasArchiveTab) {
      activeMode = "episodes"
    }
    if (hasArchiveTab && hasEpisodesTab) {
      const savedMode = storageGet(CONFIG.storageKeys.seriesTab)
      if (savedMode === "archive" || savedMode === "episodes") {
        activeMode = savedMode
      }
    }
    const tabDefs = [
      ["info", "Info", "info"],
      ...(data.screenshots.length
        ? [["screenshot", "Screenshot", "film"]]
        : []),
      ...(hasLinksTab ? [["links", "Links", "download"]] : []),
      ...(hasArchiveTab ? [["archive", "Archive", "file-archive"]] : []),
      ...(hasEpisodesTab ? [["episodes", "Single Episode", "file-play"]] : []),
    ]
    const savedTab = storageGet(CONFIG.storageKeys.detailTab)
    let activeTab = "info"
    if (
      savedTab === "links" &&
      (hasLinksTab || hasArchiveTab || hasEpisodesTab)
    ) {
      activeTab = hasLinksTab ? "links" : activeMode
    } else if (savedTab === "screenshot" && data.screenshots.length) {
      activeTab = "screenshot"
    }
    const tabs = document.createElement("div")
    tabs.className = "userpatch-mode-tabs"
    tabs.setAttribute("role", "group")
    tabs.setAttribute("aria-label", "Switch detail sections")
    const tabScroller = document.createElement("div")
    tabScroller.className = "userpatch-mode-scroll"
    tabScroller.append(tabs)
    const tabIndicator = document.createElement("span")
    tabIndicator.className = "userpatch-mode-indicator"
    tabIndicator.setAttribute("aria-hidden", "true")
    tabIndicator.dataset.ready = "false"
    tabs.append(tabIndicator)
    const tabButtons = new Map()
    for (const [tab, label, iconName] of tabDefs) {
      const button = createModeTab(label, createLucideIcon(iconName))
      button.dataset.tab = tab
      button.setAttribute("aria-pressed", tab === activeTab ? "true" : "false")
      tabs.append(button)
      tabButtons.set(tab, button)
    }
    if (tabButtons.size < 2) {
      tabs.hidden = true
      tabScroller.hidden = true
    }
    const screenshotsPane = document.createElement("div")
    screenshotsPane.className = "userpatch-screens"
    screenshotsPane.hidden = activeTab !== "screenshot"
    for (const screenshot of data.screenshots) {
      const link = document.createElement("a")
      link.className = "userpatch-screenshot"
      link.href = screenshot.href
      link.target = "_blank"
      link.rel = "noopener noreferrer nofollow"
      const image = document.createElement("img")
      image.src = screenshot.src || screenshot.full
      image.alt = screenshot.alt || "Screenshot"
      image.loading = "lazy"
      image.fetchPriority = "low"
      image.decoding = "async"
      setupProgressiveImage(image, screenshot.full)
      image.addEventListener(
        "error",
        () => {
          if (screenshot.src && image.src !== screenshot.src) {
            image.src = screenshot.src
          }
        },
        { once: true }
      )
      link.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
          return
        }
        event.preventDefault()
        openScreenshotViewer(
          screenshot.full || screenshot.src,
          screenshot.alt,
          screenshot.src
        )
      })
      link.setAttribute("aria-haspopup", "dialog")
      link.append(image)
      screenshotsPane.append(link)
    }
    const positionTabIndicator = (target) => {
      positionSelectionIndicator(
        tabIndicator,
        tabs,
        target || tabButtons.get(activeTab),
        "mode"
      )
    }
    const getEventButton = (target) => {
      if (!(target instanceof Element)) {
        return null
      }
      const button = target.closest(".userpatch-mode-tab")
      return button instanceof HTMLElement && tabs.contains(button)
        ? button
        : null
    }
    const renderModeRows = () => {
      const openedReleases = getOpenedReleases()
      const fragment = document.createDocumentFragment()
      if (activeMode === "episodes") {
        for (const episode of data.episodes) {
          for (const group of episode.groups) {
            if (group.links.length) {
              fragment.append(buildEpisodeRow(episode, group, openedReleases))
            }
          }
        }
        if (!hasArchiveTab) {
          for (const row of data.releases) {
            fragment.append(buildReleaseRow(row, openedReleases))
          }
        }
      } else {
        for (const row of data.releases) {
          fragment.append(buildReleaseRow(row, openedReleases))
        }
      }
      list.replaceChildren(fragment)
    }
    const revealTab = (button) => {
      if (!button || !tabScroller.isConnected) {
        return
      }
      const viewport = tabScroller.getBoundingClientRect()
      const target = button.getBoundingClientRect()
      let left = 0
      if (target.left < viewport.left) {
        left = target.left - viewport.left - 4
      } else if (target.right > viewport.right) {
        left = target.right - viewport.right + 4
      }
      if (left) {
        tabScroller.scrollBy({
          left,
          behavior: "instant",
        })
      }
    }
    const applyTab = (tab) => {
      activeTab = tab
      for (const [key, button] of tabButtons) {
        button.setAttribute("aria-pressed", key === tab ? "true" : "false")
      }
      const showLinks = tab !== "screenshot" && tab !== "info"
      infoPane.hidden = tab !== "info"
      screenshotsPane.hidden = tab !== "screenshot"
      list.hidden = !showLinks
      emptyNote.hidden = !showLinks
      qualityTabs.element.hidden = !showLinks
      if (showLinks) {
        if ((tab === "archive" || tab === "episodes") && tab !== activeMode) {
          activeMode = tab
          storageSet(CONFIG.storageKeys.seriesTab, activeMode)
          renderModeRows()
        }
        applyQualityFilter()
      }
      revealTab(tabButtons.get(tab))
      positionTabIndicator()
    }
    const onClick = (event) => {
      const button = getEventButton(event.target)
      if (!button || button.dataset.tab === activeTab) {
        return
      }
      const tab = button.dataset.tab
      storageSet(
        CONFIG.storageKeys.detailTab,
        tab === "info" || tab === "screenshot" ? tab : "links"
      )
      applyTab(tab)
      mainColumn.scrollTo({
        top: 0,
        behavior: "instant",
      })
      const inset =
        Number.parseFloat(getComputedStyle(toolbar).insetBlockStart) || 0
      const offset = mainColumn.getBoundingClientRect().top - inset
      if (offset < 0) {
        window.scrollBy({
          top: offset,
          behavior: "instant",
        })
      }
    }
    const positionActiveTabIndicator = () => {
      requestAnimationFrame(() => {
        if (tabs.isConnected) {
          revealTab(tabButtons.get(activeTab))
          positionTabIndicator()
        }
      })
    }
    const tabResizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(positionActiveTabIndicator)
    tabResizeObserver?.observe(tabs)
    for (const button of tabButtons.values()) {
      tabResizeObserver?.observe(button)
    }
    if (!tabResizeObserver) {
      window.addEventListener("resize", positionActiveTabIndicator)
    }
    document.fonts?.ready.then(positionActiveTabIndicator)
    tabs.addEventListener("click", onClick)
    setupIndicatorHover(tabs, positionTabIndicator, revealTab)
    const infoPane = document.createElement("section")
    infoPane.className = "userpatch-detail-info"
    infoPane.hidden = true
    toolbar.append(tabScroller, qualityTabs.element)
    mainColumn.append(toolbar, infoPane, screenshotsPane, list, emptyNote)
    renderModeRows()
    applyTab(activeTab)
    const infoEntries = [
      ["Posted", data.date],
      ...data.metaRows.filter(([label]) => label !== "Posted"),
      ["Storyline", data.storyline],
    ]
    infoPane.append(createDetailInfoList(infoEntries))
    const trailer = createTrailer(data.trailer)
    if (trailer) {
      infoPane.append(trailer)
    } else {
      verifyPlay4uTrailer(data.trailerCandidate, (url) => {
        if (infoPane.isConnected) {
          infoPane.append(createTrailer(url))
        }
      })
    }
    root.append(panel, mainColumn)
    document.body.append(root)
    const onReleaseClick = (event) => {
      if (event.target.closest(".userpatch-provider-link")) {
        return
      }
      const source = event.target.closest(
        "a:is(.userpatch-release-item, .userpatch-release-source)"
      )
      const item = source?.closest(".userpatch-release-item")
      if (!item) {
        return
      }
      markReleaseOpened(item.querySelector(".userpatch-release-row"), item)
      saveOpenedRelease(item.dataset.userpatchFilename, source.href)
    }
    root.addEventListener("click", onReleaseClick, true)
    setDetailTooltipCleanup(setupProviderTooltip(root))
  }
  const ensureDetailPage = () => {
    if (document.querySelector(".userpatch-detail-root")) {
      return true
    }
    const data = extractDetail()
    if (!data) {
      return false
    }
    if (!data.releases.length && !data.episodes.length && !data.trailer) {
      return false
    }
    buildDetailPage(data)
    return true
  }

  // src/shared/dom.js
  const normalizePathname = (path) => {
    try {
      return new URL(path, location.href).pathname.replace(/\/+$/, "") || "/"
    } catch {
      return ""
    }
  }

  // src/hdhub4u/search-dialog.js
  let searchDialog = null
  const openSearchDialog = () => {
    if (
      typeof HTMLDialogElement === "undefined" ||
      !(searchDialog instanceof HTMLDialogElement) ||
      typeof searchDialog.showModal !== "function" ||
      !searchDialog.isConnected
    ) {
      return false
    }
    if (!searchDialog.open) {
      searchDialog.showModal()
    }
    return true
  }
  const ensureSearchDialog = () => {
    if (!document.body || searchDialog?.isConnected) {
      return false
    }
    if (typeof HTMLDialogElement === "undefined") {
      return false
    }
    const dialog = document.createElement("dialog")
    dialog.id = "userpatch-search-dialog"
    dialog.className = "userpatch-search-dialog"
    dialog.setAttribute("aria-label", "Search movies and TV shows")
    dialog.setAttribute("closedby", "any")
    const form = document.createElement("form")
    form.className = "search-form"
    form.setAttribute("role", "search")
    form.method = "get"
    form.action = CONFIG.searchPagePath
    const inputGroup = document.createElement("div")
    inputGroup.className = "search-input-container"
    inputGroup.setAttribute("role", "group")
    const addon = document.createElement("span")
    addon.className = "userpatch-input-group-addon"
    addon.setAttribute("aria-hidden", "true")
    const icon = document.createElement("span")
    icon.className = "search-icon-overlay"
    icon.append(createLucideIcon("search"))
    addon.append(icon)
    const input = document.createElement("input")
    input.className = "search-input-overlay"
    input.type = "search"
    input.name = "q"
    input.placeholder = "Search movies and TV shows"
    input.setAttribute("aria-label", "Search movies and TV shows")
    input.setAttribute("autocomplete", "off")
    input.setAttribute("autocapitalize", "none")
    input.setAttribute("autocorrect", "off")
    input.setAttribute("spellcheck", "false")
    input.setAttribute("enterkeyhint", "search")
    input.maxLength = 200
    if (location.pathname === CONFIG.searchPagePath) {
      input.value = new URLSearchParams(location.search).get("q") || ""
      input.addEventListener("focus", () => input.select())
    }
    const submit = document.createElement("button")
    submit.type = "submit"
    submit.className = "search-submit"
    submit.hidden = true
    submit.setAttribute("aria-hidden", "true")
    inputGroup.append(addon, input, submit)
    form.append(inputGroup)
    dialog.append(form)
    document.body.append(dialog)
    searchDialog = dialog
    let pointerStartedOutside = false
    const isOutsideDialog = (event) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }
    const onPointerDown = (event) => {
      pointerStartedOutside = isOutsideDialog(event)
    }
    const onPointerUp = (event) => {
      const shouldDismiss =
        pointerStartedOutside && isOutsideDialog(event) && dialog.open
      pointerStartedOutside = false
      if (shouldDismiss) {
        dialog.close()
      }
    }
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("pointerdown", onPointerDown)
      dialog.addEventListener("pointerup", onPointerUp)
    }
    return true
  }
  const resetSearchDialog = () => {
    searchDialog = null
  }

  // src/hdhub4u/mobile-nav.js
  let mobileMenu = null
  const ensureMobileMenu = () => {
    if (!document.body) {
      return null
    }
    if (mobileMenu?.isConnected) {
      return mobileMenu
    }
    const items = collectNavigation()
    const menu = createMobileMenu(
      CONFIG.mobileMenuId,
      HEADER_WORDMARK_DATA_URI,
      "HDHub4u",
      createLucideIcon("x")
    )
    const nav = document.createElement("nav")
    nav.className = "userpatch-mobile-menu-nav"
    nav.setAttribute("aria-label", "Site navigation")
    const list = document.createElement("ul")
    list.className = "userpatch-mobile-menu-list"
    let groupIndex = 0
    for (const item of items) {
      const listItem = document.createElement("li")
      listItem.className = "userpatch-mobile-menu-item"
      if (item.children) {
        const group = document.createElement("details")
        group.className = "userpatch-mobile-menu-group"
        const summary = document.createElement("summary")
        summary.className = "userpatch-mobile-menu-summary"
        const label = document.createElement("span")
        label.textContent = item.label
        const submenuId = `userpatch-mobile-menu-sublist-${groupIndex}`
        summary.setAttribute("aria-controls", submenuId)
        summary.append(label, createLucideIcon("chevron-down"))
        const submenu = document.createElement("ul")
        submenu.className = "userpatch-mobile-menu-sublist"
        submenu.id = submenuId
        for (const child of item.children) {
          const childItem = document.createElement("li")
          const link = document.createElement("a")
          link.className = "userpatch-mobile-menu-link"
          link.href = child.href
          link.textContent = child.label
          childItem.append(link)
          submenu.append(childItem)
        }
        group.append(summary, submenu)
        listItem.append(group)
        groupIndex += 1
      } else {
        const link = document.createElement("a")
        link.className = "userpatch-mobile-menu-link"
        link.href = item.href
        if (!item.href.startsWith("/")) {
          link.target = "_blank"
          link.rel = "noopener noreferrer"
        }
        link.textContent = item.label
        listItem.append(link)
      }
      list.append(listItem)
    }
    nav.append(list)
    menu.append(nav)
    document.body.append(menu)
    mobileMenu = menu
    return menu
  }
  let mobileNavigationElement = null
  const ensureMobileNavigation = () => {
    if (!document.body) {
      return false
    }
    if (mobileNavigationElement?.isConnected) {
      return true
    }
    if (!ensureMobileMenu()) {
      return false
    }
    const navigation = document.createElement("nav")
    navigation.className = "userpatch-mobile-nav"
    navigation.setAttribute("aria-label", "Mobile navigation")
    for (const [destination, label] of CONFIG.mobileNavigationItems) {
      const isAction = destination === "menu" || destination === "search"
      const item = document.createElement(isAction ? "button" : "a")
      item.className = "userpatch-mobile-nav-item"
      item.setAttribute("aria-label", label)
      if (
        destination === "search" &&
        location.pathname === CONFIG.searchPagePath
      ) {
        item.setAttribute("aria-current", "page")
      }
      if (isAction) {
        item.type = "button"
        if (destination === "menu") {
          bindMobileMenuButton(item, CONFIG.mobileMenuId, openMobileMenu)
        } else {
          item.addEventListener("click", () => {
            if (!openSearchDialog()) {
              location.href = CONFIG.searchPagePath
            }
          })
        }
      } else {
        item.href = destination
      }
      const icon = document.createElement("span")
      icon.className = "userpatch-mobile-nav-icon"
      icon.setAttribute("aria-hidden", "true")
      if (label === "Home") {
        icon.classList.add("userpatch-mobile-nav-icon-brand")
        const image = document.createElement("img")
        image.className = "userpatch-mobile-nav-brand-logo"
        image.src = SITE_ICON_DATA_URI
        image.alt = ""
        image.width = 20
        image.height = 20
        image.decoding = "async"
        icon.append(image)
      } else {
        icon.append(
          createLucideIcon(destination === "menu" ? "menu" : "search")
        )
      }
      const text = document.createElement("span")
      text.textContent = label
      item.append(icon, text)
      navigation.append(item)
    }
    navigation.append(createSettingsButton(CONFIG, true))
    document.body.append(navigation)
    mobileNavigationElement = navigation
    const currentPath = normalizePathname(location.pathname)
    for (const link of navigation.querySelectorAll("a[href]")) {
      const targetPath = normalizePathname(link.href)
      if (targetPath === currentPath) {
        link.setAttribute("aria-current", "page")
      } else {
        link.removeAttribute("aria-current")
      }
    }
    return true
  }
  const resetMobileNavigationState = () => {
    mobileMenu = null
    mobileNavigationElement = null
  }
  const openMobileMenu = () => ensureMobileMenu()?.showModal()

  // src/hdhub4u/header-nav.js
  const NAV_LABEL_WORD_FIXES = [
    [/\bbollywood\b/gi, "Bollywood"],
    [/\bhollywood\b/gi, "Hollywood"],
    [/\bgenres\b/gi, "Genres"],
  ]
  const normalizeNavItemLabel = (label) => {
    let text = label
    for (const [pattern, replacement] of NAV_LABEL_WORD_FIXES) {
      text = text.replace(pattern, replacement)
    }
    return text
  }
  const NAV_INDICATOR_CLASS = "userpatch-nav-indicator"
  let searchNavigation
  const prepareSearchNavigation = () => {
    if (
      document.querySelector("#category-links") ||
      Array.isArray(searchNavigation)
    ) {
      return true
    }
    if (searchNavigation === undefined) {
      searchNavigation = null
      void fetch("/", { signal: AbortSignal.timeout(3e3) })
        .then(async (response) => {
          if (
            !response.ok ||
            URL.parse(response.url)?.origin !== location.origin
          ) {
            return []
          }
          const template = document.createElement("template")
          template.innerHTML = await response.text()
          return collectNavigation(template.content)
        })
        .then((items) => {
          searchNavigation = items
        })
        .catch(() => {
          searchNavigation = []
        })
        .finally(schedulePageProcessing)
    }
    return false
  }
  const collectNavigation = (root = document) => {
    if (
      root === document &&
      !root.querySelector("#category-links") &&
      searchNavigation
    ) {
      return searchNavigation
    }
    const isNavHref = (href) =>
      /^https?:$/.test(URL.parse(href, location.origin)?.protocol || "")
    const items = []
    const links = root.querySelector("#category-links")
    if (links) {
      for (const item of links.children) {
        if (item.id === "mobile-search") {
          continue
        }
        const trigger = item.querySelector(":scope > a")
        const submenu = item.querySelectorAll(":scope > .dropdown-menu a[href]")
        if (submenu.length && trigger) {
          const label = normalizeNavItemLabel(
            normalizeText(trigger.textContent.replace("▾", ""))
          )
          const children = []
          for (const link of submenu) {
            const childLabel = normalizeNavItemLabel(
              normalizeText(link.textContent)
            )
            const href = link.getAttribute("href")
            if (childLabel && href && href !== "#" && isNavHref(href)) {
              children.push({
                label: childLabel,
                href,
              })
            }
          }
          if (label && children.length) {
            items.push({
              label,
              children,
            })
          }
          continue
        }
        if (!(trigger instanceof HTMLAnchorElement)) {
          continue
        }
        const label = normalizeNavItemLabel(
          normalizeText(
            trigger.textContent.replace("🏠", "").replace(/HDHub4u\s+/i, "")
          )
        )
        const href = trigger.getAttribute("href")
        if (label && href && href !== "#" && isNavHref(href)) {
          if (
            label.toLowerCase() === "home" ||
            href === "/" ||
            href === location.origin ||
            href === `${location.origin}/`
          ) {
            continue
          }
          items.push({
            label,
            href,
          })
        }
      }
    }
    const fourKButton = root.querySelector(
      ".navbar-header-custom a.custom-button[href]"
    )
    if (fourKButton && isNavHref(fourKButton.getAttribute("href"))) {
      const label =
        normalizeNavItemLabel(normalizeText(fourKButton.textContent)) ||
        "4K Movies"
      items.push({
        label,
        href: fourKButton.getAttribute("href"),
      })
    }
    return items
  }
  const matchesCurrentPage = (href) => {
    if (!href || href === "#") {
      return false
    }
    try {
      const url = new URL(href, location.href)
      if (url.origin !== location.origin) {
        return false
      }
      const targetPath = normalizePathname(url.pathname).toLowerCase()
      const currentPath = normalizePathname(location.pathname).toLowerCase()
      return (
        targetPath === currentPath ||
        (targetPath !== "/" && currentPath.startsWith(`${targetPath}/`))
      )
    } catch {
      return false
    }
  }
  let headerElement = null
  let headerNavContainer = null
  let headerNavIndicator = null
  let headerNavResizeObserver = null
  let refreshHeaderIndicator = () => {}
  const positionHeaderIndicator = (target) => {
    if (!headerNavIndicator || !headerNavContainer) {
      return
    }
    if (
      !target ||
      !headerNavContainer.contains(target) ||
      !window.matchMedia("(min-width: 46.01rem)").matches
    ) {
      headerNavIndicator.dataset.ready = "false"
      return
    }
    positionSelectionIndicator(
      headerNavIndicator,
      headerNavContainer,
      target,
      "nav"
    )
  }
  const positionActiveHeaderIndicator = () => {
    if (!headerNavContainer) {
      return
    }
    for (const item of headerNavContainer.querySelectorAll(
      ".userpatch-brand, .userpatch-nav-link, .userpatch-search-toggle"
    )) {
      item.classList.remove("userpatch-nav-active")
    }
    const search = headerNavContainer.querySelector(".userpatch-search-toggle")
    const onSearchPage = location.pathname === CONFIG.searchPagePath
    let activeItem = null
    if (onSearchPage) {
      search?.setAttribute("aria-current", "page")
      activeItem = search
    } else {
      search?.removeAttribute("aria-current")
      if (normalizePathname(location.pathname) === "/") {
        activeItem = headerNavContainer.querySelector(".userpatch-brand")
      }
    }
    if (!activeItem) {
      for (const link of headerNavContainer.querySelectorAll(
        "a.userpatch-nav-link[href]"
      )) {
        if (matchesCurrentPage(link.getAttribute("href"))) {
          activeItem = link
          break
        }
      }
    }
    if (!activeItem) {
      for (const dropdown of headerNavContainer.querySelectorAll(
        ".userpatch-nav-item.dropdown"
      )) {
        const childMatches = [
          ...dropdown.querySelectorAll(".userpatch-dropdown-item[href]"),
        ].some((link) => matchesCurrentPage(link.getAttribute("href")))
        if (childMatches) {
          activeItem = dropdown.querySelector(":scope > .userpatch-nav-link")
          break
        }
      }
    }
    if (activeItem) {
      activeItem.classList.add("userpatch-nav-active")
    }
    positionHeaderIndicator(activeItem)
  }
  const setupHeaderIndicator = (container) => {
    headerNavContainer = container
    headerNavIndicator = document.createElement("span")
    headerNavIndicator.className = NAV_INDICATOR_CLASS
    headerNavIndicator.setAttribute("aria-hidden", "true")
    headerNavIndicator.dataset.ready = "false"
    container.prepend(headerNavIndicator)
    const getEventItem = (target) => {
      if (!(target instanceof Element)) {
        return null
      }
      return target.closest(
        ".userpatch-brand, .userpatch-nav-link, .userpatch-header-action"
      )
    }
    const onPointerOver = (event) => {
      if (
        (event.pointerType !== "mouse" && event.pointerType !== "pen") ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        return
      }
      const item = getEventItem(event.target)
      if (item) {
        positionHeaderIndicator(item)
      }
    }
    const onFocusIn = (event) => {
      const item = getEventItem(event.target)
      if (item) {
        positionHeaderIndicator(item)
      }
    }
    const onFocusOut = (event) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !container.contains(event.relatedTarget)
      ) {
        positionActiveHeaderIndicator()
      }
    }
    container.addEventListener("pointerover", onPointerOver)
    container.addEventListener("pointerleave", positionActiveHeaderIndicator)
    container.addEventListener("focusin", onFocusIn)
    container.addEventListener("focusout", onFocusOut)
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", positionActiveHeaderIndicator)
    } else {
      headerNavResizeObserver = new ResizeObserver(
        positionActiveHeaderIndicator
      )
      headerNavResizeObserver.observe(container)
    }
    refreshHeaderIndicator = positionActiveHeaderIndicator
    positionActiveHeaderIndicator()
  }
  const ensureHeader = () => {
    if (!document.body) {
      return false
    }
    if (headerElement?.isConnected) {
      refreshHeaderIndicator()
      return true
    }
    const items = collectNavigation()
    const header = document.createElement("header")
    header.className = "userpatch-header"
    const inner = document.createElement("div")
    inner.className = "userpatch-header-inner"
    const container = document.createElement("div")
    container.className = "userpatch-header-container"
    const brand = document.createElement("a")
    brand.className = "userpatch-brand"
    brand.href = "/"
    brand.setAttribute("aria-label", "HDHub4u home")
    const brandImage = document.createElement("img")
    brandImage.src = HEADER_WORDMARK_DATA_URI
    brandImage.alt = "HDHub4u"
    brandImage.decoding = "async"
    brand.append(brandImage)
    container.append(brand)
    if (items.length) {
      const nav = document.createElement("nav")
      nav.className = "userpatch-nav"
      nav.setAttribute("aria-label", "Site navigation")
      const list = document.createElement("ul")
      list.className = "userpatch-nav-list"
      for (const item of items) {
        const listItem = document.createElement("li")
        listItem.className = "userpatch-nav-item"
        if (item.children) {
          listItem.classList.add("dropdown")
          const trigger = document.createElement("button")
          trigger.type = "button"
          trigger.className = "userpatch-nav-link"
          trigger.setAttribute("aria-haspopup", "true")
          trigger.setAttribute("aria-expanded", "false")
          const text = document.createElement("span")
          text.textContent = item.label
          trigger.append(text, createLucideIcon("chevron-down"))
          const submenu = document.createElement("ul")
          submenu.className = "userpatch-dropdown-menu"
          for (const child of item.children) {
            const childItem = document.createElement("li")
            const link = document.createElement("a")
            link.className = "userpatch-dropdown-item"
            link.href = child.href
            link.textContent = child.label
            childItem.append(link)
            submenu.append(childItem)
          }
          trigger.addEventListener("click", (event) => {
            event.stopPropagation()
            const willOpen = !listItem.classList.contains("open")
            for (const other of header.querySelectorAll(
              ".userpatch-nav-item.dropdown.open"
            )) {
              if (other !== listItem) {
                other.classList.remove("open")
                other
                  .querySelector(":scope > .userpatch-nav-link")
                  ?.setAttribute("aria-expanded", "false")
              }
            }
            listItem.classList.toggle("open", willOpen)
            trigger.setAttribute("aria-expanded", String(willOpen))
          })
          listItem.append(trigger, submenu)
        } else {
          const link = document.createElement("a")
          link.className = "userpatch-nav-link"
          link.href = item.href
          if (!item.href.startsWith("/")) {
            link.target = "_blank"
            link.rel = "noopener noreferrer"
          }
          link.textContent = item.label
          listItem.append(link)
        }
        list.append(listItem)
      }
      nav.append(list)
      container.append(nav)
    }
    const searchToggle = document.createElement("button")
    searchToggle.type = "button"
    searchToggle.className = "userpatch-header-action userpatch-search-toggle"
    searchToggle.setAttribute("aria-label", "Search")
    searchToggle.setAttribute("aria-haspopup", "dialog")
    searchToggle.append(createLucideIcon("search"))
    searchToggle.addEventListener("click", () => {
      openSearchDialog()
    })
    const menuToggle = document.createElement("button")
    menuToggle.type = "button"
    menuToggle.className = "userpatch-header-action userpatch-menu-toggle"
    menuToggle.setAttribute("aria-label", "Menu")
    bindMobileMenuButton(menuToggle, CONFIG.mobileMenuId, openMobileMenu)
    menuToggle.append(createLucideIcon("menu"))
    const settings = createSettingsButton(CONFIG)
    settings.classList.add("userpatch-header-action")
    container.append(menuToggle, searchToggle, settings)
    inner.append(container)
    header.append(inner)
    document.body.prepend(header)
    headerElement = header
    setupHeaderIndicator(container)
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".userpatch-nav-item.dropdown")) {
        for (const openDropdown of header.querySelectorAll(
          ".userpatch-nav-item.dropdown.open"
        )) {
          openDropdown.classList.remove("open")
          openDropdown
            .querySelector(":scope > .userpatch-nav-link")
            ?.setAttribute("aria-expanded", "false")
        }
      }
    })
    return true
  }
  const resetHeaderNavigation = () => {
    headerElement = null
    headerNavContainer = null
    headerNavIndicator = null
    refreshHeaderIndicator = () => {}
    if (headerNavResizeObserver) {
      headerNavResizeObserver.disconnect()
      headerNavResizeObserver = null
    }
  }

  // src/hdhub4u/listing.js
  const normalizePagination = (root = document) => {
    for (const list of root.querySelectorAll("ul.pagination")) {
      const wrapper = list.closest(".pagination-wrapper")
      if (wrapper) {
        wrapper.setAttribute("role", "navigation")
        wrapper.setAttribute("aria-label", "Pagination")
      }
      const pages = Array.from(list.querySelectorAll(".page-numbers")).filter(
        (element) => /^\d+$/.test(element.textContent.trim())
      )
      const first = pages[0]
      const last = pages.at(-1)
      for (const page of pages) {
        const current = page.classList.contains("current")
        page
          .closest("li")
          ?.classList.toggle(
            "userpatch-pagination-neighbor",
            page !== first && page !== last && !current
          )
        page.setAttribute("aria-label", `Page ${page.textContent.trim()}`)
        if (current) {
          page.setAttribute("aria-current", "page")
        }
      }
    }
    for (const arrow of root.querySelectorAll(
      "a.page-numbers.next, a.next, .pagination-next a, a[rel='next']"
    )) {
      if (!arrow.dataset.userpatchNormalized) {
        arrow.dataset.userpatchNormalized = "true"
        arrow.textContent = ""
        arrow.setAttribute("aria-label", "Next page")
        arrow.append(createLucideIcon("arrow-right"))
      }
    }
    for (const arrow of root.querySelectorAll(
      "a.page-numbers.prev, a.prev, .pagination-prev a, a[rel='prev']"
    )) {
      if (!arrow.dataset.userpatchNormalized) {
        arrow.dataset.userpatchNormalized = "true"
        arrow.textContent = ""
        arrow.setAttribute("aria-label", "Previous page")
        arrow.append(createLucideIcon("arrow-left"))
      }
    }
  }
  const ensureListingPage = () => {
    const main = document.querySelector("main#main-content.content-wrapper")
    if (!main) {
      return false
    }
    normalizePagination(main)
    normalizeListingTitles(main)
    if (main.classList.contains("userpatch-listing-ready")) {
      return true
    }
    const grid = main.querySelector("ul.recent-movies")
    if (!grid) {
      return false
    }
    for (const child of main.children) {
      if (child.matches("section.home-wrapper, .pagination-wrapper")) {
        child.classList.add(KEEP_CLASS)
      }
    }
    if (!main.querySelector(`.userpatch-keep ul.recent-movies`)) {
      for (const child of main.children) {
        child.classList.remove(KEEP_CLASS)
      }
      return false
    }
    for (const heading of main.querySelectorAll(
      "h2, .category-name, .page-title, .widget-title, .left-wrapper > h2, .home-wrapper > h2, .latest-releases-header"
    )) {
      heading.remove()
    }
    normalizePagination(main)
    for (const link of main.querySelectorAll(
      "li.thumb figure > a, li.thumb a"
    )) {
      link.setAttribute("draggable", "false")
    }
    let imageIndex = 0
    for (const img of main.querySelectorAll(
      "li.thumb figure > a > img, li.thumb img"
    )) {
      img.setAttribute("draggable", "false")
      if (imageIndex === 0) {
        img.fetchPriority = "high"
        img.loading = "eager"
      } else if (!img.hasAttribute("loading")) {
        img.loading = "lazy"
      }
      imageIndex += 1
      setupPosterRecovery(img)
      setupProgressiveImage(img)
    }
    for (const captionLink of main.querySelectorAll("li.thumb figcaption a")) {
      captionLink.tabIndex = -1
    }
    main.classList.add(LISTING_READY_CLASS)
    return true
  }

  // src/shared/managed-meta.js
  const restoreManagedMeta = (metaIds) => {
    for (const id of metaIds) {
      const meta = document.getElementById(id)
      if (meta) {
        if (meta.dataset.originalContent !== undefined) {
          meta.content = meta.dataset.originalContent
          if (meta.dataset.originalId) {
            meta.id = meta.dataset.originalId
          } else {
            meta.removeAttribute("id")
          }
          delete meta.dataset.originalId
          delete meta.dataset.originalContent
        } else {
          meta.remove()
        }
      }
    }
    const modifiedViewportMeta = document.querySelector(
      'meta[name="viewport"][data-original-content]'
    )
    if (modifiedViewportMeta) {
      modifiedViewportMeta.content =
        modifiedViewportMeta.dataset.originalContent || ""
      delete modifiedViewportMeta.dataset.originalContent
    }
  }

  // src/hdhub4u/teardown.js
  const removeBookmarkOverlay = () => {
    try {
      for (const overlay of document.querySelectorAll("[id^='bb-overlay-']")) {
        overlay.remove()
      }
      const body = document.body
      if (body) {
        const classNames = (body.getAttribute("class") || "").split(/\s+/)
        for (const className of classNames) {
          if (className.startsWith("bb-")) {
            body.classList.remove(className)
          }
        }
      }
    } catch {}
  }
  const removeAppChrome = () => {
    dismissPageLoader(true)
    resetHeaderNavigation()
    resetSearchDialog()
    resetMobileNavigationState()
    removeSettings()
    clearDetailTooltipCleanup()
    resetScreenshotViewer()
    for (const node of document.querySelectorAll(
      ".userpatch-header, dialog.userpatch-search-dialog, .userpatch-mobile-nav, .userpatch-mobile-menu, .userpatch-detail-root, .userpatch-provider-tooltip"
    )) {
      node.remove()
    }
    const main = document.querySelector("main#main-content")
    if (main) {
      main.classList.remove(LISTING_READY_CLASS)
      for (const child of main.querySelectorAll(`.${KEEP_CLASS}`)) {
        child.classList.remove(KEEP_CLASS)
      }
    }
    restoreManagedMeta([COLOR_SCHEME_META_ID, THEME_COLOR_META_ID])
    document.getElementById(FONT_STYLE_ID)?.remove()
    document.getElementById(STYLE_ID)?.remove()
    document.documentElement?.classList.remove(
      MAIA_CLASS,
      DETAIL_PAGE_CLASS,
      HBLINKS_PAGE_CLASS
    )
    delete document.documentElement.dataset.userpatchTheme
  }

  // src/hdhub4u/main.js
  showRedesignLoader(/(^|\.)(hdhub4u|hblinks)\./i)
  if (isHblinksHost()) {
    watchHblinksFavicon()
  }
  const processCurrentPage = () => {
    if (isCloudflareChallenge$1()) {
      dismissPageLoader(true)
      removeAppChrome()
      return true
    }
    if (!ensureStyles()) {
      if (document.documentElement?.classList.contains("userpatch-maia")) {
        removeAppChrome()
      }
      return false
    }
    if (isSearchResultsPage()) {
      applySiteBranding()
      const firstVisit = ensureSearchDialog()
      if (prepareSearchNavigation()) {
        ensureHeader()
        ensureMobileNavigation()
      }
      if (firstVisit && !new URLSearchParams(location.search).get("q")) {
        openSearchDialog()
      }
      return normalizeSearchResultsPage()
    }
    if (isLandingPage()) {
      if (redirectLandingPage()) {
        return true
      }
      if (document.readyState === "loading") {
        return false
      }
      applySiteBranding()
      return ensureLandingPage()
    }
    applyFetchLinksSetting(
      isHblinksHost() ? hblinksFetchLinksKey : CONFIG.fetchLinksKey
    )
    if (isHblinksArchivePage()) {
      const pageReady = ensureHblinksPage()
      document.documentElement.classList.toggle(HBLINKS_PAGE_CLASS, pageReady)
      document.documentElement.classList.remove(DETAIL_PAGE_CLASS)
      return pageReady
    }
    document.documentElement.classList.remove(HBLINKS_PAGE_CLASS)
    removeBookmarkOverlay()
    applySiteBranding()
    const isDetail = Boolean(document.body?.classList.contains("single"))
    let detailBuilt = false
    if (isDetail) {
      detailBuilt = ensureDetailPage()
    }
    document.documentElement.classList.toggle(DETAIL_PAGE_CLASS, detailBuilt)
    ensureHeader()
    ensureSearchDialog()
    ensureMobileNavigation()
    if (!isDetail) {
      const listingReady = ensureListingPage()
      normalizePagination(document)
      return listingReady
    }
    return detailBuilt
  }
  const hasSiteSignature = () =>
    isLandingPage() ||
    isSearchResultsPage() ||
    isHblinksArchivePage() ||
    (document.body?.classList.contains("wp-theme-9xhd") &&
      document.querySelector("main#main-content.content-wrapper"))
  discoverSite(hasSiteSignature, () => {
    initStorage({ openedReleasesKey: CONFIG.storageKeys.openedReleases })
    initPageLoop({
      processPage: processCurrentPage,
      attributeFilter: ["href", "src"],
      discoveryTimeoutMs: CONFIG.pageDiscoveryTimeoutMs,
    })
    initMaiaStyles({
      styleId: STYLE_ID,
      fontStyleId: FONT_STYLE_ID,
      colorSchemeMetaId: COLOR_SCHEME_META_ID,
      themeColorMetaId: THEME_COLOR_META_ID,
      themeColor: CONFIG.themeColor,
      css: MAIA_CSS,
      siteSignature: hasSiteSignature,
    })
    if (!isCloudflareChallenge$1() && !isHblinksHost()) {
      showInitialPageLoader(
        () => document.body || document.documentElement,
        () => {
          const spinner = createLucideIcon("loader-2")
          spinner.classList.add(PAGE_SPINNER_CLASS)
          return spinner
        },
        CONFIG.pageLoaderTimeoutMs
      )
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", schedulePageProcessing, {
        once: true,
      })
    }
    document.addEventListener(
      "dragstart",
      (event) => {
        if (
          event.target instanceof Element &&
          event.target.closest(
            "li.thumb, .userpatch-screenshot, figure, img, a"
          )
        ) {
          event.preventDefault()
        }
      },
      true
    )
    watchCurrentPage()
    window.addEventListener("pagehide", () => {
      stopWaiting()
    })
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        watchCurrentPage()
      }
    })
  })
})()
