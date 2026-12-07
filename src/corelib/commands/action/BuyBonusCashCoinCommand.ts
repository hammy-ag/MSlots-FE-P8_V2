import { ActionCommand } from '@core/commands/core/ActionCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { appModel } from '@core/models/services/AppModelService';

class BuyBonusCashCoinCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    let currencyMode = appModel.getCoinCashMode();
    currencyMode = currencyMode === 0 ? 1 : 0;
    appModel.setCoinCashMode(currencyMode);
    EventHandler.dispatchEvent(SlotEvents.COIN_CASH_MODE_CHANGED);
  }
}

export const BuyBonusCashCoinCommand = new BuyBonusCashCoinCmd();
