import { SlotMachineView } from "@core/views/slotmachine/SlotMachineView";
import SlotReelStandard from "@core/views/slotmachine/SlotReelStandard";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { appModel } from "@core/models/services/AppModelService";
import { SymbolValueShowComp } from "@game/views/comps/SymbolValueShowComp";
import { Util } from "@core/utils/UtilService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import gsap, { Elastic, Sine } from "gsap";
import { Clock } from "@core/utils/Clock";
import { StateManager } from "@core/states/StateManagerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { UIUtil } from "@core/utils/UIUtilService";
import { GameProxy } from "@core/models/GameConfigProxy";
import { Sprite, Ticker } from "pixi.js";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { PixText } from "@core/pixiwrapper/PixText";
import SlotReelCascade from "@core/views/slotmachine/SlotReelCascade";
import ReelSymbolSprite from "@core/views/slotmachine/ReelSymbolSprite";
import SlotReelSpinWithCascade from "@core/views/slotmachine/SlotReelSpinWithCascade";
import { ReelTickerComp } from "@brand/views/comps/ReelTickerComp";
import ReelSymbolV2 from "@core/views/slotmachine/ReelSymbolV2";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { StarCollectionAnimComp } from "../comps/StarCollectionAnimComp";
import { PixView } from "@core/pixiwrapper/PixView";
import { PinataComp } from "../comps/PinataComp";
import { STATES } from "@core/states/StateConstants";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";

type BlastSymbol = {
  reelIndex: number;
  rowIndex: number;
  symbol: ReelSymbolSprite;
  initialScaleX: number;
  initialScaleY: number;
};

// noinspection JSSuspiciousNameCombination
export class GCSlotReel extends SlotReelSpinWithCascade {
  // ─────────────────────────────────────────────
  // Properties
  // ─────────────────────────────────────────────
  private jerkInProgress: boolean[] = [];
  protected tickerComp: ReelTickerComp;
  protected starComp: StarCollectionAnimComp;
  protected pinata: PinataComp;

  protected starCollectContainer: PixView;
  protected pinataContainer: PixView;
  protected reelTopFrameContainer: PixView;

  protected reelFrameTop: PixSprite;
  protected reelFrameFlowerTop: PixSprite;
  protected sideStarBar: PixSprite;
  protected bigStar: PixSprite;
  protected respinCountText: PixSprite;
  protected Pinata: PixSprite;
  protected StarPinata: PixSprite;
  protected mulText: PixText;

  private _isRespin: boolean = false;
  private respinAnim: PixSpine;
  private coverRectArr: PixSprite[] = [];
  private totalSymbols1: number = 5;
  private respinBGRect: PixGraphics;
  private shadowGraphic: PixGraphics;
  private reelShadow: PixSprite;
  private paytableRect: PixGraphics;
  private coverRect: PixGraphics;
  // ─────────────────────────────────────────────
  // Constructor
  // ─────────────────────────────────────────────

