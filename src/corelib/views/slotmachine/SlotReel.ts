import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import ReelSymbolV2 from "@core/views/slotmachine/ReelSymbolV2";
import { PixView } from "@core/pixiwrapper/PixView";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { Ticker } from "pixi.js";
import WinController from "@core/views/slotmachine/WinController";
import { LineWinAmountComp } from "@core/views/comps/LineWinAmountComp";
import { GameProxy } from "@core/models/GameConfigProxy";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { Util } from "@core/utils/UtilService";
import { appModel } from "@core/models/services/AppModelService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { StateManager } from "@core/states/StateManagerService";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { Elastic } from "gsap/gsap-core";
import { ReelFrameComp } from "@core/views/comps/ReelFrameComp";
import { SymbolPayoutComp } from "@brand/views/comps/SymbolPayoutComp";
import { UIUtil } from "@core/utils/UIUtilService";
import { i, j, k } from "vite/dist/node/types.d-aGj9QkWt";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { ObjectPool } from "../../utils/ObjectPool";
import SpineAnimComp from "../comps/SpineAnimComp";
import { TextComp } from "../comps/TextComp";
import { PixSpine } from "@core/pixiwrapper/PixSpine";

const reelSpinStartGap = 100;
const customEase = Elastic.easeOut.config(1.4, 0.6);

export default class SlotReel extends ResponsesiveChildrenView {
  get reelsData(): any {
    return this._reelsData;
  }

  set reelsData(value: any) {
    this._reelsData = value;
  }
  protected isTurbo: boolean = false;
  protected isDoubleTurbo: boolean = false;
  protected startAnticipationSymbolCount: boolean[];
  protected totalSymbols: number[];
  protected currentReel: number;
  protected stopStarted: boolean[];
  public reelsCompleted: boolean[];
  protected startAnticipationReel: boolean[];
  protected symbolPassedCounterArray: number[];
  protected symbolsArray: ReelSymbolV2[][] = [];
  protected scatterAnticipArray: number[][] = [];
  protected anticipationMoviesArray: PixSpine[] = [];
  protected reelSpinningState: number[];
  protected isReelSpinning: boolean[];
  protected anticipationRunning: boolean[];
  protected spinStarted: boolean = false;
  protected spinningSpeed: number = 50;
  protected movingUpSpeed: number = 10;
  protected maxSpeed: number = 70;
  protected minSpeed: number = 70;
  protected reelStopGap: number = 200;
  protected maxUpY: number = -80;
  protected maxDownY: number = 80;
  protected jerkDuration: number = 0.25;
  protected numberOfStoppedReels: number = 0;
  protected finalSymbols: string[][] = [];
  protected idleAnimTimeoutId: any;
  protected gameLogo: PixSprite;
  protected bgSymbolPool: ObjectPool<SpineAnimComp>;
  protected explosionAnimPool: ObjectPool<SpineAnimComp>;
  protected frameAnimPool: ObjectPool<SpineAnimComp>;
  protected symbolFramePools: Map<string, ObjectPool<SpineAnimComp>> = new Map();
  protected paylinePool: ObjectPool<SpineAnimComp>;
  protected mulTextPool: ObjectPool<TextComp>;
  protected clearTimeOut: any[] = [];

  protected paytableSymbolContainer: PixView;
  protected symbolsContainer: PixView;
  protected winSymbolsContainer: PixView;
  private _reelsData: any;
  protected reelsIndexes: number[];
  protected maskRect: PixGraphics;
  protected ticker: Ticker;
  protected winController: WinController;
  protected quickSpinStarted: boolean;
  protected speedFactor: number;
  protected lineWinAmountComp: LineWinAmountComp;
  public reelFrame: ReelFrameComp;
  protected symbolPayoutComp: any;
  protected currentPayoutSymbol: ReelSymbolV2;
  protected payoutTimeoutId: any;
  protected modalRect: PixGraphics;
  protected spinResponseReceived: boolean;
  protected winLineContainer: PixView;
  protected winNumberContainer: PixView;
  protected anticipationContainer: PixView;
  protected reelSpinningSpeed: number[] = [];
  protected pendingQuickStop: boolean[] = [];

