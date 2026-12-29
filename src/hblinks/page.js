import { normalizeText } from "../hdhub4u/dom.js"
import { extractSize } from "../hdhub4u/download-parsing.js"
import { setDetailTooltipCleanup } from "../hdhub4u/download-rows.js"
import { HUB_PROVIDERS, getHubProvider } from "../hdhub4u/provider-marks.js"
import { createTelegramIcon } from "../hubcloud/icons.js"
import { addFetchLinks } from "../shared/fetch-links.js"
import { isHblinksHost as matchesHblinksHost } from "../shared/fetch-mirrors.js"
import {
  GDFLIX_LOGO_DATA_URI,
  GOFILE_LOGO_DATA_URI,
} from "../shared/provider-logos.js"
import { setupProviderTooltip } from "../shared/provider-tooltip.js"
import { formatResolution } from "../shared/quality.js"
import { ensureHblinksBranding } from "./branding.js"

export const isHblinksHost = () => matchesHblinksHost(location.hostname)

const isHblinksArchiveRoute = () =>
  isHblinksHost() && /^\/archives\/\d+\/?$/.test(location.pathname)

const getHblinksEntryContent = () =>
  document.querySelector("main#main.site-main article.post .entry-content")

// Recognize download headings by destination, including standalone mirrors.
const getArchiveProvider = (href) => {
  const hub = getHubProvider(href)
  if (hub) {
    return hub
  }
  const host = URL.parse(href, location.href)?.hostname.toLowerCase()
  if (/^(?:[^.]+\.)*gdflix\.[^.]+$/.test(host)) {
    return { name: "GDFlix", logo: GDFLIX_LOGO_DATA_URI }
  }
  if (host === "gofile.io" || host?.endsWith(".gofile.io")) {
    return { name: "GoFile", logo: GOFILE_LOGO_DATA_URI }
  }
  if (host === "t.me" || host === "telegram.me") {
    return { name: "Telegram", icon: createTelegramIcon }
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

const getArchiveLayout = (content) => {
  const rows = collectHblinksRows(content)
  if (rows.length < 2) {
    return null
  }

  const anchorRows = rows.map((row) => [
    ...row.querySelectorAll(":scope > a[href]"),
  ])
  const standaloneProviders = anchorRows.map(([anchor]) =>
    getArchiveProvider(anchor.href)
  )
  // Pack posts use one image-only paragraph per provider for the same file.
  // Quality and episode posts carry labels and keep their individual rows.
  const combined =
    rows.every(
      (row, i) =>
        row.matches("p") &&
        !normalizeText(row.textContent) &&
        anchorRows[i].length === 1 &&
        HUB_PROVIDERS.includes(standaloneProviders[i])
    ) && new Set(standaloneProviders).size === rows.length

  // A pack may have only two linked logos and an unlinked download
  // image. Keep the three-link minimum for less distinctive layouts.
  if (!combined && anchorRows.flat().length < 3) {
    return null
  }
  return { rows, anchorRows, combined }
}

export const isHblinksArchivePage = () => {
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

  return Boolean(getArchiveLayout(content))
}

export const ensureHblinksPage = () => {
  const content = getHblinksEntryContent()
  if (!content) {
    return false
  }
  ensureHblinksBranding()
  if (content.dataset.userpatchHblinksReady === "true") {
    return true
  }

  const layout = getArchiveLayout(content)
  if (!layout) {
    return false
  }

  const { rows, anchorRows, combined } = layout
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

  // The "Note: use Chrome / iDM / ADM" paragraph is site chrome; drop it.
  const note = Array.from(content.children).find(
    (element) =>
      element.tagName === "P" &&
      /^note\b/i.test(normalizeText(element.textContent))
  )
  note?.remove()

  const options = document.createElement("div")
  options.className = "userpatch-hblinks-options"
  content.append(options)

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
    optionTitle.textContent = formatResolution(
      (combined ? "Servers" : heading) ||
        (sizeSuffix ? releaseLabel.slice(0, sizeSuffix.index) : releaseLabel) ||
        getArchiveProvider(firstAnchor.href)?.name ||
        anchorText ||
        "Open link"
    )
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
    // Instant and Direct can point to the same file within a quality row.
    const seen = new Set()
    for (const anchor of anchors) {
      if (seen.has(anchor.href)) {
        continue
      }
      seen.add(anchor.href)
      anchor.classList.add("userpatch-hblinks-action")
      const hubProvider = getArchiveProvider(anchor.href)
      if (hubProvider?.logo) {
        // Branded pills carry the provider mark, matching the detail rows;
        // the name feeds the shared hover tooltip and the accessible label.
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

  // Only remove emptied wrappers from the image-link layout.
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
