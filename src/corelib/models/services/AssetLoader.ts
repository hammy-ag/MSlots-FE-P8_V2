import '@pixi/gif';
import { DeviceProxy } from '@core/models/DeviceConfigProxy';
import { Assets } from 'pixi.js';
import { GameProxy } from '@core/models/GameConfigProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { AppEvents } from '@core/events/AppEvents';
import { SoundFactory } from '@core/sound/SoundServiceProxy';
import { LOAD_CONSTANTS } from '@core/models/LoadConstants';
import { appModel } from './AppModelService';

// Injected at build time (see vite.config.js `define`). Unique per production
// build; falls back to 'dev' when running the dev server.
declare const __BUILD_VERSION__: string;
// coreVersion (from commonConfig.json) injected at build time to cache-bust config fetches.
declare const __CORE_VERSION__: string;
class AssetLoaderClass {
  private commonFontPath: string;
  private soundConfig: any;
  get bundles(): any[] {
    return this._bundles;
  }

  set bundles(value: any[]) {
    this._bundles = value;
  }
  private spritePath: string = '';
  private fontPath: string = '';
  private spinePath: string = '';
  private spineCommonPath: string = '';
  private contentPath: string = '';
  private envPath: string = '';
  private assetsManifest: any;
  private loadedBundles: string[] = [];
  private soundPath: string;
  private commonSoundPath: string;
  private bmpFontPath: string;
  private assetConfig: any;
  private sidePanelAliases: Set<string> = new Set();
  private commonPath: string;
  private commonContentPath: string;
  private gameContentPath: string;
  private gameSettingPath: string;
  private _bundles: any[];

  constructor() {
    // No need to call createPaths here; it's done in initAssets
  }

  public createPaths() {
    // Get S3 base URL from config or fall back to local
    const assetBaseUrl = this.getAssetBasePath();
    const commonPath = import.meta.env.PROD ? '../common_v2/' : 'assets/';
    this.envPath = commonPath + 'env/';
    this.spritePath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/images/' + DeviceProxy.config.assetResolution + '/';
    // this.spritePath = 'assets/gameassets/images/' + DeviceProxy.config.assetResolution + '/';
    this.fontPath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/fonts/' + appModel.language + '/';
    // this.fontPath = 'assets/gameassets/fonts/' + 'en' + '/';
    this.commonFontPath = assetBaseUrl + 'common/fonts' + '/';
    this.bmpFontPath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/fonts/' + 'bmp' + '/';
    this.spinePath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/spines/@1x/';
    // this.bmpFontPath = 'assets/fonts/' + 'bmp' + '/';
    // this.spinePath = 'assets/gameassets/spines/@1x/';

    // this.spineCommonPath = 'assets/common/spines_v2/@1x/';
    this.spineCommonPath = assetBaseUrl + 'common/spines_v2/' + DeviceProxy.config.commonAssetResolution + '/';
    this.commonPath = assetBaseUrl + 'common/images/' + DeviceProxy.config.assetResolution + '/';
    this.contentPath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/locale/' + appModel.language + '/';
    this.commonContentPath = commonPath + 'locale/' + appModel.language + '/';
    this.soundPath = assetBaseUrl + GameProxy.config.gameId + '/gameassets/sounds/';
    // this.soundPath = 'assets/gameassets/sounds/';
    this.commonSoundPath = assetBaseUrl + 'common/sounds/';
    this.gameContentPath = 'gameassets/locale/' + appModel.language + '/';
    this.gameSettingPath = 'gameassets/config/';

    this.loadedBundles = [];
  }
  private getAssetBasePath(): string {
    // Try to get from GameProxy config first (loaded from envConfig)
    if (GameProxy.config?.assetBasePath) {
      return GameProxy.config.assetBasePath;
    }

    // Fallback to local assets for development
    return 'assets/';
  }
  public async initAssets(config: any, soundConfig: any) {
    this.assetConfig = config;
    this.soundConfig = soundConfig;
    this.bundles = config;
    this.createPaths();
    this.assetsManifest = this.createAssetsManifest();
    const BUILD_VERSION = typeof GameProxy?.config?.gameVersion !== undefined ? GameProxy?.config?.gameVersion : 'dev';

    // `defaultSearchParams` appends ?v=<build version> to every asset URL Pixi
    // resolves (sprites, spines + their atlas textures, fonts, sounds, json),
    // so a redeploy invalidates the browser/CDN cache for changed assets.
    await Assets.init({ manifest: this.assetsManifest, defaultSearchParams: `v=${BUILD_VERSION}` });
  }

  public async loadPreloader() {
    await this.loadBundles('PRELOADER');
  }

