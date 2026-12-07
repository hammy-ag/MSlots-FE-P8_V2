import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';

class CheckFeatureStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent("CHECK_SCROLL_MSG");
    if (appModel.getIsFeatureTriggered()) {
      if (appModel.getIsFreeSpinsSession()) {
        StateManager.goToState(STATES.CHECK_FS_STATE);
      } else if (appModel.getIsFSTriggered()) {
        StateManager.goToState(STATES.ENTER_FREESPINS_STATE);
      } else {
      }
    } else if (appModel.isPromoFSSpinSession) {
        StateManager.goToState(STATES.CHECK_PROMOFS_STATE);
    } else {
      StateManager.next();
    }
  }
}

export const CheckFeatureState = new CheckFeatureStateCommand();
