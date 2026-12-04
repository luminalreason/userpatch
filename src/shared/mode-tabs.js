export const createModeTab = (label, icon) => {
  const button = document.createElement("button")
  button.type = "button"
  button.className = "userpatch-mode-tab"
  const text = document.createElement("span")
  text.textContent = label
  button.append(text, icon)
  return button
}

export const modeTabsCss = (mobileLayoutBreakpointRem) => `
html.userpatch-maia .userpatch-mode-tabs,
html.userpatch-maia .userpatch-quality-tabs {
  position: relative;
  display: inline-flex;
  inline-size: fit-content;
  max-inline-size: 100%;
  align-items: center;
  gap: 2px;
  overflow: hidden !important;
  padding: 0.25rem;
  border-radius: 1rem;
  isolation: isolate;
  box-sizing: border-box;
}

/* Scroll the whole glass group so its indicator and border stay aligned. */
html.userpatch-maia .userpatch-mode-scroll {
  flex: 0 1 auto;
  min-inline-size: 0;
  inline-size: fit-content;
  max-inline-size: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 1rem;
  scrollbar-width: none;
}
html.userpatch-maia .userpatch-mode-scroll::-webkit-scrollbar {
  display: none;
}
html.userpatch-maia .userpatch-mode-scroll > .userpatch-mode-tabs {
  inline-size: max-content;
  max-inline-size: none;
  margin: 0;
}
@media (max-width: ${mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-mode-scroll {
    inline-size: calc(100% + 2 * var(--maia-gutter));
    max-inline-size: none;
    margin-inline: calc(-1 * var(--maia-gutter));
    border-radius: 0;
  }
  html.userpatch-maia .userpatch-mode-scroll > .userpatch-mode-tabs {
    display: flex;
    margin-inline: auto;
  }
}

html.userpatch-maia .userpatch-mode-tabs::before,
html.userpatch-maia .userpatch-quality-tabs::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: inherit;
  background: var(--maia-control-surface, color-mix(in oklch, var(--maia-card) 60%, transparent));
  box-shadow: var(--maia-glass-shadow, 0 10px 40px rgb(0 0 0 / 0.2));
  backdrop-filter: saturate(2.2) blur(16px);
  -webkit-backdrop-filter: saturate(2.2) blur(16px);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-mode-tabs::after,
html.userpatch-maia .userpatch-quality-tabs::after {
  position: absolute;
  z-index: 1;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0.5px 0.5px var(--maia-foreground),
    inset 0.5px -0.5px var(--maia-foreground),
    inset -0.5px 0.5px var(--maia-foreground),
    inset -0.5px -0.5px var(--maia-foreground);
  opacity: var(--maia-control-border-opacity, 0.2);
  content: "";
  pointer-events: none;
}

html.userpatch-maia .userpatch-mode-tab,
html.userpatch-maia .userpatch-quality-tab {
  position: relative;
  z-index: 2;
  display: inline-flex;
  margin: 0;
  block-size: 2.25rem !important;
  min-block-size: 2.25rem !important;
  max-block-size: 2.25rem !important;
  box-sizing: border-box !important;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: 0 0.875rem !important;
  border: 0 !important;
  border-radius: 0.75rem !important;
  background: transparent !important;
  color: var(--maia-muted-foreground) !important;
  font: inherit;
  font-size: 0.875rem !important;
  font-weight: 500 !important;
  line-height: 1 !important;
  white-space: nowrap !important;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  transition:
    transform 140ms var(--ease-out),
    color 140ms var(--ease-out);
}

html.userpatch-maia .userpatch-mode-tab[aria-pressed="true"],
html.userpatch-maia .userpatch-quality-tab[aria-pressed="true"] {
  border-color: transparent !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
}

html.userpatch-maia .userpatch-mode-tab svg {
  flex: 0 0 1rem;
  inline-size: 1rem;
  block-size: 1rem;
  color: currentColor;
  fill: none;
}

html.userpatch-maia .userpatch-mode-indicator,
html.userpatch-maia .userpatch-quality-indicator {
  position: absolute;
  z-index: 0;
  inset-block-start: 0;
  inset-inline-start: 0;
  display: block;
  inline-size: 100px;
  block-size: 36px;
  border-radius:
    var(--userpatch-quality-radius-x, var(--userpatch-mode-radius-x, 0.75rem)) /
    var(--userpatch-quality-radius-y, var(--userpatch-mode-radius-y, 0.75rem));
  opacity: 0;
  pointer-events: none;
  transform-origin: left top;
  transition: opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-mode-indicator {
  background: var(--maia-selection-bg, color-mix(in oklch, var(--maia-foreground) 9%, transparent));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px color-mix(in oklch, var(--maia-foreground) 12%, transparent));
  transform: translate3d(
      var(--userpatch-mode-x, 0px),
      var(--userpatch-mode-y, 0px),
      0
    )
    scale(
      var(--userpatch-mode-scale-x, 1),
      var(--userpatch-mode-scale-y, 1)
    );
}

html.userpatch-maia .userpatch-quality-indicator {
  background: var(--maia-selection-bg, rgb(255 255 255 / 0.15));
  box-shadow: var(--maia-selection-shadow, inset 0 1px 2px rgb(255 255 255 / 0.12));
  transform: translate3d(
      var(--userpatch-quality-x, 0px),
      var(--userpatch-quality-y, 0px),
      0
    )
    scale(
      var(--userpatch-quality-scale-x, 1),
      var(--userpatch-quality-scale-y, 1)
    );
}

html.userpatch-maia .userpatch-mode-tabs .userpatch-mode-indicator[data-ready="true"],
html.userpatch-maia .userpatch-mode-tabs .userpatch-quality-indicator[data-ready="true"],
html.userpatch-maia .userpatch-quality-tabs .userpatch-quality-indicator[data-ready="true"] {
  opacity: 1;
}

html.userpatch-maia .userpatch-mode-tabs .userpatch-mode-indicator[data-animate="true"],
html.userpatch-maia .userpatch-mode-tabs .userpatch-quality-indicator[data-animate="true"],
html.userpatch-maia .userpatch-quality-tabs .userpatch-quality-indicator[data-animate="true"] {
  transition:
    transform 240ms cubic-bezier(0.77, 0, 0.175, 1),
    opacity 160ms var(--ease-out);
}

html.userpatch-maia .userpatch-quality-tabs[hidden] {
  display: none !important;
}

html.userpatch-maia .userpatch-quality-tab[data-tab-content="label"] {
  min-inline-size: 3rem;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .userpatch-mode-tab:hover:not(:disabled),
  html.userpatch-maia .userpatch-quality-tab:hover:not(:disabled) {
    color: var(--maia-foreground) !important;
  }
}

html.userpatch-maia .userpatch-mode-tab:active:not(:disabled),
html.userpatch-maia .userpatch-quality-tab:active:not(:disabled) {
  transform: scale(0.96);
}

html.userpatch-maia .userpatch-mode-tab:focus-visible,
html.userpatch-maia .userpatch-quality-tab:focus-visible {
  outline: 2px solid var(--maia-ring);
  outline-offset: -2px;
}

html.userpatch-maia .userpatch-quality-tab:disabled {
  color: var(--maia-muted-foreground);
  cursor: not-allowed;
}

html.userpatch-maia .userpatch-quality-tab {
  font-weight: 600 !important;
  letter-spacing: 0.02em;
}

html.userpatch-maia .userpatch-quality-tab img {
  display: block;
  inline-size: auto;
  block-size: 1.125rem;
  filter: invert(1);
}

html.userpatch-maia .userpatch-quality-tab:disabled img {
  filter: invert(1) grayscale(1) opacity(0.45);
}

@media (max-width: ${mobileLayoutBreakpointRem}rem) {
  html.userpatch-maia .userpatch-mode-tabs {
    inline-size: fit-content;
    max-inline-size: 100%;
    margin-inline: auto;
  }

  html.userpatch-maia .userpatch-mode-tab,
  html.userpatch-maia .userpatch-quality-tab {
    flex: none;
    block-size: 2.5rem !important;
    min-block-size: 2.5rem !important;
    max-block-size: 2.5rem !important;
  }

}
@media (prefers-reduced-motion: reduce) {
  html.userpatch-maia :is(.userpatch-mode-tab, .userpatch-mode-indicator) {
    transition: none;
  }
}
`
