import { UIUtil } from '@core/utils/UIUtilService';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { PixSlider } from './PixSlider';

export class PixSliderV2 extends PixSlider {
  private minLabel: any = null;
  private maxLabel: any = null;
  private valueBadgeContainer: any = null;
  private valueBadgeBg: any = null;
  private valueBadgeText: any = null;

  constructor(sliderData: any, configData: any) {
    super(sliderData, configData);

    if (sliderData.showMinMax === true) {
      this._buildMinMaxLabels(sliderData);
    }

    if (sliderData.valueTextStyle?.bgTexture) {
      this._buildValueBadge(sliderData);
    }
  }

  private _buildMinMaxLabels(sliderData: any): void {
    const style = sliderData.minMaxTextStyle ?? sliderData.valueTextStyle ?? {};
    const fontFamily = style.fontFamily ?? 'commonFontStyle';
    const { isDevice, isPortrait } = DeviceProxy.config;
    let fontSize = isDevice ? (isPortrait ? style.mFontSize : style.lFontSize) : style.fontSize;
    fontSize = fontSize ?? 24;

    const makeLabel = (content: string): any => {
      const t = UIUtil.getText({
        contentText: content,
        style: { fontFamily, fontSize, fill: style.fill ?? 0xffffff },
      });
      t.anchor.set(0);
      return t;
    };

    this.minLabel = makeLabel(String(this.min));
    this.maxLabel = makeLabel(String(this.max));
    this.addChild(this.minLabel);
    this.addChild(this.maxLabel);
  }

  private _buildValueBadge(sliderData: any): void {
    const vts = sliderData.valueTextStyle;
    if (!vts?.bgTexture) return;

    const { isDevice, isPortrait } = DeviceProxy.config;
    const fontFamily = vts.fontFamily1;
    let fontSize = isDevice ? (isPortrait ? vts.mFontSize : vts.lFontSize) : vts.fontSize;
    fontSize = fontSize ?? 24;

    const initialText = this.value === 0 ? 'NONE' : String(Math.round(this.value));
    const initialColor = vts.initialColor ?? vts.fill ?? 0xffffff;

    this.valueBadgeContainer = UIUtil.getContainer({});

    if (UIUtil.getIsValidTexture(vts.bgTexture)) {
      this.valueBadgeBg = UIUtil.getSprite(vts.bgTexture, null);
      this.valueBadgeContainer.addChild(this.valueBadgeBg);
    }

    this.valueBadgeText = UIUtil.getText({
      contentText: initialText,
      style: { fontFamily, fontSize, fill: initialColor },
    });
    this.valueBadgeText.anchor.set(0.5, 0.5);
    this.valueBadgeContainer.addChild(this.valueBadgeText);
    this.addChild(this.valueBadgeContainer);
  }

  private _updateValueBadgeLayout(): void {
    if (!this.valueBadgeContainer || !this.valueBadgeText) return;
    const vts = this.sliderOptions.valueTextStyle;
    if (!vts) return;

    const { isDevice, isPortrait } = DeviceProxy.config;
    const currentValue = this.value ?? 0;
    const dp = this.sliderOptions.valueTextStyle?.decimalPlaces ?? 0;
    const formatted = dp > 0 ? currentValue.toFixed(dp) : String(Math.round(currentValue));
    const displayText = currentValue === 0 ? 'NONE' : formatted;
    this.valueBadgeText.text = displayText;

    const color =
      currentValue === 0
        ? (vts.initialColor ?? vts.fill ?? 0xffffff)
        : (vts.updatedColor ?? vts.fill ?? 0xffffff);
    UIUtil.updateTextColor(this.valueBadgeText as any, color);

    this.valueBadgeText.x = this?.valueBadgeBg?.width / 2;
    this.valueBadgeText.y = this?.valueBadgeBg?.height / 2;

    const { contScale, pContScale, lContScale } = vts;
    const targetContScale = (isDevice ? (isPortrait ? pContScale : lContScale) : contScale) ?? 1;
    this.valueBadgeContainer.scale.set(targetContScale);

    const offset = this.sliderOptions.valueBadgeOffset ?? {};
    const { xGap, pxGap, lxGap } = offset;
    const gap = (isDevice ? (isPortrait ? pxGap : lxGap) : xGap) ?? 60;

    const targetX = this.maxLabel.x + this.maxLabel.width * 2 + vts.paddinValue;
    const targetY = (this.valueBadgeContainer?.height ?? 0) / 2;
    this.valueBadgeContainer.x = targetX;
    this.valueBadgeContainer.y = -targetY;
  }

  private _updateMinMaxLabelPositions(): void {
    if (!this.minLabel && !this.maxLabel) return;

    const { isDevice, isPortrait } = DeviceProxy.config;
    const trackX = this.bg?.x ?? 0;
    const trackWidth = this.bg?.width ?? 0;
    const trackMidY = (this.bg?.height ?? 0) / 2;

    if (this.minLabel) {
      this.minLabel.x = trackX - (this.minLabel.width + this.slider1.width);
      this.minLabel.y = trackMidY - this.minLabel.height / 2;
    }

    if (this.maxLabel) {
      this.maxLabel.x = trackX + trackWidth + this.slider1.width;
      this.maxLabel.y = this.minLabel.y ;
    }
  }

  protected override onSliderChange(value: number): void {
    super.onSliderChange(value);
    if (this.valueBadgeContainer) this._updateValueBadgeLayout();
  }

  protected override onSliderUpdate(value: number): void {
    super.onSliderUpdate(value);
    if (this.valueBadgeContainer) this._updateValueBadgeLayout();
  }

  protected override updateSlider(): void {
    super.updateSlider();
    if (this.minLabel) this._updateMinMaxLabelPositions();
    if (this.valueBadgeContainer) this._updateValueBadgeLayout();
  }

  public getMinLabelX(): number {
  return this.minLabel?.x ?? 0;
}
}