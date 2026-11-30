export function applyGroupedRadii(visibleItems: HTMLElement[]): void {
  const count = visibleItems.length;
  visibleItems.forEach((el, idx) => {
    if (count === 1) {
      el.style.setProperty('--m3-group-radius', 'var(--m3-group-outer, var(--md-sys-shape-group-outer))');
    } else if (idx === 0) {
      el.style.setProperty(
        '--m3-group-radius',
        'var(--m3-group-outer, var(--md-sys-shape-group-outer)) var(--m3-group-outer, var(--md-sys-shape-group-outer)) var(--m3-group-inner, var(--md-sys-shape-group-inner)) var(--m3-group-inner, var(--md-sys-shape-group-inner))'
      );
    } else if (idx === count - 1) {
      el.style.setProperty(
        '--m3-group-radius',
        'var(--m3-group-inner, var(--md-sys-shape-group-inner)) var(--m3-group-inner, var(--md-sys-shape-group-inner)) var(--m3-group-outer, var(--md-sys-shape-group-outer)) var(--m3-group-outer, var(--md-sys-shape-group-outer))'
      );
    } else {
      el.style.setProperty('--m3-group-radius', 'var(--m3-group-inner, var(--md-sys-shape-group-inner))');
    }
  });
}
