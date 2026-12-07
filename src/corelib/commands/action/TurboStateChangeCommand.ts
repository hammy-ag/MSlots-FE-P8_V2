import { ActionCommand } from "@core/commands/core/ActionCommand";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
class TurboStateChangeCmd extends ActionCommand {
  private count = 0;
  public execute(data: any = null) {
    super.execute(data);
    appModel.turboMode = data.turbo;
    appModel.doubleTurboMode = data.doubleTurbo;
    if (this.count > 2) {
      this.count = 0;
    }
    EventHandler.dispatchEvent(SlotEvents.TURBO_STATE_CHANGED, this.count);
    this.count++;
  }
}

export const TurboStateChangeCommand = new TurboStateChangeCmd();
