import { setupProgressiveImage } from "../shared/progressive-images.js"
import { RESULTS_GRID_CSS } from "../shared/results-grid.js"
import { CONFIG } from "./config.js"
import { parseDisplayTitle } from "./titles.js"

export const isSearchResultsPage = () =>
  location.pathname === CONFIG.searchPagePath &&
  /(?:^|\.)hdhub4u\.[a-z]+$/i.test(location.hostname) &&
  Boolean(document.querySelector(".search-header #main-search-input")) &&
  Boolean(document.querySelector("#app-content #results-grid.movie-grid"))

export const normalizeSearchResultsPage = () => {
  document.documentElement.classList.add("userpatch-hdhub4u-search")
  const grid = document.getElementById("results-grid")
  grid.classList.add("card-grid")
  grid.closest("#app-content").setAttribute("role", "main")
  grid.setAttribute("aria-labelledby", "page-title")

  // The source replaces these cards after searches and pagination. Adapt the
  // new nodes in place so its URLs, loading states and image handlers survive.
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

export const SEARCH_RESULTS_CSS = `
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
