import { LineWinAmountComp } from '@core/views/comps/LineWinAmountComp';
import { MultiplierComp } from '@game/views/comps/MultiplierComp';
import { MultiComp } from '@game/views/comps/MultiComp';
import { ReelTickerComp } from '@brand/views/comps/ReelTickerComp';
import { ReelWinTicker } from '@core/views/comps/ReelWinTicker';
import { WinTicker } from '@core/views/comps/WinTicker';

export const REEL_WIN_TICKER_CONFIG: any = {
  name: 'reelWinTicker',
  type: 'Comp',
  class: ReelWinTicker,
  x: 0,
  y: 0,
  Elements: [
    { name: 'guideRect', type: 'Graphics', width: 1290, height: 110, color: 0xff0000, alpha: 0 },
    {
      name: 'winTicker',
      type: 'Comp',
      class: WinTicker,
      y: 0,
      Elements: [
        {
          name: 'titleText',
          type: 'Text',
          content: 'totalWin',
          anchor: { x: 1, y: 0 },
          x: 840,
          style: {
            fontFamily: 'gameFont1Style',
            fontSize: 50,
            fill: 0xf8c611,
          },
        },
        {
          name: 'valueText',
          type: 'Text',
          anchor: { x: 0, y: 0 },
          x: 860,
          style: {
            fontFamily: 'gameFont1Style',
            fontSize: 50,
            fill: 0xf8c611,
          },
        },
      ],
    },
  ],
};
