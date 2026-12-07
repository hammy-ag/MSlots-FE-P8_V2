import ReelSymbolV2 from "@core/views/slotmachine/ReelSymbolV2";
import { appModel } from "@core/models/services/AppModelService";
import { StateManager } from "@core/states/StateManagerService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { GameProxy } from "@core/models/GameConfigProxy";
import { PixView } from "@core/pixiwrapper/PixView";
import { LineWinAmountComp } from "../comps/LineWinAmountComp";

export default class WinController {
  private noOfRows: number;
  private noOfReels: number;
  public symbolsContainer: PixView;
  public winSymbolsContainer: PixView;
  public lineWinAmountComp: LineWinAmountComp;
  public reelsData: any;
  private timeoutId: any;
  public winningPos: number[][];
  protected isTurbo: boolean = false;
  protected isDoubleTurbo: boolean = false;

  get symbolsArray(): ReelSymbolV2[][] {
    return this._symbolsArray;
  }

  set symbolsArray(value: ReelSymbolV2[][]) {
    this._symbolsArray = value;
  }
  private _symbolsArray: ReelSymbolV2[][] = [];

  constructor(data: any) {
    this.noOfReels = data.reels;
    this.noOfRows = data.rows;
    this.winningPos = [];
  }
  
  public setTurboState(isTurbo: boolean, isDoubleTurbo: boolean): void {
    this.isTurbo = isTurbo;
    this.isDoubleTurbo = isDoubleTurbo;
  }
  public showScatterTrigger(): void {
    const positions: number[] = appModel.getFeatureTriggerPositions();
    if (positions && positions.length > 0) {
      const len = positions.length;
      for (let j = 0; j < len; j++) {
        const pos = this.getReelPosition(positions[j]);
        if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {
          this.winSymbolsContainer.addChild(this.symbolsArray[positions[j][0]][positions[j][1] + 2]);
          EventHandler.dispatchEvent("PLAY_SYMBOL_ANIM", this.symbolsArray[positions[j][0]][positions[j][1] + 2]);
          this.symbolsArray[positions[j][0]][positions[j][1] + 2].toggleSymbolTexture(false);
        } else {
          this.winSymbolsContainer.addChild(this.symbolsArray[pos.reel][pos.row + 1]);
          this.symbolsArray[pos.reel][pos.row + 1].showFeatureTriggerAnimation();
        }
      }
      clearTimeout(this.timeoutId);
      this.timeoutId = setTimeout(this.notifyFeatureTriggerAnimDone.bind(this), 2000);
    } else {
      this.notifyFeatureTriggerAnimDone();
    }
  }
  protected notifyFeatureTriggerAnimDone(): void {
    clearTimeout(this.timeoutId);
    StateManager.doNextStep();
  }
  public showSpinWin(): void {
    this.winningPos = [];
    if (appModel.isCascadeGame()) {
      const blastSymbols = appModel.getSpinBlastSymbols();
      if (blastSymbols) {
        this.fadeOutAllSymbols();
        if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {
          const finalBlastSymbol = this.getUniquePositions(blastSymbols);
          EventHandler.dispatchEvent("PLAY_LINEWIN_ANIM");
          const randomNo1 = Math.floor(Math.random() * 3);
          const randomNo2 = Math.floor(Math.random() * 7);
          EventHandler.dispatchEvent("PLAY_LINEWIN_SOUND", randomNo1);
          EventHandler.dispatchEvent("PLAY_LINEWIN_SOUND_VO", randomNo2);
          for (let i = 0; i < finalBlastSymbol.length; i++) {
            const pos = finalBlastSymbol[i];
            this.winSymbolsContainer.addChild(this.symbolsArray[pos.reel][pos.row + 2]);
            this.symbolsArray[pos.reel][pos.row + 2].showWinning();
            EventHandler.dispatchEvent("PLAY_SYMBOL_ANIM", this.symbolsArray[pos.reel][pos.row + 2]);
          }
        } else {
          const positions: { reel: number; row: number }[] = [];
          blastSymbols.forEach((blastSymbol: any) => {
            blastSymbol.forEach((position: number[]) => {
              positions.push({
                reel: position[0],
                row: this.reelsData.isFixedSymbol
                  ? position[1]
                  : !appModel.getTopReelsView()
                    ? position[1] + 1
                    : position[1] + 2,
              });
            });
          });
          // Order left-to-right (reel) then top-to-bottom (row)
          positions.sort((a, b) => a.reel - b.reel || a.row - b.row);
          positions.forEach((pos) => {
            this.winningPos.push([pos.reel, pos.row]);
            this.winSymbolsContainer.addChild(this.symbolsArray[pos.reel][pos.row]);
            this.symbolsArray[pos.reel][pos.row].showWinning();
          });
        }
      }
    } else {
      const winDataLength = appModel.getWinDataLength();
      if (winDataLength > 0) {
        this.fadeOutAllSymbols();
        const winsymbols: ReelSymbolV2[] = [];
        for (let i = 0; i < winDataLength; i++) {
          const winData = appModel.getWinData();
          const winningPos = winData[i].winningPosition;
          if (winningPos && winningPos.length > 0) {
            for (let j = 0; j < winningPos.length; j++) {
              const pos = this.getReelPosition(winData[i].winningPosition[j]);
              this.winSymbolsContainer.addChild(this.symbolsArray[pos.reel][pos.row + 1]);
              if (winsymbols.indexOf(this.symbolsArray[pos.reel][pos.row + 1]) === -1) {
                this.symbolsArray[pos.reel][pos.row + 1].showWinning();
                winsymbols.push(this.symbolsArray[pos.reel][pos.row + 1]);
              }
            }
          }
        }
      }
    }
    clearTimeout(this.timeoutId);
    if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {
      const delay = this.isDoubleTurbo ? 200 : this.isTurbo ? 400 : 700;
      setTimeout(() => {
        EventHandler.dispatchEvent("SPIN_WIN_COMPLETED");
      }, delay);

      this.timeoutId = setTimeout(this.notifySpinWinDone.bind(this), delay * 2);
    } else {
      setTimeout(() => {
        EventHandler.dispatchEvent("SPIN_WIN_COMPLETED");
      }, 700);

      this.timeoutId = setTimeout(this.notifySpinWinDone.bind(this), 1500);
    }
  }
  public addSymbolToWinContainer(symbol) {
    this.winSymbolsContainer.addChild(symbol);
  }
  protected getUniquePositions(winLines: number[][][]): { reel: number; row: number }[] {
    const seen = new Set<string>();
    const unique: { reel: number; row: number }[] = [];

    for (const line of winLines) {
      for (const [reel, row] of line) {
        const key = `${reel},${row}`;
        if (!seen.has(key)) {
          seen.add(key);
          unique.push({ reel, row });
        }
      }
    }

    return unique;
  }
  protected notifySpinWinDone(): void {
    clearTimeout(this.timeoutId);
    // StateManager.doNextStep();
  }

