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
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { TextComp } from "@core/views/comps/TextComp";

interface SymbolTextConfig {
  text: string;
  symbols: string[];
  textStyle?: string;
  symbolScale?: number;
  spacing?: number;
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

export class GameReelTickerComp extends StandardView {
  private isBgIdle: boolean = false;
  protected tickerIndex: number = 0;
  private bg: PixSpine;
  private maskRect: PixGraphics;
  private textCont: PixView;
  private totalWin: number = 0;
  private messages: PixView[] = [];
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
  private accumulatedWin: number = 0;
  private freeSpinAccumulatedWin: number = 0;
  private bgValue: number;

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
    EventHandler.addEventListener("CHECK_SCROLL_MSG", this.onSpinEnd.bind(this));
    EventHandler.addEventListener(SlotEvents.IDLE_STATE_ENTRY, this.onSpinEnd.bind(this));
    EventHandler.addEventListener(SlotEvents.CLEAR_ROUND, this.clearSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_REELTICKER_WIN, this.showSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.STOP_SPIN_AFTER_RESPONSE, this.setTotalWinCheck.bind(this));
    EventHandler.addEventListener("SHOW_TOTAL_WIN", this.showTotalWin.bind(this));
    EventHandler.addEventListener("EXIT_FS_STATE", this.onSpinStart.bind(this));

    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
    EventHandler.addEventListener("SHOW_ACCUMULATED_WIN", this.showAccumulatedWin.bind(this));
    EventHandler.addEventListener("SHOW_WIN_AFTER_BIG_WIN", this.showBigFinalWin.bind(this));
    EventHandler.addEventListener("STOP_MESSAGE_TWEEN", this.killScrollMsgTween.bind(this));
    EventHandler.addEventListener(SlotEvents.FREESPINS_UPDATE_UI_START, this.showUnfinishWin.bind(this));

    this.buildMessages();
    this.showFirstTicker();
    this.adjustText();
  }

  private adjustText(): void {
    if (appModel.language == "tr") {
      if (DeviceProxy.config.isDevice) {
        UIUtil.updateWordWrapWidth(this.winText, 300);
      } else {
        UIUtil.updateWordWrapWidth(this.winText, 400);
      }
    }
  }
  // ─── coin/cash mode ──────────────────────────────────────

  private changeCoinCashMode(): void {
    this.currentValue > 0 && (this.value.text = Util.formatCurrency(this.currentValue));
    this.adjustWinTextPos(30);
  }

  // ─── symbol text builder ─────────────────────────────────

  private createTextWithSymbols(
    text: string,
    textStyle: any,
    symbolScale: number,
    spacing: number,
    displayObjects?: any[],
  ): PixView {
    const container = UIUtil.getContainer();
    const regex = /(@([A-Za-z0-9_]+)|\{\{text(\d+)\}\})/g;
    let currentX = 0;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    const createTextElement = (content: string): PixText => {
      const textEl = UIUtil.getElement({ type: "Text", style: textStyle });
      if (appModel.language === "my") {
        UIUtil.updateFontSize(textEl, 60);
        UIUtil.updateTrim(textEl);
      }
      textEl.text = content;
      textEl.anchor.y = 0.5;
      return textEl;
    };

    while ((match = regex.exec(text)) !== null) {
      const matchStart = match.index;
      const matchEnd = regex.lastIndex;

      const plainText = text.substring(lastIndex, matchStart);
      if (plainText.length > 0) {
        const textEl = createTextElement(plainText);
        textEl.x = currentX;
        container.addChild(textEl);
        if (DeviceProxy.isDevice()) {
          if (appModel.language === "my") {
            textEl.x = currentX * 1.25;
          }
        }
        currentX += textEl.width + spacing;
      }

      if (match[2]) {
        // @symbolKey — insert a sprite
        const symbol = UIUtil.getSprite(match[2]);
        symbol.scale.set(symbolScale);
        symbol.anchor.y = 0.5;
        symbol.x = currentX;
        if (DeviceProxy.isDevice()) {
          if (appModel.language === "my") {
            if (match[2] != "SC") {
              symbol.anchor.x = 0.5;
              symbol.x += symbol.width * 0.7;
            } else {
              symbol.x -= symbol.width * 0.25;
            }
          }
        }
        container.addChild(symbol);
        currentX += symbol.width + spacing;
      } else if (match[3] && displayObjects) {
        // {{textN}} — insert a display object (e.g. BitmapText)
        const obj = displayObjects[parseInt(match[3]) - 1];
        if (obj) {
          if (obj.anchor) obj.anchor.y = 0.5;
          obj.x = currentX;
          container.addChild(obj);
          currentX += obj.width + spacing;
        }
      }

      lastIndex = matchEnd;
    }

    const remainingText = text.substring(lastIndex);
    if (remainingText.length > 0) {
      const textEl = createTextElement(remainingText);
      textEl.x = currentX;
      container.addChild(textEl);
      if (DeviceProxy.isDevice()) {
        if (appModel.language === "my") {
          textEl.x = currentX * 1.1;
        }
      }
    }

    this.textCont.addChild(container);
    container.x = this.getStartX(container);
    return container;
  }

