import { LOAD_CONSTANTS } from "@core/models/LoadConstants";

const PRELOADER: any = {
  NAME: LOAD_CONSTANTS.PRELOADER,
  assets: [
    { TYPE: "commonConfig", NAME: "commonConfig.json" },
    { TYPE: "commonTextConfig", NAME: "commonTextConfig.json" },
    // { TYPE: 'content', NAME: 'gameContent.json' },
    { TYPE: "content", NAME: "rules.json" },
    { TYPE: "commoncontent", NAME: "commonContent.json" },
    { TYPE: "commonAssets", NAME: "loading", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", NAME: "common_preloader", ASSETTYPE: "sprite" },
    { TYPE: "commonAssets", NAME: "common_preloaderbg", ASSETTYPE: "sprite" },
    { TYPE: "gamecontent", NAME: "gameContent.json", ASSETTYPE: "json" },
    { TYPE: "gameTextConfig", NAME: "TextConfig.json", ASSETTYPE: "json" },
    { TYPE: "game", NAME: "Noto Sans.ttf", ASSETTYPE: "font" },
    { TYPE: "settingsConfig", NAME: "gameSettingsConfig.json" },
    { TYPE: "commonAssets", NAME: "certifiedAssets", ASSETTYPE: "sprite" },
    { TYPE: "commonAssets", NAME: "ControlsUIV3", MOBILENAME: "ControlsUIV3Mobile", ASSETTYPE: "sprite" },
  ],
};
const COMMON: any = {
  NAME: LOAD_CONSTANTS.COMMON,
  assets: [
    { TYPE: "game", NAME: "ElahProRegular.otf", ASSETTYPE: "font" },
    { TYPE: "game", NAME: "MikodaBold.otf", ASSETTYPE: "font" },
    { TYPE: "game", NAME: "NotoSans.ttf", ASSETTYPE: "font" },
    { TYPE: "commonAssets", NAME: "Inter-Bold.ttf", ASSETTYPE: "font" },
    { TYPE: "commonAssets", NAME: "Inter-Black.ttf", ASSETTYPE: "font" },
    { TYPE: "commonAssets", NAME: "Inter-BoldItalic.otf", ASSETTYPE: "font" },
    { TYPE: "commonAssets", NAME: "Inter-Medium.ttf", ASSETTYPE: "font" },
    // { TYPE: 'game', NAME: 'bg', ASSETTYPE: 'spine' },
    // { TYPE: 'game', NAME: 'gameLogo', ASSETTYPE: 'sprite' },
  ],
};
const PROMOFS: any = {
  NAME: LOAD_CONSTANTS.PROMOFS,
  assets: [
    //GFS ASSETS:---------------
    { TYPE: "commonAssets", PROMOFS: true, NAME: "box2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "box3", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "giftFSAssets", ASSETTYPE: "sprite" },

    { TYPE: "commonAssets", PROMOFS: true, NAME: "center_red", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "Caishen", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "circle", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "gift_free_spin_text", ASSETTYPE: "spine" },

    { TYPE: "commonAssets", PROMOFS: true, NAME: "coins_fountan", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", PROMOFS: true, NAME: "gift_box_2", ASSETTYPE: "spine" },
  ]
}
const SPLASH: any = {
  NAME: LOAD_CONSTANTS.SPLASH,
  assets: [
    { TYPE: "commonAssets", NAME: "volatility_0", ASSETTYPE: "sprite" },
    { TYPE: "commonAssets", NAME: "tutorialAssetsV3", ASSETTYPE: "sprite" },
    { TYPE: "game", NAME: "splashAssets_", ASSETTYPE: "sequence", file: [2, 1, 1] },
  ],
};

const PRIMARY: any = {
  NAME: LOAD_CONSTANTS.PRIMARY,
  assets: [
    { TYPE: "game", NAME: "gamebg", ASSETTYPE: "sequence", file: [2, 1, 1] },
    { TYPE: "game", NAME: "bitmapFont.fnt", ASSETTYPE: "bmpfont" },
    { TYPE: "game", NAME: "bitmapFont1.fnt", ASSETTYPE: "bmpfont" },

    { TYPE: "game", NAME: "gameElements_0", ASSETTYPE: "sprite" },
    { TYPE: "game", NAME: "digits", ASSETTYPE: "sprite" },
    // { TYPE: 'game', NAME: 'popups', ASSETTYPE: 'sprite' },
    { TYPE: "game", NAME: "symbols0", ASSETTYPE: "sprite" },
    { TYPE: "game", NAME: "Win", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "WinText", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "Panels_new_fx", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "Pinata", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "Spin", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "ScatterSymbol", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "WildSymbol", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "Symbol", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "FrameBack", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "FrameFace", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "Line (separate anims)", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "fx", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "rainbow", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "PanelStar_BIG", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "PanelStar_SMALL", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "StarPinata", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "respin", ASSETTYPE: "spine" },
    { TYPE: "game", NAME: "anticipation_bottom", ASSETTYPE: "spine" },

    // Spin Button Sphere Spines
    // { TYPE: 'commonAssets', NAME: 'small_sphere', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere_particles', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere_noise', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere_1_glow', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere_1', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere2_glow', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere2', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'sphere1_glow', ASSETTYPE: 'spine' },
    // { TYPE: 'commonAssets', NAME: 'particle explosion', ASSETTYPE: 'spine' },

    // side panel =============
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "sidePanelAssets", ASSETTYPE: "sprite" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "newSidePanelAssets", ASSETTYPE: "sprite" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "lobby_no_txt_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "sidePanelArrowAnim_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "newSidePanelArrowAnim", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "Angpow_300X300_skeleton", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "news_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "free-gift_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "rewards_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "lobby_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "tournament_v2", ASSETTYPE: "spine" },
    { TYPE: "commonAssets", SIDEPANEL: true, NAME: "ranking_v2", ASSETTYPE: "spine" },
  ],
};

const SECONDARY: any = {
  NAME: LOAD_CONSTANTS.SECONDARY,
  assets: [
    // { TYPE: 'game', NAME: 'ScatterSymbol', ASSETTYPE: 'spine' },
    // { TYPE: 'game', NAME: 'WildSymbol', ASSETTYPE: 'spine' },
    // { TYPE: 'game', NAME: 'Symbol', ASSETTYPE: 'spine' },
    // { TYPE: 'game', NAME: 'StarPinata', ASSETTYPE: 'spine' },
  ],
};

const FEATURE: any = {};
const FREESPIN: any = {
  NAME: LOAD_CONSTANTS.FREESPIN,
  assets: [],
};

export const ASSET_CONFIG = [PRELOADER, COMMON, SPLASH, PROMOFS, PRIMARY, SECONDARY, FREESPIN];
