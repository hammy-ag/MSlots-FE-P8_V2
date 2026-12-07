import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { AppEvents } from "@core/events/AppEvents";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { UIUtil } from "@core/utils/UIUtilService";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import { GameProxy } from "@core/models/GameConfigProxy";
import { PixSliderV2 } from "@core/pixiwrapper/PixSliderV2";
import { Container, Graphics, Text } from "pixi.js";
import { appModel } from "@core/models/services/AppModelService";
import { PixText } from "@core/pixiwrapper/PixText";

export class SettingsView extends ResponsesiveChildrenView {
  private headerLine: Graphics;
  private settingTitle: Text;
  private baseContainer: Container;
  private btnsContainer: Container;
  private sliders: PixSliderV2[] = [];
  // Each entry is the sibling container: { titleText, descText, slider }
  private sliderComps: Container[] = [];
  private settingValues: number[] = [];
  private lastSettingValues: number[] = [];
  private defaultValues: number[] = [];
  private settingsConfigEntries: [string, any][] = [];
  private settingsSliderCompConfig: any; // the Container template (settingsSliderComp)
  private settingsActionButtons: any[];
  private initiated: boolean = false;

  constructor(config: any) {
    super(config);

    this.headerLine = this.elementsList["headerLine"];
    this.settingTitle = this.elementsList["settingTitle"];
    this.settingsSliderCompConfig = config.settingsSliderCompConfig;
    this.settingsActionButtons = config.settingsActionButtons ?? [];
    this.visible = false;

    EventHandler.addEventListener(SlotEvents.SHOW_SETTINGS_PANEL, this.showSettingsPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.SETTINGS_CANCEL_BTN_CLICKED, this.hideSettingsPanel.bind(this));
    EventHandler.addEventListener(SlotEvents.SETTINGS_RESET, this.onResetClicked.bind(this));
    EventHandler.addEventListener(SlotEvents.SETTINGS_CONFIRM, this.onOkClicked.bind(this));
    EventHandler.addEventListener(AppEvents.APP_RESIZE, this.resizeView.bind(this));

    this.buildView();
    this.initiated = true;
    this.adjustText();
  }

  // ── Build ──────────────────────────────────────────────────────────────────

  private buildView(): void {
    const settingsConfigData = GameProxy.config?.settingsConfig;
    if (!settingsConfigData || !this.settingsSliderCompConfig) return;

    this.settingsConfigEntries = Object.entries(settingsConfigData);
    this.defaultValues = this.settingsConfigEntries.map(([_, cfg]: [string, any]) => cfg.defaultValue);
    this.settingValues = [...this.defaultValues];
    this.lastSettingValues = [...this.defaultValues];

    this.baseContainer = UIUtil.getContainer({});
    this.baseContainer.name = "baseContainer";
    this.addChild(this.baseContainer);

    this.buildSliders();
    this.buildButtons();
    this.positionComponents();

    this.applyValuesToSliders(this.settingValues);
  }

