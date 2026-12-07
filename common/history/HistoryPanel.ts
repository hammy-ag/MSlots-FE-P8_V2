declare const __IS_BUILD__: boolean;

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatAmt(value: number): string {
  const fn = (window as any).getFormattedAmount ?? (window as any).formatCurrency;
  return fn ? fn(value) : String(value ?? 0);
}

function formatHistoryDate(utcDateStr: string): { date: string; time: string } {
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

// ── i18n content loader (mirrors historyContentLoader.ts) ──────────────────────

function loadHistoryContent() {
  // First pass: use in-memory content already loaded by PixiJS (commonContent.json)
  // This is synchronous and covers all history-specific keys.
  applyContentFallback();

  // Second pass: fetch commonContent.json from the locale path for language-specific overrides.
  const path = (window as any).getCommonRulePath?.();
  if (!path) return;

  fetch(path + "commonContent.json")
    .then((r) => r.json())
    .then((res: Record<string, string>) => {
      document.querySelectorAll<HTMLElement>(".common-rules[data-common]").forEach((el) => {
        const key = el.getAttribute("data-common")!;
        if (res[key]) el.innerHTML = res[key];
      });
    })
    .catch(() => {}); // first pass already applied
}

function applyContentFallback() {
  document.querySelectorAll<HTMLElement>(".common-rules[data-common]").forEach((el) => {
    const key = el.getAttribute("data-common")!;
    const content = (window as any).getSpecificContent?.(key);
    if (content) el.innerHTML = content;
  });
}

// ── Balance display ────────────────────────────────────────────────────────────

function isCorPMode(): boolean {
  const coincashMode = (window as any).getCoinCashMode?.();
  return [0, 1].includes(coincashMode);
}

export function updateHistoryBalance() {
  const el = document.getElementById("userBalance");
  if (!el) return;
  const balance = (window as any).getBalance?.() ?? 0;
  const currencyCode = !isCorPMode() && (window as any).getCurrencyCode ? (window as any).getCurrencyCode() : "";
  el.textContent = (currencyCode ? currencyCode + " " : "") + formatAmt(balance);
}

// ── Dropdown handlers (required by history.html inline onclick attributes) ──

function _closeDropdownOutside(e: Event) {
  const wrapper = document.getElementById("h-history-dropdown-wrapper");
  if (wrapper && !wrapper.contains(e.target as Node)) {
    wrapper.classList.remove("open");
    document.removeEventListener("click", _closeDropdownOutside);
  }
}

function setupHistoryDropdownHandlers() {
  (window as any).toggleHistoryDropdown = () => {
    const wrapper = document.getElementById("h-history-dropdown-wrapper");
    if (!wrapper) return;
    const isOpen = wrapper.classList.toggle("open");
    if (isOpen) {
      setTimeout(() => document.addEventListener("click", _closeDropdownOutside), 0);
    }
  };

  (window as any).selectHistoryDropdownItem = (el: HTMLElement) => {
    document.querySelectorAll(".h-dropdown-item").forEach((item) => item.classList.remove("active"));
    el.classList.add("active");

    const selectedLabel = document.getElementById("h-dropdown-selected");
    if (selectedLabel) {
      selectedLabel.innerHTML = "";
      el.querySelectorAll<HTMLElement>("span.common-rules").forEach((span) => {
        selectedLabel.appendChild(span.cloneNode(true));
      });
    }

    const wrapper = document.getElementById("h-history-dropdown-wrapper");
    if (wrapper) wrapper.classList.remove("open");
    document.removeEventListener("click", _closeDropdownOutside);

    const type = el.getAttribute("data-type") || "bh";
    (window as any).fetchHistoryData?.(type, 1, true);
  };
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

async function historyReplayFetch(roundId: string): Promise<any> {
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

function showToast(message: string, isSuccess: boolean = true): void {
  const existing = document.getElementById("h-share-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "h-share-toast";
  toast.className = `h-toast ${isSuccess ? "h-toast-success" : "h-toast-error"}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add("h-toast-show"), 10);
  setTimeout(() => {
    toast.classList.remove("h-toast-show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

async function historyHandleShareClick(data: any): Promise<void> {
  const getClipboardText = async (): Promise<string> => {
    let url: string = data?.replayUrl;
    if (!url) {
      const responseData = await historyReplayFetch(data.roundId);
      if (!responseData?.url) {
        showToast((window as any).getSpecificContent?.("replayShareLinkNotAvailable") ?? "Link not available", false);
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
    showToast((window as any).getSpecificContent?.("replayLinkCopied") ?? "Link copied!", true);
  } catch (error: any) {
    if (error?.message === "replayShareLinkNotAvailable") return;
    showToast(
      ((window as any).getSpecificContent?.("failedToShareReplay") ?? "Failed to share replay") +
        " " +
        (error?.message ?? ""),
      false,
    );
  }
}

async function historyHandleReplayClick(data: any): Promise<void> {
  try {
    let replayUrl: string = data.replayUrl;
    if (!replayUrl) {
      const responseData = await historyReplayFetch(data.roundId);
      if (!responseData?.url) {
        showToast((window as any).getSpecificContent?.("replayNotAvailable") ?? "Replay not available", false);
        return;
      }
      replayUrl = responseData.url;
    }
    window.open(addLanguageToUrl(replayUrl), "_blank", "noopener,noreferrer");
  } catch (_) {
    showToast(
      (window as any).getSpecificContent?.("gameReplayAvailableDuration") ?? "Replay is no longer available",
      false,
    );
  }
}

// ── Row rendering for h-historyTable_Container ─────────────────────────────────

function openFullHistory(token: string, lang: string, data: any) {
  const isTableOrArcade = ["tg", "ag"].includes(data.gameType);
  const roundId = isTableOrArcade ? data.tableRoundId : data.roundId;

  const iframeUrl =
    (window as any).getHistoryPageURL() + `?token=${token}&roundId=${roundId}&locale=${lang}&gameType=${data.gameType}`;

  const modalOverlay = document.getElementById("modalOverlay");
  const historyLoader = document.getElementById("historyLoader");
  const iframe = document.getElementById("gameHistoryIFrame") as HTMLIFrameElement | null;

  if (modalOverlay) modalOverlay.style.display = "flex";
  if (historyLoader) historyLoader.style.display = "block";
  if (iframe) {
    iframe.style.display = "none";
    iframe.src = iframeUrl;
    iframe.onload = () => {
      if (historyLoader) historyLoader.style.display = "none";
      iframe.style.display = "block";
    };
  }
}

function addHistoryRow(data: any, container: HTMLElement) {
  const { date, time } = formatHistoryDate(data.endTime);

  const token: string = (window as any).getToken?.() ?? "";
  const lang: string = (window as any).getGameLang?.() ?? "";
  const handleClick = () => openFullHistory(token, lang, data);

  const dateDiv = document.createElement("div");
  dateDiv.classList.add("h-tableContent", "break-all");
  dateDiv.style.cursor = "pointer";
  dateDiv.onclick = handleClick;
  const gameNameEl = document.createElement("div");
  gameNameEl.innerText = data.gameName ?? data.gameAlias ?? "";
  const gameDateEl = document.createElement("div");
  gameDateEl.innerText = date;
  const gameTimeEl = document.createElement("div");
  gameTimeEl.innerText = time;
  const roundIdEl = document.createElement("div");
  const isTableOrArcade = ["tg", "ag"].includes(data.gameType);
  roundIdEl.innerText = (isTableOrArcade ? data.tableRoundId : data.roundId) ?? "";
  roundIdEl.classList.add("h-game-id");
  dateDiv.append(gameNameEl, gameDateEl, gameTimeEl, roundIdEl);

  const betDiv = document.createElement("div");
  betDiv.classList.add("text-center", "h-tableContent");
  betDiv.style.cursor = "pointer";
  betDiv.onclick = handleClick;
  if (data.isPFS) {
    const iconBase = __IS_BUILD__ ? "../common_v2/panel/images/" : "assets/panel/images/";
    betDiv.innerHTML = `<img height="50%" src="${iconBase}pfs_box.png" alt="">`;
  } else {
    betDiv.innerText = data.betAmount != null ? formatAmt(data.betAmount) : "";
  }

  const winDiv = document.createElement("div");
  winDiv.classList.add("text-center", "h-tableContent");
  winDiv.style.cursor = "pointer";
  winDiv.onclick = handleClick;

  if (data.isPFS && data.isFreeBet) {
    const amountDiv = document.createElement("p");
    const headinfDIv = document.createElement("p");
    if (data.betType == "bbpfs") {
      headinfDIv.innerText = "(GBB)";
    } else {
      headinfDIv.innerText = "(GFS)";
    }
    amountDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;

    winDiv.append(amountDiv, headinfDIv);
    winDiv.classList.add("gfsDiv");
  } else if (data.isPFS && !data.isFreeBet) {
    const amountDiv = document.createElement("div");
    const headinfDIv = document.createElement("div");
    if (data.betType == "bbpfs") {
      headinfDIv.innerText = "(GBB)";
    } else {
      headinfDIv.innerText = "(GFS)";
    }
    amountDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;

    winDiv.append(amountDiv, headinfDIv);
    winDiv.classList.add("gfsDiv");
  } else if (data.betType === "betF" || data.betType === "bb") {
    if (!data.winAmount && data.winAmount !== 0) {
      winDiv.innerText = "";
    } else {
      winDiv.innerText = `${formatAmt(data.winAmount)} (bonus)`;
    }
    winDiv.classList.add("contentBonus");
  } else {
    winDiv.innerText = `${!data.winAmount && data.winAmount !== 0 ? "" : formatAmt(data.winAmount)}`;
  }

  if (data.isReplayAllowed === true) {
    const hReplayDiv = document.createElement("div");
    hReplayDiv.classList.add("h-replay-actions");
    const template = document.getElementById("h-replay-template");
    if (template) {
      template.querySelectorAll<HTMLImageElement>("img").forEach((icon) => {
        const clonedIcon = icon.cloneNode(true) as HTMLImageElement;
        clonedIcon.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          const action = clonedIcon.getAttribute("data-action");
          if (action === "share") {
            historyHandleShareClick(data);
          } else if (action === "replay") {
            historyHandleReplayClick(data);
          }
        };
        hReplayDiv.appendChild(clonedIcon);
      });
    }
    winDiv.appendChild(hReplayDiv);
  }

  container.append(dateDiv, betDiv, winDiv);
}

// ── Layout: sets isMobile/isLand attributes and moves DOM elements ─────────────
// Mirrors updateHistoryPanelLayout from panelControllerV3.ts

export function applyHistoryPanelLayout() {
  const historyPanel = document.getElementById("historyPanel");
  if (!historyPanel || !historyPanel.querySelector("#historyMain")) return; // not yet loaded

  const isLand = window.innerWidth > window.innerHeight;
  const isDesktop = window.innerWidth >= 1024 ? true : (window as any)?.isDesktop ? (window as any).isDesktop() : false;
  historyPanel.setAttribute("isMobile", isDesktop ? "false" : "true");
  historyPanel.setAttribute("isLand", isLand ? "true" : "false");

  const hBalance = historyPanel.querySelector<HTMLElement>(".h-balance");
  const header = document.getElementById("historyHeader");
  const hClose = document.getElementById("h-close_btn");
  const hDropdown = document.getElementById("h-history-dropdown-wrapper");
  const detailsMain = document.getElementById("h-detailsMainContainer");
  const hBtnContainer = document.getElementById("h-detailsSelectorBtns_Container");
  const hRoot = document.documentElement;

  if (!hBalance || !header || !detailsMain) return;

  const moveBalanceToButtons = () => {
    if (
      (hBtnContainer && !hBtnContainer.parentElement?.contains(hBalance)) ||
      (hBtnContainer &&
        hBtnContainer.parentElement &&
        !hBtnContainer.previousElementSibling?.classList.contains("h-balance"))
    ) {
      if (hBtnContainer && !detailsMain.contains(hBalance)) {
        hBtnContainer.parentElement!.insertBefore(hBalance, hBtnContainer);
      }
    }
    hBalance.classList.add("h-balance-mobile");
  };

  const moveBalanceToHeader = () => {
    if (!header.contains(hBalance)) {
      header.insertBefore(hBalance, header.firstChild);
    }
    hBalance.classList.remove("h-balance-mobile");
  };

  const moveDropdownToHeader = () => {
    if (hDropdown && hClose && !header.contains(hDropdown)) {
      header.insertBefore(hDropdown, hClose);
    }
  };

  const moveDropdownToBalance = () => {
    if (!hDropdown) return;
    if (detailsMain.contains(hBalance)) {
      if (!detailsMain.contains(hDropdown)) hBalance.after(hDropdown);
    } else {
      detailsMain.insertBefore(hDropdown, hBtnContainer ? hBtnContainer.nextSibling : detailsMain.firstChild);
    }
  };

  if (isLand) {
    if (window.innerWidth < 960 && isDesktop) {
      moveBalanceToButtons();
      moveDropdownToBalance();
      _updateHistoryStyles();
    } else {
      moveBalanceToHeader();
      moveDropdownToHeader();
      _resetHistoryStyles();
    }
  } else {
    moveBalanceToButtons();
    moveDropdownToBalance();
    _updateHistoryStyles();
  }

  const wrapper = document.getElementById("h-historyTables_Wrapper");
  if (wrapper) {
    const hasScroll = wrapper.scrollHeight > wrapper.clientHeight;
    hRoot.style.setProperty("--scrollWidth", hasScroll ? "min(1.3vmax, 13px)" : "0");
  }
}

// ── CSS ───────────────────────────────────────────────────────────────────────

function loadHistoryCSS() {
  const base = __IS_BUILD__ ? "../common_v2/" : "assets/";
  const href = `${base}history/history.css`;
  if (!document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
}

const _HISTORY_FONT_SIZE_MAP: Record<string, { headingText?: string; hDetailsSelectorBtn?: string }> = {
  th: { headingText: "5.1vw", hDetailsSelectorBtn: "3.2vw" },
  zh: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  zh_hant: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  en: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  hi: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  bn: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  vi: { headingText: "6vw", hDetailsSelectorBtn: "2.8vw" },
  id: { headingText: "6vw", hDetailsSelectorBtn: "2.7vw" },
  ms: { headingText: "6vw", hDetailsSelectorBtn: "3vw" },
  ko: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  ja: { headingText: "6vw", hDetailsSelectorBtn: "3vw" },
  fil: { headingText: "6vw", hDetailsSelectorBtn: "2.5vw" },
  tr: { headingText: "6vw", hDetailsSelectorBtn: "3.2vw" },
  my: {
    headingText: "6vw",
    hDetailsSelectorBtn: "2.5vw",
  },
};

function _updateHistoryStyles() {
  const lang: string = (window as any).getGameLang?.() ?? "en";
  const { headingText: headingFontSize = "", hDetailsSelectorBtn: btnFontSize = "" } =
    _HISTORY_FONT_SIZE_MAP[lang] ?? {};

  const headingEl = document.querySelector<HTMLElement>("#historyPanel .headingText");
  if (headingFontSize && headingEl) headingEl.style.fontSize = headingFontSize;

  const btns = document.getElementsByClassName("h-detailsSelectorBtn");
  if (btnFontSize) {
    for (let i = 0; i < btns.length; i++) {
      (btns[i] as HTMLElement).style.fontSize = btnFontSize;
    }
  }

  const toggleBtn = document.getElementById("toggleBtn");
  const toggleBtnDataCommon = toggleBtn?.querySelector("p")?.dataset?.common;
  const wrapper = document.getElementById("h-historyTables_Wrapper");
  if (toggleBtnDataCommon === "slotHistory" && wrapper) {
    wrapper.style.marginTop = "50px";
  }

  if (lang === "ja") {
    const tableContainer = document.getElementById("h-historyTable_Container");
    if (tableContainer) tableContainer.style.gridTemplateColumns = "auto 1fr 1fr 1.6fr auto";
  }
}

function _resetHistoryStyles() {
  const lang: string = (window as any).getGameLang?.() ?? "en";

  const headingEl = document.querySelector<HTMLElement>("#historyPanel .headingText");
  if (headingEl) headingEl.style.fontSize = "";

  const btns = document.getElementsByClassName("h-detailsSelectorBtn");
  for (let i = 0; i < btns.length; i++) {
    (btns[i] as HTMLElement).style.fontSize = `var(--${lang}-txt-size)`;
  }

  const toggleBtn = document.getElementById("toggleBtn");
  const toggleBtnDataCommon = toggleBtn?.querySelector("p")?.dataset?.common;
  const wrapper = document.getElementById("h-historyTables_Wrapper");
  if (toggleBtnDataCommon && wrapper) wrapper.style.marginTop = "";
}

// ── Modal close handler (for the detail-view modal in history.html) ─────────

function setupHistoryModalHandlers() {
  setTimeout(() => {
    const modalOverlay = document.getElementById("modalOverlay");
    const closeModalBtn = document.getElementById("closeModalBtn");

    function closeModal() {
      const overlay = document.getElementById("modalOverlay");
      const loader = document.getElementById("historyLoader");
      const iframe = document.getElementById("gameHistoryIFrame") as HTMLIFrameElement | null;
      if (overlay) overlay.style.display = "none";
      if (loader) loader.style.display = "none";
      if (iframe) {
        iframe.style.display = "none";
        iframe.src = "";
      }
    }

    closeModalBtn?.addEventListener("click", closeModal);
    modalOverlay?.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }, 100);
}

// ── History fetch ──────────────────────────────────────────────────────────────

export function initHistoryFetch() {
  setupHistoryFetch();
}

function setupHistoryFetch() {
  const MAX_PAGE = 10;
  const state = { type: "bh", page: 1, loading: false };
  async function fetchPage(type: string, pageNo: number): Promise<any> {
    const url = (window as any).getHistoryURL?.() || "";
    const token = (window as any).getToken?.() || "";
    const apiUrl = `${url}?type=${type}&pageSize=20&pageNo=${pageNo}&sortDirection=-1&gameType=sg`;
    const resp = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) throw new Error("History fetch failed: " + resp.status);
    return resp.json();
  }

  async function rewardsFetch(pageNo: number): Promise<any> {
    const baseUrl = (window as any).getBaseURL?.() || "";
    const jackpotHistoryAPIURL = (window as any).getJackpotHistoryAPIURL?.() || "";
    const token = (window as any).getToken?.() || "";
    const url = `${baseUrl}${jackpotHistoryAPIURL}?pageNo=${pageNo}&pageSize=20`;
    const resp = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) throw new Error("Rewards fetch failed: " + resp.status);
    return resp.json();
  }

  function addRewardsContentRow(item: any, container: HTMLElement) {
    const { date, time } = formatHistoryDate(item.closingAt);

    const dateDiv = document.createElement("div");
    dateDiv.classList.add("h-tableContent", "break-all");
    const gameDateEl = document.createElement("div");
    gameDateEl.innerText = date;
    const gameTimeEl = document.createElement("div");
    gameTimeEl.innerText = time;
    dateDiv.append(gameDateEl, gameTimeEl);

    const typeDiv = document.createElement("div");
    typeDiv.classList.add("text-center", "h-tableContent");
    if (item.type === "jackpot") {
      const iconBase = __IS_BUILD__ ? "../common_v2/panel/images/" : "assets/panel/images/";
      typeDiv.innerHTML = `<img src="${iconBase}reward-packet.png" alt="Reward" class="h-reward-packet-icon"/>`;
    }

    const amountDiv = document.createElement("div");
    amountDiv.classList.add("text-center", "h-tableContent");
    amountDiv.innerText = item.amount != null ? formatAmt(item.amount) : "";

    container.append(dateDiv, typeDiv, amountDiv);
  }

  (window as any).fetchHistoryData = async function (type: string, pageNo: number, isInitial: boolean) {
    if (state.loading) return;
    if (pageNo > MAX_PAGE) return;

    const container = document.getElementById("h-historyTable_Container");
    const spinner = document.getElementById("h-spinner-Wrapper");
    const wrapper = document.getElementById("h-historyTables_Wrapper");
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
      if (type === "rw") {
        const data = await rewardsFetch(pageNo);
        if (data?.data?.length) {
          if (isInitial) {
            container.className = container.className.replace(/\b(four-col-layout|two-col-layout)\b/g, "");
            container.classList.add("four-col-layout");
            const dateLabel = (window as any).getSpecificContent?.("date") ?? "DATE";
            const typeLabel = (window as any).getSpecificContent?.("type") ?? "TYPE";
            const cc = !isCorPMode() ? ((window as any).getCurrencyCode?.() ?? "") : "";
            const ccPart = cc ? ` (${cc})` : "";
            const amountLabel = ((window as any).getSpecificContent?.("amount") ?? "AMOUNT") + ccPart;
            container.innerHTML = `
              <div class="h-tableTitle fixed">${dateLabel}</div>
              <div class="text-center h-tableTitle fixed">${typeLabel}</div>
              <div class="text-center h-tableTitle fixed">${amountLabel}</div>`;
          }
          for (const row of data.data) {
            addRewardsContentRow(row, container);
          }
          wrapper.onscroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = wrapper;
            if (Math.round(scrollTop + clientHeight) >= scrollHeight - 1 && !state.loading) {
              (window as any).fetchHistoryData(state.type, state.page + 1, false);
            }
          };
        }
      } else {
        const data = await fetchPage(type, pageNo);
        if (data?.data?.length) {
          if (isInitial) {
            container.className = container.className.replace(/\b(four-col-layout|two-col-layout)\b/g, "");
            container.classList.add("four-col-layout");
            const dateLabel = (window as any).getSpecificContent?.("date") ?? "DATE";
            const betLabel = (window as any).getSpecificContent?.("bet") ?? "BET";
            const winLabel = (window as any).getSpecificContent?.("win") ?? "WIN";
            const cc = !isCorPMode() ? ((window as any).getCurrencyCode?.() ?? "") : "";
            const ccPart = cc ? ` (${cc})` : "";
            container.innerHTML = `
              <div class="h-tableTitle fixed">${dateLabel}</div>
              <div class="text-center h-tableTitle fixed">${betLabel}${ccPart}</div>
              <div class="text-center h-tableTitle fixed">${winLabel}${ccPart}</div>`;
          }
          for (const row of data.data) {
            addHistoryRow(row, container);
          }
          wrapper.onscroll = () => {
            const { scrollTop, scrollHeight, clientHeight } = wrapper;
            if (Math.round(scrollTop + clientHeight) >= scrollHeight - 1 && !state.loading) {
              (window as any).fetchHistoryData(state.type, state.page + 1, false);
            }
          };
        }
      }
      const root = document.documentElement;
      root.style.setProperty("--scrollWidth", wrapper.scrollHeight > wrapper.clientHeight ? "min(1.3vmax, 13px)" : "0");
    } catch (err) {
      console.error("History fetch error:", err);
    } finally {
      state.loading = false;
      if (spinner) spinner.style.display = "none";
      container.style.visibility = "";
    }
  };
}

// ── Public API ─────────────────────────────────────────────────────────────────

export function createHistoryPanel() {
  const historyDiv = document.getElementById("historyPanel");
  if (!historyDiv) return;

  historyDiv.style.cssText =
    "display: block; position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 10000;";

  const historyPath = (window as any).getCommonHistoryPath?.();
  if (!historyPath) {
    console.error("[HistoryPanel] getCommonHistoryPath not available");
    historyDiv.style.display = "none";
    return;
  }

  loadHistoryCSS();

  fetch(historyPath)
    .then((r) => r.text())
    .then((html) => {
      // Fix image paths: history.html uses ../common/images/ which won't
      // resolve correctly when the HTML is injected into the main document.
      const base = __IS_BUILD__ ? "../common_v2/" : "assets/";
      const fixedHtml = html
        // history.html uses ../common/images/ — remap to panel/images/ where the files actually live
        .replace(/src="\.\.\/common\/images\//g, `src="${base}panel/images/`)
        .replace(/href="\.\.\/common\/images\//g, `href="${base}panel/images/`)
        // any other ../common/ references (e.g. arrow-down.png etc.) → common assets path
        .replace(/src="\.\.\/common\//g, `src="${base}common/`)
        .replace(/href="\.\.\/common\//g, `href="${base}common/`);

      historyDiv.innerHTML = fixedHtml;

      (window as any).historyPanelCloseBtnClicked = () => {
        historyDiv.style.display = "none";
        (window as any).setExternalPageClosed?.();
      };

      setupHistoryCloseButton();
      setupHistoryModalHandlers();
      setupHistoryDropdownHandlers();
      initHistoryFetch();
      applyHistoryPanelLayout();

      // keep layout in sync when orientation/size changes
      window.addEventListener("resize", applyHistoryPanelLayout);
      window.addEventListener("orientationchange", () => setTimeout(applyHistoryPanelLayout, 100));

      updateHistoryBalance();
      loadHistoryContent();
      (window as any).fetchHistoryData?.("bh", 1, true);
    })
    .catch((err) => {
      console.error("Error loading history.html:", err);
      historyDiv.innerHTML = '<div class="panel-loading" style="color:red;">Error loading history</div>';
    });
}

export function resetHistoryDropdown() {
  const wrapper = document.getElementById("h-history-dropdown-wrapper");
  if (wrapper) wrapper.classList.remove("open");

  const items = document.querySelectorAll(".h-dropdown-item");
  items.forEach((item) => item.classList.remove("active"));
  const defaultItem =
    (document.querySelector('.h-dropdown-item[data-type="bh"]') as HTMLElement | null) ??
    (items[0] as HTMLElement | null);
  if (defaultItem) {
    defaultItem.classList.add("active");
    const selectedLabel = document.getElementById("h-dropdown-selected");
    if (selectedLabel) {
      selectedLabel.innerHTML = "";
      defaultItem.querySelectorAll("span.common-rules").forEach((span) => {
        selectedLabel.appendChild(span.cloneNode(true));
      });
    }
  }
}

export function scrollTableToTop() {
  const wrapper = document.getElementById("h-historyTables_Wrapper");
  if (wrapper) wrapper.scrollTop = 0;
}

function setupHistoryCloseButton() {
  setTimeout(() => {
    const btn = document.getElementById("h-close_btn");
    if (btn) {
      btn.onclick = () => {
        (window as any).playHistoryRulesSound?.();
        (window as any).historyPanelCloseBtnClicked?.();
      };
    }
  }, 100);
}

// ── Standalone load (mirrors loadReplayPanel in ReplayPanel.ts) ───────────────

export function loadHistoryPanel() {
  const historyDiv = document.getElementById("historyPanel");
  if (!historyDiv) return;

  if (!historyDiv.querySelector("#historyMain")) {
    createHistoryPanel();
  } else {
    historyDiv.style.display = "block";
    resetHistoryDropdown();
    updateHistoryBalance();
    applyHistoryPanelLayout();
    (window as any).updateFooterIcons?.("history");
    (window as any).fetchHistoryData?.("bh", 1, true);
  }
}

document.addEventListener("keydown", (event) => {
  const historyPanel = document.getElementById("historyPanel");
  if (historyPanel && historyPanel.style.display === "block") {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
    }
  }
});

// Make loadHistoryPanel available on window so footer tabs in gamerules.html
// can switch to history via switchTab("history") → window.loadHistoryPanel?.()
(window as any).loadHistoryPanel = loadHistoryPanel;
