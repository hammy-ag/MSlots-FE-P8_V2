import { Application, Assets, Container, Filter, loadTextures, Renderer, Sprite, TextureSource } from "pixi.js";
import { WindowUtil } from "@core/utils/WindowUtil";
import { initEmbedSidebar } from "@core/utils/EmbedSidebarUtil";
import { ErrorPopup } from "@brand/views/popups/ErrorPopup";
import { GameProxy } from "@core/models/GameConfigProxy";
import { StateManager } from "@core/states/StateManagerService";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { WrapperProxy } from "@brand/models/WrapperServiceProxy";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { AssetLoader } from "@core/models/services/AssetLoader";
import { SlotEvents } from "@core/events/SlotEvents";
import { ContentProxy } from "@core/models/ContentServiceProxy";
import { PixView } from "@core/pixiwrapper/PixView";
import { MessageProxy } from "@brand/models/MessageServiceProxy";
import { AppEvents } from "@core/events/AppEvents";
import Stats from "stats.js";
import { Util } from "@core/utils/UtilService";
import { Logger } from "@core/utils/LoggerService";
import { PreloaderScreen } from "@brand/views/preloader/PreloaderScreen";
import { PRELOADER_CONFIG } from "@brand/config/PreloaderConfig";
import { appModel } from "@core/models/services/AppModelService";
import { UIUtil } from "@core/utils/UIUtilService";
import { LOAD_CONSTANTS } from "@core/models/LoadConstants";
import { BroadcastService } from "@core/models/services/broadcast/BroadcastService";
import { ERROR_CODES } from "@core/utils/ErrorCodes";
import { ERROR_POPUP_CONFIG } from "@brand/config/ErrorPopupConfig";
import { SoundFactory } from "@core/sound/SoundServiceProxy";
import { MemDiag } from "@core/utils/MemDiag";
import { GiftFreeSpinComp } from "@brand/views/comps/GiftFreeSpinComp";
import { GIFT_FREE_SPINS_CONFIG } from "@brand/config/GiftFreeSpinsConfig";
import { PrizePopupView } from "@brand/views/comps/PrizePopupView";
import { PRIZE_POPUP_CONFIG } from "@brand/config/PrizePopupConfig";
import { IOSAlertComp } from '@brand/views/popups/IOSAlertComp';
import { IOS_ALERT_CONFIG } from '@brand/config/IOSAlertConfig';

declare const NoSleep: any;

declare const __SHOW_STATS__: boolean;
declare const __CORE_VERSION__: string;

export class SlotGameApp {
  protected app: Application<Renderer>;
  private windowUtil: WindowUtil;

  protected giftFreeSpinAnimComp: any;
  protected prizePopupComp: any;
  protected preloader: any;
  protected splashComp: any;
  protected gameAppScreen: any;
  private assetsLoaded: boolean;
  private gameInitReceived: boolean;
  protected initErrorOccured: boolean = false;
  protected splashAssetsLoaded: boolean = false;
  private isViewCreated: boolean = false;
  // True once the player has started the game (start button clicked). Used to
  // limit the loading-phase offline handler to the splash/asset-loading window.
  protected isGameStarted: boolean = false;
  protected appContainer: any;
  private errorPopup: ErrorPopup;
  private isFirstTime: boolean;
  private clearTimers: any = [];
  private noSleep: any = null;
  private iosAlert: any = null;

  private enableNoSleep(): void {
    if (!DeviceProxy.isDevice()) return;
    if (!this.noSleep) {
      this.noSleep = new NoSleep();
    }
    this.noSleep.enable().catch(() => { });
  }

  constructor() { }

