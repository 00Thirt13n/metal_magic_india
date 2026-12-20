import { animate, type AnimationPlaybackControls } from 'framer-motion';

/**
 * Brand preloader controller.
 *
 * The splash markup + styles are server-rendered in resources/views/app.blade.php so the
 * emblem paints before any JavaScript downloads. Once React boots, this controller adopts
 * that exact DOM (no re-render, so no flash at hand-off) and uses Motion to:
 *   1. drive the dial ring from real load signals (DOM ready → fonts → window load),
 *   2. dock the emblem into the header logo slot (#nav-brand-logo-slot) as a shared element,
 *   3. lift the charcoal curtain to reveal the page.
 *
 * It runs once per full document load. Inertia page visits never replay it.
 */

interface BrandPreloaderOptions {
    reducedMotion: boolean;
    setScrollLocked: (locked: boolean) => void;
}

const SPLASH_ID = 'mm-boot-splash';
const HEADER_SLOT_ID = 'nav-brand-logo-slot';
const RETURNING_KEY = 'mm_brand_splash_seen';

/** Minimum time on screen (ms since navigation start) so the mark reads, not flickers. */
const MIN_VISIBLE_FIRST_VISIT = 1500;
const MIN_VISIBLE_RETURNING = 1100;
/** Never hold the page hostage to a slow asset. */
const MAX_WAIT = 5000;
/** Matches the CSS failsafe delay in app.blade.php: past this the splash is already hidden. */
const FAILSAFE_AT = 10000;
/** Upper bound for the exit choreography; the splash is torn down even if an animation stalls. */
const EXIT_WATCHDOG = 3000;

const EASE_DOCK: [number, number, number, number] = [0.76, 0, 0.24, 1];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

let started = false;

const query = <T extends Element>(root: Element, key: string) =>
    root.querySelector<T>(`[data-mmpl="${key}"]`);

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const windowLoaded = () =>
    document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));

const fontsReady = () =>
    'fonts' in document ? document.fonts.ready.then(() => undefined).catch(() => undefined) : Promise.resolve();

function readReturningVisitor(): boolean {
    try {
        const seen = window.sessionStorage.getItem(RETURNING_KEY) === '1';
        window.sessionStorage.setItem(RETURNING_KEY, '1');
        return seen;
    } catch {
        return false;
    }
}

