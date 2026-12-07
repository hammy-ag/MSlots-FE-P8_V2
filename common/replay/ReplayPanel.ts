declare const __IS_BUILD__: boolean;

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatAmt(value: number): string {
  const fn = (window as any).getFormattedAmount ?? (window as any).formatCurrency;
  return fn ? fn(value) : String(value ?? 0);
}

function formatReplayDate(utcDateStr: string): { date: string; time: string } {
  const d = new Date(utcDateStr);
  if (isNaN(d.getTime())) return { date: "-", time: "-" };
  const pad = (n: number) => String(n).padStart(2, "0");
  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const mins = pad(d.getMinutes());
  const secs = pad(d.getSeconds());
  const offset = -d.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const offH = pad(Math.floor(Math.abs(offset) / 60));
  const offM = pad(Math.abs(offset) % 60);
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${mins}:${secs} GMT${sign}${offH}:${offM}`,
  };
}

// ── i18n content loader ───────────────────────────────────────────────────────

function loadReplayContent() {
  applyReplayContentFallback();

  const path = (window as any).getCommonRulePath?.();
  if (!path) return;

  fetch(path + "commonContent.json")
    .then((r) => r.json())
    .then((res: Record<string, string>) => {
      document.querySelectorAll<HTMLElement>("#replayPanel .common-rules[data-common]").forEach((el) => {
        const key = el.getAttribute("data-common")!;
        if (res[key]) el.innerHTML = res[key];
      });
    })
    .catch(() => {});
}

function applyReplayContentFallback() {
  document.querySelectorAll<HTMLElement>("#replayPanel .common-rules[data-common]").forEach((el) => {
    const key = el.getAttribute("data-common")!;
    const content = (window as any).getSpecificContent?.(key);
    if (content) el.innerHTML = content;
  });
}

// ── Balance display ───────────────────────────────────────────────────────────

function isCorPMode(): boolean {
  const coincashMode = (window as any).getCoinCashMode?.();
  return [0, 1].includes(coincashMode);
}

export function updateReplayBalance() {
  const el = document.getElementById("r-userBalance");
  if (!el) return;
  const balance = (window as any).getBalance?.() ?? 0;
  const currencyCode = !isCorPMode() && (window as any).getCurrencyCode ? (window as any).getCurrencyCode() : "";
  el.textContent = (currencyCode ? currencyCode + " " : "") + formatAmt(balance);
}

// ── Dropdown handlers ─────────────────────────────────────────────────────────

function _closeReplayDropdownOutside(e: Event) {
  const wrapper = document.getElementById("r-history-dropdown-wrapper");
  if (wrapper && !wrapper.contains(e.target as Node)) {
    wrapper.classList.remove("open");
    document.removeEventListener("click", _closeReplayDropdownOutside);
  }
}

function setupReplayDropdownHandlers() {
  (window as any).toggleReplayDropdown = () => {
    const wrapper = document.getElementById("r-history-dropdown-wrapper");
    if (!wrapper) return;
    const isOpen = wrapper.classList.toggle("open");
    if (isOpen) {
      setTimeout(() => document.addEventListener("click", _closeReplayDropdownOutside), 0);
    }
  };

  (window as any).selectReplayDropdownItem = (el: HTMLElement) => {
    document.querySelectorAll(".r-dropdown-item").forEach((item) => item.classList.remove("active"));
    el.classList.add("active");

    const selectedLabel = document.getElementById("r-dropdown-selected");
    if (selectedLabel) {
      selectedLabel.innerHTML = "";
      el.querySelectorAll<HTMLElement>("span.common-rules").forEach((span) => {
        selectedLabel.appendChild(span.cloneNode(true));
      });
    }

    const wrapper = document.getElementById("r-history-dropdown-wrapper");
    if (wrapper) wrapper.classList.remove("open");
    document.removeEventListener("click", _closeReplayDropdownOutside);

    const type = el.getAttribute("data-type") || "lwr";
    (window as any).fetchReplayData?.(null, type, "null", 1, true);
  };
}

function resetReplayDropdown() {
  // Close the dropdown if open
  const wrapper = document.getElementById("r-history-dropdown-wrapper");
  if (wrapper) wrapper.classList.remove("open");
  document.removeEventListener("click", _closeReplayDropdownOutside);

  // Reset active state to first item
  const items = document.querySelectorAll<HTMLElement>(".r-dropdown-item");
  items.forEach((item) => item.classList.remove("active"));
  const firstItem = items[0];
  if (!firstItem) return;
  firstItem.classList.add("active");

  // Reset the button label to match first item
  const selectedLabel = document.getElementById("r-dropdown-selected");
  if (selectedLabel) {
    selectedLabel.innerHTML = "";
    firstItem.querySelectorAll<HTMLElement>("span.common-rules").forEach((span) => {
      selectedLabel.appendChild(span.cloneNode(true));
    });
  }
}

// ── Replay / Share helpers ────────────────────────────────────────────────────

function addLanguageToUrl(url: string): string {
  const lang: string = (window as any).getGameLang?.() ?? "";
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}language=${lang}`;
}

