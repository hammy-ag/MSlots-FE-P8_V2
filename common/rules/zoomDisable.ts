// 1. Block Safari-specific gesture events (pinch zoom on iPhone/iPad)
['gesturestart', 'gesturechange', 'gestureend'].forEach((evt: string) => {
    document.addEventListener(evt, (e: Event) => e.preventDefault(), { passive: false });
});

// 2. Block wheel zoom (desktop + Safari on MacBook)
document.addEventListener('wheel', function (e: WheelEvent): void {
    if (e.ctrlKey) {
        e.preventDefault();
    }
}, { passive: false });

// 3. Block double-tap zoom (Safari, Chrome, Android) - but allow clicks on interactive elements
let lastTouchTime: number = 0;
document.addEventListener('touchstart', function (e: TouchEvent): void {
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button, .footer-item, .tab-button, [onclick], [data-section]');
    
    if (!isInteractive) {
        const now: number = Date.now();
        if (now - lastTouchTime <= 300) {
            e.preventDefault(); // ✅ Blocks double-tap zoom only on non-interactive elements
        }
        lastTouchTime = now;
    }
}, { passive: false });

// 4. Block pinch zoom & multi-touch gestures on all browsers
document.addEventListener('touchstart', function (e: TouchEvent): void {
    if (e.touches.length > 1) {
        e.preventDefault(); // ✅ Blocks multi-finger touch start
    }
}, { passive: false });

document.addEventListener('touchmove', function (e: TouchEvent): void {
    if (e.touches.length > 1) {
        e.preventDefault(); // ✅ Blocks multi-finger pinch zoom
    }
}, { passive: false });

// 5. Block Safari's double-tap zoom after releasing fingers - but allow clicks on interactive elements
let lastTouchEnd: number = 0;
document.addEventListener('touchend', function (e: TouchEvent): void {
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button, .footer-item, .tab-button, [onclick], [data-section]');
    
    if (!isInteractive) {
        const now: number = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }
}, { passive: false });

// 6. Lock viewport for extra safety (iPhone + Safari)
(function lockViewport(): void {
    let meta: HTMLMetaElement | null = document.querySelector('meta[name="viewport"]');
    if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
    }
    meta.setAttribute(
        'content',
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no'
    );
    
    // Force viewport update on orientation change
    window.addEventListener('orientationchange', () => {
        setTimeout(() => {
            meta!.setAttribute(
                'content',
                'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no'
            );
        }, 100);
    });
})();
