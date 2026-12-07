import { Slider } from '@pixi/ui';
import { GameProxy } from '@core/models/GameConfigProxy';
import { UIUtil } from '@core/utils/UIUtilService';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { Util } from '@core/utils/UtilService';
import * as PIXI from 'pixi.js';

function resolveSliderGraphics(sliderData: any): any {
  const { isDevice, isPortrait } = DeviceProxy.config;
  const w = (isDevice ? (isPortrait ? sliderData.pbgWidth : sliderData.lbgWidth) : sliderData.bgWidth) ?? sliderData.bgWidth;
  const h = (isDevice ? (isPortrait ? sliderData.pbgHeight : sliderData.lbgHeight) : sliderData.bgHeight) ?? sliderData.bgHeight;
  const resolved = { ...sliderData };   // shallow clone so not to mutate the config
  const bgColor = resolved.bgColor ?? 0x83807a
  const fillColor = resolved.fillColor ?? 0xffffff
  if (typeof resolved.bg === 'string') {
    resolved.bg = UIUtil.hasTexture(resolved.bg)
      ? resolved.bg
      : UIUtil.getRoundedRectangle({ width: w, height: h, color: bgColor });
  }
  if (typeof resolved.fill === 'string') {
    resolved.fill = UIUtil.hasTexture(resolved.fill)
      ? resolved.fill
      : UIUtil.getRoundedRectangle({ width: w, height: h, color: fillColor });
  }
  return resolved;
}

export class PixSlider extends Slider {
  set configData(value: any) {
    this._configData = value;
  }
  private _configData: any;
  public name: string;
  declare protected sliderOptions: any;
  private labelText: any;
  private initialValue: number;

  constructor(sliderData: any, configData: any) {
    if (sliderData.valueTextStyle?.fontFamily && GameProxy.config.FontFaces) {
      sliderData.valueTextStyle.fontFamily =
        GameProxy.config.FontFaces[sliderData.valueTextStyle.fontFamily] ||
        sliderData.valueTextStyle.fontFamily;
    }
    const resolvedData = resolveSliderGraphics(sliderData);
    super(resolvedData);
    this.sliderOptions = resolvedData;
    this.configData = {};
    this.initialValue = sliderData.value || 0;

    // cloning
    for (const p in configData) {
      this.configData[p] = configData[p];
    }
    // Copy landscape/portrait properties from sliderData to configData
    if (sliderData.lx !== undefined) this.configData.lx = sliderData.lx;
    if (sliderData.ly !== undefined) this.configData.ly = sliderData.ly;
    if (sliderData.px !== undefined) this.configData.px = sliderData.px;
    if (sliderData.py !== undefined) this.configData.py = sliderData.py;
    if (sliderData.lscale !== undefined) this.configData.lscale = sliderData.lscale;
    if (sliderData.lbgWidth !== undefined) this.configData.lbgWidth = sliderData.lbgWidth;
    if (sliderData.lbgHeight !== undefined) this.configData.lbgHeight = sliderData.lbgHeight;
    if (sliderData.pbgWidth !== undefined) this.configData.pbgWidth = sliderData.pbgWidth;
    if (sliderData.pbgHeight !== undefined) this.configData.pbgHeight = sliderData.pbgHeight;
    this.onChange.connect(this.onSliderChange.bind(this));
    this.onUpdate.connect(this.onSliderUpdate.bind(this));

    // Create Elements if provided
    if (sliderData.Elements && sliderData.Elements.length > 0) {
      sliderData.Elements.forEach((element: any) => {
        const createdElement = UIUtil.getElement(element);
        if (createdElement) {
          // Store reference to text elements and preserve original config
          if (element.type === 'Text' && !this.labelText) {
            this.labelText = createdElement;
            this.labelText.originalConfig = element;
          }
          this.addChild(createdElement);
        }
      });
    }

    // Fallback: Create label text if textConfig provided (backward compatibility)
    if (!this.labelText && sliderData.textConfig) {
      this.labelText = UIUtil.getText(sliderData.textConfig);
      if (sliderData.textConfig.anchor) {
        this.labelText.anchor.set(sliderData.textConfig.anchor.x, sliderData.textConfig.anchor.y);
      } else {
        this.labelText.anchor.set(0, 0.5);
      }
      this.addChild(this.labelText);
    }

    // Apply sizing after slider is fully initialized
    setTimeout(() => {
      this.applySpriteSizing();
      this.updateSlider(); // Ensure proper positioning after sizing
      // Set initial color
      if (this.sliderOptions.valueTextStyle?.initialColor && this.value1Text) {
        UIUtil.updateTextColor(this.value1Text as any, this.sliderOptions.valueTextStyle.initialColor);
      }
      this.handleMouseEvents();
    }, 0);
  }

