import { HEADER_WORDMARK_DATA_URI as fourKLogo } from "../shared/4khdhub-wordmark.js"
import { IMDB_PRIMARY_LOGO_DATA_URI } from "../shared/badges.js"
import {
  createDetailInfoList,
  createPosterAudio,
} from "../shared/detail-info.js"
import { createModeTab } from "../shared/mode-tabs.js"
import { setupProviderTooltip } from "../shared/provider-tooltip.js"
import {
  createQualityTabs,
  positionSelectionIndicator,
  setupIndicatorHover,
} from "../shared/quality-tabs.js"
import {
  getOpenedReleases,
  markReleaseOpened,
  saveOpenedRelease,
  storageGet,
  storageSet,
} from "../shared/storage.js"
import { createTrailer, findTrailerUrl } from "../shared/trailer.js"
import { HEADER_WORDMARK_DATA_URI } from "./branding.js"
import { CONFIG } from "./config.js"
import { normalizeText } from "./dom.js"
import {
  classifyEpisodeLink,
  extractSize,
  isReleaseAnchor,
  parseReleaseAnchor,
  isFourKTitle,
} from "./download-parsing.js"
import {
  buildEpisodeRow,
  buildPosterBadges,
  buildReleaseRow,
  getDetailBadgeNames,
  setDetailTooltipCleanup,
} from "./download-rows.js"
import { createLucideIcon } from "./icons.js"
import { setupProgressiveImage } from "./images.js"
import { openScreenshotViewer } from "./screenshot-viewer.js"
import { createSeriesProgress, parseDisplayTitle } from "./titles.js"

const isPlay4uVideo = (url) =>
  url?.protocol === "https:" &&
  !url.username &&
  !url.password &&
  !url.port &&
  /^(?:www\.)?(?:hd)?play4u\.[a-z]+$/i.test(url.hostname) &&
  /^\/video\/[a-z0-9]+\/?$/i.test(url.pathname)

const findPlay4uPlayer = (body, title) => {
  let candidate = null
  let trailerSection = /\btrailer\b/i.test(title)
  for (const element of body.querySelectorAll("h2, h3, h4, h5, iframe[src]")) {
    if (!element.matches("iframe")) {
      const heading = normalizeText(element.textContent)
      if (/\btrailer\b/i.test(heading)) {
        trailerSection = true
      } else if (/\b(?:watch online|full movie)\b/i.test(heading)) {
        trailerSection = false
      }
      continue
    }
    // Play4U also hosts full movies, sometimes with generic YouTube titles.
    const url = URL.parse(element.getAttribute("src"), location.href)
    if (isPlay4uVideo(url)) {
      if (trailerSection) {
        return { trailer: url.href, candidate: null }
      }
      candidate ??= url.href
    }
  }
  return { trailer: null, candidate }
}

const verifyPlay4uTrailer = (url, onTrailer) => {
  if (!url || typeof GM_xmlhttpRequest !== "function") {
    return
  }
  GM_xmlhttpRequest({
    method: "GET",
    url,
    anonymous: true,
    timeout: 5000,
    responseType: "text",
    onload: (response) => {
      const finalUrl = URL.parse(response.finalUrl || url)
      if (
        response.status !== 200 ||
        !isPlay4uVideo(finalUrl) ||
        finalUrl.pathname.replace(/\/$/, "") !==
          new URL(url).pathname.replace(/\/$/, "")
      ) {
        return
      }
      const title = response.responseText.match(
        /<title\b[^>]*>([^<]*)<\/title>/i
      )?.[1]
      if (/\btrailer\b/i.test(title || "")) {
        onTrailer(finalUrl.href)
      }
    },
  })
}

const metadataSelector =
  ':is(.kp-header, [data-attrid="kc:/film/film:reviews"])'

const formatAudio = (value) => {
  const audio = value
    .replace(/\s*\/\s*(?:e|m|multi|english\s*)?subs?\s*$/i, "")
    .trim()
    .replace(/^(?:dual|multi)\s+audio\s*\[(.+)\]$/i, "$1")
  let previousChannels = ""
  return audio
    .split(/\s+[+&]\s+/)
    .map((track) => {
      // Parse the entire annotation so unknown qualifiers stay intact.
      const match = track
        .trim()
        .match(
          /^([^()]+?)\s+(?:\((?:(STUDIO-DUB|FAN-DUB|ORG)\s+)?DD\s*(\d+\.\d+)\)|DD\s*(\d+\.\d+))$/i
        )
      const channels = match?.[3] || match?.[4] || ""
      const prefix =
        channels && channels !== previousChannels ? `DD ${channels} ` : ""
      previousChannels = channels
      if (!match) {
        return track.trim()
      }
      const dub = match[2] && match[2].toUpperCase() !== "ORG" ? " FAN-DUB" : ""
      return `${prefix}${match[1]}${dub}`
    })
    .join(", ")
}

