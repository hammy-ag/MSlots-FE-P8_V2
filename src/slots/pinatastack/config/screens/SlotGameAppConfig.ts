import { GAME_BG_CONFIG } from "@game/config/screens/GameBGConfig";
import { SLOT_MACHINE_CONFIG } from "@game/config/screens/SlotMachineConfig";
import { FS_POPUP_CONFIG } from "@game/config/screens/FSPopupConfig";
import { CONTROL_PANEL_CONFIG } from "@brand/config/ControlPanelConfig";
import { MODAL_VIEW_CONFIG } from "@brand/config/ModalConfig";
import { MESSAGE_POPUP_CONFIG } from "@brand/config/MessagePopupConfig";
import { BET_PANEL_CONFIG } from "@brand/config/BetPanelConfig";
import { AUTOPLAY_CONFIG } from "@brand/config/AutoPlayConfig";
import { BUY_BONUS_CONFIG } from "@brand/config/BuyBonusConfig";
import { SETTING_CONFIG } from "@brand/config/SettingsConfig";
import { CONTROL_PANEL_CONFIG_V2 } from "../ControlPanelConfig";
import { SIDE_PANEL_CONFIG } from "@brand/config/SidePanelConfig";
import { ERROR_POPUP_CONFIG } from "@brand/config/ErrorPopupConfig";
import { REPLAY_POPUP_CONFIG } from "@brand/config/ReplayPopupConfig";
import { BIG_WIN_CONFIG } from "@game/config/screens/BigWinConfig";
export const SLOT_GAME_APP_CONFIG: any = {
  name: "SLOT_GAME_APP_CONFIG",
  Elements: [
    GAME_BG_CONFIG,
    SLOT_MACHINE_CONFIG,
    CONTROL_PANEL_CONFIG_V2,
    SIDE_PANEL_CONFIG,
    MODAL_VIEW_CONFIG,
    BET_PANEL_CONFIG,
    BUY_BONUS_CONFIG,
    AUTOPLAY_CONFIG,
    FS_POPUP_CONFIG,
    ERROR_POPUP_CONFIG,
    SETTING_CONFIG,
    BIG_WIN_CONFIG,
    REPLAY_POPUP_CONFIG,
  ],
};
