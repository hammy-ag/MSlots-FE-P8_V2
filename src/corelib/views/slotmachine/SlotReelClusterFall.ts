import { Elastic, Strong } from 'gsap/gsap-core';
import { GameProxy } from '@core/models/GameConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { StateManager } from '@core/states/StateManagerService';
import { SlotEvents } from '@core/events/SlotEvents';
import SlotReel from '@core/views/slotmachine/SlotReel';
import ReelSymbolV2 from '@core/views/slotmachine/ReelSymbolV2';

/**
 * Common reel logic for cluster games (no strip spinning).
 *
 * Spin flow:
 *  1. startSpin()            -> every symbol falls out of the bottom of the grid (fallSymbolsOut).
 *  2. startStoppingSpin()    -> server response received.
 *  3. once all symbols fell out AND the response is in -> getNewSymbolsIn():
 *     the new grid is placed above the mask and every symbol falls into its final cell.
 *  4. last symbol settled    -> onAllSymbolsSettled() (moves the state machine forward).
 *
 * Quick stop (stopSpinQuick) snaps whatever phase is running to its end.
 *
 * Hooks for games: getNewSymbolNames, resetSymbolForSpin, onSymbolLanded, onAllSymbolsSettled, playReelStopSound.
 */
export default class SlotReelClusterFall extends SlotReel {
  protected fallingOutDuration = 0.4;
  protected reelFallOutStagger = 0.05; // extra delay per reel, a whole reel moves together
  protected fallingInDuration = 0.4;
  protected reelFallInStagger = 0.05;
  protected symbEaseFalling: any = Elastic.easeOut.config(0.6, 0.6); // landing bounce, same as the core cascade reel
  protected fallingOutEase: any = Strong.easeIn;

  protected fallingCounter = 0;
  protected settledCounter = 0;
  protected totalClusterSymbols = 0;
  protected allSymbolsFallen = false;
  protected newSymbolsStarted = false;
  protected spinResponseReceived = false;
  protected timeoutIds: any[] = [];
  protected symbAnims: any[][] = [];
  protected symbolSettled: boolean[][] = [];
  private spinId = 0;

  // ─── layout helpers ──────────────────────────────────────

  // symbolsArray holds 2 extra (hidden/masked) rows unless the game uses fixed symbols
  protected get rowOffset(): number {
    return this.reelsData.isFixedSymbol ? 0 : 1;
  }

  protected getReelSymbol(reel: number, row: number): ReelSymbolV2 {
    return this.symbolsArray[reel][row + this.rowOffset];
  }

  protected getRowY(row: number): number {
    return row * this.reelsData.symbolHeight;
  }

  // Distance every symbol travels so that a whole reel moves as one block and ends fully outside the mask.
  // reelHeight can be smaller than the grid (noOfRows * symbolHeight), so the larger of the two is used.
  protected getFallDistance(): number {
    const gridHeight = Math.max(this.reelsData.reelHeight || 0, this.reelsData.noOfRows * this.reelsData.symbolHeight);
    return gridHeight + this.reelsData.symbolHeight;
  }

  protected getFallOutY(row: number): number {
    return this.getRowY(row) + this.getFallDistance();
  }

  protected getFallInStartY(row: number): number {
    return this.getRowY(row) - this.getFallDistance();
  }

  // ─── hooks ───────────────────────────────────────────────

  /** Symbol names of the grid that has to land, [reel][row]. */
  protected getNewSymbolNames(): string[][] {
    return appModel.hasSpinData() ? appModel.getSpinDataReelsView() : appModel.getCascadeReelsView();
  }

  /** Cells ([reel, row]) whose symbol stays where it is during the spin (it does not fall out or land again). */
  protected getHeldCells(): number[][] {
    return [];
  }

  protected heldCells: Set<string> = new Set();

  protected isHeld(reel: number, row: number): boolean {
    return this.heldCells.has(`${reel},${row}`);
  }

  /** Called for every symbol before it falls out; reset anything left from the last win/landing. */
  protected resetSymbolForSpin(symb: ReelSymbolV2): void {
    this.releaseAllSymbolPoolsFromContainer(symb);
    symb.toggleSymbolTexture(true);
    symb.setNormalTexture();
  }

  /** Called when a symbol finished falling in. */
  protected onSymbolLanded(symb: ReelSymbolV2, reel: number, row: number): void {
    symb.showLanding();
  }

  /** Called before the new grid falls in ([reel][row] names); games can plan their own landing times here. */
  protected onFallInStart(_reelsView: string[][], _isFast: boolean): void {}

  /** Delay in seconds before this symbol falls in; games can change the landing order (default: the one of its reel). */
  protected getFallInDelay(_reel: number, _row: number, defaultDelay: number): number {
    return defaultDelay;
  }

  /** Called once every symbol has landed. */
  protected onAllSymbolsSettled(): void {
    this.spinStarted = false;
    StateManager.doNextStep();
  }