  // ─── setup ───────────────────────────────────────────────

  protected buildMessages(): void {
    let scale = 0.5;
    if (DeviceProxy.isDevice()) {
      scale = 0.4;
    }
    this.messages = this.configData.content.map((key: string) => {
      return this.createTextWithSymbols(Util.getContent(key), "messageTextStyle", scale, 6);
    });
    const content1 = UIUtil.getBitmapText({
      name: "messageText1",
      type: "BitmapText",
      contentText: "x2",
      style: {
        fontFamily: "bitmapFont1",
        fontSize: appModel.language === "my" ? 80 : 100,
        fill: 0xffff00,
        padding: 30,
        trim: true,
      },
    });
    const content2 = UIUtil.getBitmapText({
      name: "messageText2",
      type: "BitmapText",
      contentText: "x100",
      style: {
        fontFamily: "bitmapFont1",
        fontSize: appModel.language === "my" ? 80 : 100,
        fill: 0xffff00,
        letterSpacing: appModel.language === "my" ? 0 : -2.5,
        padding: 30,
        trim: true,
      },
    });
    this.messages = this.configData.content.map((key: string, index: number) => {
      return this.createTextWithSymbols(
        Util.getContent(key),
        { fontFamily: "gameFont2", fill: [0xffffff], fontSize: 70, stroke: "0x6d2e0b", strokeThickness: 6 },
        0.3,
        8,
        index == 0 ? [content1, content2] : undefined,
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
    if (this.currentMessage) {
      this.currentMessage.visible = false;
      AnimationProxy.killTweensOf(this.currentMessage);
    }

    const message = this.messages[index];
    this.lastMessageIndex = index;
    this.currentMessage = message;

    message.visible = true;
    message.x = this.getStartX(message);
    message.y = this.getTextY();

    AnimationProxy.animateTween(message, {
      duration: this.scrollDuration,
      x: this.getEndX(message),
      ease: "none",
      onComplete: () => {
        message.visible = false;
        message.x = this.getStartX(message);
        onComplete?.();
      },
    });
  }

  private resetMessage(): void { }

  // ─── ticker ──────────────────────────────────────────────

  protected showFirstTicker(): void {
    const index = 0;
    this.lastMessageIndex = -1;
    this.scrollMessage(index, () => {
      if (!this.isSpinning || appModel.getTotalCascadeWin() <= 0) this.scrollNext();
    });
  }

  private scrollNext(): void {
    const index = this.getNextMessageIndex();
    this.scrollMessage(index, () => {
      if (!this.isSpinning || appModel.getTotalCascadeWin() <= 0) this.scrollNext();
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
    this.currentValue = 0;
    if (appModel.getIsFreeSpinsSession() && this.freeSpinAccumulatedWin > 0) {
      this.winText.text = Util.getContent("TotalWinText");
      this.value.text = Util.formatCurrency(this.freeSpinAccumulatedWin);
      this.currentValue = this.freeSpinAccumulatedWin;
      this.adjustWinTextPos(30);
    } else {
      this.setTotalWinCheck();
    }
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
    if (this.totalWinCheck || this.currentValue > 0 || this.isWinShowing) return;
    if (!this.currentMessage?.visible) {
      this.changeTicker();
    }
  }

  // ─── win flow ────────────────────────────────────────────

  // Called per cascade with that cascade's single win amount
  protected showSpinWin(value: number): void {
    this.isWinShowing = true;
    this.accumulatedWin += value; // add first, then display accumulated

    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }

    this.currentValue = this.accumulatedWin; // was: value
    this.winText.text = Util.getContent("winGameText");
    EventHandler.dispatchEvent("PLAY_WIN_SOUND");
    this.value.text = Util.formatCurrency(this.accumulatedWin); // was: value
    this.adjustWinTextPos(30);
    this.winTextCont.scale.set(0);

    const duration = appModel.doubleTurboMode ? 0.05 : appModel.turboMode ? 0.1 : 0.2;

    AnimationProxy.animateTween(this.winTextCont, {
      keyframes: [
        { scaleX: 1.1, scaleY: 1.1, duration: duration, ease: "back.out" },
        { scaleX: 1, scaleY: 1, duration: duration * 0.5, ease: "back.out" },
      ],
      onComplete: () => {
        StateManager.doNextStep();
      },
    });
  }
  protected killScrollMsgTween(): void {
    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }
  }

  protected showAccumulatedWin(): void {
    this.isWinShowing = true;

    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }

    // Show "Win [accumulatedWin]" while multiplier is flying
    this.winText.text = Util.getContent("winGameText");
    EventHandler.dispatchEvent("PLAY_WIN_SOUND");
    this.value.text = Util.formatCurrency(this.accumulatedWin);
    this.adjustWinTextPos(30);
    this.winTextCont.scale.set(1);
    // this.bgAnimToggler(2);
  }
  // Entry point after PLAY_MUL_TO_TEXT_ANIM fires SHOW_TOTAL_WIN
  protected showTotalWin(): void {
    this.isWinShowing = true;

    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }

    const totalWin = appModel.getTotalCascadeWin();
    const totalBet = appModel.getTotalBet();
    const winType = this.getWinType(totalWin, totalBet);
    const hasMultiplier = this.accumulatedWin !== totalWin;
    const delay =
      appModel.doubleTurboMode && !appModel.getIsAutoSession() && !appModel.getIsFreeSpinsSession()
        ? 150
        : appModel.turboMode
          ? 300
          : 500;
    if (hasMultiplier) {
      // Multiplier cases — multiplier anim already landed on "Win [acc]"
      // now either tick up or jump then fire big win
      if (winType === "bigWin") {
        // Jump win amount to total (still "Win" text) then fire big win
        this.value.text = Util.formatCurrency(totalWin);
        this.currentValue = totalWin;
        this.adjustWinTextPos(30);
        // this.bgAnimToggler(6);
        EventHandler.dispatchEvent("SHOW_BIG_WIN");
        // You call showFinalTotalWin() on big win anim complete
      } else if (winType === "midWin") {
        this.bgAnimToggler(3);
        this.bg.addEventListener("complete", () => {
          this.bg.removeEventListeners();
          this.winText.text = Util.getContent("TotalWinText");
          this.adjustWinTextPos(30);
          this.playWinTickUp(0, totalWin, () => {
            this.showFinalWin(totalWin, winType);
            EventHandler.dispatchEvent("PLAY_ROLL_UP_TERM_SOUND");
          });
        });
      } else {
        this.showFinalWin(totalWin, winType);
      }
    } else {
      // No multiplier cases
      this.winText.text = Util.getContent("winGameText");
      this.value.text = Util.formatCurrency(this.accumulatedWin);
      this.adjustWinTextPos(30);
      this.winTextCont.scale.set(1);
      if (winType === "bigWin") {
        // Show "Win [acc]" then immediately fire big win
        // this.bgAnimToggler(6);
        this.value.text = Util.formatCurrency(totalWin);
        this.currentValue = totalWin;
        EventHandler.dispatchEvent("SHOW_BIG_WIN");
        // You call showFinalTotalWin() on big win anim complete
      } else if (winType === "midWin") {
        setTimeout(() => {
          this.bgAnimToggler(3);
          this.bg.addEventListener("complete", () => {
            this.bg.removeEventListeners();
            this.winText.text = Util.getContent("TotalWinText");
            this.adjustWinTextPos(30);

            this.playWinTickUp(0, totalWin, () => {
              this.showFinalWin(totalWin, winType);
              EventHandler.dispatchEvent("PLAY_ROLL_UP_TERM_SOUND");
            });
          });
        }, delay);
      } else {
        // Mid/default — show accumulated for 500ms then show total win
        setTimeout(() => {
          this.showFinalWin(totalWin, winType);
          const randomNo = Math.floor(Math.random() * 2);
          this.bgAnimToggler(2);
        }, delay);
      }
    }
  }
  private showBigFinalWin() {
    this.bgAnimToggler(6);
    EventHandler.dispatchEvent("PLAY_TOTAL_WIN_CELBRATION_SOUND");
    const totalWin = appModel.getTotalCascadeWin();
    this.showFinalWin(totalWin, "bigWin");
  }
  // Ticks "Win" counter from accumulated → total, keeping "Win" text
  private playWinTickUp(from: number, to: number, onComplete: () => void): void {
    const obj = { val: from };
    this.winTextCont.scale.set(1);
    EventHandler.dispatchEvent("PLAY_ROLL_UP_WIN_SOUND");
    !appModel.doubleTurboMode && EventHandler.dispatchEvent("PLAY_TOTAL_WIN_COUNTER_SOUND");
    const duration = appModel.doubleTurboMode ? 0 : appModel.turboMode ? 1 : 1.5;
    this.adjustWinTextPos(30);
    AnimationProxy.animateTween(obj, {
      duration: duration,
      val: to,
      ease: "power1.out",
      onUpdate: () => {
        this.currentValue = obj.val;
        this.value.text = Util.formatCurrency(obj.val);
        this.adjustWinTextPos(30);
      },
      onComplete,
    });
  }

  showUnfinishWin(): void {
    if (appModel.getIsUnfinishedGame() && (appModel.getUnfinishedTotalWin() || appModel.getUnfinishedTotalWin() > 0 || appModel.fsInfo?.totalFreespinWinAmount > 0)) {
      if (this.currentMessage) {
        AnimationProxy.killTweensOf(this.currentMessage);
        this.currentMessage.visible = false;
      }
      const baseWin = appModel.fsInfo?.totalFreespinWinAmount ?? 0;
      this.freeSpinAccumulatedWin = appModel.getUnfinishedTotalWin() + baseWin;
      this.winText.text = Util.getContent("TotalWinText");
      this.value.text = Util.formatCurrency(this.freeSpinAccumulatedWin);
      this.currentValue = this.freeSpinAccumulatedWin;
      this.adjustWinTextPos(30);
    }
  }

  // Shows "Total Win [total]" — used for mid/default win cases
  private showFinalWin(totalWin: number, winType: string): void {
    if (winType === "midWin") {
      this.bgAnimToggler(4);
    }

    // Accumulate freespin total win when round finalizes
    // if (appModel.getIsFreeSpinsSession()) {
    this.freeSpinAccumulatedWin += totalWin;
    // }
    EventHandler.dispatchEvent("PLAY_TOTAL_WIN_SOUND");
    this.winText.text = Util.getContent("TotalWinText");
    this.value.text = Util.formatCurrency(totalWin);
    this.currentValue = totalWin;
    this.adjustWinTextPos(30);
    const delay = appModel.doubleTurboMode ? 150 : appModel.turboMode ? 150 : 0;

    this.playScaleAnimation(() => {
      setTimeout(() => {
        StateManager.doNextStep();
      }, delay);
    });
  }

  // ─── win helpers ─────────────────────────────────────────

  private getWinType(totalWin: number, totalBet: number): string {
    if (totalWin >= 15 * totalBet) return "bigWin";
    if (totalWin >= 5 * totalBet) return "midWin";
    return "default";
  }

  private playScaleAnimation(onComplete?: () => void): void {
    const duration = appModel.doubleTurboMode ? 0 : appModel.turboMode ? 0.1 : 0.2;
    AnimationProxy.animateTween(this.winTextCont, {
      keyframes: [
        { scaleX: 1.1, scaleY: 1.1, duration: duration, ease: "back.out" },
        { scaleX: 1, scaleY: 1, duration: duration * 0.5, ease: "back.out" },
      ],
      onComplete,
    });
  }

  private bgAnimToggler(value: number): void {
    this.bg.removeEventListeners();
    this.bgValue = value;
    switch (value) {
      case 1:
        this.isBgIdle = true;
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.idle, loop: true });
        break;
      case 2:
        this.isBgIdle = false;
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.action, loop: false });
        this.bg.addEventListener("complete", this.bgAnimToggler.bind(this, 1));
        break;
      case 3:
        this.adjustWinTextPos(30);
        this.isBgIdle = false;
        this.bg.setSkin(skinArray[1]);
        this.bg.playAnimation({ state: bgAnimState.transtion1, loop: false });
        break;
      case 4:
        this.isBgIdle = false;
        this.bg.setSkin(skinArray[2]);
        this.bg.playAnimation({ state: bgAnimState.action, loop: false });
        break;
      case 5:
        this.isBgIdle = false;
        this.bg.setSkin(skinArray[2]);
        this.bg.playAnimation({ state: bgAnimState.transition2, loop: false });
        this.bg.addEventListener("complete", this.bgAnimToggler.bind(this, 6));
        break;
      case 6:
        this.isBgIdle = false;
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
    this.winTextCont.y =
      this.maskRect.y +
      this.maskRect.height -
      this.value.height * (this.bgValue === 6 ? 0.8 : this.bgValue === 4 || this.bgValue === 3 ? 0.68 : 0.55);
  }

  protected showSpinWinCountup(): void { }

  // ─── clear ───────────────────────────────────────────────

  protected clearSpinWin(): void {
    this.totalWin = 0;
    this.accumulatedWin = 0;
    this.isWinShowing = false;
    if (!this.isBgIdle) {
      this.bgAnimToggler(1);
    }

    if (!appModel.getIsFreeSpinsSession()) {
      this.freeSpinAccumulatedWin = 0; // reset on returning to base game
      this.value.text = "";
      this.winText.text = "";
    }
  }
}
