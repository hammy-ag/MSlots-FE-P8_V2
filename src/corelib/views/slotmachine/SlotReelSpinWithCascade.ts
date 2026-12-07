import { Util } from "@core/utils/UtilService";
import { appModel } from "@core/models/services/AppModelService";
import SlotReel from "@core/views/slotmachine/SlotReel";
import ReelSymbolV2 from "@core/views/slotmachine/ReelSymbolV2";
import { SlotEvents } from "@core/events/SlotEvents";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { StateManager } from "@core/states/StateManagerService";
import { MultiplierComp } from "@game/views/comps/MultiplierComp";
import { gsap } from "gsap";
import { STATES } from "@core/states/StateConstants";
import { GameProxy } from "@core/models/GameConfigProxy";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
type BlastSymbol = {
  reelIndex: number;
  rowIndex: number;
  symbol: ReelSymbolV2;
  initialScaleX: number;
  initialScaleY: number;
};

type ConvertedJWildPosition = {
  position: [number, number];
  prevSymbol: string;
};

export default class SlotReelSpinWithCascade extends SlotReel {
  protected fallingOutDuration = 0.4;
  protected fallingInDuration = 0.4;
  protected fallingCounter = 0;
  protected totalBlasts = 0;
  protected blastIndex = 0;
  protected fallRotation = 5;
  protected totalNewSymbolsToCascade = 0;
  protected newSymbolCascadeIndex = 0;
  protected symbEase = "back.out(1.6)";
  protected symbolFallingIndex = 0;
  protected moveArray: Array<Array<number>>;
  protected newExploadedSymbolIndexes: Array<Array<number>>;
  protected totalCascades = 0;
  protected cascadeIndex = 0;
  protected freeSpinSession: boolean = false;
  protected allSymbolsFallen = false;
  protected spinResponseReceived = false;
  protected isStopSpinButtonClick: boolean = false;
  protected timeoutIds: any[] = [];
  protected explodedSymbolsIndexes: any[];
  protected totalSymbol: number;

