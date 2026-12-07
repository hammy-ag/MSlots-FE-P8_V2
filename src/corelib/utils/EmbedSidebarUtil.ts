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
  const requiredFns: (keyof Window)[] = [
    "sidePanelContentUrl",
    "getToken",
    "getGameLang",
    "getPlayerInfo",
    "getGameName",
    "getGameAndCoreVersion",
    "getEmbedSidebarVersion",
  ];

  for (const fn of requiredFns) {
    if (typeof window[fn] !== "function") return false;
  }

  const contentUrl = window.sidePanelContentUrl();
  const token = window.getToken();
  const language = window.getGameLang();
  const encodedWindowUrl = encodeURIComponent(window.location.href);
  const { externalPlayerId, brandId, currencyCode } = window.getPlayerInfo() ?? {};
  const gameId = window.getGameName();
  const coreAndGameVersion = window.getGameAndCoreVersion();
  const embedSidebarVersion = window.getEmbedSidebarVersion();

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

export function initEmbedSidebar(): void {
  if (setSidebarAssets()) return;

  const observer = new MutationObserver(() => {
    if (setSidebarAssets()) observer.disconnect();
  });
  observer.observe(document, { childList: true, subtree: true });
}
