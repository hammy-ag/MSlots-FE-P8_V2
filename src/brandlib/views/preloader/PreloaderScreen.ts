import { ResponsesiveView } from '@core/pixiwrapper/ResponsesiveView';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixFancyButton } from '@core/pixiwrapper/PixFancyButton';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { AppEvents } from '@core/events/AppEvents';
import { Util } from '@core/utils/UtilService';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { PixAnimatedSprite } from '@core/pixiwrapper/PixAnimatedSprite';
import { SlotEvents } from '@core/events/SlotEvents';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixGraphics } from '@core/pixiwrapper/PixGraphics';
import { PixView } from '@core/pixiwrapper/PixView';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { PixSpine } from '@core/pixiwrapper/PixSpine';

export class PreloaderScreen extends ResponsesiveView {
  // private loadingText: PixText;
  private bg: PixSprite;
  private brandLogo: PixSprite;
  private brandLogoB: PixSprite;
  private brandLogoT: PixSprite;
  private loadermask: PixGraphics;
  private loaderContainer: PixView;
  private brandLogoAnim: PixSpine;

  constructor(config: any) {
    super(config);
    // this.loadingText = this.elementsList['loadingText'];
    // this.loadingText.visible = false;
    this.loaderContainer = this.elementsList['loaderContainer'];
    this.bg = this.elementsList['bg'];
    this.brandLogo = this.loaderContainer.elementsList['brandLogo'];
    this.brandLogoB = this.loaderContainer.elementsList['brandLogoB'];
    this.brandLogoT = this.loaderContainer.elementsList['brandLogoT'];
    this.loadermask = this.loaderContainer.elementsList['maskRect'];
    this.brandLogoAnim = this.loaderContainer.elementsList['brandLogoAnim'];
    this.brandLogoT.mask = this.loadermask;
    this.loadermask.scale.y = 0;
    this.brandLogoT.mask = this.loadermask;
    EventHandler.addEventListener(AppEvents.LOAD_PROGRESS, this.onLoadProgress.bind(this));
    this.onLoadProgress(0);
  }

  protected onLoadProgress(loaded: number): void {
    if (this.loadermask && !this.loadermask.destroyed) {
      this.visible = true;
      this.loadermask.scale.y = -(loaded / 100);
    }
  }
  public removePreloader(): void {
    this.bg?.destroy();
    this.brandLogo?.destroy();
    this.brandLogoB?.destroy();
    this.brandLogoT?.destroy();
    this.loadermask?.destroy();
    this.loaderContainer?.destroy();
    this.brandLogoAnim?.destroy();
    // this.loadingText?.destroy(true);
    this.destroyView();
    this.isDestroyed = true;
  }
  resizeView() {
    super.resizeView();
    if (this.bg && !this.bg.destroyed) {
      const scaleX = UIUtil.getGameWidth() / this.bg.texture.width;
      const scaleY = UIUtil.getGameHeight() / this.bg.texture.height;
      this.bg.scale.set(scaleX, scaleY);
    }
    if (this.loaderContainer && !this.loaderContainer.destroyed) {
      let sc = 1;
      this.loaderContainer.scale.set(1);
      if (DeviceProxy.isDesktop()) {
        sc = (UIUtil.getGameWidth() * 0.32) / this.loaderContainer.width;
        this.loaderContainer.scale.set(sc);
      } else {
        if (DeviceProxy.config.isLandscape) {
          sc = (UIUtil.getGameWidth() * 0.5) / this.loaderContainer.width;
          this.setPercentageScale(this.loaderContainer, 0.5, 1)
        } else {
          // sc = (UIUtil.getGameWidth() * 0.66) / this.loaderContainer.width;
          this.setPercentageScale(this.loaderContainer, 0.75, 1)
        }
      }
      this.loaderContainer.x = UIUtil.getGameWidth() / 2;
      this.loaderContainer.y = UIUtil.getGameHeight() / 2;
      // UIUtil.setPositionX(this.loadingText, this.bg.width / 2);
      // UIUtil.setPositionY(this.loadingText, this.loaderContainer.y - this.loadingText.height * 0.2);
    }
  }

  private setPercentageScale(element, widthPerc, heightPerc, maxScale = 2) {
    let sc = 1 / window.devicePixelRatio;
    element.scale.set(sc);
    const wsc = (UIUtil.getGameWidth() * widthPerc) / element.width;
    const hsc = (UIUtil.getGameHeight() * heightPerc) / element.height;
    sc = Math.min(wsc, hsc);
    sc = Math.min(sc, maxScale);
    element.scale.set(sc / window.devicePixelRatio);
  }
}
