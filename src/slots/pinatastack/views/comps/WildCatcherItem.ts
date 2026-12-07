import { StandardView } from '@core/pixiwrapper/StandardView';
import { UIUtil } from '@core/utils/UIUtilService';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';
import { GlowFilter } from 'pixi-filters';
import { GameProxy } from '@core/models/GameConfigProxy';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { Util } from '@core/utils/UtilService';

export class WildCatcherItem extends StandardView {
  private activeImg: PixSprite;
  private inactiveImg: PixSprite;
  private counter: PixSprite;

  constructor(config: any) {
    super(config);
    this.activeImg = UIUtil.getSprite('WildSymbol');
    this.inactiveImg = UIUtil.getSprite('WildSymbol_inactive');
    this.activeImg.anchor.set(0.5, 0.5);
    this.inactiveImg.anchor.set(0.5, 0.5);
    this.addChild(this.activeImg, this.inactiveImg);
    if (this.configData.counter) {
      this.removeChild(this.activeImg);
      this.removeChild(this.inactiveImg);
      this.activeImg = UIUtil.getSprite('freespinCounter' + this.configData.index);
      this.activeImg.anchor.set(0.5, 0.5);
      this.addChild(this.activeImg);
    }
  }
  public reset(): void {
    if (!this.configData.counter) {
      this.activeImg.visible = false;
      this.inactiveImg.visible = true;
    }
  }

  public showCollected(): void {
    if (!this.configData.counter) {
      this.activeImg.visible = true;
      this.inactiveImg.visible = true;
      AnimationProxy.fadeOut(this.inactiveImg, 0.2, this.onImageFaded.bind(this));
    }
  }
  protected onImageFaded(): void {
    this.inactiveImg.visible = false;
    this.inactiveImg.alpha = 1;
  }
}
