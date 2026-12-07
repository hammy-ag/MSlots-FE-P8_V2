import { io, Socket } from 'socket.io-client';
import { BroadcastSocketEventsFromServer } from '@core/models/services/socket/socketEvent';

type BroadcastContent = HTMLElement | DocumentFragment | string;

class BroadcastServiceClass {
  private socket: Socket | null = null;
  private messageQueue: BroadcastContent[] = [];
  private isProcessingQueue: boolean = false;
  private currentRoomId: string | null = null;
  private processingTimeout: ReturnType<typeof setTimeout> | null = null;
  private queueCheckInterval: ReturnType<typeof setInterval> | null = null;
  private wasHidden: boolean = false;
  private currency: string = '';
  private language: string = 'en';
  private broadcastContainer: HTMLElement | null = null;
  private poppersAnimationVideos: HTMLVideoElement[] = [];
  private particlesEffectVideo: HTMLVideoElement | null = null;
  private isPopperAssetReady: boolean = false;
  private isParticlesEffectAssetReady: boolean = false;
  private animateBroadcast: ((content: BroadcastContent, options?: { onAnimationEnd?: () => void }) => void) | null =
    null;

  public preload(isDesktop: boolean, isLandscape: boolean): void {
    const panel = document.getElementById('broadcastPanel');
    if (!panel) return;

    if (!isDesktop) {
      panel.setAttribute('isMobile', 'true');
      if (!isLandscape) {
        panel.setAttribute('isLand', 'false');
      }
    } else {
      panel.setAttribute('isLand', 'false');
    }

    const legacyAssetPath = this.getLegacyBroadcastAssetPath();
    const v = this.getGameAndCoreVersion() ? `?v=${this.getGameAndCoreVersion()}` : '';
    panel.innerHTML = `
      <main>
        <div id="broadcast-container">
          <video muted playsinline disablepictureinpicture class="popper left-popper"
            data-quicktime-src="${legacyAssetPath}popper.mov${v}"
            data-webm-src="${legacyAssetPath}popper.webm${v}"></video>
          <video muted playsinline disablepictureinpicture class="popper right-popper"
            data-quicktime-src="${legacyAssetPath}popper.mov${v}"
            data-webm-src="${legacyAssetPath}popper.webm${v}"></video>
          <div class="body">
            <video loop muted playsinline disablepictureinpicture class="particles-effect"
              data-quicktime-src="${legacyAssetPath}gold-dust-particles.mov${v}"
              data-webm-src="${legacyAssetPath}gold-dust-particles.webm${v}"></video>
            <div class="content"></div>
          </div>
        </div>
      </main>
    `;

    panel.style.display = 'block';
    this.initAnimationAssets();
  }

  public init(token: string, playerId: string, roomId: string, currency: string, language: string, url: string): void {
    this.currency = currency;
    this.language = language;

    if (!url) {
      return;
    }

    setTimeout(() => {
      this.initSocket(token, playerId, roomId, url);
    }, 2000);
  }

  public disconnect(): void {
    if (this.queueCheckInterval) {
      clearInterval(this.queueCheckInterval);
      this.queueCheckInterval = null;
    }
    if (this.processingTimeout) {
      clearTimeout(this.processingTimeout);
      this.processingTimeout = null;
    }
    this.socket?.disconnect();
    this.socket = null;
  }

  private getLegacyBroadcastAssetPath(): string {
    return (import.meta.env.PROD ? '../common_v2/' : 'assets/') + 'broadcast/';
  }
  private getGameAndCoreVersion(): string {
    return window.getGameAndCoreVersion();
  }

