export const CoreUIConfig: any = {
  buttonStates: {
    default: { props: { scale: { x: 1, y: 1 }, alpha: 1, duration: 25 } },
    hover: { props: { scale: { x: 1, y: 1 }, alpha: 1, duration: 25 } },
    pressed: { props: { scale: { x: 0.96, y: 0.96 }, alpha: 1, duration: 25 } },
    disabled: { props: { scale: { x: 1, y: 1 }, alpha: 0.65, duration: 25 } },
  },
  buyBonusButtonStates: {
    default: { props: { scale: { x: 1, y: 1 }, alpha: 1, duration: 25 } },
    hover: { props: { scale: { x: 1, y: 1 }, alpha: 1, duration: 25 } },
    pressed: { props: { scale: { x: 1, y: 1 }, alpha: 1, duration: 25 } },
    disabled: { props: { scale: { x: 1, y: 1 }, alpha: 0.65, duration: 25 } },
  },
  spinButtonStates: {
    default: { props: { scale: { x: 1, y: 1 } }, duration: 25 },
    hover: { props: { scale: { x: 1, y: 1 }, duration: 25 } },
    pressed: { props: { scale: { x: 0.96, y: 0.96 }, duration: 25 } },
    disabled: { props: { scale: { x: 1, y: 1 }, alpha: 0.65, duration: 25 } },
  },
};