  constructor(config: any) {
    super(config);

    this.starCollectContainer = this.elementsList["starCollectContainer"];
    this.sideStarBar = this.starCollectContainer.elementsList["sideStarBar"];
    this.bigStar = this.starCollectContainer.elementsList["bigStar"];
    this.respinCountText = this.starCollectContainer.elementsList["respinCountText"];

    this.pinataContainer = this.elementsList["pinataContainer"];
    this.Pinata = this.pinataContainer.elementsList["Pinata"];
    this.StarPinata = this.pinataContainer.elementsList["StarPinata"];
    this.mulText = this.pinataContainer.elementsList["mulText"];

    this.reelTopFrameContainer = this.elementsList["reelTopFrameContainer"];
    this.reelFrameTop = this.reelTopFrameContainer.elementsList["reelFrameTop"];
    this.reelFrameFlowerTop = this.reelTopFrameContainer.elementsList["reelFrameFlowerTop"];
    this.reelShadow = this.reelTopFrameContainer.elementsList["reelShadow"];
    this.shadowGraphic = this.elementsList["shadowGraphic"];

    this.reelShadow.interactive = true;

    this.paytableRect = this.elementsList["paytableRect"];
    this.paytableRect.visible = false;
    this.tickerComp = this.elementsList["tickerComp"];
    this.respinAnim = this.elementsList["respinAnim"];
    this.respinBGRect = this.elementsList["respinBGRect"];
    this.hideRespinAnim();

    this.starComp = new StarCollectionAnimComp(
      this.starCollectContainer,
      this.reelsData.starShootAnim,
      this.reelsData.starAnim,
    );
    this.pinata = new PinataComp(this.pinataContainer);

    this.registerEvents();
    this.coverRect = this.elementsList["coverRect"];
    UIUtil.addInteraction(this.coverRect, this.onStageClick.bind(this));
    this.coverRectArr = [
      this.elementsList["coverRect0"],
      this.elementsList["coverRect1"],
      this.elementsList["coverRect2"],
      this.elementsList["coverRect3"],
      this.elementsList["coverRect4"],
    ].filter(Boolean); // filter in case some reels don't have one

    this.showCoverRect({ showCoverRect: false, index: -1 });
    // this.hidecoverRect();
  }
  protected hidecoverRect() {
    this.coverRectArr.forEach((coverRect) => {
      coverRect.visible = false;
    });
  }
  private onStageClick(): void {
    if (
      !this.quickSpinStarted &&
      !appModel.getIsFreeSpinsSession() &&
      appModel.spinResponseRecieved &&
      this.coverRect.interactive
    ) {
      this.stopSpinQuick();
    }
  }
  private registerEvents(): void {
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_UI_START, this.onFreespinStart.bind(this));
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_UI_END, this.onFreespinEnd.bind(this));
    EventHandler.addEventListener("PLAY_SYMBOL_ANIM", this.playSymbolAnim.bind(this));
    EventHandler.addEventListener("PLAY_LINEWIN_ANIM", this.playLineWinAnim.bind(this));
    EventHandler.addEventListener("CLEAR_SYMBOL_ANIM", this.clearSymbolAnim.bind(this));
    EventHandler.addEventListener("SPIN_WIN_COMPLETED", this.onSpinWinCompleted.bind(this));
    EventHandler.addEventListener("STAR_COLLECTION_COMPLETE", this.fallExistingAndNewSymbol.bind(this));
    EventHandler.addEventListener("PLAY_RESPIN_AMIM", this.playRespin.bind(this));
    EventHandler.addEventListener("RE-ARRANGE_SYMBOL_LAYER", this.rearrangeSymbolsTopToBottom.bind(this));
    EventHandler.addEventListener(SlotEvents.TURBO_STATE_CHANGED, this.stopReelStripQuick.bind(this));
    EventHandler.addEventListener(SlotEvents.HIDE_PAYTABLE, this.hidePaytableRect.bind(this));
    EventHandler.addEventListener(SlotEvents.ON_SPACE_BUTTON_PRESS, this.onStageClick.bind(this));
  }

  // ─────────────────────────────────────────────
  // Multiplier text helpers
  // ─────────────────────────────────────────────

  /**
   * Kills any in-flight mulText tweens and snaps every pooled text
   * to its resting state (y=95, scale=1, alpha=1).
   * Call this at spin-start and at quick-stop so no ghost tweens linger.
   */
  private snapAllMulTexts(): void {
    if (!this.mulTextPool) return;
    // take a snapshot — we'll mutate inUse while iterating
    [...this.mulTextPool.inUse].forEach((text) => {
      AnimationProxy.killTweensOf(text);
      // If it was reparented to pinataContainer, put it back before release
      if (text.parent && text.parent !== text.parent.parent) {
        this.symbolsContainer.addChild(text); // or just detach
      }
      text.scale.set(1);
      text.y = 95;
      text.alpha = 1;
      this.mulTextPool.release(text);
    });
  }

  protected createReel() {
    this.reelsIndexes = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      if (this.reelsData.initialReelStop && this.reelsData.initialReelStop.length > 0) {
        this.reelsIndexes.push(this.reelsData.initialReelStop[k]);
      } else {
        this.reelsIndexes.push(Util.getRandomRange(0, this.reelsData.reelsConfig.maingame[k].length - 1));
      }
    }
    const reelview = this.geUnfinishReelView();
    const FinalReelView = reelview ? this.getFinalReelView(reelview) : null;
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolsArray[k] = [];
      this.reelSpinningState.push(0);
      const rows: number = this.reelsData.isFixedSymbol ? this.reelsData.noOfRows : this.reelsData.noOfRows + 2;
      for (let j = 0; j < rows; j++) {
        const symb = appModel.getIsUnfinishedGame()
          ? this.getNextSymbolUnfinished(k, j, FinalReelView)
          : this.getNextSymbol(k);
        this.symbolsContainer.addChild(symb);
        this.symbolsArray[k].push(symb);

        const symbol = appModel.getIsUnfinishedGame() ? FinalReelView[k][j] : this.reelsData.reelsConfig.maingame[k][j];
        const symbolArr = symbol.split("_");

        if (symbolArr.length > 2 && symbolArr[2] === "G") {
          const skinName = symbolArr[1] === "1" ? "0" : "1";
          this.showPoolAnims({
            poolElement: this.bgSymbolPool,
            container: this.symbolsArray[k][j],
            x: 0,
            y: 0,
            spineName: "FrameBack",
            animName: "land",
            loop: false,
            index: 0,
            skin: skinName,
          });
          this.showPoolAnims({
            poolElement: this.frameAnimPool,
            container: this.symbolsArray[k][j],
            x: 0,
            y: 0,
            spineName: "FrameFace",
            animName: "idle",
            loop: true,
            index: -1,
            skin: skinName,
          });
          const multVal = symbolArr[1] === "1" ? "" : symbolArr[1];
          multVal === ""
            ? ""
            : this.showPoolText(this.mulTextPool, this.symbolsArray[k][j], 0, 95, multVal, "x", "", -1);
        }

        // ── SC: play spine anim instead of static texture for visible rows ──
        if (symbolArr[0] === "SC" && j > 1 && j < rows - 1) {
          this.symbolsArray[k][j].toggleSymbolTexture(false);
          const symbData = GameProxy.config.symbolsData["SC"].winAnimation;
          this.showSymbolPoolAnim(
            "SC",
            this.symbolsArray[k][j],
            0,
            0,
            symbData.spineName,
            symbData.defaultState,
            true,
            1,
            symbData.defaultSkin,
          );
        }
        this.isMainReelRow(j, rows) && UIUtil.addInteraction(symb, this.onSymbolClicked.bind(this, symb));
        this.symbolsArray[k][j].setGuideRectInteractiver(false);
      }
    }
    this.winController.symbolsArray = this.symbolsArray;
    this.createReelMask();
    this.repositionView();
    this.showHideExtraSymbols();
    this.rearrangeSymbolsTopToBottom();
  }

  protected onIdleStateEntry() {
    this.coverRect.interactive = false;
    super.onIdleStateEntry();
  }
  protected doSpinning(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    const reelSpinSpeedMax = DeviceProxy.config.isMobile
      ? GameProxy.config.reelSpinSettings.reelSpinSpeedMaxP
      : GameProxy.config.reelSpinSettings.reelSpinSpeedMax;

    this.maxSpeed = appModel.doubleTurboMode ? 200 : appModel.turboMode ? 150 : reelSpinSpeedMax;

    // ── Remove ramp-up, just use maxSpeed directly ──

    for (let k = 0; k < len; k++) {
      if (this.startAnticipationSymbolCount[reelno]) {
        symbols[k].y += 50 * delta;
      } else {
        symbols[k].y += this.maxSpeed * delta;
      }
    }
    const lastSymbol = symbols[symbols.length - 1];
    if (lastSymbol.y > this.reelsData.reelHeight + this.reelsData.symbolHeight) {
      this.hideBGAnimsAll(this.bgSymbolPool, lastSymbol);
      this.hideBGAnimsAll(this.frameAnimPool, lastSymbol);
      this.hidePoolTextAll(this.mulTextPool, lastSymbol);
      this.releaseAllSymbolPoolsFromContainer(lastSymbol);

      this.hideSymbolPoolAnimsAll(lastSymbol.label, lastSymbol);
      lastSymbol.toggleSymbolTexture(true);

      lastSymbol.setNewSymbol(this.getNextSymbolData(reelno), reelno);
      lastSymbol.y = symbols[0].y - this.reelsData.symbolHeight;
      symbols.splice(symbols.length - 1, 1);
      symbols.unshift(lastSymbol);
      if (this.currentReel == reelno) {
        this.symbolPassedCounterArray[reelno] += 1;
        this.checkToStopReelStrip(reelno);
      }
    }

    if (this.pendingQuickStop?.[reelno]) {
      const symbols = this.symbolsArray[reelno];
      const lastSymbol = symbols[symbols.length - 1];
      // Wait for last symbol to be near bottom — means full cycle completed
      const threshold = this.reelsData.reelHeight * 0.8;
      if (lastSymbol.y >= threshold) {
        this.pendingQuickStop[reelno] = false;
        this.stopReelQuick(reelno);
      }
    }
  }
  protected resetSpinParams(): void {
    this.movingUpSpeed = 10;
    const reelSpinSpeedMax = DeviceProxy.config.isMobile
      ? GameProxy.config.reelSpinSettings.reelSpinSpeedMaxP
      : GameProxy.config.reelSpinSettings.reelSpinSpeedMax;
    this.maxSpeed = appModel.doubleTurboMode ? 200 : appModel.turboMode ? 150 : reelSpinSpeedMax;
    this.minSpeed = GameProxy.config.reelSpinSettings.reelSpinSpeedMin;
    this.speedFactor = this.maxSpeed - 1;
    this.spinningSpeed = 0;
    this.maxUpY = -120;
    this.maxDownY = 40;
    this.jerkDuration = 0.25;
    this.reelStopGap = 200;
  }

  private showPaytableRect(): void {
    if (this.paytableRect) {
      this.paytableRect.visible = true;
    }
  }

  private hidePaytableRect(): void {
    if (this.paytableRect) {
      this.paytableRect.visible = false;
    }
  }

  private isMainReelRow(row: number, totalRows: number): boolean {
    return row > 1 && row < totalRows - 1;
  }

  protected onSymbolClicked(symb: any): void {
    if (!GameProxy.config.isSplashRemoved) return;
    let reelno = null;
    let rowno = null;
    this.symbolsArray.forEach((symbols, reel) => {
      symbols.forEach((symbol, row) => {
        if (symbol === symb && this.isMainReelRow(row, symbols.length)) {
          reelno = reel;
          rowno = row;
          return;
        }
        return;
      });
    });
    if (reelno === null || rowno === null) return;
    if (this.currentPayoutSymbol || appModel.getIsUnfinishedGame()) {
      this.currentPayoutSymbol = null;
      this.symbolPayoutComp.hidePopup();
      this.hidePaytableRect();
      return;
    }
    this.currentPayoutSymbol = symb;
    UIUtil.setClickable(this.modalRect, true);
    this.modalRect.visible = true;
    this.symbolPayoutComp.visible = true;
    let symnbolName = symb.getSymbolName();
    if (this.symbolsArray[reelno][rowno].children.length == 4) {
      symnbolName = symnbolName + "_1_G";
    } else if (this.symbolsArray[reelno][rowno].children.length > 4) {
      const mul = this.symbolsArray[reelno][rowno].children[
        this.symbolsArray[reelno][rowno].children.length - 1
      ] as any;
      const str = mul.children[0].configData.type == "BitmapText" && (mul.children[0] as PixText).text.split("x");
      symnbolName = symnbolName + "_" + str[1] + "_G";
    }
    this.symbolPayoutComp.showComp(symnbolName, { reelno, rowno, y: symb.y });
    this.showPaytableRect();
    this.currentPayoutSymbol = symb;
  }
  protected getNextSymbol(reelno: number) {
    let symbol = this.reelsData.reelsConfig.maingame[reelno][this.reelsIndexes[reelno]++];
    //reset to 0 once reaches end
    if (this.reelsIndexes[reelno] > this.reelsData.reelsConfig.maingame[reelno].length - 1) {
      this.reelsIndexes[reelno] = 0;
    }
    const stringArr = symbol.split("_");
    if (stringArr.length > 1) {
      symbol = stringArr[0];
    }
    const data: any = Util.cloneArray(this.reelsData.symbolsData[symbol]);
    data.reelNumber = reelno;
    return new this.reelsData.symbolClass({ data: data });
  }
  protected getNextSymbolUnfinished(reelno: number, rowno: number, reelviewArr?: string[][]) {
    let symbol = reelviewArr[reelno][rowno];

    const stringArr = symbol.split("_");
    if (stringArr.length > 1) {
      symbol = stringArr[0];
    }
    const data: any = Util.cloneArray(this.reelsData.symbolsData[symbol]);
    data.reelNumber = reelno;
    return new this.reelsData.symbolClass({ data: data });
  }
  protected getNextSymbolData(reelno: number) {
    let symbol = this.reelsData.reelsConfig.maingame[reelno][this.reelsIndexes[reelno]++];
    //reset to 0 once reaches end
    if (this.reelsIndexes[reelno] > this.reelsData.reelsConfig.maingame[reelno].length - 1) {
      this.reelsIndexes[reelno] = 0;
    }
    const stringArr = symbol.split("_");
    if (stringArr.length > 1) {
      symbol = stringArr[0] + "_" + stringArr[2];
    }
    const data: any = Util.cloneArray(this.reelsData.symbolsData[symbol]);
    return data;
  }
  // ─────────────────────────────────────────────
  // Spin lifecycle
  // ─────────────────────────────────────────────

  protected startSpin(): void {
    this.pendingQuickStop = [];
    this.coverRect.interactive = true;
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      const symbols = this.symbolsArray[k];
      for (let j = 0; j < symbols.length; j++) {
        AnimationProxy.killTweensOf(symbols[j]);
      }
    }
    for (let i = 0; i < this.timeoutIds.length; i++) {
      clearTimeout(this.timeoutIds[i]);
    }

    this.timeoutIds = [];
    this._isRespin = false;
    this.numberOfStoppedReels = 0; // ── clean slate ──

    // ── Kill all in-flight mulText tweens and snap to resting state ──
    // This ensures no ghost tweens carry over when a new spin starts

    super.startSpin();
    for (let i = 0; i < this.reelsData.noOfReels; i++) {
      this.reelsCompleted[i] = false;
    }
    this.currentReel = 0;
    this.totalSymbols1 = this.reelsData.noOfRows + 1;
    this.hideAllAnticipation();

    for (let i = 0; i < this.symbolsArray.length; i++) {
      for (let j = 0; j < this.symbolsArray[i].length; j++) {
        this.clearSymbolAnim(this.symbolsArray[i][j]);
      }
    }
  }

  protected startStoppingSpin(): void {
    this.checkForPinataActiveAnim();
    if (this.quickSpinStarted) return;
    // this.snapAllMulTexts();
    if (appModel.turboMode || appModel.doubleTurboMode) {
      this.stopSpinQuick();
      return;
    }

    // ── Clear all SC/WD anims from previous spin here ──
    // Reels still spinning fast — clear is invisible to player ──
    // for (let k = 0; k < this.reelsData.noOfReels; k++) {
    //   const symbols = this.symbolsArray[k];
    //   for (let i = 0; i < symbols.length; i++) {
    //     this.hideSymbolPoolAnimsAll(symbols[i].label, symbols[i]);
    //     this.hideBGAnimsAll(this.bgSymbolPool, symbols[i]);
    //     this.hideBGAnimsAll(this.frameAnimPool, symbols[i]);
    //     this.hidePoolTextAll(this.mulTextPool, symbols[i]);
    //     this.releaseAllSymbolPoolsFromContainer(symbols[i]);
    //     symbols[i].toggleSymbolTexture(true);
    //   }
    // }
    this.createScatterAnticipationArray();
    this.spinResponseReceived = true;

    const reels: string[][] = this.getReelView();
    if (!reels) return;

    this.finalSymbols = this.getFinalReelView(reels);
    const stopGap = this.reelStopGap;
    this.timeoutIds = [];
    this.finalSymbols.forEach((_, reelIndex) => {
      (this.stopReelStrip.bind(this, reelIndex), stopGap * reelIndex);
    });

    // this.checkToStopReelStrip(0);
  }
  protected stopReelStripQuick(): void {
    if (
      !appModel.getIsAutoSession() &&
      !appModel.getIsFreeSpinsSession() &&
      (appModel.turboMode || appModel.doubleTurboMode)
    ) {
      // this.stopSpinQuick();
    }
  }

  protected stopSpinQuick(): void {
    if (!this.spinStarted || !appModel.gameResult) return;
    if (this.quickSpinStarted) return;
    if (this.numberOfStoppedReels === this.reelsData.noOfReels) return;

    for (let i = 0; i < this.timeoutIds.length; i++) {
      clearTimeout(this.timeoutIds[i]);
    }
    this.timeoutIds = [];

    // ── Stop ticker immediately — no threshold needed ──
    this.ticker.stop();
    EventHandler.dispatchEvent("PLAY_REEL_SNAP_SOUND");
    this.quickSpinStarted = true;

    const reels: string[][] = this.getReelView();
    this.finalSymbols = this.getFinalReelView(reels);
    // this.numberOfStoppedReels = 0;

    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      const symbols = this.symbolsArray[k];

      if (this.reelsCompleted[k]) {
        // this.snapReelInstantly(k);
        // this.numberOfStoppedReels++;
        continue;
      }
      // for (let j = 0; j < symbols.length; j++) {
      //   AnimationProxy.killTweensOf(symbols[j]);
      // }
      this.stopReelQuick(k);
    }
  }

  protected stopReelQuick(reelno: number): void {
    // if (this.reelsCompleted[reelno]) return; // already fully done, nothing to do

    // if (this.jerkInProgress[reelno]) {
    //   // this.snapReelInstantly(reelno);
    //   return; // already mid-jerk tween — let it finish naturally, don't restart
    // }

    // if (this.reelSpinningState[reelno] === 3) {
    //   this.snapReelInstantly(reelno);
    //   return;
    // }

    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    for (let i = 0; i < len; i++) {
      AnimationProxy.killTweensOf(symbols[i]);
    }

    for (let i = 0; i < len; i++) {
      this.hideBGAnimsAll(this.bgSymbolPool, symbols[i]);
      this.hideBGAnimsAll(this.frameAnimPool, symbols[i]);
      this.hidePoolTextAll(this.mulTextPool, symbols[i]);
      this.releaseAllSymbolPoolsFromContainer(symbols[i]);
      symbols[i].toggleSymbolTexture(true);
    }

    for (let k = 0; k < len; k++) {
      symbols[k].y = (k - 1.75) * this.reelsData.symbolHeight;
    }

    const reelview = this.getFinalReelView(this.getReelView());
    for (let k = 0; k < len; k++) {
      const symb = reelview[reelno][k].split("_");
      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      symbols[k].setNormalTexture();
      symbols[k].setNewSymbol(newSymbolType, reelno);
      symbols[k].cleanUpSymbolWin();
      this.hideSymbolPoolAnimsAll(symbols[k].label, symbols[k]);
      this.showLandingAnim(symbols[k], symb, k, reelno, true);
    }

    const reboundDepth = GameProxy?.config?.reelSpinSettings?.reboundDepth ?? 0.5;
    const reboundDuration = GameProxy?.config?.reelSpinSettings?.reboundSpeedValue ?? 0.2;
    const duration = reboundDuration + reboundDepth / 10;
    const distanceBack = reboundDepth * 100;
    const overshoot = 1 + reboundDepth * 20;
    const reelEase = gsap.parseEase(`back.out(${overshoot})`);
    this.rearrangeSymbolsTopToBottomByReel(reelno);
    for (let k = 0; k < len; k++) {
      const symbol = symbols[k];
      const targetY = (k - 1) * this.reelsData.symbolHeight;

      AnimationProxy.animateTween(symbol, {
        duration: duration,
        y: targetY + distanceBack,
        ease: reelEase,
        onComplete: () => {
          symbol.y = targetY;
          if (k === len - 1) {
            this.reelsCompleted[reelno] = true;
            this.rearrangeSymbolsTopToBottom();
            this.onReelStripStopped(reelno);
          }
        },
      });
    }
  }

  protected snapReelInstantly(reelno: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    for (let i = 0; i < len; i++) {
      AnimationProxy.killTweensOf(symbols[i]);
    }

    const reelview = this.getFinalReelView(this.getReelView());
    for (let k = 0; k < len; k++) {
      const symb = reelview[reelno][k].split("_");
      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      symbols[k].setNormalTexture();
      symbols[k].setNewSymbol(newSymbolType, reelno);
      symbols[k].cleanUpSymbolWin();
      this.hideSymbolPoolAnimsAll(symbols[k].label, symbols[k]);
      this.showLandingAnim(symbols[k], symb, k, reelno, true);

      const finalY = (k - 1) * this.reelsData.symbolHeight;
      symbols[k].y = finalY; // instant, no tween, no rebound — matches old framework's "already completed" path
    }

    this.reelSpinningState[reelno] = 0;
    this.reelsCompleted[reelno] = true;
    this.rearrangeSymbolsTopToBottom();
    this.onReelStripStopped(reelno);
  }
  protected moveReelUp(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    const distanceBack = appModel.getIsAutoSession ? 30 : 40;

    let delay: number = 0;

    for (let k = 0; k < len; k++) {
      if (k === len - 1) {
        AnimationProxy.animateTween(symbols[k], {
          duration: 0.2,
          y: symbols[k].y - distanceBack,
          delay: delay,
          onComplete: () => {
            this.reelSpinningState[reelno] = 2;
          },
        });
      } else {
        AnimationProxy.animateTween(symbols[k], {
          duration: 0.2,
          y: symbols[k].y - distanceBack,
          delay: delay,
        });
      }
    }
  }
  protected stoppingReelStrip(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    for (let k = 0; k < len; k++) {
      if (this.startAnticipationSymbolCount[reelno]) {
        symbols[k].y += 50 * delta;
      } else {
        symbols[k].y += this.maxSpeed * delta;
      }
    }

    const topYBeforeMutation = symbols[0].y;

    const lastSymbol = symbols[symbols.length - 1];
    if (
      lastSymbol.y > this.reelsData.reelHeight + this.reelsData.symbolHeight &&
      this.finalSymbols[reelno].length > 0
    ) {
      const symb = this.finalSymbols[reelno].pop().split("_");
      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      if (newSymbolType == null) {
        throw new Error("There is no new symbol to spin on the queue.");
      }
      lastSymbol.setNormalTexture();
      lastSymbol.toggleSymbolTexture(true);
      this.hideSymbolPoolAnimsAll(lastSymbol.label, lastSymbol);
      lastSymbol.setNewSymbol(newSymbolType, reelno);

      lastSymbol.y = symbols[0].y - this.reelsData.symbolHeight;
      symbols.splice(symbols.length - 1, 1);
      symbols.unshift(lastSymbol);
      if (this.currentReel === reelno) {
        this.symbolPassedCounterArray[reelno] += 1;
      }
    }

    if (this.finalSymbols[reelno].length === 0) {
      this.doFinalStop(reelno, topYBeforeMutation);
    }
  }

  protected doFinalStop(reelno: number, topY: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    const yThreshold = appModel.doubleTurboMode ? 10 : 100;
    if (topY > yThreshold) {
      const bottomSymbol = symbols[len - 1];
      bottomSymbol.y = symbols[0].y - this.reelsData.symbolHeight;
      symbols.splice(len - 1, 1);
      symbols.unshift(bottomSymbol);

      this.currentReel = reelno + 1;
      this.checkToStopReelStrip(this.currentReel);
      this.reelSpinningState[reelno] = 0;
      this.showFinalJerk(reelno);
    }
  }
  public checkToStopReelStrip(reelno: number): void {
    if (!this.spinResponseReceived) return;

    if (reelno === 0) {
      const rawCount = GameProxy?.config?.reelSpinSettings?.firstReelSymbolPassCount;
      const symbolsCount = appModel.doubleTurboMode ? rawCount / 2 : rawCount;
      const finalSymbolsCount = Math.max(symbolsCount, this.reelsData.noOfRows + 1);

      if (this.symbolPassedCounterArray[reelno] >= finalSymbolsCount - this.totalSymbols1) {
        if (!this.stopStarted[reelno]) {
          this.stopStarted[reelno] = true;
          this.reelSpinningState[reelno] = 3;
        }
      }
    } else {
      let totalNoOfSymbol = this.startAnticipationSymbolCount[reelno]
        ? GameProxy?.config?.reelSpinSettings.anticipationSymbolPassCount
        : GameProxy?.config?.reelSpinSettings.otherReelsSymbolPassCount;

      if (appModel.doubleTurboMode) totalNoOfSymbol = Math.floor(totalNoOfSymbol / 2);

      const totalcount = totalNoOfSymbol - this.totalSymbols1;

      if (this.symbolPassedCounterArray[reelno] >= totalcount && this.currentReel == reelno) {
        const nofScatter = this.checkAnticipation(reelno);

        if (!this.startAnticipationSymbolCount[reelno] && nofScatter && nofScatter[0] > 1) {
          if (nofScatter[0] === 2) {
            EventHandler.dispatchEvent("ONE_MORE_SC_TEXT");
            EventHandler.dispatchEvent("PLAY_ZOOM_IN_ANIMATION");
          }
          EventHandler.dispatchEvent("PLAY_ANTICIPATION_SOUND");
          this.showNextAnticipation(reelno);
          this.startAnticipationSymbolCount[reelno] = true;
          this.symbolPassedCounterArray[reelno] = 0;
          return;
        }

        if (!this.stopStarted[reelno] && this.reelSpinningState[reelno] == 2) {
          this.reelSpinningState[reelno] = 3;
          this.stopStarted[reelno] = true;
        }
      }
    }
  }

  protected showNextAnticipation(reelno: number): void {
    this.anticipationRunning[reelno] = true;
    this.anticipationMoviesArray[reelno].visible = true;
    this.anticipationMoviesArray[reelno].alpha = 0;
    AnimationProxy.fadeIn(this.anticipationMoviesArray[reelno], 0.25, null, 1);
    this.anticipationMoviesArray[reelno].playAnimation({ state: "animation", loop: true });
    // Dim all reels except the one being anticipated
    this.showCoverRect({ showCoverRect: true, index: reelno });
  }
  protected hideAllAnticipation(): void {
    if (!this.anticipationMoviesArray) return;
    this.anticipationMoviesArray.forEach((el) => {
      el.visible = false;
      el.stopAnimation();
    });
  }
  // Cover rect dims non-anticipating reels — same pattern as reference class
  protected showCoverRect({ showCoverRect, index }: { showCoverRect: boolean; index?: number }): void {
    this.coverRectArr.forEach((element, k) => {
      if (showCoverRect && index === k) {
        element.alpha = 0; // keep anticipating reel fully visible
      } else if (showCoverRect && element.alpha === 0) {
        AnimationProxy.fadeIn(element, 0.3, null, 0.5); // dim other reels
      } else if (!showCoverRect) {
        element.alpha = 0; // clear all dimming
      }
    });
  }
  protected onReelStripStopped(reelno: number): void {
    this.numberOfStoppedReels++;
    this.destroyAnticipation(reelno);
    // reelno == 0 && EventHandler.dispatchEvent("ON_REEL_STRIP_STOPPED");
    if (this.numberOfStoppedReels === this.reelsData.noOfReels) {
      this.coverRect.interactive = false;
      EventHandler.dispatchEvent("PLAY_STOP_REEL_SOUND");
      this.rearrangeSymbolsTopToBottom();

      this.isTurbo = appModel.turboMode;
      this.isDoubleTurbo = appModel.doubleTurboMode;
      this.winController.setTurboState(this.isTurbo, this.isDoubleTurbo);
      this.pinata.setTurboState(this.isTurbo, this.isDoubleTurbo);
      // this.tickerComp.setTurboState(this.isTurbo, this.isDoubleTurbo);
      this.starComp.setTurboState(this.isTurbo, this.isDoubleTurbo);

      this.ticker.stop();
      this.showCoverRect({ showCoverRect: false, index: -1 });
      if (this._isRespin) {
        StateManager.goToState(STATES.SHOW_SPIN_WIN_STATE);
      } else {
        StateManager.doNextStep();
      }
    }
  }
  protected checkForPinataActiveAnim(): void {
    const reelview = this.getReelView();

    for (let i = 0; i < reelview.length; i++) {
      let flag = false;
      for (let j = 0; j < reelview[i].length; j++) {
        const symb = reelview[i][j].split("_");
        const symbValue = Number(symb[1]);
        if (symbValue > 1) {
          EventHandler.dispatchEvent("PLAY_PINATA_ACTIVE_ANIM");
          flag = true;
          break;
        }
      }
      if (flag) break;
    }
  }

  protected resetAllSpinAnim(): void {
    for (let k = 0; k < this.symbolsArray.length; k++) {
      const symbols = this.symbolsArray[k];
      for (let i = 0; i < symbols.length; i++) {
        symbols[i].toggleSymbolTexture(true);
      }
    }
  }

  // ─────────────────────────────────────────────
  // Respin
  // ─────────────────────────────────────────────

  private playRespin(): void {
    this._isRespin = true;

    for (let i = 0; i < this.symbolsArray.length; i++) {
      const len = this.symbolsArray[i].length;
      this.symbolsArray[i][len - 1].alpha = 0;
      for (let j = 0; j < len - 1; j++) {
        const symb = this.symbolsArray[i][j];
        this.releaseAllSymbolPoolsFromContainer(symb);
        this.hideBGAnimsAll(this.bgSymbolPool, symb);
        this.hideBGAnimsAll(this.frameAnimPool, symb);
        this.hidePoolTextAll(this.mulTextPool, symb);
        this.hideSymbolPoolAnimsAll(symb.label, symb);

        if (symb.label === "SC" && j > 1 && j < len - 1) {
          symb.toggleSymbolTexture(false);
          const symbData = GameProxy.config.symbolsData[symb.label].winAnimation;
          this.showSymbolPoolAnim(
            symb.label,
            symb,
            0,
            0,
            symbData.spineName,
            symbData.defaultState,
            true,
            1,
            symbData.defaultSkin,
          );
        } else {
          symb.toggleSymbolTexture(false);
          symb.visible = false;
          symb.y = -((len - j) * this.reelsData.symbolHeight);
        }
      }
    }

    this.repositionSCForRespin();

    this.numberOfStoppedReels = 0;
    this.starComp.updateRespinCount();
    this.respinBGRect.visible = true;
    this.respinAnim.visible = true;
    this.respinAnim.playAnimation();
    if (this.isTurbo || this.isDoubleTurbo) {
      EventHandler.dispatchEvent("PLAY_RESPIN_SOUND_TURBO");
    } else {
      EventHandler.dispatchEvent("PLAY_RESPIN_SOUND");
    }
    this.applyTurboTimeScale(this.respinAnim);
    this.respinAnim.addEventListener("complete", () => {
      this.hideRespinAnim();

      for (let i = 0; i < this.symbolsArray.length; i++) {
        for (let j = 0; j < this.symbolsArray[i].length - 1; j++) {
          this.symbolsArray[i][j].visible = true;
          if (this.symbolsArray[i][j].label == "SC" && j > 0 && j < this.symbolsArray[i].length - 1) {
          } else {
            this.symbolsArray[i][j].toggleSymbolTexture(true);
          }
        }
      }

      for (let k = 0; k < this.reelsData.noOfReels; k++) {
        this.showFinalRespinJerk(k);
      }
    });
  }
  private getTurboTimeScale(): number {
    if (this.isDoubleTurbo) return 4;
    if (this.isTurbo) return 2;
    return 1.5;
  }

  // ─── Helper: apply turbo timeScale to a spine's AnimationState ───────
  /**
   * Called immediately after playAnimation + update(0) so the speed
   * multiplier is committed before the first rendered frame.
   */
  private applyTurboTimeScale(spine: PixSpine): void {
    spine.spineAnim.state.timeScale = this.getTurboTimeScale();
  }
  private repositionSCForRespin(): void {
    const TARGET_SLOT = 4;

    for (let reel = 0; reel < this.symbolsArray.length; reel++) {
      const symbols = this.symbolsArray[reel];

      let scSlot = -1;
      for (let j = 1; j < symbols.length - 1; j++) {
        if (symbols[j].label === "SC") {
          scSlot = j;
          break;
        }
      }

      if (scSlot === -1 || scSlot === TARGET_SLOT) continue;

      const scSymbol = symbols[scSlot];
      const displacedSymbol = symbols[TARGET_SLOT];

      displacedSymbol.y = -(symbols.length - scSlot - 1) * this.reelsData.symbolHeight;
      symbols[TARGET_SLOT] = scSymbol;
      symbols[scSlot] = displacedSymbol;
    }
  }

  private hideRespinAnim(): void {
    this.respinBGRect.visible = false;
    this.respinAnim.stopAnimation();
    this.respinAnim.removeEventListeners();
    this.respinAnim.visible = false;
  }

  // ─────────────────────────────────────────────
  // Symbol landing & jerk
  // ─────────────────────────────────────────────

  protected showFinalJerk(reelno: number): void {
    if (!appModel.getIsFreeSpinsSession()) {
      EventHandler.dispatchEvent(SlotEvents.REELSTRIP_SPIN_JERK, reelno);
    } else {
      EventHandler.dispatchEvent(SlotEvents.REELSTRIP_FREESPIN_JERK, reelno);
    }
    this.reelSpinningState[reelno] = 0;
    this.jerkInProgress[reelno] = true; // ← mark BEFORE tweens start

    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    const reelview = this.getFinalReelView(this.getReelView());
    const scatterCount = this.getReelView()
      .flat()
      .filter((sym) => sym.split("_")[0] === "SC").length;
    for (let k = 0; k < len; k++) {
      const symb = reelview[reelno][k].split("_");
      const symbol = symbols[k];
      symbol.cleanUpSymbolWin();
      this.releaseAllSymbolPoolsFromContainer(symbol);
      this.hideBGAnimsAll(this.bgSymbolPool, symbol);
      this.hideBGAnimsAll(this.frameAnimPool, symbol);
      this.hidePoolTextAll(this.mulTextPool, symbol);

      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      symbol.setNormalTexture();
      symbol.setNewSymbol(newSymbolType, reelno);
      symbol.swapSymbolTexture(symb[0]);
      this.showLandingAnim(symbol, symb, k, reelno);
      AnimationProxy.killTweensOf(symbol);
      this.rearrangeSymbolsTopToBottomByReel(reelno);

      const finalY = (k - 1) * this.reelsData.symbolHeight;
      const customEase = Elastic.easeOut.config(
        GameProxy.config.reelSpinSettings.jerkEaseParam1,
        GameProxy.config.reelSpinSettings.jerkEaseParam2,
      );
      const duration = GameProxy.config.reelSpinSettings.jerkDuration * 0.5;
      AnimationProxy.animateTween(symbol, {
        y: finalY,
        duration: duration,
        ease: customEase,
        onUpdate: () => {
          if (k === len - 1 && symbol.y > finalY) {
            this.reelsCompleted[reelno] = true;
          }
          if (
            symbol.label == "SC" &&
            scatterCount > 1 &&
            !appModel.turboMode &&
            !appModel.doubleTurboMode &&
            k > 1 &&
            this.reelsCompleted[reelno] &&
            k < len - 1
          ) {
            this.winSymbolsContainer.addChild(symbol);
          }
        },
        onComplete: () => {
          symbol.y = finalY;
          // if (symbol.label == "SC" && scatterCount > 1 && !this.isTurbo && !this.isDoubleTurbo && k > 1) {
          //   this.winSymbolsContainer.addChild(symbol);
          // }
          if (k === len - 1) {
            this.jerkInProgress[reelno] = false; // ← clear AFTER tween completes
            // this.rearrangeSymbolsTopToBottom();
            this.onReelStripStopped(reelno);
          }
        },
      });
    }
  }

  protected showFinalRespinJerk(reelno: number): void {
    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    const reelview = this.getReelView();
    const fallingInDuration = this.isDoubleTurbo
      ? this.fallingInDuration / 10
      : this.isTurbo
        ? this.fallingInDuration / 5
        : this.fallingInDuration;
    const distanceBack = 20;
    const bounceDuration = 0.075;

    // ── PASS 1: Set all symbols correctly ──
    for (let k = 0; k < len - 1; k++) {
      const symbol = symbols[k];
      const reelViewIndex = k - 1;

      if (reelViewIndex < 0) continue;

      const rawSymbol = reelview[reelno][reelViewIndex];
      if (!rawSymbol) continue;

      const symb = rawSymbol.split("_");
      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      symbol.setNormalTexture();
      symbol.setNewSymbol(newSymbolType, reelno);
      symbol.swapSymbolTexture(symb[0]);

      symbol.label !== "SC" && this.releaseAllSymbolPoolsFromContainer(symbol);
      this.hideBGAnimsAll(this.bgSymbolPool, symbol);
      this.hideBGAnimsAll(this.frameAnimPool, symbol);
      this.hidePoolTextAll(this.mulTextPool, symbol);

      const finalY = (k - 1) * this.reelsData.symbolHeight;

      if (symbol.label === "SC" && symbol.y === finalY) continue;

      if (symbol.label === "SC") {
        this.hideSymbolPoolAnimsAll("SC", symbol);
        symbol.toggleSymbolTexture(false);
        const symbData = GameProxy.config.symbolsData["SC"].winAnimation;
        this.showSymbolPoolAnim(
          "SC",
          symbol,
          0,
          0,
          symbData.spineName,
          symbData.defaultState,
          true,
          1,
          symbData.defaultSkin,
        );
        EventHandler.dispatchEvent("PLAY_SCATTER_LAND_SOUND", reelno);
      } else {
        symbol.toggleSymbolTexture(true);
        this.showLandingAnim(symbol, symb, k, reelno);
      }
    }

    setTimeout(
      () => {
        EventHandler.dispatchEvent("PLAY_NEW_SYMBOL_DROP_SOUND");
      },
      (0.1) * fallingInDuration * 100,
    );

    // ── PASS 2: Tween all symbols ──
    for (let k = 0; k < len - 1; k++) {
      const symbol = symbols[k];
      const finalY = (k - 1) * this.reelsData.symbolHeight;

      if (symbol.label === "SC" && symbol.y === finalY) {
        if (k === len - 2) {
          symbols[len - 1].alpha = 1; // SC already in place, restore alpha
          this.rearrangeSymbolsTopToBottom();
          this.onReelStripStopped(reelno);
        }
        continue;
      }

      AnimationProxy.animateTween(symbol, {
        delay: 0.1,
        keyframes: [
          { y: finalY, duration: fallingInDuration, ease: "power2.out" },
          { y: finalY - distanceBack, duration: bounceDuration, ease: "power2.out" },
          { y: finalY, duration: bounceDuration, ease: "power2.in" },
        ],
        onComplete: () => {
          symbol.y = finalY;
          // ── Restore alpha for last visible row on land ──
          if (k === len - 2) {
            symbols[len - 1].alpha = 1;
            this.rearrangeSymbolsTopToBottom();
            this.onReelStripStopped(reelno);
          }
        },
      });
    }
  }
  /**
   * Shows landing animations for a symbol.
   *
   * @param symb         The symbol sprite.
   * @param symbName     Split symbol name array (e.g. ["WD", "3", "G"]).
   * @param row          Row index in symbolsArray.
   * @param reel         Reel index.
   * @param isNewSymbol  True = this symbol is freshly cascading in (play mulText tween).
   *                     False = this symbol is shifting down from above (skip mulText tween,
   *                     keep existing text visible but don't re-animate it).
   */
  protected showLandingAnim(
    symb: ReelSymbolV2,
    symbName: string[],
    row: number,
    reel: number,
    isNewSymbol: boolean = true,
  ): void {
    if (symbName.length > 1 && symbName[2] === "G") {
      const skinName = symbName[1] === "1" ? "0" : "1";

      this.showPoolAnims({
        poolElement: this.bgSymbolPool,
        container: symb,
        x: 0,
        y: 0,
        spineName: "FrameBack",
        animName: "idle",
        loop: true,
        index: 0,
        skin: skinName,
      });
      this.showPoolAnims({
        poolElement: this.frameAnimPool,
        container: symb,
        x: 0,
        y: 0,
        spineName: "FrameFace",
        animName: "idle",
        loop: true,
        index: -1,
        skin: skinName,
      });

      symbName[1] === "1" ? null : this.showPoolText(this.mulTextPool, symb, 0, 95, symbName[1], "x", "", -1);

      // ── mulText tween: only for new cascading symbols, not shifting ones ──
      // doubleTurbo: skip tween entirely, snap to rest
      // turbo: play at 2x speed
      // normal: play at 1x speed
      if (isNewSymbol && row > 0 && row < 5) {
        const mulText = this.mulTextPool.lastInUse;
        if (mulText) {
          if (this.isDoubleTurbo) {
            // Double turbo — no tween, just snap to resting position
            AnimationProxy.killTweensOf(mulText);
            mulText.scale.set(1);
            mulText.y = 95;
            mulText.alpha = 1;
          } else {
            // Normal (1x) or turbo (0.5x)
            const speedMultiplier = this.isTurbo ? 0.5 : 1;
            AnimationProxy.animateTween(mulText, {
              keyframes: [
                { y: 20, scaleX: 1.5, scaleY: 1.5, duration: 0.4 * speedMultiplier, ease: "power2.out" },
                { y: 95, scaleX: 1.5, scaleY: 1.5, duration: 0.4 * speedMultiplier, ease: "power2.in" },
                { scaleX: 1, scaleY: 1, duration: 0.3 * speedMultiplier, ease: "back.out" },
              ],
              onComplete: () => {
                mulText.scale.set(1);
                mulText.y = 95;
                mulText.alpha = 1;
              },
            });
          }
        }
      }
    }
    if (symb.label === "SC" && symbName[0] === "SC" && row > 0 && row < 5 && isNewSymbol) {
      row > 1 && EventHandler.dispatchEvent("PLAY_SCATTER_LAND_SOUND", reel);
      this.hideSymbolPoolAnimsAll("SC", symb);
      symb.toggleSymbolTexture(false);
      const symbData = GameProxy.config.symbolsData[symb.label].winAnimation;
      this.showSymbolPoolAnim(
        symb.label,
        symb,
        0,
        0,
        symbData.spineName,
        symbData.defaultState,
        true,
        1,
        symbData.defaultSkin,
      );
    }
  }
  protected moveStripSymbols(reelno: number, delta: number): void {
    switch (this.reelSpinningState[reelno]) {
      case 1:
        this.moveReelUp(reelno, delta);
        break;
      case 2:
        this.doSpinning(reelno, delta);
        break;
      case 3:
        this.stoppingReelStrip(reelno, delta);
        break;
      case 5:
        this.showFinalJerk(reelno);
        break;
      default:
        break;
    }
  }
  // ─────────────────────────────────────────────
  // Blast & cascade
  // ─────────────────────────────────────────────
  protected spinReel(ticker: Ticker): void {
    if (this.spinStarted) {
      for (let k = 0; k < this.reelsData.noOfReels; k++) {
        if (this.reelSpinningState[k]) {
          this.moveStripSymbols(k, ticker.deltaTime);
        }
      }
    }
  }
  protected showBlastAnim(): void {
    this.explodedSymbolsIndexes = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.explodedSymbolsIndexes.push([]);
    }

    const tumbleData = appModel.getWinData();
    const blastPositions = Util.combineBlastPoisitions(tumbleData);
    const len = blastPositions.length;
    this.totalBlasts = 0;
    this.blastIndex = 0;
    let count = 0;

    if (len === 0) return;

    EventHandler.dispatchEvent("PLAY_SYMBOL_DISAPPEAR_SOUND");

    for (let k = 0; k < len; k++) {
      const arr = blastPositions[k] as number[];
      const symbol = this.symbolsArray[arr[0]][arr[1] + 2];
      this.hideSymbolPoolAnimsAll(symbol.label, symbol);
      if (this.wildPosCheck(arr[0], arr[1])) {
        this.totalBlasts++;
        this.hideBGAnimsAll(this.bgSymbolPool, symbol);
        this.hideBGAnimsAll(this.frameAnimPool, symbol);
        const symbData = GameProxy.config.symbolsData["WD"].winAnimation;
        this.showSymbolPoolAnim("WD", symbol, 0, 0, symbData.spineName, "wild_Start_2", false, 2, symbData.defaultSkin);
        symbol.swapSymbolTexture("WD");
        const delay = this.isDoubleTurbo ? 0 : this.isTurbo ? 50 * count : 200 * count;
        setTimeout(() => this.tweenMultiplierText(symbol), delay);
        count++;
      } else {
        const delay = this.isDoubleTurbo ? 0 : this.isTurbo ? 25 : 50;
        this.showSymbolBlast(this.symbolsArray[arr[0]][arr[1] + 2], delay);
        if (this.explodedSymbolsIndexes[arr[0]].indexOf(arr[1] + 2) <= -1) {
          this.explodedSymbolsIndexes[arr[0]].push(arr[1] + 2);
          this.totalBlasts++;
        }
      }
    }
  }

  protected showSymbolBlast(symbol: ReelSymbolV2, delay: number = 0): void {
    this.hideBGAnimsAll(this.bgSymbolPool, symbol);
    this.hideBGAnimsAll(this.frameAnimPool, symbol);
    this.hidePoolTextAll(this.mulTextPool, symbol);
    EventHandler.dispatchEvent("PLAY_VANISH_SOUND");
    setTimeout(() => {
      this.onBlastAnimComplete();
      this.hideBGAnimsAll(this.explosionAnimPool, symbol);
    }, delay);
  }

  protected tweenMultiplierText(symbol: ReelSymbolV2): void {
    const text = this.mulTextPool.inUse.find((t) => t.parent === symbol);
    if (!text) {
      this.onBlastAnimComplete();
      return;
    }
    // this.mulTextPool.detachFromTracking(text);
    const worldPos = symbol.toGlobal({ x: text.x, y: text.y });
    const localPos = this.pinataContainer.toLocal(worldPos);
    this.pinataContainer.addChild(text);
    text.x = localPos.x;
    text.y = localPos.y;
    EventHandler.dispatchEvent("PLAY_MULTIPLIER_FLYING_SOUND");
    const duration = this.isDoubleTurbo ? 0.1 : this.isTurbo ? 0.25 : 0.4;
    AnimationProxy.animateTween(text, {
      keyframes: [
        { scaleX: 1, scaleY: 1, duration: duration, ease: "power2.in" },
        {
          scaleX: 5,
          scaleY: 5,
          alpha: 0,
          x: this.pinata.getMultTextPos().x,
          y: this.pinata.getMultTextPos().y,
          duration: duration,
          ease: "power2.in",
        },
      ],
      onComplete: () => {
        text.alpha = 1;
        this.pinata.playMulCollectAnim(text.children[0]);
        text.scale.set(1);
        this.onBlastAnimComplete();
        this.mulTextPool.release(text);
      },
    });
  }

  protected onBlastAnimComplete(): void {
    this.blastIndex++;
    if (this.blastIndex !== this.totalBlasts) return;

    const starPositions = appModel.getConvertToStarPos();
    if (starPositions.length > 0) {
      this.showStarCollectAnim(starPositions);
    } else {
      this.fallExistingAndNewSymbol();
    }
  }

  protected showStarCollectAnim(starPositions: number[][]): void {
    this.starComp.storeSymbolPos(starPositions, this.symbolsArray);
    const delay = this.isDoubleTurbo ? 100 : this.isTurbo ? 250 : 500;
    setTimeout(() => {
      this.starComp.showStartSymbolPos();
    }, delay);
  }

  protected fallExistingAndNewSymbol(): void {
    appModel.tumbleIndex++;
    this.preAdjustSymbol();
    this.totalNewSymbolsToCascade = 0;
    this.newSymbolCascadeIndex = 0;

    const len1 = this.explodedSymbolsIndexes.length;
    const finalSymb = this.getReelView();

    const newSymbolSlots: Set<string> = new Set();
    for (let i = 0; i < len1; i++) {
      const explodedCount = this.explodedSymbolsIndexes[i].length;
      for (let n = 0; n < explodedCount; n++) {
        newSymbolSlots.add(`${i}_${n}`);
      }
    }

    for (let i = 0; i < len1; i++) {
      const reelIndex = i;
      const explodedCount = this.explodedSymbolsIndexes[reelIndex].length; // ← add this
      const len2 = this.explodedSymbolsIndexes[reelIndex][this.explodedSymbolsIndexes[reelIndex].length - 1];
      const symbolHeight = this.configData.data.symbolHeight;
      const delay = this.isDoubleTurbo ? 0 : this.isTurbo ? 0 : 0.075 * (len1 - reelIndex);
      const fallingInDuration = this.isDoubleTurbo
        ? this.fallingInDuration / 10
        : this.isTurbo
          ? this.fallingInDuration / 5
          : this.fallingInDuration / 2;
      const distanceBack = 20;
      const bounceDuration = 0.075;

      setTimeout(
        () => {
          EventHandler.dispatchEvent("PLAY_NEW_SYMBOL_DROP_SOUND");
        },
        (fallingInDuration + delay) * 100,
      );

      // ── PASS 1: Set correct symbol data for all visible slots ──
      for (let j = len2; j >= 0; j--) {
        const symbolIndex = j;
        const symbol = this.symbolsArray[reelIndex][symbolIndex];
        const reelViewIndex = symbolIndex - 1;

        if (reelViewIndex < 0) continue;

        const rawSymbol = finalSymb[reelIndex][reelViewIndex];
        if (rawSymbol) {
          const spinSymb = rawSymbol.split("_");
          this.releaseAllSymbolPoolsFromContainer(symbol);
          this.hideBGAnimsAll(this.bgSymbolPool, symbol);
          this.hideBGAnimsAll(this.frameAnimPool, symbol);
          this.hidePoolTextAll(this.mulTextPool, symbol);
          symbol.resetScale();
          const newSymbolType = this.reelsData.symbolsData[spinSymb[0]];
          symbol.setNormalTexture();
          symbol.setNewSymbol(newSymbolType, reelIndex);
          symbol.swapSymbolTexture(spinSymb[0]);
          symbol.label !== "SC" && symbol.toggleSymbolTexture(true);

          const isNewSymbol = reelViewIndex < explodedCount || symbol.label == "SC";
          this.showLandingAnim(symbol, spinSymb, symbolIndex, reelIndex, isNewSymbol);
        }
      }

      // ── PASS 2: Tween ALL slots including index=0 (hidden symbol tweens off-screen) ──
      for (let j = len2; j >= 0; j--) {
        const symbolIndex = j;
        this.totalNewSymbolsToCascade++;
        const symbol = this.symbolsArray[reelIndex][symbolIndex];
        const finalY = (symbolIndex - 1) * symbolHeight;
        AnimationProxy.killTweensOf(symbol);
        AnimationProxy.animateTween(symbol, {
          delay,
          keyframes: [
            { y: finalY, duration: fallingInDuration, ease: "power2.out" },
            { y: finalY - distanceBack, duration: bounceDuration, ease: "power2.out" },
            { y: finalY, duration: bounceDuration, ease: "power2.in" },
          ],
          onComplete: () => {
            symbol.y = finalY;
            const landFlag = symbol.y <= 0;
            this.onFallCCNewSymbolStepComplete(symbol, landFlag);
          },
        });
      }
    }

    this.rearrangeSymbolsTopToBottom();
  }

  // ─────────────────────────────────────────────
  // Symbol layering
  // ─────────────────────────────────────────────

  /**
   * Re-layers all symbols in symbolsContainer so that:
   * - Per reel, upper rows render IN FRONT of lower rows (row 0 frontmost)
   * - SC is always behind every other symbol in its reel
   *
   * Draw order (added first = furthest back):
   *   For each reel 0→4:
   *     1. SC symbol (if any) — added first, sits behind all others in this reel
   *     2. Rows from len-1 down to 0, skipping SC — lower rows behind upper rows
   */
  protected rearrangeSymbolsTopToBottom(): void {
    for (let i = 0; i < this.symbolsArray.length; i++) {
      const symbols = this.symbolsArray[i];
      const len = symbols.length;

      // Add SC first so it sits behind everything else in this reel
      for (let k = 0; k < len; k++) {
        if (symbols[k].label === "SC") {
          this.symbolsContainer.addChild(symbols[k]);
          break;
        }
      }

      // Add rows from bottom (len-1) up to top (0), skipping SC
      // Result: row 0 is added last → frontmost; row len-1 added first → furthest back
      for (let k = len - 1; k >= 0; k--) {
        if (symbols[k].label !== "SC") {
          this.symbolsContainer.addChild(symbols[k]);
        }
      }
    }
  }

  protected rearrangeSymbolsTopToBottomByReel(reelno: number): void {
    // for (let i = 0; i < this.symbolsArray.length; i++) {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    // Add SC first so it sits behind everything else in this reel
    for (let k = 0; k < len; k++) {
      if (symbols[k].label === "SC") {
        this.symbolsContainer.addChild(symbols[k]);
        break;
      }
    }

    // Add rows from bottom (len-1) up to top (0), skipping SC
    // Result: row 0 is added last → frontmost; row len-1 added first → furthest back
    for (let k = len - 1; k >= 0; k--) {
      if (symbols[k].label !== "SC") {
        this.symbolsContainer.addChild(symbols[k]);
      }
    }
    // }
  }
  // ─────────────────────────────────────────────
  // Symbol animation helpers
  // ─────────────────────────────────────────────

  protected clearSymbolAnim(symb): void {
    this.shadowGraphic.visible = false;
    if (symb.label === "SC" || symb.label === "WD") return;
    this.hideSymbolPoolAnimsAll(symb.label, symb);
  }

  protected playSymbolAnim(symb): void {
    this.releaseAllSymbolPoolsFromContainer(symb);
    this.shadowGraphic.visible = true;
    const symbData = GameProxy.config.symbolsData[symb.label].winAnimation;
    if (symb.label != "SC" && symb.label != "WD") {
      for (let i = 0; i < symb.children.length; i++) {
        const anim = symb.children[i];
        for (let k = 0; k < anim.children.length; k++) {
          const label = anim.children[k].label;
          if (label === "FrameFace" || label === "FrameBack") {
            anim.children[k].playAnimation({ state: anim.children[k].configData.winState, loop: false });
          }
        }
      }
    }
    this.hideBGAnimsAll(this.explosionAnimPool, symb);
    this.showPoolAnims({
      poolElement: this.explosionAnimPool,
      container: symb,
      x: 0,
      y: 0,
      spineName: "fx",
      animName: "win",
      loop: false,
      index: 0,
      skin: "default",
      timeScale: this.isDoubleTurbo ? 4 : 1,
    });
    this.showSymbolPoolAnim(
      symb.label,
      symb,
      0,
      0,
      symbData.spineName,
      symbData.winState,
      false,
      2,
      symbData.defaultSkin,
      this.isDoubleTurbo ? 2 : 1,
    );
    // } else {
    //   this.hideBGAnimsAll(this.explosionAnimPool, symb);
    //   this.showSymbolPoolAnim(
    //     symb.label,
    //     symb,
    //     0,
    //     0,
    //     symbData.spineName,
    //     symbData.winState,
    //     false,
    //     1,
    //     symbData.defaultSkin,
    //     this.isDoubleTurbo ? 2 : 1,
    //   );
    // }
  }

  protected playLineWinAnim(): void {
    const lineData = GameProxy.config.winLineData;
    const winData = appModel.getWinData();
    for (let i = 0; i < winData.length; i++) {
      this.showPoolAnims({
        poolElement: this.paylinePool,
        container: this.winLineContainer,
        x: 0,
        y: 0,
        spineName: lineData.spineName,
        animName: "start" + winData[i].lineNumber,
        loop: false,
        index: -1,
        skin: "default",
        timeScale: this.isDoubleTurbo ? 3 : 1,
      });
      this.showPoolAnims({
        poolElement: this.paylinePool,
        container: this.winNumberContainer,
        x: 0,
        y: 0,
        spineName: lineData.spineName,
        animName: winData[i].lineNumber + "_appear",
        loop: false,
        index: -1,
        skin: "default",
        timeScale: this.isDoubleTurbo ? 3 : 1,
      });
    }
  }

  // ─────────────────────────────────────────────
  // Win display
  // ─────────────────────────────────────────────

  protected onSpinWinCompleted(): void {
    const duration = this.isDoubleTurbo ? 0.15 : this.isTurbo ? 0.4 : 0.7;
    EventHandler.dispatchEvent("STOP_MESSAGE_TWEEN");
    EventHandler.dispatchEvent("PLAY_WIN_MOVING_SOUND");
    AnimationProxy.animateTween(this.lineWinAmountComp, {
      duration: duration,
      keyframes: [
        { y: this.lineWinAmountComp.y - 40, scaleX: 1.5, scaleY: 1.5, duration: duration * 0.5, ease: "power2.out" },
        { y: this.tickerComp.y, scaleX: 0.8, scaleY: 0.8, duration: duration * 0.5, ease: "power2.in" },
        { scaleX: 1, scaleY: 1, duration: duration * 0.5, ease: "back.out" },
      ],
      onComplete: () => {
        this.resetWinAmountPos();
        this.hideBGAnimsAll(this.paylinePool, this.winLineContainer);
        this.hideBGAnimsAll(this.paylinePool, this.winNumberContainer);
        EventHandler.dispatchEvent(SlotEvents.SHOW_REELTICKER_WIN, appModel.getSpinWin());
      },
    });
  }

  public clearWin(): void {
    // this.hideBGAnimsAll(this.paylinePool, this.winLineContainer);
  }

  // ─────────────────────────────────────────────
  // Free spin hooks
  // ─────────────────────────────────────────────

  protected onFreespinStart(): void {
    // this.gameLogo.visible = false;
    // this.elementsList['logoChar'].visible = false;
  }

  protected onFreespinEnd(): void {
    // this.gameLogo.visible = true;
    // this.elementsList['logoChar'].visible = true;
  }

  // ─────────────────────────────────────────────
  // Visibility helpers
  // ─────────────────────────────────────────────

  protected showHideExtraSymbols(flag: boolean = false): void {
    if (this.reelsData.isFixedSymbol) return;
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolsArray[k][0].visible = true;
      this.symbolsArray[k][this.symbolsArray[k].length - 1].visible = true;
    }
  }
  protected createAnticipations() {
    if (this.reelsData.anticipationConfig) {
      let len = this.reelsData.anticipationConfig.totalElements;
      let anticipArr = [];
      for (let k = 0; k < len; k++) {
        let element = UIUtil.getElement(this.reelsData.anticipationConfig.element);
        this.anticipationContainer.addChild(element);
        element.stopAnimation();
        element.visible = false;
        this.anticipationMoviesArray.push(element);
        this.anticipationContainer.addChild(element);
        anticipArr.push(element);
      }
      this.rePosAncipation(anticipArr);
    }
  }
  // ─────────────────────────────────────────────
  // Layout / resize
  // ─────────────────────────────────────────────

  protected resizeView(): void {
    UIUtil.adjustForMobile(this.reelFrame);
    if (this.reelFrameTop) {
      UIUtil.adjustForMobile(this.reelFrameTop);
      UIUtil.adjustForMobile(this.reelFrameFlowerTop);
      UIUtil.adjustForMobile(this.tickerComp);
      UIUtil.adjustForMobile(this.sideStarBar);
      UIUtil.adjustForMobile(this.bigStar);
      this.respinCountText.x = this.bigStar.x;
      this.respinCountText.y = this.bigStar.y;
      UIUtil.adjustForMobile(this.maskRect);
      UIUtil.adjustForMobile(this.Pinata);
      UIUtil.adjustForMobile(this.StarPinata);
      UIUtil.adjustForMobile(this.mulText);
      UIUtil.adjustForMobile(this.winNumberContainer);
      UIUtil.adjustElement(this.respinBGRect);
      this.coverRectArr.forEach((element, k) => {
        UIUtil.adjustForMobile(element);
        UIUtil.adjustWidthHeightForMobile(element);
      });
    }
    if (this.reelsData.reelContainerPos) {
      this.applyReelContainerPos();
    }
    if (this.paytableRect) {
      if (DeviceProxy.config.isDevice) {
        if (DeviceProxy.config.isPortrait) {
          this.paytableRect.y = 121;
        } else {
          this.paytableRect.y = 155;
        }
      }
    }
    this.starComp && this.starComp.resizeViewComponents(this.symbolsArray);
  }

  protected repositionView(): void {
    this.setDeviceWisePositionData();
    this.pinata && this.pinata.reposition();
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let j = 0; j < this.symbolsArray[k].length; j++) {
        const symb = this.symbolsArray[k][j];
        if (this.reelsData.symbolScale) {
          symb.scale.set(this.reelsData.symbolScale);
        }
        symb.x = this.reelsData.reelPositionX[k];
        symb.y = this.reelsData.isFixedSymbol ? j * this.reelsData.symbolHeight : (j - 1) * this.reelsData.symbolHeight;
      }
    }

    if (this.reelsData.reelContainerPos) {
      this.applyReelContainerPos();
    }
    this.rePosAncipation(this.anticipationMoviesArray);
  }
  rePosAncipation(anticipationArray: PixSpine[]): void {
    if (anticipationArray && anticipationArray.length) {
      if (DeviceProxy.isDesktop()) {
        anticipationArray.forEach((element, index) => {
          const anticipationConfig = this.reelsData.anticipationConfig.positions[index];
          element.x = anticipationConfig.x;
          element.y = anticipationConfig.y;
          if (anticipationConfig.scale) {
            element.scale.set(anticipationConfig.scale.x, anticipationConfig.scale.y);
          }
        });
      } else {
        if (DeviceProxy.config.isPortrait) {
          anticipationArray.forEach((element, index) => {
            const anticipationConfig = this.reelsData.anticipationConfig.positions[index];
            element.x = anticipationConfig.px;
            element.y = anticipationConfig.py;
            if (anticipationConfig.pScale) {
              element.scale.set(anticipationConfig.pScale.x, anticipationConfig.pScale.y);
            }
          });
        } else {
          anticipationArray.forEach((element, index) => {
            const anticipationConfig = this.reelsData.anticipationConfig.positions[index];
            element.x = anticipationConfig.lx;
            element.y = anticipationConfig.ly;
            if (anticipationConfig.pScale) {
              element.scale.set(anticipationConfig.lScale.x, anticipationConfig.lScale.y);
            }
          });
        }
      }
    }
  }
  private applyReelContainerPos(): void {
    const pos = this.reelsData.reelContainerPos;
    this.symbolsContainer.x = pos.x;
    this.symbolsContainer.y = pos.y;
    this.winSymbolsContainer.x = pos.x;
    this.winSymbolsContainer.y = pos.y;
    this.paytableSymbolContainer.x = pos.x;
    this.paytableSymbolContainer.y = pos.y;
  }
}