  public async loadSplash() {
    await this.loadBundles('COMMON');
    await this.loadBundles('SPLASH');
  }

  // Drop assets flagged SIDEPANEL from every bundle when the side bar is not enabled
  private excludeSidePanelAssets() {
    if (appModel.isSideBarEnabled() || this.sidePanelAliases.size === 0) return;
    this.assetsManifest.bundles.forEach((bundle: any) => {
      const filtered = bundle.assets.filter((asset: any) => !this.sidePanelAliases.has(asset.alias));
      if (filtered.length !== bundle.assets.length) {
        bundle.assets = filtered;
        Assets.addBundle(bundle.name, filtered);
      }
    });
  }

  public async loadPrimary() {
    this.excludeSidePanelAssets();
    await this.loadBundles('PRIMARY');
  }
  public async loadPromoFS() {
    await this.loadBundles('PROMOFS');
  }
  public async loadSecondary() {
    const allBundles = this.assetsManifest.bundles.map((item: any) => item.name);
    await this.loadBundles('SECONDARY');
  }
  public async loadFeatures() {
    let allBundles = this.assetsManifest.bundles.map((item: any) => item.name);
    if (!appModel.isPromoFSAvailable) {
      allBundles = allBundles.filter((name: string) => name !== 'PROMOFS');
    }
    await Assets.backgroundLoadBundle(allBundles);
  }

  public async loadBundle(bundle: string) {
    await this.loadBundles(bundle);
  }

  public async reloadLocaleContent(language?: string) {
    const lang = (language || appModel.language || 'en').toLowerCase();
    const assetBaseUrl = this.getAssetBasePath();
    const commonPath = import.meta.env.PROD ? '../common_v2/' : 'assets/';
    this.gameContentPath = 'gameassets/locale/' + lang + '/';
    const enGameContentPath = 'gameassets/locale/en/';
    const localeAssets = [
      {
        alias: 'gameContent.json',
        src: `${this.gameContentPath}gameContent.json`,
        fallback: `${enGameContentPath}gameContent.json`,
      },
      {
        alias: 'TextConfig.json',
        src: `${this.gameContentPath}TextConfig.json`,
        fallback: `${enGameContentPath}TextConfig.json`,
      },
      {
        alias: 'commonContent.json',
        src: `${commonPath}locale/${lang}/commonContent.json`,
        fallback: `${commonPath}locale/en/commonContent.json`,
      },
      {
        alias: 'commonTextConfig.json',
        src: `${commonPath}locale/${lang}/commonTextConfig.json`,
        fallback: `${commonPath}locale/en/commonTextConfig.json`,
      },
    ];
    const localeData: Record<string, any> = {};
    for (const asset of localeAssets) {
      try {
        localeData[asset.alias] = await Assets.load(asset.src);
      } catch (err) {
        // Locale folder for this language not present – fall back to 'en'.
        console.warn(`[AssetLoader] Failed to load ${asset.src}, falling back to en`, err);
        if (asset.fallback && asset.fallback !== asset.src) {
          try {
            localeData[asset.alias] = await Assets.load(asset.fallback);
          } catch (fallbackErr) {
            console.warn(`[AssetLoader] Fallback ${asset.fallback} also failed`, fallbackErr);
            localeData[asset.alias] = undefined;
          }
        } else {
          localeData[asset.alias] = undefined;
        }
      }
    }
    return localeData;
  }

