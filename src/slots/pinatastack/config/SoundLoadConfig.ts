export const GAME_SOUND_CONFIG = {
  basePath: 'gameassets/',
  commonSoundPath: "../common/",
  properties: {
    VOLUME: 1,
    MUTE: false,
    FADE_TIME: 1000,
  },
  pfsSoundFile: [
    // Gift FS
    { name: "VO_GiftFS", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "VO_GiftBuyBonus", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxGiftBoxIntro", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxBoxAnticipation", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxBoxAnticipationV2", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "VO_Congratulations", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxGiftBoxCongratulationsBanner", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick1", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick2", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick3", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick4", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick5", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick6", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick7", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick8", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick9", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
    { name: "sfxClick10", type: "common", loop: false, playEvents: [], volume: 1, fadeOutDuration: 0 },
  ],
  soundFiles: [
    //bgm
    { name: "musMainBkg", type: "game", soundType: "ambient", loop: true, playEvents: ["START_MAINGAME_BG_MUSIC"], stopEvents: ["STOP_MAINGAME_BG_MUSIC", "STOP_PLAY_BGM"], volume: 1, fadeOutDuration: 1000 },
    { name: "musFeatureBkg", type: "game", soundType: "ambient", loop: true, playEvents: ["START_FREEGAME_BG_MUSIC"], stopEvents: ["STOP_PLAY_BGM", "STOP_FREESPIN_BG_MUSIC"], volume: 1, fadeOutDuration: 1000 },
    { name: "musFeatureBkgTerm", type: "game", soundType: "ambient", loop: false, playEvents: ["PLAY_FREESPIN_TERM_MUSIC"], volume: 1, fadeOutDuration: 1000 },

    { name: "sfxButtonClick", type: "game", loop: false, playEvents: ["PLAY_GENERIC_BUTTON_SOUND"], volume: 1 },

    //anticipation sounds
    { name: "sfxAnticipation", type: "game", loop: false, playEvents: ["PLAY_ANTICIPATION_SOUND"], stopEvents: ["PLAY_STOP_REEL_SOUND"], volume: 1 },

    //sfx avatar sounds

    { name: "sfxFeatureBell", type: "game", loop: false, playEvents: ["PLAY_SFX_BANNER_APPEAR_SOUND"], volume: 1 },
    { name: "sfxFreeSpinBannerClickStart", type: "game", loop: false, playEvents: ["PLAY_SFX_BANNER_CLICK_COLLECT_SOUND"], volume: 1 },
    { name: "sfxBannerIn", type: "game", loop: false, playEvents: ["PLAY_SFX_BANNER_APPEAR_END_SOUND"], volume: 1 },
    { name: "sfxFreeSpinCounter", type: "game", loop: false, playEvents: ["FREESPINS_UPDATE_COUNT"], volume: 1 },

    { name: "VOFeatureBell", type: "game", loop: false, playEvents: ["SHOW_SCATTER_TRIGGER"], volume: 1 },

    { name: "sfxMultiplierAppear", type: "game", loop: false, playEvents: ["PLAY_MULTIPLIER_APPEAR_SOUND"], volume: 1 },
    { name: "sfxMultiplierFlyingPinata", type: "game", loop: false, playEvents: ["PLAY_MULTIPLIER_FLYING_SOUND"], volume: 1 },
    { name: "sfxMultiplierReachPinata", type: "game", loop: false, playEvents: ["PLAY_MULTIPLIER_REACH_SOUND"], volume: 1 },
    { name: "sfxMultiplierGlowUpShootToBottom", type: "game", loop: false, playEvents: ["PLAY_MULTIPLIER_DROP_SOUND"], volume: 1 },
    { name: "sfxMultiplierReachBottomFromLastSpin", type: "game", loop: false, playEvents: ["PLAY_MULTIPLIER_DROP_REACH_SOUND"], volume: 1 },

    // reel sounds
    // { name: "sfxReelSpin", type: "game", loop: true, playEvents: ["START_SPIN"], stopEvents: ["STOP_REEL_SOUND_COMPLETE", "PLAY_REEL_SNAP_SOUND"], volume: 1, fadeOutDuration: 10 },
    { name: "sfxReelStop1", type: "game", loop: false, playEvents: ["REELSTRIP_SPIN_JERK", "REELSTRIP_FREESPIN_JERK"], matchParam: 0, volume: 1, fadeOutDuration: 1000 },
    { name: "sfxReelStop2", type: "game", loop: false, playEvents: ["REELSTRIP_SPIN_JERK", "REELSTRIP_FREESPIN_JERK"], matchParam: 1, volume: 1, fadeOutDuration: 1000 },
    { name: "sfxReelStop3", type: "game", loop: false, playEvents: ["REELSTRIP_SPIN_JERK", "REELSTRIP_FREESPIN_JERK"], matchParam: 2, volume: 1, fadeOutDuration: 1000 },
    { name: "sfxReelStop4", type: "game", loop: false, playEvents: ["REELSTRIP_SPIN_JERK", "REELSTRIP_FREESPIN_JERK"], matchParam: 3, volume: 1, fadeOutDuration: 1000 },
    { name: "sfxReelStop5", type: "game", loop: false, playEvents: ["REELSTRIP_SPIN_JERK", "REELSTRIP_FREESPIN_JERK"], matchParam: 4, volume: 1, fadeOutDuration: 1000 },
    { name: "sfxReelStopSnap", type: "game", loop: false, playEvents: ["PLAY_REEL_SNAP_SOUND"], volume: 1 },

    { name: "sfxReplacementDrop", type: "game", loop: false, playEvents: ["PLAY_NEW_SYMBOL_DROP_SOUND"], volume: 1 },

    // { name: "sfxCascadeDrop", type: "game", loop: false, playEvents: ["PLAY_FREESPIN_RETRIGGERED_SOUND"], volume: 1 },

    { name: "sfxScatter1", type: "game", loop: false, playEvents: ["PLAY_SCATTER_LAND_SOUND"], matchParam: 0, volume: 1 },
    { name: "sfxScatter2", type: "game", loop: false, playEvents: ["PLAY_SCATTER_LAND_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxScatter3", type: "game", loop: false, playEvents: ["PLAY_SCATTER_LAND_SOUND"], matchParam: 2, volume: 1 },
    { name: "sfxScatter4", type: "game", loop: false, playEvents: ["PLAY_SCATTER_LAND_SOUND"], matchParam: 3, volume: 1 },
    { name: "sfxScatter5", type: "game", loop: false, playEvents: ["PLAY_SCATTER_LAND_SOUND"], matchParam: 4, volume: 1 },

    { name: "sfxSpinButton", type: "game", loop: false, playEvents: ["PLAY_SFX_SPIN_BUTTON_SOUND"], volume: 1 },
    { name: "sfxFreeSpinCounter", type: "game", loop: false, playEvents: ["FREESPINS_UPDATE_COUNT"], volume: 1 },

    // star collection sounds
    { name: "sfxPanelStar1", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_SOUND"], matchParam: 0, volume: 1 },
    { name: "sfxPanelStar2", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxPanelStar3", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_SOUND"], matchParam: 2, volume: 1 },
    { name: "sfxPanelStar4", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_SOUND"], matchParam: 3, volume: 1 },
    { name: "sfxPanelStar5", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_SOUND"], matchParam: 4, volume: 1 },
    { name: "sfxPanelStarsReached", type: "game", loop: false, playEvents: ["PLAY_STAR_SHOOT_COMPLETE_SOUND"], volume: 1 },
    { name: "sfxRespinAnimationV2", type: "game", loop: false, playEvents: ["PLAY_RESPIN_SOUND"], volume: 1 },
    { name: "VOTRespin", type: "game", loop: false, playEvents: ["PLAY_RESPIN_SOUND_TURBO"], volume: 1 },


    // total win sounds
    
    { name: "sfxWinScoreZap", type: "game", loop: false, playEvents: ["PLAY_WIN_MOVING_SOUND"], volume: 1 },
    { name: "sfxTotalWinTabNormal1", type: "game", loop: false, playEvents: ["PLAY_WIN_SOUND"], volume: 1 },
    { name: "sfxTotalWinTabNormal2", type: "game", loop: false, playEvents: ["PLAY_TOTAL_WIN_SOUND"], volume: 1 },
    { name: "sfxTotalWinTabWithCounter", type: "game", loop: false, playEvents: ["PLAY_TOTAL_WIN_COUNTER_SOUND"], volume: 1 },
    { name: "sfxTotalWinTabAfterCelebrations", type: "game", loop: false, playEvents: ["PLAY_TOTAL_WIN_CELBRATION_SOUND"], volume: 1 },

    { name: "sfxVanish", type: "game", loop: false, playEvents: ["PLAY_VANISH_SOUND"], volume: 1 },
    { name: "sfxWoodHittingPinata1", type: "game", loop: false, playEvents: ["PLAY_PINATA_HITTING_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxWoodHittingPinata2", type: "game", loop: false, playEvents: ["PLAY_PINATA_HITTING_SOUND"], matchParam: 2, volume: 1 },
    { name: "VOWoodHitPinataMultiplier1", type: "game", loop: false, playEvents: ["PLAY_PINATA_HITTING_SOUND"], matchParam: 1, volume: 1 },
    { name: "VOWoodHitPinataMultiplier2", type: "game", loop: false, playEvents: ["PLAY_PINATA_HITTING_SOUND"], matchParam: 2, volume: 1 },

    // sfx symbol win sound
    { name: "sfxWinLine1", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND"], matchParam: 0, volume: 1 },
    { name: "sfxWinLine2", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxWinLine3", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND"], matchParam: 2, volume: 1 },

    { name: "VOWinline1", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 0, volume: 1 },
    { name: "VOWinline2", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 1, volume: 1 },
    { name: "VOWinline3", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 2, volume: 1 },
    { name: "VOWinline4", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 3, volume: 1 },
    { name: "VOWinline5", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 4, volume: 1 },
    { name: "VOWinline6", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 5, volume: 1 },
    { name: "VOWinline7", type: "game", loop: false, playEvents: ["PLAY_LINEWIN_SOUND_VO"], matchParam: 6, volume: 1 },

    { name: "sfxRollUp", type: "game", loop: true, playEvents: ["PLAY_ROLL_UP_WIN_SOUND"], stopEvents: ["PLAY_ROLL_UP_TERM_SOUND"], volume: 1 },
    { name: "sfxRollUpTerm", type: "game", loop: false, playEvents: ["PLAY_ROLL_UP_TERM_SOUND"], volume: 1 },

    // clebration sounds
    { name: "sfxCelebration1", type: "game", loop: true, playEvents: ["PLAY_BIGWIN_SOUND"], stopEvents: ["STOP_BIGWIN_SOUND"], matchParam: 0, volume: 1 },
    { name: "sfxCelebration1Intro", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_INTRO_SOUND"], stopEvents: ["Stop_BIGWIN_TERM_SOUND"], matchParam: 0, volume: 1 },
    { name: "sfxCelebration1Term", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_TERM_SOUND"], matchParam: 0, volume: 1 },
    
    { name: "sfxCelebration2", type: "game", loop: true, playEvents: ["PLAY_BIGWIN_SOUND"], stopEvents: ["STOP_BIGWIN_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxCelebration2Intro", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_INTRO_SOUND"], stopEvents: ["Stop_BIGWIN_TERM_SOUND"], matchParam: 1, volume: 1 },
    { name: "sfxCelebration2Term", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_TERM_SOUND"], matchParam: 1, volume: 1 },

    { name: "sfxCelebration3", type: "game", loop: true, playEvents: ["PLAY_BIGWIN_SOUND"], stopEvents: ["STOP_BIGWIN_SOUND"], matchParam: 2, volume: 1 },
    { name: "sfxCelebration3Intro", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_INTRO_SOUND"], stopEvents: ["Stop_BIGWIN_TERM_SOUND"], matchParam: 2, volume: 1 },
    { name: "sfxCelebration3Term", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_TERM_SOUND"], matchParam: 2, volume: 1 },

    { name: "sfxCelebration4", type: "game", loop: true, playEvents: ["PLAY_BIGWIN_SOUND"], stopEvents: ["STOP_BIGWIN_SOUND"], matchParam: 3, volume: 1 },
    { name: "sfxCelebration4Intro", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_INTRO_SOUND"], stopEvents: ["Stop_BIGWIN_TERM_SOUND"], matchParam: 3, volume: 1 },
    { name: "sfxCelebration4Term", type: "game", loop: false, playEvents: ["PLAY_BIGWIN_TERM_SOUND"], matchParam: 3, volume: 1 },

    // common sounds
    { name: "sfxBetUp1", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 1, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp2", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 2, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp3", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 3, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp4", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 4, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp5", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 5, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp6", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 6, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp7", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 7, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp8", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 8, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp9", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 9, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp10", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 10, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp11", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 11, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp12", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 12, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp13", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 13, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp14", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 14, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp15", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 15, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp16", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 16, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp17", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 17, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp18", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 18, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp19", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 19, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp20", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 20, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp21", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 21, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp22", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 22, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp23", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 23, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp24", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 24, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp25", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 25, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp26", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 26, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp27", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 27, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp28", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 28, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp29", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 29, volume: 1, fadeOutDuration: 0 },
    { name: "sfxBetUp30", type: "common", loop: false, playEvents: ["PLAY_BET_SOUND"], matchParam: 30, volume: 1, fadeOutDuration: 0 },

  ]
};