const readMetadata = (body) => {
  const metaValues = new Map()
  // Some movie posts put the labeled rows beside the title block in a
  // film reviews container. Download headings also use strong tags.
  for (const strong of body.querySelectorAll(`${metadataSelector} strong`)) {
    const cell = strong.closest("div")
    if (!cell) {
      continue
    }
    const label = normalizeText(strong.textContent).replace(/:$/, "")
    const full = normalizeText(cell.textContent)
    let value =
      label && full.startsWith(label)
        ? normalizeText(full.slice(label.length).replace(/^:/, ""))
        : full
    if (label === "Language") {
      value = formatAudio(value)
    }
    if (label && value && !metaValues.has(label)) {
      metaValues.set(label, value)
    }
  }
  return metaValues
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
    ).replace(/\s*[|–-]\s*(?:Full\s+(?:Movie|Series|Show)\s*)?HDHub4u.*$/i, "")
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
        categories.push({ label, href })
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

    const metaValues = readMetadata(body)
    const ratingValue =
      metaValues.get("iMDB Rating") || metaValues.get("IMDb Rating") || ""
    const ratingMatch = ratingValue.match(/([0-9]+(?:\.[0-9]+)?)\s*\/\s*10/)
    const imdbLink = body.querySelector(
      `${metadataSelector} a[href*="imdb.com"]`
    )
    const metaRows = new Map()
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
        metaRows.set(key, value)
      }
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

      // Screenshot rows carry thumbnails; download rows never do. That
      // holds across every post layout, so it classifies on its own.
      if (
        anchors.length &&
        anchors.every((anchor) => anchor.querySelector("img"))
      ) {
        for (const anchor of anchors) {
          const image = anchor.querySelector("img")
          if (image?.src) {
            // Image hosts serve tiny `.th` thumbnails inline; the full
            // screenshot lives at the same path without that suffix.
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

      // Episode rows come in two shapes: the classic "EPiSODE 1" heading
      // followed by quality rows, and compact "EPiSODE 1 | WATCH" rows
      // where the number anchor itself is the download link. Posts without
      // the ": Single Episode :" marker use the compact shape, so
      // classification stays content-based rather than section-based.
      const episodeMatch = text.match(
        /episodes?\s*0*(\d{1,3})(?:\s*(?:[-–—&]|to|and)\s*0*(\d{1,3}))?/i
      )
      const isEpisodeRow =
        Boolean(episodeMatch) || (episodeHint && node.matches("h3, h4"))
      if (isEpisodeRow) {
        // Compact rows can put the episode and its player links in separate
        // sibling headings, with a pipe-only heading between each link.
        if (episodeMatch && anchors.length) {
          for (
            let sibling = node.nextElementSibling;
            sibling?.matches("h3, h4");
            sibling = sibling.nextElementSibling
          ) {
            if (normalizeText(sibling.textContent) === "|") {
              continue
            }
            const playerLinks = Array.from(sibling.querySelectorAll("a[href]"))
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
        // Season cross-links can appear as headings after the final episode.
        // Only external destinations belong to an episode's download options.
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
          (!episodeLinks.length || !/drive|instant|watch|download/i.test(text))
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
        // Numbered headings ("EPiSODE 2") carry no links of their own; they
        // only decide which episode the quality rows below attach to.
        if (!episodeLinks.length) {
          continue
        }
        const qualityToken =
          text.match(/(?:2160p|1080p|720p|480p|4k)/i)?.[0] || ""
        const size = extractSize(text)
        let group = current.groups.at(-1)
        if (!group || group.quality !== qualityToken) {
          group = { quality: qualityToken, size, links: [] }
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

      // Everything else with qualifying anchors is a release row.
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

const pendingMetadata = new WeakMap()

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
  const brandRow = document.createElement("div")
  brandRow.className = "userpatch-brand-row"
  brandRow.append(brand)
  panel.append(brandRow)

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
    // A remembered filter must not hide rows when there is no usable chooser.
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

  // Grouped tab bar, mirroring the sibling 4K-HDHub redesign: movies get
  // Info and screenshots share the toolbar with the release sections.
  const hasLinksTab = !data.isSeries && data.releases.length > 0
  const hasArchiveTab =
    data.isSeries && data.releases.some((row) => !row.external && !row.isWatch)
  const hasEpisodesTab = data.isSeries && data.episodes.length > 0
  // Movies always render their releases through the archive branch; the
  // mode only matters for shows, where both lists can exist.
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
    ...(data.screenshots.length ? [["screenshot", "Screenshot", "film"]] : []),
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
    // If the full-size URL guess fails for some host, fall back to the
    // thumbnail the site shipped.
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
      // Shows without archive packs keep their remaining rows (like the
      // 4KHDHub cross-link) visible at the end of the episode list.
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
    // Scroll just this strip, leaving the page's vertical position unchanged.
    let left = 0
    if (target.left < viewport.left) {
      left = target.left - viewport.left - 4
    } else if (target.right > viewport.right) {
      left = target.right - viewport.right + 4
    }
    if (left) {
      tabScroller.scrollBy({ left, behavior: "instant" })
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

    // Desktop scrolls the detail column, while mobile scrolls the document.
    mainColumn.scrollTo({ top: 0, behavior: "instant" })
    const inset =
      Number.parseFloat(getComputedStyle(toolbar).insetBlockStart) || 0
    const offset = mainColumn.getBoundingClientRect().top - inset
    if (offset < 0) {
      window.scrollBy({ top: offset, behavior: "instant" })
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

  const renderMetadata = () => {
    const badges = getDetailBadgeNames(data)
    panel.querySelector(".userpatch-poster-badges")?.remove()
    panel.querySelector(".userpatch-poster-audio")?.remove()
    if (badges.length) {
      panel.append(buildPosterBadges(badges))
    }
    const audio = data.metaRows.get("Language")
    if (audio) {
      panel.append(createPosterAudio(audio, createLucideIcon("audio-lines")))
    }
    const infoEntries = [
      ["Posted", data.date],
      ...data.metaRows,
      ["Storyline", data.storyline],
    ]
    infoPane.querySelector(".userpatch-info-list")?.remove()
    infoPane.prepend(createDetailInfoList(infoEntries))
  }
  renderMetadata()
  const needsMetadata = () =>
    !data.metaRows.has("Language") || !data.metaRows.has("Quality")
  if (needsMetadata()) {
    pendingMetadata.set(root, () => {
      const body = document.querySelector("main#main-content main.page-body")
      if (!body) {
        return
      }
      const values = readMetadata(body)
      const previousSize = data.metaRows.size
      for (const key of ["Language", "Quality"]) {
        if (!data.metaRows.has(key) && values.has(key)) {
          data.metaRows.set(key, values.get(key))
        }
      }
      if (data.metaRows.size !== previousSize) {
        renderMetadata()
      }
      if (!needsMetadata()) {
        pendingMetadata.delete(root)
      }
    })
  }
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

const syncBrandMenu = (root) => {
  const brand = root.querySelector(".userpatch-detail-brand")
  if (!brand || !("showPopover" in HTMLElement.prototype)) {
    return
  }
  const source = Array.from(
    document.querySelectorAll("main.page-body a[href*='4khdhub.']")
  ).find(isFourKTitle)
  const existing = root.querySelector(".userpatch-brand-menu")
  if (!source) {
    existing?.remove()
    root.querySelector(".userpatch-brand-toggle")?.remove()
    return
  }
  if (existing) {
    const link = existing.querySelector("a")
    if (link.href !== source.href) {
      link.href = source.href
    }
    return
  }

  const menu = document.createElement("div")
  menu.className = "userpatch-brand-menu"
  menu.popover = "auto"
  const current = document.createElement("span")
  current.setAttribute("aria-current", "page")
  current.append(brand.firstElementChild.cloneNode(), "✓")
  const link = document.createElement("a")
  link.href = source.href
  const image = document.createElement("img")
  image.src = fourKLogo
  image.alt = "4KHDHub"
  link.append(image)
  menu.append(current, link)

  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "userpatch-brand-toggle"
  toggle.setAttribute("aria-label", "Switch to another site")
  toggle.popoverTargetElement = menu
  toggle.append(createLucideIcon("chevron-down"))
  // The poster panel scrolls independently on desktop. Keep the popover
  // inside the viewport even when the logo is partially scrolled away.
  const positionMenu = () => {
    const rect = brand.getBoundingClientRect()
    menu.style.setProperty("--brand-left", rect.left + "px")
    menu.style.setProperty("--brand-top", rect.top + "px")
    menu.style.setProperty("--brand-width", rect.width + "px")
  }
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState === "open") {
      positionMenu()
      window.addEventListener("scroll", positionMenu, true)
      window.addEventListener("resize", positionMenu)
    } else {
      window.removeEventListener("scroll", positionMenu, true)
      window.removeEventListener("resize", positionMenu)
    }
  })
  brand.after(toggle, menu)
}

export const ensureDetailPage = () => {
  const root = document.querySelector(".userpatch-detail-root")
  if (root) {
    pendingMetadata.get(root)?.()
    syncBrandMenu(root)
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
  syncBrandMenu(document.querySelector(".userpatch-detail-root"))
  return true
}