  constructor(configData: any) {
    super(configData);
    this.isReelSpinning = [false, false, false, false, false];
    this.symbolsContainer = this.elementsList["symbolsContainer"];
    this.anticipationContainer = this.elementsList["anticipationContainer"];
    this.winSymbolsContainer = this.elementsList["winSymbolsContainer"];
    this.lineWinAmountComp = this.elementsList["lineWinAmountComp"];
    this.reelFrame = this.elementsList["reelBG"];
    this.paytableSymbolContainer = this.elementsList["paytableSymbolContainer"];
    this.symbolPayoutComp = this.paytableSymbolContainer.elementsList["symbolPayoutComp"];
    this.winLineContainer = this.elementsList["winLineContainer"];
    this.winNumberContainer = this.elementsList["winNumberContainer"];
    this.modalRect = this.elementsList["modalRect"];
    this.modalRect.alpha = 0;
    this.gameLogo = this.elementsList["gameLogo"];
    this.resetWinAmountPos();
    UIUtil.setClickable(this.modalRect, false);
    UIUtil.addInteraction(this.modalRect, this.hidePayout.bind(this));

    this.reelsData = this.configData.data;
    this.reelSpinningState = [];
    this.resetSpinParams();
    this.bgSymbolPool = this.reelsData.symbolBGData
      ? new ObjectPool<SpineAnimComp>(
          () => new SpineAnimComp(this.reelsData.symbolBGData),
          this.reelsData.symbBGPoolSize,
        )
      : null;
    this.explosionAnimPool = this.reelsData.symbolExplosionAnimData
      ? new ObjectPool<SpineAnimComp>(
          () => new SpineAnimComp(this.reelsData.symbolExplosionAnimData),
          this.reelsData.symbExplosionPoolSize,
        )
      : null;
    this.frameAnimPool = this.reelsData.symbolFrameAnimData
      ? new ObjectPool<SpineAnimComp>(
          () => new SpineAnimComp(this.reelsData.symbolFrameAnimData),
          this.reelsData.symbFramePoolSize,
        )
      : null;
    this.paylinePool = this.reelsData.winLineData
      ? new ObjectPool<SpineAnimComp>(
          () => new SpineAnimComp([this.reelsData.winLineData]),
          this.reelsData.winLineData.winLinePool,
        )
      : null;
    this.mulTextPool = this.reelsData.multiplierTextData
      ? new ObjectPool<TextComp>(
          () => new TextComp(this.reelsData.multiplierTextData),
          this.reelsData.multiplierTextData.poolSize,
        )
      : null;
    Object.entries(this.reelsData.symbolsData).forEach(([symbolId, symbolData]: [string, any]) => {
      const symbArr = symbolId.split("_");
      if (symbArr.length > 1 && symbArr[1] == "G") {
        return;
      }
      const symbData = symbolData.winAnimation;
      if (!symbData) return;
      symbData.name = symbolData.name;
      this.symbolFramePools.set(
        symbolId, // key from Object.entries — 'WD', 'H1' etc
        new ObjectPool<SpineAnimComp>(
          () => new SpineAnimComp([symbData]),
          symbData.symbolPool, // symbolPool is inside winAnimation
        ),
      );
    });
    GameProxy.config.symbolsData = this.reelsData.symbolsData;
    GameProxy.config.winLineData = this.reelsData.winLineData;

    EventHandler.addEventListener(SlotEvents.START_SPIN, this.startSpin.bind(this));
    EventHandler.addEventListener(SlotEvents.QUICK_STOP_SPIN, this.stopSpinQuick.bind(this));
    EventHandler.addEventListener(SlotEvents.STOP_SPIN_AFTER_RESPONSE, this.startStoppingSpin.bind(this));
    EventHandler.addEventListener(SlotEvents.RENDER_UNFINISHED_REEL, this.renderUnfinishedReel.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_SYMBOL_IDLE_ANIMATION, this.restartIdleAnim.bind(this));
    EventHandler.addEventListener(SlotEvents.IDLE_STATE_ENTRY, this.onIdleStateEntry.bind(this));
    EventHandler.addEventListener("ON_SYMBOL_CLICK", this.onSymbolClicked.bind(this));

    this.winController = new this.configData.winController({
      reels: this.reelsData.noOfReels,
      rows: this.reelsData.noOfRows,
    });
    this.winController.symbolsContainer = this.symbolsContainer;
    this.winController.winSymbolsContainer = this.winSymbolsContainer;
    this.winController.lineWinAmountComp = this.lineWinAmountComp;
    this.createReel();
    this.resizeView();

    this.ticker = new Ticker();
    this.ticker.maxFPS = 60;
    //this.ticker.stop();
    //this.ticker.start();
    this.createAnticipations();
    this.ticker.add(this.spinReel.bind(this));
    this.symbolPayoutComp.storeReelsData({ reelsData: this.reelsData });
  }
  protected resetWinAmountPos(): void {
    UIUtil.setPosition(this.lineWinAmountComp, this.reelFrame.width / 2, this.reelFrame.height / 1.7);
    this.lineWinAmountComp.reset();
  }
  // show
  protected showSymbolPoolAnim(
    symbolId: string,
    container: PixView,
    x: number,
    y: number,
    spineName: string,
    animName: string,
    loop: boolean = false,
    index: number = -1,
    skin: string,
    timeScale: number = 1,
  ): void {
    const pool = this.getSymbolPool(symbolId);
    if (!pool) return;
    const anim = pool.acquire(container, index);
    anim.x = x;
    anim.y = y;
    anim.play({ spineName, animName, loop, skinName: skin, timeScale });
  }

