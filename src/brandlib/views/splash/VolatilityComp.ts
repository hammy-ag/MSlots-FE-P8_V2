import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { GameProxy } from '@core/models/GameConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { ResponsesiveView } from '@core/pixiwrapper/ResponsesiveView';
import { UIUtil } from '@core/utils/UIUtilService';

type TitleFactor = number | { desktop?: number; mobile?: number };

const VOLATILITY_TITLE_FACTORS: Record<string, Record<string, TitleFactor>> = {
  pinatastack: {
    en: { desktop: 0.65, mobile: 0.59 },
    bn: 0.55,
    ms: 0.55,
    id: 0.47,
    th: 0.53,
    zh: { desktop: 1.3, mobile: 1 },
    zh_hant: { desktop: 1.3, mobile: 1 },
    my: { desktop: 0.6, mobile: 0.55 },
  },
  wildwest: {
    en: { desktop: 0.45, mobile: 0.45 },
    bn: { desktop: 0.42, mobile: 0.37 },
    ms: { desktop: 0.52, mobile: 0.52 },
    id: { desktop: 0.4, mobile: 0.35 },
    tr: { desktop: 0.45, mobile: 0.45 },
    th: 0.55,
    zh: { desktop: 1.3, mobile: 1.15 },
    zh_hant: { desktop: 1.3, mobile: 1.15 },
    my: { desktop: 0.6, mobile: 0.55 },
  },
  aztecempire: {
    en: 0.38,
    bn: { desktop: 0.42, mobile: 0.42 },
    ms: { desktop: 0.4, mobile: 0.4 },
    id: { desktop: 0.37, mobile: 0.35 },
    th: { desktop: 0.45, mobile: 0.45 },
    zh: { desktop: 1.3, mobile: 1.3 },
    zh_hant: { desktop: 1.3, mobile: 1.3 },
    my: { desktop: 0.6, mobile: 0.6 },
    tr: { desktop: 0.37, mobile: 0.37 },
  },
  curseofanubis: {
    en: 0.51,
    bn: { desktop: 0.39, mobile: 0.39 },
    ms: { desktop: 0.585, mobile: 0.585 },
    id: { desktop: 0.42, mobile: 0.42 },
    th: { desktop: 0.405, mobile: 0.405 },
    zh: { desktop: 1.005, mobile: 1.005 },
    zh_hant: { desktop: 1.005, mobile: 1.005 },
    my: { desktop: 0.635, mobile: 0.635 },
    tr: { desktop: 0.515, mobile: 0.515 },
  },
  xiangqiways2: {
    en: { desktop: 0.65, mobile: 0.59 },
    bn: 0.55,
    ms: 0.55,
    id: 0.47,
    th: 0.53,
    zh: { desktop: 1.3, mobile: 1 },
    zh_hant: { desktop: 1.3, mobile: 1 },
    my: { desktop: 0.6, mobile: 0.55 },
  },
  pokerempire: {
    en: { desktop: 0.45, mobile: 0.455 },
    bn: { desktop: 0.44, mobile: 0.445 },
    ms: { desktop: 0.48, mobile: 0.485 },
    id: { desktop: 0.35, mobile: 0.35 },
    th: { desktop: 0.45, mobile: 0.45 },
    zh: { desktop: 1.34, mobile: 1.34 },
    zh_hant: { desktop: 1.34, mobile: 1.34 },
    my: { desktop: 0.6, mobile: 0.55 },
    tr: { desktop: 0.63, mobile: 0.635 },
  },
};

export class VolatilityComp extends ResponsesiveView {
  private bg: any;
  private titleTxt: any;

  private getTitleFactor(): number | null {
    const gameFactors = VOLATILITY_TITLE_FACTORS[["winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId) ? "pinatastack" : GameProxy.config.gameId];
    if (!gameFactors) {
      return null;
    }
    const factor = gameFactors[appModel.language];
    if (factor === undefined) {
      return null;
    }
    if (typeof factor === 'number') {
      return factor;
    }
    return DeviceProxy.config.isDevice ? (factor.mobile ?? factor.desktop ?? null) : (factor.desktop ?? factor.mobile ?? null);
  }

  constructor(config: any) {
    super(config);

    this.bg = UIUtil.getSprite('splash_volatilitybg');
    this.addChild(this.bg);

    this.titleTxt = UIUtil.getTextField({
      content: 'volatilityText',
      style: 'gameFont1Style',
      anchor: 0.5,
    });
    this.addChild(this.titleTxt);
    UIUtil.setPosition(this.titleTxt, this.bg.width * 0.5 - this.titleTxt.width / 2, this.bg.height / 2);
    const titleFactor = this.getTitleFactor();
    if (titleFactor !== null) {
      UIUtil.setPosition(this.titleTxt, this.bg.width * 0.5 - this.titleTxt.width * titleFactor, this.bg.height / 2);
    }
    const total = 5;
    const value = this.configData.value;
    const xgap = 10;
    let element: any;
    for (let k = 1; k <= total; k++) {
      if (k <= value) {
        element = UIUtil.getSprite('splash_volatilityOn');
      } else {
        element = UIUtil.getSprite('splash_volatilityOff');
      }
      this.addChild(element);
      element.x = this.bg.x + this.bg.width - xgap - (total - k + 1) * (element.width + xgap);
      element.y = (this.bg.height - element.height) / 2;
    }
  }
}
