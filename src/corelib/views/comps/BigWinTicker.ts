import { StandardView } from "@core/pixiwrapper/StandardView";
import { PixText } from "@core/pixiwrapper/PixText";
import { Util } from "@core/utils/UtilService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { PixAmountText } from "@core/pixiwrapper/PixAmountText";

export class BigWinTicker extends StandardView {
  private valueText: PixAmountText;
  private titleText: PixText;
  private currentValue: number;
  private targetValue: number;
  private duration: number;
  private startTime: number;
  private startValue: number;
  private tickerActive: boolean;
  private showCurrency: boolean;
  constructor(config) {
    super(config);
    this.valueText = this.elementsList["valueText"];
    this.titleText = this.elementsList["titleText"];

    this.currentValue = 0;
    this.targetValue = this.currentValue;

    this.duration = 1000; // default 1 second
    this.startTime = null;
    this.startValue = this.currentValue;
    this.tickerActive = false;
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
  }

  public reset(): void {
    this.tickerActive = false;
    this.valueText.text = "";
    this.currentValue = 0;
  }
  public showSpinValue(newValue: number, showCurrency: boolean = false): void {
    this.visible = true;
    this.currentValue = newValue;
    this.valueText.text = Util.formatWinCurrency(this.currentValue);
  }
  public getValueText(): PixAmountText {
    return this.valueText;
  }
  public countUpValue(newValue: number, duration: number = 2000, showCurrency: boolean = false): void {
    this.visible = true;
    this.showCurrency = showCurrency;
    this.targetValue = newValue;
    this.duration = duration;
    this.startTime = null;
    this.startValue = this.currentValue;

    if (!this.tickerActive) {
      this.tickerActive = true;
      requestAnimationFrame(this.update.bind(this));
    }
  }

  public skipToFinalValue(): void {

    this.currentValue = this.targetValue;
    this.valueText.text = Util.formatWinCurrency(this.targetValue);

    this.tickerActive = false;
  }
  private changeCoinCashMode(): void {
    this.currentValue > 0 && (this.valueText.text = Util.formatWinCurrency(this.currentValue));
  }
  protected update(timestamp) {
    if (this.startTime === null) this.startTime = timestamp;
    if (!this.tickerActive) {
      return;
    }

    const progress = (timestamp - this.startTime) / this.duration;
    const clamped = Math.min(progress, 1);

    this.currentValue = this.startValue + (this.targetValue - this.startValue) * clamped;

    // update text display
    this.valueText.text = Util.formatWinCurrency(this.currentValue);

    if (clamped < 1) {
      if (this.tickerActive) {
        requestAnimationFrame(this.update.bind(this));
      }
    } else {
      this.tickerActive = false;
      this.emit("COUNTUP_COMPLETED");
    }
  }
}