function buildReplayPageUrl(replayUrl: string): string | null {
  try {
    const replayUrlObj = new URL(replayUrl);
    const pathParts = replayUrlObj.pathname.split("/").filter(Boolean);
    const gameAlias = pathParts[0];
    const replayPageUrl = new URL(`/${gameAlias}/replay.html`, window.location.origin);
    replayUrlObj.searchParams.forEach((value, key) => replayPageUrl.searchParams.set(key, value));
    if (!replayPageUrl.searchParams.has("language")) {
      replayPageUrl.searchParams.set("language", (window as any).getGameLang?.() ?? "");
    }
    return replayPageUrl.toString();
  } catch (_) {
    return null;
  }
}

async function replayHistoryFetch(roundId: string): Promise<any> {
  const url = (window as any).getHistoryReplayURL?.();
  if (!url) throw new Error("Replay URL not configured");
  const token = (window as any).getToken?.() ?? "";
  const resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ roundId }),
  });
  if (!resp.ok) throw new Error("Request failed with status: " + resp.status);
  return resp.json();
}

function showReplayToast(message: string, isSuccess: boolean = true): void {
  const existing = document.getElementById("r-share-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "r-share-toast";
  toast.className = `r-toast ${isSuccess ? "r-toast-success" : "r-toast-error"}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("r-toast-show"), 10);
  setTimeout(() => {
    toast.classList.remove("r-toast-show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

async function replayHandleShareClick(data: any): Promise<void> {
  const getClipboardText = async (): Promise<string> => {
    let url: string = data?.replayUrl;
    if (!url) {
      const responseData = await replayHistoryFetch(data.roundId);
      if (!responseData?.url) {
        showReplayToast(
          (window as any).getSpecificContent?.("replayShareLinkNotAvailable") ?? "Link not available",
          false,
        );
        throw new Error("replayShareLinkNotAvailable");
      }
      url = responseData.url;
    }
    return buildReplayPageUrl(url) ?? addLanguageToUrl(url);
  };

  try {
    if (typeof (window as any).ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([
        new (window as any).ClipboardItem({
          "text/plain": getClipboardText().then((text: string) => new Blob([text], { type: "text/plain" })),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(await getClipboardText());
    }
    showReplayToast((window as any).getSpecificContent?.("replayLinkCopied") ?? "Link copied!", true);
  } catch (error: any) {
    if (error?.message === "replayShareLinkNotAvailable") return;
    showReplayToast(
      ((window as any).getSpecificContent?.("failedToShareReplay") ?? "Failed to share replay") +
        " " +
        (error?.message ?? ""),
      false,
    );
  }
}

async function replayHandleReplayClick(data: any): Promise<void> {
  try {
    let replayUrl: string = data.replayUrl;
    if (!replayUrl) {
      const responseData = await replayHistoryFetch(data.roundId);
      if (!responseData?.url) {
        showReplayToast((window as any).getSpecificContent?.("replayNotAvailable") ?? "Replay not available", false);
        return;
      }
      replayUrl = responseData.url;
    }
    window.open(addLanguageToUrl(replayUrl), "_blank", "noopener,noreferrer");
  } catch (_) {
    showReplayToast(
      (window as any).getSpecificContent?.("gameReplayAvailableDuration") ?? "Replay is no longer available",
      false,
    );
  }
}

// ── Row rendering ─────────────────────────────────────────────────────────────

function addReplayRow(data: any, container: HTMLElement, type: string) {
  const { date, time } = formatReplayDate(data.endTime);

  const betDiv = document.createElement("div");
  if (data.isPFS) {
    const iconBase = __IS_BUILD__ ? "../common_v2/panel/images/" : "assets/panel/images/";
    betDiv.innerHTML = `<img height="50%" src="${iconBase}pfs_box.png" alt="">`;
  } else {
    betDiv.innerText = data.multiplier != null ? formatAmt(data.multiplier) : "";
  }

  const rWinDiv = document.createElement("div");
    if (data.isPFS && data.isFreeBet) {
    const amountDiv = document.createElement("p");
    const headinfDIv = document.createElement("p");
    if (data.betType == "bbpfs") {
      headinfDIv.innerText = "(GBB)";
    } else {
      headinfDIv.innerText = "(GFS)";
    }
    amountDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;

    rWinDiv.append(amountDiv, headinfDIv);
    rWinDiv.classList.add("gfsDiv");
  } else if (data.isPFS && !data.isFreeBet) {
    const amountDiv = document.createElement("div");
    const headinfDIv = document.createElement("div");
    if (data.betType == "bbpfs") {
      headinfDIv.innerText = "(GBB)";
    } else {
      headinfDIv.innerText = "(GFS)";
    }
    amountDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;

    rWinDiv.append(amountDiv, headinfDIv);
    rWinDiv.classList.add("gfsDiv");
  } else if (data.betType === "betF" || data.betType === "bb") {
    if (!data.winAmount && data.winAmount !== 0) {
      rWinDiv.innerText = "";
    } else {
      rWinDiv.innerText = `${formatAmt(data.winAmount)} (bonus)`;
    }
    rWinDiv.classList.add("contentBonus");
  } else {
    rWinDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;
  }

  const replayActionsDiv = document.createElement("div");
  if (data.isReplayAllowed === true || type === "rh") {
    replayActionsDiv.classList.add("r-replay-actions");
    const template = document.getElementById("r-replay-template");
    if (template) {
      template.querySelectorAll<HTMLImageElement>("img").forEach((icon) => {
        const clonedIcon = icon.cloneNode(true) as HTMLImageElement;
        clonedIcon.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          const action = clonedIcon.getAttribute("data-action");
          if (action === "share") {
            replayHandleShareClick(data);
          } else if (action === "replay") {
            replayHandleReplayClick(data);
          }
        };
        replayActionsDiv.appendChild(clonedIcon);
      });
    }
  } else {
    replayActionsDiv.innerText = data.roundId ?? "";
  }

  betDiv.classList.add("text-center", "r-tableContent");
  rWinDiv.classList.add("text-center", "r-tableContent");
  replayActionsDiv.classList.add("text-center", "r-tableContent");

  const dateDiv = document.createElement("div");
  dateDiv.classList.add("r-tableContent", "break-all");
  const gameNameEl = document.createElement("div");
  gameNameEl.innerText = data.gameName ?? data.gameAlias ?? "";
  const gameDateEl = document.createElement("div");
  gameDateEl.innerText = date;
  const gameTimeEl = document.createElement("div");
  gameTimeEl.innerText = time;
  const roundIdEl = document.createElement("div");
  roundIdEl.innerText = data.roundId ?? "";
  roundIdEl.classList.add("r-game-id");
  dateDiv.append(gameNameEl, gameDateEl, gameTimeEl, roundIdEl);

  container.append(dateDiv, betDiv, rWinDiv, replayActionsDiv);
}

// ── Data fetch ────────────────────────────────────────────────────────────────

function initReplayFetch() {
  const MAX_PAGE = 5;
  const state = { type: "lwr", page: 1, loading: false };

  async function fetchPage(type: string, pageNo: number, gameType: string = "sg"): Promise<any> {
    const url = (window as any).getHistoryURL?.() || "";
    const token = (window as any).getToken?.() || "";
    const apiUrl = `${url}?type=${type}&pageSize=20&pageNo=${pageNo}&sortDirection=-1&gameType=${gameType}`;
    const resp = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) throw new Error("Replay fetch failed: " + resp.status);
    return resp.json();
  }

  (window as any).fetchReplayData = async function (
    _event: any,
    type: string,
    _hash: string,
    pageNo: number,
    isInitial: boolean,
    gameType: string = "sg",
  ) {
    if (state.loading) return;
    if (pageNo > MAX_PAGE) return;

    const container = document.getElementById("r-historyTable_Container");
    const spinner = document.getElementById("r-spinner-Wrapper");
    const wrapper = document.getElementById("r-replayTables_Wrapper");
    if (!container || !wrapper) return;

    // Clear scroll handler immediately so stale events don't re-trigger while fetching
    wrapper.onscroll = null;

    state.type = type;
    state.page = pageNo;
    state.loading = true;

    if (spinner) spinner.style.display = "block";
    if (isInitial) {
      container.style.visibility = "hidden";
      container.innerHTML = "";
    }

    try {
      const data = await fetchPage(type, pageNo, gameType);
      if (data?.data?.length) {
        if (isInitial) {
          const dateLabel = (window as any).getSpecificContent?.("date") ?? "DATE";
          const betLabel = (window as any).getSpecificContent?.("mutliplierText") ?? "MULTIPLIER";
          const winLabel = (window as any).getSpecificContent?.("win") ?? "WIN";
          const replayLabel = (window as any).getSpecificContent?.("replayTxt") ?? "REPLAY";
          const cc = !isCorPMode() ? ((window as any).getCurrencyCode?.() ?? "") : "";
          const ccPart = cc ? ` (${cc})` : "";
          container.innerHTML = `
            <div class="r-tableTitle">${dateLabel}</div>
            <div class="text-center r-tableTitle">${betLabel}</div>
            <div class="text-center r-tableTitle">${winLabel}${ccPart}</div>
            <div class="text-center r-tableTitle">${replayLabel}</div>`;
        }
        for (const row of data.data) {
          addReplayRow(row, container, type);
        }
        // Re-attach scroll handler only after data is appended
        wrapper.onscroll = () => {
          const { scrollTop, scrollHeight, clientHeight } = wrapper;
          if (Math.round(scrollTop + clientHeight) >= scrollHeight - 1 && !state.loading) {
            (window as any).fetchReplayData(null, state.type, "null", state.page + 1, false);
          }
        };
      } else if (isInitial) {
        const noDataMsg = (window as any).getSpecificContent?.("noHistory") ?? "";
        container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:2rem;">${noDataMsg}</div>`;
      }
    } catch (err) {
      console.error("[ReplayPanel] fetchReplayData error", err);
    } finally {
      state.loading = false;
      if (spinner) spinner.style.display = "none";
      if (isInitial) container.style.visibility = "visible";
      const root = document.documentElement;
      const w = document.getElementById("r-replayTables_Wrapper");
      if (w) root.style.setProperty("--scrollWidth", w.scrollHeight > w.clientHeight ? "min(1.3vmax, 13px)" : "0");
    }
  };
}

