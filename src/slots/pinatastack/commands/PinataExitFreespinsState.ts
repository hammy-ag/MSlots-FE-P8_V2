import { StateCommand } from "@core/commands/core/StateCommand";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { Util } from "@core/utils/UtilService";
import { STATES } from "@core/states/StateConstants";
import { StateManager } from "@core/states/StateManagerService";

class PinataExitFreespinsStateCommand extends StateCommand {
  public async execute(data: any = null) {
    super.execute(data);
    // EventHandler.dispatchEvent(SlotEvents.FREESPINS_UPDATE_UI_END);
    if (appModel.getIsAutoSession()) {
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_UI_START);
      EventHandler.dispatchEvent(SlotEvents.AUTOPLAY_UPDATE_COUNT);
    }

    const fswin = appModel.getFSTotalWin();
    const obj: any = {};
    // if (appModel.getFSTotalWin() > 0) {
    obj.title = Util.getContent("congratText");
    obj.message1 = Util.getContent("youwonText");
    obj.message2 = Util.formatCurrency(appModel.getFSTotalWin());
    obj.message3 = Util.getContent("fromFSWinTxt");
    EventHandler.dispatchEvent("PLAY_SFX_BANNER_APPEAR_END_SOUND");
    // } else {
    //   obj.title = Util.getContent("infoText");
    //   obj.message1 = Util.getContent("FSExitNoWinText");
    //   obj.message2 = "";
    //   obj.message3 = "";
    // }

    obj.callbackFunction = this.exitFreespin.bind(this);
    EventHandler.dispatchEvent(SlotEvents.SHOW_FS_POPUP, obj);
    EventHandler.dispatchEvent(SlotEvents.SET_MG_MULTIPLIERS_VISIBLITY, true);
    EventHandler.dispatchEvent(SlotEvents.SET_FS_MULTIPLIERS_VISIBLITY, false);
    EventHandler.dispatchEvent(SlotEvents.RESET_MULTIPLIER);
  }
  protected async exitFreespin() {
    EventHandler.dispatchEvent("STOP_FREESPIN_BG_MUSIC");
    EventHandler.dispatchEvent("PLAY_FREESPIN_TERM_MUSIC");
    setTimeout(() => {
      EventHandler.dispatchEvent("START_MAINGAME_BG_MUSIC");
    }, 2700);
    EventHandler.dispatchEvent("PLAY_SFX_BANNER_CLICK_COLLECT_SOUND");
    EventHandler.dispatchEvent(SlotEvents.SHOW_MAINGAME_BG);
    // Update balance with final free spin wins
    appModel.endFreeSpinsSession();
    EventHandler.dispatchEvent(SlotEvents.FREESPINS_UPDATE_UI_END);
    StateManager.goToState(STATES.COMPLETE_GAMEROUND_STATE);
    if (!appModel.getBetTypeForPromoFS) {
      appModel.revertToSavedOrDefaultBet();
      EventHandler.dispatchEvent(SlotEvents.UPDATE_TOTALBET);
    }
  }
}

export const ExitFreespinsState = new PinataExitFreespinsStateCommand();
