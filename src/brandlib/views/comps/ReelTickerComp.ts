import { StandardView } from "@core/pixiwrapper/StandardView";
import { PixText } from "@core/pixiwrapper/PixText";
import { PixView } from "@core/pixiwrapper/PixView";
import { Util } from "@core/utils/UtilService";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { ReelWinTicker } from "@core/views/comps/ReelWinTicker";
import { UIUtil } from "@core/utils/UIUtilService";
import { appModel } from "@core/models/services/AppModelService";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { PixSpine } from "@core/pixiwrapper/PixSpine";
import { StateManager } from "@core/states/StateManagerService";
interface SymbolTextConfig {
  text: string; // e.g. "Win @ now @ big!"
  symbols: string[]; // e.g. ["SC", "WD"]
  textStyle?: string; // optional style key
  symbolScale?: number; // optional scale for symbols
  spacing?: number; // spacing between elements
}
interface bgAnimConfig {
  action: string;
  idle: string;
  transtion1: string;
  transition2: string;
}
const skinArray: string[] = ["default", "panel1", "panel2", "panel3"];
const bgAnimState: bgAnimConfig = {
  action: "action",
  idle: "idle",
  transtion1: "transition1_2",
  transition2: "transition2_3",
};
export class ReelTickerComp extends StandardView {
  protected tickerIndex: number = 0;
  private bg: PixSpine;
  private maskRect: PixGraphics;
  private textCont: PixView;
  private totalWin: number = 0;
  private messages: PixView[] = []; // containers — can hold text + sprite
  private lastMessageIndex: number = -1;
  private isSpinning: boolean = false;
  private scrollDuration: number;
  private currentMessage: PixView | null = null;
  private winTextCont: PixView;
  private winText: PixText;
  private value: PixText;
  private totalWinCheck: boolean = false;
  private currentValue: number = 0;
  private isWinShowing: boolean = false;
  private isTurbo: boolean = false;
  private isDoubleTurbo: boolean = false;

  constructor(config) {
    super(config);
    this.bg = this.elementsList["bg"];
    this.maskRect = this.elementsList["maskRect"];
    this.textCont = this.elementsList["textCont"];
    this.winTextCont = this.elementsList["winTextCont"];
    this.winText = this.winTextCont.elementsList["winText"];
    this.value = this.winTextCont.elementsList["value"];

    this.textCont.mask = this.maskRect;
    this.scrollDuration = this.configData.scrollDuration ?? 8;

    EventHandler.addEventListener(SlotEvents.START_SPIN, this.onSpinStart.bind(this));
    EventHandler.addEventListener(SlotEvents.IDLE_STATE_ENTRY, this.onSpinEnd.bind(this));
    EventHandler.addEventListener(SlotEvents.CLEAR_ROUND, this.clearSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_REELTICKER_WIN, this.showSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.STOP_SPIN_AFTER_RESPONSE, this.setTotalWinCheck.bind(this));
    EventHandler.addEventListener("SHOW_TOTAL_WIN", this.showTotalWin.bind(this));
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
    this.buildMessages();
    this.showFirstTicker();
  }
  public setTurboState(isTurbo: boolean, isDoubleTurbo: boolean): void {
    this.isTurbo = isTurbo;
    this.isDoubleTurbo = isDoubleTurbo;
  }
  // Add new private method:
  private changeCoinCashMode(): void {
    this.currentValue > 0 && (this.value.text = Util.formatCurrency(this.currentValue));
  }

