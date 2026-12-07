import { StandardView } from "@core/pixiwrapper/StandardView";
import { PixText } from "@core/pixiwrapper/PixText";
import { Util } from "@core/utils/UtilService";
import { SlotEvents } from "@core/events/SlotEvents";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixAmountText } from "@core/pixiwrapper/PixAmountText";

export class LineWinAmountComp extends StandardView {
  private valueText: PixAmountText;
  private value: number;
  constructor(config) {
    super(config);
    this.valueText = this.elementsList["valueText"];
    EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.changeCoinCashMode.bind(this));
  }

  public reset(): void {
    this.valueText.text = "";
    this.value = 0;
  }
  private changeCoinCashMode() : void{
    this.value > 0 && (this.valueText.text = Util.formatCurrency(this.value));
  }
  public showWin(value: number): void {
    this.value = value;
    this.value > 0 && (this.valueText.text = Util.formatCurrency(this.value));
  }
}
