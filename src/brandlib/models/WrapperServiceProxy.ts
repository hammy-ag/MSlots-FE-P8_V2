import { SlotEvents } from '@core/events/SlotEvents';
import { AbstractProxy } from '@core/models/AbstractProxy';
import { GameProxy } from '@core/models/GameConfigProxy';
import { appModel } from '@core/models/services/AppModelService';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { SoundFactory } from '@core/sound/SoundServiceProxy';

class WrapperServiceProxy extends AbstractProxy {
  get playerData(): any {
    return this._playerData;
  }

  set playerData(value: any) {
    this._playerData = value;
  }
  private _playerData!: any;

  public readURLParams(ref: any): void {
    this.facade = ref;
    this.registerProxy(ref);
    this.playerData = {};

    const result: string[] = window.location.href.substring(0).split('#')[0].split('?');

    if (result[1]) {
      const params: string[] = result[1].split('&');
      const len: number = params.length;
      if (len > 0) {
        for (let i = 0; i < len; i++) {
          const values: string[] = params[i].split('=');
          if (values[0].length > 0) {
            this.playerData[values[0]] = typeof values[1] === 'undefined' ? '' : values[1];
          }
        }
      }
    }
    if (result[0]) {
      var params = result[0].split("/");
      var len = params.length;
      // please add gamename alias here for replay in params[3] for local game play
      this.playerData["gamealias"] = params[3];
      if (this.playerData["gamealias"]) {
        GameProxy.config.gameIdReplay = this.playerData["gamealias"];
      }
    }
    // this.playerData["gamealias"] = "aztecempire"
    if (this.playerData.roundId) {
      // ==============================================
      // 1. SUPPRESS ALL CONSOLE LOGS for REPLAY MODE
      // ==============================================
      (function () {
        const noop = function () { };
        const consoleRef = window.console;
        consoleRef.log = noop;
        consoleRef.warn = noop;
        consoleRef.error = noop;
        consoleRef.info = noop;
        consoleRef.debug = noop;
        consoleRef.trace = noop;
        consoleRef.group = noop;
        consoleRef.groupEnd = noop;
        consoleRef.clear = noop;
      })();

      // ==================================================
      // 2. SUPPRESS ALL RUNTIME JS ERRORS for REPLAY MODE
      // ==================================================
      window.onerror = function () {
        return true; // fully suppress
      };

      window.addEventListener(
        "error",
        function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        },
        true
      );

      // ===================================================
      // 3. SUPPRESS ALL PROMISE REJECTIONS for REPLAY MODE
      // ===================================================
      window.onunhandledrejection = function () {
        return true;
      };

      window.addEventListener(
        "unhandledrejection",
        function (e) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        },
        true
      );
    }

    if (this.playerData.language != undefined) {
      this.playerData.language = this.playerData.language.toLowerCase();
    }
    if (this.playerData.playerId == undefined) {
      this.playerData.playerId = Math.round(Math.random() * 10000000);
    }
    if (this.playerData.token == undefined) {
      this.playerData.token = '61d44c3121cb4f524f4daecf';
    }

    this.playerData.currency = this.playerData.currency ? this.playerData.currency.toUpperCase() : 'GBP';
    this.playerData.language = this.playerData.language ? this.playerData.language.toLowerCase() : 'en';
    this.playerData.newToken = this.playerData.token + "#@#" + this.uuidv4();
    /*window.gameExtension = (data: any) => {
      this.onWrapperMessage(data);
    };*/
  }
  uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0,
        v = c == 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  public getPlayerId(): string {
    return this.playerData.playerId;
  }
  public getBEToken(): string {
    return this.playerData.newToken;
  }

  //communication msg from wrapper
  public onWrapperMessage(data: any): void {
    //console.log('WRAPPER MESSAGE ==', data.type);
    switch (data.type) {
      default:
        break;
    }
  }

  // util methods
  protected postDataToWrapper(data: any): void {
    // console.log('POST TO WRAPPER == ', data);
    window.parent.postMessage(data, '*');
  }

  // messages to wrapper
  public notifyLoadingStart(): void { }
  public sendCanvasReady(): void { }

  public getPlayerData(): any {
    return this.playerData;
  }

  public navigateToHome(): void {
    const homeUrl = appModel.getHomeURL();
    if (homeUrl) {
      document.location.href = homeUrl;
    }
  }

  public readLocalStorage() {
    GameProxy.config.splashState = true;
    GameProxy.config.tutorialState = true;
    let str = appModel.externalPlayerId + "_localStorage";
    let objstr = localStorage.getItem(str);
    let obj;
    if (objstr != undefined) {
      obj = JSON.parse(objstr);
      GameProxy.config.tutorialState = obj.tutorialState;
      GameProxy.config.splashState = obj.splashState;
      GameProxy.config.fxSoundState = obj.fxSoundState;
      GameProxy.config.ambientSoundState = obj.ambientSoundState;
    } else {
      obj = {};
      obj.splashState = true;
      obj.fxSoundState = true;
      obj.ambientSoundState = true;
      obj.tutorialState = true;
      GameProxy.config.splashState = obj.splashState;
      GameProxy.config.fxSoundState = obj.fxSoundState;
      GameProxy.config.ambientSoundState = obj.ambientSoundState;

      localStorage.setItem(str, JSON.stringify(obj));
    }
    SoundFactory.ambientState = GameProxy.config.ambientSoundState;
    SoundFactory.sfxState = GameProxy.config.fxSoundState;
  }
  public setAmbientState(flag) {
    let str = appModel.externalPlayerId + "_localStorage";
    let objstr = localStorage.getItem(str);
    let obj = JSON.parse(objstr);
    obj.ambientSoundState = flag;
    localStorage.setItem(str, JSON.stringify(obj));
    GameProxy.config.ambientSoundState = obj.ambientSoundState;
    EventHandler.dispatchEvent(SlotEvents.LOCALDATA_STATE_CHANGE);
  }
  public setFXState(flag) {
    let str = appModel.externalPlayerId + "_localStorage";
    let objstr = localStorage.getItem(str);
    let obj = JSON.parse(objstr);
    obj.fxSoundState = flag;
    localStorage.setItem(str, JSON.stringify(obj));
    GameProxy.config.fxSoundState = obj.fxSoundState;
    EventHandler.dispatchEvent(SlotEvents.LOCALDATA_STATE_CHANGE);
  }
  public setTutorialState(flag: boolean) {
    let str = appModel.externalPlayerId + "_localStorage";
    let objstr = localStorage.getItem(str);
    let obj = JSON.parse(objstr);
    obj.tutorialState = flag;
    localStorage.setItem(str, JSON.stringify(obj));
    GameProxy.config.tutorialState = obj.tutorialState;
    EventHandler.dispatchEvent(SlotEvents.LOCALDATA_STATE_CHANGE);
  }

  public setBetValue(betPos: number): void {
    try {
      const gameId = GameProxy.config.gameId;
      const currentBetValue = appModel.gameInfo.betsArray[betPos];
      localStorage.setItem(gameId + "_savedBet", currentBetValue.toString());
    } catch (e) {
      console.warn("Microslots: LocalStorage save failed for bet.", e);
    }
  }

  public getBetValue(): number {
    try {
      const gameId = GameProxy.config.gameId;
      const savedBet = localStorage.getItem(gameId + "_savedBet");
      if (savedBet !== null) {
        const betIndex = appModel.gameInfo.betsArray.indexOf(Number(savedBet));
        if (betIndex !== -1) {
          return betIndex;
        }
      }
    } catch (e) {
      console.warn("Microslots: LocalStorage read failed for bet.", e);
    }
  }

}

export const WrapperProxy = new WrapperServiceProxy();