  public showLineWin(): void {
    if (appModel.isCascadeGame()) {
      // No line win for cascade game
    } else {
      const winDataLength = appModel.getWinDataLength();
      if (winDataLength > 0) {
        this.fadeOutAllSymbols();
        const currentLineWin = appModel.getCurrentLineWinData();
        const winningPos = currentLineWin?.winningPosition;
        if (winningPos && winningPos.length > 0) {
          for (let j = 0; j < winningPos.length; j++) {
            const pos = this.getReelPosition(winningPos[j]);
            this.winSymbolsContainer.addChild(this.symbolsArray[pos.reel][pos.row + 1]);
            this.symbolsArray[pos.reel][pos.row + 1].showWinning();

            if (j == 0) {
              this.lineWinAmountComp.visible = true;
              this.lineWinAmountComp.x = this.symbolsArray[pos.reel][pos.row + 1].x + this.winSymbolsContainer.x;
              this.lineWinAmountComp.y = this.symbolsArray[pos.reel][pos.row + 1].y + this.winSymbolsContainer.y;
              this.lineWinAmountComp.showWin(currentLineWin.winAmount);
            }
          }
        }
      }
    }
    appModel.lineWinIndex++;
    if (appModel.lineWinIndex > appModel.getWinDataLength() - 1) {
      appModel.lineWinIndex = 0;
    }
  }
  public clearSpinWin(): void {
    // this.lineWinAmountComp.reset();
    const len1 = this.symbolsArray.length;
    for (let i = 0; i < len1; i++) {
      const len2 = this.symbolsArray[i].length;
      for (let j = 0; j < len2; j++) {
        const symbol = this.symbolsArray[i][j];
        this.symbolsContainer.addChild(symbol);
        symbol.cleanUpSymbolWin();
        if (!appModel.isTumbleRemaining() && symbol.label !== "SC") {
          symbol.toggleSymbolTexture(true);
        }
        EventHandler.dispatchEvent("CLEAR_SYMBOL_ANIM", symbol);
      }
    }
    clearTimeout(this.timeoutId);
    EventHandler.dispatchEvent("RE-ARRANGE_SYMBOL_LAYER");
  }

  protected fadeOutAllSymbols(): void {
    const len1 = this.symbolsArray.length;
    for (let i = 0; i < len1; i++) {
      const len2 = this.symbolsArray[i].length;
      for (let j = 0; j < len2; j++) {
        const symbol = this.symbolsArray[i][j];
        symbol.showFaded();
      }
    }
  }
  protected getReelPosition(value: number): any {
    const reel = value % this.noOfReels; // which column
    const row = Math.floor(value / this.noOfReels); // which row
    return { reel: reel, row: row };
  }
}
