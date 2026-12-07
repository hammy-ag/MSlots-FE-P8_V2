import { ActionCommand } from '@core/commands/core/ActionCommand';
import { Util } from '@core/utils/UtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';

class ShowLowBalanceErrorCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    const obj: any = {};
    obj.title = Util.getContent('insufficientFundTitle');
    obj.data = {};
    obj.data.content = "lowBalanceText";
    obj.okCallback = this.onServerErrorOKClicked;
    obj.callbankFunc = this.onServerErrorOKClicked;
    EventHandler.dispatchEvent(SlotEvents.SHOW_ERROR_POPUP, obj);
  }

  private onServerErrorOKClicked() {
    EventHandler.dispatchEvent(SlotEvents.HIDE_ERROR_POPUP, true);
  }
}

export const ShowLowBalanceErrorCommand = new ShowLowBalanceErrorCmd();