  private createAssetsManifest() {
    const manifest: any = { bundles: [] };
    const pathMap = this.createPathMap();
    const len = this.assetConfig.length;
    if (len > 0) {
      for (let i = 0; i < len; i++) {
        const data: any = { name: this.assetConfig[i].NAME, assets: [] };
        if (this.assetConfig[i]?.assets?.length > 0) {
          this.assetConfig[i].assets.forEach((item: any) => {
            const aliasStart = data.assets.length;
            const { TYPE, NAME, ASSETTYPE, file, TEXTURES, spineImageType } = item;
            if (ASSETTYPE === 'svg' || ASSETTYPE === 'png' || ASSETTYPE === 'jpg' || ASSETTYPE == 'gif' || ASSETTYPE === 'webp') {
              if (TYPE == 'common') {
                data.assets.push({ alias: NAME, src: [this.commonPath + NAME + '.' + ASSETTYPE] });
              } else {
                data.assets.push({ alias: NAME, src: [this.spritePath + NAME + '.' + ASSETTYPE] });
              }
            } else if (ASSETTYPE === 'spine') {
              // Load spine JSON data
              const spinPath = TYPE == 'commonAssets' ? this.spineCommonPath : this.spinePath;
              const texExt = spineImageType ? '.' + spineImageType : '.png';
              data.assets.push({
                alias: NAME + 'Data',
                src: spinPath + NAME + '.json',
              });

              // Load single atlas file
              data.assets.push({
                alias: NAME + 'Atlas',
                src: spinPath + NAME + '.atlas',
              });
              // Handle multiple texture images
              if (TEXTURES && Array.isArray(TEXTURES) && TEXTURES.length > 1) {
                // Load multiple texture files with dynamic extension
                TEXTURES.forEach((textureIndex: string) => {
                  data.assets.push({
                    alias: textureIndex,
                    src: spinPath + textureIndex + texExt,
                  });
                });
              } else {
                // Single texture file with dynamic extension
                data.assets.push({
                  alias: NAME + 'Texture',
                  src: spinPath + NAME + texExt,
                });
              }
            } else {
              const { MOBILENAME, mFile } = item;
              let assetSrc = this.getAssetPath(TYPE, NAME, ASSETTYPE, file, pathMap);
              if (DeviceProxy.config.isDevice && MOBILENAME) {
                assetSrc = this.getAssetPath(TYPE, MOBILENAME, ASSETTYPE, mFile, pathMap);
              }
              data.assets.push({
                alias: NAME,
                src: Array.isArray(assetSrc) ? assetSrc : [assetSrc],
              });
              if (item.ASSETTYPE === 'font') {
                this.loadFont(NAME, assetSrc);
              }
            }
            if (item.SIDEPANEL) {
              data.assets.slice(aliasStart).forEach((asset: any) => this.sidePanelAliases.add(asset.alias));
            }
          });
          manifest.bundles.push(data);
        }
      }
    }
    return manifest;
  }

  private createPathMap() {
    const assetBaseUrl = this.getAssetBasePath();
    return {
      commonConfig: (name: string) => `${this.envPath}${name}?v=${__CORE_VERSION__}`,
      content: (name: string) => `${this.contentPath}${name}`,
      gamecontent: (name: string) => `${this.gameContentPath}${name}`,
      gameTextConfig: (name: string) => `${this.gameContentPath}${name}`,
      settingsConfig: (name: string) => `${this.gameSettingPath}${name}`,
      commoncontent: (name: string) => `${this.commonContentPath}${name}`,
      commonTextConfig: (name: string) => `${this.commonContentPath}${name}`,
      common: (name: string, assetType: string) => {
        const assetPaths: Record<string, string> = {
          spine: `assets/spines/${DeviceProxy.config.assetResolution}/${name}.json`,
          atlas: `assets/spines/${DeviceProxy.config.assetResolution}/${name}.atlas`,
          sprite: `assets/images/${DeviceProxy.config.assetResolution}/${name}.json`,
          sound: `assets/sounds/${name}`,
          font: `${this.commonFontPath}${name}`,
          bmpfont: `assets/fonts/bmp/}`, // Handle fonts in the common path
        };
        return assetPaths[assetType] || `assets/${name}`; // Default path
      },
      commonAssets: (name: string, assetType: string) => {
        const assetPaths: Record<string, string> = {
          atlas: `${assetBaseUrl}common/spines/${DeviceProxy.config.assetResolution}/${name}.atlas`,
          sprite: `${assetBaseUrl}common/images/${DeviceProxy.config.assetResolution}/${name}.json`,
          sound: `assets/common/sounds/${name}`,
          font: `${assetBaseUrl}common/fonts/${name}`,
          bmpfont: `assets/common/fonts/bmp/${name}`, // Handle fonts in the common path
        };
        return assetPaths[assetType] || `assets/${name}`; // Default path
      },
      game: (name: string, assetType: string) => {
        const assetPaths: Record<string, string> = {
          spine: `${this.spinePath}${name}.json`,
          atlas: `${this.spinePath}${name}.atlas`,
          sprite: `${this.spritePath}${name}.json`,
          sound: `canvas/assets/sounds/${name}`,
          font: `${this.fontPath}${name}`, // Handle fonts in the game path
          bmpfont: `${this.bmpFontPath}${name}`, // Handle fonts in the game path
        };
        return assetPaths[assetType] || `${this.spritePath}${name}`; // Default to sprite path
      },
    };
  }

