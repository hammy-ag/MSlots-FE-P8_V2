export const PRELOADER_CONFIG: any = {
  name: 'PRELOADER_CONFIG',
  BGColor: 0x000000,
  nonInteractive: true,
  Elements: [
    {
      name: 'bg',
      type: 'Sprite',
      image: 'Dark_purple_landscape',
      anchor: { x: 0, y: 0 },
      x: 0, y: 0
    },
    {
      name: 'loaderContainer',
      type: 'Container',
      anchor: { x: 0.5, y: 0.5 },
      Elements: [
        {name: 'guideRect', type: 'Graphics', width: 1356, height: 384, x: -678, y: -215, alpha: 0},
        { name: 'brandLogo', type: 'Sprite', image: 'blueBrandLogo', anchor: { x: 0.5, y: 0.5 }, x: 0, y: -17 },
        { name: 'brandLogoB', type: 'Sprite', image: 'brandLogoBottom', anchor: { x: 0.5, y: 0.5 }, x: 133, y: -22 },
        { name: 'brandLogoT', type: 'Sprite', image: 'brandLogoTop', anchor: { x: 0.5, y: 0.5 }, x: 133, y: -31 },
        { name: 'maskRect', type: 'Graphics', width: 1200, height: 340, x: -600, y: 148, alpha: 0.5, color: 0xff0000 },
        { name: 'brandLogoAnim', type: 'Spine', spineName: 'loading', defaultState: 'lighting', loop: true },
      ],
      layoutData: {
        Desktop: { hAlign: 'center', vAlign: 'middle' },
      },
    },
    // {
    //   name: 'loadingText',
    //   type: 'Text',
    //   content: 'IniLoadText1',
    //   style: { fontFamily: 'commonFont', fontSize: 40, fill: 0xffffff },
    //   anchor: { x: 0.5, y: 0.5 },
    //   x: 200,
    //   y: 270,
    // },
  ],
  // layoutData: {
  //   Desktop: { hAlign: 'center', vAlign: 'middle', maxScale: 1, widthPerc: 0.5 },
  //   Portrait: { hAlign: 'center', vAlign: 'middle', maxScale: 1, widthPerc: 0.4 },
  //   Landscape: { hAlign: 'center', vAlign: 'middle', maxScale: 1, widthPerc: 0.25 },
  // },
};