  async setupApp(gameConfig: any, assetConfig: any, soundConfig: any, statesConfig: any) {
    this.createScaleProps();

    this.windowUtil = new WindowUtil();
    this.windowUtil.initWindowFunctions();
    initEmbedSidebar();
    this.isFirstTime = true;
    this.assetsLoaded = false;
    this.gameInitReceived = false;
    GameProxy.setGameConfig(gameConfig);
    StateManager.setStates(statesConfig);
    DeviceProxy.readDevice();
    GameProxy.registerProxy(this);
    DeviceProxy.registerProxy(this);
    WrapperProxy.readURLParams(this);
    WrapperProxy.notifyLoadingStart();
    GameProxy.config.textsToClear = [];
    GameProxy.config.imagesToClear = [];

    var ratio = 1;
    if (DeviceProxy.isDesktop()) {
      ratio = 1;
    } else {
      ratio = window.devicePixelRatio;
    }
    DeviceProxy.readDevice();
    const isIOSMobile = DeviceProxy.config.isIOSMobile;

    this.app = new Application();
    if (isIOSMobile) {
      await this.app.init({
        resolution: Math.min(Math.ceil(ratio), 2),
        backgroundColor: GameProxy.config.gameBGColor,
        hello: true,
        preference: ["webgl"] as any,
        antialias: false,
        autoDensity: true,
        roundPixels: true,
        powerPreference: "low-power",
        preferWebGLVersion: 1, // A/B test this on iOS
        backgroundAlpha: 1,
        textureGCActive: true,
        textureGCCheckCountMax: 300,
        textureGCMaxIdle: 900,
        gcActive: true,
        gcMaxUnusedTime: 8_000,
        gcFrequency: 2_000,
      });
    } else {
      // Cap DPR at 2 on desktop too. On Retina 4K/5K, uncapped DPR (3x) makes
      // the WebGL backbuffer 200-400MB on its own — invisible visual gain,
      // huge memory cost. Capping at 2 keeps sharpness and slashes GPU memory.
      await this.app.init({
        resolution: DeviceProxy.isDevice() ? 2 : Math.min(Math.ceil(ratio), 2),
        backgroundColor: GameProxy.config.gameBGColor,
        hello: true,
        antialias: DeviceProxy.isDevice() ? false : true,
        autoDensity: true,
        roundPixels: false,
        textureGCActive: true,
        textureGCMaxIdle: 900,
        textureGCCheckCountMax: 600,
        powerPreference: "high-performance",
      });
    }
    // Cap the main render loop at 60fps (parity with the old framework, which set
    // PIXI.Ticker.maxFPS = 60 globally). Without this, high-refresh monitors render
    // the whole scene at 120/144Hz, multiplying GPU/CPU load and making the spin look
    // choppy/slow vs the 60fps spin ticker.
    this.app.ticker.maxFPS = 60;
    // console.log("------------------------------");
    // console.log("PIXEL RATIO: ==", window.devicePixelRatio);
    // console.log("------------------------------");
    GameProxy.config.app = this.app;
    GameProxy.config.renderer = this.app.renderer;
    // Disable automatic mipmap generation. Mipmaps add ~33% GPU memory per
    // texture and slot atlases display near 1:1 — no minification quality
    // gain to justify the cost. Saves ~150 MB GPU on cascade games.
    TextureSource.defaultOptions.autoGenerateMipmaps = false;
    // scaleMode default in v8 is already 'linear'; anisotropy is per-texture in v8.

    // v8 defaults to createImageBitmap, which retains a decoded raw-pixel
    // ImageBitmap on the JS heap alongside the GPU copy — doubling memory per
    // texture vs v6. Switch to HTMLImageElement so the browser owns the decoded
    // bitmap and frees it after GPU upload. preferWorkers must also be off,
    // since workers require createImageBitmap.
    loadTextures.config.preferCreateImageBitmap = false;
    loadTextures.config.preferWorkers = false;

    // Filters allocate full-canvas RenderTargets per pass. Default resolution
    // (1× renderer DPR) makes each ~16-32 MB; with multiple glow/blur effects
    // on win frames and multipliers, this stacks fast. Halving filter
    // resolution cuts each target to ~4-8 MB with no visible loss on soft
    // effects (blur, glow, drop shadow).
    Filter.defaultOptions.resolution = 1;
    if (__SHOW_STATS__) {
      // show FPS monitoring panel when enabled via config
      const stats = new Stats();
      stats.showPanel(0); // 0 = FPS
      document.body.appendChild(stats.dom);

      this.app.ticker.add(() => {
        stats.begin();
        stats.end();
      });
    }

    window.addEventListener("resize", this.resize.bind(this));
    document.addEventListener("visibilitychange", this.visibilityChange.bind(this));

    globalThis.__PIXI_APP__ = this.app;
    EventHandler.setScope(this.app.stage);
    this.addEvents();
    await this.loadEnvConfig();

    await AssetLoader.initAssets(assetConfig, soundConfig);
    await AssetLoader.loadPreloader();

    GameProxy.updateConfigFromCommon();
    GameProxy.updateConfigFromGameSettings();

    // console.log("C" + GameProxy.config.coreVersion + "_G" + GameProxy.config.gameVersion);

    WrapperProxy.sendCanvasReady();
    this.stopLongerPressBuzzEffect();
    await this.initiateApp();
  }

