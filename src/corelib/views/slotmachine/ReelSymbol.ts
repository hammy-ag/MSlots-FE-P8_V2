import { StandardView } from '@core/pixiwrapper/StandardView';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { PixSpine } from '@core/pixiwrapper/PixSpine';
import { Util } from '@core/utils/UtilService';
import { UIUtil } from '@core/utils/UIUtilService';
import { GlowFilter } from 'pixi-filters';
import { AnimationProxy } from '@core/models/AnimationServiceProxy';

export default class ReelSymbol extends StandardView {
  protected symbol: PixSprite;
  protected spine: PixSpine;
  protected isBlurred: boolean;

  constructor(configData: any) {
    super(configData);
  }

  public showIdle(): void {
  }
  public getSymbolWidth(): number {
    return this.symbol.width;
  }
  public getSymbolHeight(): number {
    return this.symbol.height;
  }
  public stopIdleAnim(): void {}
  public resetSymbol(): void {
    if (this.symbol) {
      this.symbol.x = 0;
      this.symbol.y = 0;
      this.symbol.rotation = Util.getRadians(0);
      this.symbol.alpha = 1;
      this.symbol.scale.set(Util.getDefaultValue(this.configData.data.scale, 1));
    }
  }
  public showLanding(): void {}
  public setBlurredTexture(): void {}
  public setNormalTexture(): void {}
  public setNewSymbol(symbol: any, reelno: number): void {}
  public showFaded(): void {}

  public replaceSymbol(symb: string) {
    this.swapSymbolTexture(symb);
  }
  public showFeatureTriggerAnimation(): void {}

  public showWinning(): void {
    this.symbol.filters = null;
    this.symbol.scale.set(Util.getDefaultValue(this.configData.data.scale, 1));

    const glowFilter = new GlowFilter({
      distance: 2,
      outerStrength: 1,
      innerStrength: 1,
      color: 0xffc600,
      quality: 0.5,
    });
    this.symbol.filters = [glowFilter];
    AnimationProxy.animateTween(glowFilter, {
      duration: 0.5,
      distance: 50,
      outerStrength: 20,
      innerStrength: 2,
      repeat: -1,
      yoyo: true,
    });
    AnimationProxy.animateTween(this.symbol, {
      duration: 0.5,
      scaleX: 1.1,
      scaleY: 1.1,
      repeat: -1,
      yoyo: true,
    });
  }
  public swapSymbolTexture(name: string) {
    this.configData.data.name = name;
    if (this.isBlurred) {
      this.symbol.texture = UIUtil.getTexture(this.configData.data.name + '_blur');
    } else {
      this.symbol.texture = UIUtil.getTexture(this.configData.data.name);
    }
  }
}
