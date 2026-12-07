import { GameProxy } from "@core/models/GameConfigProxy";
import { Util } from "@core/utils/UtilService";
import { WrapperProxy } from "@brand/models/WrapperServiceProxy";
import { CONSTANTS } from "@core/utils/CONSTANTS";
import { i, k } from "vite/dist/node/types.d-aGj9QkWt";
import { settings } from "@pixi/core";
interface IWildConvertPosition {
  position?: number[];
  prevSymbol: string;
  symbol?: string;
  convertTo: string;
  positions?: number[];
}
class AppModelService {
  replayData: any;
  replayReelView: any;
  replayIndex: number;
  replayBetAmount: number;
  replayBetType: any;
  betValue: any;
  storeFullResponse: any;
  _spinResponseRecieved: boolean;
  externalPlayerId: any;
  changeCoinCashMode: any;
  get spinResponseRecieved(): boolean {
    return this._spinResponseRecieved;
  }
  set spinResponseRecieved(value: boolean) {
    this._spinResponseRecieved = value;
  }
  get quickStop(): boolean {
    return this._quickStop;
  }
  set quickStop(value: boolean) {
    this._quickStop = value;
  }
  get featureAssetsLoaded(): boolean {
    return this._featureAssetsLoaded;
  }

  set featureAssetsLoaded(value: boolean) {
    this._featureAssetsLoaded = value;
  }
  get secondaryAssetsLoaded(): boolean {
    return this._secondaryAssetsLoaded;
  }

  set secondaryAssetsLoaded(value: boolean) {
    this._secondaryAssetsLoaded = value;
  }
  get isErrorOccurred(): boolean {
    return this._isErrorOccurred;
  }

  set isErrorOccurred(value: boolean) {
    this._isErrorOccurred = value;
  }
  private _lightningSpinSession: boolean;
  private _isErrorOccurred: boolean;
  get lightningSpinObj(): any {
    return this._lightningSpinObj;
  }

  set lightningSpinObj(value: any) {
    this._lightningSpinObj = value;
  }
  private _lightningSpinObj: any;
  get lightningStopOnBonus(): boolean {
    return this._lightningStopOnBonus;
  }

  set lightningStopOnBonus(value: boolean) {
    this._lightningStopOnBonus = value;
  }
  private unfinishedData: any;
  private promoFSData: any;
  private betType: string;
  private featureName: string;
  private _featureResult: any;
  private _playerInfo: any;
  private _gameResult: any;
  private _language: string = "en";
  private _currency: string = "INR";
  private coinCashMode: number = 1;
  private _funMode: boolean = false;
  private _gameInfo: any;
  private _fsInfo: any;
  private _turboMode: boolean = false;
  private _doubleTurboMode: boolean = false;
  private _gameInitData: any;
  private _lineWinIndex: number = 0;
  private _autoPlayObj: any;
  private _autoPlaySession: boolean = false;
  private _freeSpinsSession: boolean;
  private _promoFSSpinSession: boolean;
  private _tumbleIndex: number;
  private _lightningStopOnBonus: boolean;
  private _secondaryAssetsLoaded: boolean = false;
  private _featureAssetsLoaded: boolean = false;
  private _quickStop = false;
  private _roomId: string = "";
  private isBuyBonusActive = false;
  private _isReplayLaunch: boolean = false;
  private _transitionActive: boolean = false;

  get getPromoFSData() {
    return this.promoFSData;
  }
  set setPromoFSData(value) {
    this.promoFSData = value;
  }
  get isPromoFSAvailable(): boolean {
    let available = false;
    if (this.promoFSData && this.promoFSData.remainingPlayCount > 0) {
      available = true;
    }
    if (this.betType && (this.betType === "pfs" || this.betType === "bbpfs")) {
      available = true;
    }
    return available;
  }
  get isPromoFSSpinSession(): any {
    return this._promoFSSpinSession;
  }
  set isPromoFSSpinSession(value) {
    this._promoFSSpinSession = value;
  }
  get playerInfo(): any {
    return this._playerInfo;
  }

  set playerInfo(value: any) {
    this._playerInfo = value;
  }

  get isReplayLaunch(): boolean {
    return this._isReplayLaunch;
  }

  set isReplayLaunch(value: boolean) {
    this._isReplayLaunch = value;
  }
  get transitionActive(): boolean {
    return this._transitionActive;
  }

  set transitionActive(value: boolean) {
    this._transitionActive = value;
  }
  get featureResult(): any {
    return this._featureResult;
  }

  set featureResult(value: any) {
    this._featureResult = value;
  }
  get fsInfo(): any {
    return this._fsInfo;
  }

  set fsInfo(value: any) {
    this._fsInfo = value;
  }

  get lineWinIndex(): number {
    return this._lineWinIndex;
  }

  set lineWinIndex(value: number) {
    this._lineWinIndex = value;
  }
  get gameResult(): any {
    return this._gameResult;
  }

  set gameResult(value: any) {
    this._gameResult = value;
  }
  get turboMode(): boolean {
    return this._turboMode;
  }

  set turboMode(value: boolean) {
    this._turboMode = value;
  }

  get doubleTurboMode(): boolean {
    return this._doubleTurboMode;
  }

  set doubleTurboMode(value: boolean) {
    this._doubleTurboMode = value;
  }

  get gameInfo(): any {
    return this._gameInfo;
  }

  set gameInfo(value: any) {
    this._gameInfo = value;
  }

  get funMode(): boolean {
    return this._funMode;
  }

  set funMode(value: boolean) {
    this._funMode = value;
  }
  get language(): string {
    return this._language;
  }