  private getAssetPath(
    TYPE: string,
    NAME: string,
    ASSETTYPE: string | undefined,
    file: any,
    pathMap: Record<string, any>,
  ) {
    const getPath = pathMap[TYPE] || ((name: string) => `${this.spritePath}${name}`);

    // Handle sequence (multiple sprite sheets) with varying number based on resolution
    if (ASSETTYPE === 'sequence') {
      const resolution = DeviceProxy.config.assetResolution;
      const numSheets = resolution === '@1x' ? file[0] : file[1];
      return Array.from({ length: numSheets }, (_, i) => getPath(`${NAME}${i}.json`, ASSETTYPE));
    }

    return getPath(NAME, ASSETTYPE);
  }

  private loadBMPFont(fontName: string, fontUrl: string) {
    const font = new FontFace(fontName, `url("${fontUrl}")`);
    font
      .load()
      .then((loadedFont) => {
        document.fonts.add(loadedFont);
        //console.log(`Font ${fontName} loaded successfully`);
      })
      .catch((error) => {
        console.error(`Error loading font ${fontName}:`, error);
      });
  }

  private loadFont(fontName: string, fontUrl: string) {
    const font = new FontFace(fontName, `url("${fontUrl}")`);
    font
      .load()
      .then((loadedFont) => {
        document.fonts.add(loadedFont);
        //console.log(`Font ${fontName} loaded successfully`);
      })
      .catch((error) => {
        console.error(`Error loading font ${fontName}:`, error);
      });
  }
  private async loadBundles(bundles: string | string[]) {
    if (typeof bundles === 'string') bundles = [bundles];
    for (const bundle of bundles) {
      if (!this.checkBundleExists(bundle)) {
        //throw new Error(`[Assets] Invalid bundle: ${bundle}`);
      }
    }

    // Filter out bundles that have already been loaded
    const loadList = bundles.filter((bundle) => !this.loadedBundles.includes(bundle));

    if (!loadList.length) return; // No new bundles to load

    try {
      await Assets.loadBundle(loadList, this.onLoadProgress.bind(this, loadList));

      // Check if 'SPLASH' bundle is part of the loaded list
      if (loadList.includes(LOAD_CONSTANTS.SPLASH)) {
        // Dispatch event when splash assets are loaded
        EventHandler.dispatchEvent(AppEvents.SPLASH_ASSETS_LOADED);
      } else if (loadList.includes(LOAD_CONSTANTS.PRIMARY)) {
        // Dispatch event when primary assets are loaded
        EventHandler.dispatchEvent(AppEvents.PRIMARY_ASSETS_LOADED);
      } else if (loadList.includes(LOAD_CONSTANTS.SECONDARY)) {
        GameProxy.config.secondaryAssetsLoaded = true;
        EventHandler.dispatchEvent(AppEvents.SECONDARY_ASSETS_LOADED);
      }
      EventHandler.dispatchEvent(AppEvents.ASSETS_LOADED, loadList[0]);
      this.loadedBundles.push(...loadList); // Append loaded bundles to the list
    } catch (error) {
      // A failed asset (e.g. network switched mid-load) rejects the whole
      // bundle. Don't mark it loaded and signal the app so it can show the
      // network-error popup instead of entering the game with missing assets.
      console.error('Error loading bundles:', error);
      EventHandler.dispatchEvent(AppEvents.ASSET_LOAD_ERROR, loadList);
    }
  }

  private async onLoadProgress(loadList: string[], data: number) {
    const name = loadList[0].toLowerCase();
    let progress: number;
    // The preloader bar is only visible during COMMON + SPLASH (it is removed
    // before PRIMARY loads), so these two phases must fill the bar 0 -> 100%.
    // COMMON leads in to 30%, SPLASH completes the remaining 30 -> 100%.
    if (name.includes('common')) {
      progress = Math.round(data * 30);
    } else if (name.includes('splash')) {
      progress = 30 + Math.round(data * 70);
    } else {
      // Untracked phases (PRELOADER / PRIMARY / SECONDARY) — bar not visible.
      return;
    }
    EventHandler.dispatchEvent(AppEvents.LOAD_PROGRESS, progress);
  }

  private checkBundleExists(bundle: string) {
    return this.assetsManifest.bundles.some((b: any) => b.name === bundle);
  }

  async loadSounds() {
    await SoundFactory.loadSounds(this.soundConfig.soundFiles, this.soundPath, this.commonSoundPath, 'GAME');
  }
  async loadPFSSounds() {
    await SoundFactory.loadSounds(this.soundConfig.pfsSoundFile, this.soundPath, this.commonSoundPath, 'PROMO');
  }

  public async unloadAsset(assetName: string) {
    if (Assets.cache.has(assetName)) {
      await Assets.unload(assetName);
    }
  }
  public async unloadBundle(bundle: string) {
    await Assets.unloadBundle(bundle);
  }
}

export const AssetLoader = new AssetLoaderClass();
