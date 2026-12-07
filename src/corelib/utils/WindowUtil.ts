import { appModel } from '@core/models/services/AppModelService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { Util } from '@core/utils/UtilService';
import { SoundFactory } from '@core/sound/SoundServiceProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';

declare const __GAME_ID__: string;
declare const __IS_BUILD__: boolean;
const GAME_PATH_PREFIX = `/src/slots/${__GAME_ID__}/`;
const COMMON_BASE = import.meta.env.PROD ? '../common_v2/' : 'assets/';
const GAME_BASE = import.meta.env.PROD ? '.' : '';

declare global {
  interface Window {
    getHistoryPageURL: () => string;
    getMaxPayout: () => string;
    getMaxBBPayout: () => string;
    getGameInitData: () => any;
    getGameVersion: () => string;
    getToken: () => string;
    getExternalHistoryURL: () => string;
    getHistoryURL: () => string;
    getBalance: () => number;
    getSpecificContent: (str: string) => string;
    setCheatValue: (cheat: any) => void;
    formatCurrency: (value: number) => string;
    getIsSoundOn: () => boolean;
    playHistoryRulesSound: () => void;
    getCommonRulePath: () => string;
    getCommonHistoryPath: () => string;
    getCommonReplayPath: () => string;
    getRulesPath: () => string;
    getGameLang: () => string;
    getCommonAssetPath: () => string;
    getGameRulesPath: () => string;
    getCheatPath: () => string;
    setExternalPageClosed: () => void;
    getPaytableSymbols: () => string[];
    getGameInfoBaseUrl: () => string;
    getGameName: () => string;
    getGameProps: () => { minBet: number; maxBet: number; rtp?: number; betsArray: number[] };
    getCurrencySymbol: (currencyCode: string) => string;
    getPlayerInfo: () => any;
    getGameAndCoreVersion: () => string;
    sidePanelContentUrl: () => string;
    sidePanelAPIURL: () => string;
    getActiveTournamentsAPIURL: () => string;
    serverNotificationAPIURL: () => string;
    getDayLeaderBoardAPIURL: () => string;
    getEmbedSidebarVersion: () => string;
    getCurrencyCode: () => string;
    getCoinCashMode: () => number;
    getJackpotHistoryAPIURL: () => string;
    getBaseURL: () => string;
    isDesktop: () => boolean;
    isLandscape: () => boolean;
    airdropInfoAPIURL: () => string;
    footballMatchAPIURL: () => string;
    getHistoryReplayURL: () => string;
  }
}

