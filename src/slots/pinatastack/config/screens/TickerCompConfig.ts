import { LineWinAmountComp } from '@core/views/comps/LineWinAmountComp';
import { MultiplierComp } from '@game/views/comps/MultiplierComp';
import { MultiComp } from '@game/views/comps/MultiComp';
import { GameReelTickerComp } from '@game/views/comps/GameReelTickerComp';

export const TICKER_COMP_CONFIG: any = {
  name: 'tickerComp',
  type: 'Comp',
  class: GameReelTickerComp,
  tickerDelay: 8000,
  x: 730,
  y: 1140,
  px: 728,
  py: 1307,
  lx: 730,
  ly: 1170,
  scale: 1,
  pScale: 0.95,
  lScale: 0.95,
  content: ['messageText1', 'messageText2', 'messageText3', 'messageText4', 'messageText5', 'messageText6'],
  contentYPadding: -2,
  Elements: [
    {
      name: 'bg',
      type: 'Spine',
      spineName: 'Panels_new_fx',
      defaultSkin: 'panel1',
      defaultState: 'idle',
      loop: true,
      scale: 0.97,
      x: 0,
      y: 0,
    },
    {
      name: 'textCont',
      type: 'Container',
      Elements: [],
    },
    {
      name: 'winTextCont',
      type: 'Container',
      Elements: [
        {
          name: 'winText',
          type: 'Text',
          anchor: { x: 0.5, y: 0.5 },
          style: 'messageTextStyle',
        },
        {
          name: 'value',
          type: 'Text',
          anchor: { x: 0.5, y: 0.5 },
          style: 'messageTextValueStyle',
        },
      ],
    },
    { name: 'maskRect', type: 'Graphics', width: 1190, height: 110, x: -600, y: -50, alpha: 0},
  ],
};
