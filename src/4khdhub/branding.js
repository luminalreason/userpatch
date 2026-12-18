import { HEADER_WORDMARK_DATA_URI } from "../shared/4khdhub-wordmark.js"
export { HEADER_WORDMARK_DATA_URI }
import { FAVICON_DATA_URI } from "../shared/4khdhub-icon.js"
export { SITE_ICON_DATA_URI } from "../shared/4khdhub-icon.js"

export const applySiteBranding = () => {
  try {
    const siteLogo = document.querySelector("header.sticky .navbar-brand img")
    if (siteLogo) {
      siteLogo.classList.add("userpatch-header-wordmark")
      siteLogo.alt = "4KHDHub"
      siteLogo.removeAttribute("srcset")
      if (siteLogo.getAttribute("src") !== HEADER_WORDMARK_DATA_URI) {
        siteLogo.setAttribute("src", HEADER_WORDMARK_DATA_URI)
      }
    }

    for (const iconLink of document.querySelectorAll('link[rel~="icon"]')) {
      if (iconLink.getAttribute("href") !== FAVICON_DATA_URI) {
        iconLink.type = "image/svg+xml"
        iconLink.removeAttribute("sizes")
        iconLink.setAttribute("href", FAVICON_DATA_URI)
      }
    }

    document
      .querySelectorAll('link[rel="preload"][as="image"][href*="4KHDHUB"]')
      .forEach((link) => link.remove())
  } catch {
    return false
  }
}
