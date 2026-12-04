export const FONT_STYLESHEET_URL =
  "https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.3.0/index.css"

// Icon fonts must keep their own family so their glyphs still render.
const iconSelectors =
  "svg, svg *, .material-icons, .material-symbols-outlined, .fa, .fas, .far, .fab, .fal, .fad, .fa-solid, .fa-regular, .fa-brands, .dashicons, .genericon, .glyphicon"
const textElements = `:not(:where(${iconSelectors}))`

export const normalizeInlineFonts = () => {
  for (const element of document.body.querySelectorAll(
    `[style*="font" i]${textElements}`
  )) {
    // Inline important declarations outrank the stylesheet, including ones
    // copied into the redesign from a source article.
    if (element.style?.getPropertyPriority("font-family") === "important") {
      element.style.removeProperty("font-family")
    }
  }
}

export const TYPOGRAPHY_CSS = `
html:is(.userpatch-maia, .userpatch-hubcloud-typography) {
  --userpatch-font-sans: "Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
@layer userpatch-typography {
  html:is(.userpatch-maia, .userpatch-hubcloud-typography),
  html:is(.userpatch-maia, .userpatch-hubcloud-typography) body,
  html:is(.userpatch-maia, .userpatch-hubcloud-typography) body ${textElements} {
    font-family: var(--userpatch-font-sans) !important;
  }
}
`
