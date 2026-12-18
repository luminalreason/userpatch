export { setupProgressiveImage } from "../shared/progressive-images.js"

const recoveredPosters = new WeakSet()

const isMyImgPoster = (url) =>
  url &&
  /^https:\/\/myimg\.[a-z]+$/i.test(url.origin) &&
  !url.username &&
  !url.password &&
  url.pathname.startsWith("/images/")

// Old listings can outlive an image host. Only retry the identical image
// path when the linked post itself supplies a replacement origin.
const findPosterReplacement = async (image, source) => {
  const poster = URL.parse(source)
  const link = image.closest("li.thumb figure > a[href]")
  if (
    !isMyImgPoster(poster) ||
    link?.origin !== location.origin ||
    !/^\/[\w-]+\/?$/.test(link.pathname) ||
    link.search ||
    link.hash
  ) {
    return null
  }
  const response = await fetch(link.href, {
    mode: "same-origin",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  })
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("text/html")
  ) {
    return null
  }
  const page = new DOMParser().parseFromString(
    await response.text(),
    "text/html"
  )
  const replacement = URL.parse(
    page.querySelector('meta[property="og:image"]')?.content
  )
  return isMyImgPoster(replacement) &&
    replacement.origin !== poster.origin &&
    replacement.pathname === poster.pathname
    ? replacement.href
    : null
}

export const setupPosterRecovery = (image) => {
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
  const failed = async () => {
    if (!retried) {
      retried = true
      const source = image.currentSrc || image.src
      const replacement = await findPosterReplacement(image, source).catch(
        () => null
      )
      if (
        !image.isConnected ||
        (image.currentSrc || image.src) !== source ||
        image.naturalWidth
      ) {
        return
      }
      if (replacement) {
        image.removeAttribute("srcset")
        image.src = replacement
        return
      }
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

export const POSTER_RECOVERY_CSS = `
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
