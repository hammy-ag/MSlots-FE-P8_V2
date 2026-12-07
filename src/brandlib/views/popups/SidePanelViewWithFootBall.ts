import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";
import { UIUtil } from "@core/utils/UIUtilService";
import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { SlotEvents } from "@core/events/SlotEvents";
import { AnimationProxy } from "@core/models/AnimationServiceProxy";
import { DeviceProxy } from "@core/models/DeviceConfigProxy";
import * as PIXI from "pixi.js";
import { Util } from "@core/utils/UtilService";
import { appModel } from "@core/models/services/AppModelService";
import { MessageProxy } from "@brand/models/MessageServiceProxy";
import { GameProxy } from "@core/models/GameConfigProxy";
import { Linear, Power2 } from 'gsap';

const BTN_WIDTH = 32;
const PANEL_WIDTH = 300;
const PANEL2_WIDTH = 425;
const HEIGHT = 104;

export class SidePanelViewWithFootBall extends ResponsesiveChildrenView {
  private sidePanelCont: any;
  private arrowBtnCont: any;

  private panelbg: any;
  private newsAnim: any;
  private footBallAnim: any;
  private rewardsAnim: any;
  private tournamentAnim: any;
  private rankingAnim: any;
  private lobbyAnim: any;
  private newsBtn: any;
  private footBallBtn: any;
  private rewardsBtn: any;
  private tournamentBtn: any;
  private rankingBtn: any;
  private lobbyBtn: any;

  private arrowBtnFrame: any;
  private arrowBtnAnim: any;
  private messageTextBtnCont: any;
  private btnBg1: any;
  private btnTxt1: any;
  private rect: any;

  private isNewsBtnClicked: boolean;
  private isFootBallBtnClicked: boolean;
  private isRewardsBtnClicked: boolean;
  private isTournamentBtnClicked: boolean;
  private isRankingBtnClicked: boolean;
  private isLobbyBtnClicked: boolean;
  private disableAllBtns: boolean;

  private modalCloseEvents: string[];
  private boundMakeButtonClickable: EventListener;
  private boundUpdateGameBalance: EventListener;
  private boundHandleTournamentMessage: EventListener;
  private animationInterval: ReturnType<typeof setInterval> | null;
  private animateBtnsInterval: ReturnType<typeof setInterval> | null;
  private messageIntervalId: ReturnType<typeof setInterval> | null;
  private timerInterval: ReturnType<typeof setInterval> | null;
  private autoCloseTimer: ReturnType<typeof setTimeout> | null;
  private autoOpenRetryTimer: ReturnType<typeof setTimeout> | null;
  private autoCloseRetryTimer: ReturnType<typeof setTimeout> | null;
  private pendingState2Timeout: ReturnType<typeof setTimeout> | null;
  private lastApiCallTime: number | null;
  private sidePanelData: any;
  private arrowState: "IDLE" | "EXCL";
  private arrowAnimStage: "POWER_OUT" | "EXCL_IN" | "EXCL_IDLE" | "EXCL_OUT" | "POWER_IN" | "IDLE" | null;
  private sseSource: EventSource | null;
  declare protected isDestroyed: boolean;
  private tournamentData: any;
  private tournamentStartTime: string;
  private tournamentEndTime: string;
  private dailyTournamentId: string;
  private tournamentEligibleGames: any[];
  private tournamentTimeLeft: number;
  private playerLastRank: number | null;
  private rankChangeMessage: string | null;
  private onRedirectLobbyBound: (data: any) => void;
  private onSpinClickedBound: () => void;

  private isOpen: boolean;
  private timeoutId: ReturnType<typeof setTimeout> | null;
  private isDragging: boolean;
  private isDocumentDragListening: boolean;
  private boundDocumentDragMove: (event: PointerEvent) => void;
  private boundDocumentDragEnd: (event?: PointerEvent) => void;
  private lastDragPos: any;
  private dragPos: any;
  private hasDragged: boolean;
  private startDragPos: any;
  private isPointerDown: any;
  private isStateAnimating: any;
  private state: number;
  private messageInterval: number;
  private messageText: any;
  private bgRect: PIXI.Graphics;
  private panel1Content: any;
  private mainSlider: any;
  private goldenCupAnim: any;
  private timeLabel: any;
  private timerText: any;
  private panel2Slider: any;
  private vLine: any;
  private btnBg2: any;
  private expandBtn: any;
  private btnTxt2: any;
  private isAngPowActive: any;
  private angPowAnim: any;
  private mainSliderMask: any;
  private panel1Cont: any;
  private timerBG: any;
  private panel2Cont: any;
  private panel1BG: any;
  private panel2: any;
  private divider: any;
  private allCaughtUp: any;
  private maskRect: PIXI.Graphics;
  private actionBtn: any;
  private maskRect1: PIXI.Graphics;
  private panelExpandCont: any;
  private hasShownAirdropMessage: boolean;
  private airdropMinBet: any;
  private airdropData: any;
  private onSpaceKeyBound: any;
  private onGameStartBound: any;
  private onGameStartServerCallBound: any;
  private onTournamentApiBound: any;
  private updateCoinCashChangeServerAmt: any;
  private onVisibilityChange: any;
  private onStakeChangeBound: any;
  private lastAngPowAmount: null;
  private uiFailsafeTimer: any;
  tournamentCont: any;
  worldCupCont: any;
  teamAText: any;
  teamBText: any;
  teamAFlagSprite: any;
  teamBFlagSprite: any;
  scoreText: any;
  footballTimerText: any;
  timerBG1: any;
  currentFootballMatchDate: any;
  isFootballActive: boolean;
  footballTimerInterval: any;
  dismissedMatchTime: any;
  footballMatchData: any;
  highlightedFixtureId: any;
  animateFootBallInterval: number;
  private skipFootballAutoOpenOnVisibilityResume: boolean;
  panelHeight: any;
  panelWidth: number;
  currentFootballMatch: any;
  private resizePassScheduled: boolean;
  onIframeMessageBound: any;
  private parentPointerDownHandler: ((event?: any) => void) | null;
  private parentPointerTarget: any;
  private parentPrevEventMode: any;
  private parentEventModeOwned: boolean;
  private parentPrevCursor: any;
  isPanelOpen: any;

