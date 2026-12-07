import { ControlPanelView } from "@brand/views/containers/ControlPanelView";
import { BalanceComp } from "@core/views/comps/BalanceComp";
import { BetComp } from "@core/views/comps/BetComp";
import { SpinButton } from "@core/views/comps/SpinButton";
import { SpinClickCommand } from "@core/commands/action/SpinClickCommand";
import { CoreUIConfig } from "./CoreUIConfig";
import { StopClickCommand } from "@core/commands/action/StopClickCommand";
import { AutoplayClickCommand } from "@core/commands/action/AutoplayClickCommand";
import { SettingsClickCommand } from "@core/commands/action/SettingsClickCommand";
import { AutoStopSpinCommand } from "@core/commands/action/AutoStopSpinCommand";
import { BetClickCommand } from "@core/commands/action/BetClickCommand";
import { TurboStateChangeCommand } from "@core/commands/action/TurboStateChangeCommand";
import { SoundStateChangeCommand } from "@core/commands/action/SoundStateChangeCommand";
import { MenuClickCommand } from "@core/commands/action/MenuClickCommand";
import { ShowCheatPanelCommand } from "@core/commands/action/ShowCheatPanelCommand";
import { ShowReplayPanelCommand } from "@core/commands/action/ShowReplayPanelCommand";
import { MenuComp } from "@brand/views/comps/MenuComp";
import { MenuCompAmbientSoundToggleCommand } from "@core/commands/action/MenuCompAmbientSoundToggleCommand";
import { MenuCompSfxSoundToggleCommand } from "@core/commands/action/MenuCompSfxSoundToggleCommand";
import { ShowHistoryPannelCommand } from "@core/commands/action/ShowHistoryPannelCommand";
import { ShowGameRulesCommand } from "@core/commands/action/ShowGameRulesCommand";
import { BuyBonusClickCommand } from "@core/commands/action/BuyBonusClickCommand";
import { RequestFullscreenCommand } from "@core/commands/action/RequestFullscreenCommand";
import { ExitClickCommand } from "@core/commands/action/ExitClickCommand";

