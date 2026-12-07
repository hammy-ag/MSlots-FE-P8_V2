import { StandardView } from '@core/pixiwrapper/StandardView';
import { UIUtil } from '@core/utils/UIUtilService';
import { PixSprite } from '@core/pixiwrapper/PixSprite';
import { PixText } from '@core/pixiwrapper/PixText';
import { Util } from '@core/utils/UtilService';
import { ResponsesiveView } from '@core/pixiwrapper/ResponsesiveView';
import { appModel } from '@core/models/services/AppModelService';

export class SplashItemComp extends ResponsesiveView {
  private splashImage: PixSprite;
  private contentTxt: PixText;

  constructor(config: any) {
    super(config);
    this.splashImage = UIUtil.getSprite(this.configData.image);
    this.contentTxt = UIUtil.getTextField(this.configData.textStyle);
    UIUtil.updateWordWrapWidth(this.contentTxt, this.splashImage.width * 0.9, 'left');
    this.contentTxt.text = Util.getContent(this.configData.content);
    this.contentTxt.anchor.set(0.5, 0);

    this.addChild(this.splashImage, this.contentTxt);
    this.contentTxt.x = this.splashImage.width / 2;
    this.contentTxt.y = this.configData.textY;
    this.adjustText();
  }

  private adjustText(): void {
    if ((appModel.language === 'zh' || appModel.language === 'zh_hant') && this.contentTxt) {
      UIUtil.updateWordWrapWidth(this.contentTxt, 750, 'left');
    }
    if ((appModel.language === 'th')) {
      UIUtil.updateWordWrapWidth(this.contentTxt, 665, 'left', true);
    }
  }

  protected resizeView(): void {
    UIUtil.adjustElement(this);
  }
}
