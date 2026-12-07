import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { StateManager } from '@core/states/StateManagerService';
import { Util } from '@core/utils/UtilService';
import { STATES } from '@core/states/StateConstants';

class CompleteGameRoundStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);

    // Check and show max cap popup for normal spins
    if (appModel.getIsMaxCapReachedForNormalSpin() && !appModel.getIsFreeSpinsSession()) {
      const maxCapText = Util.getContent('NormalSpinExitTextForMaxCapReached');
      if (maxCapText) {
        const obj: any = {};
        obj.title = Util.getContent('congratText');
        obj.message1 = Util.parseMessage(maxCapText, [
          Util.formatCurrency(appModel.getTotalFreespinWinAmountForNormalSpin()),
        ]);
        obj.callbackFunction = null;
        EventHandler.dispatchEvent(SlotEvents.SHOW_FS_POPUP, obj);
      }
    }
    EventHandler.dispatchEvent(SlotEvents.UPDATE_FS_TOTALWIN);
    EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE);
    StateManager.goToState(STATES.CHECK_AUTOSPIN_STATE);
  }
}

export const CompleteGameRoundState = new CompleteGameRoundStateCommand();
