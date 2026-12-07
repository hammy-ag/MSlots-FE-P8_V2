import { Howl, Howler } from 'howler';
import { appModel } from '@core/models/services/AppModelService';
import { GameProxy } from '@core/models/GameConfigProxy';
import { EventHandler } from '@core/pixiwrapper/EventHandlerService';
import { AppEvents } from '@core/events/AppEvents';
import { Util } from '@core/utils/UtilService';

class SoundServiceProxy {
  protected isSoundPresent: boolean;
  protected isFxSoundOn: boolean;
  protected isAmbientSoundOn: boolean;
  protected soundLibrary: any;
  protected ambientSounds: Array<any>;
  protected sfxSounds: Array<any>;
  protected totalFiles = 0;
  protected loadingIndex: number;
  protected _ambientPlaying: any;
  private soundFiles: any;
  private _lastAmbientSoundName: any;
   private _pendingAmbient: any = null;
  private _gestureWatched = false;
  private _userGestured = false;

  constructor() {
    this.soundLibrary = {};
    this.isSoundPresent = false;
    this.isFxSoundOn = true;
    this.isAmbientSoundOn = true;
    this.ambientSounds = [];
    this.sfxSounds = [];
    // Installed up front so a click made before the first sound is not missed.
    this.watchFirstGesture();
  }

  public get soundState(): boolean {
    return this.isFxSoundOn;
  }

  public get sfxState(): boolean {
    return this.isFxSoundOn;
  }
  public set sfxState(flag: boolean) {
    this.isFxSoundOn = flag;
    let len = this.sfxSounds.length;
    if (len > 0) {
      for (let k = 0; k < len; k++) {
        this.sfxSounds[k].mute(flag ? false : true);
      }
    }
  }
  public get ambientState(): boolean {
    return this.isAmbientSoundOn;
  }
  public set ambientState(flag: boolean) {
    this.isAmbientSoundOn = flag;
    let len = this.ambientSounds.length;
    if (len > 0) {
      for (let k = 0; k < len; k++) {
        this.ambientSounds[k].mute(flag ? false : true);
      }
    }
  }

  public async loadSounds(list: any, gamePath: string, commonPath: string, type = 'GAME') {
    // EventHandler.dispatchEvent(AppEvents.SOUNDS_LOADING_COMPLETE);
    this.loadingIndex = 0;
    const soundPathMP3: string = gamePath + 'mp3/';
    const soundPathOGG: string = gamePath + 'ogg/';
    const soundCommonPathMP3 = commonPath + "mp3/";
    const soundCommonPathOGG = commonPath + "ogg/";
    this.totalFiles = list?.length;
    this.soundFiles = list;
    let file1: string, file2: string;
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const refObj: any = this;
    if (this.totalFiles > 0) {
      let langstring = '';

      for (let k = 0; k < this.totalFiles; k++) {
        langstring = '';
        if (list[k].langEnagled) {
          langstring = appModel.language;
        }
        if (list[k].type === "common") {
          file1 = soundCommonPathMP3 + list[k].name + langstring + '.mp3' + '?version=' +
            // GameProxy.config.buildVersion +
            // '_' +
            GameProxy.config.gameVersion;
          file2 = soundCommonPathOGG + list[k].name + langstring + '.ogg' + '?version=' +
            // GameProxy.config.buildVersion +
            // '_' +
            GameProxy.config.gameVersion;
        } else {
          file1 =
            soundPathMP3 +
            list[k].name +
            langstring +
            '.mp3' +
            '?version=' +
            // GameProxy.config.buildVersion +
            // '_' +
            GameProxy.config.gameVersion;
          file2 =
            soundPathOGG +
            list[k].name +
            langstring +
            '.ogg' +
            '?version=' +
            // GameProxy.config.buildVersion +
            // '_' +
            GameProxy.config.gameVersion;

        }

        this.soundLibrary[list[k].name] = new Howl({
          src: [file2, file1],
          autoplay: false,
          onload: function (obj: any) {
            refObj.handleSoundsLoaded(type);
          },
          onloaderror: function (id: number, msg: string) {
            refObj.handleSoundsLoaded(type);
          },
        });
        if (list[k].soundType == 'ambient') {
          this.ambientSounds.push(this.soundLibrary[list[k].name]);
        } else {
          this.sfxSounds.push(this.soundLibrary[list[k].name]);
        }
      }
    } else {
      EventHandler.dispatchEvent(AppEvents.SOUNDS_LOADING_COMPLETE);
    }
  }

