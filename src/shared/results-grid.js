export const RESULTS_GRID_CSS = `
html.userpatch-maia .card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  grid-auto-rows: 1fr;
  align-items: stretch;
  column-gap: 1rem !important;
  row-gap: 2rem !important;
  padding: 0 !important;
}

html.userpatch-maia .movie-card {
  display: flex;
  min-inline-size: 0;
  flex-direction: column;
  align-items: stretch;
  overflow: visible;
  gap: 0;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  box-shadow: none !important;
  text-decoration: none !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-image {
  position: relative;
  display: block;
  inline-size: 100%;
  aspect-ratio: 2 / 3;
  overflow: hidden;
  border: 1px solid var(--maia-poster-border) !important;
  border-radius: 1rem !important;
  background: var(--maia-muted) !important;
  box-shadow: var(--maia-card-depth-shadow) !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-image > img {
  position: absolute;
  inset: 0;
  display: block;
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  transform: none !important;
  transition: none !important;
}

html.userpatch-maia .quality-badges,
html.userpatch-maia .movie-card-overlay {
  display: none !important;
  transition: none !important;
}

html.userpatch-maia .movie-card-content {
  display: flex;
  min-block-size: 3rem;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 0.25rem;
  align-items: center;
  padding: 0.75rem 0.25rem 0 !important;
  background: transparent !important;
  color: var(--maia-card-foreground) !important;
}

html.userpatch-maia .movie-card-title {
  display: -webkit-box;
  overflow: hidden;
  margin: 0 !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  text-align: center !important;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

html.userpatch-maia .movie-card-meta {
  padding-block-start: 0.125rem !important;
  color: var(--maia-muted-foreground) !important;
  font-size: 1rem !important;
  line-height: 1.4 !important;
  text-align: center;
}

html.userpatch-maia .pagination-container {
  display: flex;
  justify-content: center;
  margin-block: 2rem 1rem !important;
}

html.userpatch-maia .pagination {
  display: flex;
  align-items: center;
  gap: 0.375rem !important;
  border: 0 !important;
  background: transparent !important;
}

html.userpatch-maia .pagination-item,
html.userpatch-maia .page-item,
html.userpatch-maia .page-link {
  display: inline-flex;
  inline-size: 2.5rem;
  min-inline-size: 2.5rem;
  block-size: 2.5rem;
  min-block-size: 2.5rem;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
  border: 1px solid transparent !important;
  border-radius: var(--maia-radius-xl) !important;
  background: transparent !important;
  color: var(--maia-foreground) !important;
  font-size: 1rem !important;
  font-weight: 500 !important;
  text-decoration: none !important;
  transition:
    transform 140ms var(--ease-out),
    background-color 140ms ease,
    border-color 140ms ease;
}

@media (hover: hover) and (pointer: fine) {
  html.userpatch-maia .pagination-item:hover,
  html.userpatch-maia .page-link:hover {
    background: var(--maia-muted) !important;
  }
}

html.userpatch-maia .pagination-item:active,
html.userpatch-maia .page-link:active {
  transform: scale(0.96);
  background: var(--maia-muted) !important;
}

html.userpatch-maia .pagination-item.active,
html.userpatch-maia .page-item.active .page-link,
html.userpatch-maia .page-link[aria-current="page"] {
  border-color: var(--maia-border) !important;
  background: color-mix(in oklch, var(--maia-input) 30%, transparent) !important;
  color: var(--maia-foreground) !important;
}

@media (max-width: 46rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 0.75rem !important;
    row-gap: 1.5rem !important;
  }
}

@media (min-width: 40rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }

  html.userpatch-maia .movie-card-image {
    border-radius: 1.5rem !important;
  }
}

@media (min-width: 48rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr)) !important;
  }
}

@media (min-width: 64rem) {
  html.userpatch-maia .card-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr)) !important;
  }
}
`