  private handleMouseEvents(): void {
    this.eventMode = 'static';
    if (this._slider1) {
      this._slider1.eventMode = 'static';
      this._slider1.cursor = 'pointer';
      // _slider1 is a Container — set eventMode on all its children too
      this._slider1.children.forEach((child: any) => {
        child.eventMode = 'static';
        child.cursor = 'pointer';
      });
      const bounds = this._slider1.getLocalBounds();
      this._slider1.hitArea = new PIXI.Rectangle(
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
      );
      this._slider1.on('mouseover', () => {
        this._slider1.cursor = 'pointer';
      });
    }
    this.on('pointerdown', this.handleSliderAlpha.bind(this, 0.8));
    this.on('pointerup', this.handleSliderAlpha.bind(this, 1));
    this.on('pointerupoutside', this.handleSliderAlpha.bind(this, 1));
  }

  private handleSliderAlpha(value): void {
    this._slider1.alpha = value;
  }

  private applySpriteSizing() {
    const { isDevice, isPortrait } = DeviceProxy.config;

    // Resolve device-aware dimensions — mirrors resolveSliderGraphics logic
    const bgW = (isDevice
      ? (isPortrait ? this.sliderOptions.pbgWidth : this.sliderOptions.lbgWidth)
      : this.sliderOptions.bgWidth) ?? this.sliderOptions.bgWidth;

    const bgH = (isDevice
      ? (isPortrait ? this.sliderOptions.pbgHeight : this.sliderOptions.lbgHeight)
      : this.sliderOptions.bgHeight) ?? this.sliderOptions.bgHeight;

    if (this.bg) {
      if (bgW) this.bg.width = bgW;
      if (bgH) this.bg.height = bgH;
      if (this.sliderOptions.bgScale) {
        if (typeof this.sliderOptions.bgScale === 'object') {
          this.bg.scale.set(this.sliderOptions.bgScale.x || 1, this.sliderOptions.bgScale.y || 1);
        } else {
          this.bg.scale.set(this.sliderOptions.bgScale);
        }
      }
      this.bg.eventMode = 'static';
      this.bg.cursor = 'pointer';
    }

    if (this.fill) {
      const fillW = (isDevice
        ? (isPortrait ? this.sliderOptions.pfillWidth : this.sliderOptions.lfillWidth)
        : this.sliderOptions.fillWidth) ?? this.sliderOptions.fillWidth ?? bgW;

      const fillH = (isDevice
        ? (isPortrait ? this.sliderOptions.pfillHeight : this.sliderOptions.lfillHeight)
        : this.sliderOptions.fillHeight) ?? this.sliderOptions.fillHeight ?? bgH;

      const fillScale = this.sliderOptions.fillScale ?? this.sliderOptions.bgScale;

      if (fillW) this.fill.width = fillW;
      if (fillH) this.fill.height = fillH;
      if (fillScale) {
        if (typeof fillScale === 'object') {
          this.fill.scale.set(fillScale.x || 1, fillScale.y || 1);
        } else {
          this.fill.scale.set(fillScale);
        }
      }

      if (this.sliderOptions.fillPaddings) {
        const paddings = this.sliderOptions.fillPaddings;
        if (paddings.top !== undefined) this.fill.y = paddings.top;
        if (paddings.left !== undefined) this.fill.x = paddings.left;
        if (paddings.right !== undefined) this.fill.width -= paddings.right;
        if (paddings.bottom !== undefined) this.fill.height -= paddings.bottom;
      }
      this.fill.eventMode = 'static';
      this.fill.cursor = 'pointer';
    }

    if (this._slider1) {
      if (this.sliderOptions.sliderWidth) this._slider1.width = this.sliderOptions.sliderWidth;
      if (this.sliderOptions.sliderHeight) this._slider1.height = this.sliderOptions.sliderHeight;
      this._slider1.eventMode = 'static';
      this._slider1.cursor = 'pointer';
      this.applySliderScale();
    }

    this.applyValueTextFontSize();
    this.applyLabelPosition();
  }

  protected onSliderChange(value: number): void {
    if (this.sliderOptions.valueTextStyle && this.value1Text) {
      const color =
        value === 0
          ? this.sliderOptions.valueTextStyle.initialColor
          : this.sliderOptions.valueTextStyle.updatedColor;
      if (color) UIUtil.updateTextColor(this.value1Text as any, color);
    }
    if (this.configData?.action?.change) {
      this.configData.action.change.execute({ value, data: this.configData.data });
    }
  }

  protected onSliderUpdate(value: number): void {
    if (this.sliderOptions.valueTextStyle && this.value1Text) {
      const color =
        value === 0
          ? this.sliderOptions.valueTextStyle.initialColor
          : this.sliderOptions.valueTextStyle.updatedColor;
      if (color) UIUtil.updateTextColor(this.value1Text as any, color);
    }
    if (this.configData?.action?.update) {
      this.configData.action.update.execute({ value, data: this.configData.data });
    }
  }