  set language(value: string) {
    this._language = value;
  }
  get currency(): string {
    return this._currency;
  }

  set currency(value: string) {
    this._currency = value;
  }

  get roomId(): string {
    return this._roomId;
  }

  set roomId(value: string) {
    this._roomId = value;
  }

  get getBetTypeForPromoFS() {
    return this.promoFSData && this.promoFSData.betType === "bb" ? true : false;
  }

  getCoinCashMode(): number {
    return this.coinCashMode;
  }

  setCoinCashMode(value: number) {
    this.coinCashMode = value;
  }

  get tumbleIndex(): number {
    return this._tumbleIndex;
  }
  set tumbleIndex(value: number) {
    this._tumbleIndex = value;
  }

  getDynamitePositions(): any {
    return this.gameResult.dynamiteRewardPositions;
  }
  getRewardValues(): any[] {
    return this._gameResult?.rewardValues || [];
  }
  getUnfinishedRewardValues(): any[] {
    return this.unfinishedData?.rewardValues || [];
  }
  getWildCollectedPositions(): any {
    return this._gameResult?.wildCollectedPositions || [];
  }
  public isRewardPaid(): boolean {
    return this.gameResult?.rewardPaid;
  }
  public getWildCollectionWin(): number {
    return this.gameResult.wildCollectionWin;
  }
  public isDynamiteTriggered(): boolean {
    return this.gameResult.dynamiteTriggered;
  }

