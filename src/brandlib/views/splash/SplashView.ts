import { SplashStartCommand } from "@core/commands/action/SplashStartCommand";
import { AppEvents } from "@core/events/AppEvents";
import { SlotEvents } from "@core/events/SlotEvents";
import { appModel } from "@core/models/services/AppModelService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { PixGraphics } from "@core/pixiwrapper/PixGraphics";
import { PixView } from "@core/pixiwrapper/PixView";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { UIUtil } from "@core/utils/UIUtilService";
import { PaytablePagesComp } from "./PaytablePagesComp";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { FancyButton } from "@pixi/ui";
import { GameProxy } from "@core/models/GameConfigProxy";
import { RequestFullscreenCommand } from "@core/commands/action/RequestFullscreenCommand";
export class SplashView extends ResponsesiveChildrenView {
  private pagesComp: PaytablePagesComp;
  private volatileComp: PixView;
  private bg: PixGraphics;
  private startBtn: FancyButton;
  private timer: number;
  private readyTimer: number;

  constructor(config: any) {
    super(config);
    this.resizeView();
    this.pagesComp = this.elementsList["pagesComp"];
    this.volatileComp = this.elementsList["volatileComp"];
    this.bg = this.elementsList["bg"];
    this.timer = null
    this.startBtn = this.pagesComp.elementsList["startBtn"];
    EventHandler.addEventListener(AppEvents.SOUNDS_LOADING_COMPLETE, this.onPrimaryAssetsLoaded.bind(this));

    if (appModel.isReplayLaunch) {
      UIUtil.setClickable(this.startBtn, false);
    }
    GameProxy.config.isSplashRemoved = false;
    GameProxy.config.isSplashReady = false;
  }
  public removeSplash(): void {
    if (appModel.isErrorOccurred && this.isDestroyed) return
    clearTimeout(this.timer);
    clearTimeout(this.readyTimer);
    //AnimationProxy.animateTween(this, 0.5, {alpha: 0, onComplete: this.onFadedOut.bind(this)});
    GameProxy.config.isSplashRemoved = true;
    this.onFadedOut();
  }
  protected onFadedOut(): void {
    this.pagesComp?.destroyView();
    this.volatileComp?.destroyView();
    this.destroyView();
    this.isDestroyed = true;
    EventHandler.dispatchEvent(SlotEvents.SPLASH_DESTROYED);
  }
  private onPrimaryAssetsLoaded() {
    if (appModel.isErrorOccurred && this.isDestroyed) return
    this.timer = setTimeout(() => {
      this.pagesComp.onPrimaryAssetsLoaded();
      this.readyTimer = setTimeout(() => {
        GameProxy.config.isSplashReady = true;
      }, 10);
      if (!appModel.isReplayLaunch) {
        UIUtil.setClickable(this.bg, true);
        this.bg.on('pointerup', () => {
          SplashStartCommand.execute();
        });
      }
    }, 0)
    if (appModel.isReplayLaunch) {
      setTimeout(() => {
        const isDesktop = DeviceProxy.config.isDesktop;
        if (!isDesktop) {
          document.addEventListener('pointerdown', () => RequestFullscreenCommand.execute(undefined));
        }
        EventHandler.dispatchEvent(SlotEvents.SPLASH_START_CLICKED);
      }, 3000);
    }
  }
  protected resizeView(): void {
    if (this.isDestroyed) return;
    super.resizeView();
    if (this.pagesComp) {
      if (DeviceProxy.isDevice()) {
        if (DeviceProxy.config.isPortrait) {
          this.pagesComp.adjustForPortrait();
        } else {
          this.pagesComp.adjustForLandscape();
        }
      }
      else {
        this.pagesComp.adjustForLandscape();
      }
    }
  }
}
