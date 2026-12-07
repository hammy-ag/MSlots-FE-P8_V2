import { EventHandler } from "@core/pixiwrapper/EventHandlerService";
import { ResponsesiveChildrenView } from "@core/pixiwrapper/ResponsesiveChildrenView";


export class PromoFSSpinButton extends ResponsesiveChildrenView {
    centerRed: any;
    character: any;
    circle: any;
    giftFSText: any;
    constructor(config) {
        super(config);

        this.centerRed = this.elementsList["centerRed"];
        this.centerRed.addEventListener("complete", this.onCenterRedAnimComplete.bind(this));
        this.character = this.elementsList["character"];
        this.character.addEventListener("complete", this.onCharacterAnimComplete.bind(this));
        this.circle = this.elementsList["circle"];
        this.circle.addEventListener("complete", this.onCircleAnimComplete.bind(this));
        this.giftFSText = this.elementsList["giftFSText"];
        this.giftFSText.addEventListener("complete", this.onGiftFSTextAnimComplete.bind(this));

        EventHandler.addEventListener("PLAY_COUNT_GIFT_BOX_WIN_ANIM", this.playPromoSpinBtnWinAnim.bind(this));
    }

    playPromoSpinBtnWinAnim() {
        this.centerRed.playAnimation({ state: "wild_win", loop: false });
        this.character.playAnimation({ state: "Caishen_Win", loop: false });
        this.circle.playAnimation({ state: "wild_win", loop: false });
        this.giftFSText.playAnimation({ state: "wild_win", loop: false });
    }

    onCenterRedAnimComplete() {
        this.centerRed.playAnimation({ state: "wild_idle", loop: true });
    }

    onCharacterAnimComplete() {
        this.character.playAnimation({ state: "Caishen_Idle", loop: true });
    }

    onCircleAnimComplete() {
        this.circle.playAnimation({ state: "wild_idle", loop: true });
    }

    onGiftFSTextAnimComplete() {
        this.giftFSText.playAnimation({ state: "wild_idle", loop: true });
    }

}
