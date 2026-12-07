import { StateCommand } from '@core/commands/core/StateCommand';
import { appModel } from '@core/models/services/AppModelService';
import { StateManager } from '@core/states/StateManagerService';
import { STATES } from '@core/states/StateConstants';
import { Util } from '@core/utils/UtilService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { Clock } from '@core/utils/Clock';
class CheckFSStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.UPDATE_FS_TOTALWIN);
    if (appModel.getIsNextFSPossible()) {
      if (appModel.isFSRetriggered()) {
        EventHandler.dispatchEvent(SlotEvents.SHOW_SCATTER_TRIGGER);
      } else {
        await Clock.wait(150);
        this.exitState(true);
      }
    } else {
      EventHandler.dispatchEvent("EXIT_FS_STATE");
      setTimeout(()=>{StateManager.goToState(STATES.EXIT_FREESPINS_STATE);}, 600);
    }
  }
  public doNextStep(): void {
    const obj: any = {};
    obj.title = Util.getContent('congratText');
    obj.message1 = Util.getContent("freespinWinText1");
    obj.message2 = appModel.getFSRetriggerCount();
    obj.message3 = Util.getContent("retriggerMsg1");
    obj.callbackFunction = this.exitState.bind(this);
    EventHandler.dispatchEvent(SlotEvents.SHOW_FS_POPUP, obj);
  }
  public exitState(flag): void {
    !flag? EventHandler.dispatchEvent("SHOW_FS_RETRIGGER_UI"):'';
    StateManager.goToState(STATES.FS_SPIN_START_STATE);
  }
}

export const CheckFSState = new CheckFSStateCommand();
