import { StateCommand } from '@core/commands/core/StateCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { STATES } from '@core/states/StateConstants';
import { StateManager } from '@core/states/StateManagerService';

class CheckISTumblePendingStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    const isTumblePending = appModel.isTumbleRemaining();
    if (!isTumblePending) {
      StateManager.goToState(STATES.CHECK_FEATURE_STATE);
    } else {
      if (appModel.getIsRespinTrigger()) {
        appModel.tumbleIndex++;
        // EventHandler.dispatchEvent(SlotEvents.START_SPIN);        
        EventHandler.dispatchEvent('PLAY_RESPIN_AMIM');
        // StateManager.next();
      } else {
        StateManager.next();
      }
    }
  }
}

export const CheckIsTumblePendingState = new CheckISTumblePendingStateCommand();