  constructor(config: any) {
    super(config);
    this.visible = true;

    this.isNewsBtnClicked = false;
    this.isFootBallBtnClicked = false;
    this.isRewardsBtnClicked = false;
    this.isTournamentBtnClicked = false;
    this.isRankingBtnClicked = false;
    this.isLobbyBtnClicked = false;
    this.disableAllBtns = false;
    this.animationInterval = null;
    this.animateBtnsInterval = null;
    this.messageIntervalId = null;
    this.timerInterval = null;
    this.autoCloseTimer = null;
    this.autoOpenRetryTimer = null;
    this.autoCloseRetryTimer = null;
    this.pendingState2Timeout = null;
    this.lastApiCallTime = null;
    this.sidePanelData = null;
    this.arrowState = "IDLE";
    this.isStateAnimating = false;
    this.sseSource = null;
    this.isDestroyed = false;
    this.tournamentData = null;
    this.tournamentStartTime = null;
    this.tournamentEndTime = null;
    this.dailyTournamentId = null;
    this.tournamentEligibleGames = [];
    this.tournamentTimeLeft = 0;
    this.playerLastRank = null;
    this.rankChangeMessage = null;
    this.resizePassScheduled = false;
    this.skipFootballAutoOpenOnVisibilityResume = false;
    this.parentPointerDownHandler = null;
    this.parentPointerTarget = null;
    this.parentPrevEventMode = null;
    this.parentEventModeOwned = false;
    this.parentPrevCursor = null;

    UIUtil.stopPropagation(this);
    this.isOpen = true;
    this.isDocumentDragListening = false;
    this.boundDocumentDragMove = this.onDocumentDragMove.bind(this);
    this.boundDocumentDragEnd = this.onDocumentDragEnd.bind(this);

    this.guideRect = this.elementsList["guideRect"];
    this.sidePanelCont = this.elementsList["sidePanelCont"];
    this.guideRect.interactiveChildren = false;
    this.sidePanelCont = this.elementsList["sidePanelCont"];
    this.arrowBtnCont = this.elementsList["arrowBtnCont"];

    this.panelbg = this.sidePanelCont.elementsList["panelbg"];
    UIUtil.setClickable(this.panelbg, true);
    if (this.timeoutId) clearTimeout(this.timeoutId);

    this.newsAnim = this.sidePanelCont.elementsList["newsAnim"];
    this.newsAnim?.addEventListener("complete", this.playIdleAnim.bind(this, this.newsAnim));
    this.newsBtn = this.sidePanelCont.elementsList["newsBtn"];
    this.newsAnim.eventMode = "none";
    this.newsBtn.eventMode = "static";
    UIUtil.setClickable(this.newsBtn, true);
    UIUtil.addInteraction(this.newsBtn, this.onNewsBtnClicked.bind(this));

    this.footBallAnim = this.sidePanelCont.elementsList["footBallAnim"];
    this.footBallAnim?.addEventListener("complete", this.playFootBallAnim.bind(this));
    this.footBallBtn = this.sidePanelCont.elementsList["footBallBtn"];
    this.footBallAnim.eventMode = "none";
    this.footBallBtn.eventMode = "static";
    UIUtil.setClickable(this.footBallBtn, true);
    UIUtil.addInteraction(this.footBallBtn, this.onFootBallBtnClicked.bind(this));

    this.rewardsAnim = this.sidePanelCont.elementsList["rewardsAnim"];
    this.rewardsAnim?.addEventListener("complete", this.playRewardAnim.bind(this));
    this.rewardsBtn = this.sidePanelCont.elementsList["rewardsBtn"];
    this.rewardsAnim.eventMode = "none";
    this.rewardsBtn.eventMode = "static";
    UIUtil.setClickable(this.rewardsBtn, true);
    UIUtil.addInteraction(this.rewardsBtn, this.onRewardBtnClicked.bind(this));

    this.tournamentAnim = this.sidePanelCont.elementsList["tournamentAnim"];
    this.tournamentAnim?.addEventListener("complete", this.playIdleAnim.bind(this, this.tournamentAnim));
    this.tournamentBtn = this.sidePanelCont.elementsList["tournamentBtn"];
    this.tournamentAnim.eventMode = "none";
    this.tournamentBtn.eventMode = "static";
    UIUtil.setClickable(this.tournamentBtn, true);
    UIUtil.addInteraction(this.tournamentBtn, this.onTournamentBtnClicked.bind(this));

    this.rankingAnim = this.sidePanelCont.elementsList["rankingAnim"];
    this.rankingAnim?.addEventListener("complete", this.playLeaderBoardAnim.bind(this));
    this.rankingBtn = this.sidePanelCont.elementsList["rankingBtn"];
    this.rankingAnim.eventMode = "none";
    this.rankingBtn.eventMode = "static";
    UIUtil.setClickable(this.rankingBtn, true);
    UIUtil.addInteraction(this.rankingBtn, this.onRankingBtnClicked.bind(this));

    this.lobbyAnim = this.sidePanelCont.elementsList["lobbyAnim"];
    this.lobbyAnim?.addEventListener("complete", this.playIdleAnim1.bind(this, this.lobbyAnim));
    this.lobbyBtn = this.sidePanelCont.elementsList["lobbyBtn"];
    this.lobbyAnim.eventMode = "none";
    this.lobbyBtn.eventMode = "static";
    UIUtil.setClickable(this.lobbyBtn, true);
    UIUtil.addInteraction(this.lobbyBtn, this.onLobbyBtnClicked.bind(this));

    this.arrowBtnFrame = this.arrowBtnCont.elementsList["arrowBtnFrame"];
    this.arrowBtnAnim = this.arrowBtnCont.elementsList["arrowBtnAnim"];
    this.arrowBtnAnim.interactiveChildren = true;
    this.arrowBtnAnim?.addEventListener("complete", this.onArrowAnimComplete.bind(this));

    this.arrowBtnCont.hitArea = new PIXI.Rectangle(
      this.arrowBtnFrame.x,
      this.arrowBtnFrame.y,
      this.arrowBtnFrame.width,
      this.arrowBtnFrame.height,
    );
    this.rect = UIUtil.getRectangle(UIUtil.getGameWidth() * 3, UIUtil.getGameHeight() * 3, 0x00b140);
    this.addChildAt(this.rect, 0);
    this.rect.alpha = 0;
    this.rect.visible = false;
    this.parentPointerDownHandler = this.onAnyWhereClicked.bind(this);
    UIUtil.addInteraction(this.rect, this.onAnyWhereClicked.bind(this));
    this.arrowBtnCont.interactive = true;
    UIUtil.addDownInteraction(this.arrowBtnCont, this.onButtonPress.bind(this));
    UIUtil.addMoveInteraction(this.arrowBtnCont, this.onButtonMove.bind(this));
    UIUtil.addUpInteraction(this.arrowBtnCont, this.onButtonUp.bind(this));
    UIUtil.addMouseUpOutsideInteraction(this.arrowBtnCont, this.onButtonUp.bind(this));
    UIUtil.setClickable(this.arrowBtnCont, true);
    UIUtil.addInteraction(this.arrowBtnCont, this.togglePanel.bind(this));
    this.state = 0;
    this.isPanelOpen = false;

    this.messageTextBtnCont = this.elementsList["messageTextBtnCont"];
    this.actionBtn = this.messageTextBtnCont.elementsList["actionBtn"];
    this.btnBg1 = this.messageTextBtnCont.elementsList["actionBtn"].elementsList["btnBg1"];
    this.btnTxt1 = this.messageTextBtnCont.elementsList["actionBtn"].elementsList["btnTxt1"];
    this.panelExpandCont = this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"].elementsList["panelExpandCont"];
    this.expandBtn = this.panelExpandCont.elementsList["expandBtn"];
    this.btnBg2 = this.panelExpandCont.elementsList["expandBtn"].elementsList["btnBg2"];
    this.btnTxt2 = this.panelExpandCont.elementsList["expandBtn"].elementsList["btnTxt2"];

    this.btnTxt1.interactiveChildren = false;
    this.btnTxt2.interactiveChildren = false;
    this.updateButtonShape(this.btnBg1, true, 0.5, true);
    UIUtil.setClickable(this.btnBg1, true);
    UIUtil.addInteraction(this.btnBg1, this.onLeftBtnClick.bind(this));

    this.panel1Cont = this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"].elementsList["panel1Cont"];
    this.tournamentCont = this.panel1Cont.elementsList["tournamentCont"];
    this.panel1BG = this.panel1Cont.elementsList["panel1BG"];
    this.goldenCupAnim = this.tournamentCont.elementsList["goldenCupAnim"];
    this.goldenCupAnim.addEventListener("complete", this.playIdleAnim.bind(this, this.goldenCupAnim));

    this.timeLabel = this.tournamentCont.elementsList["timeLabel"];
    if (appModel.language === "id" || appModel.language === "ms") {
      UIUtil.updateWordWrapWidth(this.timeLabel, 100, "center");
    }
    this.timerBG = this.tournamentCont.elementsList["timerBG"];
    this.timerBG.pivot.set(306, 106);
    this.timerBG.x = 290;
    this.timerText = this.tournamentCont.elementsList["timerText"];
    UIUtil.setClickable(this.panel1Cont, true);
    UIUtil.addInteraction(this.panel1Cont, this.onPanel1MaskClicked.bind(this));
    if (this.goldenCupAnim && this.goldenCupAnim.state) {
      this.goldenCupAnim.state.setAnimation(0, "idle", true);
    }
    this.worldCupCont = this.panel1Cont.elementsList["worldCupCont"];
    this.worldCupCont.visible = false;
    this.teamAText = this.worldCupCont.elementsList["teamAText"];
    this.teamAFlagSprite = this.worldCupCont.elementsList["teamAFlagSprite"];
    this.teamBText = this.worldCupCont.elementsList["teamBText"];
    this.teamBFlagSprite = this.worldCupCont.elementsList["teamBFlagSprite"];
    this.scoreText = this.worldCupCont.elementsList["scoreText"];
    this.footballTimerText = this.worldCupCont.elementsList["footballTimerText"];
    this.timerBG1 = this.worldCupCont.elementsList["timerBG"];
    this.timerBG1.pivot.set(263, 112);
    this.timerBG1.x = 263;

    this.panel2Cont = this.panelExpandCont.elementsList["panel2Cont"];
    this.panel2 = this.panel2Cont.elementsList["panel2BG"];
    this.divider = this.panel2Cont.elementsList["divider"];
    this.messageText = this.panel2Cont.elementsList["messageText"];
    this.maskRect = new PIXI.Graphics();
    this.maskRect.rect(0, 0, 500, this.actionBtn.height).fill({ color: 0xffffff });
    this.maskRect.x = 241;
    this.maskRect.y = 55;
    this.maskRect.alpha = 1;
    this.messageTextBtnCont.addChild(this.maskRect);
    this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"].mask = this.maskRect;
    this.expandBtn.x = 50;
    // this.panelExpandCont.x = -24;

    this.maskRect1 = new PIXI.Graphics();
    this.maskRect1.rect(0, 0, 350, this.actionBtn.height).fill({ color: 0xffffff });
    this.maskRect1.x = 394;
    this.maskRect1.y = 55;
    this.maskRect1.alpha = 1;
    this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"].addChild(this.maskRect1);
    this.panelExpandCont.mask = this.maskRect1;
    this.panelWidth = this.width;
    this.panelHeight = this.height;
    this.expandBtnFlag(false);
    this.panel1Flag(false);
    this.panel2Flag(false);

    UIUtil.setClickable(this.btnBg2, true);
    UIUtil.addInteraction(this.btnBg2, this.onRightBtnClick.bind(this));

    this.sidePanelCont.y = 80;
    this.messageTextBtnCont.y = 96;
    this.arrowBtnCont.y = 85;
    this.onPanelClosed();
    this.closePanel();
    let angpowConfig = {
      name: "angPowAnim", type: "Spine", spineName: "Angpow_300X300_skeleton", defaultState: "animation", loop: true, scale: 0.2, x: 395, px: 400, lx: 400, y: 110
    };
    this.angPowAnim = UIUtil.getElement(angpowConfig);
    this.panel2Cont.addChild(this.angPowAnim);
    this.angPowAnim.addEventListener("complete", this.playAngPowIdleAnim.bind(this, this.angPowAnim));
    this.angPowAnim.visible = false;
    this.isAngPowActive = false;

    this.messageInterval = setInterval(() => {
      if (this.state === 2 && this.messageText.visible) {
        this.updateMessageText();
      }
    }, 10000);

    if (!appModel.isReplayLaunch) {
      this.onSpinClickedBound = this.onAnyWhereClicked.bind(this);
      EventHandler.addEventListener(SlotEvents.SPIN_CLICKED, this.onSpinClickedBound);
      this.onSpaceKeyBound = this.onSpaceKeyPressed.bind(this);
      EventHandler.addEventListener("ON_SPACE_KEY_PRESSED", this.onSpaceKeyBound);
      this.onRedirectLobbyBound = this.redirectToLobby.bind(this);
      EventHandler.addEventListener("REDIRECT_LOBBY", this.onRedirectLobbyBound);
      this.onGameStartBound = this.callSideBarAPIs.bind(this);
      EventHandler.addEventListener(SlotEvents.SPLASH_START_CLICKED, this.onGameStartBound);
      this.onGameStartServerCallBound = this.onGameStartServerCall.bind(this);
      EventHandler.addEventListener(SlotEvents.SPLASH_START_CLICKED, this.onGameStartServerCallBound);
      this.onTournamentApiBound = this.checkActiveTournamentAPI.bind(this);
      EventHandler.addEventListener("CALL_TO_ACTIVE_TOURNAMENT_API", this.onTournamentApiBound);
      this.updateCoinCashChangeServerAmt = this.updateCoinCashChangeServerAmount.bind(this);
      EventHandler.addEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.updateCoinCashChangeServerAmt);
    }
    this.animateFootBallInterval = setInterval(() => {
      this.callFootballMatchAPIURL();
    }, 5000);
    this.animateBtnsInterval = setInterval(() => {
      this.callSideBarAPIs();
    }, 30000);

    this.boundMakeButtonClickable = this.makeButtonClickable.bind(this);
    this.modalCloseEvents = [
      "freeSpinsModalClosed",
      "newsModalClosed",
      "footballModalClosed",
      "worldCupModalClosed",
      "rewardsModalClosed",
      "tournamentModalClosed",
      "leaderboardModalClosed",
    ];

    this.modalCloseEvents.forEach((eventName) => {
      document.addEventListener(eventName, this.boundMakeButtonClickable);
    });

    this.onIframeMessageBound = this.onIframeMessage.bind(this);
    window.addEventListener("message", this.onIframeMessageBound);

    this.boundUpdateGameBalance = this.updateGameBalance.bind(this);
    this.boundHandleTournamentMessage = this.handleTournamentMessage.bind(this);
    document.addEventListener("closeTournamentModalAfterPrizeClaim", this.boundUpdateGameBalance);
    window.addEventListener("tournament-message", this.boundHandleTournamentMessage);

    this.disableAllBtns = false;

    this.onStakeChangeBound = this.animateNewSideBar.bind(this);
    EventHandler.addEventListener(SlotEvents.UPDATE_TOTALBET, this.onStakeChangeBound);
    if (appModel.isReplayLaunch) {
      this.visible = false;
    }

    this.onVisibilityChange = this.handleVisibilityChange.bind(this);
    document.addEventListener("visibilitychange", this.onVisibilityChange);

