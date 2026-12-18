import { isCloudflareChallenge } from "../shared/cloudflare.js"

// The ad inserts a duplicate entry at DOMContentLoaded, then sends Back
// forward again and navigates off-site. Match all three actions in one script.
const hasBackRedirect = () =>
  Array.from(document.querySelectorAll("script:not([src])")).some((script) => {
    const code = script.textContent
    const target = code.match(
      /location\.href\s*=\s*["'](https?:\/\/[^"']+)["']/i
    )?.[1]
    const url = target && URL.parse(target)
    return (
      url &&
      url.origin !== location.origin &&
      /history\.pushState\(\s*null\s*,\s*null\s*,\s*location\.href\s*\)/.test(
        code
      ) &&
      /window\.onpopstate\s*=/.test(code) &&
      /history\.go\(\s*1\s*\)/.test(code)
    )
  })

export const protectBackNavigation = () => {
  if (
    !document.body?.classList.contains("wp-theme-9xhd") ||
    !document.querySelector("main#main-content.content-wrapper") ||
    isCloudflareChallenge()
  ) {
    return
  }

  // Check at navigation time so late ad scripts are covered as well.
  // The content sandbox cannot reliably replace page-world history methods.
  let blocked = false
  const navigation = window.navigation
  const preventDuplicate = (event) => {
    if (
      event.navigationType === "push" &&
      event.cancelable &&
      event.destination.url === location.href &&
      [null, undefined].includes(event.destination.getState()) &&
      !isCloudflareChallenge() &&
      hasBackRedirect()
    ) {
      event.preventDefault()
      blocked = true
    }
  }
  navigation?.addEventListener("navigate", preventDuplicate)

  // The site still assigns onpopstate after a canceled push. Capture before
  // it runs, including when the browser lacks the Navigation API.
  window.addEventListener(
    "popstate",
    (event) => {
      if (!isCloudflareChallenge() && (blocked || hasBackRedirect())) {
        event.stopImmediatePropagation()
      }
    },
    true
  )
}