  private buildSliders(): void {
    const { isDevice, isPortrait } = DeviceProxy.config;

    // Vertical gap between the 3 siblings inside each comp — mirrors old framework sliderYGap
    const sliderYGap = isDevice ? (isPortrait ? 115 : 125) : 45;

    this.settingsConfigEntries.forEach(([type, sliderCfg]: [string, any], index: number) => {
      // ── Resolve current live value ───────────────────────────────────────
      const rs = GameProxy.config?.reelSpinSettings;

      // Resolve live value from reelSpinSettings — undefined if key is absent
      let liveValue: number | undefined = sliderCfg.reelSpinKey && rs ? rs[sliderCfg.reelSpinKey] : undefined;

      if (sliderCfg.reelSpinKey === "expandingWildDuration" && liveValue !== undefined) {
        liveValue = liveValue / 1000;
      }

      // Config default — never transformed, used for Reset and initial fallback
      const defaultValue: number = sliderCfg.defaultValue;

      // Use live value when present, otherwise fall back to config default
      const resolvedValue: number = liveValue ?? defaultValue;

      const decimalPlaces = sliderCfg.step < 1 ? (String(sliderCfg.step).split(".")[1]?.length ?? 0) : 0;

      // Keep defaultValues array in sync (buildView pre-fills it, but re-affirm here)
      // this.defaultValues[index] = defaultValue;
      // this.settingValues[index] = resolvedValue;
      this.lastSettingValues[index] = resolvedValue;

      // ── Build the sibling container ──────────────────────────────────────
      const comp: Container = UIUtil.getContainer({});
      comp.name = `${type}Comp`;

      // 1. Title text
      const titleCfg = {
        ...this.settingsSliderCompConfig.Elements[0],
        name: `${type}TitleText`,
        content: sliderCfg.headingKey,
      };
      if (appModel.language == "ms") {
        titleCfg.style.fontSize = 30;
      }
      const titleText = UIUtil.getElement(titleCfg);
      titleText.name = titleCfg.name;
      comp.addChild(titleText);

      // 2. Description text
      const wordWrapWidth = isDevice
        ? (sliderCfg.mWordWrapWidth ?? this.settingsSliderCompConfig.Elements[1].style.wordWrapWidth)
        : (sliderCfg.wordWrapWidth ?? this.settingsSliderCompConfig.Elements[1].style.wordWrapWidth);
      const descCfg = {
        ...this.settingsSliderCompConfig.Elements[1],
        name: `${type}DescriptionText`,
        content: sliderCfg.descriptionKey,
        style: {
          ...this.settingsSliderCompConfig.Elements[1].style,
          wordWrapWidth: wordWrapWidth,
        },
      };
      const descText = UIUtil.getElement(descCfg);
      descText.name = descCfg.name;
      comp.addChild(descText);

      // 3. Slider — built from the SliderV2 element in Elements[2]
      const paddinValue = isDevice
        ? (sliderCfg.mPaddingValue ?? this.settingsSliderCompConfig.Elements[1].style.wordWrapWidth)
        : (sliderCfg.paddingValue ?? this.settingsSliderCompConfig.Elements[1].style.wordWrapWidth);
      const sliderData = {
        ...this.settingsSliderCompConfig.Elements[2],
        name: `${type}Slider`,
        min: sliderCfg.minValue,
        max: sliderCfg.maxValue,
        step: sliderCfg.step,
        value: resolvedValue,
        valueTextStyle: {
          ...this.settingsSliderCompConfig.Elements[2].valueTextStyle,
          decimalPlaces,
          paddinValue,
        },
        configData: {
          action: {
            change: "",
            update: {
              execute: (data: any) => this.onSliderUpdate(index, data.value),
            },
          },
          data: { type },
        },
      };
      const slider = UIUtil.getElement(sliderData) as PixSliderV2;
      slider.name = sliderData.name;
      comp.addChild(slider);

      // ── Position 3 siblings vertically — mirrors old framework loop ──────
      // child[0] stays at y=0; each subsequent child sits below the previous
      for (let i = 1; i < comp.children.length; i++) {
        const prev = comp.children[i - 1] as any;
        const curr = comp.children[i] as any;
        // Extra gap before the slider (child index 2), same as old sliderYGap logic
        const extraGap = i === 2 ? sliderYGap : 0;
        curr.y = prev.y + prev.height + extraGap;
      }

      this.sliders.push(slider);
      this.sliderComps.push(comp);
      this.baseContainer.addChild(comp);
    });
  }

  private buildButtons(): void {
    if (!this.settingsActionButtons.length) return;

    this.btnsContainer = UIUtil.getContainer({});
    this.btnsContainer.name = "btnsContainer";

    this.settingsActionButtons.forEach((btnConfig: any) => {
      const btn = UIUtil.getElement(btnConfig);
      if (btn) this.btnsContainer.addChild(btn);
    });

    const confirmBtn = this.btnsContainer.children.find((c: any) => c.name === "settingConfirmBtn") as any;
    const resetBtn = this.btnsContainer.children.find((c: any) => c.name === "resetBtn") as any;

    if (appModel.language == "id" || appModel.language == "ms" || appModel.language == "my") {
      UIUtil.updateFontSize(resetBtn.textView as PixText, 30);
    }
    if (appModel.language == "my") {
      const { isDevice } = DeviceProxy.config;
      UIUtil.updateFontSize(resetBtn.textView as PixText, 20);
      if (isDevice) {
        UIUtil.updateFontSize(resetBtn.textView as PixText, 35);
      }
    }

    if (confirmBtn) {
      UIUtil.addInteraction(confirmBtn, this.onOkClicked.bind(this));
      confirmBtn.setEnabled?.(true);
    }
    if (resetBtn) {
      UIUtil.addInteraction(resetBtn, this.onResetClicked.bind(this));
      resetBtn.setEnabled?.(true);
    }

    this.positionsBtnsHorizontally();

    this.baseContainer.addChild(this.btnsContainer);
  }

