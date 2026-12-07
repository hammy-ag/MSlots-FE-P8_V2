import { StateCommand } from "@core/commands/core/StateCommand";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { StateManager } from "@core/states/StateManagerService";
import { CONSTANTS } from "@core/utils/CONSTANTS";

class ShowSpinWinStateCommand extends StateCommand {
  private timeoutId: any;
  private completedIndex: number;
  public async execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.SHOW_PROMO_FS_WIN)
    if (appModel.isCascadeGame()) {
      if (appModel.getTotalCascadeWin() > 0) {
        EventHandler.dispatchEvent("DISABLE_SPIN_BUTTON");
      }
      if (!appModel.isTumbleRemaining() && appModel.getTotalCascadeWin() > 0) {
        const winType = appModel.getWinType();
        this.completedIndex = 0;
        if (winType === CONSTANTS.BELOW_TOTALBET_WIN || winType === CONSTANTS.STANDARD_WIN) {
          EventHandler.dispatchEvent("PLAY_MUL_TO_TEXT_ANIM");
        } else {
          EventHandler.dispatchEvent("PLAY_MUL_TO_TEXT_ANIM");
          // EventHandler.dispatchEvent("SHOW_BIG_WIN");
        }
      } else if (appModel.getTumbleSpinWin() > 0) {
        this.completedIndex = 0;
        EventHandler.dispatchEvent(SlotEvents.SHOW_SPIN_WIN);
      } else {
        StateManager.next();
      }
    } else {
      if (appModel.getSpinWin() > 0) {
        this.completedIndex = 0;
        EventHandler.dispatchEvent(SlotEvents.SHOW_SPIN_WIN);
      } else {
        StateManager.next();
      }
    }
  }
  public doNextStep(): void {
    this.completedIndex++;
    // if (this.completedIndex === 2) {
    EventHandler.dispatchEvent(SlotEvents.CLEAR_WINS);
    StateManager.next();
    // }
  }

  public async destroy(data: any = null): Promise<void> {
    super.destroy(data);
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}

export const ShowSpinWinState = new ShowSpinWinStateCommand();
