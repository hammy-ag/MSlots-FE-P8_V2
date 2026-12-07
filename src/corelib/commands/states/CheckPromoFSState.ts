import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { CONSTANTS } from '@core/utils/CONSTANTS';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';

class CheckPromoFSStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    if(appModel.isPromoFSSpinSession){
      if(appModel?.getPromoFSData?.remainingPlayCount>0){
        StateManager.next();
      }else{
        StateManager.goToState(STATES.EXIT_PROMO_FS_STATE);
      }
    }else{
    }
  }
}

export const CheckPromoFSState = new CheckPromoFSStateCommand();