  private positionsBtnsHorizontally(): void {
    // Space buttons horizontally
    const { isDevice } = DeviceProxy.config;
    const gap = UIUtil.getPercentageWidth(0.02);
    for (let k = 1; k < this.btnsContainer.children.length; k++) {
      const ele = this.btnsContainer.children[k] as any;
      const ref = this.btnsContainer.children[k - 1] as any;
      if (isDevice) {
        ele.x = ref.x + (ref.width + ele.width) / 2 + 50;
      } else {
        ele.x = ref.x + (ref.width + ele.width) / 2 + UIUtil.getPercentageWidth(0.02);
      }
    }
  }

  // ── Slider update ─────────────────────────────────────────────────────────

  private onSliderUpdate(index: number, value: number): void {
    if (this.initiated && !this.visible) return;
    this.settingValues[index] = value;
    this.commitValuesToReelSpinSettings();
  }

  private applyValuesToSliders(values: number[]): void {
    values.forEach((val, index) => {
      const slider = this.sliders[index];
      if (slider && val !== undefined) {
        slider.value = val;
        slider["updateSlider"]?.();
        slider["onSliderChange"]?.(val);
        this.settingValues[index] = val;
      }
    });
  }

  private commitValuesToReelSpinSettings(): void {
    const rs = GameProxy.config?.reelSpinSettings;
    if (!rs) return;

    this.settingsConfigEntries.forEach(([_, sliderCfg]: [string, any], index: number) => {
      const key: string = sliderCfg.reelSpinKey;
      const value: number = this.settingValues[index];
      if (!key || value === undefined) return;

      switch (key) {
        case "reelSpinSpeedMax":
          rs.reelSpinSpeedMax = value;
          rs.reelSpinSpeedMaxP = value * 1.2;
          rs.reelSpinSpeedMaxL = value * 1.2;
          break;
        case "expandingWildDuration":
          rs.expandingWildDuration = value * 1000;
          break;
        case "reelReboundValue":
          rs.endJerkDistance = 100;
          rs.reelReboundValue = value;
          rs.reboundDepth = value;
          if (["pinatastack", "winboxpinatastack", "princessofradiance"].includes(GameProxy.config.gameId)) {
            // rs.jerkDuration = 0.1;
            // rs.jerkEaseParam1 = 0.3 * value;
            // rs.jerkEaseParam2 = 0;
            if (value == 0) {
              rs.jerkDuration = 0.1;
              rs.jerkEaseParam1 = 0.05;
              rs.jerkEaseParam2 = 0;
              rs.endJerkDistance = 100;
            } else if (value > 0 && value <= 0.05) {
              rs.jerkDuration = 10 * value;
              rs.jerkEaseParam1 = 0.1 * value;
              rs.jerkEaseParam2 = 0 * value;
              rs.endJerkDistance = 125;
            } else if (value > 0.05 && value <= 0.15) {
              rs.jerkDuration = 8 * value;
              rs.jerkEaseParam1 = 0.1 * value;
              rs.jerkEaseParam2 = 0 * value;
              rs.endJerkDistance = 125;
            } else if (value > 0.15 && value <= 0.25) {
              rs.jerkDuration = 4.8 * value;
              rs.jerkEaseParam1 = 0.1 * value;
              rs.jerkEaseParam2 = 0 * value;
              rs.endJerkDistance = 125;
            } else {
              rs.jerkEaseParam1 = 0.1 * value;
              rs.jerkEaseParam2 = 0 * value;
              rs.jerkDuration = 5 * value;
              rs.endJerkDistance = 150;
            }
          } else {
            if (value === 0) {
              rs.jerkDuration = 0.1;
              rs.jerkEaseParam1 = 0.05;
              rs.jerkEaseParam2 = 0;
            } else if (value > 0 && value <= 0.25) {
              rs.jerkDuration = 4 * value;
              rs.jerkEaseParam1 = 1.6 * value;
              rs.jerkEaseParam2 = 1 * value;
            } else {
              rs.jerkDuration = 4 * value;
              rs.jerkEaseParam1 = 0.7 * value;
              rs.jerkEaseParam2 = 0.4 * value;
            }
          }
          break;
        case "reboundSpeedValue":
          rs.reboundSpeedValue = value;
          break;
        default:
          rs[key] = value;
          break;
      }
    });
  }
  // ── Layout ────────────────────────────────────────────────────────────────