  protected handleSoundsLoaded(type: string): void {
    const loaded = Math.round(((this.loadingIndex + 1) / this.totalFiles) * 100);
    const progress = 80 + Math.round(loaded * 0.2);
    EventHandler.dispatchEvent(AppEvents.LOAD_PROGRESS, progress);
    if (this.loadingIndex >= this.totalFiles - 1) {
      this.isSoundPresent = true;
      this.onSoundLoadComplete(type);
    } else {
      this.loadingIndex++;
    }
  }
  onSoundLoadComplete(type) {
    switch (type) {
      case 'GAME':
        EventHandler.dispatchEvent(AppEvents.SOUNDS_LOADING_COMPLETE);
        break;
      case 'PROMO':
        EventHandler.dispatchEvent(AppEvents.PROMO_SOUNDS_LOADING_COMPLETE);
        break;
      default:
        break
    }
  }
  public playSound(sObj: any): void {
    //console.log('PLAY SOUND == ', sObj);
    if (!sObj) {
      return;
    }
    if (!this.isSoundPresent) {
      return;
    }

    // console.log('PLAY SOUND == ', sObj.name, sObj.loop);

    const instance = this.soundLibrary[sObj.name];
    if (instance) {
      // Replay has no prior user gesture, so the browser keeps the AudioContext locked and Howler
      // queues every play() until the first touch, then fires them all at once. Drop sfx played
      // before the first gesture so sound continues from the touch point; ambient is deferred.
      if (appModel.isReplayLaunch && !this._userGestured) {
        const howler = Howler as any;
        if (howler.ctx?.state === 'running' && howler.state === 'running') {
          // Already unlocked (e.g. earlier click or page activation): nothing to wait for.
          this.releaseGate([], () => undefined);
        } else {
          if (sObj.type == 'ambient') {
            this._pendingAmbient = sObj;
          }
          return instance;
        }
      }
      if (sObj.type == 'ambient') {
        if (this._ambientPlaying == instance) {
          return instance;
        }
      }
      if (sObj.type == 'ambient' && this._ambientPlaying) {
        this._ambientPlaying.stop();
      }
      if (sObj.type == 'ambient') {
        this._ambientPlaying = instance;
        if (sObj.resumePreviousSound) {
          this._lastAmbientSoundName = sObj.name;
        }
      }
      if (instance.playing() && !sObj.dontStopInstances) {
        instance.stop();
      }
      instance.volume(Util.getDefaultValue(sObj.volume, 1));
      instance.loop(Util.getDefaultValue(sObj.loop, false));
      const duration = sObj.fadeInDuration ? sObj.fadeInDuration : 0;

      const soundId = instance.play();
      instance.fade(0, sObj.volume, duration, soundId);
      //console.log(soundId, sObj.name, sObj.volume, duration);
    }

    return instance;
  }
  // Gated on a real user gesture rather than AudioContext.state: Howler auto-suspends the context
  // after silence and only a play() call resumes it, so a state check would drop sounds forever.
  // Touch "pointerdown" is not a user activation (resume() would be rejected), so it is not used.
  protected watchFirstGesture(): void {
    if (this._gestureWatched) {
      return;
    }
    this._gestureWatched = true;
    const events = ['touchend', 'mousedown', 'click', 'keydown'];
    const onGesture = () => {
      const howler = Howler as any;
      const ctx = howler.ctx;
      if (!ctx || typeof ctx.resume !== 'function') {
        this.releaseGate(events, onGesture);
        return;
      }
      // Howler's own resume is registered first: it flips Howler.state to 'running', which play()
      // checks before it stops queueing play/stop/fade calls (a queued stop cuts sound after ms).
      howler._autoResume?.();
      ctx.resume().then(
        () => {
          if (ctx.state === 'running') {
            howler.state = 'running';
            this.releaseGate(events, onGesture);
          }
        },
        () => undefined,
      );
    };
    events.forEach((e) => document.addEventListener(e, onGesture, true));
  }

  protected releaseGate(events: string[], handler: () => void): void {
    events.forEach((e) => document.removeEventListener(e, handler, true));
    this._userGestured = true;
    // Keep the context running through silent stretches so it is not suspended again.
    if (appModel.isReplayLaunch) {
      (Howler as any).autoSuspend = false;
    }
    const pending = this._pendingAmbient;
    this._pendingAmbient = null;
    if (pending) {
      this.playSound(pending);
    }
  }

  public stopSound(sObj: any): void {
    if (!sObj) {
      return;
    }
    if (!this.isSoundPresent) {
      return;
    }
    if (this._pendingAmbient === sObj) {
      this._pendingAmbient = null;
    }
    // console.log('stop sound == ', sObj.name);
    const instance = this.soundLibrary[sObj.name];
    if (instance.playing()) {
      instance.stop();
    }
  }
  public resumeAmbientSound() {
    this.playSound(this.getSoundProps(this._lastAmbientSoundName));
  }
  protected getSoundProps(name: string): any {
    const len = this.soundFiles.length;
    let obj;
    for (let k = 0; k < len; k++) {
      if (this.soundFiles[k].name === name) {
        obj = this.soundFiles[k];
        break;
      }
    }
    return obj;
  }
  public muteAllSounds(): void {
    // console.log(' MUTE 🔕');
    Howler.mute(true);
  }

  public unmuteAllSounds(fromFocusOff = false): void {
    // console.log(' UNMUTE 🔔');
    Howler.mute(false);
  }
}

export const SoundFactory = new SoundServiceProxy();
