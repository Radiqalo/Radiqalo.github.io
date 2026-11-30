import { getMotionEasing, prefersReducedMotion, type SharedAxisDirection } from '@/utils/motion';

/**
 * Staggered scroll-reveal animations using Web Animations API (WAAPI).
 * Uses WAAPI rather than hiding elements with CSS `opacity: 0`, so content is
 * always visible even before hydration or with reduced motion enabled.
 */
export function initScrollReveals(signal: AbortSignal): void {
  if (prefersReducedMotion()) return;
  if (typeof IntersectionObserver === 'undefined') return;

  const selectors = [
    '.m3-grouped-list > .m3-card',
    '.m3-friends-grid > .m3-friend-card',
    '.m3-timeline__item',
    '.m3-related__card',
    '.m3-about-card',
    '.m3-topics-card',
    '.m3-author-article',
  ];

  const targets = Array.from(
    document.querySelectorAll<HTMLElement>(selectors.join(','))
  ).filter((el) => {
    if (el.dataset.m3Revealed === '1') return false;
    const rect = el.getBoundingClientRect();
    // Leave already-visible above-the-fold items untouched to avoid flicker
    return rect.top > window.innerHeight * 0.92;
  });

  if (targets.length === 0) return;

  let batchIndex = 0;
  let batchResetTimer = 0;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);

        if (el.dataset.m3Revealed === '1' || el.style.display === 'none') continue;
        el.dataset.m3Revealed = '1';

        const delay = Math.min(batchIndex * 48, 240);
        batchIndex += 1;
        window.clearTimeout(batchResetTimer);
        batchResetTimer = window.setTimeout(() => {
          batchIndex = 0;
        }, 120);

        el.animate(
          [
            { opacity: 0.01, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 320,
            delay,
            easing: getMotionEasing('emphasized-decel'),
            fill: 'backwards',
          }
        );
      }
    },
    {
      threshold: 0.06,
      rootMargin: '0px 0px -24px 0px',
    }
  );

  targets.forEach((el) => observer.observe(el));

  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      window.clearTimeout(batchResetTimer);
    },
    { once: true }
  );
}

/**
 * Animates a filtered or paginated list of visible items with a staggered spring.
 */
export function animateFilteredItems(
  items: HTMLElement[],
  direction?: SharedAxisDirection
): void {
  if (prefersReducedMotion()) return;
  const easing = getMotionEasing('spring-expressive');
  const fromTransform =
    direction === 'forward'
      ? 'translateX(24px)'
      : direction === 'backward'
        ? 'translateX(-24px)'
        : 'translateY(12px) scale(0.985)';
  const toTransform = direction ? 'translateX(0)' : 'translateY(0)';

  items.forEach((el, idx) => {
    const delay = Math.min(idx * 40, 200);
    el.animate(
      [
        { opacity: 0.25, transform: fromTransform },
        { opacity: 1, transform: toTransform },
      ],
      {
        duration: 360,
        delay,
        easing,
        fill: 'backwards',
      }
    );
  });
}

/**
 * Triggers a spring pop feedback animation when a filter chip becomes selected.
 */
export function pulseChipSelection(chip: HTMLElement | null | undefined): void {
  if (!chip || prefersReducedMotion()) return;
  chip.animate(
    [
      { transform: 'scale(0.92)' },
      { transform: 'scale(1.04)' },
      { transform: 'scale(1)' },
    ],
    {
      duration: 340,
      easing: getMotionEasing('spring-spatial'),
    }
  );
}
