import { CONFIG as HDHUB4U_CONFIG } from "../hdhub4u/config.js"
import { createLucideIcon } from "../hdhub4u/icons.js"
import { addFetchLinks, fetchLinksCss } from "../shared/fetch-links.js"
import { createModeTab, modeTabsCss } from "../shared/mode-tabs.js"
import {
  positionSelectionIndicator,
  setupIndicatorHover,
} from "../shared/quality-tabs.js"
import {
  applyFetchLinksSetting,
  createSettingsButton,
  SETTINGS_CSS,
} from "../shared/redesign-settings.js"
import { isHubCloudRecoveryUrl } from "./recover-url.js"

const fetchLinksKey = "userpatch-hubcloud-recovery-fetch-links"

export const isRecoveryPage = () =>
  isHubCloudRecoveryUrl(URL.parse(location.href)) &&
  Boolean(document.querySelector(".wrap > .bar #q")) &&
  Boolean(document.querySelector(".wrap > #results.list + #loader"))

export const normalizeRecoveryPage = () => {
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
    header?.append(createSettingsButton({ storageKeys: {}, fetchLinksKey }))
    document.getElementById("q").setAttribute("aria-label", "Search file names")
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
      actions.querySelector(".copy")?.classList.add("userpatch-fetch-original")
    }
  }

  // Keep keyboard navigation in the same order as the visible episode list.
  const episodes = [...list.querySelectorAll('[data-recovery-mode="episode"]')]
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

export const RECOVERY_CSS = `
${fetchLinksCss(HDHUB4U_CONFIG.mobileLayoutBreakpointRem)}
${modeTabsCss(HDHUB4U_CONFIG.mobileLayoutBreakpointRem)}
${SETTINGS_CSS}
html.userpatch-hubcloud-recovery {
  --font-sans: "Inter Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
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
  font-weight: 400;
  color: var(--foreground);
  word-break: normal;
  overflow-wrap: anywhere;
}
html.userpatch-hubcloud-recovery #results .sub {
  margin-block-start: 0.25rem;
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
@media (max-width: ${HDHUB4U_CONFIG.mobileLayoutBreakpointRem}rem) {
  html.userpatch-hubcloud-recovery #results > li.row {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.625rem;
  }
  html.userpatch-hubcloud-recovery #results .userpatch-fetch-output .userpatch-btn-group {
    inline-size: 100% !important;
  }
}
`