  protected moveSymbolsToSymbolContainer() {}
  // hide all from container for specific symbol type
  protected hideSymbolPoolAnimsAll(symbolId: string, container: PixView): void {
    this.getSymbolPool(symbolId)?.releaseFromContainer(container);
  }

  // hide first inUse for specific symbol type
  protected hideSymbolPoolAnim(symbolId: string): void {
    const pool = this.getSymbolPool(symbolId);
    if (!pool || !pool.firstInUse) return;
    pool.release(pool.firstInUse);
  }

  // helper
  protected getSymbolPool(symbolId: string): ObjectPool<SpineAnimComp> | undefined {
    return this.symbolFramePools.get(symbolId); // 'WD', 'H1', 'SC' etc
  }
  protected releaseAllSymbolPools(): void {
    this.symbolFramePools.forEach((pool) => pool.releaseAll());
  }
  protected releaseAllSymbolPoolsFromContainer(container: PixView): void {
    this.symbolFramePools.forEach((pool) => pool.releaseFromContainer(container));
  }
  // show
  protected showPoolAnims({
    poolElement,
    container,
    x,
    y,
    spineName,
    animName,
    loop = false,
    index,
    skin = "default",
    timeScale = 1,
    Scale = 1,
  }: {
    poolElement: any;
    container: PixView;
    x: number;
    y: number;
    spineName: string;
    animName: string;
    loop?: boolean;
    index: number;
    skin?: string;
    timeScale?: number;
    Scale?: number;
  }): void {
    if (!poolElement) return;

    // poolElement.releaseFromContainer(container);
    const anim = poolElement.acquire(container, index);
    anim.x = x;
    anim.y = y;
    anim.scale.x = anim.scale.y = Scale;
    anim.play({ spineName, animName, loop, skinName: skin, timeScale });
  }

  // hide
  protected hideBGAnimsAll(poolElement: any, container: PixView): void {
    poolElement?.releaseFromContainer(container);
  }
  protected hideBGAnims(poolElement: any, container: PixView): void {
    if (poolElement.inUse.length > 0) {
      poolElement.release(poolElement.inUse[0], container);
    }
  }
  // show
  protected showPoolText(
    poolElement: ObjectPool<TextComp>,
    container: PixView,
    x: number,
    y: number,
    value: string | number,
    prefix: string = "",
    suffix: string = "",
    index: number = -1,
  ): void {
    if (!poolElement) return;
    const text = poolElement.acquire(container, index);
    text.x = x;
    text.y = y;
    text.setValue(value, prefix, suffix);
  }

  // hide all from container
  protected hidePoolTextAll(poolElement: ObjectPool<TextComp>, container: PixView): void {
    poolElement?.releaseFromContainer(container);
  }

  // hide first inUse
  protected hidePoolText(poolElement: ObjectPool<TextComp>): void {
    if (poolElement.firstInUse) {
      poolElement.release(poolElement.firstInUse);
    }
  }
  public restartIdleAnim(): void {
    this.showIdleAnim(true);
  }

  protected showIdleAnim(flag: boolean = true): void {
    if (flag) {
      clearTimeout(this.idleAnimTimeoutId);
      this.idleAnimTimeoutId = setTimeout(this.showIdleAnimInSymbols.bind(this), 2500);
    } else {
      clearTimeout(this.idleAnimTimeoutId);
    }
  }

