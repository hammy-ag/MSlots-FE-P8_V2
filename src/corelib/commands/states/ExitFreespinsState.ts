import { StateCommand } from '@core/commands/core/StateCommand';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SlotEvents } from '@core/events/SlotEvents';
import { appModel } from '@core/models/services/AppModelService';
import { Util } from '@core/utils/UtilService';
import { STATES } from '@core/states/StateConstants';
import { StateManager } from '@core/states/StateManagerService';

class ExitFreespinsStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    // EventHandler.dispatchEvent(SlotEvents.FREESPINS_UPDATE_UI_END);
    if (appModel.getIsAutoSession()) {
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_UI_START);
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_COUNT);
    }
    appModel.clearUnfinishedInfo();

    const fswin = appModel.getTotalFreespinWinAmount();
    const obj: any = {};
    if (appModel.getTotalFreespinWinAmount() > 0) {
      obj.title = Util.getContent('congratText');
      obj.message1 = Util.getContent("youwonText");
      obj.message2 = Util.formatCurrency(appModel.getTotalFreespinWinAmount());
      obj.message3 = Util.getContent("fromFSWinTxt");
    } else {
      obj.title = Util.getContent('infoText');
      obj.message1 = Util.getContent('FSExitNoWinText');
    }

    obj.callbackFunction = this.exitFreespin.bind(this);
    EventHandler.dispatchEvent(SlotEvents.SHOW_FS_POPUP, obj);
    EventHandler.dispatchEvent(SlotEvents.SET_MG_MULTIPLIERS_VISIBLITY, true);
    EventHandler.dispatchEvent(SlotEvents.SET_FS_MULTIPLIERS_VISIBLITY, false);
    EventHandler.dispatchEvent(SlotEvents.RESET_MULTIPLIER);
  }
  protected async exitFreespin() {
    EventHandler.dispatchEvent(SlotEvents.SHOW_MAINGAME_BG);
    // Update balance with final free spin wins
    appModel.endFreeSpinsSession();
    EventHandler.dispatchEvent(SlotEvents.FREESPINS_UPDATE_UI_END);
    StateManager.goToState(STATES.COMPLETE_GAMEROUND_STATE);
  }
}

export const ExitFreespinsState = new ExitFreespinsStateCommand();