// ── Layout ────────────────────────────────────────────────────────────────────

const _R_FONT_SIZE_MAP: Record<string, { rHeadingText?: string; rDetailsSelectorBtn?: string }> = {
  th: { rHeadingText: "5.1vw", rDetailsSelectorBtn: "3.2vw" },
  zh: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  zh_hant: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  en: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  hi: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  bn: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  vi: { rHeadingText: "6vw", rDetailsSelectorBtn: "2.8vw" },
  id: { rHeadingText: "6vw", rDetailsSelectorBtn: "2.7vw" },
  ms: { rHeadingText: "6vw", rDetailsSelectorBtn: "3vw" },
  ko: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  ja: { rHeadingText: "6vw", rDetailsSelectorBtn: "3vw" },
  fil: { rHeadingText: "6vw", rDetailsSelectorBtn: "2.5vw" },
  tr: { rHeadingText: "6vw", rDetailsSelectorBtn: "3.2vw" },
  my: {
    rHeadingText: "6vw",
    rDetailsSelectorBtn: "2.5vw",
  },
};

function _updateReplayStyles() {
  const lang: string = (window as any).getGameLang?.() ?? "en";
  const { rHeadingText: headingFontSize = "", rDetailsSelectorBtn: btnFontSize = "" } = _R_FONT_SIZE_MAP[lang] ?? {};

  const headingEl = document.querySelector<HTMLElement>("#replayPanel .rHeadingText");
  if (headingFontSize && headingEl) headingEl.style.fontSize = headingFontSize;

  const btns = document.getElementsByClassName("r-detailsSelectorBtn");
  if (btnFontSize) {
    for (let i = 0; i < btns.length; i++) {
      (btns[i] as HTMLElement).style.fontSize = btnFontSize;
    }
  }

  const lang_ja = lang === "ja";
  const tableContainer = document.getElementById("r-historyTable_Container");
  if (lang_ja && tableContainer) {
    tableContainer.style.gridTemplateColumns = "auto 1fr 1fr 1.6fr auto";
  }

  const toggleBtn = document.getElementById("rToggleBtn");
  const toggleBtnDataCommon = toggleBtn?.querySelector("p")?.dataset?.common;
  const wrapper = document.getElementById("r-replayTables_Wrapper");
  if (toggleBtnDataCommon === "slotHistory" && wrapper) {
    wrapper.style.marginTop = "50px";
  }
}