  protected showIdleAnimInSymbols(): void {
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      let row: number = 0;
      if (this.reelsData.isFixedSymbol) {
        row = Util.getRandomRange(0, this.reelsData.noOfRows - 1);
      } else {
        row = Util.getRandomRange(1, this.reelsData.noOfRows);
      }

      this.symbolsArray[k][row].showIdle();
    }
    this.showIdleAnim(true);
  }

  protected renderUnfinishedReel(): void {
    const reelsview = appModel.getUnfinishedReel();
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let j = 1; j <= this.reelsData.noOfRows; j++) {
        const symb = reelsview[k][j - 1];
        this.symbolsArray[k][j].setNewSymbol(this.reelsData.symbolsData[reelsview[k][j - 1]], k);
      }
    }
    this.showIdleAnim(false);
  }
  protected createReel() {
    // Keep for backward compatibility, but recommend using setReels instead
    this.reelsIndexes = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      if (this.reelsData.initialReelStop && this.reelsData.initialReelStop.length > 0) {
        this.reelsIndexes.push(this.reelsData.initialReelStop[k]);
      } else {
        this.reelsIndexes.push(Util.getRandomRange(0, this.reelsData.reelsConfig.maingame[k].length - 1));
      }
    }
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolsArray[k] = [];
      this.reelSpinningState.push(0);
      const rows: number = this.reelsData.isFixedSymbol ? this.reelsData.noOfRows : this.reelsData.noOfRows + 2;
      for (let j = 0; j < rows; j++) {
        const symb = this.getNextSymbol(k);
        this.symbolsContainer.addChild(symb);
        this.symbolsArray[k].push(symb);
        // UIUtil.addInteraction(symb, this.onSymbolClicked.bind(this, symb));
      }
    }
    this.winController.symbolsArray = this.symbolsArray;
    this.createReelMask();
    this.repositionView();
    this.showHideExtraSymbols();
  }

  protected onIdleStateEntry(): void {
    this.showHideExtraSymbols(false);
    this.setSymbolsClickable(true);
  }

  protected createReelMask(): void {
    this.maskRect = this.elementsList["maskRect"];
    this.symbolsContainer.mask = this.maskRect;
    // this.maskRect.visible = false;
  }

  protected showHideExtraSymbols(flag: boolean = false): void {
    if (this.reelsData.isFixedSymbol) {
      return;
    }
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolsArray[k][0].visible = flag;
      this.symbolsArray[k][this.symbolsArray[k].length - 1].visible = flag;
    }
  }
  protected checkAnticipation(reelno): number[] {
    if (appModel.turboMode || this.reelsData.anticipationConfig == null) {
      return [0];
    }
    if (this.scatterAnticipArray && this.scatterAnticipArray[reelno] != undefined) {
      return this.scatterAnticipArray[reelno];
    } else {
      return [0];
    }
  }
  protected startSpin(): void {
    this.moveSymbolsToSymbolContainer();
    this.setSymbolsClickable(false);
    this.showIdleAnim(false);
    this.resetSpinParams();
    this.hidePayout();
    this.quickSpinStarted = false;
    this.numberOfStoppedReels = 0;
    this.spinStarted = true;
    this.showHideExtraSymbols(true);
    this.anticipationRunning = [];
    this.symbolPassedCounterArray = [];
    this.stopStarted = [];
    this.reelSpinningState = [];
    this.isReelSpinning = [];
    this.startAnticipationReel = [];
    this.reelsCompleted = [];
    this.currentReel = 0;
    this.spinResponseReceived = false;
    this.totalSymbols = [];
    this.startAnticipationSymbolCount = [];
    if (this.clearTimeOut.length > 0) {
      for (let k = 0; k < this.clearTimeOut.length; k++) {
        clearTimeout(this.clearTimeOut[k]);
      }
      this.clearTimeOut = [];
    }
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolPassedCounterArray[k] = 0;
      this.startAnticipationSymbolCount[k] = false;
      this.anticipationRunning[k] = false;
      this.stopStarted[k] = false;
      this.reelSpinningState[k] = -1;
      this.reelsCompleted[k] = false;
      this.symbolPassedCounterArray[k] = 0;
      this.startAnticipationReel[k] = false;
      this.totalSymbols = this.reelsData.noOfRows + 1;
      this.isReelSpinning[k] = true;
      this.startReelStripSpin(k)
    }
    this.ticker.start();
  }