    this.arrowBtnCont.eventMode = "static";
    this.arrowBtnCont.cursor = "pointer";
    this.applyPointerCursorToInteractiveChildren(this.sidePanelCont);
    this.applyPointerCursorToInteractiveChildren(this.messageTextBtnCont);
    this.panel2Cont.eventMode = "static";
    this.panel2Cont.cursor = "pointer";
    this.rect.eventMode = "static";
    this.rect.cursor = "pointer";
  }

  private applyPointerCursorToInteractiveChildren(container: any) {
    if (!container?.children?.length) return;

    container.children.forEach((child: any) => {
      if (child?.eventMode && child.eventMode !== "none") {
        child.cursor = "pointer";
      }

      if (child?.children?.length) {
        this.applyPointerCursorToInteractiveChildren(child);
      }
    });
  }

  private attachParentPointerDownListener() {
    if (!this.parent || !this.parentPointerDownHandler) return;
    if (this.parentPointerTarget === this.parent) return;

    this.detachParentPointerDownListener();

    this.parentPointerTarget = this.parent;
    this.parentPrevEventMode = (this.parentPointerTarget as any).eventMode;
    this.parentEventModeOwned = this.parentPrevEventMode !== "static";
    this.parentPrevCursor = (this.parentPointerTarget as any).cursor;

    if (this.parentEventModeOwned) {
      (this.parentPointerTarget as any).eventMode = "static";
    }

    (this.parentPointerTarget as any).cursor = "pointer";

    this.parentPointerTarget.on("pointerdown", this.parentPointerDownHandler);
  }

  private detachParentPointerDownListener() {
    if (this.parentPointerTarget && this.parentPointerDownHandler) {
      this.parentPointerTarget.off("pointerdown", this.parentPointerDownHandler);
      if (this.parentEventModeOwned) {
        (this.parentPointerTarget as any).eventMode = this.parentPrevEventMode || "auto";
      }
      (this.parentPointerTarget as any).cursor = this.parentPrevCursor || "default";
    }

    this.parentPointerTarget = null;
    this.parentPrevEventMode = null;
    this.parentEventModeOwned = false;
    this.parentPrevCursor = null;
  }

  onPanel1MaskClicked() {
    if (this.disableAllBtns) return;
    this.disableAllButtons();
    this.setEnabled(false);
    if (this.worldCupCont && this.worldCupCont.visible) {
      this.isFootBallBtnClicked = true;
      setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("toggle-game-sidebar-ui-modal", {
            detail: { page: '/world-cup-2026/matches', show: true },
          }),
        );
      }, 500);
    } else if (this.panel1Cont && this.panel1Cont.visible) {
      this.isRankingBtnClicked = true;
      this.goldenCupAnim.playAnimation({ state: "Clicked", loop: false });
      setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("toggle-game-sidebar-ui-modal", {
            detail: { page: '/tournament', show: true },
          }),
        );
      }, 500);
    }

    if (this.uiFailsafeTimer) clearTimeout(this.uiFailsafeTimer);
    this.uiFailsafeTimer = setTimeout(() => {
      this.makeButtonClickable();
    }, 500);
  }

  updateCoinCashChangeServerAmount() {
    const mode = appModel.getCoinCashMode();
    const currencyPrefix = mode === 0 || mode === 1 ? "" : appModel.currency + " ";
    const format = (val) => Util.formatCurrency(val, true);
    let message = null;

    if (this.isAngPowActive && this.lastAngPowAmount != null) {
      message = `${Util.getContent("youHaveReceivedText")}\n${currencyPrefix}${format(this.lastAngPowAmount)}`;
    } else if (this.hasShownAirdropMessage && this.airdropMinBet != null) {
      message = `${Util.getContent("minEligibleBetMsgForRedPacket")}\n${currencyPrefix}${format(this.airdropMinBet)}`;
    }

    if (message) {
      this.rankChangeMessage = message;
      this.setMessageTextContent(message);
      this.adjustText();
    }
  }

  private setMessageTextContent(message: string) {
    const isMultiline = typeof message === "string" && message.includes("\n");
    this.messageText.anchor.set(0.5, 0.5);
    this.messageText.y = 110;
    this.messageText.text = message;
  }

  updateGameBalance(event) {
    if (event && event.detail && event.detail.balance) {
      appModel.gameInfo.balance = event.detail.balance;
      EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE, event.detail.balance);
    }
  }

  handleTournamentMessage(event: CustomEvent) {
    const payload = event?.detail?.payload;
    if (
      event?.detail?.type === "reward_claimed" &&
      payload?.claimed &&
      (payload?.type === "dayGrandPrize" || payload?.type === "dayPrize") &&
      payload?.balance
    ) {
      appModel.gameInfo.balance = payload.balance;
      EventHandler.dispatchEvent(SlotEvents.UPDATE_BALANCE, payload.balance);
    }
  }

  async fetchResponseFromAPI(url) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 8000);

    try {
      // console.log("Calling API:", url, {
      //   method: "GET",
      //   headers: { Authorization: `Bearer ${window.getToken()}` },
      //   signal: controller.signal,
      // });
      const response = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${window.getToken()}` },
        signal: controller.signal,
      });
      clearTimeout(id);
      return response.ok ? await response.json() : null;
    } catch (e) {
      clearTimeout(id);
      console.warn("API request suppressed/timed out:", e.name);
      return null;
    }
  }

  showEndTimerMsg() {
    this.timeLabel.visible = false;
    // if (.Model.GameInfo.language == "id") {
    //   UIUtil.updateTextSize(this.timerText, 27);
    // } else {
    //   UIUtil.updateTextSize(this.timerText, 31);
    // }
    this.timerText.text = Util.getContent("timerEndMsg");
    this.timerBG.y = 90;
    this.timerText.y = 101;
    this.timerText.fill = 0x000000;
  }

  playFootBallAnim() {
    this.footBallAnim.playAnimation({ state: "idle", loop: true });
  }

  playRewardAnim() {
    if (this.sidePanelData) {
      const reward = this.sidePanelData.data.reward;
      const leaderBoard = this.sidePanelData.data.leaderBoard;
      if (reward || leaderBoard) {
        this.rewardsAnim.playAnimation({ state: "Notification", loop: true });
      } else {
        this.rewardsAnim.playAnimation({ state: "idle", loop: true });
      }
    } else {
      this.rewardsAnim.playAnimation({ state: "idle", loop: true });
    }
  }

  playLeaderBoardAnim() {
    if (this.sidePanelData) {
      const leaderBoard = this.sidePanelData.data.leaderBoard;
      if (leaderBoard) {
        this.rankingAnim.playAnimation({ state: "Notification", loop: true });
      } else {
        this.rankingAnim.playAnimation({ state: "idle", loop: true });
      }
    } else {
      this.rankingAnim.playAnimation({ state: "idle", loop: true });
    }
  }

  playIdleAnim(anim) {
    anim.playAnimation({ state: "idle", loop: true });
  }

  playArrowAnim(state: string, loop: boolean) {
    this.arrowBtnAnim?.playAnimation({ state, loop });
  }

  startArrowAnimSequence(nextState: "IDLE" | "EXCL") {
    if (!this.arrowBtnAnim) return;

    if (nextState === "EXCL") {
      this.arrowAnimStage = "POWER_OUT";
      this.playArrowAnim("power_out", false);
      return;
    }

    this.arrowAnimStage = "EXCL_OUT";
    this.playArrowAnim("excl_out", false);
  }

  onArrowAnimComplete() {
    switch (this.arrowAnimStage) {
      case "POWER_OUT":
        this.arrowAnimStage = "EXCL_IN";
        this.playArrowAnim("excl_in", false);
        return;
      case "EXCL_IN":
        this.arrowAnimStage = "EXCL_IDLE";
        this.playArrowAnim("excl_idle", true);
        return;
      case "EXCL_OUT":
        this.arrowAnimStage = "POWER_IN";
        this.playArrowAnim("power_in", false);
        return;
      case "POWER_IN":
        this.arrowAnimStage = "IDLE";
        this.playArrowAnim("idle", true);
        return;
      default:
        if (this.arrowState === "EXCL") {
          this.arrowAnimStage = "EXCL_IDLE";
          this.playArrowAnim("excl_idle", true);
          return;
        }
        this.arrowAnimStage = "IDLE";
        this.playArrowAnim("idle", true);
    }
  }

  playIdleAnim1(anim) {
    anim.playAnimation({ state: "idle_notxt", loop: true });
  }

  playAngPowIdleAnim(anim) {
    anim.playAnimation({ state: "animation", loop: true });
  }

  onNewsBtnClicked() {
    this.handleMenuClick("isNewsBtnClicked", this.newsAnim, null, "/latest-news");
  }

  onFootBallBtnClicked() {
    this.handleMenuClick("isFootBallBtnClicked", this.footBallAnim, null, "/world-cup-2026/matches");
  }

  onLobbyBtnClicked() {
    this.handleMenuClick("isLobbyBtnClicked", this.lobbyAnim, null);
  }

  onRewardBtnClicked() {
    this.handleMenuClick("isRewardsBtnClicked", this.rewardsAnim, null, "/rewards");
  }

  onTournamentBtnClicked() {
    this.handleMenuClick("isTournamentBtnClicked", this.tournamentAnim, null, "/tournament");
  }

  onRankingBtnClicked() {
    this.handleMenuClick("isRankingBtnClicked", this.rankingAnim, null, "/leaderboard");
  }

  handleMenuClick(btnFlag, animObj, popupFunc, buttonType = null) {
    this.disableAllButtons();
    this.setEnabled(false);

    if (this.uiFailsafeTimer) clearTimeout(this.uiFailsafeTimer);
    this.uiFailsafeTimer = setTimeout(() => {
      this.makeButtonClickable();
    }, 500);

    if (animObj === this.lobbyAnim) {
      this.lobbyAnim.playAnimation({ state: "Clicked_notxt", loop: true });
      MessageProxy.requestLobbyURL();
      return;
    }

    animObj.playAnimation({ state: "Clicked", loop: false });

    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("toggle-game-sidebar-ui-modal", {
          detail: { page: buttonType, show: true },
        }),
      );
    }, 500);
  }

  disableAllButtons() {
    EventHandler.dispatchEvent("SIDE_PANEL_ELEMENTS_POPUP_OPENED");
    this.disableAllBtns = true;
    UIUtil.setClickable(this.newsBtn, false);
    UIUtil.setClickable(this.footBallBtn, false);
    UIUtil.setClickable(this.rewardsBtn, false);
    UIUtil.setClickable(this.lobbyBtn, false);
    UIUtil.setClickable(this.tournamentBtn, false);
    UIUtil.setClickable(this.rankingBtn, false);
  }

  onButtonPress(e) {
    this.timeoutId = setTimeout(this.enableDrag.bind(this, e), 0);
  }
  enableDrag(e) {
    this.isDragging = true;
    const pos = e.data.getLocalPosition(this);
    this.lastDragPos = pos;
    this.startDragPos = {
      pointerY: pos.y,
      arrowY: this.arrowBtnCont.y,
      sidePanelY: this.sidePanelCont.y,
    };
    this.startDocumentDragListeners();
  }

  onButtonUp() {
    this.isDragging = false;
    this.stopDocumentDragListeners();
    clearTimeout(this.timeoutId);
  }

  private applyDragMovement(pointerY: number) {
    this.setEnabled(true);
    const { isDevice, isPortrait, isLandscape } = DeviceProxy.config;

    const previousPointerY = this.lastDragPos?.y ?? this.startDragPos.pointerY;
    const dragDelta = pointerY - previousPointerY;
    let arrowY = this.arrowBtnCont.y + dragDelta;
    let rawSidePanelY = this.sidePanelCont.y + dragDelta;

    if (isDevice) {
      const scaleRef = isLandscape ? this.scale.y : this.scale.x;
      const maxArrowY = isLandscape ? UIUtil.getGameHeight() * 0.92 / scaleRef - this.arrowBtnFrame.height : UIUtil.getGameHeight() * 0.965 / scaleRef - this.arrowBtnFrame.height;
      const minArrowY = isLandscape ? -UIUtil.getGameHeight() * 0.055 : -UIUtil.getGameHeight() * 0.0325;
      arrowY = Math.max(minArrowY, Math.min(arrowY, maxArrowY));

      const maxSidePanelY = UIUtil.getGameHeight() / scaleRef - this.sidePanelCont.height;
      const minSidePanelY = Math.min(0, maxSidePanelY);
      const boundedMaxSidePanelY = Math.max(0, maxSidePanelY);
      const sidePanelY = Math.max(minSidePanelY, Math.min(rawSidePanelY, boundedMaxSidePanelY));

      this.arrowBtnCont.y = arrowY;
      this.messageTextBtnCont.y = arrowY;
      if ((this.sidePanelCont.y + this.sidePanelCont.height) * scaleRef >= UIUtil.getGameHeight()) {
        if (arrowY <= this.sidePanelCont.y) this.sidePanelCont.y = sidePanelY;
      } else {
        this.sidePanelCont.y = sidePanelY;
      }
      this.sidePanelCont.y = Math.max(minSidePanelY, Math.min(this.sidePanelCont.y, boundedMaxSidePanelY));
    } else {
      const maxArrowY = UIUtil.getGameHeight() * 0.94 / this.scale.x - this.arrowBtnFrame.height;
      const minArrowY = -this.arrowBtnFrame.height * 0.15;
      arrowY = Math.max(minArrowY, Math.min(arrowY, maxArrowY));

      const maxSidePanelY = UIUtil.getGameHeight() / this.scale.x - this.sidePanelCont.height;
      const minSidePanelY = Math.min(0, maxSidePanelY);
      const boundedMaxSidePanelY = Math.max(0, maxSidePanelY);
      const sidePanelY = Math.max(minSidePanelY, Math.min(rawSidePanelY, boundedMaxSidePanelY));

      this.arrowBtnCont.y = arrowY;
      this.messageTextBtnCont.y = arrowY;
      if ((this.sidePanelCont.y + this.sidePanelCont.height) * this.scale.x >= UIUtil.getGameHeight()) {
        if (arrowY <= this.sidePanelCont.y) this.sidePanelCont.y = sidePanelY;
      } else {
        this.sidePanelCont.y = sidePanelY;
      }
      this.sidePanelCont.y = Math.max(minSidePanelY, Math.min(this.sidePanelCont.y, boundedMaxSidePanelY));
    }

    this.lastDragPos = { y: pointerY };
  }

  onButtonMove(e) {
    if (!this.isDragging || !this.startDragPos) return;

    this.dragPos = e.data.getLocalPosition(this);
    this.applyDragMovement(this.dragPos.y);
  }

  onDocumentDragMove(event: PointerEvent) {
    if (!this.isDragging || !this.startDragPos) return;
    const app = GameProxy.config.app;
    if (!app) return;

    const canvas = app.canvas as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    const scaleX = app.screen.width / rect.width;
    const scaleY = app.screen.height / rect.height;
    const globalX = (event.clientX - rect.left) * scaleX;
    const globalY = (event.clientY - rect.top) * scaleY;
    const localPos = this.toLocal({ x: globalX, y: globalY });

    this.applyDragMovement(localPos.y);
  }

  onDocumentDragEnd() {
    this.onButtonUp();
  }

  startDocumentDragListeners() {
    if (this.isDocumentDragListening) return;
    this.isDocumentDragListening = true;
    document.addEventListener("pointermove", this.boundDocumentDragMove);
    document.addEventListener("pointerup", this.boundDocumentDragEnd);
  }

  stopDocumentDragListeners() {
    if (!this.isDocumentDragListening) return;
    this.isDocumentDragListening = false;
    document.removeEventListener("pointermove", this.boundDocumentDragMove);
    document.removeEventListener("pointerup", this.boundDocumentDragEnd);
  }

  onAnyWhereClicked() {
    if (this.isStateAnimating || this.pendingState2Timeout || this.autoOpenRetryTimer) return;

    this.closePanel();
    const allCaughtUpMsg = Util.getContent("allCaughtUpMsg");
    if (this.state === 2 && this.messageText.text !== allCaughtUpMsg && this.messageText.visible) {
      return;
    }
    clearTimeout(this.timeoutId);
    this.autoCloseSideBar();
  }

  closePanel() {
    this.detachParentPointerDownListener();
    this.rect.visible = false;
    this.isPanelOpen = false;
    EventHandler.dispatchEvent('CLOSE_PANEL');
    const { isDevice, isPortrait, isLandscape } = DeviceProxy.config;
    this.setEnabled(false);
    let sidePanel = 0;
    if (isDevice) {
      if (isPortrait) {
        this.scale.set(1);
        let hsc = (UIUtil.getGameHeight() * 0.33) / this.panelWidth;
        let wsc = (UIUtil.getGameWidth() * 0.76) / this.panelWidth;
        this.scale.set(Math.min(hsc, wsc));
        sidePanel = -(this.panelbg.width * 0.995) * this.scale.x;
      } else {
        const landscapeScale = UIUtil.getGameHeight() * 1.005 / this.panelHeight;
        this.scale.set(landscapeScale);
        sidePanel = -(this.panelbg.width * 0.995) * this.scale.x;
      }
    } else {
      this.scale.set(1);
      let hsc = (UIUtil.getGameHeight() * 0.52) / this.panelWidth;
      let wsc = (UIUtil.getGameWidth() * 0.33) / this.panelWidth;
      this.scale.set(Math.min(hsc, wsc));
      sidePanel = -this.panelbg.width * this.scale.x;
    }
    // AnimationProxy.killTweensOf(this);
    AnimationProxy.animateTween(this, {
      duration: 0.16,
      x: sidePanel,
      ease: Linear.easeNone,
      onComplete: this.onPanelClosed.bind(this),
    });
  }

  onPanelClosed() {
    this.isOpen = false;
    this.setEnabled(false);
  }

  setEnabled(flag) {
    UIUtil.setClickable(this.rect, flag);
  }

  togglePanel() {
    if (appModel.transitionActive) return;
    if (this.isOpen) {
      this.closePanel();
    } else {
      this.openPanel();
    }
  }

  openPanel() {
    this.isPanelOpen = true;
    this.attachParentPointerDownListener();
    setTimeout(() => {
      if (!this.isDestroyed) {
        this.attachParentPointerDownListener();
      }
    }, 0);
    EventHandler.dispatchEvent("OPEN_PANEL");
    const { isDevice, isPortrait, isLandscape } = DeviceProxy.config;
    // AnimationProxy.killTweensOf(this);
    AnimationProxy.animateTween(this, {
      duration: 0.16,
      x: isDevice && isLandscape ? 0 : 0,
      ease: Linear.easeNone,
      onComplete: this.onPanelOpened.bind(this),
    });
  }

  onPanelOpened() {
    // clearTimeout(this.timeoutId);
    this.isOpen = true;
    this.setEnabled(true);
  }

  onLeftBtnClick() {
    if (this.isStateAnimating) return;
    if (this.state === 1 || this.state === 2) {
      if (this.isFootballActive) {
        this.dismissedMatchTime = this.currentFootballMatchDate;
      }
    }
    if (this.state === 0) {
      this.animateToState1();
    } else if (this.state === 1 || this.state === 2) {
      this.animateToState0();
    }
  }

  onRightBtnClick() {
    if (this.isStateAnimating) return;
    if (this.state === 1) {
      this.animateToState2();
    } else if (this.state === 2) {
      this.animateToState1();
    }
  }

  animateToState0() {
    if (this.isStateAnimating) return;
    this.isStateAnimating = true;
    const wasState2 = this.state === 2;
    this.state = 0;
    this.btnTxt1.text = "»";

    const tempCont = this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"];
    let panel2CollapsedX = -this.panel2.width * 0.505;
    if (DeviceProxy.config.isDevice) {
      panel2CollapsedX = -this.panel2.width * 0.524;
    }
    AnimationProxy.killTweensOf(this.panelExpandCont);
    AnimationProxy.killTweensOf(tempCont);
    AnimationProxy.killTweensOf(this.divider);
    AnimationProxy.killTweensOf(this.messageText);
    AnimationProxy.killTweensOf(this.expandBtn);
    AnimationProxy.killTweensOf(this.goldenCupAnim);
    AnimationProxy.killTweensOf(this.timeLabel);
    AnimationProxy.killTweensOf(this.timerText);
    AnimationProxy.killTweensOf(this.timerBG);
    AnimationProxy.killTweensOf(this.worldCupCont);

    AnimationProxy.animateTween(this.messageText, {
      duration: 0.1,
      alpha: 0,
      ease: Linear.easeNone,
    });
    AnimationProxy.animateTween(this.divider, {
      duration: 0.1,
      alpha: 0,
      ease: Linear.easeNone,
    });

    const closeMainPanel = () => {
      this.maskRect1.x = -90;
      AnimationProxy.animateTween(this.goldenCupAnim, { duration: 0.15, alpha: 0 });
      AnimationProxy.animateTween(this.timeLabel, { duration: 0.15, alpha: 0 });
      AnimationProxy.animateTween(this.timerText, { duration: 0.15, alpha: 0 });
      AnimationProxy.animateTween(this.timerBG, { duration: 0.15, alpha: 0 });
      AnimationProxy.animateTween(this.worldCupCont, { duration: 0.15, alpha: 0 });
      AnimationProxy.animateTween(this.expandBtn, { duration: 0.25, alpha: 0 });

      AnimationProxy.animateTween(tempCont, {
        duration: 0.2,
        x: -200,
        ease: Linear.easeNone,
        onComplete: () => {
          this.expandBtnFlag(false);
          this.panel2Flag(false);
          this.divider.visible = false;
          this.messageText.visible = false;
          this.goldenCupAnim.visible = false;
          this.timeLabel.visible = false;
          this.timerText.visible = false;
          this.timerBG.visible = false;
          this.worldCupCont.visible = false;
          this.updateButtonShape(this.btnBg1, true, 0.5, true);
          this.updateButtonShape(this.btnBg2, true);
          tempCont.alpha = 1;
          this.isStateAnimating = false;
        },
      });
    };

    if (wasState2) {
      AnimationProxy.animateTween(this.panelExpandCont, {
        duration: 0.2,
        x: panel2CollapsedX,
        ease: Linear.easeNone,
        onComplete: closeMainPanel,
      });
      return;
    }

    closeMainPanel();
  }

  animateToState2() {
    if (this.isStateAnimating) return;
    this.isStateAnimating = true;
    this.state = 2;

    this.btnTxt1.text = "«";
    this.btnTxt2.text = "‹";

    this.updateButtonShape(this.btnBg1, false, 0.9, true);
    this.updateButtonShape(this.btnBg2, true, 0.9);
    this.expandBtnFlag(true);
    this.panel2Flag(true);
    this.divider.visible = true;
    this.divider.alpha = 0;
    this.messageText.visible = true;
    this.messageText.alpha = 0;

    AnimationProxy.killTweensOf(this.panelExpandCont);
    AnimationProxy.killTweensOf(this.divider);
    AnimationProxy.killTweensOf(this.messageText);
    this.updateMessageText();
    AnimationProxy.animateTween(this.panelExpandCont, {
      duration: 0.2,
      x: 95,
      ease: Power2.easeOut,
      onComplete: () => {
        this.isStateAnimating = false;
      },
    });

    AnimationProxy.animateTween(this.divider, {
      duration: 0.2,
      alpha: 0.5,
      delay: 0.1,
      ease: Linear.easeNone,
    });
    AnimationProxy.animateTween(this.messageText, {
      duration: 0.2,
      alpha: 1,
      delay: 0.1,
      ease: Linear.easeNone,
    });
  }

  animateToState1() {
    if (this.isStateAnimating) return;
    this.isStateAnimating = true;
    const wasState2 = this.state === 2;
    this.state = 1;

    this.btnTxt1.text = "‹";
    this.btnTxt2.text = "›";

    this.updateButtonShape(this.btnBg1, false, 0.9, true);
    this.updateButtonShape(this.btnBg2, true, 0.9);
    this.expandBtnFlag(true);
    this.expandBtn.visible = true;
    AnimationProxy.animateTween(this.expandBtn, {
      duration: 0.25,
      alpha: 1,
      ease: Linear.easeNone,
    });

    const tempCont = this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"];
    let panel2CollapsedX = -this.panel2.width * 0.505;
    if (DeviceProxy.config.isDevice) {
      panel2CollapsedX = -this.panel2.width * 0.524;
    }
    AnimationProxy.killTweensOf(tempCont);
    AnimationProxy.killTweensOf(this.panelExpandCont);
    AnimationProxy.killTweensOf(this.divider);
    AnimationProxy.killTweensOf(this.messageText);
    AnimationProxy.killTweensOf(this.goldenCupAnim);
    AnimationProxy.killTweensOf(this.timeLabel);
    AnimationProxy.killTweensOf(this.timerText);
    AnimationProxy.killTweensOf(this.timerBG);
    AnimationProxy.killTweensOf(this.worldCupCont);

    let isTournamentActive = true;
    let now = new Date().getTime();
    let start = new Date(this.tournamentStartTime).getTime();
    let end = new Date(this.tournamentEndTime).getTime();
    if (this.tournamentData === null) {
      isTournamentActive = false;
    } else if (this.tournamentStartTime && this.tournamentEndTime) {
      isTournamentActive = (now >= start && now <= end) || (now < start);
    }

    if (this.isFootballActive) {
      this.tournamentCont.visible = false;
      this.worldCupCont.visible = true;
      this.worldCupCont.alpha = wasState2 ? this.worldCupCont.alpha : 0;
      this.messageText.visible = false;
    } else {
      this.tournamentCont.visible = true;
      this.worldCupCont.visible = false;
      this.goldenCupAnim.visible = true;
      this.timeLabel.visible = isTournamentActive;
      this.timerText.visible = true;
      this.timerBG.visible = true;
    }

    this.messageText.visible = false;

    if (wasState2) {
      AnimationProxy.animateTween(this.divider, {
        duration: 0.1,
        alpha: 0,
        ease: Linear.easeNone,
      });
      AnimationProxy.animateTween(this.messageText, {
        duration: 0.1,
        alpha: 0,
        ease: Linear.easeNone,
      });

      if (this.isFootballActive) {
        this.worldCupCont.alpha = 1;
      } else {
        this.goldenCupAnim.alpha = 1;
        this.timeLabel.alpha = isTournamentActive ? 1 : 0;
        this.timerText.alpha = 1;
        this.timerBG.alpha = 1;
      }

      AnimationProxy.animateTween(this.panelExpandCont, {
        duration: 0.2,
        x: panel2CollapsedX,
        ease: Power2.easeOut,
        onComplete: () => {
          this.panel2Flag(false);
          this.divider.visible = false;
          this.isStateAnimating = false;
        },
      });
    } else {
      if (isTournamentActive) {
        if (now >= start && now <= end) {
          this.timeLabel.text = Util.getContent("timeLeftHeading");
        } else if (now < start) {
          this.timeLabel.text = Util.getContent("startInHeading");
        }
      }
      tempCont.alpha = 1;
      this.maskRect1.x = 394;

      if (this.isFootballActive) {
        this.worldCupCont.alpha = 0;
        AnimationProxy.animateTween(this.worldCupCont, {
          duration: 0.2,
          alpha: 1,
          delay: 0.1,
          ease: Linear.easeNone,
        });
      } else {
        this.goldenCupAnim.alpha = 0;
        this.timeLabel.alpha = isTournamentActive ? 0 : 1;
        this.timerText.alpha = 0;
        this.timerBG.alpha = 0;

        AnimationProxy.animateTween(this.goldenCupAnim, {
          duration: 0.2,
          alpha: 1,
          delay: 0.1,
          ease: Linear.easeNone,
        });
        if (isTournamentActive) {
          AnimationProxy.animateTween(this.timeLabel, {
            duration: 0.2,
            alpha: 1,
            delay: 0.1,
            ease: Linear.easeNone,
          });
        }
        AnimationProxy.animateTween(this.timerText, {
          duration: 0.2,
          alpha: 1,
          delay: 0.1,
          ease: Linear.easeNone,
        });
        AnimationProxy.animateTween(this.timerBG, {
          duration: 0.2,
          alpha: 1,
          delay: 0.1,
          ease: Linear.easeNone,
        });
      }

      AnimationProxy.animateTween(tempCont, {
        duration: 0.2,
        x: 0,
        ease: Power2.easeOut,
        onComplete: () => {
          this.panel1Cont.x = 8;
          this.maskRect1.x = 394;
          this.panel2Flag(false);
          this.isStateAnimating = false;
        },
      });
    }
  }

  expandBtnFlag(flag: boolean) {
    this.btnTxt2.visible = flag;
    this.btnBg2.visible = flag;
  }

  panel1Flag(flag: boolean) {
    if (!flag) {
      this.messageTextBtnCont.elementsList["tempMessageTextBtnCont"].x = -200;
      this.panel1Cont.x = 8;
      this.panel1BG.x = 234;
    }
  }

  panel2Flag(flag: boolean) {
    if (!flag) {
      this.panel2Cont.x = -63;
    }
    this.panel2Cont.visible = flag;
  }

  updateMessageText() {
    this.messageText.style.wordWrap = true;
    if (this.isAngPowActive) {
      this.angPowAnim.visible = true;
      this.messageText.style.wordWrapWidth = PANEL2_WIDTH / 2.5;
      this.adjustText();
    } else {
      this.angPowAnim.visible = false;
      if (this.angPowAnim.state) {
        this.angPowAnim.state.clearTracks();
      }
      this.messageText.style.wordWrapWidth = PANEL2_WIDTH / 2.5;
      this.adjustText();
    }

    if (this.rankChangeMessage) {
      this.setMessageTextContent(this.rankChangeMessage);
      this.adjustText();

      return;
    }

    let finalMessage = Util.getContent("allCaughtUpMsg");

    let currentGame = GameProxy.config.gameId;
    let isGameEligible = false;
    if (this.tournamentEligibleGames && this.tournamentEligibleGames.length > 0) {
      isGameEligible = this.tournamentEligibleGames.some((game) => game.gameAlias === currentGame);
    }
    if (isGameEligible) {
      if (this.tournamentData) {
        let isTournamentEnded = false;
        if (this.tournamentEndTime) {
          isTournamentEnded = new Date().getTime() > new Date(this.tournamentEndTime).getTime();
        }
        if (!isTournamentEnded) {
          let totalBet = Number(appModel.getTotalBet());
          let minBet = Number(this.tournamentData[0].minBet);
          let maxBet = Number(this.tournamentData[0].maxBet);

          if (totalBet < minBet) {
            this.setMessageTextContent(Util.getContent("minEligibleBetMsg") + " " + minBet);
            this.adjustText();
            return;
          }

          if (totalBet > maxBet) {
            this.setMessageTextContent(Util.getContent("maxEligibleBetMsg") + " " + maxBet);
            this.adjustText();
            return;
          }
        }
      }
    }

    this.setMessageTextContent(finalMessage);
    this.adjustText();

  }

  updateButtonShape(graphicsObj, isRightRounded, alpha = 0.9, isLeftRounded = false) {
    graphicsObj.clear();
    graphicsObj.beginFill(0x000000, alpha);

    const w = BTN_WIDTH;
    const h = HEIGHT;
    const r = 10;
    const hornSize = 3;
    const spikeHeight = 7;

    if (isLeftRounded) {
      graphicsObj.moveTo(-hornSize, 0);
      graphicsObj.lineTo(w - (isRightRounded ? r : 0), 0);
    } else {
      graphicsObj.moveTo(0, 0);
      graphicsObj.lineTo(w - (isRightRounded ? r : 0), 0);
    }

    if (isRightRounded) {
      graphicsObj.quadraticCurveTo(w, 0, w, r);
      graphicsObj.lineTo(w, h - r);
      graphicsObj.quadraticCurveTo(w, h, w - r, h);
    } else {
      graphicsObj.lineTo(w, 0);
      graphicsObj.lineTo(w, h);
      graphicsObj.lineTo(w, h);
    }

    if (isLeftRounded) {
      graphicsObj.lineTo(-hornSize, h);
      graphicsObj.quadraticCurveTo(0, h, 0, h - spikeHeight);
      graphicsObj.lineTo(0, spikeHeight);
      graphicsObj.quadraticCurveTo(0, 0, -hornSize, 0);
    } else {
      graphicsObj.lineTo(0, h);
      graphicsObj.lineTo(0, 0);
    }

    graphicsObj.endFill();
  }

  protected resizeView(): void {
    super.resizeView();
    if (this.isDragging) return;
    const { isDevice, isPortrait, isLandscape } = DeviceProxy.config;
    if (isDevice) {
      if (!this.isPanelOpen) {
        setTimeout(() => {
          if (this.isDestroyed) return;
          this.resizeView();
        }, 1);
      }
      if (isPortrait) {
        this.sidePanelCont.x = 0;
        this.sidePanelCont.y = 114;
        this.arrowBtnCont.x = 5;
        this.arrowBtnCont.y = 99;
        this.messageTextBtnCont.x = 20;
        this.messageTextBtnCont.y = 100;

        this.scale.set(1);
        let hsc = (UIUtil.getGameHeight() * 0.33) / this.panelWidth;
        let wsc = (UIUtil.getGameWidth() * 0.76) / this.panelWidth;
        this.scale.set(Math.min(hsc, wsc));
        if (this.isPanelOpen) {
          this.openPanel();
        } else {
          this.x = -(this.panelbg.width * 0.995) * this.scale.x;
        }
      } else {
        this.sidePanelCont.y = -1;
        this.arrowBtnCont.x = 5;
        this.arrowBtnCont.y = 70;
        this.messageTextBtnCont.x = 20;
        this.messageTextBtnCont.y = 71;
        this.y = 0;

        const landscapeScale = UIUtil.getGameHeight() * 1.004 / this.panelHeight;
        this.scale.set(landscapeScale);
        if (this.isPanelOpen) {
          this.openPanel();
        } else {
          this.x = -(this.panelbg.width * 0.995) * this.scale.x;
        }
      }
    } else {
      this.sidePanelCont.x = 0;
      this.sidePanelCont.y = 120;
      this.arrowBtnCont.x = 4;
      this.arrowBtnCont.y = 102;
      this.messageTextBtnCont.y = 103.5;
      this.messageTextBtnCont.x = 19;
      this.scale.set(1);
      let hsc = (UIUtil.getGameHeight() * 0.52) / this.panelWidth;
      let wsc = (UIUtil.getGameWidth() * 0.33) / this.panelWidth;
      this.scale.set(Math.min(hsc, wsc));
      if (this.isPanelOpen) {
        this.openPanel();
      } else {
        this.x = -this.panelbg.width * this.scale.x;
      }
    }
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────────

  destroy() {
    this.isDestroyed = true;
    this.detachParentPointerDownListener();
    this.stopDocumentDragListeners();
    this.stopAllIntervals();
    EventHandler.removeEventListener("REDIRECT_LOBBY", this.onRedirectLobbyBound);
    EventHandler.removeEventListener(SlotEvents.SPIN_CLICKED, this.onSpinClickedBound);
    EventHandler.removeEventListener("ON_SPACE_KEY_PRESSED", this.onSpaceKeyBound);
    EventHandler.removeEventListener(SlotEvents.SPLASH_START_CLICKED, this.onGameStartBound);
    EventHandler.removeEventListener(SlotEvents.SPLASH_START_CLICKED, this.onGameStartServerCallBound);
    EventHandler.removeEventListener("CALL_TO_ACTIVE_TOURNAMENT_API", this.onTournamentApiBound);
    EventHandler.removeEventListener(SlotEvents.COIN_CASH_MODE_CHANGED, this.updateCoinCashChangeServerAmt);
    EventHandler.removeEventListener(SlotEvents.UPDATE_TOTALBET, this.onStakeChangeBound);
    this.modalCloseEvents?.forEach((e) => document.removeEventListener(e, this.boundMakeButtonClickable));
    document.removeEventListener("closeTournamentModalAfterPrizeClaim", this.boundUpdateGameBalance);
    window.removeEventListener("tournament-message", this.boundHandleTournamentMessage);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    if (this.sseSource) {
      this.sseSource.close();
      this.sseSource = null;
    }
    super.destroy();
  }

  stopAllIntervals() {
    if (this.animateFootBallInterval) {
      clearInterval(this.animateFootBallInterval);
      this.animateFootBallInterval = null;
    }
    if (this.animateBtnsInterval) {
      clearInterval(this.animateBtnsInterval);
      this.animateBtnsInterval = null;
    }
    if (this.messageIntervalId) {
      clearInterval(this.messageIntervalId);
      this.messageIntervalId = null;
    }
    if (this.messageInterval) {
      clearInterval(this.messageInterval);
      this.messageInterval = null;
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = null;
    }
    if (this.autoOpenRetryTimer) {
      clearTimeout(this.autoOpenRetryTimer);
      this.autoOpenRetryTimer = null;
    }
    if (this.autoCloseRetryTimer) {
      clearTimeout(this.autoCloseRetryTimer);
      this.autoCloseRetryTimer = null;
    }
    if (this.pendingState2Timeout) {
      clearTimeout(this.pendingState2Timeout);
      this.pendingState2Timeout = null;
    }
    if (this.footballTimerInterval) {
      clearInterval(this.footballTimerInterval);
      this.footballTimerInterval = null;
    }
    if (this.uiFailsafeTimer) {
      clearTimeout(this.uiFailsafeTimer);
      this.uiFailsafeTimer = null;
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  handleVisibilityChange() {
    if (document.hidden) {
      this.skipFootballAutoOpenOnVisibilityResume = this.isFootballActive;
      // this.stopAllIntervals();
    } else {
      setTimeout(() => {
        if (this.isDestroyed) return;

        // if (App && App.renderer) {
        //   App.renderer.render(App.stage);
        // }

        this.startAllIntervals();
        this.callSideBarAPIs();

        const animations = [this.newsAnim, this.footBallAnim, this.rewardsAnim, this.tournamentAnim, this.rankingAnim];
        animations.forEach((anim) => {
          if (anim && anim.state && anim.visible) {
            anim.state.update(0);
          }
        });
      }, 150);
    }
    this.resizeView();
  }

  startAllIntervals() {
    if (!this.animateFootBallInterval) {
      this.animateFootBallInterval = setInterval(() => {
        this.callFootballMatchAPIURL();
      }, 5000);
    }
    if (!this.animateBtnsInterval) {
      this.animateBtnsInterval = setInterval(() => {
        this.callSideBarAPIs();
      }, 30000);
    }
    if (!this.messageInterval) {
      this.messageInterval = setInterval(() => {
        if (this.state === 2 && this.messageText.visible) {
          this.updateMessageText();
        }
      }, 10000);
    }
    this.startTournamentTimer();
    this.startFootballTimer();
  }

  // ─── Lobby Redirect ──────────────────────────────────────────────────────────

  redirectToLobby(data: any) {
    const homeUrl: string = data?.homeUrl ?? data?.homeURL ?? "";
    if (!homeUrl) return;

    const isFullscreen = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );

    if (isFullscreen) {
      void (
        document.exitFullscreen?.() ??
        (document as any).webkitExitFullscreen?.() ??
        (document as any).mozCancelFullScreen?.() ??
        (document as any).msExitFullscreen?.()
      );
      setTimeout(() => window.location.assign(homeUrl), 200);
    } else {
      window.location.assign(homeUrl);
    }
  }

  // ─── Button state reset after modal close ────────────────────────────────────

  makeButtonClickable() {
    this.isNewsBtnClicked = false;
    this.isFootBallBtnClicked = false;
    this.isRewardsBtnClicked = false;
    this.isLobbyBtnClicked = false;
    this.isTournamentBtnClicked = false;
    this.isRankingBtnClicked = false;
    UIUtil.setClickable(this.newsBtn, true);
    UIUtil.setClickable(this.footBallBtn, true);
    UIUtil.setClickable(this.rewardsBtn, true);
    UIUtil.setClickable(this.lobbyBtn, true);
    UIUtil.setClickable(this.tournamentBtn, true);
    UIUtil.setClickable(this.rankingBtn, true);
    this.disableAllBtns = false;
    if (this.isOpen) {
      this.setEnabled(true);
    } else {
      this.setEnabled(false);
    }
    EventHandler.dispatchEvent("SIDE_PANEL_ELEMENTS_POPUP_CLOSED");
  }

  onSpaceKeyPressed() {
    if (!this.disableAllBtns) {
      this.onAnyWhereClicked();
    }
  }

  // ─── Sidebar API calls ───────────────────────────────────────────────────────

  callSideBarAPIs() {
    if (appModel.isReplayLaunch) return;
    const now = Date.now();
    if (this.lastApiCallTime && now - this.lastApiCallTime < 25000) return;
    this.lastApiCallTime = now;
    this.animateBtns();
    this.checkActiveTournamentAPI();
  }

  callClaimStatusAPI() {
    if (appModel.isReplayLaunch) return;
    const url = window.sidePanelAPIURL?.();
    if (!url) return;
    this.fetchSidePanelAPI(url).then((responseData) => {
      if (this.isDestroyed) return;
      this.sidePanelData = responseData;
      this.updateArrowLogic();
    });
  }

  animateBtns() {
    this.callClaimStatusAPI();
    if (this.sidePanelData) {
      const pfs = this.sidePanelData.data.pfs;
      const reward = this.sidePanelData.data.reward;
      const leaderBoard = this.sidePanelData.data.leaderBoard;
      if (pfs || reward || leaderBoard) {
        if (reward || leaderBoard) {
          this.rewardsAnim.playAnimation({ state: "Notification", loop: true });
        }
        if (leaderBoard) {
          this.rankingAnim.playAnimation({ state: "Notification", loop: true });
        }
      } else {
        this.footBallAnim.playAnimation({ state: "idle", loop: true });
        this.rewardsAnim.playAnimation({ state: "idle", loop: true });
      }
    } else {
      this.footBallAnim.playAnimation({ state: "idle", loop: true });
      this.rewardsAnim.playAnimation({ state: "idle", loop: true });
    }
  }

  async fetchSidePanelAPI(url: string): Promise<any> {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${window.getToken?.()}` },
      });
      if (response.ok) return await response.json();
    } catch (e) {
      console.warn("SidePanel API error:", e);
    }
    return null;
  }

  updateArrowLogic() {
    if (!this.sidePanelData) return;
    const { pfs, reward, leaderBoard } = this.sidePanelData.data ?? {};
    if (pfs || reward || leaderBoard) {
      if (this.arrowState === "EXCL") return;
      this.arrowState = "EXCL";
      this.startArrowAnimSequence("EXCL");
    } else {
      if (this.arrowState === "IDLE") return;
      this.arrowState = "IDLE";
      this.startArrowAnimSequence("IDLE");
    }
  }

  // ─── Tournament API ──────────────────────────────────────────────────────────

  checkActiveTournamentAPI() {
    const url = window.getActiveTournamentsAPIURL?.();
    if (!url) return;
    this.fetchAPIWithTimeout(url).then((data) => {
      if (this.isDestroyed) return;
      this.checkPlayerTournamentValidation(data);
    });
  }

  async fetchAPIWithTimeout(url: string): Promise<any> {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${window.getToken?.()}` },
        signal: controller.signal,
      });
      clearTimeout(id);
      return response.ok ? await response.json() : null;
    } catch (e) {
      clearTimeout(id);
      return null;
    }
  }

  checkPlayerTournamentValidation(data) {
    this.tournamentTimeLeft = 0;
    const isCurrentFootballMatchDismissed =
      this.isFootballActive &&
      !!this.currentFootballMatchDate &&
      this.dismissedMatchTime === this.currentFootballMatchDate;
    const shouldPreserveWorldCupState =
      this.isFootballActive && this.worldCupCont?.visible && (this.state === 1 || this.state === 2);
    if (data && data.dailyTournaments && data.dailyTournaments.length > 0) {
      this.tournamentData = data.dailyTournaments;
      this.dailyTournamentId = this.tournamentData[0]._id;
      this.tournamentStartTime = this.tournamentData[0].startTime;
      this.tournamentEndTime = this.tournamentData[0].endTime;
      this.tournamentEligibleGames = this.tournamentData[0].allowedGames;
      this.startTournamentTimer();
      this.checkDayLeaderBoardAPI();
      if (this.tournamentTimeLeft > 0) {
        if (this.state === 0 && !isCurrentFootballMatchDismissed) {
          this.animateToState1();
          if (this.autoCloseTimer) clearTimeout(this.autoCloseTimer);
          this.autoCloseTimer = setTimeout(this.autoCloseSideBar.bind(this), 10000);
        }
      } else {
        if (this.state !== 0 && !shouldPreserveWorldCupState) {
          this.animateToState0();
        }
      }
    } else {
      this.tournamentData = null;
      this.showEndTimerMsg();
      if (this.state !== 0 && !shouldPreserveWorldCupState) {
        this.animateToState0();
      }
    }
  }

  animateNewSideBar() {
    let totalBet = Number(appModel.getTotalBet());
    let triggeredAirdropMessage = false;

    if (this.airdropData && this.airdropMinBet) {
      if (totalBet < this.airdropMinBet) {
        this.showAirdropMinBetMessage();
        triggeredAirdropMessage = true;
      } else {
        this.hasShownAirdropMessage = false;
        if (
          this.rankChangeMessage &&
          this.rankChangeMessage.includes(Util.getContent("minEligibleBetMsgForRedPacket"))
        ) {
          this.rankChangeMessage = null;
        }
      }
    }

    if (!this.tournamentData) {
      if (!triggeredAirdropMessage && this.state === 2) {
        this.updateMessageText();
      }
      return;
    }

    let currentGame = GameProxy.config.gameId;
    let isGameEligible = false;

    if (this.tournamentEligibleGames && this.tournamentEligibleGames.length > 0) {
      isGameEligible = this.tournamentEligibleGames.some((game) => game.gameAlias === currentGame);
    }

    if (isGameEligible) {
      let isTournamentEnded = false;
      if (this.tournamentEndTime) {
        isTournamentEnded = new Date().getTime() > new Date(this.tournamentEndTime).getTime();
      }
      if (!isTournamentEnded) {
        let minBet = Number(this.tournamentData[0].minBet);
        let maxBet = Number(this.tournamentData[0].maxBet);

        if (totalBet < minBet || totalBet > maxBet) {
          this.autoOpenSideBar();
        } else {
          if (!triggeredAirdropMessage) this.updateMessageText();
        }
      } else {
        if (!triggeredAirdropMessage) this.updateMessageText();
      }
    } else {
      if (!triggeredAirdropMessage) this.updateMessageText();
    }
  }

  startTournamentTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (!this.tournamentData || !this.tournamentStartTime || !this.tournamentEndTime) {
      return;
    }

    // this.tournamentStartTime = "2026-01-13T16:00:00.000Z";
    // this.tournamentEndTime = "2026-01-16T16:00:00.000Z";

    const startTimeMs = new Date(this.tournamentStartTime).getTime();
    const endTimeMs = new Date(this.tournamentEndTime).getTime();

    const updateTimer = () => {
      const now = new Date().getTime();

      if (now < startTimeMs) {
        this.tournamentTimeLeft = Math.floor((startTimeMs - now) / 1000);
        this.updateTimerDisplay();
      } else if (now >= startTimeMs && now <= endTimeMs) {
        this.tournamentTimeLeft = Math.floor((endTimeMs - now) / 1000);
        this.updateTimerDisplay();
      } else {
        this.showEndTimerMsg();
      }
    };

    updateTimer();
    this.timerInterval = setInterval(updateTimer, 1000);
  }

  updateTimerDisplay() {
    const days = Math.floor(this.tournamentTimeLeft / (3600 * 24));
    const hours = Math.floor((this.tournamentTimeLeft % (3600 * 24)) / 3600);
    const minutes = Math.floor((this.tournamentTimeLeft % 3600) / 60);
    const seconds = Math.floor(this.tournamentTimeLeft % 60);

    let timeString = "";

    if (days > 0) {
      timeString = `${days}d ${hours.toString().padStart(2, '0')}h`;
    } else if (hours > 0) {
      timeString = `${hours}h ${minutes.toString().padStart(2, '0')}m`;
    } else {
      timeString = `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
    }

    this.timerText.text = timeString;
  }

  onGameStartServerCall() {
    this.callServerNotificationAPI();
    this.callAirdropInfoAPIURL();
    this.callFootballMatchAPIURL();
  }

  callAirdropInfoAPIURL() {
    const url = window.airdropInfoAPIURL();
    this.getAirdropInfoAPI(url);
  }

  getAirdropInfoAPI(url) {
    this.fetchResponseFromAirdropAPI(url).then((responseData) => {
      if (this.isDestroyed) return;
      this.checkAirdropApi(responseData);
    });
  }

  async fetchResponseFromAirdropAPI(url) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${window.getToken()}` },
        signal: controller.signal,
      });
      clearTimeout(id);
      return response.ok ? await response.json() : null;
    } catch (e) {
      clearTimeout(id);
      console.warn("API request suppressed/timed out:", e.name);
      return null;
    }
  }

  checkAirdropApi(data) {
    if (!data || !data.airdrop) return;

    this.airdropData = data;
    this.airdropMinBet = Number(this.airdropData.airdrop.minBet);
    let currentTotalBet = Number(appModel.getTotalBet());
    this.isAngPowActive = false;

    if (currentTotalBet < this.airdropMinBet) {
      this.showAirdropMinBetMessage();
    } else {
      this.hasShownAirdropMessage = false;
      if (this.rankChangeMessage && this.rankChangeMessage.includes(Util.getContent("minEligibleBetMsgForRedPacket"))) {
        this.rankChangeMessage = null;
      }
    }
  }

  showAirdropMinBetMessage() {
    this.isAngPowActive = false;
    this.hasShownAirdropMessage = true;
    this.angPowAnim.visible = false;
    if (this.angPowAnim.state) {
      this.angPowAnim.state.clearTracks();
    }

    const minBetAmt = Util.formatCurrency(this.airdropMinBet, true);
    const mode = appModel.getCoinCashMode();
    const currencyPrefix = mode === 0 || mode === 1 ? "" : appModel.currency + " ";

    this.rankChangeMessage = `${Util.getContent("minEligibleBetMsgForRedPacket")}\n${currencyPrefix}${minBetAmt}`;
    this.setMessageTextContent(this.rankChangeMessage);

    this.autoOpenSideBar();
    this.adjustText();
  }

  clearTournamentTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  checkDayLeaderBoardAPI() {
    if (!this.dailyTournamentId || !this.tournamentData) return;
    const baseUrl = window.getDayLeaderBoardAPIURL?.();
    if (!baseUrl) return;
    const startTime = this.getTournamentStartTime();
    const url = `${baseUrl}?dailyTournamentId=${this.dailyTournamentId}&startTime=${encodeURIComponent(startTime)}`;
    this.fetchAPIWithTimeout(url).then((data) => {
      if (!this.isDestroyed) this.checkForPlayerPos(data);
    });
  }

  getDayLeaderBoardAPI(url) {
    this.fetchResponseFromAPI(url).then((responseData) => {
      if (this.isDestroyed) return;
      this.checkForPlayerPos(responseData);
    });
  }

  getTournamentStartTime(): string {
    const serverTime = new Date(this.tournamentStartTime);
    const target = new Date();
    target.setUTCHours(
      serverTime.getUTCHours(),
      serverTime.getUTCMinutes(),
      serverTime.getUTCSeconds(),
      serverTime.getUTCMilliseconds(),
    );
    if (Date.now() < target.getTime()) target.setUTCDate(target.getUTCDate() - 1);
    return target.toISOString();
  }

  checkForPlayerPos(data) {
    let currentGame = GameProxy.config.gameId;
    let isGameEligible = false;

    if (this.tournamentEligibleGames && this.tournamentEligibleGames.length > 0) {
      isGameEligible = this.tournamentEligibleGames.some((game) => game.gameAlias === currentGame);
    }

    if (isGameEligible) {
      if (data && data.playerDetails) {
        const playerDetails = data.playerDetails;
        const currentRank = playerDetails.rank;
        if (this.playerLastRank !== null && this.playerLastRank !== undefined) {
          if (currentRank < this.playerLastRank) {
            this.rankChangeMessage = Util.getContent("incrementRankMsg") + currentRank;
            this.isAngPowActive = false;
            this.autoOpenSideBar();
          } else if (currentRank > this.playerLastRank) {
            this.rankChangeMessage = Util.getContent("decrementRankMsg") + currentRank;
            this.isAngPowActive = false;
            this.autoOpenSideBar();
          }
        }
        this.playerLastRank = currentRank;
      } else {
        if (this.playerLastRank !== null) {
          this.playerLastRank = null;
        }
      }
    }
  }

  adjustText() {
    this.panel2.width = 240;
    this.messageText.x = this.angPowAnim.visible ? 497 : 470;
    if (this.state == 1) {
      this.panelExpandCont.x = 1.5;
      this.expandBtn.x = 50;
    } else {
      this.expandBtn.x = this.panel2Cont.x + this.panel2.width * 0.982;
    }
  }

  autoOpenSideBar() {
    if (this.isStateAnimating) {
      if (this.autoOpenRetryTimer) clearTimeout(this.autoOpenRetryTimer);
      this.autoOpenRetryTimer = setTimeout(this.autoOpenSideBar.bind(this), 100);
      return;
    }
    this.autoOpenRetryTimer = null;

    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = null;
    }

    const hasPanel2Message = this.isAngPowActive ||
      this.rankChangeMessage !== null ||
      this.isBetOutOfTournamentRange();
    const shouldOpenPanel2 = !this.isFootballActive || hasPanel2Message;

    if (this.state === 0) {
      this.animateToState1();

      if (shouldOpenPanel2) {
        if (this.pendingState2Timeout) clearTimeout(this.pendingState2Timeout);
        this.pendingState2Timeout = setTimeout(() => {
          this.pendingState2Timeout = null;
          if (this.isDestroyed) return;
          if (this.state === 1) {
            this.animateToState2();
          }
        }, 300);
      }

    } else if (this.state === 1 && shouldOpenPanel2) {
      this.animateToState2();
    } else if (this.state === 2) {
      if (this.isFootballActive && !hasPanel2Message) {
        this.animateToState1();
      } else {
        this.updateMessageText();
      }
    }

    const timeoutDuration = this.isAngPowActive ? 7000 : 10000;
    if (this.worldCupCont.visible && this.state !== 2 && !hasPanel2Message) return;

    this.autoCloseTimer = setTimeout(() => {
      this.autoCloseSideBar();
    }, timeoutDuration);
  }

  isBetOutOfTournamentRange() {
    if (!this.tournamentData) return false;
    let currentGame = GameProxy.config.gameId;
    let isGameEligible = false;

    if (this.tournamentEligibleGames && this.tournamentEligibleGames.length > 0) {
      isGameEligible = this.tournamentEligibleGames.some(game => game.gameAlias === currentGame);
    }

    if (!isGameEligible) return false;

    if (this.tournamentEndTime) {
      let isTournamentEnded = new Date().getTime() > new Date(this.tournamentEndTime).getTime();
      if (isTournamentEnded) return false;
    }

    let totalBet = Number(appModel.getTotalBet());
    let minBet = Number(this.tournamentData[0].minBet);
    let maxBet = Number(this.tournamentData[0].maxBet);

    return (totalBet < minBet || totalBet > maxBet);
  }

  autoCloseSideBar() {
    if (this.isStateAnimating) {
      if (this.autoCloseRetryTimer) clearTimeout(this.autoCloseRetryTimer);
      this.autoCloseRetryTimer = setTimeout(this.autoCloseSideBar.bind(this), 100);
      return;
    }

    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
      this.autoCloseTimer = null;
    }

    this.rankChangeMessage = null;
    this.isAngPowActive = false;
    this.lastAngPowAmount = null;

    this.angPowAnim.visible = false;
    if (this.angPowAnim.state) {
      this.angPowAnim.state.clearTracks();
    }

    if (this.isFootballActive) {
      if (this.state === 2) {
        this.animateToState1();
      } else if (this.state === 1 && this.tournamentCont.visible) {
        this.animateToState1();
      }
    } else {
      if (this.state !== 0) {
        this.animateToState0();
      }
    }
  }

  callServerNotificationAPI() {
    const url = window.serverNotificationAPIURL?.();
    if (!url) return;
    const tabId = this.uuidv4();
    this.checkToStartSSEConnection(`${url}?token=${window.getToken?.()}&tabId=${tabId}`);
  }

  uuidv4(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  checkToStartSSEConnection(url) {
    if (this.isDestroyed) return;

    if (this.sseSource) {
      this.sseSource.close();
    }

    this.sseSource = new EventSource(url);

    // this.sseSource.onopen = () => {
    //   console.log("SSE: Connected");
    // };

    this.sseSource.addEventListener("airdrop", (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleServerNotificationResponse(data);
      } catch (e) { }
    });

    this.sseSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleServerNotificationResponse(data);
      } catch (e) { }
    };

    this.sseSource.onerror = (error) => {
      if (this.sseSource.readyState === EventSource.CLOSED) {
        setTimeout(() => {
          if (!this.isDestroyed) this.checkToStartSSEConnection(url);
        }, 5000);
      }
    };
  }

  handleServerNotificationResponse(data) {

    this.arrowState = 'EXCL';
    this.startArrowAnimSequence("EXCL");

    if (data.amount) {
      this.isAngPowActive = true;
      this.hasShownAirdropMessage = false;
      this.lastAngPowAmount = data.amount;
      this.angPowAnim.visible = true;
      this.angPowAnim.playAnimation({ state: "animation", loop: true });
      const amountText = Util.formatCurrency(data.amount, true);
      const mode = appModel.getCoinCashMode();
      const currencyPrefix = (mode === 0 || mode === 1)
        ? ""
        : appModel.currency + " ";

      this.rankChangeMessage = `${Util.getContent("youHaveReceivedText")}\n${currencyPrefix}${amountText}`;
      this.setMessageTextContent(this.rankChangeMessage);

      this.autoOpenSideBar();
      this.adjustText();
    }
  }

  callFootballMatchAPIURL() {
    if (appModel.isReplayLaunch) return;

    const url = window.footballMatchAPIURL();
    this.fetchResponseFromAPI(url).then(responseData => {
      if (this.isDestroyed) return;
      this.checkFootballMatchApi(responseData);
    });
  }

  onIframeMessage(event) {
    if (event.data && event.data.type === "football_match_highlight" && event.data.payload) {
      const fixtureId = event.data.payload.fixtureId;
      this.highlightFootballMatch(fixtureId);
    }
  }

  highlightFootballMatch(fixtureId) {
    this.highlightedFixtureId = fixtureId;

    if (this.footballMatchData) {
      this.checkFootballMatchApi({ data: this.footballMatchData });
      this.autoOpenSideBar();
    } else {
      this.callFootballMatchAPIURL();
    }
  }

  checkFootballMatchApi(data) {
    if (!data || !Array.isArray(data.data)) return;

    this.footballMatchData = data.data;
    const now = Date.now();

    let targetMatch = null;

    if (this.highlightedFixtureId) {
      targetMatch = this.footballMatchData.find(m =>
        String(m.id) === String(this.highlightedFixtureId) ||
        String(m.fixtureId) === String(this.highlightedFixtureId)
      );

      if (targetMatch && targetMatch.completed === true) {
        targetMatch = null;
        this.highlightedFixtureId = null;
      }
    }

    if (!targetMatch) {
      targetMatch = this.footballMatchData.find(match => {
        const matchStartTime = new Date(match.startingAt).getTime();
        return match.completed === false && matchStartTime <= now;
      });
      this.highlightedFixtureId = null;
    }
    const wasFootballActive = this.isFootballActive;

    if (!targetMatch) {
      this.isFootballActive = false;

      if (this.footballTimerInterval) {
        clearInterval(this.footballTimerInterval);
        this.footballTimerInterval = null;
      }

      if (wasFootballActive) {
        if (this.tournamentData) {
          if (this.state !== 0) {
            this.animateToState1();
          }
        } else {
          this.autoCloseSideBar();
        }
      } else if (!this.tournamentData && this.state !== 0) {
        this.autoCloseSideBar();
      }
      return;
    }
    this.displayFootballMatch(targetMatch);

    if (this.skipFootballAutoOpenOnVisibilityResume) {
      if (document.hidden) {
        return;
      }
      this.dismissedMatchTime = targetMatch.startingAt;
      this.skipFootballAutoOpenOnVisibilityResume = false;
      return;
    }

    if (this.dismissedMatchTime !== targetMatch.startingAt) {
      if (this.state === 0 || !wasFootballActive) {
        this.autoOpenSideBar();
      }
    }
  }
  displayFootballMatch(match) {
    this.currentFootballMatch = match;

    const homeTeam = match.participants.find(p => p.meta && p.meta.location === "home");
    const awayTeam = match.participants.find(p => p.meta && p.meta.location === "away");

    if (!homeTeam || !awayTeam) {
      this.autoCloseSideBar();
      return;
    }

    const scoreParts = match.score ? match.score.split("-") : ["0", "0"];
    this.teamAText.text = homeTeam.short_code || "";
    this.teamBText.text = awayTeam.short_code || "";
    this.scoreText.text = `${scoreParts[0] ? scoreParts[0].trim() : "0"} : ${scoreParts[1] ? scoreParts[1].trim() : "0"}`;

    this.currentFootballMatchDate = match.startingAt;
    this.startFootballTimer();
    if (homeTeam.image_path) {
      this.teamAFlagSprite.visible = false;
      PIXI.Assets.load(homeTeam.image_path).then((tex) => {
        if (!this.isDestroyed && this.teamAFlagSprite) {
          this.teamAFlagSprite.texture = tex;
          this.teamAFlagSprite.visible = true;
        }
      }).catch(() => {
        this.teamAFlagSprite.visible = false;
      });
    } else {
      this.teamAFlagSprite.visible = false;
    }

    if (awayTeam.image_path) {
      this.teamBFlagSprite.visible = false;
      PIXI.Assets.load(awayTeam.image_path).then((tex) => {
        if (!this.isDestroyed && this.teamBFlagSprite) {
          this.teamBFlagSprite.texture = tex;
          this.teamBFlagSprite.visible = true;
        }
      }).catch(() => {
        this.teamBFlagSprite.visible = false;
      });
    } else {
      this.teamBFlagSprite.visible = false;
    }
    this.teamAFlagSprite.width = 25;
    this.teamAFlagSprite.height = 25;
    this.teamBFlagSprite.width = 25;
    this.teamBFlagSprite.height = 25;
    this.isFootballActive = true;
  }

  startFootballTimer() {
    if (this.footballTimerInterval) {
      clearInterval(this.footballTimerInterval);
      this.footballTimerInterval = null;
    }

    if (!this.currentFootballMatch) return;

    const updateTimer = () => {
      const match = this.currentFootballMatch;
      const firstHalf = match.periods && match.periods[0];
      const secondHalf = match.periods && match.periods[1];

      if (!match.started) {
        this.footballTimerText.text = "00:00";
        return;
      }

      const now = Math.floor(Date.now() / 1000);
      let totalSeconds = 0;

      if (match.completed) {
        totalSeconds =
          (secondHalf.minutes * 60) +
          secondHalf.seconds;
      }

      else if (
        match.paused
      ) {
        this.footballTimerText.text = Util.getContent("halfTimeText");
        if (appModel.language === "tr") {
          UIUtil.updateFontSize(this.footballTimerText, 14);
        }
        return;
      }

      else if (secondHalf && secondHalf.started) {
        totalSeconds =
          (45 * 60) +
          (now - secondHalf.started);
      }

      else if (firstHalf && firstHalf.started) {
        const liveSeconds = now - firstHalf.started;

        const liveMinutes = Math.floor(liveSeconds / 60);

        if (liveMinutes >= 45) {
          totalSeconds = liveSeconds;
        } else {
          totalSeconds = liveSeconds;
        }
      }

      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;

      this.footballTimerText.text =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
    };
    if (appModel.language === "tr") {
      UIUtil.updateFontSize(this.footballTimerText, 15);
    }

    updateTimer();
    this.footballTimerInterval = setInterval(updateTimer, 1000);
  }

}
