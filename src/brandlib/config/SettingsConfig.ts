import { SettingsView } from '@brand/views/popups/SettingsView';
import { CoreUIConfig } from '@brand/config/CoreUIConfig';
import { CloseSettingsCommand } from '@core/commands/action/CloseSettingsCommand';
import { SettingsResetCommand } from '@core/commands/action/SettingsResetCommand';
import { SettingsConfirmCommand } from '@core/commands/action/SettingsConfirmCommand';

export const SETTING_CONFIG = {
  name: 'SettingsView',
  type: 'Comp',
  class: SettingsView,
  // Static template — merged with dynamic settingsConfigData per slider
  settingsSliderCompConfig: {
    type: 'Container',
    Elements: [
      {
        // [0] Title text — name/content overridden per slider in buildSliders()
        type: 'Text',
        fontMLProps: { my: { letterSpacing: 0, trim: true } },
        style: { fontFamily: 'commonFont1', fontSize: 35, mFontSize: 75, fill: 0xFFFFFF, letterSpacing: 1.2, mLetterSpacing: 0 },
        anchor: { x: 0, y: 0 },
      },
      {
        // [1] Description text — name/content overridden per slider in buildSliders()
        type: 'Text',
        fontMLProps: { my: { letterSpacing: 0, trim: true } },
        style: { fontFamily: 'commonFont1', fontSize: 25, mFontSize: 64, fill: 0xFFFFFF, wordWrap: true, letterSpacing: 1.2, mLetterSpacing: 0 },
        anchor: { x: 0, y: 0 },
      },
      {
        // [2] Slider — min/max/step/value/name overridden per entry in buildSliders()
        type: 'SliderV2',
        bg: 'sliderbg',
        fill: 'sliderfill',
        slider: 'sliderknob',
        fillColor: 0xA48723,
        bgColor: 0xffffff,
        sliderScale: 1,
        pSliderScale: 1.34,
        lSliderScale: 1.34,
        showMinMax: true,
        minMaxTextStyle: {
          fontFamily: 'commonFont1',
          fontSize: 22,
          mFontSize: 60,
          lFontSize: 60,
          fill: 0xFFFFFF,
        },
        minLabelOffset: { xGap: 41, pxGap: 80, lxGap: 80, yGap: -10, pyGap: -20, lyGap: -20 },
        maxLabelOffset: { xGap: 17, pxGap: 60, lxGap: 60, yGap: -10, pyGap: -20, lyGap: -20 },
        valueTextStyle: {
          fontFamily: 'commonFont1',
          fontFamily1: 'commonFont1',
          fontSize: 30,
          mFontSize: 45,
          lFontSize: 45,
          fill: 0xFFCA0D,
          initialColor: 0xFFCA0D,
          updatedColor: 0xFFCA0D,
          bgTexture: 'valuePanel_up',
          contScale: 1,
          lContScale: 1.34,
          pContScale: 1.34,
        },
        valueBadgeOffset: { xGap: 100, pxGap: 170, lxGap: 170 },
        bgWidth: 500,
        bgHeight: 4,
        lbgWidth: 1200,
        pbgWidth: 1200,
        pbgHeight: 8,
        lbgHeight: 8,
      },
    ],
  },

  // Action buttons — added to sliderContainer in SettingsView
  settingsActionButtons: [
    {
      name: 'settingConfirmBtn',
      type: 'IconFancyButton',
      scale: 1,
      pScale: 1.34,
      lScale: 1.34,
      action: { press: SettingsConfirmCommand },  // wired in SettingsView
      options: {
        defaultView: 'settingConfirmBtn_up',
        hoverView: 'settingConfirmBtn_over',
        pressedView: 'settingConfirmBtn_down',
        disabledView: 'settingConfirmBtn_down',
        animations: CoreUIConfig.buttonStates,
        icon: 'confirmIcon_up',
        iconHover: 'confirmIcon_up',
        iconPressed: 'confirmIcon_down',
      },
    },
    {
      name: 'settingCancelBtn',
      type: 'IconFancyButton',
      scale: 1,
      pScale: 1.34,
      lScale: 1.34,
      data: true,
      action: { press: CloseSettingsCommand },
      options: {
        defaultView: 'settingCancelBtn_up',
        hoverView: 'settingCancelBtn_over',
        pressedView: 'settingCancelBtn_down',
        disabledView: 'settingCancelBtn_down',
        animations: CoreUIConfig.buttonStates,
        icon: 'cancelIcon_up',
        iconHover: 'cancelIcon_up',
        iconPressed: 'cancelIcon_down',
      },
    },
    {
      name: 'resetBtn',
      type: 'Button',
      scale: 1,
      pScale: 1.34,
      lScale: 1.34,
      action: { press: SettingsResetCommand },  // wired in SettingsView
      options: {
        defaultView: 'resetBtn_up',
        hoverView: 'resetBtn_over',
        pressedView: 'resetBtn_down',
        disabledView: 'resetBtn_inactive',
        animations: CoreUIConfig.buttonStates,
      },
      textConfig: {
        name: 'resetBtnText',
        type: 'Text',
        content: 'resetText',
        fontMLProps: { my: { fontSize: 25 } },
        style: { fontFamily: 'commonFont1', fill: 0xffffff, fontSize: 35, mFontSize: 45 },
      },
    },
  ],
  Elements: [
    {
      name: 'settingTitle',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'settingsTitle',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0, trim: true, fontSize: 48 } },
      style: { fontFamily: 'commonFont3', fontSize: 56, mFontSize: 50, fill: 0xFFCA0D, letterSpacing: 1, mLetterSpacing: 0 },
    },
    {
      name: 'closeBtn',
      type: 'Button',
      data: false,
      action: {
        press: CloseSettingsCommand,
      },
      options: {
        defaultView: 'closeBtn_up',
        hoverView: 'closeBtn_over',
        pressedView: 'closeBtn_down',
        disabledView: 'closeBtn_down',
        animations: CoreUIConfig.buttonStates,
      },
      layoutData: {
        Desktop: {
          widthPerc: 0.06,
          heightPerc: 0.06,
          maxScale: 1.5,
          vPosition: 0.06,
          hAlign: "right",
          hPaddingPerc: -0.01
        },
        Landscape: {
          widthPerc: 0.1,
          heightPerc: 0.09,
          maxScale: 1.5,
          vPosition: 0.06,
          hAlign: "right",
          hPaddingPerc: -0.04
        },
        Portrait: {
          widthPerc: 0.06,
          // heightPerc: 0.05,
          maxScale: 1.5,
          vPosition: 0.035,
          hAlign: "right",
          hPaddingPerc: -0.03
        }
      }
    },
    {
      name: 'headerLine',
      type: 'Graphics',
      width: 1800,
      height: 2.77,
      color: 0xA48723,
      alpha: 0.9,
      layoutData: {
        Desktop: {
          widthPercForce: 0.98,
          vPosition: 0.12,
          hAlign: 'center'
        },
        Landscape: {
          widthPercForce: 0.98,
          vPosition: 0.12,
          hAlign: 'center'
        },
        Portrait: {
          widthPercForce: 0.95,
          vPosition: 0.075,
          hAlign: 'center'
        },
      },
    },
  ],
};