  private positionComponents(): void {
    if (!this.sliderComps.length) return;
    const { isDevice, isPortrait } = DeviceProxy.config;
    if (isDevice && isPortrait) {
      this.positionPortrait();
    } else {
      this.positionTwoColumn();
    }
    setTimeout(() => this.alignTextsToMinLabel(), 0);
  }

  private alignTextsToMinLabel(): void {
    this.sliderComps.forEach((comp, index) => {
      const slider = this.sliders[index];
      if (!slider) return;

      const minLabelX = slider.getMinLabelX();
      // comp.children[0] = titleText, comp.children[1] = descText, comp.children[2] = slider
      // const titleText = comp.children[0] as any;
      // const descText = comp.children[1] as any;
      const sliderChild = comp.children[2] as any;

      if (sliderChild) sliderChild.x = -minLabelX;
      // if (descText) descText.x = sliderChild.x + minLabelX;
    });
  }

  private positionTwoColumn(): void {
    const { isDevice } = DeviceProxy.config;
    const yGapPerc = isDevice ? 0.25 : 0.1;
    const yGap = UIUtil.getGameHeight() * yGapPerc;
    const xGapMultiplier = isDevice ? 0.163 : 0.065;
    const xGap = Math.max(UIUtil.getGameWidth(), UIUtil.getGameHeight()) * xGapMultiplier;
    const halfLen = Math.ceil(this.sliderComps.length / 2);

    // Left column
    for (let k = 0; k < halfLen; k++) {
      this.sliderComps[k].x = 0;
      this.sliderComps[k].y = k === 0 ? 0 : this.sliderComps[k - 1].y + this.sliderComps[k - 1].height + yGap;
    }

    // Right column — x offset by widest left comp + gap, y mirrors left row
    const rightColX = this.sliderComps[0].width + xGap;
    for (let k = halfLen; k < this.sliderComps.length; k++) {
      const mirrorIndex = k - halfLen;
      this.sliderComps[k].x = rightColX;
      this.sliderComps[k].y = this.sliderComps[mirrorIndex].y;
    }

    this.positionButtons();
  }

  private positionPortrait(): void {
    const yGap = UIUtil.getGameHeight() * 0.13;
    this.sliderComps.forEach((comp, k) => {
      comp.x = 0;
      comp.y = k === 0 ? 0 : this.sliderComps[k - 1].y + this.sliderComps[k - 1].height + yGap;
    });
    this.positionButtons();
  }

  private positionButtons(): void {
    if (!this.btnsContainer) return;
    const { isDevice, isPortrait } = DeviceProxy.config;
    const halfLen = Math.ceil(this.sliderComps.length / 2);
    const firstRowSecColComp = this.sliderComps[halfLen];
    const lastComp = this.sliderComps[this.sliderComps.length - 1];
    const yGap = UIUtil.getGameHeight() * 0.13;

    this.btnsContainer.scale.set(1);
    this.positionsBtnsHorizontally();

    if (isDevice && isPortrait) {
      this.btnsContainer.x =
        (lastComp.width - this.btnsContainer.width) / 2 + this.btnsContainer.children[0].width * 0.5;
      this.btnsContainer.y = lastComp.y + lastComp.height + yGap * 2.4;
    } else {
      // Desktop / Landscape — centred below right column bottom
      this.btnsContainer.x = (firstRowSecColComp.x + firstRowSecColComp.width - this.btnsContainer.width) / 2;
      this.btnsContainer.y = lastComp.y + lastComp.height * 2;
    }
  }