export function startBrandPreloader({ reducedMotion, setScrollLocked }: BrandPreloaderOptions): void {
    if (started || typeof document === 'undefined') return;
    const root = document.getElementById(SPLASH_ID);
    if (!root) {
        document.documentElement.classList.remove('mm-preloading');
        return;
    }
    started = true;

    if (performance.now() >= FAILSAFE_AT) {
        // JS booted so late that the CSS failsafe already hid the splash: don't resurrect it.
        root.remove();
        document.documentElement.classList.remove('mm-preloading');
        return;
    }

    // Claim the splash: cancels the CSS failsafe that hides it if JS never boots.
    root.classList.add('is-claimed');
    root.setAttribute('aria-busy', 'true');
    setScrollLocked(true);

    const backdrop = query<HTMLElement>(root, 'backdrop');
    const ticks = query<SVGElement>(root, 'ticks');
    const ring = query<SVGElement>(root, 'ring');
    const progressArc = query<SVGCircleElement>(root, 'progress');
    const emblem = query<HTMLImageElement>(root, 'emblem');
    const word = query<HTMLElement>(root, 'word');
    const meta = query<HTMLElement>(root, 'meta');
    const pct = query<HTMLElement>(root, 'pct');
    const status = query<HTMLElement>(root, 'status');

    const minVisible = readReturningVisitor() ? MIN_VISIBLE_RETURNING : MIN_VISIBLE_FIRST_VISIT;

    // ---- Progress: weighted real signals, eased by Motion so the ring never jumps. ----
    let shown = 0;
    let target = 0;
    let progressAnim: AnimationPlaybackControls | null = null;
    /**
     * Callers still waiting on a progress tween. A newer advanceTo() stops the running tween,
     * and a stopped Motion animation never fires onComplete, so waiters are carried over to
     * the replacement and settled when it completes. Without this, a load signal arriving
     * mid-exit left the exit awaiting forever with the ring frozen at 100%.
     */
    let progressWaiters: Array<() => void> = [];
    let exiting = false;
    let finished = false;

    const render = (value: number) => {
        shown = value;
        const rounded = Math.round(value);
        if (progressArc) progressArc.style.strokeDashoffset = String(100 - value);
        if (pct) pct.textContent = `${rounded}%`;
    };

    const settleProgressWaiters = () => {
        const waiters = progressWaiters;
        progressWaiters = [];
        waiters.forEach((resolve) => resolve());
    };

    const advanceTo = (value: number, duration = 0.6) =>
        new Promise<void>((resolve) => {
            target = Math.max(target, Math.min(100, value));
            progressWaiters.push(resolve);
            progressAnim?.stop();
            progressAnim = animate(shown, target, {
                duration,
                ease: EASE_OUT,
                onUpdate: render,
                onComplete: settleProgressWaiters,
            });
        });

    advanceTo(35);
    // Load signals only feed the ring while waiting; once the exit starts it owns progress.
    fontsReady().then(() => {
        if (!exiting) advanceTo(target + 25);
    });
    windowLoaded().then(() => {
        if (!exiting) advanceTo(target + 40);
    });

    // ---- Readiness: everything loaded + minimum dwell, or the hard ceiling, or user skip. ----
    let skipRequested: () => void = () => {};
    const userSkip = new Promise<void>((resolve) => {
        skipRequested = resolve;
    });
    // Click/tap or Escape skips the wait (the overlay must never trap the visitor).
    const onSkip = (event: Event) => {
        if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
        skipRequested();
    };
    root.addEventListener('pointerdown', onSkip);
    window.addEventListener('keydown', onSkip);

    const sinceNavigation = performance.now();
    const ready = Promise.all([
        fontsReady(),
        windowLoaded(),
        wait(Math.max(0, minVisible - sinceNavigation)),
    ]);
    const ceiling = wait(Math.max(0, MAX_WAIT - sinceNavigation));

    Promise.race([ready, ceiling, userSkip]).then(async () => {
        if (exiting) return;
        exiting = true;
        root.removeEventListener('pointerdown', onSkip);
        window.removeEventListener('keydown', onSkip);

        try {
            await advanceTo(100, shown > 90 ? 0.2 : 0.45);
            if (status) status.textContent = 'Metal Magic (India) loaded';
            // The splash locks scroll and hides the header mark: it must never outlive this.
            await Promise.race([runExit(), wait(EXIT_WATCHDOG)]);
        } finally {
            finish();
        }
    });

    /**
     * The boot entrance runs as CSS keyframes with fill-mode, which outrank inline styles.
     * Let any in-flight entrance finish, then release it so Motion owns the element.
     */
    async function releaseCssEntrance(elements: (Element | null)[]) {
        const owned = elements.filter((el): el is HTMLElement => el instanceof HTMLElement);
        await Promise.all(
            owned.flatMap((el) =>
                el.getAnimations().map((a) => a.finished.catch(() => undefined))
            )
        );
        owned.forEach((el) => {
            el.style.animation = 'none';
        });
    }

    // ---- Exit choreography ----
    async function runExit() {
        await releaseCssEntrance([emblem, word, meta]);

        if (reducedMotion) {
            await animate(root!, { opacity: 0 }, { duration: 0.3, ease: 'linear' }).finished;
            return;
        }

        const slot = document.getElementById(HEADER_SLOT_ID);
        const slotRect = slot?.getBoundingClientRect();
        const emblemRect = emblem?.getBoundingClientRect();
        const slotVisible =
            !!slotRect &&
            slotRect.width > 0 &&
            slotRect.bottom > 0 &&
            slotRect.top < window.innerHeight;

        const secondary: Promise<unknown>[] = [];
        if (word) secondary.push(animate(word, { opacity: 0, y: -6 }, { duration: 0.24, ease: 'easeIn' }).finished);
        if (meta) secondary.push(animate(meta, { opacity: 0, y: -6 }, { duration: 0.2, ease: 'easeIn' }).finished);
        if (ring) secondary.push(animate(ring, { opacity: 0, scale: 1.12 }, { duration: 0.32, ease: 'easeIn' }).finished);
        if (ticks) secondary.push(animate(ticks, { opacity: 0, scale: 1.18 }, { duration: 0.36, ease: 'easeIn' }).finished);

        let flight: Promise<unknown> = Promise.resolve();
        if (emblem && emblemRect && slotRect && slotVisible) {
            // Shared-element dock: the gear rolls one full turn into the header mark.
            const dx = slotRect.left + slotRect.width / 2 - (emblemRect.left + emblemRect.width / 2);
            const dy = slotRect.top + slotRect.height / 2 - (emblemRect.top + emblemRect.height / 2);
            flight = animate(
                emblem,
                { x: dx, y: dy, scale: slotRect.width / emblemRect.width, rotate: 360 },
                { duration: 0.85, ease: EASE_DOCK, delay: 0.06 }
            ).finished;
        } else if (emblem) {
            flight = animate(
                emblem,
                { scale: 0.4, opacity: 0, rotate: 180 },
                { duration: 0.5, ease: EASE_DOCK }
            ).finished;
        }

        // Curtain lifts while the emblem is in flight, revealing the page beneath it.
        const curtain = backdrop
            ? animate(
                  backdrop,
                  { clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'] },
                  { duration: 0.75, ease: EASE_DOCK, delay: 0.22 }
              ).finished
            : Promise.resolve();

        await Promise.all([flight, curtain, ...secondary]);
    }

    function finish() {
        if (finished) return;
        finished = true;
        progressAnim?.stop();
        settleProgressWaiters();
        // Reveal the real header mark in the same frame the flying emblem is removed.
        document.documentElement.classList.remove('mm-preloading');
        root!.remove();
        setScrollLocked(false);
        window.dispatchEvent(new Event('mm:preloader-done'));
        window.dispatchEvent(new Event('mm:nav-theme-sync'));
    }
}