  protected playReelStopSound(reel: number): void {
    EventHandler.dispatchEvent('REELSTRIP_SPIN_JERK', reel);
  }

  // ─── spin lifecycle ──────────────────────────────────────

  protected startSpin(): void {
    this.spinId++;
    this.clearAllTimeouts();
    this.killAllSymbolTweens();
    this.setSymbolsClickable(false);
    this.showIdleAnim(false);
    this.resetSpinParams();
    this.hidePayout();
    this.quickSpinStarted = false;
    this.spinStarted = true;
    this.fallingCounter = 0;
    this.settledCounter = 0;
    this.totalClusterSymbols = this.reelsData.noOfReels * this.reelsData.noOfRows;
    this.allSymbolsFallen = false;
    this.newSymbolsStarted = false;
    this.spinResponseReceived = false;
    this.symbAnims = [];
    this.symbolSettled = [];
    this.heldCells = new Set(this.getHeldCells().map(([reel, row]) => `${reel},${row}`));
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let i = 0; i < this.reelsData.noOfRows; i++) {
        if (!this.isHeld(k, i)) this.resetSymbolForSpin(this.getReelSymbol(k, i));
      }
    }
    this.fallSymbolsOut();
  }

  /** Server response is in. */
  protected startStoppingSpin(): void {
    if (!this.spinStarted) return;
    this.spinResponseReceived = true;
    this.checkToGetNewSymbols();
  }

  // ─── fall out ────────────────────────────────────────────

  protected fallSymbolsOut(): void {
    const isDoubleTurbo = appModel.doubleTurboMode;
    const isTurbo = appModel.turboMode;
    const spinId = this.spinId;

    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      // same duration and delay for every symbol of a reel -> the reel drops as one block
      const isFast = isTurbo || isDoubleTurbo;
      const duration = isDoubleTurbo ? 0.05 : isTurbo ? 0.1 : this.fallingOutDuration;
      const delay = isFast ? 0 : this.reelFallOutStagger * k;
      for (let i = this.reelsData.noOfRows - 1; i >= 0; i--) {
        const symb = this.getReelSymbol(k, i);
        if (this.isHeld(k, i)) {
          // a held symbol stays: it counts as fallen but does not move
          this.onSymbolReachedEnd(symb);
          continue;
        }
        if (isFast) {
          // turbo: the symbol counts as fallen straight away, the fall-in does not wait for the fall-out tween
          this.onSymbolReachedEnd(symb);
        }
        AnimationProxy.animateTween(symb, {
          duration,
          delay,
          y: this.getFallOutY(i),
          ease: this.fallingOutEase,
          onComplete: isFast
            ? undefined
            : () => {
                if (spinId === this.spinId) this.onSymbolReachedEnd(symb);
              },
        });
      }
    }
  }

  protected onSymbolReachedEnd(_symb: ReelSymbolV2): void {
    this.fallingCounter++;
    if (this.fallingCounter === this.totalClusterSymbols) {
      this.allSymbolsFallen = true;
      this.checkToGetNewSymbols();
    }
  }

  protected checkToGetNewSymbols(): void {
    if (this.newSymbolsStarted) return;
    if (this.allSymbolsFallen && this.spinResponseReceived) {
      const spinId = this.spinId;
      const wait = appModel.turboMode || appModel.doubleTurboMode ? 0 : 100;
      this.timeoutIds[0] = setTimeout(() => {
        if (spinId === this.spinId) this.getNewSymbolsIn(this.quickSpinStarted);
      }, wait);
    }
  }

  // ─── fall in ─────────────────────────────────────────────

  protected getNewSymbolsIn(isQuick = false): void {
    if (this.newSymbolsStarted) return;
    this.newSymbolsStarted = true;
    EventHandler.dispatchEvent('STOP_SPAM_CLICK_SOUND');

    const reelsView = this.getNewSymbolNames();
    const isDoubleTurbo = appModel.doubleTurboMode;
    const isTurbo = appModel.turboMode;
    const spinId = this.spinId;

    // place the new grid above the mask
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbolSettled[k] = [];
      for (let i = 0; i < this.reelsData.noOfRows; i++) {
        const symb = this.getReelSymbol(k, i);
        // a held symbol stays only when it is still the same symbol in the new grid
        if (this.isHeld(k, i) && reelsView[k][i].split('_')[0] === symb.label) continue;
        if (this.isHeld(k, i)) {
          this.heldCells.delete(`${k},${i}`);
          this.resetSymbolForSpin(symb);
        }
        this.setSymbolByName(symb, reelsView[k][i], k);
        this.symbolsContainer.addChild(symb);
        symb.x = this.reelsData.reelPositionX[k];
        symb.y = this.getFallInStartY(i);
        this.symbolSettled[k][i] = false;
      }
    }

    this.symbolFallingIndex = 0;
    this.onFallInStart(reelsView, isTurbo || isDoubleTurbo || isQuick);
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      this.symbAnims[k] = [];
      let soundTriggered = false;
      // same duration and delay for every symbol of a reel -> the reel drops in as one block
      // turbo / quick stop: no stagger and a short rebound duration, double turbo: very short fall
      const isFast = isTurbo || isQuick;
      const duration = isDoubleTurbo
        ? this.fallingInDuration * 0.2
        : isFast
          ? (GameProxy.config.reelSpinSettings?.reboundDuration ?? 0.1)
          : this.fallingInDuration;
      const delay = isDoubleTurbo || isFast ? 0 : this.reelFallInStagger * k;
      for (let i = this.reelsData.noOfRows - 1; i >= 0; i--) {
        const symb = this.getReelSymbol(k, i);
        if (this.isHeld(k, i)) {
          // stays where it is: no fall in and no landing
          this.symbolSettled[k][i] = true;
          this.symbolFallingIndex++;
          continue;
        }

        const tw =AnimationProxy.animateTween(symb, {
          duration,
          delay: isFast || isDoubleTurbo ? delay : this.getFallInDelay(k, i, delay),
          y: this.getRowY(i),
          ease: this.symbEaseFalling,
          onUpdate: () => {
            if (!soundTriggered && tw.progress() >= 0.4) {
              soundTriggered = true;
              this.playReelStopSound(k);
              (isTurbo || isQuick) && EventHandler.dispatchEvent('PLAY_REEL_JERK_SOUND_TURBO');
            }
          },
          onComplete: () => {
            if (spinId === this.spinId) this.onSymbolFinallySettled(symb, k, i);
          },
        });
        this.symbAnims[k].push(tw);
      }
    }
    // (only when every symbol is held, otherwise the last landing does it)
    if (this.symbolFallingIndex === this.totalClusterSymbols) this.onAllSymbolsSettled();
  }

  protected setSymbolByName(symb: ReelSymbolV2, name: string, reel: number): void {
    const data = this.reelsData.symbolsData[name] ?? this.reelsData.symbolsData[name.split('_')[0]];
    symb.setNewSymbol(data, reel);
    // setNewSymbol swaps the data but keeps the sprite scale of the symbol that was there before
    symb.resetScale();
  }

  protected symbolFallingIndex = 0;

  protected onSymbolFinallySettled(symb: ReelSymbolV2, reel: number, row: number): void {
    if (this.symbolSettled[reel]?.[row]) return;
    this.symbolSettled[reel][row] = true;
    this.symbolFallingIndex++;
    try {
      this.onSymbolLanded(symb, reel, row);
    } catch (e) {
      console.error("onSymbolLanded failed", e);
    }
    if (this.symbolFallingIndex === this.totalClusterSymbols) {
      this.onAllSymbolsSettled();
    }
  }

  // ─── quick stop ──────────────────────────────────────────

  protected stopSpinQuick(): void {
    // the response flag is reset on every spin (gameResult is not), so it tells us the result belongs to this spin
    if (!this.spinStarted || this.quickSpinStarted || !appModel.spinResponseRecieved) return;
    this.quickSpinStarted = true;
    this.spinResponseReceived = true;
    EventHandler.dispatchEvent('PLAY_REEL_SNAP_SOUND');

    if (!this.newSymbolsStarted) {
      // do not wait for the fall-out to finish: the new grid replaces the falling symbols right away
      this.clearAllTimeouts();
      this.getNewSymbolsIn(true);
    } else {
      // symbols are already falling in: speed every running tween up
      this.symbAnims.forEach((reelTweens) => {
        reelTweens.forEach((tw) => {
          if (tw && tw.progress() < 1) {
            tw.duration(0.25);
            tw.delay(0);
          }
        });
      });
    }
  }

  // ─── error / cleanup ─────────────────────────────────────

  public resetReelForError(): void {
    this.spinId++;
    this.clearAllTimeouts();
    this.killAllSymbolTweens();
    this.spinStarted = false;
    for (let k = 0; k < this.reelsData.noOfReels; k++) {
      for (let i = 0; i < this.reelsData.noOfRows; i++) {
        const symb = this.getReelSymbol(k, i);
        symb.setNewSymbol(this.getNextSymbolData(k), k);
        symb.resetScale();
        symb.setNormalTexture();
        symb.toggleSymbolTexture(true);
        symb.x = this.reelsData.reelPositionX[k];
        symb.y = this.getRowY(i);
      }
    }
    EventHandler.dispatchEvent(SlotEvents.REELSPIN_COMPLETED);
  }

  protected clearAllTimeouts(): void {
    this.timeoutIds.forEach((id) => clearTimeout(id));
    this.timeoutIds = [];
  }

  protected killAllSymbolTweens(): void {
    for (let k = 0; k < this.symbolsArray.length; k++) {
      for (let j = 0; j < this.symbolsArray[k].length; j++) {
        AnimationProxy.killTweensOf(this.symbolsArray[k][j]);
      }
    }
  }
}
