import { PixToggleButton } from "@core/pixiwrapper/PixToggleButton";
import { PixSprite } from "@core/pixiwrapper/PixSprite";
import { UIUtil } from "@core/utils/UIUtilService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { AppEvents } from "@core/events/AppEvents";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";

type DualView = {
  landscape: PixSprite;
  portrait?: PixSprite;
};
export class PixDualSpriteToggleButton extends PixToggleButton {
  private resizeHandler = this.updateViews.bind(this);

  private normal = {
    defaultView: {} as DualView,
    hoverView: {} as DualView,
    pressedView: {} as DualView,
  };

  private selected = {
    defaultView: {} as DualView,
    hoverView: {} as DualView,
    pressedView: {} as DualView,
  };

  constructor(btnData: any, configData: any) {
    super(btnData, configData);

    this.createViews();
    this.updateViews();

    EventHandler.addEventListener(AppEvents.APP_RESIZE_UPDATE_UI, this.resizeHandler);
  }

  private createViews() {
    const make = (name: string): DualView => {
      const portraitName = name + "_P";
      return {
        landscape: UIUtil.getSprite(name),
        ...(UIUtil.hasTexture(portraitName) && { portrait: UIUtil.getSprite(portraitName) }),
      };
    };

    this.normal.defaultView = make(this.configData.options.defaultView);
    this.normal.hoverView = make(this.configData.options.hoverView);
    this.normal.pressedView = make(this.configData.options.pressedView);

    this.selected.defaultView = make(this.configData.selectedOptions.defaultView);
    this.selected.hoverView = make(this.configData.selectedOptions.hoverView);
    this.selected.pressedView = make(this.configData.selectedOptions.pressedView);
  }

  private updateViews() {
    if (this.destroyed) return;

    const isPortrait =
      DeviceProxy.isDevice() && DeviceProxy.config.isPortrait;

    const state = this.isSelected ? this.selected : this.normal;

    this.defaultView = isPortrait
      ? (state.defaultView.portrait ?? state.defaultView.landscape)
      : state.defaultView.landscape;

    this.hoverView = isPortrait
      ? (state.hoverView.portrait ?? state.hoverView.landscape)
      : state.hoverView.landscape;

    this.pressedView = isPortrait
      ? (state.pressedView.portrait ?? state.pressedView.landscape)
      : state.pressedView.landscape;

  }

  public setSelected(selected: boolean) {
    super.setSelected(selected);
    this.updateViews();
  }
}