function _resetReplayStyles() {
  const lang: string = (window as any).getGameLang?.() ?? "en";

  const headingEl = document.querySelector<HTMLElement>("#replayPanel .rHeadingText");
  if (headingEl) headingEl.style.fontSize = "";

  const btns = document.getElementsByClassName("r-detailsSelectorBtn");
  for (let i = 0; i < btns.length; i++) {
    (btns[i] as HTMLElement).style.fontSize = `var(--${lang}-txt-size)`;
  }

  const toggleBtn = document.getElementById("rToggleBtn");
  const toggleBtnDataCommon = toggleBtn?.querySelector("p")?.dataset?.common;
  const wrapper = document.getElementById("r-replayTables_Wrapper");
  if (toggleBtnDataCommon && wrapper) wrapper.style.marginTop = "";
}

export function applyReplayPanelLayout() {
  const replayPanel = document.getElementById("replayPanel");
  if (!replayPanel || !replayPanel.querySelector("#replayMain")) return;

  const isLand = window.innerWidth > window.innerHeight;
  const isDesktop = window.innerWidth >= 1024 ? true : (window as any)?.isDesktop ? (window as any).isDesktop() : false;

  replayPanel.setAttribute("isMobile", isDesktop ? "false" : "true");
  replayPanel.setAttribute("isLand", isLand ? "true" : "false");

  const rBalance = replayPanel.querySelector<HTMLElement>(".r-balance");
  const header = document.getElementById("replayHeader");
  const rClose = document.getElementById("r-close_btn");
  const rDropdown = document.getElementById("r-history-dropdown-wrapper");
  const detailsMain = document.getElementById("r-detailsMainContainer");
  const rBtnContainer = document.getElementById("r-detailsSelectorBtns_Container");
  const rRoot = document.documentElement;

  if (!rBalance || !header || !detailsMain) return;

  const moveBalanceToButtons = () => {
    if (
      (rBtnContainer && !rBtnContainer.parentElement?.contains(rBalance)) ||
      (rBtnContainer &&
        rBtnContainer.parentElement &&
        !rBtnContainer.previousElementSibling?.classList.contains("r-balance"))
    ) {
      if (rBtnContainer && !detailsMain.contains(rBalance)) {
        rBtnContainer.parentElement!.insertBefore(rBalance, rBtnContainer);
      }
    }
    rBalance.classList.add("r-balance-mobile");
  };

  const moveBalanceToHeader = () => {
    if (!header.contains(rBalance)) {
      header.insertBefore(rBalance, header.firstChild);
    }
    rBalance.classList.remove("r-balance-mobile");
  };

  const moveDropdownToHeader = () => {
    if (rDropdown && rClose && !header.contains(rDropdown)) {
      header.insertBefore(rDropdown, rClose);
    }
  };

  const moveDropdownToBalance = () => {
    if (!rDropdown) return;
    if (detailsMain.contains(rBalance)) {
      if (!detailsMain.contains(rDropdown)) rBalance.after(rDropdown);
    } else {
      detailsMain.insertBefore(rDropdown, rBtnContainer ? rBtnContainer.nextSibling : detailsMain.firstChild);
    }
  };

  if (isLand) {
    if (window.innerWidth < 960 && isDesktop) {
      moveBalanceToButtons();
      moveDropdownToBalance();
      _updateReplayStyles();
    } else {
      moveBalanceToHeader();
      moveDropdownToHeader();
      _resetReplayStyles();
    }
  } else {
    moveBalanceToButtons();
    moveDropdownToBalance();
    _updateReplayStyles();
  }

  const wrapper = document.getElementById("r-replayTables_Wrapper");
  if (wrapper) {
    const hasScroll = wrapper.scrollHeight > wrapper.clientHeight;
    rRoot.style.setProperty("--scrollWidth", hasScroll ? "min(1.3vmax, 13px)" : "0");
  }
}