  constructor(configData: any) {
    super(configData);
    this.timeoutIds = [];
    this.totalSymbol = this.reelsData.noOfReels * this.reelsData.noOfRows;
    EventHandler.addEventListener(SlotEvents.BLAST_SYMBOLS, this.showBlastAnim.bind(this));
    // EventHandler.addEventListener(SlotEvents.CASCADE_SYMBOLS, this.showNewSymbolsCascadeIn.bind(this));
  }
  protected startSpin(): void {
    if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {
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
      // initialize per-reel speed
      this.reelSpinningSpeed = [];
      for (let i = 0; i < this.reelsData.noOfReels; i++) {
        this.reelSpinningSpeed[i] = this.spinningSpeed; // copy initial speed for each reel
      }
      if (this.clearTimeOut.length > 0) {
        for (let k = 0; k < this.clearTimeOut.length; k++) {
          clearTimeout(this.clearTimeOut[k]);
        }
        this.clearTimeOut = [];
      }
      for (let k = 0; k < this.reelsData.noOfReels; k++) {
        this.symbolPassedCounterArray[k] = 0;
        this.startReelStripSpin(k); 
        this.startAnticipationSymbolCount[k] = false;
        this.anticipationRunning[k] = false;
        this.stopStarted[k] = false;
        this.reelSpinningState[k] = -1;
        this.reelsCompleted[k] = false;
        this.symbolPassedCounterArray[k] = 0;
        this.startAnticipationReel[k] = false;
        this.totalSymbols = this.reelsData.noOfRows + 1;
        this.isReelSpinning[k] = true;
        // // setTimeout(
        // this.startReelStripSpin(k);
        //   appModel.turboMode ? k * reelSpinStartGap * 0.25 : k * reelSpinStartGap,
        // // );
      }
      this.ticker.start();
    } else {
      super.startSpin();
    }
  }
  protected renderUnfinishedReel(): void {
    const reelsview = appModel.getUnfinishedCascadeReel();
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let j = 1; j <= this.reelsData.noOfRows; j++) {
        this.symbolsArray[k][j].setNewSymbol(this.reelsData.symbolsData[reelsview[k][j - 1]], k);
      }
    }
    this.showIdleAnim(false);
  }

  public resetReelForError(): void {
    gsap.globalTimeline.clear();
    this.ticker.stop();
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let i = 0; i < this.reelsData.noOfRows + 2; i++) {
        const symb = this.symbolsArray[k][i];
        const newSymbolData = this.getNextSymbolData(k);
        symb.setNewSymbol(newSymbolData, k);
        symb.setNormalTexture();
        symb.y = this.reelsData.symbolPositionY ? this.reelsData.symbolPositionY[i] : i * this.reelsData.symbolHeight;
      }
    }
    EventHandler.dispatchEvent(SlotEvents.REELSPIN_COMPLETED);
  }
  protected stopSpinQuick(): void {
    if (!this.spinStarted || !appModel.gameResult) return;
    this.ticker.stop();
    this.quickSpinStarted = true;

    // Get final symbols from server response
    const reels = appModel.getCascadeReelsView();
    this.finalSymbols = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.finalSymbols[k] = Util.cloneArray(reels[k]);
      this.finalSymbols[k].unshift(this.getRandomSymbolName(k));
      this.finalSymbols[k].push(this.getRandomSymbolName(k));
    }
    // Stop all reels immediately
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.stopReelQuick(k);
    }
  }
  protected doSpinning(reelno: number, delta: number): void {
    super.doSpinning(reelno, delta);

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
  protected stopReelQuick(reelno: number): void {
    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    
    for (let i = 0; i < len; i++) {
        this.hideBGAnimsAll(this.bgSymbolPool, symbols[i]);
        this.hideBGAnimsAll(this.frameAnimPool, symbols[i]);
        this.hidePoolTextAll(this.mulTextPool, symbols[i]);
        this.releaseAllSymbolPoolsFromContainer(symbols[i]);
        symbols[i].toggleSymbolTexture(true);
    }

    const overshoot = 1 + GameProxy?.config?.reelSpinSettings?.reelReboundValue * 20;
    const reelEase = gsap.parseEase(`back.out(${overshoot})`);
    const value = appModel.doubleTurboMode ? 75 : 100;
    const distanceBack = GameProxy?.config?.reelSpinSettings?.reelReboundValue * value;
    const quickDuration: number = appModel.doubleTurboMode
      ? GameProxy?.config?.reelSpinSettings?.reboundSpeedValue / 2
      : GameProxy?.config?.reelSpinSettings?.reboundSpeedValue;

    // Align to 1.75 baseline
    for (let k = 0; k < len; k++) {
      symbols[k].y = (k - 1.75) * this.reelsData.symbolHeight;
    }

    for (let k = 0; k < len; k++) {
      const finalY = (k - 1) * this.reelsData.symbolHeight;
      if (k === len - 1) {
        AnimationProxy.animateTween(symbols[k], {
          duration: quickDuration,
          y: finalY,
          ease: reelEase,
          onComplete: () => {
            symbols[k].y = finalY;
            this.onReelStripStopped(reelno);
          },
        });
      } else {
        AnimationProxy.animateTween(symbols[k], {
          duration: quickDuration,
          y: finalY,
          ease: reelEase,
          onComplete: () => {
            symbols[k].y = finalY;
          },
        });
      }
    }
  }
  protected resetSpinParams(): void {
    this.movingUpSpeed = 10;
    this.maxSpeed = 80;
    this.minSpeed = 70;
    this.speedFactor = this.maxSpeed - 1;
    this.spinningSpeed = 0;
    this.maxUpY = -120;
    this.maxDownY = 40;
    this.jerkDuration = 0.25;
    this.reelStopGap = 200;
  }
  protected showFinalJerk(reelno: number): void {
    this.reelSpinningState[reelno] = 0;
    const symbols = this.symbolsArray[reelno];
    const len = symbols.length;
    const reelview = this.getFinalReelView(this.getReelView());
    for (let k = 0; k < len; k++) {
      const symb = reelview[reelno][k].split("_");
      if (symb.length > 1 && symb[2] === "G") {
        const skinName = symb[1] === "1" ? "0" : "1";
        this.showPoolAnims({
          poolElement: this.bgSymbolPool,
          container: symbols[k],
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
          container: symbols[k],
          x: 0,
          y: 0,
          spineName: "FrameFace",
          animName: "land",
          loop: false,
          index: -1,
          skin: skinName,
        });
        const multVal = symb[1] === "1" ? "" : symb[1];
        multVal === "" ? "" : this.showPoolText(this.mulTextPool, symbols[k], 0, 95, multVal, "x", "", -1);
      }
      const newSymbolType = this.reelsData.symbolsData[symb[0]];
      symbols[k].setNormalTexture();
      symbols[k].setNewSymbol(newSymbolType, reelno);
      if (k == len - 1) {
        AnimationProxy.animateTween(symbols[k], {
          y: (k - 1) * this.reelsData.symbolHeight,
          duration: appModel.turboMode ? this.jerkDuration * 0.5 : this.jerkDuration,
          ease: this.symbEase,
          onComplete: () => {
            this.reelsCompleted[reelno] = true;
            this.onReelStripStopped(reelno);
          },
        });
      } else {
        AnimationProxy.animateTween(symbols[k], {
          y: (k - 1) * this.reelsData.symbolHeight,
          duration: appModel.turboMode ? this.jerkDuration * 0.5 : this.jerkDuration,
          ease: this.symbEase,
        });
      }
    }
  }
  protected startStoppingSpin(): void {
    if (this.quickSpinStarted) return;
    if (appModel.turboMode || appModel.doubleTurboMode) {
      this.stopSpinQuick();
      return;
    }

    const reels = appModel.getCascadeReelsView();
    if (!reels) {
      console.error("CASCADE: ReelsView is undefined!");
      return;
    }

    this.finalSymbols = reels.map((reel: string[], reelIndex: number) => {
      const symbols = Util.cloneArray(reel);
      symbols.unshift(this.getRandomSymbolName(reelIndex));
      symbols.push(this.getRandomSymbolName(reelIndex));
      return symbols;
    });

    const stopGap = appModel.turboMode ? this.reelStopGap * 0.25 : this.reelStopGap;
    this.finalSymbols.forEach((_, reelIndex) =>
      setTimeout(this.stopReelStrip.bind(this, reelIndex), stopGap * reelIndex),
    );
  }

  protected showBlastAnim(): void {
    this.explodedSymbolsIndexes = [];
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      const arr: any[] = [];
      this.explodedSymbolsIndexes.push(arr);
    }
    const tumbleData = appModel.getWinData();
    const blastPositions = Util.combineBlastPoisitions(tumbleData);
    const len = blastPositions.length;
    this.totalBlasts = 0;
    this.blastIndex = 0;
    if (len > 0) {
      EventHandler.dispatchEvent("PLAY_SYMBOL_DISAPPEAR_SOUND");
      for (let k = 0; k < len; k++) {
        const arr: Array<number> = blastPositions[k];
        let check = this.wildPosCheck(arr[0], arr[1]);
        const symbol = this.symbolsArray[arr[0]][arr[1] + 2];
        this.hideSymbolPoolAnimsAll(symbol.label, symbol);
        if (check) {
          this.hideBGAnimsAll(this.bgSymbolPool, symbol);
          this.hideBGAnimsAll(this.frameAnimPool, symbol);
          const symbData = GameProxy.config.symbolsData["WD"].winAnimation;
          const animName = "wild_Start_2";
          this.showSymbolPoolAnim("WD", symbol, 0, 0, symbData.spineName, animName, false, 2, symbData.defaultSkin);
          symbol.swapSymbolTexture("WD");
          // this.tweenMultiplierText(symbol);
        } else {
          this.totalBlasts++;
          this.showSymbolBlast(this.symbolsArray[arr[0]][arr[1] + 2], k * 50);
          if (this.explodedSymbolsIndexes[arr[0]].indexOf(arr[1] + 2) <= -1) {
            this.explodedSymbolsIndexes[arr[0]].push(arr[1] + 2);
          }
        }
      }
    }
  }

  protected wildPosCheck(k: number, i: number) {
    let wildPositions = appModel.getConvertToWildPos();
    if (!wildPositions) {
      return false;
    }
    let wildPosCheck = false;
    if (wildPositions && wildPositions.length > 0) {
      for (let j = 0; j < wildPositions.length; j++) {
        if (
          wildPositions[j].position.length > 0 &&
          wildPositions[j].position[0] == k &&
          wildPositions[j].position[1] == i
        ) {
          wildPosCheck = true;
        }
      }
    }
    return wildPosCheck;
  }
  protected showSymbolBlast(symbol: ReelSymbolV2, delay: number = 0): void {
    // can add explosion Anim here if it's playing after symbol Anim
    // symbol.showBlastAnim(() => this.onBlastAnimComplete(symbol));
    // need to write WD appearing code here first complete symbol object pool than do this.
    // symbol.toggleSymbolTexture(false);
    this.hideBGAnimsAll(this.bgSymbolPool, symbol);
    this.hideBGAnimsAll(this.frameAnimPool, symbol);
    this.hidePoolTextAll(this.mulTextPool, symbol);
    setTimeout(() => {
      this.onBlastAnimComplete(symbol);
      this.hideBGAnimsAll(this.explosionAnimPool, symbol);
      // symbol.toggleSymbolTexture(true);
    }, 50);
    // this.onBlastAnimComplete(symbol);
  }
  protected onBlastAnimComplete(symbol: ReelSymbolV2): void {
    this.blastIndex++;
    if (this.blastIndex == this.totalBlasts) {
      appModel.tumbleIndex++;
      this.fallExistingAndNewSymbol();
    }
  }
  protected preAdjustSymbol(): void {
    this.cascadeIndex++;
    this.newExploadedSymbolIndexes = [];
    const tempSymbols: any[][] = [];
    const outerlen: number = this.explodedSymbolsIndexes.length;

    for (let k = 0; k < outerlen; k++) {
      this.explodedSymbolsIndexes[k].sort();
      this.newExploadedSymbolIndexes[k] = [];
      tempSymbols[k] = [];
      const len: number = this.explodedSymbolsIndexes[k].length;

      for (let i = len - 1; i >= 0; i--) {
        const symb = this.symbolsArray[k][this.explodedSymbolsIndexes[k][i]];
        tempSymbols[k].push(symb);
        this.newExploadedSymbolIndexes[k].push(i + 1);
      }

      for (let i = len - 1; i >= 0; i--) {
        this.symbolsArray[k].splice(this.explodedSymbolsIndexes[k][i], 1);
      }

      const len2: number = tempSymbols[k].length;
      if (len2 > 0) {
        for (let i = 0; i < len2; i++) {
          tempSymbols[k][i].y = -(len2 - i) * this.configData.data.symbolHeight;
          this.symbolsArray[k].unshift(tempSymbols[k][i]);
        }
      }
    }
  }
  protected getReelView(): string[][] {
    const reelsView = appModel.getCascadeReelsView();
    let topReelView = appModel.getTopReelsView() ? appModel.getTopReelsView() : null;
    if (topReelView) {
      for (let i = 0; i < reelsView.length; i++) {
        reelsView[i].unshift(topReelView[i]);
      }
    }
    return reelsView;
  }
  protected geUnfinishReelView(): string[][] {
    const reelsView = appModel.getUnfinishedGameData()?.reelView;
    let topReelView = appModel.getUnfinishedGameData()?.topReelView;
    if (topReelView) {
      for (let i = 0; i < reelsView.length; i++) {
        reelsView[i].unshift(topReelView[i]);
      }
    }
    return reelsView;
  }
  protected getFinalReelView(reelview: string[][]): string[][] {
    let finalReelView: string[][] = reelview.map((reel: string[], reelIndex: number) => {
      const symbols = Util.cloneArray(reel);
      symbols.unshift(this.getRandomSymbolName(reelIndex));
      symbols.push(this.getRandomSymbolName(reelIndex));
      return symbols;
    });
    return Util.cloneArray(finalReelView);
  }
  protected fallExistingAndNewSymbol(): void {
    this.preAdjustSymbol();
    this.totalNewSymbolsToCascade = 0;
    const len1: number = this.explodedSymbolsIndexes.length;
    this.newSymbolCascadeIndex = 0;
    const finalSymb: string[][] = this.getReelView();
    for (let i = 0; i < len1; i++) {
      const reelIndex: number = i;
      const len2: number = this.explodedSymbolsIndexes[reelIndex][this.explodedSymbolsIndexes[reelIndex].length - 1];
      const symbolHeight: number = this.configData.data.symbolHeight;

      const delay: number = appModel.turboMode ? 0.05 * (len1 - reelIndex) : 0.07 * (len1 - reelIndex);
      const fallingInDuration: number = appModel.turboMode ? this.fallingInDuration / 5 : this.fallingInDuration / 3;
      const distanceBack: number = 20;
      const bounceDuration = 0.075;

      for (let j = len2; j >= 0; j--) {
        const symbolIndex: number = j;
        this.totalNewSymbolsToCascade++;
        const symbol = this.symbolsArray[reelIndex][symbolIndex];
        symbol.toggleSymbolTexture(true);
        if (symbolIndex > 0) {
          const spinSymb: string[] = finalSymb[reelIndex][symbolIndex - 1].split("_");
          this.hideBGAnimsAll(this.bgSymbolPool, symbol);
          this.hideBGAnimsAll(this.frameAnimPool, symbol);
          this.hidePoolTextAll(this.mulTextPool, symbol);
          if (spinSymb.length > 1 && spinSymb[2] === "G") {
            const skinName = spinSymb[1] === "1" ? "0" : "1";
            this.showPoolAnims({
              poolElement: this.bgSymbolPool,
              container: symbol,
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
              container: symbol,
              x: 0,
              y: 0,
              spineName: "FrameFace",
              animName: "land",
              loop: false,
              index: -1,
              skin: skinName,
            });
            const multVal = spinSymb[1] === "1" ? "" : spinSymb[1];
            multVal === "" ? "" : this.showPoolText(this.mulTextPool, symbol, 0, 95, multVal, "x", "", -1);
          }
          symbol.resetScale();
          symbol.setNormalTexture();
          symbol.swapSymbolTexture(spinSymb[0]);
        }
        const finalY: number = (symbolIndex - 1) * symbolHeight;
        const threshold: number = DeviceProxy.isDevice ? 0 : 0;
        const flag: boolean = symbol.y <= threshold;

        AnimationProxy.killTweensOf(symbol);
        AnimationProxy.animateTween(symbol, {
          delay: delay,
          keyframes: [
            { y: finalY, duration: fallingInDuration, ease: "power2.out" },
            { y: finalY - distanceBack, duration: bounceDuration, ease: "power2.out" },
            { y: finalY, duration: bounceDuration, ease: "power2.in" },
          ],
          onComplete: () => {
            // if (symbolIndex === len2) {
            //   EventHandler.dispatchEvent('PLAY_SYMBOL_REPLACEMENT_SOUND', reelIndex);
            // }
            symbol.y = finalY;
            const landFlag: boolean = symbol.y <= (DeviceProxy.isDevice ? 135 : 113);
            this.onFallCCNewSymbolStepComplete(symbol, landFlag);
          },
        });
      }
    }

    this.rearrangeSymbolsTopToBottom();
  }

  protected rearrangeSymbolsTopToBottom(): void {
    for (let i = 0; i < this.symbolsArray.length; i++) {
      for (let k = 0; k < this.symbolsArray[i].length; k++) {
        const symb = this.symbolsArray[i][k];
        this.symbolsContainer.addChild(symb);
      }
    }
  }

  onFallCCNewSymbolStepComplete(symb: ReelSymbolV2, flag: boolean) {
    flag && symb.showLanding();
    this.onVallCCNewSymbolFinalStepComplete(symb);
  }

  protected onVallCCNewSymbolFinalStepComplete(symb: ReelSymbolV2): void {
    this.newSymbolCascadeIndex++;
    if (this.newSymbolCascadeIndex == this.totalNewSymbolsToCascade) {
      StateManager.goToState(STATES.SHOW_SPIN_WIN_STATE);
    }
  }
  protected createScatterAnticipationArray() {
    let len = appModel.getCascadeReelsView().length;
    let totalScatters = 0;
    this.scatterAnticipArray[0] = [0];
    for (let k = 1; k < len; k++) {
      this.scatterAnticipArray[k] = [];
      let reel = appModel.getCascadeReelsView()[k - 1];
      if (reel) {
        let symbLen = reel.length;
        let scattersLen = this.reelsData.anticipationSymbols.length;
        if (scattersLen) {
          for (let p = 0; p < scattersLen; p++) {
            for (let i = 0; i < symbLen; i++) {
              let landinglen = this.reelsData.anticipationSymbols.length;
              if (landinglen) {
                for (let j = 0; j < landinglen; j++) {
                  if (reel[i] === this.reelsData.anticipationSymbols[j]) {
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
}
