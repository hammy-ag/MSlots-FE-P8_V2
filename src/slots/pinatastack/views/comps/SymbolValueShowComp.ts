import { StandardView } from '@core/pixiwrapper/StandardView';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { PixGraphics } from '@core/pixiwrapper/PixGraphics';
import { PixText } from '@core/pixiwrapper/PixText';

export class SymbolValueShowComp extends StandardView {
  private symbolValueBG: PixSprite;
  private rewardText: PixText;

  constructor(config: any) {
    super(config);

    this.symbolValueBG = UIUtil.getSprite('feature_num_bg');
    const tconfig: any = {
      name: 'valueText',
      type: 'Text',
      style: {
        fontFamily: 'gameFont2',
        fontWeight: 900,
        fill: [0xfdd44b, 0xf3bd1a, 0xf9de24, 0xf6dd15, 0xe6c708, 0xe5a808, 0xdb8c13, 0xdba734, 0xd7a63f, 0xe7be52],
        fontSize: 40,
      },
    };
    this.rewardText = UIUtil.getElement(tconfig);
    this.rewardText.anchor.set(0.5, 0.5);
    this.rewardText.x = this.symbolValueBG.width / 2;
    this.rewardText.y = this.symbolValueBG.height * 0.46;
    this.addChild(this.symbolValueBG, this.rewardText);
  }
  public showValue(value: string): void {
    this.rewardText.text = value;
  }
}
