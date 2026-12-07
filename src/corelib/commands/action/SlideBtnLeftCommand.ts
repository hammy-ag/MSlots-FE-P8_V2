import { ActionCommand } from '@core/commands/core/ActionCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';

export class SlideBtnLeftCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.BUY_BONUS_SLIDE_LEFT);
  }
}

export const SlideBtnLeftCommand = new SlideBtnLeftCmd();