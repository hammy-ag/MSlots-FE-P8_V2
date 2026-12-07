import { CoreUIConfig } from '@brand/config/CoreUIConfig';
import { IncrementDecrementBetCommand } from '@core/commands/action/IncrementDecrementBetCommand';
import { CloseBuyBonusCommand } from '@core/commands/action/CloseBuyBonusCommand';
import { BuyBonusView } from '@brand/views/popups/BuyBonusView';
import { BuyBonusConfirmedCommand } from '@core/commands/action/BuyBonusConfirmedCommand';
import { BuyBonusCashCoinCommand } from '@core/commands/action/BuyBonusCashCoinCommand';
import { BuyBonusCard } from '@core/views/comps/BuyBonusCard';
import { SlideBtnLeftCommand } from '@core/commands/action/SlideBtnLeftCommand';
import { SlideBtnRightCommand } from '@core/commands/action/SlideBtnRightCommand';

export const BUY_BONUS_CONFIG = {
  name: 'buyBonusView',
  type: 'Comp',
  class: BuyBonusView,
  bonusCardConfig: {
    name: 'bonusCard',
    type: 'Comp',
    class: BuyBonusCard,
    Elements: [
      {
        name: 'betPanelBg',
        type: 'Sprite',
        image: 'buyBonusImgBg',
      },
      {
        name: 'bbTitleText',
        type: 'Text',
        anchor: { x: 0.5, y: 0 },
        content: 'freespinTextCaps',
        fontMLProps: { my: { letterSpacing: 0 } },
        style: { fontFamily: 'commonFont1', fill: 0xffffff, fontSize: 30, mFontSize: 43, letterSpacing: 1.2, mLetterSpacing: 0 },
      },
      {
        name: 'bbDescription',
        type: 'Text',
        anchor: { x: 0.5, y: 0 },
        content: 'bbDescription',
        fontMLProps: { my: { letterSpacing: 0, fontSize: 14, y: 52 } },
        style: {
          fontFamily: 'commonFont1',
          fill: 0xffffff,
          fontSize: 18,
          mFontSize: 27,
          wordWrap: true,
          wordWrapWidth: 250,
          mWordWrapWidth: 320,
          align: 'center',
          letterSpacing: 1.2, mLetterSpacing: 0,
          lineHeight: 23, mLineHeight: 34,
          padding: 50,
          breakWords: true,
        },
      },
      {
        name: 'buyBonusIcon',
        type: 'Sprite',
        image: 'buyBonusIcon',
        anchor: { x: 0.5, y: 0.5 },
      },
      {
        name: "bonusCardSymbMask", type: "Sprite", image: "imgPanelMask",
      },
      {
        name: 'bbBetText',
        type: 'Text',
        content: '',
        anchor: { x: 0.5, y: 0 },
        fontMLProps: { my: { letterSpacing: 0 } },
        style: { fontFamily: 'commonFont1', fill: 0xffffff, fontSize: 34, mFontSize: 41, letterSpacing: 1.2, mLetterSpacing: 0, },
      },
      {
        name: 'buyBtn',
        type: 'Button',
        scale: 1,
        data: 1,
        action: {
          press: BuyBonusConfirmedCommand,
        },
        options: {
          defaultView: 'buyBtn_up',
          hoverView: 'buyBtn_over',
          pressedView: 'buyBtn_down',
          disabledView: 'buyBtn_up',
          animations: CoreUIConfig.buyBonusButtonStates,
        },
        textConfig: {
          content: 'buyBonusText',
          anchor: { x: 0.5, y: 0.5 },
          fontMLProps: { my: { letterSpacing: 0, trim: true } },
          style: { fontFamily: 'commonFont1', fill: 0x000000, fontSize: 40, mFontSize: 31, letterSpacing: 1.2, mLetterSpacing: 0, }
        },
      },
    ],
  },
  Elements: [
    {
      name: "bg", type: "Graphics", width: 1920, height: 1080, color: 0x000000, alpha: 0.6,
      layoutData: {
        "Desktop": { hAlign: "left", vAlign: "top", widthPercForce: 1, heightPercForce: 1 },
        "Portrait": { hAlign: "left", vAlign: "top", widthPercForce: 1, heightPercForce: 1 },
        "Landscape": { widthPercForce: 1, heightPercForce: 1 },
      }
    },
    {
      name: 'balanceText',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'balanceCapsWithNum',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0 } },
      style: { fontFamily: 'commonFont1', fontSize: 33, mFontSize: 60, fill: 0xffffff, letterSpacing: 1.2, mLetterSpacing: 0 },
    },
    {
      name: 'buyBonustitleText',
      type: 'Text',
      anchor: { x: 0.5, y: 0.5 },
      content: 'buyBonusTitle',
      toUpperCase: true,
      fontMLProps: { my: { letterSpacing: 0, fontSize: 48, trim: true } },
      style: { fontFamily: 'commonFont3', fontSize: 56, fill: 0xFFCA0D, letterSpacing: 1, mLetterSpacing: 0 }
    },
    {
      name: 'closeBtn',
      type: 'Button',
      action: {
        press: CloseBuyBonusCommand,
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
          heightPerc: 0.06,
          maxScale: 1.5,
          vPosition: 0.038,
          hAlign: 'right',
          hPaddingPerc: -0.03
        }
      }
    },
    {
      name: 'bgRect',
      type: 'Graphics',
      width: 1800,
      height: 2,
      color: 0xfdcd47,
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
          height: 1,
          hAlign: 'center'
        },
        Portrait: {
          widthPercForce: 0.96,
          height: 1,
          vPosition: 0.25,
          hAlign: 'center'
        },
      }
    },
    {
      name: 'betStakeContainer',
      type: 'ResponsiveChildrenContainer',
      Elements: [
        {
          name: 'guideRect',  // ✅ Defines container size
          type: 'Rectangle',
          color: 0x00ff00,
          width: 960, height: 670,
          pWidth: 731.08, pHeight: 820.6,
          lWidth: 1875, lHeight: 825,
          alpha: 0,  // Invisible
          x: 0,
          y: 0,
        },
        {
          name: 'betContainer',
          type: 'ResponsiveChildrenContainer',
          Elements: [
            {
              name: 'stakeTitleText',
              type: 'Text',
              anchor: { x: 0.5, y: 0 },
              content: 'bet',
              toUpperCase: true,
              fontMLProps: { my: { letterSpacing: 0 } },
              style: { fontFamily: 'commonFont1', fontSize: 45, mFontSize: 40, fill: 0xffffff, letterSpacing: 1.2, mLetterSpacing: 0, },
              x: 302, y: 10, px: 286, py: 5, lx: 280, ly: 7,
            },
            {
              name: 'stakeDisplay',
              type: 'Button',
              scale: 1,
              data: -1,
              action: {
                press: BuyBonusCashCoinCommand,
              },
              options: {
                defaultView: 'stakebg_up',
                hoverView: 'stakebg_over',
                pressedView: 'stakebg_over',
                disabledView: 'stakebg_up',
                animations: CoreUIConfig.buttonStates,
              },
              x: 316, y: 140, px: 290, py: 140, lx: 280, ly: 140,
            },
            {
              name: 'stakeText',
              type: 'Text',
              content: '',
              anchor: { x: 0.5, y: 0.5 },
              fontMLProps: { my: { letterSpacing: 0 } },
              style: { fontFamily: 'commonFont1', fill: 0xffffff, fontSize: 45, mFontSize: 60, letterSpacing: 1.2, mLetterSpacing: 0, },
              layoutData: {
                Desktop: {
                  refComponent: 'stakeDisplay',
                  hAlign: 'center',
                  vAlign: 'middle',
                  heightPerc: 0.56,
                  widthPerc: 1,
                },
                Landscape: {
                  refComponent: 'stakeDisplay',
                  hAlign: 'center',
                  vAlign: 'middle',
                  heightPerc: 0.47,
                  widthPerc: 1,
                },
                Portrait: {
                  refComponent: 'stakeDisplay',
                  hAlign: 'center',
                  vAlign: 'middle',
                  heightPerc: 0.47,
                  widthPerc: 1,
                }
              }
            },
            {
              name: 'downStakeBtn',
              type: 'IconFancyButton',
              scale: 1,
              data: -1,
              action: {
                press: IncrementDecrementBetCommand,
              },
              options: {
                defaultView: 'stakeBtnBg_up',
                hoverView: 'stakeBtnBg_over',
                pressedView: 'stakeBtnBg_down',
                disabledView: 'stakeBtnBg_up',
                animations: CoreUIConfig.buttonStates,
                icon: 'stakeDownBtn',
                iconHover: 'stakeDownBtn',
                iconPressed: 'stakeDownBtn',
              },
              x: 52, y: 140, px: 58, py: 140, lx: 45, ly: 140
            },
            {
              name: 'upStakeBtn',
              type: 'IconFancyButton',
              scale: 1,
              data: 1,
              action: {
                press: IncrementDecrementBetCommand,
              },
              options: {
                defaultView: 'stakeBtnBg_up',
                hoverView: 'stakeBtnBg_over',
                pressedView: 'stakeBtnBg_down',
                disabledView: 'stakeBtnBg_up',
                animations: CoreUIConfig.buttonStates,
                icon: 'stakeUpBtn',
                iconHover: 'stakeUpBtn',
                iconPressed: 'stakeUpBtn',
              },
              x: 582, y: 140, px: 522, py: 140, lx: 515, ly: 140,
            },
          ],
          layoutData: {
            Desktop: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'top',
            },
            Landscape: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'top',
            },
            Portrait: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'top',
            },
          }
        },
        {
          name: 'cardsHolder',
          type: 'ResponsiveChildrenContainer',
          Elements: [
            {
              name: 'cardsContainer',
              type: 'ResponsiveChildrenContainer',
            },
            {
              name: "slideMaskRect",
              type: "Graphics",
              width: 600, height: 750,
              color: 0xA48723,
              alpha: 1,
              pHeight: 846, pWidth: 600,
              lWidth: 1900, lHeight: 1700,
              y: -10,
            },
          ],
          layoutData: {
            Desktop: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'bottom',
            },
            Landscape: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'bottom',
            },
            Portrait: {
              posRefComponent: 'guideRect',
              hAlign: 'center',
              vAlign: 'bottom',
            },
          }
        },
        {
          name: 'slideBtnLeft',
          type: 'Button',
          scale: 1,
          data: -1,
          anchor: { x: 0.5, y: 0.5 },
          action: {
            press: SlideBtnLeftCommand,
          },
          options: {
            defaultView: 'leftArrowBtn',
            hoverView: 'leftArrowBtn',
            pressedView: 'leftArrowBtn',
            disabledView: 'leftArrowBtn',
            animations: CoreUIConfig.buttonStates,
          },
          layoutData: {
            "Desktop": { posRefComponent: "cardsHolder", hAlign: "left", vAlign: "middle", hPadding: -110 },
            "Portrait": { posRefComponent: "cardsHolder", hAlign: "left", vAlign: "middle", hPadding: -180 },
            "Landscape": { posRefComponent: "cardsHolder", hAlign: "left", vAlign: "middle", hPadding: -140 },
          }
        },
        {
          name: 'slideBtnRight',
          type: 'Button',
          scale: 1,
          data: -1,
          anchor: { x: 0.5, y: 0.5 },
          action: {
            press: SlideBtnRightCommand,
          },
          options: {
            defaultView: 'rightArrowBtn',
            hoverView: 'rightArrowBtn',
            pressedView: 'rightArrowBtn',
            disabledView: 'rightArrowBtn',
            animations: CoreUIConfig.buttonStates,
          },
          layoutData: {
            "Desktop": { posRefComponent: "cardsHolder", hAlign: "right", vAlign: "middle", hPadding: 110 },
            "Portrait": { posRefComponent: "cardsHolder", hAlign: "right", vAlign: "middle", hPadding: 180 },
            "Landscape": { posRefComponent: "cardsHolder", hAlign: "right", vAlign: "middle", hPadding: 140 },
          }
        },
      ],
      layoutData: {
        "Desktop": { refComponent: "bg", widthPerc: 0.8, heightPerc: 0.8, hAlign: "center", vAlign: "middle", maxScale: 1, vPaddingPerc: 0.02 },
        "Portrait": { refComponent: "bg", widthPerc: 0.9, heightPerc: 0.8, hAlign: "center", vAlign: "middle", maxScale: 1.2, vPaddingPerc: 0.04 },
        "Landscape": { refComponent: "bg", widthPerc: 0.8, heightPerc: 0.8, hAlign: "center", vAlign: "middle", maxScale: 1, vPaddingPerc: 0.02 },
      }
    }
  ],
};