export class WindowUtil {
  initWindowFunctions() {
    const getData = () => appModel.getGameInitData();
    window.getHistoryPageURL = () => GameProxy.config?.historyURL;
    window.formatCurrency = (value) => Util.formatCurrency(value, true);
    window.getBalance = () => appModel.getBalance();
    window.getToken = () => appModel.getToken();
    window.getExternalHistoryURL = () => GameProxy.config?.externalHistoryAPIURL;
    window.getHistoryURL = () => GameProxy.config?.historyAPIURL;
    window.getJackpotHistoryAPIURL = () => GameProxy.config?.jackpotHistoryAPIURL;
    window.getBaseURL = () => GameProxy.config?.baseURL;
    window.getSpecificContent = (str) => Util.getContent(str);
    window.setCheatValue = (cheat) => {
      GameProxy.config.cheatObject = cheat;
    };
    window.getMaxPayout = () => Util.formatCurrency(getData()?.playerInfo?.maxPayout);
    window.getMaxBBPayout = () => Util.formatCurrency(getData()?.playerInfo?.bbMaxWin);
    window.getGameInitData = getData;
    window.getGameVersion = () => getData()?.version;
    window.getIsSoundOn = () => {
      return SoundFactory.sfxState;
    };
    window.playHistoryRulesSound = function () {
      if (window.getIsSoundOn()) {
        EventHandler.dispatchEvent(SlotEvents.PLAY_HISTORY_AND_RULES_BTN_SOUND);
      }
    };
    window.getCurrencyCode = () => appModel.currency ?? "";
    window.getCommonRulePath = () => `${COMMON_BASE}locale/${appModel.language}/`;
    window.getCommonHistoryPath = () => `${COMMON_BASE}history/history.html`;
    window.getCommonReplayPath = () => `${COMMON_BASE}replay/replay.html`;
    window.getGameLang = () => appModel.language || 'en';
    window.getCommonAssetPath = window.getCommonAssetPath ?? (() => 'assets/common/');
    window.getGameRulesPath = () => `${COMMON_BASE}rules/rules.html`;
    window.getCheatPath = () => `${GAME_BASE}/gameassets/panel/cheat.json`;
    window.getCoinCashMode = () => appModel.getCoinCashMode();

    window.setExternalPageClosed = () => {
      GameProxy.config.exterPageOpened = false;
    };

    window.getPaytableSymbols = () => {
      const gameData = window.getGameInitData();
      const paytable = gameData?.gameInfo?.paytable;

      if (!paytable) return [];

      return Object.keys(paytable).filter((key) => {
        if (key === "SC" || key === "WD") {
          const symbolData = paytable[key];
          return symbolData && Object.values(symbolData).some((value) => Number(value) > 0);
        }
        return true;
      });
    };

    window.getGameInfoBaseUrl = () => GameProxy.config?.gameInfoBaseURL ?? "https://games.microslot.co/";

    window.getGameName = () => GameProxy.config?.gameId ?? "";

    window.getGameProps = () => {
      const info = appModel.gameInfo;
      const betsArray: number[] = info?.betsArray ?? [];
      const creditValue: number = info?.creditValue ?? 1;
      return {
        minBet: info?.minBet ?? 0,
        maxBet: info?.maxBet ?? 0,
        rtp: info?.rtp,
        betsArray,
        creditValue,
      };
    };

    window.airdropInfoAPIURL = function () {
      return GameProxy.config?.baseURL + GameProxy.config?.airdropInfoAPIURL;
    };

    window.footballMatchAPIURL = function () {
      return GameProxy.config?.baseURL + GameProxy.config?.footballMatchAPIURL;
    }

    window.getCurrencySymbol = (currencyCode: string): string => {
      try {
        const lang = appModel.language === "zh_hant" ? "zh-Hant" : (appModel.language ?? "en");
        const parts = new Intl.NumberFormat(lang, {
          style: "currency",
          currencyDisplay: "narrowSymbol",
          currency: currencyCode,
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).formatToParts(0);
        return parts.find((p) => p.type === "currency")?.value ?? currencyCode;
      } catch {
        return currencyCode;
      }
    };

    window.getPlayerInfo = () => appModel.playerInfo ?? {};

    window.getGameAndCoreVersion = () => {
      const fromApi = getData()?.version;
      if (fromApi) return fromApi;
      const core = GameProxy.config?.coreVersion ?? "0";
      const game = GameProxy.config?.gameVersion ?? "0";
      return `C-${core}:G-${game}`;
    };

    window.sidePanelContentUrl = () => GameProxy.config?.sidePanelContentURL ?? "";

    window.sidePanelAPIURL = () => (GameProxy.config?.baseURL ?? "") + (GameProxy.config?.sidePanelAPIURL ?? "");

    window.getActiveTournamentsAPIURL = () =>
      (GameProxy.config?.baseURL ?? "") + (GameProxy.config?.getActiveTournamentsAPIURL ?? "");

    window.serverNotificationAPIURL = () => {
      const base = GameProxy.config?.baseURL ?? "";
      const path = GameProxy.config?.serverNotificationAPIURL ?? "";
      const playerId = appModel.playerInfo?.externalPlayerId ?? "";
      return `${base}${path}/${playerId}`;
    };

    window.getDayLeaderBoardAPIURL = () =>
      (GameProxy.config?.baseURL ?? "") + (GameProxy.config?.getDayLeaderBoardAPIURL ?? "");

    window.getEmbedSidebarVersion = () => GameProxy.config?.embedSidebarVersion ?? '1.0';

    window.isDesktop = () => DeviceProxy.isDesktop();
    window.isLandscape = () => DeviceProxy.config.isLandscape();
    window.getHistoryReplayURL = () => (GameProxy.config?.baseURL ?? "") + (GameProxy.config?.historyReplayAPIURL ?? "");
  }
}