  public get configData() {
    return this._configData;
  }

  getConfigData() { return this.configData; }
  getWidth() { return this.width; }
  getHeight() { return this.height; }
  getValue() { return this.value; }

  protected updateSlider() {
    if (!this._slider1 || !this.sliderOptions) return;

    // Ensure knob anchor x is 0.5 (keep y as-is if present)
    if ((this._slider1 as any).anchor) {
      const a = (this._slider1 as any).anchor;
      a.set?.(0.5, a.y ?? 0.5);
      a.x = 0.5;
    }

    this.progress = (((this.value ?? this.min) - this.min) / (this.max - this.min)) * 100;

    const bgLeft = this.bg?.x ?? 0;
    const bgWidth = this.bg?.width ?? 0;

    // Use the knob's local bounds to determine its left edge and width,
    // instead of relying on a possibly non-existent 'anchor' property.
    this.applySliderScale();
    const knobBounds = this._slider1.getLocalBounds();
    const knobWidth = knobBounds.width ?? 0;
    const knobScale = this._slider1.scale.x;
    const finalKnobWidth = knobWidth * knobScale;
    const knobLocalLeft = knobBounds.x ?? 0;

    // Travel distance for the knob's left edge across the background
    const travel = Math.max(bgWidth - knobWidth / 3, 0);

    // Desired x position for the knob's left edge (aligns with bg left at progress=0)
    const desiredLeft = bgLeft + travel * (this.progress / 100);

    // Set the knob's x so its left edge matches desiredLeft (accounts for local bounds offset)
    this._slider1.x = desiredLeft - knobLocalLeft - knobWidth / 4;

    this._slider1.y = (this.bg?.height ?? 0) / 2;

    if (this.sliderOptions?.showValue && this.value1Text) {
      const dp = this.sliderOptions.valueTextStyle?.decimalPlaces ?? 0;
      const formatted = dp > 0 ? this.value.toFixed(dp) : String(Math.round(this.value));
      this.value1Text.text = this.value === 0 ? Util.getContent('notSet') : formatted;

      // Force set anchor for value text every time (overrides PixiJS UI default)
      if (this.sliderOptions.valueTextAnchor) {
        this.value1Text.anchor.set(
          this.sliderOptions.valueTextAnchor.x,
          this.sliderOptions.valueTextAnchor.y,
        );
      } else {
        this.value1Text.anchor.set(1, 0.5); // Default to right-aligned
      }

      // Fix text above the slider at the end
      this.value1Text.x = (this.bg?.width ?? 0) + (this.sliderOptions.valueTextOffset?.x ?? 0);
      this.applyValueTextYPosition()
    }
    this.applyValueTextFontSize();
    this.applyLabelPosition();
  }

  private applyValueTextYPosition(): void {
    const offset = this.sliderOptions.valueTextOffset ?? {};
    const { x, y, px, py, lx, ly } = offset;
    const { isDevice, isPortrait } = DeviceProxy.config;
    const yVal = isDevice ? (isPortrait ? py : ly) : y;
    const xVal = (isDevice ? (isPortrait ? px : lx) : x) ?? 0;
    this.value1Text.name = 'valueText';
    this.value1Text.y = yVal ?? y;
    this.value1Text.x -= xVal;
  }

  private applyValueTextFontSize(): void {
    if (!this.value1Text || !this.sliderOptions?.valueTextStyle) return;
    const { fontSize, mFontSize, lFontSize } = this.sliderOptions.valueTextStyle;
    const { isDevice, isPortrait } = DeviceProxy.config;
    const targetFontSize = isDevice ? (isPortrait ? mFontSize : lFontSize) : fontSize;
    this.value1Text.style.fontSize = targetFontSize ?? fontSize;
  }

  private applySliderScale(): void {
    if (!this._slider1 || !this.sliderOptions) return;
    const { sliderScale, pSliderScale, lSliderScale } = this.sliderOptions;
    const { isDevice, isPortrait } = DeviceProxy.config;
    let targetScale = isDevice ? (isPortrait ? pSliderScale : lSliderScale) : sliderScale;
    targetScale = targetScale ?? sliderScale;
    if (!targetScale) return;
    if (typeof targetScale === 'object') {
      this._slider1.scale.set(targetScale.x ?? 1, targetScale.y ?? 1);
    } else {
      this._slider1.scale.set(targetScale);
    }
  }

  private applyLabelPosition(): void {
    if (!this.labelText || !this.labelText.originalConfig || !this.sliderOptions) return;
    const { x, y, px, py, lx, ly } = this.labelText.originalConfig;
    const { isDevice, isPortrait } = DeviceProxy.config;
    const targetX = isDevice ? (isPortrait ? px : lx) : x;
    const targetY = isDevice ? (isPortrait ? py : ly) : y;
    this.labelText.x = targetX ?? x;
    this.labelText.y = targetY ?? y;
  }
}