protected startReelStripSpin(reelno: number): void {
  if (this.quickSpinStarted) return;
  this.reelSpinningState[reelno] = 1; // transitions to pull-back state
  this.moveReelUp(reelno, 0); // pass reel index for delay calc
}

  protected spinReel(ticker: Ticker): void {
    if (this.spinStarted) {
      for (let k = 0; k < this.reelsData.noOfReels; k++) {
        if (this.reelSpinningState[k]) {
          this.moveStripSymbols(k, ticker.deltaTime);
        }
      }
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
      case 4:
        this.doFinalStop(reelno, delta);
        break;
      case 5:
        this.showFinalJerk(reelno);
        break;
      default:
        break;
    }
  }
  protected moveReelUp(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    for (let k = 0; k < len; k++) {
      symbols[k].stopIdleAnim();
      symbols[k].y -= this.movingUpSpeed * delta;
    }
    if (symbols[1].y < this.maxUpY) {
      this.reelSpinningState[reelno] = 2;
      for (let k = 0; k < len; k++) {
        symbols[k].setBlurredTexture();
      }
    }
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
      symbols[k].y += this.maxSpeed;
    }

    const lastSymbol = symbols[symbols.length - 1];
    if (lastSymbol.y > this.reelsData.reelHeight) {
      lastSymbol.setNewSymbol(this.getNextSymbolData(reelno), reelno);
      lastSymbol.y = symbols[0].y - this.reelsData.symbolHeight;
      symbols.splice(symbols.length - 1, 1);
      symbols.unshift(lastSymbol);
      if (this.currentReel == reelno) {
        this.symbolPassedCounterArray[reelno] += 1;
        this.checkToStopReelStrip(reelno);
      }
    }
  }

  // ----------- stop spin --------------------
  protected startStoppingSpin(): void {
    if (this.quickSpinStarted) {
      return;
    }
    this.spinResponseReceived = true;
    if (appModel.turboMode || appModel.doubleTurboMode) {
      this.stopSpinQuick();
      return;
    }
    this.createScatterAnticipationArray();
    const reels = appModel.getReelsView();
    this.finalSymbols = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.finalSymbols[k] = Util.cloneArray(reels[k]);
      this.finalSymbols[k].unshift(this.getRandomSymbolName(k));
      this.finalSymbols[k].push(this.getRandomSymbolName(k));
    }
    this.checkToStopReelStrip(0);
  }
  protected stopReelStrip(reelno: number): void {
    if (this.quickSpinStarted) {
      return;
    }
    this.reelSpinningState[reelno] = 3;
  }
  protected stoppingReelStrip(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];

    // ← decelerate per-reel speed independently
    if (this.reelSpinningSpeed[reelno] > this.minSpeed) {
      this.reelSpinningSpeed[reelno] -= this.speedFactor;
    } else {
      this.reelSpinningSpeed[reelno] = this.minSpeed;
    }

    const len = symbols.length;
    for (let k = 0; k < len; k++) {
      const speed = this.anticipationRunning[reelno]
        ? this.reelSpinningSpeed[reelno] * 2 * delta
        : this.reelSpinningSpeed[reelno] * delta;
      symbols[k].y += speed;
    }

    const lastSymbol = symbols[symbols.length - 1];
    if (lastSymbol.y > this.reelsData.reelHeight * 1.1) {
      if (this.finalSymbols[reelno].length == 0) {
        this.reelSpinningState[reelno] = 4;
      } else {
        const symb = this.finalSymbols[reelno].pop();
        const newSymbolType = this.reelsData.symbolsData[symb];
        if (newSymbolType == null) {
          throw new Error("There is no new symbol to spin on the queue.");
        }
        lastSymbol.setNormalTexture();
        lastSymbol.setNewSymbol(newSymbolType, reelno);
        lastSymbol.y = symbols[0].y - this.reelsData.symbolHeight;
        symbols.splice(symbols.length - 1, 1);
        symbols.unshift(lastSymbol);
      }
    }
  }
  protected startAnticipation(reelno: number) {}
  protected doFinalStop(reelno: number, delta: number): void {
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    for (let k = 0; k < len; k++) {
      symbols[k].y += this.reelSpinningSpeed[reelno] * delta; // ← per-reel speed
    }

    const lastSymbol = symbols[1];
    if (lastSymbol.y > this.maxDownY) {
      this.currentReel = reelno + 1;
      this.checkToStopReelStrip(this.currentReel);
      this.reelSpinningState[reelno] = 5;
    }
  }

  protected showFinalJerk(reelno: number): void {
    if (!appModel.getIsFreeSpinsSession()) {
      EventHandler.dispatchEvent(SlotEvents.REELSTRIP_SPIN_JERK, reelno);
    } else {
      EventHandler.dispatchEvent(SlotEvents.REELSTRIP_FREESPIN_JERK, reelno);
    }
    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    for (let k = 0; k < len; k++) {
      if (k == len - 1) {
        AnimationProxy.animateTween(symbols[k], {
          y: (k - 1) * this.reelsData.symbolHeight,
          duration: appModel.turboMode ? this.jerkDuration * 0.5 : this.jerkDuration,
          ease: customEase,
          onComplete: this.onReelStripStopped.bind(this, reelno),
        });
      } else {
        AnimationProxy.animateTween(symbols[k], {
          y: (k - 1) * this.reelsData.symbolHeight,
          duration: appModel.turboMode ? this.jerkDuration * 0.5 : this.jerkDuration,
          ease: customEase,
        });
      }
    }
  }
  protected onReelStripStopped(reelno: number): void {
    this.numberOfStoppedReels++;
    this.isReelSpinning[reelno] = false;
    if (this.numberOfStoppedReels == this.reelsData.noOfReels) {
      this.ticker.stop();
      StateManager.doNextStep();
    }
  }
  protected hideAllAnticipation() {}

  protected stopSpinQuick(): void {
    if (!this.spinStarted || !appModel.gameResult) return;
    this.spinResponseReceived = true;
    this.ticker.stop();
    this.quickSpinStarted = true;

    // Get final symbols from server response
    const reels = appModel.getReelsView();
    this.finalSymbols = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.finalSymbols[k] = Util.cloneArray(reels[k]);
      this.finalSymbols[k].unshift(this.getRandomSymbolName(k));
      this.finalSymbols[k].push(this.getRandomSymbolName(k));
    }
    this.hideAllAnticipation();
    // Stop all reels immediately
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      if (!this.reelsCompleted[k]) {
        this.stopReelQuick(k);
      }
    }
  }

  protected stopReelQuick(reelno: number): void {
    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;

    // Set final symbols - finalSymbols has extra symbols at start and end
    // symbols array: [hidden, visible1, visible2, visible3, hidden]
    // finalSymbols: [random, symbol1, symbol2, symbol3, random]
    if (this.finalSymbols[reelno]) {
      for (let k = 0; k < len; k++) {
        if (this.finalSymbols[reelno][k]) {
          const symbolData = this.reelsData.symbolsData[this.finalSymbols[reelno][k]];
          if (symbolData) {
            symbols[k].setNewSymbol(symbolData, reelno);
          }
        }
      }
    }

    // Clean up symbols
    for (let k = 0; k < len; k++) {
      symbols[k].setNormalTexture();
      symbols[k].cleanUpSymbolWin();
    }

    // Quick jerk animation
    const quickEase = Elastic.easeOut.config(0.8, 0.4);
    const quickDuration = 0.15;

    for (let k = 0; k < len; k++) {
      if (k === len - 1) {
        AnimationProxy.animateTween(symbols[k], {
          duration: quickDuration,
          y: (k - 1) * this.reelsData.symbolHeight,
          ease: quickEase,
          onComplete: this.onReelStripStopped.bind(this, reelno),
        });
      } else {
        AnimationProxy.animateTween(symbols[k], {
          duration: quickDuration,
          y: (k - 1) * this.reelsData.symbolHeight,
          ease: quickEase,
        });
      }
    }
  }
  protected createScatterAnticipationArray() {
    let len = appModel.getReelsView().length;
    let totalScatters = 0;
    this.scatterAnticipArray[0] = [0];
    for (let k = 0; k < len; k++) {
      this.scatterAnticipArray[k] = [];
      let reel = appModel.getReelsView()[k - 1];
      if (reel) {
        let symbLen = reel.length;
        let scattersLen = this.configData.data.anticipationSymbols.length;
        if (scattersLen) {
          for (let p = 0; p < scattersLen; p++) {
            for (let i = 0; i < symbLen; i++) {
              let landinglen = this.configData.data.anticipationSymbols.length;
              if (landinglen) {
                for (let j = 0; j < landinglen; j++) {
                  if (reel[i] === this.configData.data.anticipationSymbols[j]) {
                    totalScatters++;
                  }
                }
              }
            }
            this.scatterAnticipArray[k].push(totalScatters);
          }
        }
      }
    }
  }

  // ---------------- end of spin --------------------
  protected onSymbolClicked(symb: any): void {
    let reelno = null;
    let rowno = null;
    this.symbolsArray.forEach((symbols, reel) => {
      symbols.forEach((symbol, row) => {
        if (symbol === symb && row > 0 && row < symbols.length) {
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
      return;
    }
    this.currentPayoutSymbol = symb;
    UIUtil.setClickable(this.modalRect, true);
    this.modalRect.visible = true;
    this.symbolPayoutComp.visible = true;
    this.symbolPayoutComp.showComp(symb.getSymbolName(), { reelno, rowno, y: symb.y });
    this.currentPayoutSymbol = symb;
  }
  protected hidePayout(): void {
    clearTimeout(this.payoutTimeoutId);
    this.symbolPayoutComp.visible = false;
    EventHandler.dispatchEvent(SlotEvents.HIDE_PAYTABLE);
    this.currentPayoutSymbol = null;
    UIUtil.setClickable(this.modalRect, false);
    this.modalRect.visible = false;
  }
  protected setSymbolsClickable(flag: boolean): void {
    const len1: number = this.symbolsArray.length;
    for (let i = 0; i < len1; i++) {
      const len2 = this.symbolsArray[i].length;
      for (let j = 0; j < len2; j++) {
        this.symbolsArray[i][j].setGuideRectInteractiver(flag);
        flag ? this.symbolsArray[i][j].setSymbolGuideRect() : null;
      }
    }
  }

  protected getRandomSymbolName(reelno: number): string {
    const symbols = this.reelsData.reelsConfig.maingame[reelno];
    return symbols[Util.getRandomRange(0, symbols.length - 1)];
  }
  protected getRandomSymbol(reelno: number) {
    const symbols = this.reelsData.reelsConfig.maingame[reelno];
    const data: any = this.reelsData.symbolsData[symbols[Util.getRandomRange(0, symbols.length - 1)]];
    data.reelNumber = reelno;
    return new this.reelsData.symbolClass({ data: data });
  }
  protected getNextSymbol(reelno: number) {
    const symbol = this.reelsData.reelsConfig.maingame[reelno][this.reelsIndexes[reelno]++];
    //reset to 0 once reaches end
    if (this.reelsIndexes[reelno] > this.reelsData.reelsConfig.maingame[reelno].length - 1) {
      this.reelsIndexes[reelno] = 0;
    }
    const data: any = Util.cloneArray(this.reelsData.symbolsData[symbol]);
    data.reelNumber = reelno;
    return new this.reelsData.symbolClass({ data: data });
  }
  protected getNextSymbolData(reelno: number) {
    const symbol = this.reelsData.reelsConfig.maingame[reelno][this.reelsIndexes[reelno]++];
    //reset to 0 once reaches end
    if (this.reelsIndexes[reelno] > this.reelsData.reelsConfig.maingame[reelno].length - 1) {
      this.reelsIndexes[reelno] = 0;
    }
    const data: any = Util.cloneArray(this.reelsData.symbolsData[symbol]);
    return data;
  }

  public resetReelForError(): void {}
  public showSpinWin(): void {
    this.winController.showSpinWin();
    this.reelFrame?.showWin();
  }
  public clearWin(): void {}
  public clearSpinWin(): void {
    this.clearWin();
    this.winController.clearSpinWin();
  }
  public showLineWin(): void {
    this.winController.showLineWin();
  }
  public showScatterTrigger(): void {
    this.winController.showScatterTrigger();
  }

  // ----------------------------------------------------

  protected resetSpinParams(): void {
    this.movingUpSpeed = 10;
    this.maxSpeed = 80;
    this.minSpeed = 70;
    this.speedFactor = 2;
    this.spinningSpeed = 0;
    this.maxUpY = -120;
    this.maxDownY = 40;
    this.jerkDuration = 0.25;
    this.reelStopGap = 200;
  }

  // -------------------------
  protected repositionView(): void {
    this.setDeviceWisePositionData();
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let j = 0; j < this.symbolsArray[k].length; j++) {
        const symb = this.symbolsArray[k][j];
        if (this.reelsData.symbolScale) {
          symb.scale.set(this.reelsData.symbolScale);
        }
        symb.x = this.reelsData.reelPositionX[k];
        if (this.reelsData.isFixedSymbol) {
          symb.y = j * this.reelsData.symbolHeight;
        } else {
          symb.y = (j - 1) * this.reelsData.symbolHeight;
        }
      }
    }
    if (this.reelsData.reelContainerPos) {
      this.symbolsContainer.x = this.reelsData.reelContainerPos.x;
      this.symbolsContainer.y = this.reelsData.reelContainerPos.y;
      this.winSymbolsContainer.x = this.reelsData.reelContainerPos.x;
      this.winSymbolsContainer.y = this.reelsData.reelContainerPos.y;
      this.paytableSymbolContainer.x = this.reelsData.reelContainerPos.x;
      this.paytableSymbolContainer.y = this.reelsData.reelContainerPos.y;
      this.paytableSymbolContainer.x = this.reelsData.reelContainerPos.x;
      this.paytableSymbolContainer.y = this.reelsData.reelContainerPos.y;
    }
    if (this.anticipationMoviesArray && this.anticipationMoviesArray.length) {
      if (DeviceProxy.isDesktop()) {
        this.anticipationMoviesArray.forEach((element, index) => {
          const anticipationConfig = this.reelsData.anticipationConfig.positions[index];
          element.x = anticipationConfig.x;
          element.y = anticipationConfig.y;
          if (anticipationConfig.scale) {
            element.scale.set(anticipationConfig.scale.x, anticipationConfig.scale.y);
          }
        });
      } else {
        if (DeviceProxy.config.isPortrait) {
          this.anticipationMoviesArray.forEach((element, index) => {
            const anticipationConfig = this.reelsData.anticipationConfig.positions[index];
            element.x = anticipationConfig.px;
            element.y = anticipationConfig.py;
            if (anticipationConfig.pScale) {
              element.scale.set(anticipationConfig.pScale.x, anticipationConfig.pScale.y);
            }
          });
        } else {
          this.anticipationMoviesArray.forEach((element, index) => {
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
  protected showNextAnticipation(reelno: number) {}
  public checkToStopReelStrip(reelno: number) {
    if (reelno == 0) {
      if (
        this.symbolPassedCounterArray[reelno] >=
          GameProxy?.config?.reelSpinSettings?.firstReelSymbolPassCount - this.totalSymbols[reelno] &&
        this.spinResponseReceived
      ) {
        if (!this.stopStarted[reelno]) {
          this.stopStarted[reelno] = true;
          this.reelSpinningState[reelno] = 3;
          // this.addBlurToAllSymbols(false, reelno);
        }
      }
    } else {
      let totalcount = GameProxy?.config?.reelSpinSettings.otherReelsSymbolPassCount - this.totalSymbols[reelno];
      if (DeviceProxy.isDevice()) {
        if (DeviceProxy.config.isPortrait) {
          totalcount = GameProxy?.config?.reelSpinSettings.otherReelsSymbolPassCount - this.totalSymbols[reelno] - 1;
        } else {
          totalcount = GameProxy?.config?.reelSpinSettings.otherReelsSymbolPassCount - this.totalSymbols[reelno];
        }
      }
      if (
        this.symbolPassedCounterArray[reelno] >= totalcount &&
        this.currentReel == reelno &&
        this.spinResponseReceived
      ) {
        const nofScatter = this.checkAnticipation(reelno);
        if (!this.startAnticipationSymbolCount[reelno] && nofScatter && nofScatter[0] > 1) {
          EventHandler.dispatchEvent("PLAY_ANTICIPATION_SOUND");
          this.showNextAnticipation(reelno);
          this.startAnticipationSymbolCount[reelno] = true;
          this.symbolPassedCounterArray[reelno] = 0;
          // this.destroyAnticipation(reelno);
          return;
        }
        if (!this.stopStarted[reelno] && this.reelSpinningState[reelno] == 2) {
          this.reelSpinningState[reelno] = 3;
          this.stopStarted[reelno] = true;
        }
      }
    }
  }

  protected setDeviceWisePositionData(): void {
    if (DeviceProxy.isDesktop()) {
      for (const p in this.reelsData.deviceLayout.Desktop) {
        this.reelsData[p] = this.reelsData.deviceLayout.Desktop[p];
      }
    } else {
      if (DeviceProxy.config.isPortrait) {
        for (const p in this.reelsData.deviceLayout.Portrait) {
          this.reelsData[p] = this.reelsData.deviceLayout.Portrait[p];
        }
      } else {
        for (const p in this.reelsData.deviceLayout.Landscape) {
          this.reelsData[p] = this.reelsData.deviceLayout.Landscape[p];
        }
      }
    }
    this.winController.reelsData = this.reelsData;
  }
  protected destroyAnticipation(reelno) {
    if (this.anticipationMoviesArray && this.anticipationMoviesArray[reelno]) {
      AnimationProxy.animateTween(this.anticipationMoviesArray[reelno], {
        duration: 0.5,
        alpha: 0,
        onComplete: this.hideAnticipationStrip.bind(this, reelno),
      });
    }
  }
  protected createAnticipations() {
    if (this.reelsData.anticipationConfig) {
      let len = this.reelsData.anticipationConfig.totalElements;
      for (let k = 0; k < len; k++) {
        let element = UIUtil.getElement(this.reelsData.anticipationConfig.element);
        this.anticipationContainer.addChild(element);
        // element.x = this.reelsData.anticipationConfig.positions[k].x;
        // element.y = this.reelsData.anticipationConfig.positions[k].y;
        // element.scale.set(this.reelsData.anticipationConfig.positions[k].scale.x, this.reelsData.anticipationConfig.positions[k].scale.y);
        element.stopAnimation();
        element.visible = false;
        this.anticipationMoviesArray.push(element);
        this.anticipationContainer.addChild(element);
      }
      this.addChild(this.anticipationContainer);
    }
  }
  protected hideAnticipationStrip(reelno) {
    if (this.configData.anticipationConfig) {
      this.anticipationMoviesArray[reelno].stopAnimation();
      this.anticipationMoviesArray[reelno].visible = false;
      this.anticipationMoviesArray[reelno].alpha = 1;
      if (reelno == this.configData.data.noOfReels - 1) {
        EventHandler.dispatchEvent(SlotEvents.STOP_ANTICIPATION_SOUND);
      }
    }
  }
}
