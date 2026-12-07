import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { Clock } from '@core/utils/Clock';
import { StateManager } from '@core/states/StateManagerService';

class SpinResponseReceivedStateCommand extends StateCommand {
  private timeoutId: any;
  public async execute(data: any = null) {
    super.execute(data);
    if (appModel.isErrorOccurred) return;
    // Must be set before SPIN_RESPONSE_STATE so listeners (e.g. spin button) see the response as received
    appModel.spinResponseRecieved = true;
    EventHandler.dispatchEvent("SPIN_RESPONSE_STATE");
    if (appModel.quickStop && !appModel.getIsAutoSession() && !appModel.getIsFreeSpinsSession()) {
      appModel.quickStop = false;
      EventHandler.dispatchEvent(SlotEvents.QUICK_STOP_SPIN);
    } else {
      appModel.quickStop = true;
      EventHandler.dispatchEvent(SlotEvents.STOP_SPIN_AFTER_RESPONSE);
    }
  }

  public doNextStep(data: any = null) {
    super.doNextStep(data);
    EventHandler.dispatchEvent(SlotEvents.SHOW_SPIN_BUTTON);
    StateManager.next();
  }
}
export const SpinResponseReceivedState = new SpinResponseReceivedStateCommand();