  private createTextWithSymbols(
    text: string | undefined,
    textStyle: any,
    symbolScale: number,
    spacing: number,
  ): PixView {
    const container = UIUtil.getContainer();
    const safeText = text ?? "";

    // Regex to match @SYMBOL (e.g. @SC, @WD)
    const regex = /@([A-Za-z0-9_]+)/g;

    let currentX = 0;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(safeText)) !== null) {
      const matchStart = match.index;
      const matchEnd = regex.lastIndex;

      // 👉 Add text before symbol
      const plainText = safeText.substring(lastIndex, matchStart);
      if (plainText.length > 0) {
        const textEl = UIUtil.getElement({
          type: "Text",
          style: textStyle,
        });

        textEl.text = plainText;
        textEl.anchor.y = 0.5;
        textEl.x = currentX;

        container.addChild(textEl);
        currentX += textEl.width + spacing;
      }

      // 👉 Add symbol
      const symbolKey = match[1]; // e.g. SC, WD
      const symbol = UIUtil.getSprite(symbolKey);

      symbol.scale.set(symbolScale);
      symbol.anchor.y = 0.5;
      symbol.x = currentX;

      container.addChild(symbol);
      currentX += symbol.width + spacing;

      lastIndex = matchEnd;
    }

    // 👉 Add remaining text after last symbol
    const remainingText = safeText.substring(lastIndex);
    if (remainingText.length > 0) {
      const textEl = UIUtil.getElement({
        type: "Text",
        style: textStyle,
      });

      textEl.text = remainingText;
      textEl.anchor.y = 0.5;
      textEl.x = currentX;

      container.addChild(textEl);
    }
    this.textCont.addChild(container);
    container.x = this.getStartX(container);
    return container;
  }
  // ─── setup ───────────────────────────────────────────────

  protected buildMessages(): void {
    // override in subclass to create custom message containers
    // by default creates text only messages from config
    this.messages = this.configData.content.map((key: string) => {
      const contentText = Util.getContent(key);
      return this.createTextWithSymbols(
        typeof contentText === "string" ? contentText : "",
        { fontFamily: "gameFont2", fill: [0xffffff], fontSize: 70 },
        0.3,
        8,
      );
    });
  }

  // ─── message helpers ─────────────────────────────────────

  private getNextMessageIndex(): number {
    if (this.messages.length === 1) return 0;
    let nextIndex: number;
    do {
      nextIndex = Util.getRandomRange(0, this.messages.length - 1);
    } while (nextIndex === this.lastMessageIndex);
    return nextIndex;
  }

  private getSpinMessageIndex(): number {
    // spin messages are separate — override in subclass if needed
    return this.getNextMessageIndex();
  }

  private getTextY(): number {
    return this.maskRect.y + this.maskRect.height * 0.5;
  }

  private getStartX(message: PixView): number {
    return this.maskRect.x + this.maskRect.width + message.width * 0.6;
  }

  private getEndX(message: PixView): number {
    return this.maskRect.x - message.width;
  }

  // ─── scroll ──────────────────────────────────────────────

  private scrollMessage(index: number, onComplete?: () => void): void {
    // hide current
    if (this.currentMessage) {
      this.currentMessage.visible = false;
      AnimationProxy.killTweensOf(this.currentMessage);
    }

    const message = this.messages[index];
    this.lastMessageIndex = index;
    this.currentMessage = message;

    // set start position
    message.visible = true;
    message.x = this.getStartX(message);
    message.y = this.getTextY();

    AnimationProxy.animateTween(message, {
      duration: this.scrollDuration,
      x: this.getEndX(message),
      ease: "none",
      onComplete: () => {
        message.visible = false;
        message.x = this.getStartX(message); // reset silently
        onComplete?.();
      },
    });
  }
  private resetMessage(): void {}

  // ─── ticker ──────────────────────────────────────────────

  protected showFirstTicker(): void {
    const index = 0;
    this.lastMessageIndex = -1;
    this.scrollMessage(index, () => {
      if (!this.isSpinning) this.scrollNext();
    });
  }

  private scrollNext(): void {
    const index = this.getNextMessageIndex();
    this.scrollMessage(index, () => {
      if (!this.isSpinning) this.scrollNext();
    });
  }

  protected changeTicker(): void {
    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }
    this.scrollNext();
  }

  // ─── spin events ─────────────────────────────────────────

  protected onSpinStart(): void {
    this.isSpinning = true;
    // just let the current scroll keep running naturally
  }
  protected setTotalWinCheck(): void {
    if (appModel.getTotalCascadeWin() > 0) {
      this.totalWinCheck = true;
    } else {
      this.totalWinCheck = false;
    }
  }
  protected onSpinEnd(): void {
    this.isSpinning = false;
    if (this.totalWinCheck) return;
    if (this.isWinShowing) return;
    // No win case — let the current spin message finish scrolling naturally,
    // it will chain into scrollNext on its own via the onComplete callback.
    // Only force a new ticker if there is no message currently running.
    if (!this.currentMessage?.visible) {
      this.changeTicker();
    }
  }

  // ─── win ─────────────────────────────────────────────────

  protected showSpinWin(value: number): void {
    // Stop any scrolling message before showing win
    this.isWinShowing = true;
    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }

    this.currentValue = value;
    this.winText.text = Util.getContent("winGameText");
    this.value.text = Util.formatCurrency(value);
    this.adjustWinTextPos(30);
    this.bgAnimToggler(2);
    this.winTextCont.scale.x = 0;
    AnimationProxy.animateTween(this.winTextCont, {
      keyframes: [
        { scaleX: 1.1, scaleY: 1.1, duration: 0.2, ease: "back.out" },
        { scaleX: 1, scaleY: 1, duration: 0.1, ease: "back.out" },
      ],
      onComplete: () => {
        StateManager.doNextStep();
      },
    });
  }
  protected showTotalWin(): void {
    // Stop any scrolling message before showing win
    this.isWinShowing = true;
    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }

    const totalWin = appModel.getTotalCascadeWin();
    const totalBet = appModel.getTotalBet();
    const winType = this.getWinType(totalWin, totalBet);

    this.setupWinUI(totalWin, winType);

    if (winType === "midWin") {
      this.playMidWinCounter(totalWin);
    } else {
      this.currentValue = totalWin;
      this.playScaleAnimation(() => {
        StateManager.doNextStep();
      });
    }
  }

  private getWinType(totalWin: number, totalBet: number): string {
    if (totalWin >= 25 * totalBet) return "bigWin";
    if (totalWin >= 5 * totalBet) return "midWin";
    return "default";
  }

  private setupWinUI(totalWin: number, winType: string): void {
    const bgMap: Record<string, number> = {
      bigWin: 6,
      midWin: 3,
      default: 2,
    };

    this.bgAnimToggler(bgMap[winType]);

    this.winText.text = Util.getContent("TotalWinText");
    this.adjustWinTextPos(winType === "midWin" ? 20 : 30);

    this.winTextCont.scale.set(0);

    this.value.text = winType === "midWin" ? Util.formatCurrency(0) : Util.formatCurrency(totalWin);
  }

  private playMidWinCounter(totalWin: number): void {
    let obj = { val: 0 };
    this.bgAnimToggler(3);
    this.winTextCont.scale.set(1);
    AnimationProxy.animateTween(obj, {
      duration: 2,
      val: totalWin,

      onUpdate: () => {
        this.currentValue = Number(obj.val.toFixed(2));
        this.value.text = Util.formatCurrency(obj.val.toFixed(2));
      },

      onComplete: () => {
        this.bgAnimToggler(4);
        this.playScaleAnimation(() => {
          StateManager.doNextStep();
        });
      },
    });
  }

  private playScaleAnimation(onComplete?: () => void): void {
    AnimationProxy.animateTween(this.winTextCont, {
      keyframes: [
        { scaleX: 1.1, scaleY: 1.1, duration: 0.2, ease: "back.out" },
        { scaleX: 1, scaleY: 1, duration: 0.1, ease: "back.out" },
      ],
      onComplete,
    });
  }
  private bgAnimToggler(value: number): void {
    this.bg.removeEventListeners();
    switch (value) {
      case 1:
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.idle, loop: true });
        break;
      case 2:
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.action, loop: false });
        this.bg.addEventListener("complete", this.bgAnimToggler.bind(this, 1));
        break;
      case 3:
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.transtion1, loop: false });
        break;
      case 4:
        this.bg.setSkin(skinArray[2]);
        this.bg.playAnimation({ state: bgAnimState.action, loop: false });
        break;
      case 5:
        this.bg.setSkin(skinArray[2]);
        this.bg.playAnimation({ state: bgAnimState.transition2, loop: false });
        this.bg.addEventListener("complete", this.bgAnimToggler.bind(this, 6));
        break;
      case 6:
        this.bg.setSkin(skinArray[3]);
        this.bg.playAnimation({ state: bgAnimState.action, loop: false });
        break;
      default:
        break;
    }
  }
  private adjustWinTextPos(distance: number): void {
    this.winText.x = this.winText.width * 0.5;
    this.value.x = this.winText.width + this.value.width * 0.5 + distance;
    this.winTextCont.pivot.x = this.winTextCont.width / 2;
  }
  protected showSpinWinCountup(): void {}

  protected clearSpinWin(): void {
    this.totalWin = 0;
    this.isWinShowing = false;
    this.bgAnimToggler(1);
    if (!appModel.getIsFreeSpinsSession()) {
      this.value.text = "";
      this.winText.text = "";
    }
    // this.changeTicker();
  }
}