  public storeGameInitData(data: any): void {
    this._gameInitData = data;
    this.language = data.playerInfo.language?.toLowerCase() || "en";
    // this.language = "my";
    this.externalPlayerId = data.playerInfo.externalPlayerId;
    this.currency = data.playerInfo.currencyCode;
    this.roomId = data.playerInfo?.brandId ?? "";
    this.coinCashMode = GameProxy.config.coinCashModeToStart;
    this.funMode = false;
    this.gameInfo = {};
    this.fsInfo = {};
    this.playerInfo = data.playerInfo;
    this.gameInfo.devMode = data.gameInfo.devMode;
    this.gameInfo.creditValue = GameProxy.config.creditValue;
    this.gameInfo.balance = data.playerInfo.balance;
    this.gameInfo.betsArray = data.playerInfo.possibleBets;
    this.gameInfo.minBet = data.playerInfo.minBet;
    this.gameInfo.maxBet = data.playerInfo.maxBet;
    this.gameInfo.betPos = WrapperProxy.getBetValue() ?? this.gameInfo.betsArray.indexOf(data.playerInfo.defaultBet);
    this.gameInfo.selectedLines = GameProxy.config.totalLines;
    this.gameInfo.paytable = data.gameInfo.paytable;
    this.unfinishedData = data.unfinishedInfo;
    if (this.unfinishedData) {
      this.setUnfinishedInfo();
    }
    this.betType = data.betType;
    this.promoFSData = data.promoSpinInfo || data.playerInfo.promoSpinInfo;
  }
  storeReplayData(data) {
    if (data && data.extraData && data.extraData.length > 0) {
      const replayObj: any = {};
      replayObj.gameId = GameProxy.config.gameId;
      replayObj.playerId = data.playerId || "6646992";
      replayObj.betPerLine = data.extraData[0].extraData.betPerLine;
      replayObj.linesSelected = data.extraData[0].extraData.linesSelected;
      this.language = WrapperProxy.getPlayerData()?.language || "en";
      replayObj.roundId = data.base._id;
      replayObj.closed = "false";
      replayObj.extraData = data.extraData;
      replayObj.id = data.base._id;
      replayObj.playerInfo = data.playerInfo || {
        balance: 0,
        platformTransactionId: "68e4ad4fabc92982745cbadf",
        endTime: Date.now(),
        data: [],
        homeURL: "",
        possibleBets: [0.1],
      };

      this.currency = data.base.currencyCode;
      this.roomId = data.playerInfo?.brandId ?? "";
      this.coinCashMode = GameProxy.config.coinCashModeToStart;
      this.funMode = false;
      this.gameInfo = {};
      this.fsInfo = {};
      this.gameInfo.creditValue = GameProxy.config.creditValue;
      this.gameInfo.balance = replayObj.playerInfo.balance;
      this.gameInfo.betsArray = replayObj.playerInfo.possibleBets;
      this.gameInfo.minBet = data.playerInfo?.minBet || 0;
      this.gameInfo.maxBet = data.playerInfo?.maxBet || 0;
      this.gameInfo.betPos = this.gameInfo.betsArray.indexOf(
        data.playerInfo?.defaultBet || data.playerInfo?.betAmount || 0,
      );
      this.gameInfo.selectedLines = GameProxy.config.totalLines;
      this.gameInfo.paytable = data?.gameInfo?.paytable;
      // this.unfinishedData = data.unfinishedInfo;

      this.playerInfo = replayObj.playerInfo;
      this.replayData = replayObj;
      this.replayReelView = JSON.parse(JSON.stringify(replayObj.extraData));

      GameProxy.config.betLevels = replayObj.playerInfo.possibleBets;

      this.replayIndex = 0;

      this._isReplayLaunch = true;
      if (data.base) {
        if (data.base.betType == "pfs" || data.base.betType == "pfsF") {
          this.replayBetAmount = data.base.promoBetAmount / data.base.bbBetMultiplier || 0;
        } else if (data.base.betType == "bbpfs") {
          this.replayBetAmount = data.base.promoBBBetAmount / data.base.bbBetMultiplier || 0;
        } else {
          this.replayBetAmount = data.base.betAmount / data.base.bbBetMultiplier || 0;
        }
      }
      this.replayBetType = data.base ? data.base.betType : "betF";
      GameProxy.config.currency = data.base.currencyCode == undefined ? "USD" : data.base.currencyCode;
      // lang checking from URL params
      const urlParams = new URLSearchParams(window.location.search);
      let langParam = urlParams.get("language");
      if (langParam) {
        langParam = langParam.replace(/['"]/g, "").toLowerCase();
      }
      GameProxy.config.language = langParam ? langParam : "en";
    } else {
      console.error("Invalid replay data structure");
    }
  }

  public getReplaySlotGameFeatureData() {
    if (this.replayData.extraData[this.replayIndex]) {
      return this.replayData.extraData[this.replayIndex].extraData;
    } else {
      return null;
    }
  }

  public getPaytableData(): any {
    return this.gameInfo?.paytable;
  }
  public setUnfinishedInfo(): void {
    this.gameInfo.betPos = this.gameInfo.betsArray.indexOf(this.unfinishedData.bet / this.gameInfo.creditValue);
    this.featureName = this.unfinishedData.nextFeature;
    this.featureResult = this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1];
    if (this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].spinResults) {
      this.gameResult =
        this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].spinResults[
        this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].spinResults.length - 1
        ];
    }

    this.fsInfo.currentFreespin =
      this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].currentCount;
    this.fsInfo.totalFreespins =
      this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].totalCount;
    this.fsInfo.totalFreespinWinAmount = this.unfinishedData.totalWin;
    this.fsInfo.isClosed = this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].closed;
    this.fsInfo.retrigger = this.unfinishedData.featureResults[this.unfinishedData.featureResults.length - 1].retrigger;
    this.fsInfo.featureTriggerPositions = this.unfinishedData.scatterPos ? this.unfinishedData?.scatterPos : this.unfinishedData.featureResults[0]?.featureTriggerPositions;
  }
  getUnfinishedGameData(): any {
    return this.unfinishedData?.cascadeData[this.unfinishedData.cascadeData.length - 1];
  }
  getUnfinishedTotalWin(): any {
    return this.unfinishedData?.featureResults[this.unfinishedData.featureResults.length - 1]?.totalWin;
  }
  getUnfinishedFeatureData(): any {
    return this.gameResult?.cascadeData[this.gameResult.cascadeData.length - 1];
  }
  clearFeatureResponse() {
    this.featureResult = null;
  }
  public storeSpinResult(data: any): void {
    this.lineWinIndex = 0;
    this.tumbleIndex = 0;
    this.gameInfo.balance = data?.playerInfo?.balance || 0;
    this.gameResult = data?.result;
    if (this._isReplayLaunch) {
      this.gameResult = this.replayData.extraData[this.replayIndex].extraData;
    }
    this.clearFeatureResponse();
    if (data?.result?.featureResults) {
      this.featureResult = data.result.featureResults[data.result.featureResults?.length - 1];
      if (data.result.featureResults.length && this.featureResult.featureType == CONSTANTS.FEATURE_TYPE_FREESPIN) {
        this.featureName = data.result.featureResults[data.result.featureResults.length - 1].featureType;
        this.fsInfo.currentFreespin = data.result.featureResults[data.result.featureResults.length - 1].currentCount;
        this.fsInfo.totalFreespins = data.result.featureResults[data.result.featureResults.length - 1].totalCount;
        this.fsInfo.totalFreespinWinAmount = data.result.featureResults[data.result.featureResults.length - 1].totalWin;
        this.fsInfo.isClosed = data.result.featureResults[data.result.featureResults.length - 1].closed;
        this.fsInfo.retrigger = data.result.featureResults[data.result.featureResults.length - 1].retrigger;
        // this.featureResult.featureTriggerPositions = null;
        this.fsInfo.featureTriggerPositions = data.result.scatterPos ? data.result.scatterPos : data.result.featureResults?.[0]?.featureTriggerPositions;
      }
    } else if (data?.extraData?.featureResults) {
      this.featureResult = data.extraData.featureResults[data.extraData.featureResults?.length - 1];
      if (data.extraData.featureResults.length && this.featureResult.featureType == CONSTANTS.FEATURE_TYPE_FREESPIN) {
        this.featureName = data.extraData.featureResults[data.extraData.featureResults.length - 1].featureType;
        this.fsInfo.currentFreespin =
          data.extraData.featureResults[data.extraData.featureResults.length - 1].currentCount;
        this.fsInfo.totalFreespins = data.extraData.featureResults[data.extraData.featureResults.length - 1].totalCount;
        this.fsInfo.totalFreespinWinAmount =
          data.extraData.featureResults[data.extraData.featureResults.length - 1].totalWin;
        this.fsInfo.isClosed = data.extraData.featureResults[data.extraData.featureResults.length - 1].closed;
        this.fsInfo.retrigger = data.extraData.featureResults[data.extraData.featureResults.length - 1].retrigger;
        // Resolve positions before clearing them from featureResult, mirroring the live-response lookup.
        if (appModel.isReplayLaunch) {
          this.fsInfo.featureTriggerPositions =
            data.extraData?.scatterPos ||
            data.extraData?.featureResults?.[0]?.featureTriggerPositions ||
            data.extraData?.featureTriggerPositions;
        }
        this.featureResult.featureTriggerPositions = null;
      }
    }
    this.promoFSData = data?.promoSpinInfo || data?.playerInfo?.promoSpinInfo;
    this.betType = data?.betType;
    appModel.setBuyBonus(false);
  }
  public storeFeatureResult(data: any): void {
    this.storeFullResponse = data;
    this.lineWinIndex = 0;
    this.tumbleIndex = 0;
    this.gameInfo.balance = data?.playerInfo?.balance || 0;
    if (this._isReplayLaunch) {
      this.gameResult =
        data?.extraData.featureResults[data?.extraData.featureResults.length - 1].spinResults[
        data?.extraData.featureResults[data?.extraData.featureResults.length - 1].spinResults.length - 1
        ];
    } else {
      this.gameResult =
        data?.result.featureResults[data?.result.featureResults.length - 1].spinResults[
        data?.result.featureResults[data?.result.featureResults.length - 1].spinResults.length - 1
        ];
    }
    if (this._isReplayLaunch) {
      data.result = data.extraData;
      if (data.extraData.featureResults) {
        this.featureResult = data.result;
      }
    }
    this.featureResult = data.result.featureResults[data.result.featureResults.length - 1];

    if (this.isCascadeGame()) {
      this.fsInfo.featureTriggerPositions = null;
      this.featureResult.featureTriggerPositions =
        this.gameResult.cascadeData[this.gameResult.cascadeData.length - 1].scatterPos ?
          this.gameResult.cascadeData[this.gameResult.cascadeData.length - 1].scatterPos :
          this.gameResult.cascadeData[this.gameResult.cascadeData.length - 1].scatterPositions
        ;
    } else {
      this.fsInfo.featureTriggerPositions = null;
      this.featureResult.featureTriggerPositions = this.gameResult.featureTriggerPositions;
    }

    this.fsInfo.currentFreespin = data.result.featureResults[data.result.featureResults.length - 1].currentCount;
    this.fsInfo.totalFreespins = data.result.featureResults[data.result.featureResults.length - 1].totalCount;
    this.fsInfo.totalFreespinWinAmount = data.result.featureResults[data.result.featureResults.length - 1].totalWin;
    this.fsInfo.totalWin = data.result.totalWin;
    this.fsInfo.isClosed = data.result.featureResults[data.result.featureResults.length - 1].closed;
    this.fsInfo.retrigger = data.result.featureResults[data.result.featureResults.length - 1].retrigger;
    this.fsInfo.maxCapReached = data.result.featureResults[data.result.featureResults.length - 1].maxCapReached;
    this.promoFSData = data?.promoSpinInfo || data?.playerInfo?.promoSpinInfo;
    this.betType = data?.betType;
    appModel.setBuyBonus(false);
  }

  // public methods -------------------------------------------

  // ------------------- All get methods ---------------------------------------------------------
  public getHomeURL(): string {
    return this.playerInfo?.homeURL ?? "";
  }

  public isSideBarEnabled(): boolean {
    const value: any = this.playerInfo?.isSideBar;
    return value === true || value === "true";
  }

  public getCurrentWildMeter(): number {
    return this.gameResult?.wildCollectionMeter;
  }
  public getReelsView(): any {
    if (this.gameResult.initialReelView) {
      return Util.cloneArray(this.gameResult.initialReelView);
    }
    return Util.cloneArray(this.gameResult.reelView);
  }
  public getTopReelsView(): any {
    return this.gameResult.cascadeData[this.tumbleIndex].topReelView
      ? Util.cloneArray(this.gameResult.cascadeData[this.tumbleIndex].topReelView)
      : null;
  }
  public resetSpinData(): void {
    if (this.gameResult) {
      this.gameResult.initialReelView = null;
    }
  }
  public getCascadeReelsView(): any {
    return Util.cloneArray(this.gameResult?.cascadeData[this.tumbleIndex]?.reelView || []);
  }
  public getConvertToWildPos(): IWildConvertPosition[] {
    return Util.cloneArray(
      this.gameResult.cascadeData[this.tumbleIndex].willConvertToWildPosition
        ? this.gameResult.cascadeData[this.tumbleIndex].willConvertToWildPosition
        : this.gameResult.cascadeData[this.tumbleIndex].willConvertToWildPositions
          ? this.gameResult.cascadeData[this.tumbleIndex].willConvertToWildPositions
          : null,
    );
  }
  public getTumbleScatterPositions(): number[] {
    return Util.cloneArray(
      this.gameResult.cascadeData[this.tumbleIndex].scatterPositions
        ? this.gameResult.cascadeData[this.tumbleIndex].scatterPositions
        : null,
    );
  }
  public getConvertToStarPos(): number[][] {
    return Util.cloneArray(
      this.gameResult.cascadeData[this.tumbleIndex].willConvertToOrbPosition
        ? this.gameResult.cascadeData[this.tumbleIndex].willConvertToOrbPosition
        : [],
    );
  }
  public getIsDevMode(): boolean {
    return this.gameInfo?.devMode;
  }
  public getSelectedLines(): number {
    return this.gameInfo.selectedLines;
  }
  public getBetPerLine(): number {
    return this.gameInfo.betsArray[this.gameInfo.betPos];
  }
  setPromoFSBet() {
    this.isPromoFSSpinSession = true;
    this.setTotalBet(this.promoFSData.betAmount)
    // this.gameInfo.betPos = this.gameInfo.betsArray.indexOf(this.promoFSData.betAmount);
  }
  public getTotalBet(): number {
    if (this._isReplayLaunch) {
      return this.replayBetAmount;
    } else {
      return Util.getTwoDecimalValue2(this.gameInfo.betsArray[this.gameInfo.betPos] * this.gameInfo.creditValue);
    }
  }
  public getAllBets(): number[] {
    const bets: number[] = [];
    const len = this.gameInfo?.betsArray.length;
    for (let k = 0; k < len; k++) {
      bets.push(Util.getTwoDecimalValue2(this.gameInfo.betsArray[k] * this.gameInfo.creditValue));
    }
    return bets;
  }

  public revertToSavedOrDefaultBet(): void {
    this.gameInfo.betPos = WrapperProxy.getBetValue() ?? this.gameInfo.betsArray.indexOf(this.playerInfo.defaultBet);
  }

  public getBetArrLength(): number {
    return this.gameInfo.betsArray.length;
  }

  getBetDeductedBalance() {
    if (this.isBuyBonusActive) {
      const featureType = this.getBuyBonusFeatureName();
      return Number(Number(this.getBalance() - Number(this.getTotalBet()) * this.getBuyBonusMultiplier(featureType)));
    } else {
      return Number(Number(this.getBalance()) - Number(this.getTotalBet()));
    }
  }

  public getBalance(): number {
    return this.gameInfo?.balance;
  }
  public getBetPos(): number {
    return this.gameInfo?.betPos;
  }
  public getGameInitData(): any {
    return this._gameInitData;
  }
  public getToken(): string {
    return WrapperProxy.playerData?.token ?? "";
  }

  public getIsFeatureTriggered(): boolean {
    return !!this.featureResult;
  }
  public getFeatureTriggerPositions(): number[] {
    // return this.getIsUnfinishedFreespins() &&
    //   this.unfinishedData?.cascadeData[this.unfinishedData.cascadeData.length - 1]?.scatterPos
    //   ? this.unfinishedData?.cascadeData[this.unfinishedData.cascadeData.length - 1]?.scatterPos
    //   : this.unfinishedData?.featureResults[0]?.featureTriggerPositions
    //     ? this.unfinishedData?.featureResults[0]?.featureTriggerPositions
    //     : this.featureResult
    //       ? this.featureResult.featureTriggerPositions
    //       : this.gameResult?.scatterPos;
    return this.fsInfo.featureTriggerPositions
      ? this.fsInfo.featureTriggerPositions
      : this.featureResult.featureTriggerPositions;
  }
  // ---------------------------------- spin `data` response (princessofradiance) ----------------------------
  // Not a cascade game: the response has `data` (the rounds, data[0], data[1]) with `winSymbols` and `sunRay` in each.
  // tumbleIndex is the index of the round that is shown.
  public hasSpinData(): boolean {
    return this.gameResult?.data?.length > 0;
  }
  public getSpinDataRound(): any {
    return this.gameResult?.data?.[this.tumbleIndex];
  }
  public isSpinDataRemaining(): boolean {
    return this.tumbleIndex < this.gameResult?.data?.length - 1;
  }
  public getSpinDataReelsView(): any {
    return Util.cloneArray(this.getSpinDataRound()?.reelView || []);
  }
  public getSpinDataWinSymbols(): any {
    return Util.cloneArray(this.getSpinDataRound()?.winSymbols || []);
  }
  public getSpinDataWinAmount(win: any): number {
    return win?.winAmount ?? win?.win ?? 0;
  }
  public getSpinDataSunRay(): any {
    const sunRay = this.getSpinDataRound()?.sunRay;
    return sunRay?.triggered ? sunRay : null;
  }
  // wilds of a round: [{ position: [reel, row], multiplier, sticky }]; roundOffset 1 = the round after the shown one
  public getSpinDataWildInfo(roundOffset: number = 0): any[] {
    return Util.cloneArray(this.gameResult?.data?.[this.tumbleIndex + roundOffset]?.wildInfo || []);
  }
  // positions ([reel, row]) of the sticky wilds at the end of the last spin; they stay on the grid for the next spin
  public getStickyWildPositions(): number[][] {
    const rounds = this.gameResult?.data;
    const wilds: any[] = rounds?.[rounds.length - 1]?.wildInfo || [];
    return wilds.filter((wild) => wild.sticky).map((wild) => [...wild.position]);
  }
  public getSpinDataScatterPositions(): any {
    return Util.cloneArray(this.getSpinDataRound()?.scatterPositions || []);
  }
  public getSpinDataSpinWin(): number {
    return this.getSpinDataRound()?.spinWin ?? 0;
  }
  public getUnfinishedSpinDataReelsView(): any {
    return Util.cloneArray(this.unfinishedData?.data?.[this.unfinishedData.data.length - 1]?.reelView || []);
  }
  // an unfinished free game: gameResult is its last spin (setUnfinishedInfo), data[lastIndex] is the grid that stays
  private getUnfinishedFreeSpinRound(): any {
    const rounds = this.gameResult?.data;
    return rounds?.[rounds.length - 1];
  }
  public getUnfinishedFreeSpinReelsView(): any {
    return Util.cloneArray(this.getUnfinishedFreeSpinRound()?.reelView || []);
  }
  public getUnfinishedFreeSpinWildInfo(): any[] {
    return Util.cloneArray(this.getUnfinishedFreeSpinRound()?.wildInfo || []);
  }

  public getWinData(): any {
    // Check if cascade data exists and has win data
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeData = this.gameResult.cascadeData[this.tumbleIndex];
      return cascadeData.blustSymbols ? cascadeData.blustSymbols : cascadeData.winLines;
    }
    // Fall back to traditional winLines
    return this.gameResult?.winLines || [];
  }
  public getRespinCount(): number {
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeData = this.gameResult.cascadeData[this.tumbleIndex];
      return cascadeData.reSpinCount ? cascadeData.reSpinCount : 0;
    }
  }
  public getRespinCurrentCount(): number {
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeData = this.gameResult.cascadeData[this.tumbleIndex];
      return cascadeData.reSpinCount ? cascadeData.reSpinCount : 0;
    }
  }
  public getIsRespinTrigger(): boolean {
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeData = this.gameResult.cascadeData[this.tumbleIndex + 1];
      // console.log("getIsRespinTrigger", cascadeData, this.tumbleIndex, cascadeData.respin);
      return cascadeData.respin ? cascadeData.respin : false;
    }
  }
  public getSpinWin(): number {
    if (this.isCascadeGame()) {
      return this.getTumbleSpinWin();
    }
    return this.gameResult.spinWin;
  }

  public getTotalBaseWin(): number {
    if (this.isCascadeGame()) {
      return this.getTotalCascadeWin();
    }
    return this.gameResult?.totalWin;
  }

  public getIsUnfinishedFreespins(): boolean {
    return this.getIsUnfinishedGame() && this.getUnfinishedFeatureType() === "freespins";
  }

  public getIsUnfinishedGame(): boolean {
    return !!this.unfinishedData;
  }
  public clearUnfinishedInfo(): boolean {
    return (this.unfinishedData = null);
  }

  public getUnfinishedFeatureType(): string {
    return this.unfinishedData.nextFeature;
  }

  public getUnfinishedReel(): any {
    return this.unfinishedData.reelView;
  }

  public getUnfinishedCascadeReel(): any {
    return this.unfinishedData?.cascadeData[this.unfinishedData?.cascadeData?.length - 1].reelView;
  }

  public getFeatureName(): string {
    return this.featureName;
  }
  //BB multiplier
  public getBuyBonusFeatureName(): string {
    const settings = this.playerInfo?.bbBetMultiplierSettings;
    return settings ? Object.keys(settings)[0] : "FG1";
  }

  public getBuyBonusMultiplier(featureType: string): number {
    return this.playerInfo?.bbBetMultiplierSettings?.[featureType] || 100;
  }

  setBuyBonus(flag) {
    this.isBuyBonusActive = flag;
  }

  // ---------------------------------- All set methods -----------------------------------------
  public setTotalBet(value: number) {
    this.gameInfo.betPos = this.getAllBets().indexOf(value);
  }
  public incrementDecrementBet(value: number) {
    if (value == 1) {
      if (this.gameInfo.betPos < this.gameInfo.betsArray.length - 1) {
        this.gameInfo.betPos++;
      }
    } else {
      if (this.gameInfo.betPos > 0) {
        this.gameInfo.betPos--;
      }
    }
  }

  public getWinType(): string {
    const win = this.isLastCascade() ? this.getTotalCascadeWin() : this.getSpinWin();
    return this.getWinTypeForAmount(win);
  }
  // the win type of an amount (getWinType without the cascade check, also used by games without cascadeData)
  public getWinTypeForAmount(win: number): string {
    const bet = this.getTotalBet();
    const bigwinValues = GameProxy.config.bigWinValues;

    // Safety: if config is missing or empty, fall back to simple logic
    if (!Array.isArray(bigwinValues) || bigwinValues.length < 1) {
      return win < bet ? CONSTANTS.BELOW_TOTALBET_WIN : CONSTANTS.STANDARD_WIN;
    }

    // Define thresholds from smallest "big" to largest
    // Assumes bigwinValues[0] < bigwinValues[1] < bigwinValues[2] < bigwinValues[3]
    const thresholds = [
      { multiplier: bigwinValues[0], type: CONSTANTS.BIG_WIN },
      { multiplier: bigwinValues[1], type: CONSTANTS.MEGA_WIN },
      { multiplier: bigwinValues[2], type: CONSTANTS.GIGANTIC_WIN },
      { multiplier: bigwinValues[3], type: CONSTANTS.UNBELIEVABLE_WIN },
    ];

    if (win < bet) {
      return CONSTANTS.BELOW_TOTALBET_WIN;
    }

    // Check from highest threshold to lowest
    for (let i = thresholds.length - 1; i >= 0; i--) {
      const { multiplier, type } = thresholds[i];
      if (win >= bet * multiplier) {
        return type;
      }
    }

    // Win is >= bet but below first bigWin threshold
    return CONSTANTS.STANDARD_WIN;
  }

  // ---------------------------------- Autoplay methods -----------------------------------------

  // WHEN: Called by AutoPlayConfirmBtnCommand when user starts autoplay
  // WHY: Sets up all data needed to track autoplay progress and stop conditions
  public setAutoplayInfo(obj: any): void {
    this._autoPlayObj = {
      ...obj,
      startBalance: this.getBalance(),
      currentBalance: this.getBalance(),
      currentAutoSpin: 0,
      totalAutoWin: 0,
      maxSingleWin: 0,
      featureTriggered: false,
    };
    this._autoPlaySession = true;
  }

  // WHEN: Called by SlotGameApp.checkForAutoSpin() after each spin
  // WHY: Updates totalAutoWin and maxSingleWin used by getNextAutoPossible()
  public setAutoPlayWin(win: number): void {
    if (!this._autoPlaySession) return;
    this._autoPlayObj.totalAutoWin += win;
    if (win > this._autoPlayObj.maxSingleWin) {
      this._autoPlayObj.maxSingleWin = win;
    }
    // Update current balance for balance change tracking
    this._autoPlayObj.currentBalance = this.getBalance();
    // Note: featureTriggered is now only set when feature ends, not when it starts
  }

  // WHEN: Called by SlotGameApp.checkForAutoSpin() after each spin completes
  // WHY: Tracks progress toward selectedSpins limit
  public incrementAutoSpin(): void {
    if (this._autoPlaySession) {
      this._autoPlayObj.currentAutoSpin++;
    }
  }
  public setFeatureTriggered(): void {
    if (this._autoPlayObj) {
      this._autoPlayObj.featureTriggered = true;
    }
  }

  // WHEN: Called by SlotGameApp.checkForAutoSpin() after each spin
  // WHY: Determines if autoplay continues or stops
  // RETURNS: 0=not active, 1=continue, 2=spin count reached, 3=any win,
  //          4=bonus triggered, 5=single win exceeded, 6=balance decreased, 7=balance increased
  public getNextAutoPossible(): number {
    if (!this._autoPlaySession) return 0;
    const obj = this._autoPlayObj;
    // Check stop conditions in priority order
    if (obj.selectedSpins !== -1 && obj.currentAutoSpin > obj.selectedSpins) return 2;
    if (obj.onAnyWin && obj.totalAutoWin > 0) return 3;
    if (obj.onBonusWin && obj.featureTriggered) return 4;
    if (obj.onSingleWinExceeds > 0 && obj.maxSingleWin > obj.onSingleWinExceeds) return 5;
    if (obj.balanceDecreaseBy > 0 && obj.startBalance - this.getBalance() + this.getTotalBet() > obj.balanceDecreaseBy)
      return 6;
    if (obj.balanceIncreaseBy > 0 && this.getBalance() - obj.startBalance > obj.balanceIncreaseBy) return 7;

    return 1; // Continue autoplay
  }

  // WHEN: Called by SlotGameApp.checkForAutoSpin() when autoplay stops
  // WHY: Resets state for next autoplay session
  public resetAutoplayData(): void {
    this._autoPlayObj = {
      selectedSpins: 0,
      onAnyWin: false,
      onBonusWin: false,
      onSingleWinExceeds: 0,
      balanceIncreaseBy: 0,
      balanceDecreaseBy: 0,
      startBalance: 0,
      currentAutoSpin: 0,
      featureTriggered: false,
      totalAutoWin: 0,
      maxSingleWin: 0,
    };
    this._autoPlaySession = false; // End session
  }

  // WHEN: Called by SlotGameApp to update UI counter
  // WHY: Shows user how many spins left (or current count for infinite)
  // RETURNS: For infinite (-1): current count + 1, For limited: remaining count
  public getAutoSpinRemainingCount(): number {
    if (!this._autoPlayObj) return 0;
    const { selectedSpins, currentAutoSpin } = this._autoPlayObj;
    return selectedSpins === Infinity ? currentAutoSpin : selectedSpins - currentAutoSpin;
  }

  // WHEN: Called if external code needs full autoplay config
  // WHAT: Returns complete autoplay object
  public getAutoSpinObj(): any {
    return this._autoPlayObj;
  }

  // WHEN: Called by SlotGameApp.checkForAutoSpin() to check if loop should run
  // WHY: Controls whether autoplay loop executes
  public getIsAutoSession(): boolean {
    return this._autoPlaySession;
  }

  // WHEN: Called before starting autoplay or next spin
  // WHY: Prevents autoplay from starting/continuing without funds
  public getIsSpinStartPossible(): boolean {
    return this.getBalance() >= this.getTotalBet();
  }
  public getIsBBSpinStartPossible(bbId): boolean {
    const multiplier = appModel.getBuyBonusMultiplier(bbId);
    return this.getBalance() >= this.getTotalBet() * multiplier;
  }

  getbbBetMultiplierSettings(): any {
    if (this.playerInfo && this.playerInfo.buyFeature != undefined && this.playerInfo.bbBetMultiplierSettings) {
      return this.playerInfo.bbBetMultiplierSettings;
    }
  }
  getIsBuyBonusAvailable(): any {
    if (this.playerInfo && this.playerInfo.buyFeature != undefined) {
      return this.playerInfo.buyFeature;
    }
  }

  getIsReplay(): any {
    if (this.playerInfo && this.playerInfo.buyFeature != undefined) {
      return this.playerInfo.isReplay;
    }
  }

  // ---------------- Lightning methods ----------------------------------------------------------
  public setLightningSpinInfo(obj: any): void {
    this.lightningSpinObj.totalLightningSpins += obj.totalLightningSpins;
    this._lightningSpinSession = true;
  }
  public resetLightningSpinData(): void {
    this.lightningSpinObj = {
      totalLightningSpins: 0,
      currentLightningSpin: 0,
      totalLightningWin: 0,
      numberOfBonusWin: 0,
      totalBonusWinAmount: 0,
      featureTriggered: false,
    };
    this._autoPlaySession = false; // End session
  }
  public incrementLightningSpin(): void {
    if (this._lightningSpinSession) {
      this._lightningSpinObj.currentLightningSpin++;
    }
  }
  public endLightningSpin(): void {
    this._lightningSpinSession = false;
    this.resetLightningSpinData();
  }
  public getIsLightningSession(): boolean {
    return this._lightningSpinSession;
  }
  public getRemainingLightningSpin(): any {
    return this.lightningSpinObj.totalLightningSpins - this.lightningSpinObj.currentLightningSpin;
  }
  public getCurrentLightningSpin(): number {
    return this.lightningSpinObj?.currentLightningSpin;
  }

  // ---------------------------------- Free spins methods -----------------------------------------

  public getIsFSTriggered(): boolean {
    return (
      this.featureResult.featureType == CONSTANTS.FEATURE_TYPE_FREESPIN &&
      this.featureResult.currentCount == 0 &&
      !this.featureResult.closed
    );
  }
  public startFreeSpinsSession(flag: boolean): void {
    this._freeSpinsSession = true;
  }

  public getCurrentFreeSpin(): number {
    return this.fsInfo.currentFreespin + 1;
  }
  public getTotalFreespins(): number {
    return this.fsInfo.totalFreespins;
  }

  public getTotalFreespinWinAmount(): number {
    return this.fsInfo.totalFreespinWinAmount;
  }
  public getFSTotalWin(): number {
    return this.fsInfo.totalWin;
  }
  public getIsMaxCapReached(): boolean {
    return this.fsInfo.maxCapReached;
  }

  public getIsMaxCapReachedForNormalSpin(): boolean {
    return this.gameResult?.maxCapReached;
  }

  public getTotalFreespinWinAmountForNormalSpin(): number {
    return this.gameResult?.totalWin;
  }

  public getCurrentFreeSpinWin(): number {
    return this.gameResult?.totalWin || this.gameResult?.baseWin || 0;
  }

  public getIsFreeSpinsSession(): boolean {
    return this._freeSpinsSession;
  }
  public getIsNextFSPossible(): boolean {
    return !this.fsInfo.isClosed;
  }
  public endFreeSpinsSession(): void {
    this._freeSpinsSession = false;
  }

  public isFSRetriggered(): boolean {
    return this.fsInfo.retrigger;
  }
  public getFSRetriggerCount(): number {
    return this.featureResult.retriggerCount;
  }

  // ---------------------------------- Cascade methods -----------------------------------------
  public isCascadeGame(): boolean {
    return this.gameResult?.cascadeData && this.gameResult.cascadeData.length > 0;
  }
  public isLastCascade(): boolean {
    return this.tumbleIndex === this.gameResult.cascadeData.length - 1;
  }
  public getTotalCascadeWin(): number {
    return this.gameResult?.totalWin;
  }
  public getTumbleSpinWin(): number {
    return this.gameResult.cascadeData[this.tumbleIndex].spinWin;
  }
  public isTumbleRemaining(): boolean {
    return this.tumbleIndex < this.gameResult?.cascadeData?.length - 1;
  }
  public getSpinBlastData(): any {
    return Util.cloneArray(this.gameResult?.cascadeData[this.tumbleIndex]?.blustSymbols);
  }

  public getSpinBlastSymbols(): any {
    const blastSymbols = this.getWinData();
    const len = blastSymbols.length;
    const allBlasts = [];
    for (let i = 0; i < len; i++) {
      const positions = blastSymbols[i].positions ? blastSymbols[i].positions : blastSymbols[i].position || [];
      allBlasts.push(positions);
    }
    return allBlasts;
  }
  public getLineWinBlastSymbols(): any {
    const winData = this.getWinData();
    return winData?.[this.lineWinIndex]?.blustSymbols;
  }
  public getCurrentLineWinData(): any {
    const winData = this.getWinData();
    return winData?.[this.lineWinIndex];
  }
  public getWinDataLength(): number {
    const winData = this.getWinData();
    return Array.isArray(winData) ? winData.length : 0;
  }
  public getSpinBlastPositions(): any {
    return Util.combineBlastPoisitions(this.gameResult.cascadeData[this.tumbleIndex]?.blustSymbols);
  }
  public getNextCascadeReelsView(): any {
    return Util.cloneArray(this.gameResult.cascadeData[this.tumbleIndex + 1].reelView);
  }
  public getConvertedJWildPositions(): any {
    return Util.cloneArray(this.gameResult.cascadeData[this.tumbleIndex + 1]?.convertedJWildPositions || []);
  }
  public getLandedJWildPositions(): any {
    return Util.cloneArray(this.gameResult.cascadeData[this.tumbleIndex + 1]?.firstJWildPosition || []);
  }
  public getSymbolPayoutValue(multi: number): number {
    return (this.getTotalBet() / this.gameInfo.creditValue) * multi;
  }
  public getCascadeObject() {
    if (this.gameResult.cascadeData && this.gameResult.cascadeData.length) {
      return this.gameResult.cascadeData[this.tumbleIndex];
    } else {
      return [];
    }
  }

  // --- New Methods added for Xiang Qi Ways 2 ---
  public getCurrentMultiplier(): number {
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeObj = this.gameResult.cascadeData[this.tumbleIndex || 0];
      return cascadeObj?.multiplier || 1;
    }
    return 1;
  }

  public getFeatureData(): any {
    return this.featureResult;
  }

  public getReelSizes(): number[] | null {
    if (this.gameResult?.cascadeData?.length > 0) {
      const cascadeObj = this.gameResult.cascadeData[this.tumbleIndex || 0];
      return cascadeObj?.reelSizes || null;
    }
    return null;
  }

  // New Methods added for Anubis
  public getMultiplierReel(): number[] {
    if (!this.gameResult) return [3, 50, 3, 10, 3];

    const cascadeObj = this.getCascadeObject();
    if (cascadeObj && cascadeObj.multiplierReel) {
      return cascadeObj.multiplierReel;
    }
    return this.gameResult.multiplierReel || [3, 50, 3, 10, 3];
  }

  public getMultActiveReels(): number[] {
    if (!this.gameResult) return [0, 0, 0, 0, 0];

    const cascadeObj = this.getCascadeObject();
    if (cascadeObj && cascadeObj.multActiveReels) {
      return cascadeObj.multActiveReels;
    }
    return this.gameResult.multActiveReels || [0, 0, 0, 0, 0];
  }

  public getTotalMultiplier(): number {
    return this.featureResult?.totalMultiplier || 1;
  }
}

export const appModel = new AppModelService();
