declare const __IS_BUILD__: boolean;

const panelModule = (() => {
  let panelLoaded = false;

  function loadGameRulesPanel() {
    const existingPanel = document.getElementById("gameRulesPanel");
    if (existingPanel && panelLoaded) {
      switchTab("paytable");
      window.scrollTo(0, 0);
    } else {
      createPanel("paytable");
    }
  }

  function createPanel(initialTab: string = "paytable"): void {
    const panelDiv = document.getElementById("gameRulesPanel");
    if (!panelDiv) return;

    window.scrollTo(0, 0);

    // panelDiv.innerHTML =
    //   '<div style="display:flex;justify-content:center;align-items:center;height:100%;color:#ffd700;font-size:18px;">Loading...</div>';

    loadPanelContent(panelDiv, initialTab);
    panelLoaded = true;
  }

  function loadPanelContent(panelDiv: HTMLElement, initialTab: string = "rules") {
    setupWindowFunctions();
    loadCSS();

    const rulesPath = (window as any).getGameRulesPath?.();
    if (!rulesPath) {
      console.error("getGameRulesPath is not defined");
      panelDiv.innerHTML = '<div class="panel-loading" style="color:red;">Error: Rules path not found</div>';
      return;
    }

    fetch(rulesPath)
      .then((r) => r.text())
      .then((html) => {
        panelDiv.innerHTML = "";

        const commonBase = __IS_BUILD__ ? "../common_v2/" : "assets/";
        html = html.replace(/src="assets\/panel\//g, `src="${commonBase}panel/`);
        html = html.replace(/src="assets\/rules\//g, `src="${commonBase}rules/`);

        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");

        // Append all direct body children (header, .lower, .game_version, .game-footer)
        Array.from(doc.body.childNodes).forEach((node) => panelDiv.appendChild(node.cloneNode(true)));

        setupFooterButtons();
        setupPanelClickHandler(panelDiv);
        populateCommonContent();
        populateGameVersion();
        setLangAttributes(panelDiv);

        // Ensure initial arrow state: PAYTABLE view shows right arrow (leftSwitch element)
        const leftSwitchEl = document.getElementById("leftSwitch");
        const rightSwitchEl = document.getElementById("rightSwitch");
        if (leftSwitchEl) leftSwitchEl.style.display = "block";
        if (rightSwitchEl) rightSwitchEl.style.display = "none";

        showPanel("gameRulesPanel");
        loadIframe(buildGameInfoUrl("paytable")); // initial view = paytable (matches HTML default: PAYTABLE label visible)
      })
      .catch((err) => {
        console.error("Error loading gamerules.html:", err);
        panelDiv.innerHTML = '<div class="panel-loading" style="color:red;">Error loading panel</div>';
      });
  }

  function populateCommonContent() {
    const path = (window as any).getCommonRulePath?.();
    if (!path) return;
    fetch(path + "commonContent.json")
      .then((d) => d.json())
      .then((res: Record<string, string>) => {
        document.querySelectorAll<HTMLElement>(".common-content").forEach((el) => {
          const key = el.getAttribute("data-common");
          if (key && res[key]) el.innerHTML = res[key];
        });
        fitHeading();
        document.fonts?.ready.then(fitHeading);
      })
      .catch(console.error);
  }

  let fitHeadingResizeBound = false;

  // Shrinks the header title only when it would overlap the switch label or close button
  // (long translations on narrow screens). Uses the CSS font size whenever it fits.
  function fitHeading() {
    if (!fitHeadingResizeBound) {
      window.addEventListener("resize", fitHeading);
      fitHeadingResizeBound = true;
    }

    const header = document.getElementById("rulesHeader");
    const title = document.getElementById("rules-heading");
    const left = header?.querySelector<HTMLElement>(".buttonHeading");
    const close = document.getElementById("close_btn");
    if (!header || !title || !left || !close) return;

    title.style.fontSize = "";
    const headerRect = header.getBoundingClientRect();
    if (headerRect.width === 0) return; // panel hidden

    const gap = 8;
    const leftExtent = left.getBoundingClientRect().right - headerRect.left;
    const rightExtent = headerRect.right - close.getBoundingClientRect().left;
    // Real gap between the switch label and the close button; the header grid shifts the title
    // off-center when needed, so only shrink once it no longer fits in this gap.
    const available = headerRect.width - leftExtent - rightExtent - 2 * gap;
    const width = title.getBoundingClientRect().width;
    if (width <= available) return;

    const baseSize = parseFloat(getComputedStyle(title).fontSize);
    const minSize = 10;
    title.style.fontSize = `${Math.max(minSize, Math.floor(baseSize * (Math.max(available, 0) / width)))}px`;
  }

  function setLangAttributes(container: HTMLElement) {
    const lang = (window as any).getGameLang?.() ?? 'en';
    container.querySelectorAll<HTMLElement>('.ruleType, .heading').forEach((el) => {
      el.setAttribute('data-lang', lang);
    });
  }

  function populateGameVersion() {
    const el = document.getElementById("gameVersion-value");
    if (!el) return;
    const version = (window as any).getGameAndCoreVersion?.();
    if (version) el.textContent = version;
  }

  function setupPanelClickHandler(panelDiv: HTMLElement) {
    const closeBtn = document.getElementById("close_btn");
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        (window as any).gameRulesCloseBtnClicked?.();
      });
    }


    document.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        (window as any).gameRulesCloseBtnClicked?.();
      }
    });

    const buttonHeading = document.querySelector(".buttonHeading");
    if (buttonHeading) {
      buttonHeading.addEventListener("click", (e) => {
        e.stopPropagation();
        const t = e.target as HTMLElement;
        if (t.id === "close_btn" || t.closest("#close_btn")) return;
        const leftSwitch = document.getElementById("leftSwitch");
        const isOnPaytable = leftSwitch?.style.display === "block";
        switchRulesHeaderTab(isOnPaytable ? "rules" : "paytable");
      });
    }

    // Fallback only for close button clicks that miss the direct listener
    panelDiv.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      if (target.id === "close_btn" || target.closest("#close_btn")) {
        (window as any).gameRulesCloseBtnClicked?.();
      }
    });
  }

  function switchRulesHeaderTab(section: "rules" | "paytable") {
    const leftSwitch = document.getElementById("leftSwitch");
    const rightSwitch = document.getElementById("rightSwitch");
    const switchToPaytable = document.getElementById("switchToPaytable");
    const switchToRules = document.getElementById("switchToRules");
    const buttonHeading = document.querySelector<HTMLElement>(".buttonHeading");

    // Guard: don't reload if already on this section (matches old repo's guard in handleSwitchToggle)
    if (section === "paytable" && switchToPaytable?.style.display === "flex") return;
    if (section === "rules" && switchToRules?.style.display === "block") return;

    if (section === "paytable") {
      // PAYTABLE view: show right arrow
      if (leftSwitch) leftSwitch.style.display = "block";
      if (rightSwitch) rightSwitch.style.display = "none";
      if (switchToRules) switchToRules.style.display = "none";
      if (switchToPaytable) switchToPaytable.style.display = "flex";
      if (buttonHeading) buttonHeading.style.marginLeft = "16px";
    } else {
      // RULES view: show left arrow
      if (leftSwitch) leftSwitch.style.display = "none";
      if (rightSwitch) rightSwitch.style.display = "block";
      if (switchToRules) switchToRules.style.display = "block";
      if (switchToPaytable) switchToPaytable.style.display = "none";
      if (buttonHeading) buttonHeading.style.marginLeft = "0px";
    }
    fitHeading();

    loadIframe(buildGameInfoUrl(section));
    const lowerEl = document.getElementById("lower");
    if (lowerEl) lowerEl.scrollTop = 0;
  }

  function buildGameInfoUrl(section: string): string {
    const baseUrl: string = (window as any).getGameInfoBaseUrl?.() ?? "https://games.microslot.co/";
    const gameName: string = (window as any).getGameName?.() ?? "";
    const lang: string = (window as any).getGameLang?.() ?? "en";
    const version: string = (window as any).getGameAndCoreVersion?.() ?? String(Date.now());
    const playerInfo = (window as any).getPlayerInfo?.() ?? {};
    const gameProps = (window as any).getGameProps?.() ?? {};
    const betsArray: number[] = gameProps.betsArray ?? [];
    const creditValue: number = gameProps.creditValue ?? 1;
    const minBet: number = (betsArray.length > 0 ? betsArray[0] : (gameProps.minBet ?? 0)) * creditValue;
    const maxBet: number = (betsArray.length > 0 ? betsArray[betsArray.length - 1] : (gameProps.maxBet ?? 0)) * creditValue;
    const formattedMin: string = (window as any).formatCurrency?.(minBet, true) ?? String(minBet);
    const formattedMax: string = (window as any).formatCurrency?.(maxBet, true) ?? String(maxBet);
    const currencySymbol: string =
      (window as any).getCurrencySymbol?.(playerInfo.currencyCode) ?? playerInfo.currencyCode ?? "";

    if (section === "paytable") {
      return (
        `${baseUrl}gameinfo/${gameName}/${lang}/index.html` +
        `?minBet=${encodeURIComponent(formattedMin)}` +
        `&maxBet=${encodeURIComponent(formattedMax)}` +
        `&currency=${encodeURIComponent(currencySymbol)}` +
        `&amount=${encodeURIComponent(formattedMax)}` +
        `&currencyCode=${encodeURIComponent(playerInfo.currencyCode ?? "")}` +
        `&language=${encodeURIComponent(lang)}` +
        `&v=${version}`
      );
    }

    return (
      `${baseUrl}gameinfo/${gameName}/${lang}/rules.html` +
      `?buyBonus=${playerInfo.buyFeature ?? false}` +
      `&homeURL=${Boolean(playerInfo.homeURL)}` +
      `&currencyCode=${encodeURIComponent(playerInfo.currencyCode ?? "")}` +
      `&language=${encodeURIComponent(lang)}` +
      `&v=${version}`
    );
  }

  function loadIframe(url: string): void {
    const modalOverlay = document.getElementById("modalOverlayRules");
    const rulesLoader = document.getElementById("rules-loader");
    const iframe = document.getElementById("gameRulesIFrame") as HTMLIFrameElement | null;

    if (!modalOverlay || !rulesLoader || !iframe) return;

    modalOverlay.style.display = "block";
    rulesLoader.style.display = "block";
    iframe.style.display = "none";

    const prev = (iframe as any)._panelOnLoad;
    if (prev) iframe.removeEventListener("load", prev);

    const onLoad = () => {
      rulesLoader.style.display = "none";
      iframe.style.display = "block";
      iframe.removeEventListener("load", onLoad);
      delete (iframe as any)._panelOnLoad;
    };
    (iframe as any)._panelOnLoad = onLoad;
    iframe.addEventListener("load", onLoad);

    requestAnimationFrame(() => {
      iframe.src = url;
    });
  }

  function loadCSS() {
    // In production builds, common files are at ../common_v2/ relative to the game folder.
    // In dev, viteStaticCopy serves them under assets/. Mirrors transformIndexHtml in vite.config.js.
    const base = __IS_BUILD__ ? "../common_v2/" : "assets/";
    const cssLinks = [`${base}rules/rules.css`];
    cssLinks.forEach((href) => {
      if (!document.querySelector(`link[href="${href}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      }
    });
  }

  function setupFooterButtons() {
    const footerItems = document.querySelectorAll(".footer-item");
    footerItems.forEach((item) => {
      item.addEventListener("click", () => {
        const section = item.getAttribute("data-section");
        if (section && (window as any).switchTab) {
          (window as any).switchTab(section);
        }
      });
    });
  }

  const iconCache = new Map<HTMLImageElement, { active: string; inactive: string }>();

  function updateFooterIcons(activeTab: string) {
    const footerItems = document.querySelectorAll<HTMLElement>(".footer-item");
    footerItems.forEach((item) => {
      const section = item.dataset.section;
      if (!section) return;

      const isActive = section === activeTab;
      if (isActive) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }

      const img = item.querySelector<HTMLImageElement>(".footer-icon");
      if (img) {
        if (!iconCache.has(img)) {
          const currentSrc = img.src;
          iconCache.set(img, {
            active: currentSrc.replace("Inactive", "Active").replace("Active", "Active"),
            inactive: currentSrc.replace("Active", "Inactive").replace("Inactive", "Inactive"),
          });
        }
        const cached = iconCache.get(img)!;
        const targetSrc = isActive ? cached.active : cached.inactive;
        if (img.src !== targetSrc) img.src = targetSrc;
      }
    });
  }

  function switchTab(section: string) {
    updateFooterIcons(section);
    if (section === "rules" || section === "paytable") {
      showPanel("gameRulesPanel");

      const panel = document.getElementById("gameRulesPanel");
      if (panel) panel.scrollTop = 0;

      switchRulesHeaderTab(section as "rules" | "paytable");
      fitHeading();
    }
  }

  function setupWindowFunctions() {
    (window as any).gameRulesCloseBtnClicked = () => {
      hidePanel("gameRulesPanel");
      (window as any).setExternalPageClosed();
    };

    (window as any).loadGameRulesPanel = () => switchTab("rules");
    (window as any).updateFooterIcons = updateFooterIcons;
    (window as any).switchTab = switchTab;
  }

  function showPanel(id: string) {
    const panel = document.getElementById(id);
    if (panel) panel.style.display = "flex";
  }

  function hidePanel(id: string) {
    const panel = document.getElementById(id);
    if (panel) panel.style.display = "none";
  }

  return { loadGameRulesPanel };
})();

export const loadGameRulesPanel = panelModule.loadGameRulesPanel;
