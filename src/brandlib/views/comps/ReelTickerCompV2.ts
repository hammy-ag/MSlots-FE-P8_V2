import { StandardView } from '@core/pixiwrapper/StandardView';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixView } from '@core/pixiwrapper/PixView';
import { Util } from '@core/utils/UtilService';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { ReelWinTicker } from '@core/views/comps/ReelWinTicker';

export class ReelTickerCompV2 extends StandardView {
  protected tickerIndex: number = 0;
  private bg: any;
  private maskRect: any;
  private textCont: any;
  private totalWin: number = 0;
  protected reelWinTicker: ReelWinTicker;
  private messages: PixView[] = []; // containers — can hold text + sprite
  private lastMessageIndex: number = -1;
  private isSpinning: boolean = false;
  private scrollDuration: number;
  private currentMessage: PixView | null = null;

  constructor(config) {
    super(config);
    this.bg = this.elementsList['bg'];
    this.maskRect = this.elementsList['maskRect'];
    this.textCont = this.elementsList['textCont'];
    this.textCont.mask = this.maskRect;
    this.reelWinTicker = this.elementsList['reelWinTicker'];
    this.scrollDuration = this.configData.scrollDuration ?? 8;

    EventHandler.addEventListener(SlotEvents.START_SPIN, this.onSpinStart.bind(this));
    EventHandler.addEventListener(SlotEvents.IDLE_STATE_ENTRY, this.onSpinEnd.bind(this));
    EventHandler.addEventListener(SlotEvents.CLEAR_ROUND, this.clearSpinWin.bind(this));
    EventHandler.addEventListener(SlotEvents.SHOW_REELTICKER_WIN, this.showSpinWin.bind(this));

    this.buildMessages();
    this.showFirstTicker();
  }

  // ─── setup ───────────────────────────────────────────────

  protected buildMessages(): void {
    // override in subclass to create custom message containers
    // by default creates text only messages from config
    this.messages = this.configData.content.map((key: string) => {
      return this.createTextMessage(Util.getContent(key));
    });
  }

  protected createTextMessage(text: string): PixView {
    const container = new PixView();
    const pixText = new PixText({ text }, {});
    pixText.anchor.set(0, 0.5);
    container.addChild(pixText);
    this.textCont.addChild(container);
    container.visible = false;
    return container;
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
      ease: 'none',
      onComplete: () => {
        message.visible = false;
        message.x = this.getStartX(message); // reset silently
        onComplete?.();
      },
    });
  }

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
    if (this.currentMessage) {
      AnimationProxy.killTweensOf(this.currentMessage);
      this.currentMessage.visible = false;
    }
    const index = this.getSpinMessageIndex();
    this.scrollMessage(index); // no chaining during spin
  }

  protected onSpinEnd(): void {
    this.isSpinning = false;
    if (this.totalWin > 0) return;
    this.changeTicker();
  }

  // ─── win ─────────────────────────────────────────────────

  protected showSpinWin(data: any): void {
    if (this.reelWinTicker) {
      if (this.currentMessage) this.currentMessage.visible = false;
    }
    this.totalWin += data.value;
  }

  protected showSpinWinCountup(): void {}

  protected clearSpinWin(): void {
    this.totalWin = 0;
    this.changeTicker();
  }
}