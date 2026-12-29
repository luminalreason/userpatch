// ==UserScript==
// @name         HubCloud Redesign
// @namespace    https://github.com/luminalreason/userpatch
// @version      0.6.11
// @description  A system-themed interface with clearer download choices, link sharing, copy controls, and a guide to compare download mirrors.
// @author       luminalreason
// @match        *://*/*
// @run-at       document-start
// @inject-into  content
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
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

  // src/shared/provider-logos.js
  const makeSvgDataUri = (svg) =>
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
  const HUBCLOUD_LOGO_DATA_URI = makeSvgDataUri(HUBCLOUD_LOGO_SVG)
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
  const HUBDRIVE_LOGO_DATA_URI = makeSvgDataUri(HUBDRIVE_LOGO_SVG)
  const HUBCDN_LOGO_SVG = String.raw`<svg width="216" height="260" viewBox="0 0 216 260" xmlns="http://www.w3.org/2000/svg"><title>undraw_handcrafts_heart</title><g fill="none"><path d="M94.612 259.442c-52.87-27.61-89.83-83.546-94.497-143.008-2.677-34.116 42-57.722 73.18-43.618s45.416 52.377 42.057 86.433c-3.36 34.055-20.522 64.984-20.74 100.193" fill="#b9fff4"/><path d="m180.8 59.136-.002-.002.022.057.002.002z" fill="#000"/><path d="M210.18 49.32c-9.959-27.16-41.17-31.961-64.158-17.966a102 102 0 0 0-10.83 7.159C126.986 22.216 114.311 6.342 96.626.665c-18.734-3.47-38.053 7.13-50.715 20.369C34.808 33.217 29.554 49.242 23.814 64.39c-7.425 19.42-5.637 40.524-.681 60.308 5.518 24.51 19.25 46.018 34.14 65.883 17.341 23.568 36.811 45.456 55.79 67.695-16.404-27.606-34.051-54.514-48.789-83.074-9.574-18.305-15.647-32.086-19.093-55.445a155 155 0 0 1-1.548-21.374c.179-8.247.613-8.191.746-9.59 2.97-15.129 15.054-38.773 20.212-45.34a39 39 0 0 1 4.92-4.745 27 27 0 0 1 3.381-2.086c4.253-2.02 2.698-2 12.054-4.589h.004c.699-.03 1.345-.032 1.868-.023.23.134.461.265.686.407 8.802 8.28 6.196 6.106 10.328 11.3l1.05 1.484a87.4 87.4 0 0 1 6.546 11.272c1.768 2.63 7.162 26.82 29.194 21.615a28.8 28.8 0 0 0 10.114-5.904 574 574 0 0 0 7.158-5.542c2.509-1.853 7.729-5.67 9.68-6.699a48 48 0 0 1 5.05-2.73 40 40 0 0 1 6.261-1.897c.41-.025.818-.085 1.228-.079.167.002.332.031.498.037.793.196 1.903.478 3.011.821.21.12.422.236.627.365a34 34 0 0 1 1.71 1.71q.766 1.148 1.387 2.381c1.5 4.087 2.738 8.265 3.704 12.51 3.598 14.583 2.86 25.085.322 37.42-10.04 46.747-36.895 82.132-64.628 125.968a621 621 0 0 1-9.546 13.878c10.995-10.373 21.466-21.286 31.577-32.52 21.612-23.877 43.757-47.96 57.517-77.437 7.013-14.537 13.001-29.855 14.723-46.011a112.4 112.4 0 0 0-4.835-45.038" fill="#6366f1"/></g></svg>`
  const HUBCDN_LOGO_DATA_URI = makeSvgDataUri(HUBCDN_LOGO_SVG)
  const GDFLIX_LOGO_DATA_URI = makeSvgDataUri(
    String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 13.5 100 100"><defs><clipPath id="a"><rect x="14" y="13.5" width="100" height="100" rx="22" ry="22"/></clipPath></defs><g clip-path="url(#a)"><path fill="#377ef0" d="M14 13.5h100v100H14z"/><path fill="#52b529" d="M14 13.5v100l12-3.5 19-32 19-32-17-32.5z"/><path fill="#f8c63d" d="M47 13.5h67V78H83L64 46z"/><path fill="#439422" d="M47 13.5 64 46h-7z"/><path fill="#2d67c5" d="m26 110 19-32h8z"/><path fill="#d5a425" d="M114 78H83v-6z"/><path fill="#fff" d="m64 46 19 32H45z"/></g></svg>`
  )
  const GOFILE_LOGO_DATA_URI = makeSvgDataUri(
    String.raw`<svg xmlns="http://www.w3.org/2000/svg" viewBox="1 55 294.5 189"><g fill="#e7af1e"><path d="M139 118h9v36h-12v-19.5l3-12z"/><path d="m40 128 99-5.5-3 12z"/></g><path fill="#e6e7e8" d="m74 62 83-5.5-2 11.5zm49 21 30-4-1 8zm35-28h98c0 13-2.5 27-5.5 35.5 14.5.5 27.5 2 37.5 3.5l-2 56H145z"/><path d="m256 55 32 39c-10-1.5-23-3-37.5-3.5C253.5 82 256 68 256 55" fill="#bdbfc1"/><g fill="#e7af1e"><path d="m77 167 38-4 1 8zM1 203l117-4 2 8z"/><path d="M114.5 154H168l20-17h107.5l-28 107h-144z"/></g></svg>`
  )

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
  const isHubCloudShare = (url) =>
    Boolean(
      url &&
      /^(?:www\.)?hubcloud\.[a-z]+$/i.test(url.hostname) &&
      /^\/(?:drive|box)\/[a-z0-9]{15}\/?$/i.test(url.pathname)
    )
  const isHubCloudDownloadUrl = (value) => {
    try {
      const url = new URL(value, location.href)
      if (url.pathname.startsWith("/box/")) {
        return (
          url.protocol === "https:" &&
          isHubCloudShare(url) &&
          Boolean(url.searchParams.get("t")?.trim())
        )
      }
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
  const appendBypass = (group, url, label) => {
    const mirror = document.createElement("a")
    mirror.href = url
    mirror.target = "_blank"
    mirror.rel = "noopener noreferrer"
    mirror.dataset.noSwup = ""
    if (label === "PixelDrain Bypass") {
      mirror.dataset.userpatchPixelDrainBypass = "true"
    }
    mirror.dataset.userpatchDirectMirror = "true"
    mirror.className = "btn"
    mirror.textContent = label
    mirror.addEventListener("click", (event) => {
      if (typeof GM_openInTab !== "function") {
        return
      }
      try {
        GM_openInTab(mirror.href, {
          active: true,
          insert: true,
        })
      } catch {
        return
      }
      event.preventDefault()
    })
    const staging = document.createDocumentFragment()
    staging.append(mirror)
    wrapDownloadButtons(staging, { guide: false })
    group.after(staging)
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
        (root === document &&
          document.readyState === "loading" &&
          /^pxl-\d+$/.test(id)) ||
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
      if (
        button.origin === "https://gofile.io" &&
        !button.username &&
        !button.password
      ) {
        const idMatch = button.pathname.match(/^\/d\/([a-zA-Z0-9_-]+)\/?$/)
        if (idMatch) {
          appendBypass(
            group,
            `https://gofilecdn.eu.cc/${idMatch[1]}`,
            "Go Bypass"
          )
        }
      }
      const mirrorPath =
        !bypass &&
        variant === "pixeldrain" &&
        getPixelDrainMirrorPath(button.href)
      if (mirrorPath) {
        void resolvePixelDrainMirror(mirrorPath).then((url) => {
          if (!url || !group.isConnected) {
            return
          }
          appendBypass(group, url, "PixelDrain Bypass")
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

  // src/hubcloud/clutter.js
  const removeStrayTextNodes = (root = document.body) => {
    const targetRoot = root || document.body
    if (!targetRoot) {
      return
    }
    const cleanNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue || node.textContent || ""
        const clean = text.replaceAll(/[\s\u200B\uFEFF\u00A0]/g, "")
        if (!clean || /^[.\-_,;:·•]+$/.test(clean)) {
          node.remove()
        }
      }
    }
    for (const node of Array.from(targetRoot.childNodes)) {
      cleanNode(node)
    }
    const header = document.getElementById(HEADER_ID)
    if (header) {
      let next = header.nextSibling
      while (next) {
        const current = next
        next = next.nextSibling
        if (current.nodeType === Node.TEXT_NODE) {
          cleanNode(current)
        } else if (
          current.nodeType === Node.ELEMENT_NODE &&
          (current.tagName === "SCRIPT" ||
            current.tagName === "STYLE" ||
            current.tagName === "NOSCRIPT")
        ) {
          continue
        } else {
          break
        }
      }
    }
    const containers = targetRoot.querySelectorAll(
      ".container, #section2, .main, center"
    )
    for (const container of containers) {
      for (const node of Array.from(container.childNodes)) {
        cleanNode(node)
      }
    }
  }
  const removeClutter = () => {
    removeStrayTextNodes()
    for (const btn of document.querySelectorAll('a[href*="hbplay"], #tgbtn')) {
      if (isWatchOnlineButton(btn)) {
        btn.remove()
      }
    }
    for (const p of document.querySelectorAll("p")) {
      const text = (p.textContent || "").toLowerCase()
      if (
        text.includes("resume not supported") ||
        text.includes("stable internet") ||
        text.includes("10gbps so use only")
      ) {
        p.remove()
      }
    }
    const noticeElements = document.querySelectorAll(
      'div[style*="#fff3cd"], div[style*="255, 243, 205"], div[style*="#ffc107"], [data-slot="alert"]'
    )
    for (const el of noticeElements) {
      let prev = el.previousSibling
      while (prev) {
        const next = prev.previousSibling
        if (
          (prev.nodeType === Node.TEXT_NODE && !prev.textContent.trim()) ||
          (prev.nodeType === Node.ELEMENT_NODE &&
            (!prev.textContent.trim() ||
              prev.tagName === "BR" ||
              prev.tagName === "HR"))
        ) {
          prev.remove()
        }
        prev = next
      }
      el.remove()
    }
    const tabClutter = document.querySelectorAll(
      ".tab-content, .nav-tabs, #link, #div1"
    )
    for (const el of tabClutter) {
      el.remove()
    }
    const shareUrl = document.getElementById("ilink")?.value?.trim()
    const shareButton = document.getElementById("userpatch-share-btn")
    if (shareUrl && shareButton) {
      shareButton.dataset.userpatchShareUrl = shareUrl
    }
    for (const group of document.querySelectorAll(".input-group, #ilink")) {
      const parent = group.closest(".input-group, .mb-3") || group
      parent.remove()
    }
    for (const el of document.querySelectorAll(
      ".text-success, p.h3, h3, .h3"
    )) {
      if (
        (el.textContent || "").toLowerCase().includes("download link generated")
      ) {
        el.remove()
      }
    }
    for (const el of document.querySelectorAll(
      ".container, #section2, .main, .card"
    )) {
      el.style.removeProperty("margin-left")
      el.style.removeProperty("margin-right")
    }
    for (const ad of document.querySelectorAll(
      '.ad-container, .ad-containerx, [class*="ad-container" i], [id*="ad-container" i], ins.adsbygoogle, iframe[src*="ad"]'
    )) {
      ad.remove()
    }
    for (const br of document.querySelectorAll(
      ".container br, #section2 br, .card-body br, center br"
    )) {
      br.remove()
    }
    for (const center of document.querySelectorAll("center")) {
      if (
        !center.textContent.trim() &&
        !center.querySelector("img, svg, iframe, video, audio")
      ) {
        center.remove()
      }
    }
    for (const hr of document.querySelectorAll(
      "hr:not(.userpatch-pack-divider)"
    )) {
      hr.remove()
    }
    const oldHeaders = document.querySelectorAll(
      `header:not(#${HEADER_ID}), .header:not(#${HEADER_ID}), .site-header, .site-footer, footer, #masthead, aside, .sidebar, #sidebar, .footer`
    )
    for (const node of oldHeaders) {
      node.remove()
    }
    const alerts = document.querySelectorAll(".alert")
    for (const alert of alerts) {
      const text = alert.textContent.toLowerCase()
      if (
        text.includes("experience the magic of hubcloud") ||
        text.includes("how to download from hubcloud") ||
        text.includes("always use updated chrome browser") ||
        text.includes("if you're getting any error please report at") ||
        text.includes("telegram group") ||
        alert.classList.contains("alert-warning") ||
        alert.classList.contains("alert-info") ||
        alert.classList.contains("alert-primary")
      ) {
        alert.remove()
      }
    }
    for (const el of document.querySelectorAll(
      '#android_launch, [id*="android_launch" i], [class*="android_launch" i], [id*="msc" i], [class*="msc" i], h1, h2, h3, h4, h5, h6, p, div, span, b, strong, center, label, a, button, section'
    )) {
      if (
        el.id?.toLowerCase().includes("android_launch") ||
        el.getAttribute("href")?.toLowerCase().includes("android_launch") ||
        ((el.matches("a, button") || el.childElementCount === 0) &&
          (el.textContent || "").toLowerCase().includes("android app"))
      ) {
        el.remove()
        continue
      }
      const text = (el.textContent || "").trim()
      if (/^msc[\s:.-]*$/i.test(text) || /^misc[\s:.-]*$/i.test(text)) {
        el.remove()
      }
    }
    if (document.body) {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null
      )
      const textNodesToRemove = []
      let currentTextNode = walker.nextNode()
      while (currentTextNode) {
        const val = (currentTextNode.nodeValue || "").trim()
        if (/^msc[\s:.-]*$/i.test(val) || /^misc[\s:.-]*$/i.test(val)) {
          textNodesToRemove.push(currentTextNode)
        }
        currentTextNode = walker.nextNode()
      }
      for (const tn of textNodesToRemove) {
        const parent = tn.parentNode
        tn.remove()
        if (parent && !parent.textContent.trim()) {
          parent.remove()
        }
      }
    }
    const endContainers = document.querySelectorAll(
      ".container, #section2, .main, .card, body"
    )
    for (const container of endContainers) {
      let last = container.lastChild
      while (last) {
        const prev = last.previousSibling
        if (last.nodeType === Node.TEXT_NODE && !last.textContent.trim()) {
          last.remove()
        } else if (
          last.nodeType === Node.ELEMENT_NODE &&
          (last.tagName === "BR" ||
            last.tagName === "HR" ||
            ((!last.textContent.trim() || last.style.display === "none") &&
              !last.querySelector(
                `.${"userpatch-btn-group"}, #${"userpatch-mirror-guide-trigger"}, #download, #button1, .userpatch-file-info`
              )))
        ) {
          last.remove()
        } else {
          break
        }
        last = prev
      }
    }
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
  const isRelay = (url) =>
    /^greenmotors\.[a-z]+$/.test(url.hostname) && url.searchParams.has("id")
  const isHblinksHost = (hostname) =>
    /^(?:www\.)?hblinks\.[a-z]+$/i.test(hostname)
  const isArchive = (url) =>
    isHblinksHost(url.hostname) && /^\/archives\/\d+\/?$/.test(url.pathname)
  const isDriveHost = (url) =>
    /^(?:www\.)?hubdrive\.[a-z]+$/i.test(url.hostname)
  const isDrivePack = (url) =>
    isDriveHost(url) && /^\/packs\/[a-z0-9]+\/?$/i.test(url.pathname)
  const isDriveShare = (url) =>
    Boolean(
      url &&
      isDriveHost(url) &&
      (/^\/file\/\d+\/?$/.test(url.pathname) || isDrivePack(url))
    )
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
  const isGamerxyt = (url) => /^(?:www\.)?gamerxyt\.[a-z]+$/i.test(url.hostname)
  const providerUrl = (value, base) => {
    const url = httpsUrl(value, base)
    if (!url || isDirectFileLink(url.href)) {
      return null
    }
    return parseShareUrl(url.href) ||
      isRelay(url) ||
      isArchive(url) ||
      isHubCloudRecoveryUrl(url) ||
      isHubCdnShare(url) ||
      isHubCdnWrapper(url) ||
      (isHubCloudDownloadUrl(url.href) &&
        (isGamerxyt(url) || /^hubcloud\.([a-z]+)$/.test(url.hostname)))
      ? url
      : null
  }
  const parseShareUrl = (value, base) => {
    const share = httpsUrl(value, base)
    if (!share) {
      return null
    }
    return isHubCloudShare(share) || isDriveShare(share) ? share : null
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
    const share = parseShareUrl(url.href)
    if (!share) {
      return null
    }
    return isDriveShare(share) ? "HubDrive" : "HubCloud"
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
      provider === "HubCloud" ? isHubCloudShare(share) : isDriveShare(share)
    const direct = parseShareUrl(href)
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
    const canonical = parseShareUrl(share.href)
    if (matchesProvider(canonical)) {
      return canonical
    }
    const targetPage =
      share.href !== page.url.href ? await readProviderPage(share) : page
    for (const anchor of targetPage?.root?.querySelectorAll("a[href]") || []) {
      const linkedShare = parseShareUrl(
        anchor.getAttribute("href"),
        targetPage.url.href
      )
      if (matchesProvider(linkedShare)) {
        return linkedShare
      }
    }
    return null
  }
  const resolveTelegramMirror = async (mirror) => {
    const url = httpsUrl(mirror.url)
    if (
      !url ||
      url.pathname !== "/tg/go" ||
      !url.searchParams.get("id") ||
      typeof GM_xmlhttpRequest !== "function"
    ) {
      return mirror
    }
    return new Promise((resolve) => {
      const fallback = () => resolve(mirror)
      GM_xmlhttpRequest({
        method: "HEAD",
        url: url.href,
        anonymous: true,
        timeout: 5e3,
        onload: ({ status, finalUrl }) => {
          const bot = httpsUrl(finalUrl)
          if (
            status === 200 &&
            bot &&
            bot.href !== url.href &&
            /^\/[a-z0-9_]+bot\/?$/i.test(bot.pathname) &&
            bot.searchParams.get("start")?.trim()
          ) {
            resolve({
              ...mirror,
              url: bot.href,
            })
          } else {
            fallback()
          }
        },
        onerror: fallback,
        onabort: fallback,
        ontimeout: fallback,
      })
    }).catch(() => mirror)
  }
  const resolveMirror = async (mirror) => {
    if (mirror.variant === "telegram") {
      return resolveTelegramMirror(mirror)
    }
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
  const getPixelDrainOverride = (root, id) => {
    for (const script of root.querySelectorAll("script:not([src])")) {
      const match = script.textContent.match(
        /^\s*(?:var|let|const)\s+pxl\s*=\s*(["'])(https:\/\/[^"'\s]+)\1\s*;\s*(?:\/\/[^\n]*\n\s*)*document\.getElementById\(\s*(["'])(pxl-\d+)\3\s*\)\.href\s*=\s*pxl\s*;?\s*$/
      )
      if (match?.[4] === id) {
        const target = httpsUrl(match[2])
        return target && getPixelDrainMirrorPath(target.href) ? target : null
      }
    }
    return undefined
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
      let mirror = httpsUrl(link.getAttribute("href"), url.href)
      if (
        /^pxl-\d+$/.test(link.id) &&
        mirror &&
        getPixelDrainMirrorPath(mirror.href)
      ) {
        const override = getPixelDrainOverride(root, link.id)
        if (override !== undefined) {
          mirror = override
        }
      }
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
      const page = await readProviderPage(url)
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
                isGamerxyt(candidate)) &&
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
    const readShare = (href) => readChain(providerUrl(href), 4)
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

  // src/hubcloud/inline-links.js
  const checkedMirrorUrls = new WeakMap()
  const resolveVisibleMirrors = () => {
    for (const link of document.querySelectorAll(
      `a.${BUTTON_MAIN_CLASS}:is([data-mirror-type="10gbps"], [data-mirror-type="telegram"])[href]`
    )) {
      const url = link.href
      if (
        link.dataset.userpatchDirectMirror === "true" ||
        checkedMirrorUrls.get(link) === url
      ) {
        continue
      }
      checkedMirrorUrls.set(link, url)
      void resolveMirror({
        url,
        variant: link.dataset.mirrorType,
      }).then((mirror) => {
        if (mirror.url === url || !link.isConnected || link.href !== url) {
          return
        }
        link.href = mirror.url
        if (!mirror.playable) {
          return
        }
        link.dataset.userpatchDirectMirror = "true"
        link
          .querySelector("svg")
          ?.replaceWith(createLucideIcon$1("arrow-down-to-line"))
      })
    }
  }
  const enableInlineLinks = () => {
    if (typeof GM_xmlhttpRequest !== "function") {
      return
    }
    const candidates = document.querySelectorAll(
      `a#download[href], a#button1[href], a.${DIRECT_DOWNLOAD_BUTTON_CLASS}[href]`
    )
    for (const link of candidates) {
      if (
        link.dataset.userpatchInlineLinks ||
        !isHubCloudDownloadUrl(link.href)
      ) {
        continue
      }
      link.dataset.userpatchInlineLinks = "true"
      link.setAttribute("role", "button")
      const results = document.createElement("div")
      results.className = "userpatch-inline-links-results"
      const status = document.createElement("div")
      status.setAttribute("role", "status")
      const output = document.createElement("div")
      results.append(status, output)
      link.after(results)
      let busy = false
      const renderState = () => {
        link.replaceChildren(
          busy ? createSpinnerIcon() : createLucideIcon$1("sparkles"),
          busy ? "Working…" : "Show links"
        )
        if (busy) {
          link.setAttribute("aria-busy", "true")
          link.setAttribute("aria-disabled", "true")
        } else {
          link.removeAttribute("aria-busy")
          link.removeAttribute("aria-disabled")
        }
      }
      renderState()
      const loadMirrors = async () => {
        if (busy) {
          return
        }
        busy = true
        renderState()
        status.textContent = ""
        try {
          const { mirrors, requiresBrowser } = await fetchHubCloudMirrors(
            link.href
          )
          const resolved = await Promise.all(mirrors.map(resolveMirror))
          if (!results.isConnected) {
            return
          }
          const staged = document.createElement("div")
          if (resolved.length && renderFetchedMirrors(staged, resolved)) {
            for (const child of output.querySelectorAll(
              `:scope > :not(#${GUIDE_ROW_ID})`
            )) {
              child.remove()
            }
            output.append(...staged.childNodes)
            const restoreFocus = document.activeElement === link
            link.hidden = true
            ensureMirrorGuide({ onRefresh: loadMirrors })
            if (restoreFocus) {
              output.querySelector("a[href]")?.focus({ preventScroll: true })
            }
          } else {
            status.textContent = requiresBrowser
              ? "Provider verification is required."
              : "No mirrors found. Try again."
          }
        } catch {
          status.textContent = "Could not load mirrors. Try again."
        } finally {
          busy = false
          renderState()
        }
      }
      link.addEventListener(
        "click",
        (event) => {
          event.preventDefault()
          event.stopImmediatePropagation()
          if (!link.hidden) {
            void loadMirrors()
          }
        },
        true
      )
      link.addEventListener("keydown", (event) => {
        if (event.key === " ") {
          event.preventDefault()
          link.click()
        }
      })
    }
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
        const resolved = await Promise.all(mirrors.map(resolveMirror))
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

  // src/shared/quality.js
  const QUALITY_LABELS = Object.freeze({
    all: "All",
    "4k": "2160p",
    hd: "HD (1080p)",
    sd: "SD (720p or 480p)",
  })
  const formatResolution = (text) =>
    text.replaceAll(/\b(?:4k(?!-hdhub)|2160p)\b/gi, "2160p")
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

  // src/hubcloud/recover-page.js
  const fetchLinksKey = "userpatch-hubcloud-recovery-fetch-links"
  const isRecoveryPage = () =>
    isHubCloudRecoveryUrl(URL.parse(location.href)) &&
    Boolean(document.querySelector(".wrap > .bar #q")) &&
    Boolean(document.querySelector(".wrap > #results.list + #loader"))
  const normalizeRecoveryPage = () => {
    const list = document.getElementById("results")
    const root = document.documentElement
    root.classList.add("userpatch-maia", "userpatch-hubcloud-recovery")
    applyFetchLinksSetting(fetchLinksKey)
    let toolbar = document.getElementById("userpatch-recovery-toolbar")
    if (!toolbar) {
      toolbar = document.createElement("div")
      toolbar.id = "userpatch-recovery-toolbar"
      const modes = document.createElement("div")
      modes.className = "userpatch-mode-tabs"
      modes.setAttribute("role", "group")
      modes.setAttribute("aria-label", "Search results")
      const indicator = document.createElement("span")
      indicator.className = "userpatch-mode-indicator"
      indicator.setAttribute("aria-hidden", "true")
      modes.append(indicator)
      const position = (button) =>
        positionSelectionIndicator(
          indicator,
          modes,
          button || modes.querySelector('[aria-pressed="true"]'),
          "mode"
        )
      setupIndicatorHover(modes, position)
      const observer = new ResizeObserver(() => position())
      observer.observe(modes)
      for (const [mode, label, icon] of [
        ["archive", "Archive", "file-archive"],
        ["episode", "Single Episode", "file-play"],
      ]) {
        const button = createModeTab(label, createLucideIcon(icon))
        button.dataset.mode = mode
        button.setAttribute("aria-controls", list.id)
        button.addEventListener("click", () => {
          list.dataset.mode = mode
          normalizeRecoveryPage()
        })
        modes.append(button)
      }
      toolbar.append(modes)
      list.before(toolbar)
      const header = document.querySelector(".userpatch-brand-container")
      header?.append(
        createSettingsButton({
          storageKeys: {},
          fetchLinksKey,
        })
      )
      document
        .getElementById("q")
        .setAttribute("aria-label", "Search file names")
    }
    for (const item of list.querySelectorAll(
      ":scope > li.row:not([data-recovery-mode])"
    )) {
      const name = item.querySelector(".name")?.textContent.trim()
      const actions = item.querySelector(".actions")
      if (!name || !actions?.querySelector("a.open[href]")) {
        continue
      }
      const episode = name.match(
        /(?:\bS\d{1,2}[ ._-]*E|\bEpisode[ ._-]*)(\d{1,3})(?!\d)/i
      )
      item.dataset.recoveryMode = episode ? "episode" : "archive"
      if (episode) {
        item.dataset.episode = Number(episode[1])
      }
      const size = item.querySelector(".size-value")?.textContent.trim()
      const details = item.querySelector(".sub")
      details?.replaceChildren()
      if (size && details) {
        const sizeLabel = document.createElement("span")
        sizeLabel.textContent = size
        details.prepend(sizeLabel)
        item.querySelector(".size-card")?.remove()
      }
      item.classList.add("userpatch-release-row")
      actions.classList.add("userpatch-release-actions")
      item.append(actions)
      addFetchLinks(item, actions)
      if (actions.querySelector(".userpatch-fetch-group")) {
        actions
          .querySelector(".copy")
          ?.classList.add("userpatch-fetch-original")
      }
    }
    const episodes = [
      ...list.querySelectorAll('[data-recovery-mode="episode"]'),
    ]
    const sortedEpisodes = episodes.toSorted(
      (a, b) => Number(a.dataset.episode) - Number(b.dataset.episode)
    )
    if (sortedEpisodes.some((item, index) => item !== episodes[index])) {
      list.append(...sortedEpisodes)
    }
    const modes = toolbar.firstElementChild
    const hasArchive = Boolean(
      list.querySelector('[data-recovery-mode="archive"]')
    )
    const hasEpisodes = Boolean(
      list.querySelector('[data-recovery-mode="episode"]')
    )
    modes.hidden = !(hasArchive && hasEpisodes)
    if (list.dataset.mode !== "episode" && hasArchive) {
      list.dataset.mode = "archive"
    } else if (!hasArchive || !hasEpisodes) {
      list.dataset.mode = hasEpisodes ? "episode" : "archive"
    }
    for (const button of modes.querySelectorAll("button")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.mode === list.dataset.mode)
      )
    }
    positionSelectionIndicator(
      modes.querySelector(".userpatch-mode-indicator"),
      modes,
      modes.querySelector('[aria-pressed="true"]'),
      "mode"
    )
    return true
  }
  const RECOVERY_CSS = `
${fetchLinksCss(CONFIG.mobileLayoutBreakpointRem)}
${modeTabsCss(CONFIG.mobileLayoutBreakpointRem)}
${SETTINGS_CSS}
html.userpatch-hubcloud-recovery {
  --maia-background: var(--background);
  --maia-card: var(--card);
  --maia-foreground: var(--foreground);
  --maia-muted: var(--secondary);
  --maia-muted-foreground: var(--muted-foreground);
  --maia-popover: var(--card);
  --maia-popover-foreground: var(--card-foreground);
  --maia-border: var(--border);
  --maia-primary: var(--primary);
  --maia-primary-foreground: var(--primary-foreground);
  --maia-input: var(--secondary);
  --maia-accent: var(--secondary);
  --maia-ring: var(--muted-foreground);
  --maia-destructive: light-dark(#a51029, #ff9ca5);
}
html.userpatch-hubcloud-recovery body {
  padding: 0;
}
html.userpatch-hubcloud-recovery #userpatch-hubcloud-header {
  padding-block: 1rem !important;
}
html.userpatch-hubcloud-recovery body > .wrap {
  max-inline-size: 42rem;
  margin: 0 auto;
  padding: 0 1rem 1rem;
}
html.userpatch-hubcloud-recovery :is(.userpatch-mode-tab > span, dialog.userpatch-settings-dialog) {
  font-size: 1rem !important;
}
html.userpatch-hubcloud-recovery .userpatch-settings-dialog :is(.userpatch-settings-header h2, .userpatch-cache-header h2) {
  font-weight: 500 !important;
}
html.userpatch-hubcloud-recovery .userpatch-cache-confirmation .userpatch-cache-header h2 {
  font-size: 1.125rem !important;
}
html.userpatch-hubcloud-recovery .userpatch-settings-dialog .userpatch-settings-theme .userpatch-season-trigger,
html.userpatch-hubcloud-recovery .userpatch-theme-picker .userpatch-season-option {
  font-size: 1rem !important;
}
html.userpatch-hubcloud-recovery :is(#q, .actions .open, .actions .copy) {
  border: 1px solid var(--border);
  border-radius: 0.75rem;
  background: var(--card);
  color: var(--foreground);
  font: inherit;
}
html.userpatch-hubcloud-recovery :is(.bar:has(> #q[readonly]), #meta, #end-mark),
html.userpatch-hubcloud-recovery .userpatch-mode-tabs[hidden] {
  display: none !important;
}
html.userpatch-hubcloud-recovery :is(#hint, #loader, .sub) {
  color: var(--muted-foreground) !important;
}
html.userpatch-hubcloud-recovery #userpatch-recovery-toolbar {
  display: flex;
  justify-content: center;
  margin-block: 0 0.75rem;
}
html.userpatch-hubcloud-recovery #results {
  display: grid;
}
html.userpatch-hubcloud-recovery #results:has(> li.row) {
  border-block-start: 1px solid var(--border);
}
html.userpatch-hubcloud-recovery #results[data-mode="archive"] > [data-recovery-mode="episode"],
html.userpatch-hubcloud-recovery #results[data-mode="episode"] > [data-recovery-mode="archive"] {
  display: none !important;
}
html.userpatch-hubcloud-recovery #results > li.row {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: 0.75rem;
  row-gap: 0;
  margin: 0;
  padding: 1rem 0;
  border: 0;
  border-block-end: 1px solid var(--border);
  border-radius: 0;
  background: transparent;
}
html.userpatch-hubcloud-recovery #results .name {
  font-size: 1.125rem !important;
  font-weight: 400;
  color: var(--foreground);
  word-break: normal;
  overflow-wrap: anywhere;
}
html.userpatch-hubcloud-recovery #results .sub {
  margin-block-start: 0.25rem;
  font-size: 0.875rem !important;
}
html.userpatch-hubcloud-recovery #results .actions {
  margin: 0;
  flex-wrap: wrap;
}
html.userpatch-hubcloud-recovery #results .url {
  display: none;
}
/* Match the compact Show Links controls instead of the full-width HubCloud
   download buttons that share the underlying button-group classes. */
html.userpatch-hubcloud-recovery #results :is(.userpatch-fetch-group, .userpatch-fetch-output .userpatch-btn-group) {
  inline-size: auto !important;
  min-block-size: 0 !important;
  margin: 0 !important;
}
html.userpatch-hubcloud-recovery #results .userpatch-fetch-output .userpatch-btn-group > :is(a, button) {
  min-block-size: var(--userpatch-fetch-control-inner-size) !important;
  padding: 0.25rem 0.75rem !important;
  gap: 0.375rem !important;
  inline-size: auto !important;
}
html.userpatch-hubcloud-recovery #results .userpatch-fetch-output .userpatch-btn-group > .userpatch-copy-btn {
  flex: 0 0 var(--userpatch-fetch-control-inner-size) !important;
  padding-inline: 0 !important;
  border-inline-start: 1px solid color-mix(in oklch, currentColor 22%, transparent) !important;
}
html.userpatch-hubcloud-recovery #results :is(.userpatch-fetch-group, .userpatch-fetch-output) svg {
  inline-size: var(--userpatch-fetch-label-size) !important;
  block-size: var(--userpatch-fetch-label-size) !important;
}
html.userpatch-hubcloud-recovery #results .userpatch-fetch-group > .userpatch-fetch-more svg {
  inline-size: calc(var(--userpatch-fetch-label-size) + 0.25rem) !important;
  block-size: calc(var(--userpatch-fetch-label-size) + 0.25rem) !important;
}
html.userpatch-hubcloud-recovery .userpatch-settings-trigger {
  display: inline-grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--foreground);
  cursor: pointer;
}
html.userpatch-hubcloud-recovery .userpatch-settings-trigger:hover {
  background: var(--secondary);
}
html.userpatch-hubcloud-recovery .userpatch-settings-trigger svg {
  inline-size: 1.25rem;
  block-size: 1.25rem;
}
@media (max-width: ${CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-hubcloud-recovery #results > li.row {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.625rem;
  }
  html.userpatch-hubcloud-recovery #results .userpatch-fetch-output .userpatch-btn-group {
    inline-size: 100% !important;
  }
}
`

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

  // src/hubcloud/css.js
  const REDESIGN_CSS = `
${BUTTON_GROUP_CSS}
${RECOVERY_CSS}
:root {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --border: oklch(1 0 0 / 10%);

  --radius: 0.625rem;
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-4xl: calc(var(--radius) * 2.6);
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --font-sans: var(--userpatch-font-sans);
  color-scheme: dark;
}

*,
*::before,
*::after {
  box-sizing: border-box !important;
}

html,
body,
button,
input,
select,
textarea,
h1,
h2,
h3,
h4,
h5,
h6,
p,
a,
span,
div,
label,
li,
ul,
center,
[data-slot="button"],
[data-slot="button-group"],
.btn,
.card,
.container,
.userpatch-file-info,
.userpatch-file-title,
.userpatch-meta-item,
.userpatch-btn-main,
.userpatch-copy-btn,
.userpatch-share-btn,
.userpatch-mirror-guide-trigger,
.userpatch-dialog,
.userpatch-dialog-title,
.userpatch-dialog-description,
.userpatch-guide-heading,
.userpatch-guide-text,
.userpatch-guide-badge {
  font-family: var(--font-sans) !important;
}

html {
  -webkit-tap-highlight-color: transparent;
  -webkit-text-size-adjust: 100%;
}

html,
body {
  background-color: var(--background) !important;
  color: var(--foreground) !important;
  overscroll-behavior-x: auto;
  overscroll-behavior-y: none;
  font-family: var(--font-sans) !important;
  min-height: 100vh !important;
  min-height: 100svh !important;
  margin: 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-size: 1rem !important;
}

button,
[role="button"],
.btn,
.nav-link {
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

@media (pointer: coarse) {
  input,
  textarea,
  select {
    font-size: 16px !important;
  }
}

body > center > .header,
header:not(#${HEADER_ID}),
.header:not(#${HEADER_ID}),
nav:not(.nav-tabs):not([role="tablist"]),
.navbar:not(.nav-tabs),
.site-header,
.site-footer,
.footer,
footer,
aside,
.sidebar,
#sidebar,
#masthead,
.alert-warning,
.alert-info,
.alert-primary,
hr {
  display: none !important;
}

#${HEADER_ID} {
  width: 100% !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  padding: 1.25rem 1rem 0.5rem 1rem !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  border-bottom: none !important;
  box-shadow: none !important;
  box-sizing: border-box !important;
}

.userpatch-brand-container {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.75rem !important;
  text-decoration: none !important;
  color: var(--foreground) !important;
  font-family: var(--font-sans) !important;
}

.userpatch-brand-logo {
  width: 38px !important;
  height: 38px !important;
  border-radius: var(--radius-sm) !important;
  object-fit: contain !important;
  display: block !important;
}

.userpatch-brand-name {
  font-family: var(--font-sans) !important;
  font-size: 1.35rem !important;
  font-weight: 700 !important;
  letter-spacing: -0.025em !important;
  color: var(--foreground) !important;
  line-height: 1 !important;
}

center {
  inline-size: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  text-align: left !important;
}

.container,
.container.main,
.container-fluid,
.container-fluid.main,
.main:not(#section2) {
  width: 100% !important;
  max-width: 42rem !important;
  margin-left: auto !important;
  margin-right: auto !important;
  margin-inline: auto !important;
  padding-left: clamp(0.75rem, 3vw, 1.25rem) !important;
  padding-right: clamp(0.75rem, 3vw, 1.25rem) !important;
  padding-inline: clamp(0.75rem, 3vw, 1.25rem) !important;
  padding-block: 0.25rem 0.5rem !important;
  box-sizing: border-box !important;
}

@media (min-width: 640px) {
  .container,
  .container.main,
  .container-fluid,
  .container-fluid.main,
  .main:not(#section2) {
    padding-left: 1.25rem !important;
    padding-right: 1.25rem !important;
    padding-inline: 1.25rem !important;
  }
}

.container .container,
.container #section2,
.container .row,
.container .col-md-12,
.container center,
.container .card,
.container .card-body,
#section2 .card,
#section2 .card-body,
#section2 center {
  width: 100% !important;
  max-width: 100% !important;
  padding: 0 !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  padding-inline: 0 !important;
  margin: 0 !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  margin-inline: 0 !important;
  box-sizing: border-box !important;
  text-align: left !important;
}

h2 {
  font-size: 1rem !important;
  font-weight: normal !important;
  margin: 0 !important;
}

[data-slot="alert"],
div[style*="#fff3cd"],
div[style*="255, 243, 205"],
div[style*="#ffc107"],
.tab-content,
.nav-tabs,
#link,
#div1,
a[href*="hbplay"],
p[style*="font-size: 12px"],
.loading,
.input-group,
.input-group.mb-3,
#ilink,
.text-success.h3,
p.h3.text-success,
p[class*="text-success"],
#android_launch,
button#android_launch,
a#android_launch,
[id*="android_launch" i],
[class*="android_launch" i],
#msc,
.msc,
#misc,
.misc,
[id*="msc" i],
[class*="msc" i] {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  width: 0 !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

.vd,
.vd.d-none {
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0 !important;
  box-sizing: border-box !important;
  padding: 0 !important;
}

.card:not(#section2 .card):not(.userpatch-file-info) {
  background-color: var(--card) !important;
  color: var(--card-foreground) !important;
  border: 1px solid var(--border) !important;
  border-radius: var(--radius-xl) !important;
  box-shadow: 0 0 0 1px color-mix(in oklch, var(--foreground) 10%, transparent), 0 4px 12px -2px rgba(0, 0, 0, 0.4) !important;
  overflow: hidden !important;
  margin-bottom: 1.5rem !important;
}

#section2,
#section2.main {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin-top: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  text-align: left !important;
  width: 100% !important;
}

.card:not(#section2 .card) .card-body {
  width: 100% !important;
  box-sizing: border-box !important;
}

#section2 .card,
.userpatch-file-info {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  min-height: 44px !important;
  padding: 0.5rem 0.25rem 0 0.25rem !important;
  margin: 0.25rem 0 0 0 !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch !important;
  text-align: left !important;
  gap: 0.5rem !important;
}

.userpatch-file-info .userpatch-file-title,
.userpatch-file-info .userpatch-file-meta,
.userpatch-file-info .userpatch-meta-item,
.userpatch-file-info .userpatch-share-btn {
  align-self: flex-start !important;
  text-align: left !important;
}

.userpatch-file-info #download,
.userpatch-file-info #button1,
.userpatch-file-info .${DIRECT_DOWNLOAD_BUTTON_CLASS},
.userpatch-file-info .vd,
.userpatch-file-info center,
#download,
#button1 {
  align-self: stretch !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box !important;
}

#section2 .card-header,
#section2 .card-header.bg-primary,
.userpatch-file-title {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  border-bottom: none !important;
  color: var(--foreground) !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  line-height: ${CONFIG$1.filenameLineHeight} !important;
  overflow-wrap: break-word !important;
  word-break: normal !important;
  text-wrap: pretty !important;
  text-align: left !important;
  padding: 0 !important;
  margin: 0 !important;
  width: 100% !important;
  max-width: 100% !important;
}

@media (min-width: 761px) {
  #section2 .card-header,
  #section2 .card-header.bg-primary,
  .userpatch-file-title {
    font-size: 18px !important;
  }
}

.userpatch-file-meta {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: flex-start !important;
  gap: 0.5rem !important;
  margin: 0.25rem 0 0 0 !important;
  width: 100% !important;
}

.userpatch-meta-item,
.userpatch-meta-item span,
.userpatch-meta-item i,
.userpatch-meta-item #size,
#section2 .list-group-item,
#section2 .list-group-item i,
#section2 .list-group-item #size {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  gap: 0.5rem !important;
  color: var(--muted-foreground) !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
}

@media (min-width: 761px) {
  .userpatch-meta-item,
  .userpatch-meta-item span,
  .userpatch-meta-item i,
  .userpatch-meta-item #size,
  #section2 .list-group-item,
  #section2 .list-group-item i,
  #section2 .list-group-item #size {
    font-size: 18px !important;
  }
}

.userpatch-meta-item svg {
  width: 1.25rem !important;
  height: 1.25rem !important;
  color: var(--muted-foreground) !important;
  stroke: currentColor !important;
  fill: none !important;
  flex-shrink: 0 !important;
}

.userpatch-meta-item span,
.userpatch-meta-item i,
.userpatch-meta-item #size {
  color: var(--foreground) !important;
  font-style: normal !important;
  font-weight: 400 !important;
  font-variant-numeric: tabular-nums !important;
}

.userpatch-share-btn {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 0.5rem !important;
  background: transparent !important;
  background-color: transparent !important;
  color: var(--muted-foreground) !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: var(--radius-md, 0.5rem) !important;
  min-height: unset !important;
  padding: 0 !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  cursor: pointer !important;
  align-self: flex-start !important;
  margin: 0 !important;
  touch-action: manipulation !important;
  -webkit-tap-highlight-color: transparent !important;
  user-select: none !important;
  transition:
    color 120ms ease,
    background-color 120ms ease,
    transform 100ms var(--ease-out) !important;
}

.userpatch-share-btn::before {
  content: "" !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  min-width: 44px !important;
  min-height: 44px !important;
  width: 100% !important;
  height: 100% !important;
  pointer-events: auto !important;
}

@media (min-width: 761px) {
  .userpatch-share-btn {
    font-size: 18px !important;
  }
}

.userpatch-share-btn span {
  color: var(--foreground) !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  transition: color 120ms ease !important;
}

@media (hover: hover) and (pointer: fine) {
  .userpatch-share-btn:hover,
  .userpatch-share-btn:hover span {
    color: var(--foreground) !important;
  }
}

.userpatch-share-btn svg {
  width: 1.25rem !important;
  height: 1.25rem !important;
  color: var(--muted-foreground) !important;
  flex-shrink: 0 !important;
  display: inline-block !important;
}

.userpatch-share-btn.userpatch-copied,
.userpatch-share-btn.userpatch-copied span {
  background: transparent !important;
  color: var(--foreground) !important;
  border: none !important;
}

.userpatch-share-btn.userpatch-copied svg {
  color: var(--foreground) !important;
}

#section2 .card-body {
  padding: 0 !important;
  width: 100% !important;
}

#section2 .list-group {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  gap: 0.45rem !important;
}

#section2 .list-group-item {
  background: transparent !important;
  border: none !important;
  color: var(--muted-foreground) !important;
  padding: 0 !important;
  font-size: 16px !important;
  display: inline-flex !important;
  justify-content: flex-start !important;
  gap: 0.5rem !important;
}

#section2 .list-group-item:nth-child(2) {
  display: none !important;
}

.card:not(#section2 .card) .card-header,
.card:not(#section2 .card) .card-header.bg-primary {
  background: transparent !important;
  background-color: transparent !important;
  color: var(--foreground) !important;
  border-bottom: 1px solid var(--border) !important;
  font-size: 1rem !important;
  font-weight: 600 !important;
  line-height: 1.5 !important;
  padding: 1.25rem 1.5rem !important;
  overflow-wrap: break-word !important;
  word-break: normal !important;
  text-wrap: pretty !important;
  margin-bottom: 0 !important;
}

.card:not(#section2 .card) .card-body {
  padding: 1.25rem 1.5rem !important;
}

.card:not(#section2 .card) .list-group {
  border-radius: var(--radius-md, 0.5rem) !important;
  overflow: hidden !important;
  border: 1px solid var(--border) !important;
  margin-bottom: 0 !important;
}

.card:not(#section2 .card) .list-group-item {
  background-color: var(--card) !important;
  color: var(--muted-foreground) !important;
  border: none !important;
  border-bottom: 1px solid var(--border) !important;
  padding: 0.85rem 1.15rem !important;
  font-size: 0.925rem !important;
  font-weight: 500 !important;
}

.card:not(#section2 .card) .list-group-item:last-child {
  border-bottom: none !important;
}

.card:not(#section2 .card) .list-group-item i {
  color: var(--foreground) !important;
  font-style: normal !important;
  font-weight: 600 !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
  font-size: 0.875rem !important;
}

#download,
a#download,
button#download,
.btn-primary#download,
#button1,
a#button1,
button#button1,
.btn-success#button1,
.${DIRECT_DOWNLOAD_BUTTON_CLASS} {
  ${KUMO_PRIMARY_BUTTON_TOKENS}
  ${KUMO_BUTTON_PAINT}
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.625rem !important;
  min-height: 56px !important;
  padding: 0.875rem 1.25rem !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  line-height: 1.25rem !important;
  letter-spacing: -0.01em !important;
  text-decoration: none !important;
  width: 100% !important;
  max-width: 100% !important;
  margin: 0.75rem 0 !important;
  box-sizing: border-box !important;
  cursor: pointer !important;
  transition: transform 100ms ease, filter 100ms ease !important;
}

#section2 #download,
.userpatch-file-info #download,
#section2 .${DIRECT_DOWNLOAD_BUTTON_CLASS},
.userpatch-file-info .${DIRECT_DOWNLOAD_BUTTON_CLASS} {
  margin-bottom: 0 !important;
}

@media (min-width: 761px) {
  #download,
  a#download,
  button#download,
  .btn-primary#download,
  #button1,
  a#button1,
  button#button1,
  .btn-success#button1,
  .${DIRECT_DOWNLOAD_BUTTON_CLASS} {
    font-size: 18px !important;
  }
}

@media (hover: hover) and (pointer: fine) {
  #download:hover,
  #button1:hover,
  .${DIRECT_DOWNLOAD_BUTTON_CLASS}:hover {
    --userpatch-button-tint: 22%;
  }
}

#download:active,
#button1:active,
.${DIRECT_DOWNLOAD_BUTTON_CLASS}:active,
.userpatch-btn-main:active {
  transform: none !important;
}

#download[data-userpatch-loading="true"],
#button1[data-userpatch-loading="true"],
.${DIRECT_DOWNLOAD_BUTTON_CLASS}[data-userpatch-loading="true"] {
  opacity: 0.8 !important;
  pointer-events: none !important;
  cursor: wait !important;
}

html :is(#download, #button1, .${DIRECT_DOWNLOAD_BUTTON_CLASS})[data-userpatch-inline-links][hidden] {
  display: none !important;
}
.userpatch-inline-links-results {
  inline-size: 100%;
}
.userpatch-inline-links-results > :empty {
  display: none;
}
.userpatch-inline-links-results > [role="status"] {
  color: var(--muted-foreground);
  padding-block: 0.5rem;
}
@media (prefers-reduced-motion: reduce) {
  [data-userpatch-inline-links] .userpatch-spinner {
    animation: none !important;
  }
}

@keyframes userpatch-spin {
  to {
    transform: rotate(360deg);
  }
}

.userpatch-spinner {
  animation: userpatch-spin 1s linear infinite !important;
}

[data-slot="button-group"],
.${BUTTON_GROUP_CLASS} {
  ${KUMO_BUTTON_PAINT}
  display: flex !important;
  align-items: stretch !important;
  max-width: 100% !important;
  width: 100% !important;
  margin: 0.75rem 0 !important;
  min-height: 56px !important;
  overflow: hidden !important;
  box-sizing: border-box !important;
  position: relative !important;
  transition: filter 100ms ease !important;
}

#${GUIDE_ROW_ID} + [data-slot="button-group"],
.${GUIDE_ROW_ID} + [data-slot="button-group"],
#${GUIDE_ROW_ID} + .${BUTTON_GROUP_CLASS},
.${GUIDE_ROW_ID} + .${BUTTON_GROUP_CLASS} {
  margin-top: 0 !important;
}

@media (hover: hover) and (pointer: fine) {
  [data-slot="button-group"]:hover,
  .${BUTTON_GROUP_CLASS}:hover {
    filter: brightness(1.06) !important;
    --userpatch-button-tint: 22%;
  }
}

[data-slot="button-group"] > a:active,
.${BUTTON_GROUP_CLASS} > a:active,
[data-slot="button-group"] > button:active,
.${BUTTON_GROUP_CLASS} > button:active {
  transform: none !important;
  background-color: transparent !important;
}

[data-slot="button-group"] > *,
.${BUTTON_GROUP_CLASS} > *,
[data-slot="button-group"] > a,
.${BUTTON_GROUP_CLASS} > a,
[data-slot="button-group"] > button,
.${BUTTON_GROUP_CLASS} > button,
[data-slot="button-group"] a#fsl,
[data-slot="button-group"] a#fsl2,
[data-slot="button-group"] a#s3,
[data-slot="button-group"] a#tgbtn,
[data-slot="button-group"] a[id],
.${BUTTON_GROUP_CLASS} a#fsl,
.${BUTTON_GROUP_CLASS} a#fsl2,
.${BUTTON_GROUP_CLASS} a#s3,
.${BUTTON_GROUP_CLASS} a#tgbtn,
.${BUTTON_GROUP_CLASS} a[id] {
  background: transparent !important;
  background-color: transparent !important;
  background-image: none !important;
  border: none !important;
  border-width: 0 !important;
  border-left: none !important;
  border-right: none !important;
  border-top: none !important;
  border-bottom: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  outline: none !important;
  color: inherit !important;
  box-sizing: border-box !important;
  /* Source templates add lift/zoom to .btn:hover. Keep grouped actions still. */
  transform: none !important;
  translate: none !important;
  scale: none !important;
  rotate: none !important;
  transition: none !important;
}

[data-slot="button-group"] > *:focus-visible,
.${BUTTON_GROUP_CLASS} > *:focus-visible {
  position: relative !important;
  z-index: 10 !important;
  outline: 2px solid currentColor !important;
  outline-offset: -4px !important;
}

#download:focus-visible,
#button1:focus-visible,
.${DIRECT_DOWNLOAD_BUTTON_CLASS}:focus-visible,
.userpatch-share-btn:focus-visible,
.userpatch-pack-copy-btn:focus-visible,
.userpatch-mirror-guide-trigger:focus-visible,
.userpatch-dialog-close-btn:focus-visible,
.userpatch-pack-open-link:focus-visible {
  outline: 2px solid currentColor !important;
  outline-offset: 2px !important;
}

@media (forced-colors: active) {
  #download:focus-visible,
  #button1:focus-visible,
  .${DIRECT_DOWNLOAD_BUTTON_CLASS}:focus-visible,
  [data-slot="button-group"] > *:focus-visible,
  .${BUTTON_GROUP_CLASS} > *:focus-visible,
  .userpatch-share-btn:focus-visible,
  .userpatch-pack-copy-btn:focus-visible,
  .userpatch-mirror-guide-trigger:focus-visible,
  .userpatch-dialog-close-btn:focus-visible,
  .userpatch-pack-open-link:focus-visible {
    outline-color: Highlight !important;
  }
}

[data-slot="button-group"] > a[data-slot="button"],
.${BUTTON_GROUP_CLASS} > a.btn.${BUTTON_MAIN_CLASS} {
  flex: 1 1 auto !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  gap: 0.625rem !important;
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
  min-height: 56px !important;
  padding: 0.875rem 1.25rem !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  line-height: 1.25rem !important;
  letter-spacing: -0.01em !important;
  text-decoration: none !important;
  cursor: pointer !important;
}

@media (min-width: 761px) {
  [data-slot="button-group"] > a[data-slot="button"],
  .${BUTTON_GROUP_CLASS} > a.btn.${BUTTON_MAIN_CLASS} {
    font-size: 18px !important;
  }
}

.userpatch-btn-label {
  display: inline-block !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
  font-weight: 500 !important;
}

[data-slot="button-group"] > button[data-slot="button"],
.${BUTTON_GROUP_CLASS} > button.${COPY_BUTTON_CLASS} {
  flex: 0 0 56px !important;
  width: 56px !important;
  min-height: 56px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  padding: 0 !important;
  margin: 0 !important;
  cursor: pointer !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  transition: transform 100ms var(--ease-out) !important;
}

@media (hover: hover) and (pointer: fine) {
  [data-slot="button-group"] > button[data-slot="button"]:hover,
  .${BUTTON_GROUP_CLASS} > button.${COPY_BUTTON_CLASS}:hover {
    background-color: transparent !important;
  }
}

.${BUTTON_GROUP_CLASS} > button.${COPY_BUTTON_CLASS}.userpatch-copied {
  color: inherit !important;
  background: transparent !important;
  background-color: transparent !important;
}

svg[data-userpatch-lucide-icon],
svg.preview-icon,
[data-slot="button-group"] svg,
.${BUTTON_GROUP_CLASS} svg,
#download svg,
#button1 svg,
a.btn svg,
.userpatch-meta-item svg,
.pack-meta-item svg,
.userpatch-share-btn svg,
.userpatch-pack-copy-btn svg,
.userpatch-mirror-guide-trigger svg {
  width: 1.25rem !important;
  height: 1.25rem !important;
  stroke: currentColor !important;
  fill: none !important;
  stroke-width: 2 !important;
  vertical-align: middle !important;
  flex-shrink: 0 !important;
  display: inline-block !important;
}

/* Strip source gradients on generic links without overriding the primary
   action on templates that retain their original Bootstrap button classes. */
a.btn:where(:not(#download, #button1, .${DIRECT_DOWNLOAD_BUTTON_CLASS})):is(
  .btn-danger, .btn-primary, .btn-secondary, .btn-info, .btn-warning, .btn-dark, .btn-success
) {
  background-image: none !important;
}


a.btn.btn-lg:not(.${BUTTON_MAIN_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.${COPY_BUTTON_CLASS}):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *),
a.btn:not(.${BUTTON_MAIN_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.nav-link):not(.${COPY_BUTTON_CLASS}):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *),
button.btn:not(.${COPY_BUTTON_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *) {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  gap: 0.625rem !important;
  max-width: 100% !important;
  width: 100% !important;
  margin: 1.125rem 0 !important;
  min-height: 56px !important;
  padding: 0.875rem 1.25rem !important;
  font-size: 16px !important;
  font-weight: 500 !important;
  line-height: 1.25rem !important;
  letter-spacing: -0.01em !important;
  text-decoration: none !important;
  border-radius: var(--radius-lg, 0.625rem) !important;
  background-color: var(--secondary) !important;
  color: var(--foreground) !important;
  border: 1px solid rgb(255 255 255 / 14%) !important;
  box-shadow: none !important;
  box-sizing: border-box !important;
  transition: transform 100ms ease, filter 100ms ease !important;
}

@media (min-width: 761px) {
  a.btn.btn-lg:not(.${BUTTON_MAIN_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.${COPY_BUTTON_CLASS}):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *),
  a.btn:not(.${BUTTON_MAIN_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.nav-link):not(.${COPY_BUTTON_CLASS}):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *),
  button.btn:not(.${COPY_BUTTON_CLASS}):not(.${DIRECT_DOWNLOAD_BUTTON_CLASS}):not(#download):not(#button1):not(.userpatch-share-btn):not(.userpatch-pack-copy-btn):not(.userpatch-mirror-guide-trigger):not(.input-group *) {
    font-size: 18px !important;
  }
}

.pack-header,
.file-list {
  max-width: 44rem !important;
  margin-left: auto !important;
  margin-right: auto !important;
  width: 100% !important;
  box-sizing: border-box !important;
}

.pack-header {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  padding: 0 1rem !important;
  padding-inline: 1rem !important;
  margin: 0.25rem auto 0.5rem auto !important;
  width: 100% !important;
  max-width: 44rem !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  text-align: left !important;
}

.pack-name {
  font-family: var(--font-sans) !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  line-height: ${CONFIG$1.filenameLineHeight} !important;
  color: var(--foreground) !important;
  margin: 0 0 0.5rem 0 !important;
  overflow-wrap: break-word !important;
  word-break: normal !important;
  text-wrap: pretty !important;
  text-align: left !important;
}

@media (min-width: 761px) {
  .pack-name {
    font-size: 18px !important;
  }
}

.pack-meta {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  justify-content: flex-start !important;
  gap: 0.5rem !important;
  margin: 0 !important;
  width: 100% !important;
}

.pack-meta-item,
.pack-meta-item span,
.pack-meta-item #totalSize {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  text-align: left !important;
  gap: 0.5rem !important;
  color: var(--muted-foreground) !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
}

.pack-meta-item {
  margin: 0 !important;
  padding: 0 !important;
}

@media (min-width: 761px) {
  .pack-meta-item,
  .pack-meta-item span,
  .pack-meta-item #totalSize {
    font-size: 18px !important;
  }
}

.pack-meta-item svg {
  width: 1.25rem !important;
  height: 1.25rem !important;
  color: var(--muted-foreground) !important;
  stroke: currentColor !important;
  fill: none !important;
  flex-shrink: 0 !important;
}

.pack-meta-item span,
.pack-meta-item #totalSize {
  color: var(--foreground) !important;
  font-style: normal !important;
  font-weight: 400 !important;
  font-variant-numeric: tabular-nums !important;
}

.pack-meta-item:has(#fileCount),
#fileCount {
  display: none !important;
}

.file-list {
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 0 !important;
  padding: 0 !important;
  width: 100% !important;
  max-width: 44rem !important;
  margin-left: auto !important;
  margin-right: auto !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
}

.file-icon {
  display: none !important;
}

.file-item {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  padding: 0.85rem 0 !important;
  padding-inline: 1rem !important;
  border: none !important;
  border-bottom: 1px solid var(--border) !important;
  background: transparent !important;
  background-color: transparent !important;
  position: relative !important;
  cursor: default !important;
  width: 100% !important;
  box-sizing: border-box !important;
  text-decoration: none !important;
  transition: background-color 100ms ease !important;
}

.file-item:last-child {
  border-bottom: none !important;
}

@media (hover: hover) and (pointer: fine) {
  .file-item:hover {
    background-color: color-mix(in oklch, var(--foreground) 3%, transparent) !important;
  }
}

.file-info {
  flex: 1 1 auto !important;
  min-width: 0 !important;
  text-align: left !important;
  pointer-events: none !important;
}

.userpatch-pack-open-link {
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  display: block !important;
  color: inherit !important;
  text-decoration: none !important;
  border-radius: var(--radius-sm) !important;
  transition: background-color 100ms ease !important;
}

.userpatch-pack-open-link:active {
  background-color: color-mix(in oklch, var(--foreground) 5%, transparent) !important;
}

.userpatch-sr-only {
  position: absolute !important;
  width: 1px !important;
  height: 1px !important;
  padding: 0 !important;
  margin: -1px !important;
  overflow: hidden !important;
  clip: rect(0, 0, 0, 0) !important;
  clip-path: inset(50%) !important;
  white-space: nowrap !important;
  border: 0 !important;
}

.file-title {
  font-family: var(--font-sans) !important;
  font-size: 16px !important;
  font-weight: 400 !important;
  color: var(--foreground) !important;
  line-height: ${CONFIG$1.filenameLineHeight} !important;
  overflow-wrap: break-word !important;
  word-break: normal !important;
  text-wrap: pretty !important;
}

@media (min-width: 761px) {
  .file-title {
    font-size: 18px !important;
  }
}

.file-title code {
  font-family: var(--font-sans) !important;
  font-size: inherit !important;
  font-weight: 400 !important;
  background: transparent !important;
  color: inherit !important;
  border: none !important;
  padding: 0 !important;
}

.file-size {
  font-family: var(--font-sans) !important;
  font-size: 14px !important;
  color: var(--muted-foreground) !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  margin-top: 0.25rem !important;
  font-variant-numeric: tabular-nums !important;
}

@media (min-width: 761px) {
  .file-size {
    font-size: 16px !important;
  }
}

.userpatch-pack-copy-btn {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  position: relative !important;
  z-index: 1 !important;
  width: 2.75rem !important;
  height: 2.75rem !important;
  min-width: 2.75rem !important;
  padding: 0 !important;
  border-radius: var(--radius-md, 0.5rem) !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
  color: var(--muted-foreground) !important;
  cursor: pointer !important;
  margin-left: 1rem !important;
  flex-shrink: 0 !important;
  touch-action: manipulation !important;
  -webkit-tap-highlight-color: transparent !important;
  user-select: none !important;
  transition:
    color 120ms ease,
    background-color 120ms ease,
    transform 100ms var(--ease-out) !important;
}

@media (hover: hover) and (pointer: fine) {
  .userpatch-pack-copy-btn:hover {
    background-color: transparent !important;
    color: var(--foreground) !important;
  }
}

.userpatch-pack-copy-btn.userpatch-copied {
  color: var(--foreground) !important;
  background-color: transparent !important;
}

.userpatch-pack-copy-btn svg {
  width: 1.15rem !important;
  height: 1.15rem !important;
  color: currentColor !important;
  stroke: currentColor !important;
  fill: none !important;
}

.file-link {
  display: none !important;
}

.empty-state {
  color: var(--muted-foreground) !important;
  font-size: 0.875rem !important;
  padding: 3rem 1.5rem !important;
  text-align: center !important;
}

.${GUIDE_ROW_ID},
#${GUIDE_ROW_ID} {
  display: flex !important;
  justify-content: flex-end !important;
  align-items: center !important;
  gap: 0;
  width: 100% !important;
  margin: 0.5rem 0 !important;
  padding: 0 !important;
  box-sizing: border-box !important;
}

.userpatch-mirror-guide-trigger {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 2.75rem !important;
  height: 2.75rem !important;
  min-height: unset !important;
  padding: 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  color: var(--muted-foreground) !important;
  border: none !important;
  box-shadow: none !important;
  border-radius: 9999px !important;
  margin: 0 !important;
  cursor: pointer !important;
  position: relative !important;
  transition:
    color 120ms ease,
    background-color 120ms ease,
    transform 100ms var(--ease-out) !important;
}

#${GUIDE_ROW_ID}[aria-busy="true"] ~ .${BUTTON_GROUP_CLASS} {
  display: none !important;
}

@media (prefers-reduced-motion: reduce) {
  .userpatch-mirror-guide-trigger .userpatch-spinner {
    animation: none !important;
  }
}

.userpatch-mirror-guide-trigger:disabled {
  opacity: 0.6;
  cursor: wait !important;
}

.userpatch-mirror-guide-trigger::before {
  content: "" !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  min-width: 44px !important;
  min-height: 44px !important;
  pointer-events: auto !important;
}

@media (hover: hover) and (pointer: fine) {
  .userpatch-mirror-guide-trigger:hover {
    color: var(--foreground) !important;
    background-color: var(--secondary) !important;
  }
}

.userpatch-mirror-guide-trigger svg {
  width: 1.125rem !important;
  height: 1.125rem !important;
}

.userpatch-dialog-title:focus {
  outline: none !important;
}

.userpatch-dialog {
  background-color: var(--card) !important;
  color: var(--card-foreground) !important;
  border: 1px solid var(--border) !important;
  border-radius: var(--radius-4xl, 1.625rem) !important;
  box-shadow: 0 0 0 1px color-mix(in oklch, var(--foreground) 8%, transparent), 0 20px 25px -5px rgba(0, 0, 0, 0.6), 0 8px 10px -6px rgba(0, 0, 0, 0.5) !important;
  margin: auto !important;
  max-width: 28rem !important;
  width: calc(100% - 2rem) !important;
  max-height: 90vh !important;
  max-height: 90dvh !important;
  overflow-y: auto !important;
  overscroll-behavior-x: auto !important;
  overscroll-behavior-y: contain !important;
  padding: 1.5rem !important;
  box-sizing: border-box !important;
  opacity: 0 !important;
  transform: scale(0.96) !important;
  transition:
    opacity 200ms var(--ease-out),
    transform 200ms var(--ease-out),
    display 200ms var(--ease-out),
    overlay 200ms var(--ease-out) !important;
  transition-behavior: allow-discrete !important;
}

.userpatch-dialog:modal {
  overscroll-behavior-x: auto !important;
  overscroll-behavior-y: contain !important;
}

.userpatch-dialog[open] {
  opacity: 1 !important;
  transform: scale(1) !important;
  transition-duration: 250ms !important;
}

.userpatch-dialog[data-closing] {
  opacity: 0 !important;
  transform: scale(0.96) !important;
  transition-duration: 200ms !important;
}

.userpatch-dialog[open][data-closing]::backdrop {
  opacity: 0 !important;
  transition-duration: 200ms !important;
}

.userpatch-dialog::backdrop {
  background-color: rgba(0, 0, 0, 0.75) !important;
  backdrop-filter: blur(4px) !important;
  overflow: hidden !important;
  opacity: 0 !important;
  overscroll-behavior-x: auto !important;
  overscroll-behavior-y: contain !important;
  transition:
    opacity 200ms var(--ease-out),
    display 200ms var(--ease-out),
    overlay 200ms var(--ease-out) !important;
  transition-behavior: allow-discrete !important;
}

.userpatch-dialog[open]::backdrop {
  opacity: 1 !important;
  transition-duration: 250ms !important;
}

@starting-style {
  .userpatch-dialog[open] {
    opacity: 0 !important;
    transform: scale(0.96) !important;
  }

  .userpatch-dialog[open]::backdrop {
    opacity: 0 !important;
  }
}

.userpatch-dialog-header {
  position: relative !important;
  margin-bottom: 1.25rem !important;
  padding-right: 2.75rem !important;
  text-align: left !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 0.375rem !important;
}

.userpatch-dialog-title,
.userpatch-guide-heading {
  text-wrap: balance !important;
}

.userpatch-dialog-title {
  font-size: 1.125rem !important;
  font-weight: 600 !important;
  color: var(--foreground) !important;
  margin: 0 !important;
  line-height: 1.3 !important;
}

.userpatch-dialog-description {
  font-size: 0.875rem !important;
  color: var(--muted-foreground) !important;
  margin: 0 !important;
  line-height: 1.45 !important;
  text-wrap: pretty !important;
}

.userpatch-dialog-close-btn {
  position: absolute !important;
  top: 0 !important;
  right: 0 !important;
  background: transparent !important;
  border: none !important;
  color: var(--muted-foreground) !important;
  border-radius: 9999px !important;
  width: 2rem !important;
  height: 2rem !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  cursor: pointer !important;
  transition:
    color 140ms ease,
    background-color 140ms ease,
    transform 100ms var(--ease-out) !important;
}

.userpatch-dialog-close-btn::before {
  content: "" !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  min-width: 44px !important;
  min-height: 44px !important;
  pointer-events: auto !important;
}

@media (hover: hover) and (pointer: fine) {
  .userpatch-dialog-close-btn:hover {
    color: var(--foreground) !important;
    background-color: var(--secondary) !important;
  }
}

.userpatch-share-btn:active {
  transform: none !important;
  background-color: transparent !important;
}

.userpatch-pack-copy-btn:active,
.userpatch-mirror-guide-trigger:active,
.userpatch-dialog-close-btn:active {
  transform: none !important;
  background-color: var(--secondary) !important;
}

.userpatch-dialog-close-btn svg {
  width: 1rem !important;
  height: 1rem !important;
}

.userpatch-dialog-body {
  display: flex !important;
  flex-direction: column !important;
  gap: 0 !important;
  text-align: left !important;
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

.userpatch-guide-item {
  display: flex !important;
  flex-direction: column !important;
  align-items: flex-start !important;
  text-align: left !important;
  gap: 0.35rem !important;
  padding: 0.95rem 0 !important;
  background: transparent !important;
  background-color: transparent !important;
  border: none !important;
  border-bottom: 1px solid var(--border) !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.userpatch-guide-item:last-child {
  border-bottom: none !important;
}

.userpatch-guide-button {
  align-self: flex-start !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 0.375rem !important;
  min-height: unset !important;
  height: auto !important;
  padding: 0.25rem 0.625rem !important;
  ${KUMO_BUTTON_PAINT}
  box-sizing: border-box !important;
  font-size: 0.8125rem !important;
  font-weight: 500 !important;
  line-height: 1.25rem !important;
  letter-spacing: -0.01em !important;
}

.userpatch-guide-button svg {
  width: 0.875rem !important;
  height: 0.875rem !important;
}

@media (min-width: 761px) {
  .userpatch-guide-button {
    font-size: 0.875rem !important;
  }
}

.userpatch-guide-heading {
  font-size: 0.9375rem !important;
  font-weight: 600 !important;
  color: var(--foreground) !important;
  margin: 0 !important;
  line-height: 1.3 !important;
}

.userpatch-guide-text {
  font-size: 0.825rem !important;
  color: var(--muted-foreground) !important;
  line-height: 1.4 !important;
  margin: 0 !important;
  text-wrap: pretty !important;
}

@media (prefers-reduced-motion: reduce) {
  .userpatch-dialog,
  .userpatch-dialog[open],
  .userpatch-dialog[data-closing],
  .userpatch-dialog::backdrop,
  .userpatch-dialog[open]::backdrop,
  .userpatch-dialog[open][data-closing]::backdrop {
    transition-duration: 120ms !important;
  }

  .userpatch-dialog,
  .userpatch-dialog[open],
  .userpatch-dialog[data-closing] {
    transform: none !important;
  }

  #download:active,
  #button1:active,
  .${DIRECT_DOWNLOAD_BUTTON_CLASS}:active,
  .userpatch-btn-main:active,
  .userpatch-share-btn:active,
  .userpatch-pack-copy-btn:active,
  .userpatch-mirror-guide-trigger:active,
  .userpatch-dialog-close-btn:active,
  [data-slot="button-group"] > a:active,
  .${BUTTON_GROUP_CLASS} > a:active,
  [data-slot="button-group"] > button:active,
  .${BUTTON_GROUP_CLASS} > button:active {
    transform: none !important;
  }
}

.swal-modal {
  background-color: var(--card) !important;
  border: 1px solid var(--border) !important;
  border-radius: var(--radius-xl) !important;
  color: var(--foreground) !important;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5) !important;
}

.swal-title {
  color: var(--foreground) !important;
  font-family: inherit !important;
  font-weight: 600 !important;
}

.swal-text {
  color: var(--muted-foreground) !important;
  font-family: inherit !important;
}

.swal-button {
  border-radius: var(--radius-md, 0.5rem) !important;
  background-color: var(--primary) !important;
  color: var(--primary-foreground) !important;
  font-weight: 500 !important;
  border: none !important;
}

@media (forced-colors: active) {
  .${BUTTON_GROUP_CLASS}[data-mirror-type],
  [data-slot="button-group"][data-mirror-type] {
    background-color: ButtonFace !important;
    color: ButtonText !important;
    border-color: ButtonText !important;
    box-shadow: none !important;
  }

  #download,
  #button1,
  .${DIRECT_DOWNLOAD_BUTTON_CLASS} {
    background-color: ButtonFace !important;
    color: ButtonText !important;
    border: 1px solid ButtonText !important;
    box-shadow: none !important;
  }

  .userpatch-dialog {
    background-color: Canvas !important;
    color: CanvasText !important;
    border-color: CanvasText !important;
    box-shadow: none !important;
  }

  .userpatch-dialog::backdrop {
    background-color: CanvasText !important;
    backdrop-filter: none !important;
  }

  .userpatch-share-btn,
  .userpatch-pack-copy-btn,
  .userpatch-mirror-guide-trigger,
  .userpatch-dialog-close-btn {
    color: ButtonText !important;
  }

  .userpatch-pack-open-link {
    color: LinkText !important;
  }
}

${GENERATED_PAGE_CSS}
${systemThemeCss()}
`

  // src/hubcloud/site-header.js
  const ensureThemeMetadata = () => {
    const theme = ensureSystemTheme()
    let colorSchemeMeta = document.getElementById(COLOR_SCHEME_META_ID$1)
    if (!colorSchemeMeta) {
      colorSchemeMeta = document.createElement("meta")
      colorSchemeMeta.id = COLOR_SCHEME_META_ID$1
      colorSchemeMeta.name = "color-scheme"
      document.head?.append(colorSchemeMeta)
    }
    colorSchemeMeta.content = "light dark"
    let themeColorMeta = document.getElementById(THEME_COLOR_META_ID$1)
    if (!themeColorMeta) {
      themeColorMeta = document.createElement("meta")
      themeColorMeta.id = THEME_COLOR_META_ID$1
      themeColorMeta.name = "theme-color"
      document.head?.append(themeColorMeta)
    }
    themeColorMeta.content = theme === "dark" ? CONFIG$1.themeColor : "#ffffff"
  }
  const ensureFavicon = () => {
    try {
      const logoUri =
        getGeneratedPage() === "HubCDN" ||
        /^(?:www\.)?hubcdn\.[a-z]+$/i.test(location.hostname)
          ? HUBCDN_LOGO_DATA_URI
          : HUBCLOUD_LOGO_DATA_URI
      const head = document.head || document.documentElement
      if (!head) {
        return
      }
      const existingIcons = document.querySelectorAll(
        "link[rel~='icon' i], link[rel='shortcut icon' i], link[rel='apple-touch-icon' i]"
      )
      let hasValidIcon = false
      for (const el of existingIcons) {
        if (
          el.getAttribute("href") === logoUri &&
          el.rel === "icon" &&
          !hasValidIcon
        ) {
          hasValidIcon = true
        } else {
          el.remove()
        }
      }
      if (!hasValidIcon) {
        const link = document.createElement("link")
        link.rel = "icon"
        link.type = "image/svg+xml"
        link.href = logoUri
        head.append(link)
      }
    } catch {}
  }
  const ensureStyles = () => {
    try {
      if (!document.body || isCloudflareChallenge()) {
        return false
      }
      const styleTarget = document.head || document.documentElement
      if (!styleTarget) {
        return false
      }
      if (!document.getElementById("userpatch-hubcloud-font")) {
        const font = document.createElement("link")
        font.id = FONT_STYLE_ID$1
        font.rel = "stylesheet"
        font.href = FONT_STYLESHEET_URL
        font.crossOrigin = "anonymous"
        styleTarget.append(font)
      }
      document.documentElement.classList.add("userpatch-hubcloud-typography")
      normalizeInlineFonts()
      ensureThemeMetadata()
      ensureFavicon()
      const existingStyle = document.getElementById(STYLE_ID$1)
      if (existingStyle) {
        return true
      }
      const style = document.createElement("style")
      style.id = STYLE_ID$1
      style.textContent = REDESIGN_CSS + TYPOGRAPHY_CSS
      styleTarget.append(style)
      return true
    } catch {
      return false
    }
  }
  const ensureHeader = () => {
    if (!document.body) {
      return
    }
    const provider = getGeneratedPage() || CONFIG$1.brandName
    const logoUri =
      provider === "HubCDN" ? HUBCDN_LOGO_DATA_URI : HUBCLOUD_LOGO_DATA_URI
    const existing = document.getElementById(HEADER_ID)
    if (existing) {
      const logo = existing.querySelector("img")
      const name = existing.querySelector(".userpatch-brand-name")
      if (logo && logo.src !== logoUri) {
        logo.src = logoUri
      }
      if (name && name.textContent !== provider) {
        name.textContent = provider
      }
      return
    }
    const header = document.createElement("header")
    header.id = HEADER_ID
    header.className = "userpatch-hubcloud-header"
    const brand = document.createElement("div")
    brand.className = "userpatch-brand-container"
    const logo = document.createElement("img")
    logo.className = "userpatch-brand-logo"
    logo.src = logoUri
    logo.alt = ""
    logo.width = CONFIG$1.logoWidth
    logo.height = CONFIG$1.logoHeight
    const name = document.createElement("span")
    name.className = "userpatch-brand-name"
    name.textContent = provider
    brand.append(logo, name)
    header.append(brand)
    document.body.prepend(header)
  }

  // src/hubcloud/main.js
  ;(() => {
    const processPage = () => {
      if (!ensureStyles()) {
        return
      }
      ensureHeader()
      if (isRecoveryPage()) {
        return normalizeRecoveryPage()
      }
      const generatedProvider = getGeneratedPage()
      if (generatedProvider) {
        return normalizeGeneratedPage()
      }
      if (isHubCloudPackPage()) {
        normalizePackPage()
        return true
      }
      if (document.querySelector("input#ilink[readonly]")) {
        document.dispatchEvent(new Event("userpatch-before-hubcloud-cleanup"))
      }
      normalizeFileDetails()
      enableInlineLinks()
      normalizeActionButtons()
      normalizeLucideIcons()
      wrapDownloadButtons()
      resolveVisibleMirrors()
      removeClutter()
      return true
    }
    if (isDirectFileLink(location.href)) {
      return
    }
    showRedesignLoader(/(^|\.)(hubcloud|hubcdn)\./i)
    let active = false
    let detectionTimeout = 0
    const observer = new MutationObserver(() => processMutations())
    const processMutations = () => {
      if (isCloudflareChallenge()) {
        dismissPageLoader(true)
        return
      }
      if (!document.body) {
        return
      }
      if (isDirectFileLink(location.href)) {
        observer.disconnect()
        window.clearTimeout(detectionTimeout)
        return
      }
      if (!active) {
        if (!isRecoveryPage() && !hasHubCloudDomSignatures()) {
          return
        }
        showInitialPageLoader(() => document.documentElement)
        active = true
        window.clearTimeout(detectionTimeout)
      }
      try {
        const ready = processPage()
        if (ready) {
          dismissPageLoader()
        }
      } catch {
        dismissPageLoader(true)
      } finally {
        observer.takeRecords()
      }
    }
    const observePage = () => {
      observer.observe(document, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["href", "rel", "onclick", "class", "id"],
      })
      if (!active) {
        window.clearTimeout(detectionTimeout)
        detectionTimeout = window.setTimeout(() => observer.disconnect(), 3e4)
      }
      processMutations()
    }
    observePage()
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", processMutations, {
        once: true,
      })
    }
    window.addEventListener("pagehide", () => {
      observer.disconnect()
      window.clearTimeout(detectionTimeout)
    })
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        observePage()
      }
    })
  })()
})()
