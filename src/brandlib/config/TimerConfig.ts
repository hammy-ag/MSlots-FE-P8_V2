import { TimerView } from '@core/views/containers/TimerView';
export const TIMER_CONFIG = {
  name: 'timerView',
  type: 'Comp',
  class: TimerView,
  Elements: [
    { name: 'bg', type: 'RoundedRectangle', width: 360, height: 80, color: 0x000000, alpha: 0.9, radius: 20 },
    {
      name: 'clockTxt',
      type: 'Text',
      style: { fontFamily: 'commonFont', fontSize: 56, mFontSize: 44, fill: 0xffffff },
      anchor: { x: 0.5, y: 0.5 },
      x: 180,
      y: 40,
    },
  ],
  layoutData: {
    Desktop: {
      hAlign: 'left',
      vAlign: 'top',
      widthPerc: 0.06,
      heightPerc: 0.08,
      vPaddingPerc: 0.03,
      hPaddingPerc: 0.01,
      maxScale: 1,
    },
    Portrait: {
      hAlign: 'left',
      vAlign: 'top',
      widthPerc: 0.2,
      heightPerc: 0.1,
      vPaddingPerc: 0.018,
      hPaddingPerc: 0.01,
    },
    Landscape: {
      hAlign: 'left',
      vAlign: 'top',
      widthPerc: 0.1,
      heightPerc: 0.1,
      vPaddingPerc: 0.025,
      hPaddingPerc: 0.008,
    },
  },
};