  // ── Panel show / hide ──────────────────────────────────────────────────────

  protected showSettingsPanel(): void {
    EventHandler.dispatchEvent(SlotEvents.SHOW_MODAL_VIEW);
    this.visible = true;
    this.resizeView();
    AnimationProxy.fadeIn(this, 0.5);
    this.applyValuesToSliders(this.settingValues);
  }

  protected hideSettingsPanel(flag): void {
    if (this.visible) {
      EventHandler.dispatchEvent(SlotEvents.HIDE_MODAL_VIEW);
      this.visible = false;
      !flag ? this.applyValuesToSliders(this.settingValues) : this.applyValuesToSliders(this.lastSettingValues);
      this.lastSettingValues = !flag ? [...this.settingValues] : this.lastSettingValues;
    }
  }

  protected onOkClicked(): void {
    this.commitValuesToReelSpinSettings();
    this.lastSettingValues = [...this.settingValues];
    this.hideSettingsPanel(false);
  }

  protected onCancelClicked(): void {
    this.applyValuesToSliders(this.lastSettingValues);
    this.hideSettingsPanel(false);
  }

  protected onResetClicked(): void {
    this.applyValuesToSliders(this.defaultValues);
  }

  private adjustText(): void {
    if (appModel.language == "id" || appModel.language == "ms" || appModel.language == "tr") {
      const isPortrait = DeviceProxy.config.isDevice && DeviceProxy.config.isPortrait;
      if (DeviceProxy.config.isDevice) {
        this.settingTitle.scale.set(1);
        UIUtil.updateFontSize(this.settingTitle, 30);
      }
    }
  }

  // ── Resize ────────────────────────────────────────────────────────────────

  protected override resizeView(): void {
    super.resizeView();
    if (!this.initiated) return;
    if (DeviceProxy.config.isDevice) {
      this.btnsContainer?.children.forEach((element) => {
        UIUtil.adjustForMobile(element);
      });
    }
    this.positionComponents();
    this.alignNow();
    this.adjustText();
  }

  protected alignNow(): void {
    const { isDevice, isLandscape } = DeviceProxy.config;

    if (!isDevice) {
      this.settingTitle.x = UIUtil.getPercentageWidth(0.5);
      this.settingTitle.y = UIUtil.getPercentageHeight(0.06);

      UIUtil.setPercentageScale(this.baseContainer, 0.8, 0.8);
      this.baseContainer.x = UIUtil.getPercentageWidth(0.5) - this.baseContainer.width / 2;
      this.baseContainer.y = this.headerLine.y + this.headerLine.height + UIUtil.getPercentageHeight(0.02);
    } else if (isLandscape) {
      UIUtil.setHeightPercentageScale(this.settingTitle, 0.081);
      this.settingTitle.x = UIUtil.getPercentageWidth(0.5);
      this.settingTitle.y = UIUtil.getPercentageHeight(0.06);

      UIUtil.setPercentageScale(this.baseContainer, 0.82, 0.82);
      this.baseContainer.x = UIUtil.getPercentageWidth(0.5) - this.baseContainer.width / 2;
      this.baseContainer.y = this.headerLine.y + this.headerLine.height + UIUtil.getPercentageHeight(0.02);
    } else {
      UIUtil.setWidthPercentageScale(this.settingTitle, 0.2);
      this.settingTitle.x = UIUtil.getPercentageWidth(0.5);
      this.settingTitle.y = UIUtil.getPercentageHeight(0.05);

      UIUtil.setPercentageScale(this.baseContainer, 0.9, 0.88);
      this.baseContainer.x = UIUtil.getPercentageWidth(0.03);
      this.baseContainer.y = this.headerLine.y + this.headerLine.height + UIUtil.getPercentageHeight(0.02);
    }
  }
}
