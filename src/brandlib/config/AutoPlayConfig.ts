import { AutoplayView } from '@brand/views/popups/AutoplayView';
import { AutoPlayNoOfSpinsBtnCommand } from '@core/commands/action/AutoPlayNoOfSpinsBtnCommand';
import { CoreUIConfig } from '@brand/config/CoreUIConfig';
import { AutoPlayChangeToggleBtnCommand } from '@core/commands/action/AutoPlayChangeToggleBtnCommand';
import { AutoPlaySliderChangeCommand } from '@core/commands/action/AutoPlaySliderChangeCommand';
import { AutoPlayCancelBtnCommand } from '@core/commands/action/AutoPlayCancelBtnCommand';
import { AutoPlayConfirmBtnCommand } from '@core/commands/action/AutoPlayConfirmBtnCommand';
import { wordWrap } from 'pixi.js';

export const AUTOPLAY_CONFIG = {
  name: 'AutoplayView',
  type: 'Comp',
  class: AutoplayView,
  btnConfig: {
    type: 'PixDualSpriteToggleButton',
    action: {
      press: AutoPlayNoOfSpinsBtnCommand,
    },
    options: {
      defaultView: 'autoNumberSelBtn_up',
      hoverView: 'autoNumberSelBtn_over',
      pressedView: 'autoNumberSelBtn_down',
      disabledView: 'autoNumberSelBtn_up',
      animations: CoreUIConfig.buttonStates,
    },
    selectedOptions: {
      defaultView: 'autoNumberSelBtn_selected_up',
      hoverView: 'autoNumberSelBtn_selected_over',
      pressedView: 'autoNumberSelBtn_selected_down',
      disabledView: 'autoNumberSelBtn_selected_up',
    },
    textConfig: {
      name: 'btn1Text',
      type: 'Text',
      contentText: '',
      style: {
        fontFamily: 'commonFont1',
        fontSize: 35, mFontSize: 45,
        nonSelectedStateColor: 0xffffff,
        selectedStateColor: 0x000000,
      },
    },
  },
  Elements: [
    { name: "bg", type: "Graphics", width: 1920, height: 1080, color: 0x000000, alpha: 0 },
    {
      name: 'titleText',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'autoplayTitle',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0, trim: true, fontSize: 48 } },
      style: { fontFamily: 'commonFont3', fontSize: 56, mFontSize: 80, fill: 0xFFCA0D, letterSpacing: 1, mLetterSpacing: 0 },
    },
    {
      name: 'closeBtn',
      type: 'Button',
      action: {
        press: AutoPlayCancelBtnCommand,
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
          widthPerc: 0.08,
          // heightPerc: 0.05,
          maxScale: 1.5,
          vPosition: 0.04,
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
          height: 1,
          vPosition: 0.12,
          hAlign: 'center'
        },
        Portrait: {
          widthPercForce: 0.95,
          heightPerc: 0.002,
          vPosition: 0.25,
          hAlign: 'center'
        },
      },
    },
    {
      name: 'separatorLine',
      type: 'Graphics',
      width: 3,
      height: 550,
      color: 0xffffff,
      alpha: 0.5,
    },
    {
      name: 'numberOfSpinsText',
      type: 'Text',
      anchor: { x: 0, y: 0 },
      content: 'noOfSpins',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0, mFontSize: 40 } },
      style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 46, fill: 0xFFFFFF, letterSpacing: 1.2, mLetterSpacing: 0.48 },
    },
    {
      name: 'stopSpinText',
      type: 'Text',
      anchor: { x: 0, y: 0 },
      content: 'stopAutoText',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0 } },
      style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 46, fill: 0xFFFFFF, letterSpacing: 1.2, mLetterSpacing: 0.48 },
    },
    {
      name: 'onAnyWin',
      type: 'PixToggleButton',
      anchor: { x: 0, y: 0 },
      data: 'onAnyWin',
      scale: 1,
      pScale: 1.33,
      lScale: 1.32,
      action: {
        press: AutoPlayChangeToggleBtnCommand,
      },
      options: {
        defaultView: 'toggleOff',
        hoverView: 'toggleOff',
        pressedView: 'toggleOff',
        disabledView: 'toggleOff',
      },
      selectedOptions: {
        defaultView: 'toggleOn',
        hoverView: 'toggleOn',
        pressedView: 'toggleOn',
        disabledView: 'toggleOn',
      },
      Elements: [
        {
          name: 'onAnyWinText',
          type: 'Text',
          anchor: { x: 0, y: 0 },
          content: 'anywinText',
          toUpperCase: true,
          x: 116, px: 116, lx: 90,
          fontMLProps: { my: { letterSpacing: 0 } },
          style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 35, fill: 0xFFFFFF, letterSpacing: 1.2, mLetterSpacing: 0.48 },
        },
      ],
    },
    {
      name: 'onBonusWin',
      type: 'PixToggleButton',
      anchor: { x: 0, y: 0 },
      data: 'onBonusWin',
      scale: 1,
      pScale: 1.33,
      lScale: 1.32,
      action: {
        press: AutoPlayChangeToggleBtnCommand,
      },
      options: {
        defaultView: 'toggleOff',
        hoverView: 'toggleOff',
        pressedView: 'toggleOff',
        disabledView: 'toggleOff',
      },
      selectedOptions: {
        defaultView: 'toggleOn',
        hoverView: 'toggleOn',
        pressedView: 'toggleOn',
        disabledView: 'toggleOn',
      },
      Elements: [
        {
          name: 'onBonusWinText',
          type: 'Text',
          anchor: { x: 0, y: 0 },
          content: 'bonuswinText',
          toUpperCase: true,
          x: 116, px: 116, lx: 90,
          fontMLProps: { my: { letterSpacing: 0 } },
          style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 35, fill: 0xFFFFFF, letterSpacing: 1.2, mLetterSpacing: 0.48 },
        },
      ],
    },
    { name: 'singleWinExceeds', type: 'Text', content: 'singWinExceedsText', style: 'commonFontStyle', fontSize: 30, mFontSize: 47 },
    { name: 'singleWinSlider', type: 'SliderV3', isAmountField: false, sliderWidth: 4, mSliderWidth: 12, sliderLength: 1300, mSliderLength: 1300, title: 'noOfSpins', totalValue: 1000, configData: { action: { change: AutoPlaySliderChangeCommand }, data: { type: 'singleWin' } } },

    { name: 'balanceIncreaseBy', type: 'Text', content: 'balanceIncreaseByText', style: 'commonFontStyle', fontSize: 30, mFontSize: 47 },
    { name: 'balanceIncreaseSlider', type: 'SliderV3', isAmountField: false, sliderWidth: 4, mSliderWidth: 12, sliderLength: 1300, mSliderLength: 1300, title: 'noOfSpins', totalValue: 1000, configData: { action: { change: AutoPlaySliderChangeCommand }, data: { type: 'balanceIncrease' } } },

    { name: 'balanceDecreaseBy', type: 'Text', content: 'balanceDecreaseByText', style: 'commonFontStyle', fontSize: 30, mFontSize: 47 },
    { name: 'balanceDecreaseSlider', type: 'SliderV3', isAmountField: false, sliderWidth: 4, mSliderWidth: 12, sliderLength: 1300, mSliderLength: 1300, title: 'noOfSpins', totalValue: 1000, configData: { action: { change: AutoPlaySliderChangeCommand }, data: { type: 'balanceDecrease' } } },
    {
      name: 'okBtn',
      type: 'IconFancyButton',
      scale: 0.8,
      action: {
        press: AutoPlayConfirmBtnCommand,
      },
      options: {
        defaultView: 'confirmBtn_up',
        hoverView: 'confirmBtn_over',
        pressedView: 'confirmBtn_down',
        disabledView: 'confirmBtn_down',
        animations: CoreUIConfig.buttonStates,
        icon: 'confirmIcon_up',
        iconHover: 'confirmIcon_up',
        iconPressed: 'confirmIcon_down',
      },
    },
    {
      name: 'cancelBtn',
      type: 'IconFancyButton',
      scale: 0.8,
      action: {
        press: AutoPlayCancelBtnCommand,
      },
      options: {
        defaultView: 'cancelBtn_up',
        hoverView: 'cancelBtn_over',
        pressedView: 'cancelBtn_down',
        disabledView: 'cancelBtn_down',
        animations: CoreUIConfig.buttonStates,
        icon: 'cancelIcon_up',
        iconHover: 'cancelIcon_up',
        iconPressed: 'cancelIcon_down',
      },
    },
  ],
};