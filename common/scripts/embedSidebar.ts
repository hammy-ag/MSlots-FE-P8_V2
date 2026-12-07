/**
 * embedSidebar.ts
 *
 * Dynamically injects the sidebar CSS and JS bundle from the public microslot
 * platform (sidePanelContentURL).  Call `initEmbedSidebar()` after all window
 * helper functions have been registered (i.e. after WindowUtil.initWindowFunctions).
 *
 * Mirrors the old `games/microslot/common/scripts/embedSidebar.js` from
 * Microslots-FE-SlotCore, rewritten in TypeScript with P8 standards.
 */

function createSidebarLink(href: string): void {
  if (document.getElementById("embed-sidebar-css")) return;
  const link = document.createElement("link");
  link.id = "embed-sidebar-css";
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function createSidebarScript(src: string): void {
  if (document.getElementById("embed-sidebar-js")) return;
  const script = document.createElement("script");
  script.id = "embed-sidebar-js";
  script.src = src;
  script.type = "module";
  document.body.appendChild(script);
}

function setSidebarAssets(): boolean {
  const w = window as any;
  const requiredFns = [
    "sidePanelContentUrl",
    "getToken",
    "getGameLang",
    "getPlayerInfo",
    "getGameName",
    "getGameAndCoreVersion",
    "getEmbedSidebarVersion",
  ];

  for (const fn of requiredFns) {
    if (typeof w[fn] !== "function") return false;
  }

  const contentUrl = w.sidePanelContentUrl();
  const token = w.getToken();
  const language = w.getGameLang();
  const encodedWindowUrl = encodeURIComponent(window.location.href);
  const { externalPlayerId, brandId, currencyCode } = w.getPlayerInfo() ?? {};
  const gameId = w.getGameName();
  const coreAndGameVersion = w.getGameAndCoreVersion();
  const embedSidebarVersion = w.getEmbedSidebarVersion();

  const requiredValues = [
    contentUrl,
    token,
    language,
    encodedWindowUrl,
    externalPlayerId,
    brandId,
    currencyCode,
    gameId,
    coreAndGameVersion,
    embedSidebarVersion,
  ];

  if (requiredValues.some((v) => !v)) return false;

  const version = `${coreAndGameVersion}_${embedSidebarVersion}`;
  createSidebarLink(`${contentUrl}/microslot-game-sidebar-embed.css?v=${version}`);
  createSidebarScript(`${contentUrl}/microslot-game-sidebar-embed.es.js?v=${version}`);
  return true;
}

/**
 * Call this once the window helper functions are ready.
 * If required values are not yet available, falls back to a MutationObserver
 * that retries until they become available.
 */
export function initEmbedSidebar(): void {
  if (setSidebarAssets()) return;

  const observer = new MutationObserver(() => {
    if (setSidebarAssets()) observer.disconnect();
  });
  observer.observe(document, { childList: true, subtree: true });
}
