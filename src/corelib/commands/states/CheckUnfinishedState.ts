import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { CONSTANTS } from '@core/utils/CONSTANTS';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';

class CheckUnfinishedStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    if(appModel.getPromoFSData){
      EventHandler.dispatchEvent(SlotEvents.UPDATE_UI_FOR_PROMO_FS_START);
    }
    if (appModel.getIsUnfinishedGame()) {
      EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
      EventHandler.dispatchEvent(SlotEvents.RENDER_UNFINISHED_REEL);
      EventHandler.dispatchEvent(SlotEvents.RENDER_GAME_UNFINISHED_ELEMENTS);
      EventHandler.dispatchEvent(SlotEvents.DISABLE_CONTROLPANEL);
      
      if (appModel.getIsFeatureTriggered()) {
        const fType = appModel.getUnfinishedFeatureType();
        if (fType === CONSTANTS.FEATURE_TYPE_FREESPIN) {
          StateManager.goToState(STATES.ENTER_FREESPINS_STATE);
        } else {
        }
      } else {
      }
    } else if (appModel.isPromoFSAvailable && !appModel.transitionActive) {
      EventHandler.dispatchEvent(SlotEvents.SHOW_GIFT_BOX_FS_ANIM);
    } else {
      StateManager.next();
    }
  }
}

export const CheckUnfinishedState = new CheckUnfinishedStateCommand();