export const CONTROL_PANEL_CONFIG = {
  name: "controlPanelView",
  type: "Comp",
  class: ControlPanelView,
  Elements: [
    { name: "panelBG", type: "Sprite", image: "winpanelbg", alpha: 0 },
    {
      name: "bgRect",
      type: "Graphics",
      width: 200,
      height: 110,
      color: 0x000000,
      alpha: 0,
    },
    {
      name: "exitBtn",
      type: "Button",
      action: {
        press: ExitClickCommand,
      },
      options: {
        defaultView: "exitBtn_up",
        hoverView: "exitBtn_over",
        pressedView: "exitBtn_down",
        disabledView: "exitBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },

    {
      name: "cheatBtn",
      type: "Button",
      action: {
        press: ShowCheatPanelCommand,
      },
      options: {
        defaultView: "bonuscheatBtn_up",
        hoverView: "bonuscheatBtn_over",
        pressedView: "bonuscheatBtn_down",
        disabledView: "bonuscheatBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "turboBtn",
      type: "Button",
      action: {
        press: TurboStateChangeCommand,
      },
      data: { turbo: true, doubleTurbo: false },
      options: {
        defaultView: "turboOnBtn_upV3",
        hoverView: "turboOnBtn_overV3",
        pressedView: "turboOnBtn_downV3",
        disabledView: "turboOnBtn_downV3",

        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "turboSelectedBtn",
      type: "Button",
      action: {
        press: TurboStateChangeCommand,
      },
      data: { turbo: false, doubleTurbo: true },
      options: {
        defaultView: "turboOffBtn_upV3",
        hoverView: "turboOffBtn_overV3",
        pressedView: "turboOffBtn_downV3",
        disabledView: "turboOffBtn_downV3",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "doubleTurboSelectedBtn",
      type: "Button",
      action: {
        press: TurboStateChangeCommand,
      },
      data: { turbo: false, doubleTurbo: false },
      options: {
        defaultView: "doubleTurboOnBtn_upV3",
        hoverView: "doubleTurboOnBtn_overV3",
        pressedView: "doubleTurboOnBtn_downV3",
        disabledView: "doubleTurboOnBtn_downV3",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "menuBtn",
      type: "Button",
      action: {
        press: MenuClickCommand,
      },
      options: {
        defaultView: "menuBtn_up",
        hoverView: "menuBtn_over",
        pressedView: "menuBtn_down",
        disabledView: "menuBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "soundOnBtn",
      type: "Button",
      data: false,
      action: {
        press: SoundStateChangeCommand,
      },
      options: {
        defaultView: "soundOnBtn_up",
        hoverView: "soundOnBtn_over",
        pressedView: "soundOnBtn_down",
        disabledView: "soundOnBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "soundOffBtn",
      type: "Button",
      data: true,
      action: {
        press: SoundStateChangeCommand,
      },
      options: {
        defaultView: "soundOffBtn_up",
        hoverView: "soundOffBtn_over",
        pressedView: "soundOffBtn_down",
        disabledView: "soundOffBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "fullscreenBtn",
      type: "Button",
      data: false,
      action: {
        press: RequestFullscreenCommand,
      },
      options: {
        defaultView: "fullscreenBtn_up",
        hoverView: "fullscreenBtn_over",
        pressedView: "fullscreenBtn_down",
        disabledView: "fullscreenBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "smallscreenBtn",
      type: "Button",
      data: true,
      action: {
        press: RequestFullscreenCommand,
      },
      options: {
        defaultView: "smallscreenBtn_up",
        hoverView: "smallscreenBtn_over",
        pressedView: "smallscreenBtn_down",
        disabledView: "smallscreenBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "musicOnBtn",
      type: "Button",
      data: false,
      action: {
        press: MenuCompAmbientSoundToggleCommand,
      },
      options: {
        defaultView: "musicOnBtn_up",
        hoverView: "musicOnBtn_over",
        pressedView: "musicOnBtn_down",
        disabledView: "musicOnBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "musicOffBtn",
      type: "Button",
      action: {
        press: MenuCompAmbientSoundToggleCommand,
      },
      data: true,
      options: {
        defaultView: "musicOffBtn_up",
        hoverView: "musicOffBtn_over",
        pressedView: "musicOffBtn_down",
        disabledView: "musicOffBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },

    {
      name: "sfxOnBtn",
      type: "Button",
      data: false,
      action: {
        press: MenuCompSfxSoundToggleCommand,
      },
      options: {
        defaultView: "sfxOnBtn_up",
        hoverView: "sfxOnBtn_over",
        pressedView: "sfxOnBtn_down",
        disabledView: "sfxOnBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "sfxOffBtn",
      type: "Button",
      data: true,
      action: {
        press: MenuCompSfxSoundToggleCommand,
      },
      options: {
        defaultView: "sfxOffBtn_up",
        hoverView: "sfxOffBtn_over",
        pressedView: "sfxOffBtn_down",
        disabledView: "sfxOffBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "helpBtn",
      type: "Button",
      action: {
        press: ShowGameRulesCommand,
      },
      options: {
        defaultView: "helpBtn_up",
        hoverView: "helpBtn_over",
        pressedView: "helpBtn_down",
        disabledView: "helpBtn_up",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "replayBtn",
      type: "Button",
      action: {
        press: ShowReplayPanelCommand,
      },
      options: {
        defaultView: "replayBtn_up",
        hoverView: "replayBtn_over",
        pressedView: "replayBtn_down",
        disabledView: "replayBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "historyBtn",
      type: "Button",
      action: {
        press: ShowHistoryPannelCommand,
      },
      options: {
        defaultView: "historyBtn_up",
        hoverView: "historyBtn_over",
        pressedView: "historyBtn_down",
        disabledView: "historyBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },
    {
      name: "buybonusBtn",
      type: "Button",
      data: { id: 1 },
      action: {
        press: BuyBonusClickCommand,
      },
      options: {
        defaultView: "buybonusBtn_up",
        hoverView: "buybonusBtn_over",
        pressedView: "buybonusBtn_down",
        disabledView: "buybonusBtn_up",
        animations: CoreUIConfig.buttonStates,
      },
      textConfig: {
        name: "buybonusText",
        type: "Text",
        content: "buyBonusTitle",
        fontMLProps: { my: { fontWeight: "bold", letterSpacing: 0, lineHeight: 75 } },
        style: {
          fontFamily: "commonFont2",
          fontSize: 46,
          mFontSize: 35,
          fill: 0xffffff,
          wordWrap: true,
          wordWrapWidth: 200,
          align: "center",
        },
      },
    },
    {
      name: "devSettingsBtn",
      type: "Button",
      action: {
        press: SettingsClickCommand,
      },
      options: {
        defaultView: "devSettingsBtn_up",
        hoverView: "devSettingsBtn_over",
        pressedView: "devSettingsBtn_down",
        disabledView: "devSettingsBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "spinBtn",
      type: "Comp",
      class: SpinButton,
      action: {
        press: SpinClickCommand,
      },
      Elements: [
        { name: "guideRect", type: "Circle", radius: 100, color: 0xff0000, alpha: 0 },
        {
          name: "smallSphere",
          type: "Spine",
          spineName: "small_sphere",
          defaultState: "small_sphere",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphereParticles",
          type: "Spine",
          spineName: "sphere_particles",
          defaultState: "sphere_particles",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphereNoise",
          type: "Spine",
          spineName: "sphere_noise",
          defaultState: "sphere_noise",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphere1Glow",
          type: "Spine",
          spineName: "sphere_1_glow",
          defaultState: "sphere_1_glow",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphere1",
          type: "Spine",
          spineName: "sphere_1",
          defaultState: "sphere_1",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphere2Glow",
          type: "Spine",
          spineName: "sphere2_glow",
          defaultState: "sphere2_glow",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphere2",
          type: "Spine",
          spineName: "sphere2",
          defaultState: "aphere2_Idle",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "sphere1GlowTop",
          type: "Spine",
          spineName: "sphere1_glow",
          defaultState: "form1_glow",
          loop: true,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "particleExplosion",
          type: "Spine",
          spineName: "particle explosion",
          defaultState: "button_active_idle_and_ex_REF",
          loop: false,
          anchor: { x: 0.5, y: 0.5 },
        },
        {
          name: "autoCounterText",
          type: "Text",
          contentText: "",
          style: { fontFamily: "commonFont1", fill: 0xffffff, fontSize: 70, mFontSize: 25 },
          anchor: { x: 0.5, y: 0.5 },
        },
      ],
    },
    {
      name: "autoSpinBtn",
      type: "Button",
      action: {
        press: AutoplayClickCommand,
      },
      options: {
        defaultView: "autospinBtn_up",
        hoverView: "autospinBtn_over",
        pressedView: "autospinBtn_down",
        disabledView: "autospinBtn_up",
        animations: CoreUIConfig.buttonStates,
      },
    },
    {
      name: "autoStopBtn",
      type: "Button",
      action: {
        press: AutoStopSpinCommand,
      },
      options: {
        defaultView: "stopAutoSpinBtn_up",
        hoverView: "stopAutoSpinBtn_over",
        pressedView: "stopAutoSpinBtn_down",
        disabledView: "stopAutoSpinBtn_down",
        animations: CoreUIConfig.buttonStates,
      },
      visible: false,
    },

    {
      name: "autoCounter",
      type: "Container",
      anchor: { x: 0.5, y: 0.5 },
      Elements: [
        { name: "autoCounterBG", type: "Circle", radius: 100, color: 0xff0000, alpha: 0 },
      ],
    },
    {
      name: "balanceComp",
      type: "Comp",
      class: BalanceComp,
      Elements: [
        { name: "clickBG", type: "Sprite", image: "balancebg_coins" },
        {
          name: "valueText",
          type: "Text",
          contentText: "",
          fontMLProps: { my: { letterSpacing: 0 } },
          style: {
            fontFamily: "commonFont1",
            fontSize: 40,
            mFontSize: 42,
            fill: 0xffffff,
            letterSpacing: 1.2,
            mLetterSpacing: 0,
          },
          anchor: { x: 0.5, y: 0.5 },
        },
      ],
    },

    {
      name: "betBtnComp",
      type: "Comp",
      class: BetComp,
      action: {
        press: BetClickCommand,
      },
      data: false,
      Elements: [
        {
          name: "betBtn",
          type: "Button",
          options: {
            defaultView: "betbg_up",
            hoverView: "betbg_over",
            pressedView: "betbg_down",
            disabledView: "betbg_down",
            animations: CoreUIConfig.buttonStates,
          },
        },
        {
          name: "cont",
          type: "Container",
          anchor: { x: 0.5, y: 0.5 },
          Elements: [
            { name: 'titleText', type: 'Text', content: 'totalBetsCaps', fontMLProps: { my: { fontWeight: "bold", letterSpacing: 0 } }, style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 42, fill: 0xffffff, letterSpacing: 1.2, mLetterSpacing: 0 } },
            { name: 'valueText', type: 'Text', content: '', fontMLProps: { my: { fontWeight: "bold", letterSpacing: 0 } }, style: { fontFamily: 'commonFont1', fontSize: 30, mFontSize: 42, fill: 0xffffff, letterSpacing: 1.2, mLetterSpacing: 0 } }
          ],
        }
      ],
    },
  ],
  layoutData: {
    Desktop: {},
    Portrait: {},
    Landscape: {},
  },
};
