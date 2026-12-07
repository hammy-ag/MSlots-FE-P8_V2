import { DualSprite } from '@core/pixiwrapper/DualSprite';
import { GameBGView } from '@game/views/containers/GameBGView';

export const GAME_BG_CONFIG: any = {
  name: 'gameBGView',
  type: 'Comp',
  class: GameBGView,
  Elements: [
    {
      name: 'maingameBG',
      type: 'DualSprite',
      image: 'mainbg',
      boundingBox: { width: 3090, height: 1420 },
      keepVisible: true,
      layoutData: {
        Portrait: { fitToScreen: true, hAlign: 'right', vAlign: 'top' },
        Landscape: { fitToScreen: true, hAlign: 'right', vAlign: 'top' },
      },
    },
    {
      name: 'freegameBG',
      type: 'DualSprite',
      image: 'freegamebg',
      boundingBox: { width: 3090, height: 1420 },
      keepVisible: false,
      layoutData: {
        Portrait: { fitToScreen: true, hAlign: 'right', vAlign: 'top' },
        Landscape: { fitToScreen: true, hAlign: 'right', vAlign: 'top' },
      },
    },
  ],
};
