import { SlotGameApp } from "@core/app/SlotGameApp";
import { GAME_CONFIG } from "@game/config/GameConfig";
import { ASSET_CONFIG } from "@game/config/AssetConfig";
import { STATES_CONFIG } from "@game/config/StatesConfig";
import { SplashView } from "@brand/views/splash/SplashView";
import { SPLASH_CONFIG } from "@game/config/screens/SplashConfig";
import { GameAppScreen } from "@game/views/containers/GameAppView";
import { SLOT_GAME_APP_CONFIG } from "@game/config/screens/SlotGameAppConfig";
import { GAME_SOUND_CONFIG } from "@game/config/SoundLoadConfig";
import { GameSoundManager } from "@game/app/GameSoundManager";
import { StateManager } from "@core/states/StateManagerService";
import { GameProxy } from "@core/models/GameConfigProxy";
import { UIUtil } from "@core/utils/UIUtilService";
import { AssetLoader } from "@core/models/services/AssetLoader";

export class gameApp extends SlotGameApp {
  constructor() {
    super();
    this.init();
  }

  protected async init() {
    await this.setupApp(GAME_CONFIG, ASSET_CONFIG, GAME_SOUND_CONFIG, STATES_CONFIG);
  }

  async initiateApp() {
    await this.initiateCoreApp();
  }

  protected async onSplashDestroyed() {
    await AssetLoader.unloadBundle("SPLASH");
    UIUtil.cleanUpGPU();
    // await Assets.unloadBundle(this.splashComp.assetBundles);
    this.splashComp = null;
    setTimeout(() => {
      StateManager.initiate();
    }, 200);
  }
  async createSplash() {
    const gsManager = new GameSoundManager(GAME_SOUND_CONFIG);
    this.splashComp = new SplashView(SPLASH_CONFIG);
    this.appContainer.addChildAt(this.splashComp, 0);
  }
  async createView() {
    this.gameAppScreen = new GameAppScreen(SLOT_GAME_APP_CONFIG);
    this.appContainer.addChild(this.gameAppScreen, this.splashComp);
  }
}
