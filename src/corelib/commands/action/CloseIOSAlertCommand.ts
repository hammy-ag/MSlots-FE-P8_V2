import { ActionCommand } from '@core/commands/core/ActionCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';

class CloseIOSAlertCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.IOS_ALERT_CANCEL_BTN_CLICKED, data);
  }
}

export const CloseIOSAlertCommand = new CloseIOSAlertCmd();
