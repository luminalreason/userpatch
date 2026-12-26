import {
  fetchHubCloudMirrors,
  renderFetchedMirrors,
  resolveMirror,
} from "../shared/fetch-mirrors.js"
import {
  BUTTON_MAIN_CLASS,
  DIRECT_DOWNLOAD_BUTTON_CLASS,
  GUIDE_ROW_ID,
} from "./config.js"
import { isHubCloudDownloadUrl } from "./detect.js"
import { createLucideIcon, createSpinnerIcon } from "./icons.js"
import { ensureMirrorGuide } from "./mirror-guide.js"

const checkedMirrorUrls = new WeakMap()

export const resolveVisibleMirrors = () => {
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
    void resolveMirror({ url, variant: link.dataset.mirrorType }).then(
      (mirror) => {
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
          ?.replaceWith(createLucideIcon("arrow-down-to-line"))
      }
    )
  }
}

export const enableInlineLinks = () => {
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
        busy ? createSpinnerIcon() : createLucideIcon("sparkles"),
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
          // Remove stale mirror buttons only after the new ones are ready.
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
