import { copyToClipboard, showCopiedFeedback } from "../hubcloud/clipboard.js"
import { BUTTON_GROUP_CLASS, BUTTON_MAIN_CLASS } from "../hubcloud/config.js"
import {
  createLucideIcon as createHubCloudIcon,
  createSpinnerIcon,
} from "../hubcloud/icons.js"
import {
  BUTTON_GROUP_CSS,
  KUMO_PRIMARY_BUTTON_TOKENS,
  KUMO_BUTTON_PAINT,
} from "./button-group.js"
import {
  fetchReleaseMirrors,
  getReleaseProvider,
  renderFetchedMirrors,
  resolvePlayableMirror,
  resolveProviderShare,
} from "./fetch-mirrors.js"
import {
  HUBCDN_LOGO_DATA_URI,
  HUBCLOUD_LOGO_DATA_URI,
  HUBDRIVE_LOGO_DATA_URI,
} from "./provider-logos.js"
import { markReleaseOpened, saveOpenedRelease } from "./storage.js"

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
  button.append(createHubCloudIcon(icon))
  button.setAttribute("aria-label", label)
  return button
}

export const addFetchLinks = (row, actions) => {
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
      ? createHubCloudIcon("refresh-cw")
      : createHubCloudIcon("sparkles")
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
      // The fallback uses viewport coordinates. Dismiss it when its row moves.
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
        { capture: true, signal }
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
    open.append(createHubCloudIcon("external-link"), openLabel)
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
      const { mirrors, requiresBrowser } = await fetchReleaseMirrors(providers)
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

export const fetchLinksCss = (mobileLayoutBreakpointRem) => `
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