  private initAnimationAssets(): void {
    this.broadcastContainer = document.getElementById('broadcast-container');
    if (!this.broadcastContainer) {
      return;
    }

    this.poppersAnimationVideos = Array.from(
      this.broadcastContainer.querySelectorAll<HTMLVideoElement>('video.popper'),
    );
    this.particlesEffectVideo = this.broadcastContainer.querySelector<HTMLVideoElement>('video.particles-effect');

    this.animateBroadcast = (content, options) => this.broadcast(content, options);

    if (!this.particlesEffectVideo) {
      this.isPopperAssetReady = true;
      this.isParticlesEffectAssetReady = true;
      this.broadcastContainer.classList.add('init');
      return;
    }

    let popperVideoSrc = '';
    let particlesEffectVideoSrc = '';

    if (this.particlesEffectVideo.canPlayType('video/quicktime; codecs=hvc1')) {
      popperVideoSrc = this.poppersAnimationVideos[0]?.dataset.quicktimeSrc ?? '';
      particlesEffectVideoSrc = this.particlesEffectVideo.dataset.quicktimeSrc ?? '';
    } else if (this.particlesEffectVideo.canPlayType('video/webm; codecs=vp9')) {
      popperVideoSrc = this.poppersAnimationVideos[0]?.dataset.webmSrc ?? '';
      particlesEffectVideoSrc = this.particlesEffectVideo.dataset.webmSrc ?? '';
    }

    if (!popperVideoSrc || !particlesEffectVideoSrc) {
      this.isPopperAssetReady = true;
      this.isParticlesEffectAssetReady = true;
      this.broadcastContainer.classList.add('init');
      return;
    }

    const markReady = (which: 'popper' | 'particles'): void => {
      if (which === 'popper') this.isPopperAssetReady = true;
      if (which === 'particles') this.isParticlesEffectAssetReady = true;
      if (this.isPopperAssetReady && this.isParticlesEffectAssetReady) {
        this.broadcastContainer?.classList.add('init');
      }
    };

    const loadVideo = (src: string, callback: (objectUrl: string) => void, fallback: () => void): void => {
      fetch(src)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.blob();
        })
        .then((blob) => callback(URL.createObjectURL(blob)))
        .catch(() => {
          fallback();
        });
    };

    loadVideo(
      popperVideoSrc,
      (src) => {
        this.poppersAnimationVideos.forEach((video) => {
          video.src = src;
        });
        markReady('popper');
      },
      () => {
        this.isPopperAssetReady = true;
        if (this.isParticlesEffectAssetReady) {
          this.broadcastContainer?.classList.add('init');
        }
      },
    );

    loadVideo(
      particlesEffectVideoSrc,
      (src) => {
        if (this.particlesEffectVideo) this.particlesEffectVideo.src = src;
        markReady('particles');
      },
      () => {
        this.isParticlesEffectAssetReady = true;
        if (this.isPopperAssetReady) {
          this.broadcastContainer?.classList.add('init');
        }
      },
    );
  }

  private broadcast(content: BroadcastContent, { onAnimationEnd }: { onAnimationEnd?: () => void } = {}): void {
    if (!this.broadcastContainer) return;

    if (!this.isPopperAssetReady || !this.isParticlesEffectAssetReady) return;
    if (this.broadcastContainer.classList.contains('animating')) return;

    const contentArea = this.broadcastContainer.querySelector('.content');
    if (!contentArea) return;

    contentArea.append(content);
    this.broadcastContainer.classList.add('animating');

    this.poppersAnimationVideos.forEach((video) => {
      video.play().catch(() => {});
    });
    this.particlesEffectVideo?.play().catch(() => {
      if (this.particlesEffectVideo) this.particlesEffectVideo.hidden = true;
    });

    Promise.allSettled(this.broadcastContainer.getAnimations({ subtree: true }).map((anim) => anim.finished)).then(
      () => {
        while (contentArea.hasChildNodes()) {
          contentArea.lastChild?.remove();
        }
        [...this.poppersAnimationVideos, this.particlesEffectVideo!].forEach((video) => {
          if (video) {
            video.pause();
            video.currentTime = 0;
          }
        });
        onAnimationEnd?.();
        this.broadcastContainer?.classList.remove('animating');
      },
    );
  }

  private initSocket(token: string, playerId: string, roomId: string, url: string): void {
    if (!url) return;

    this.currentRoomId = roomId;

    this.socket = io(url, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
      reconnectionDelayMax: 5000,
      auth: { token, playerId },
    });

    this.socket.on('connect', () => {
      if (this.currentRoomId) {
        this.socket?.emit('subscribe', { roomId: this.currentRoomId });
      }
    });

    this.socket.on(BroadcastSocketEventsFromServer.MESSAGE, (data: { message: BroadcastContent }) => {
      this.addToMessageQueue(data.message);
    });

    this.socket.on(BroadcastSocketEventsFromServer.MAINTENANCE, (data: { message: BroadcastContent }) => {
      this.addToMessageQueue(data.message);
    });

    this.socket.on(BroadcastSocketEventsFromServer.WIN, (data: { message: BroadcastContent }) => {
      this.addToMessageQueue(data.message);
    });

    this.socket.on(BroadcastSocketEventsFromServer.BROADCAST_WIN, (data: any) => {
      this.handleWinAlert(data);
    });

    this.socket.on('reconnect', () => {
      if (this.currentRoomId) {
        this.socket?.emit('subscribe', { roomId: this.currentRoomId });
      }
    });

    setTimeout(() => {
      this.socket?.emit('subscribe', { roomId });
    }, 1000);

    this.startQueueChecker();
  }

  private startQueueChecker(): void {
    if (this.queueCheckInterval) {
      clearInterval(this.queueCheckInterval);
    }

    this.queueCheckInterval = setInterval(() => {
      const isHidden = document.hidden;

      if (this.wasHidden && !isHidden) {
        this.handlePageBecameVisible();
      }
      if (!this.wasHidden && isHidden) {
        this.handlePageBecameHidden();
      }

      this.wasHidden = isHidden;

      if (!isHidden && this.messageQueue.length > 0 && !this.isProcessingQueue) {
        this.processMessageQueue();
      }

      if (!isHidden && this.socket && !this.socket.connected) {
        this.socket.connect();
      }
    }, 2000);
  }

  private handlePageBecameVisible(): void {
    if (this.socket && !this.socket.connected) {
      this.socket.connect();
    }
    if (this.messageQueue.length > 0 && !this.isProcessingQueue) {
      this.processMessageQueue();
    }
  }

  private handlePageBecameHidden(): void {
    if (this.processingTimeout) {
      clearTimeout(this.processingTimeout);
      this.processingTimeout = null;
    }

    if (this.isProcessingQueue && this.broadcastContainer?.classList.contains('animating')) {
      this.broadcastContainer.classList.remove('animating');
      const contentArea = this.broadcastContainer.querySelector('.content');
      while (contentArea?.hasChildNodes()) {
        contentArea.lastChild?.remove();
      }
      if (this.particlesEffectVideo) {
        this.particlesEffectVideo.pause();
        this.particlesEffectVideo.currentTime = 0;
      }
    }
    this.isProcessingQueue = false;
  }

  private handleWinAlert(data: any): void {
    if (!data) return;

    const langCurrency = this.currency === 'IDR' ? 'id-ID' : 'en-US';
    const formattedTotalWin = new Intl.NumberFormat(langCurrency, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(data.totalWin);
    const displayAmount = `${this.currency}\u00A0${formattedTotalWin}\u00A0!`;
    const replayUrl = data.replayUrl ? `${data.replayUrl}&language=${this.language}` : '';
    const lang = (this.language || 'en').toLowerCase();

    const templates = this.getLangTemplates(data, displayAmount, replayUrl);

    const finalText = templates[lang] ?? templates['en'];
    const template = document.createElement('template');
    template.innerHTML = `<p style="margin: 0;" lang="${lang}">${finalText}</p>`;
    this.addToMessageQueue(template.content.cloneNode(true) as DocumentFragment);
  }

  private getLangTemplates(data: any, displayAmount: string, replayUrl: string): Record<string, string> {
    const mx = data.multiplier.toLocaleString('en-US') + 'x';
    const mxId = data.multiplier.toLocaleString('id-ID') + 'x';
    const watch = replayUrl ? ` <a href="${replayUrl}" target="_blank" class="replay-url">` : '';
    const end = replayUrl ? '</a>' : '';
    return {
      en:
        `🔥Unbelievable! <mark>${data.playerId}</mark> walked away with <mark>${displayAmount}</mark> <mark>${mx}</mark> in ${data.game}!` +
        (replayUrl ? `${watch}Watch Now!${end}` : ''),
      zh:
        `🔥难以置信!<mark>${data.playerId}</mark> 在 ${data.game} 中赢走了 <mark>${displayAmount}</mark> <mark>${mx}</mark> 的投注分额!` +
        (replayUrl ? `${watch}立即观看!${end}` : ''),
      zh_hant:
        `🔥太不可思议了!<mark>${data.playerId}</mark> 在 ${data.game} 中帶走了 <mark>${displayAmount}</mark> <mark>${mx}</mark> 的投注分額!` +
        (replayUrl ? `${watch}立即觀看!${end}` : ''),
      th:
        `🔥เหลือเชื่อมาก! <mark>${data.playerId}</mark> คว้า <mark>${displayAmount}</mark> <mark>${mx}</mark> จากเกม ${data.game}!` +
        (replayUrl ? `${watch}รับชมตอนนี้!${end}` : ''),
      ms:
        `🔥Luar biasa! <mark>${data.playerId}</mark> membawa pulang <mark>${displayAmount}</mark> <mark>${mx}</mark> dalam ${data.game}!` +
        (replayUrl ? `${watch}Tonton Sekarang!${end}` : ''),
      id:
        `🔥Tidak dapat dipercaya! <mark>${data.playerId}</mark> membawa pulang <mark>${displayAmount}</mark> <mark>${mxId}</mark> dalam ${data.game}!` +
        (replayUrl ? `${watch}Tonton Sekarang!${end}` : ''),
      bn:
        `🔥অবিশ্বাস্য! <mark>${data.playerId}</mark> জিতে নিলেন <mark>${displayAmount}</mark> ${data.game} -এ <mark>${mx}</mark>!` +
        (replayUrl ? `${watch}এখনই দেখুন!${end}` : ''),
      tr:
        `🔥İnanılmaz! <mark>${data.playerId}</mark>, ${data.game} oyununda <mark>${displayAmount}</mark> kazanarak <mark>${mx}</mark> çarpanla oyunu bitirdi!` +
        (replayUrl ? `${watch}Şimdi İzle!${end}` : ''),
      my:
        `🔥မယုံနိုင်စရာ။ <mark>${data.playerId}</mark> <mark>${displayAmount}</mark> ဖြင့် ထွက်ခွာသွားသည်။ <mark>${mx}</mark> တွင် ${data.game}။` +
        (replayUrl ? `${watch}အခုပဲ ကြည့်လိုက်ပါ။${end}` : ''),
    };
  }

  private addToMessageQueue(content: BroadcastContent): void {
    this.messageQueue.push(content);
    if (!this.isProcessingQueue) {
      this.processMessageQueue();
    }
  }

  private processMessageQueue(): void {
    if (this.messageQueue.length === 0) {
      this.isProcessingQueue = false;
      return;
    }

    this.isProcessingQueue = true;

    this.processingTimeout = setTimeout(() => {
      const content = this.messageQueue.shift()!;
      let completed = false;

      const safetyTimer = setTimeout(() => {
        if (!completed) {
          completed = true;
          this.processMessageQueue();
        }
      }, 15000);

      if (this.animateBroadcast) {
        this.animateBroadcast(content, {
          onAnimationEnd: () => {
            if (completed) return;
            completed = true;
            clearTimeout(safetyTimer);
            this.processMessageQueue();
          },
        });
      } else {
        clearTimeout(safetyTimer);
        this.processMessageQueue();
      }
    }, 10000);
  }
}

export const BroadcastService = new BroadcastServiceClass();
