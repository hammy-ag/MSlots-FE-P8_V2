import { BetPanelView } from '@brand/views/popups/BetPanelView';
import { CoreUIConfig } from '@brand/config/CoreUIConfig';
import { CloseBetPanelCommand } from '@core/commands/action/CloseBetPanelCommand';

export const BET_PANEL_CONFIG = {
  name: 'betPanelView',
  type: 'Comp',
  class: BetPanelView,
  btnConfig: {
    type: 'PixDualSpriteToggleButton',
    options: {
      defaultView: 'betSelection_up',
      hoverView: 'betSelection_over',
      pressedView: 'betSelection_down',
      disabledView: 'betSelection_up',
      animations: CoreUIConfig.buttonStates,
    },
    selectedOptions: {
      defaultView: 'betSelection_selected',
      hoverView: 'betSelection_selected',
      pressedView: 'betSelection_selected',
      disabledView: 'betSelection_selected',
    },
    textConfig: {
      content: '',
      fontMLProps: { my: { letterSpacing: 0 } },
      style: {
        fontFamily: 'commonFont1',
        fontSize: 42,
        mFontSize: 45,
        fill: 0xffffff,
        selectedStateColor: 0x000000,
        nonSelectedStateColor: 0xffffff,
        letterSpacing: 1.2, mLetterSpacing: 0
      },
    },
  },
  Elements: [
    { name: "bg", type: "Graphics", width: 1920, height: 1080, color: 0x000000, alpha: 0 },
    {
      name: 'balanceText',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'balanceCapsWithNum',
      toUpperCase: true,
      fontMLProps: { my: { fontWeight: "bold", letterSpacing: 0 } },
      style: { fontFamily: 'commonFont1', fontSize: 33, mFontSize: 60, fill: 0xffffff, letterSpacing: 1.2, mLetterSpacing: 0 },
    },
    {
      name: 'titleText1',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'totalBetsCaps',
      toUpperCase: true,
      fontMLProps: { my: { fontWeight: "bold", letterSpacing: 0, fontSize: 48, trim: true } },
      style: { fontFamily: 'commonFont3', fontSize: 56, fill: 0xFFCA0D, letterSpacing: 1.2, mLetterSpacing: 0 },
    },
    {
      name: 'closeBtn',
      type: 'Button',
      action: {
        press: CloseBetPanelCommand,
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
          widthPerc: 0.08,
          heightPerc: 0.06,
          maxScale: 1.5,
          vPosition: 0.06,
          hAlign: 'right',
          hPaddingPerc: -0.01,
        },
        Landscape: {
          widthPerc: 0.09,
          heightPerc: 0.09,
          maxScale: 1.5,
          vPosition: 0.06,
          hAlign: 'right',
          hPaddingPerc: -0.04,
        },
        Portrait: {
          widthPerc: 0.08,
          heightPerc: 0.06,
          maxScale: 1.5,
          vPosition: 0.038,
          hAlign: 'right',
          hPaddingPerc: -0.03,
        },
      },
    },
    {
      name: 'bgRect',
      type: 'Graphics',
      width: 1800,
      height: 2.5,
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
  ],
};