  stopLongerPressBuzzEffect() {
    document.getElementById("gameStage")?.addEventListener(
      "touchstart",
      (e) => {
        // must keep native scroll/touch behavior, so bail out for other targets.
        if (e.target !== this.app.canvas) return;
        // Only cancel when the event is cancelable; calling preventDefault
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
      },
      { passive: false },
    );
  }

  private async loadEnvConfig(): Promise<void> {
    try {
      const response =
        import.meta.env.PROD
          ? await fetch(`../env/envConfig.json?v=${__CORE_VERSION__}`)
          : await fetch(`assets/env/envConfig.json?v=${__CORE_VERSION__}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const envConfigArray = await response.json();
      const hostname = window.location.hostname;

      // ✅ Find matching config by hostname
      let config = null;
      for (let i = 0; i < envConfigArray.length; i++) {
        if (envConfigArray[i].name.indexOf(hostname) > -1) {
          config = envConfigArray[i].config;
          break;
        }
      }

      // Fallback to first config if no match
      if (!config) {
        config = envConfigArray[0].config;
      }

      // console.log("✅ Loaded env config for", hostname, config);

      GameProxy.config.assetBasePath = config.assetBasePath;
      GameProxy.config.baseURL = config.baseURL;
      GameProxy.config.footballMatchAPIURL = config.footballMatchAPIURL;
      GameProxy.config.socketURL = config.socketURL;
      GameProxy.config.socketURLBroadCast = config.socketURLBroadCast ?? "";
      GameProxy.config.historyURL = config.historyURL;
      GameProxy.config.historyAPIURL = config.historyAPIURL;
      GameProxy.config.tableHistoryAPIURL = config.tableHistoryAPIURL;
      GameProxy.config.gameInfoBaseURL = config.gameInfoBaseURL;
      GameProxy.config.sidePanelAPIURL = config.sidePanelAPIURL;
      GameProxy.config.sidePanelContentURL = config.sidePanelContentURL;
      GameProxy.config.tournamentAPIURL = config.tournamentAPIURL;
      GameProxy.config.getActiveTournamentsAPIURL = config.getActiveTournamentsAPIURL;
      GameProxy.config.getDayLeaderBoardAPIURL = config.getDayLeaderBoardAPIURL;
      GameProxy.config.serverNotificationAPIURL = config.serverNotificationAPIURL;
      GameProxy.config.airdropInfoAPIURL = config.airdropInfoAPIURL ?? "";
      GameProxy.config.embedSidebarVersion = config.embedSidebarVersion;
      GameProxy.config.replayAPIUrl = config.replayAPIUrl;
      GameProxy.config.historyReplayAPIURL = config.historyReplayAPIURL;
      GameProxy.config.historyAPIURL = config.historyAPIURL ?? "";
      GameProxy.config.tableHistoryAPIURL = config.tableHistoryAPIURL ?? "";
      GameProxy.config.externalHistoryAPIURL = config.externalHistoryAPIURL ?? "";
      GameProxy.config.historyReplayAPIURL = config.historyReplayAPIURL ?? "";
      GameProxy.config.historyURL = config.historyURL ?? "";
      GameProxy.config.gameInfoBaseURL = config.gameInfoBaseURL ?? "";
      GameProxy.config.jackpotHistoryAPIURL = config.jackpotHistoryAPIURL ?? "";
    } catch (error) {
      console.error("Failed to load envConfig:", error);
    }
  }
  protected addEvents(): void {
    EventHandler.addEventListener(SlotEvents.SPLASH_START_CLICKED, this.onSplashStartClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.HANDLE_SERVER_ERROR, this.onServerError2.bind(this));
    EventHandler.addEventListener(SlotEvents.SPLASH_DESTROYED, this.onSplashDestroyed.bind(this));
    EventHandler.addEventListener(AppEvents.SOUNDS_LOADING_COMPLETE, this.onSoundsLoaded.bind(this));
    EventHandler.addEventListener(AppEvents.PROMO_SOUNDS_LOADING_COMPLETE, this.onPromoSoundsLoaded.bind(this));
    EventHandler.addEventListener(AppEvents.ASSETS_LOADED, this.onBundleLoaded.bind(this));
    // If the player loses connection while assets are still loading (before the
    // splash start button is used), surface the internet-error popup.
    window.addEventListener("offline", this.onConnectionLost.bind(this));
    // A bundle failing to load (e.g. switching Wi-Fi -> mobile data mid-load
    // aborts in-flight requests) must not let the game enter with missing
    // assets — show the network-error popup instead.
    EventHandler.addEventListener(AppEvents.ASSET_LOAD_ERROR, this.onAssetLoadError.bind(this));
  }

  protected onAssetLoadError(): void {
    if (this.initErrorOccured) {
      return;
    }
    this.showInternetError();
  }

  // Triggered by the browser when the network drops. Only acts during the
  // asset-loading / splash phase; once the game has started, in-game flows
  // (spin / socket) handle connectivity, so we ignore it here.
  protected onConnectionLost(): void {
    // appContainer is created once the app is initialised; before that there is
    // nothing to attach the popup to (preloader/env phase).
    if (this.isGameStarted || this.initErrorOccured || !this.appContainer) {
      return;
    }
    this.showInternetError();
  }

  protected showInternetError(): void {
    appModel.isErrorOccurred = true;
    this.initErrorOccured = true;
    if (!this.errorPopup) {
      this.errorPopup = new ErrorPopup(ERROR_POPUP_CONFIG);
      this.appContainer.addChild(this.errorPopup);
    }
    this.removePreloader();
    this.showNetworkError(
      Util.getContent("networkErrorTitle"),
      { content: "networkError" },
      this.onServerErrorOKClicked.bind(this),
      this.onServerErrorCancelClicked.bind(this),
      false,
      { content: "networkError" },
    );
  }

  async initiateApp() { }
  async initiateCoreApp() {
    ContentProxy.initiate();
    this.appContainer = new PixView({ label: "appContainer" });
    this.app.stage.addChild(this.appContainer);
    this.preloader = new PreloaderScreen(PRELOADER_CONFIG);
    this.appContainer.addChild(this.preloader);
    this.resize();
    this.addViewToDom();
    if (this.initErrorOccured) return;
    if (WrapperProxy.getPlayerData().roundId != undefined && WrapperProxy.getPlayerData().roundId.length > 0) {
      appModel.isReplayLaunch = true;
      this.requestReplayResult();
    } else {
      this.requestGameInit();
    }
  }
  async requestReplayResult() {
    await MessageProxy.requestReplayResult();
    WrapperProxy.readLocalStorage();
    const localeData = await AssetLoader.reloadLocaleContent(appModel.language);
    ContentProxy.updateContent(localeData?.["gameContent.json"]);
    ContentProxy.updateContent(localeData?.["commonContent.json"]);
    ContentProxy.setTextConfig(localeData?.["commonTextConfig.json"], appModel.language);
    ContentProxy.setTextConfig(localeData?.["TextConfig.json"], appModel.language);
    this.applyLocaleFontFaces(localeData?.["commonTextConfig.json"], localeData?.["TextConfig.json"]);
    await this.loadSplashAssets();
    this.gameInitReceived = true;
    await this.checkToCreateSplash();
  }
  async requestGameInit() {
    await MessageProxy.requestGameInit();
    WrapperProxy.readLocalStorage();
    const localeData = await AssetLoader.reloadLocaleContent(appModel.language);
    ContentProxy.updateContent(localeData?.["gameContent.json"]);
    ContentProxy.updateContent(localeData?.["commonContent.json"]);
    ContentProxy.setTextConfig(localeData?.["commonTextConfig.json"], appModel.language);
    ContentProxy.setTextConfig(localeData?.["TextConfig.json"], appModel.language);
    this.applyLocaleFontFaces(localeData?.["commonTextConfig.json"], localeData?.["TextConfig.json"]);
    await this.loadSplashAssets();
    this.gameInitReceived = true;
    await this.checkToCreateSplash();
  }

  private applyLocaleFontFaces(...textConfigs: Array<any>) {
    const fontFaces: Record<string, string> = {};
    for (const config of textConfigs) {
      if (config?.FontFaces) {
        Object.assign(fontFaces, config.FontFaces);
      }
    }

    if (Object.keys(fontFaces).length > 0) {
      GameProxy.config.FontFaces = {
        ...(GameProxy.config.FontFaces || {}),
        ...fontFaces,
      };
    }
  }
  async loadSplashAssets() {
    await AssetLoader.loadSplash();
    this.splashAssetsLoaded = true;
    this.checkToCreateSplash();
  }
  async checkToCreateSplash() {
    // if (this.initErrorOccured) {
    //   // await this.createSplash();
    //   return;
    // }
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
    if (this.splashAssetsLoaded && this.gameInitReceived) {
      let timer = setTimeout(async () => {
        clearTimeout(timer);
        await this.createSplash();
        this.checkToShowIOSTutorial();
        this.removePreloader();
        if (this.initErrorOccured) {
          return;
        }
        appModel.isPromoFSAvailable ? this.loadPromoFSAssets() :
          this.loadPrimaryAssets();
      }, 20)
    }
  }
  async loadPromoFSAssets() {
    await AssetLoader.loadPromoFS();
    this.giftFreeSpinAnimComp = new GiftFreeSpinComp(GIFT_FREE_SPINS_CONFIG);
    this.prizePopupComp = new PrizePopupView(PRIZE_POPUP_CONFIG);
    await this.loadPrimaryAssets()
  }
  async loadPrimaryAssets() {
    if (GameProxy.config.broadcastMessage) {
      BroadcastService.preload(DeviceProxy.config.isDesktop, DeviceProxy.config.isLandscape);
    }
    await AssetLoader.loadPrimary();
    this.assetsLoaded = true;
    this.checkToCreateView();
  }

  protected checkToShowIOSTutorial(): void {
    if (
      DeviceProxy.config.isIOSDevice &&
      DeviceProxy.config.isPortrait &&
      GameProxy.config.tutorialState
    ) {
      this.iosAlert = new IOSAlertComp(IOS_ALERT_CONFIG);
      this.appContainer.addChild(this.iosAlert);
    }
  }

  async checkToCreateView() {
    // Bail if an asset bundle failed to load — the network-error popup is shown
    // and we must not build the game view with missing assets.
    if (this.initErrorOccured) {
      return;
    }
    if (this.gameInitReceived && this.assetsLoaded && !this.isViewCreated) {
      if (appModel.isPromoFSAvailable) {
        await AssetLoader.loadPFSSounds();
        return;
      }
      await AssetLoader.loadSounds();
    }
  }
  async onBundleLoaded(bundle: string) {
    // console.log("onBundleLoaded", bundle);
  }
  async onPromoSoundsLoaded() {
    await AssetLoader.loadSounds();
  }
  async onSoundsLoaded() {
    if (this.errorPopup) return;
    await this.createView();
    this.giftFreeSpinAnimComp ? this.gameAppScreen.addChild(this.giftFreeSpinAnimComp) : '';
    this.prizePopupComp ? this.gameAppScreen.addChild(this.prizePopupComp) : '';
    if (this.iosAlert) {
      this.appContainer.addChild(this.gameAppScreen, this.splashComp, this.iosAlert);
    }
    this.isViewCreated = true;
    // MemDiag.init();
    // MemDiag.snapshot('view-created');
    EventHandler.dispatchEvent(AppEvents.PRIMARY_ASSETS_LOADED);
    this.loadSecondaryAssets();
  }
  async loadSecondaryAssets() {
    await AssetLoader.loadSecondary();
    appModel.secondaryAssetsLoaded = true;
    // MemDiag.snapshot('secondary-loaded');
    await AssetLoader.loadFeatures();
    appModel.featureAssetsLoaded = true;
    // MemDiag.snapshot('features-loaded');
  }
  async createSplash() { }
  async createView() { }

  // Grab keyboard focus so Space/Enter work without an initial click.
  // Works for standalone / same-origin iframe; a cross-origin iframe still
  // requires the user to click once (browser security restriction).
  protected focusGameWindow(): void {
    try {
      const canvas = document.querySelector("canvas") as HTMLCanvasElement | null;
      if (canvas && !canvas.hasAttribute("tabindex")) {
        canvas.setAttribute("tabindex", "0");
        canvas.style.outline = "none";
      }
      window.focus();
      canvas?.focus();
    } catch (e) {
      // ignore — focus is best-effort
      console.log(e)
    }
  }
  protected async onSplashStartClicked() {
    //EventHandler.dispatchEvent(StateEvents.EXIT_STATE);
    this.isGameStarted = true;
    this.enableNoSleep();
    if (typeof (window as any).onGameStartEmbedSidebarCallback === "function") {
      (window as any).onGameStartEmbedSidebarCallback();
    }
    this.splashComp.removeSplash();
    this.splashComp = null;
    this.removePreloader();
    if (GameProxy.config.broadcastMessage) {
      BroadcastService.init(
        WrapperProxy.getBEToken(),
        WrapperProxy.getPlayerId(),
        appModel.roomId,
        appModel.currency,
        appModel.language,
        GameProxy.config.socketURLBroadCast,
      );
    }
  }
  protected async onSplashDestroyed() {
    await AssetLoader.unloadBundle("SPLASH");
    UIUtil.cleanUpGPU();
    // await Assets.unloadBundle(this.splashComp.assetBundles);
    this.splashComp = null;
    StateManager.initiate();
  }
  // protected onServerError(obj: any): void {
  //   Logger.logObj(obj, 'server error');
  //   if (obj.msgName == 'gameinit') {
  //     if (this.splashComp) {
  //       this.splashComp.removeSplash();
  //     }
  //     this.initErrorOccured = true;
  //     this.errorPopup = new ErrorPopup(ERROR_POPUP_CONFIG);
  //     this.appContainer.addChild(this.errorPopup);
  //     this.errorPopup.showMessage(obj.data?.response?.statusText);
  //     this.removePreloader();
  //   } else {
  //     const data: any = {};
  //     data.title = Util.getContent('infoText');
  //     data.message = obj.data?.response?.data?.message;
  //     EventHandler.dispatchEvent(SlotEvents.SHOW_MESSAGE_POPUP, data);
  //   }
  // }
  protected onServerError2({ data, msgName }) {
    // validate and check if any server side checks need to be done
    //this.showAlert("this is title", "there is no error in rgs", this.onServerErrorOKClicked.bind(this), this.onServerErrorCancelClicked.bind(this));
    appModel.isErrorOccurred = true;
    if (msgName == "gameinit") {
      // if (this.splashComp) {
      //   this.splashComp.removeSplash();
      // }
      this.initErrorOccured = true;
      this.errorPopup = new ErrorPopup(ERROR_POPUP_CONFIG);
      this.appContainer.addChild(this.errorPopup);
      // this.errorPopup.showMessage(obj.data?.response?.statusText);
      this.removePreloader();
    }
    if (data.response && data.response.status == 500) {
      this.showAlert(
        Util.getContent("errorText"),
        data.response.data.message,
        this.onServerErrorOKClicked.bind(this),
        this.onServerErrorCancelClicked.bind(this),
      );
      return;
    }

    if (data.error != undefined && data.error.length > 0) {
      let str = data.error;
      let errObj;
      if (ERROR_CODES[data.errorCode]) {
        errObj = ERROR_CODES[data.errorCode];
      } else {
        errObj = ERROR_CODES[2000];
      }
      errObj.errorCode = data.errorCode;
      errObj.messageType = msgName;

      str = "";
      if (msgName == "gameinit") {
        setTimeout(() => {
          this.showAlert(
            Util.getContent("errorText"),
            errObj,
            this.onServerErrorOKClicked.bind(this),
            this.onServerErrorCancelClicked.bind(this),
            false,
            errObj,
          );
        }, 500);
        return;
      }
      this.showAlert(
        Util.getContent("errorText"),
        errObj,
        this.onServerErrorOKClicked.bind(this),
        this.onServerErrorCancelClicked.bind(this),
        false,
        errObj,
      );
      this.stopSpinForError();
      return false;
    }

    if (data.message === 'Network Error' && data.code === 'ERR_NETWORK') {
      this.showNetworkError(
        Util.getContent("networkErrorTitle"),
        { content: "networkError" },
        this.onServerErrorOKClicked.bind(this),
        this.onServerErrorCancelClicked.bind(this),
        false,
        { content: "networkError" },
      );
      this.stopSpinForError();
      return;
    }

    return true;
  }
  stopSpinForError() {
    // appModel.setDefaultReel();
    if (appModel.getIsAutoSession()) {
      appModel.resetAutoplayData();
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_ENDED);
    }
    EventHandler.dispatchEvent(SlotEvents.DISABLE_CONTROLPANEL);
    EventHandler.dispatchEvent(SlotEvents.RESET_REEL_FOR_ERROR);
  }
  onServerErrorOKClicked() {
    this.refreshWindow();
    EventHandler.dispatchEvent(SlotEvents.HIDE_ERROR_POPUP, true);
  }
  onServerErrorCancelClicked() {
    this.refreshWindow();
    EventHandler.dispatchEvent(SlotEvents.HIDE_ERROR_POPUP, true);
  }
  refreshWindow() {
    location.reload();
  }
  showNetworkError(title, message, okcallback, cancelcallback, isSmallPopup = false, data = null) {
    let obj: any = {};
    obj.title = title;
    obj.message = message;
    obj.okCallback = okcallback;
    obj.callbankFunc = okcallback;
    obj.cancelCallback = cancelcallback;
    obj.isPopup = isSmallPopup;
    obj.data = data;
    EventHandler.dispatchEvent(SlotEvents.SHOW_ERROR_POPUP, obj);
  }
  showAlert(title, message, okcallback, cancelcallback, isSmallPopup = false, data = null) {
    let obj: any = {};
    obj.title = title;
    obj.message = message;
    obj.okCallback = okcallback;
    obj.cancelCallback = cancelcallback;
    obj.isPopup = isSmallPopup;
    obj.data = data;
    EventHandler.dispatchEvent(SlotEvents.SHOW_ERROR_POPUP, obj);
  }
  // ----------------- app methods ---------------
  removePreloader(): void {
    if (this.preloader) {
      this.preloader.removePreloader();
      this.preloader.destroy({ children: true });
      this.preloader = null;
      AssetLoader.unloadAsset("loading");
      AssetLoader.unloadAsset("gameLogo");
      AssetLoader.unloadAsset("common_preloader");
      AssetLoader.unloadAsset("common_preloaderbg");
    }
  }
  addViewToDom(): void {
    try {
      if (document.getElementById("gameStage")) {
        document.getElementById("gameStage").appendChild(this.app.canvas);
      }
    } catch (e) {
      console.log("adding to dom error == ", e);
    }
  }

  protected resize(): void {
    this.resizeNow();
    if (this.clearTimers && this.clearTimers.length > 0) {
      this.clearTimers.forEach((timer) => clearTimeout(timer));
    }
    this.clearTimers = [];
    this.clearTimers.push(setTimeout(this.resizeNow.bind(this), 250));
    this.clearTimers.push(setTimeout(this.resizeNow.bind(this), 500));
    this.clearTimers.push(setTimeout(this.resizeNow.bind(this), 1000));
  }
  protected resizeNow(): void {
    const tempWidth = DeviceProxy.config.windowWidth;
    const tempHeight = DeviceProxy.config.windowHeight;
    DeviceProxy.readDevice();
    if (
      this.isFirstTime ||
      tempWidth != DeviceProxy.config.windowWidth ||
      tempHeight != DeviceProxy.config.windowHeight
    ) {
      this.isFirstTime = false;
      const canvaswid = DeviceProxy.config.windowWidth * DeviceProxy.config.appResolution;
      const canvasht = DeviceProxy.config.windowHeight * DeviceProxy.config.appResolution;

      // Update canvas style dimensions and scroll window up to avoid issues on mobile resize
      this.app.renderer.canvas.style.width = `${DeviceProxy.config.windowWidth}px`;
      this.app.renderer.canvas.style.height = `${DeviceProxy.config.windowHeight}px`;
      window.scrollTo(0, 0);

      this.app.renderer.resize(canvaswid, canvasht);

      EventHandler.dispatchEvent(AppEvents.APP_RESIZE_UPDATE_UI);
      EventHandler.dispatchEvent(AppEvents.APP_RESIZE);
    }
  }

  protected visibilityChange(): void {
    if (document.visibilityState === "hidden") {
      this.app.stop();
      SoundFactory.muteAllSounds();
      // Drop the pool of reusable RenderTargets when the tab is backgrounded.
      // They get re-created on demand when the tab returns; meanwhile we free
      // 30-80 MB of GPU memory for whatever the user switches to.
      (this.app.renderer as any).texturePool?.clear?.();
      EventHandler.dispatchEvent(AppEvents.ON_FOCUS_CHANGE, false);
    } else {
      //console.log(' visibility --- SHOW');
      this.app.start();
      EventHandler.dispatchEvent(AppEvents.ON_FOCUS_CHANGE, true);
      SoundFactory.unmuteAllSounds();
    }
  }
  // -----------------------------------------------------------------------

  private createScaleProps(): void {
    Object.defineProperties(Sprite.prototype, {
      scaleX: {
        get: function () {
          return this.scale.x;
        },
        set: function (v) {
          this.scale.x = v;
        },
      },
      scaleY: {
        get: function () {
          return this.scale.y;
        },
        set: function (v) {
          this.scale.y = v;
        },
      },
      skewX: {
        get: function () {
          return this.skew.x;
        },
        set: function (v) {
          this.skew.x = v;
        },
      },
      skewY: {
        get: function () {
          return this.skew.y;
        },
        set: function (v) {
          this.skew.y = v;
        },
      },
    });
    Object.defineProperties(Container.prototype, {
      scaleX: {
        get: function () {
          return this.scale.x;
        },
        set: function (v) {
          this.scale.x = v;
        },
      },
      scaleY: {
        get: function () {
          return this.scale.y;
        },
        set: function (v) {
          this.scale.y = v;
        },
      },
      skewX: {
        get: function () {
          return this.skew.x;
        },
        set: function (v) {
          this.skew.x = v;
        },
      },
      skewY: {
        get: function () {
          return this.skew.y;
        },
        set: function (v) {
          this.skew.y = v;
        },
      },
    });
  }
}
