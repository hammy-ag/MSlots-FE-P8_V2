import ReelSymbolSprite from '@core/views/slotmachine/ReelSymbolSprite';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixGraphics } from '@core/pixiwrapper/PixGraphics';
import { PixText } from '@core/pixiwrapper/PixText';
import { PixView } from '@core/pixiwrapper/PixView';
import { Util } from '@core/utils/UtilService';
import { SymbolValueShowComp } from '@game/views/comps/SymbolValueShowComp';
import { PixSprite } from '@core/pixiwrapper/PixSprite';

export default class RewardSymbol extends ReelSymbolSprite {
  protected symbolBG: PixSprite;
  protected rewardValueComp: SymbolValueShowComp;
  private rewardScale: number = 1;
  private rewardLevel: number;

  constructor(configData: any) {
    super(configData);
    this.symbolBG = UIUtil.getSprite('feature_sym_bg');

    this.symbolBG.x = -this.symbolBG.width / 2;
    this.symbolBG.y = -this.symbolBG.height * 0.5;
    this.addChildAt(this.symbolBG, 0);

    this.createReward();
    this.handleGameProp();
  }
  protected createReward(): void {
    const config: any = {};
    config.symbolWidth = this.symbolBG.width;
    config.symbolHeight = this.symbolBG.height;
    this.rewardValueComp = new SymbolValueShowComp(config);
    this.addChild(this.rewardValueComp);
    this.rewardValueComp.x = -this.symbolBG.width / 2;
    this.rewardValueComp.y = this.symbolBG.height / 2 - this.rewardValueComp.height * 0.8;
    this.addChild(this.rewardValueComp);
    this.handleGameProp();
  }

  protected handleGameProp(): void {
    if (!this.symbolBG || !this.rewardValueComp) return;
    const isH5 = this.configData.data.name.indexOf('H5') > -1 || this.configData.data.name == 'MM';
    this.symbolBG.visible = isH5;
    this.symbolBG.renderable = isH5;
    this.rewardValueComp.visible = isH5;
    this.rewardValueComp.renderable = isH5;

    if (this.symbol) {
      this.symbol.scale.set(isH5 ? this.rewardScale : 1);
    }
  }

  private clearRewardText(): void {
    this.rewardValueComp.showValue('');
  }
  public setNewSymbol(data: any, reelno): void {
    for (const p in data) {
      this.configData.data[p] = data[p];
    }
    if (this.configData.data.name === 'H5') {
      this.configData.data.name = 'H5';
    }
    if (this.isBlurred) {
      this.symbol.texture = UIUtil.getTexture(this.configData.data.name + '_blur');
    } else {
      this.symbol.texture = UIUtil.getTexture(this.configData.data.name);
    }
    this.handleGameProp();
  }

  public setRewardData(reward: any): void {
    if (!this.rewardValueComp) {
      this.createReward();
    }
    if ((reward && this.configData.data.name.indexOf('H5') > -1) || this.configData.data.name == 'MM') {
      this.clearRewardText();
      this.rewardValueComp.visible = true;
      this.rewardValueComp.showValue(Util.formatCurrency(reward.amount));
      if (this.isBlurred) {
        this.symbol.texture = UIUtil.getTexture(this.configData.data.name + '_' + reward.level + '_blur');
      } else {
        this.symbol.texture = UIUtil.getTexture(this.configData.data.name + '_' + reward.level);
      }
      this.rewardLevel = reward.level;
    }
  }

  public clearRewardData(): void {
    this.clearRewardText();
    this.rewardValueComp.visible = false;
    this.rewardValueComp.renderable = false;
    this.symbolBG.visible = false;
    this.symbolBG.renderable = false;
  }

  private applyScale(): void {
    if (this.symbol) {
      this.symbol.scale.set(this.configData.data.name === 'H5' ? this.rewardScale : 1);
    }
  }

  public showFeatureTriggerAnimation(): void {
    super.showFeatureTriggerAnimation();
    this.applyScale();
  }

  public showWinning(): void {
    super.showWinning();
    this.applyScale();
  }
  protected playCustomWin(): void {
    if (this.configData.data.winAnimation) {
      if (this.configData.data.winAnimation.type == 'Spine') {
        if (this.spineAnim) {
          this.spineAnim.destroySpine();
          this.spineAnim = null;
        }
        this.spineAnim = UIUtil.getElement(this.configData.data.winAnimation);
        this.addChild(this.spineAnim);
        this.spineAnim.x = this.symbol.x;
        this.spineAnim.y = this.symbol.y;
        this.spineAnim.playAnimation({ state: this.configData.data.winAnimation.winState, loop: true });
        this.addChild(this.spineAnim);
        this.symbol.visible = false;
      }
    }
  }

  public cleanUpSymbolWin(): void {
    super.cleanUpSymbolWin();
    this.applyScale();
  }

  public resetSymbol(): void {
    super.resetSymbol();
    this.applyScale();
  }
}
