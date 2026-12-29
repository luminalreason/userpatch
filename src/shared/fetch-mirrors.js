import {
  isDirectFileLink,
  isHubCloudDownloadUrl,
  isHubCloudShare,
} from "../hubcloud/detect.js"
import {
  cleanMirrorLabel,
  getButtonVariant,
  isWatchOnlineButton,
  wrapDownloadButtons,
} from "../hubcloud/mirror-rows.js"
import { getPixelDrainMirrorPath } from "../hubcloud/pixeldrain.js"
import { isHubCloudRecoveryUrl } from "../hubcloud/recover-url.js"

const isRelay = (url) =>
  /^greenmotors\.[a-z]+$/.test(url.hostname) && url.searchParams.has("id")

export const isHblinksHost = (hostname) =>
  /^(?:www\.)?hblinks\.[a-z]+$/i.test(hostname)

const isArchive = (url) =>
  isHblinksHost(url.hostname) && /^\/archives\/\d+\/?$/.test(url.pathname)

// Preserve the supplied host. HubDrive rotates suffixes for both files and packs.
const isDriveHost = (url) => /^(?:www\.)?hubdrive\.[a-z]+$/i.test(url.hostname)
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

// Only accept this rotating relay alongside the tokenized HubCloud endpoint.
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

// The initial relay response carries the same static share destination that
// Hub Helper reads. Accept the archive route or a recognized provider share.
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
      const share = target && (isArchive(target) ? target : providerUrl(target))
      if (share && !isRelay(share)) {
        return share
      }
    } catch {
      // A malformed payload might be unrelated to the requested release.
    }
  }
  return null
}

export const getReleaseProvider = (href, label) => {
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

// A HubCDN share advertises a mediator URL whose r parameter contains the
// /dl/ wrapper. Only accept a wrapped HubCDN result, never request its file.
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
    } catch {
      // Ignore malformed or unrelated redirect values.
    }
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

        // Keep provider markup inert. The only elements added to the page
        // are new anchors built from validated URLs and plain-text labels.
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
        resolve({ root, url: finalUrl })
      },
      onerror: () => resolve(null),
      onabort: () => resolve(null),
      ontimeout: () => resolve(null),
    })
  }).catch(() => null)
}

export const resolveProviderShare = async (href, provider) => {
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

// HubCloud redirects /tg/go through its bot selector. Only replace the
// original link when the redirect ends in the bot start URL format.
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
      timeout: 5000,
      onload: ({ status, finalUrl }) => {
        const bot = httpsUrl(finalUrl)
        if (
          status === 200 &&
          bot &&
          bot.href !== url.href &&
          /^\/[a-z0-9_]+bot\/?$/i.test(bot.pathname) &&
          bot.searchParams.get("start")?.trim()
        ) {
          resolve({ ...mirror, url: bot.href })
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

export const resolveMirror = async (mirror) => {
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
  // The generator template carries the finished URL in its query. Leave
  // the media request to the user's player or browser.
  const playable = httpsUrl(page.url.searchParams.get("link"))
  return playable &&
    playable.href !== page.url.href &&
    playable.href !== wrapper.href
    ? { ...mirror, url: playable.href, playable: true }
    : mirror
}

// Fetched HTML never runs HubCloud's inline replacement of the placeholder.
// Only trust a literal PixelDrain URL assigned to this exact button.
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

  // HubCloud places its server buttons alongside the share-link controls.
  // Use that placement and the download affordance for unfamiliar servers.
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

// HubDrive packs list separate files. Keep their labels and open each share
// explicitly instead of mixing different episodes into the same mirror list.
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
      // Multiple links for one provider can be different releases. Leave
      // those archives to their own per-release Show links controls.
      if (sources.has(provider) && sources.get(provider).href !== href) {
        return null
      }
      sources.set(provider, { href })
    }
  }
  return sources
}

const getRecoveryEntries = async ({ root, url }) => {
  // Use the query approved by the source page and the same read-only search
  // request it makes. Never change the query or fetch a returned file URL.
  const script = [...root.querySelectorAll("script:not([src])")].find((node) =>
    node.textContent.includes("const Q_INITIAL")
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

  // Search can return other episodes, pack files and other resolutions.
  // A specific episode row must never inherit those broader results.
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

export const fetchReleaseMirrors = async (providers) => {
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
    const handoff = [...page.root.querySelectorAll("a[href]")].find((link) => {
      const candidate = providerUrl(link.getAttribute("href"), page.url.href)
      return (
        candidate &&
        !visited.has(candidate.href) &&
        ((isHubCloudDownloadUrl(candidate.href) &&
          (candidate.hostname === page.url.hostname || isGamerxyt(candidate)) &&
          /generate\s+(?:direct\s+)?download\s+link/i.test(link.textContent)) ||
          isHubCloudShare(candidate))
      )
    })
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
  return { mirrors: await resolveSources(providers), requiresBrowser }
}

// A share page supplies the tokenized action. Its response still has to
// match the HubCloud file card before any links are read.
export const fetchHubCloudMirrors = async (href) => {
  const url = httpsUrl(href)
  if (!url || !isHubCloudDownloadUrl(url.href)) {
    return { mirrors: [], requiresBrowser: false }
  }
  const page = await readProviderPage(url, true)
  return {
    mirrors: page?.root ? getMirrors(page, true) : [],
    requiresBrowser: Boolean(page?.requiresBrowser),
  }
}

export const renderFetchedMirrors = (output, mirrors, onOpen) => {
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
