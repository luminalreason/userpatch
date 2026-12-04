// Recovery URLs carry a search query and its native authorization token.
export const isHubCloudRecoveryUrl = (url) =>
  Boolean(
    url &&
    /^(?:www\.)?hubcloud\.[a-z]+$/i.test(url.hostname) &&
    url.pathname === "/drive/search-recover.php" &&
    url.searchParams.get("from_ac") &&
    url.searchParams.get("q")
  )