// ── CSS ───────────────────────────────────────────────────────────────────────

function loadReplayCSS() {
  const base = __IS_BUILD__ ? "../common_v2/" : "assets/";
  const href = `${base}replay/replay.css`;
  if (!document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
}

// ── Modal handlers ───────────────────────────────────────────────────────────

function setupReplayModalHandlers() {
  setTimeout(() => {
    const overlay = document.getElementById("replayModalOverlay");
    const closeBtn = document.getElementById("closeReplayModalBtn");

    function closeModal() {
      const o = document.getElementById("replayModalOverlay");
      const loader = document.getElementById("r-loader");
      const iframe = document.getElementById("gameReplayIFrame") as HTMLIFrameElement | null;
      if (o) o.style.display = "none";
      if (loader) loader.style.display = "none";
      if (iframe) {
        iframe.style.display = "none";
        iframe.src = "";
      }
    }

    closeBtn?.addEventListener("click", closeModal);
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }, 100);
}

// ── Close button ──────────────────────────────────────────────────────────────

function setupReplayCloseButton() {
  setTimeout(() => {
    const btn = document.getElementById("r-close_btn");
    if (btn) {
      btn.onclick = () => {
        (window as any).playHistoryRulesSound?.();
        (window as any).replayPanelCloseBtnClicked?.();
      };
    }
  }, 100);
}

// ── Public API ────────────────────────────────────────────────────────────────

export function createReplayPanel() {
  const replayDiv = document.getElementById("replayPanel");
  if (!replayDiv) return;

  replayDiv.style.cssText =
    "display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 10000;";

  const replayPath = (window as any).getCommonReplayPath?.();
  if (!replayPath) {
    console.error("[ReplayPanel] getCommonReplayPath not available");
    replayDiv.style.display = "none";
    return;
  }

  loadReplayCSS();

  fetch(replayPath)
    .then((r) => r.text())
    .then((html) => {
      const base = __IS_BUILD__ ? "../common_v2/" : "assets/";
      const fixedHtml = html
        .replace(/src="\.\.\/common\/images\//g, `src="${base}panel/images/`)
        .replace(/href="\.\.\/common\/images\//g, `href="${base}panel/images/`)
        .replace(/src="\.\.\/common\//g, `src="${base}common/`)
        .replace(/href="\.\.\/common\//g, `href="${base}common/`);

      replayDiv.innerHTML = fixedHtml;

      (window as any).replayPanelCloseBtnClicked = () => {
        replayDiv.style.display = "none";
        (window as any).setExternalPageClosed?.();
      };

      setupReplayCloseButton();
      setupReplayModalHandlers();
      setupReplayDropdownHandlers();
      initReplayFetch();
      applyReplayPanelLayout();

      window.addEventListener("resize", applyReplayPanelLayout);
      window.addEventListener("orientationchange", () => setTimeout(applyReplayPanelLayout, 100));

      updateReplayBalance();
      loadReplayContent();
      (window as any).fetchReplayData?.(null, "lwr", "null", 1, true);
    })
    .catch((err) => {
      console.error("[ReplayPanel] Error loading replay.html:", err);
      replayDiv.innerHTML = '<div style="color:red;text-align:center;padding:2rem;">Error loading replay panel</div>';
    });
}

export function loadReplayPanel() {
  const replayDiv = document.getElementById("replayPanel");
  if (!replayDiv) return;

  if (!replayDiv.querySelector("#replayMain")) {
    createReplayPanel();
  } else {
    replayDiv.style.display = "block";
    resetReplayDropdown();
    updateReplayBalance();
    applyReplayPanelLayout();
    (window as any).fetchReplayData?.(null, "lwr", "null", 1, true);
  }
}

document.addEventListener("keydown", (event) => {
  const replayPanel = document.getElementById("replayPanel");
  if (replayPanel && replayPanel.style.display === "block") {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
    }
  }
});
