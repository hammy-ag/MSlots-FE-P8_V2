import { ActionCommand } from '@core/commands/core/ActionCommand';
import { SlotEvents } from '@core/events/SlotEvents';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';

class CloseSettingsCmd extends ActionCommand {
  public execute(data: any = null) {
    super.execute(data);
    EventHandler.dispatchEvent(SlotEvents.SETTINGS_CANCEL_BTN_CLICKED, data);
  }
}

export const CloseSettingsCommand = new CloseSettingsCmd();
