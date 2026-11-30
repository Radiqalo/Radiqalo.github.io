import { applyGroupedRadii } from '@/utils/groupedList';
import { animateFilteredItems, pulseChipSelection } from '@/utils/reveal';

type FilterChipElement = HTMLElement & { selected: boolean };

export interface FilterChipsOptions {
  chipSelector: string;
  chipDatasetKey: string;
  itemSelector: string;
  itemDatasetKey: string;
  allValue?: string;
  urlParam?: string;
  hideMode?: 'display' | 'hidden';
  groupedRadii?: boolean;
  emptySelector?: string;
  listSelector?: string;
  onFilterChange?: (visibleItems: HTMLElement[], activeValue: string, interactive: boolean) => void;
  signal: AbortSignal;
}

export interface FilterChipsController {
  applyFilter: (nextValue: string, interactive?: boolean) => void;
}

/**
 * Initializes Material filter chips with synchronized selection state, URL query
 * persistence (optional), grouped-list radius updates, and staggered reveal motion.
 */
export function initFilterChips({
  chipSelector,
  chipDatasetKey,
  itemSelector,
  itemDatasetKey,
  allValue = 'all',
  urlParam,
  hideMode = 'display',
  groupedRadii = false,
  emptySelector,
  listSelector,
  onFilterChange,
  signal,
}: FilterChipsOptions): FilterChipsController {
  const chips = document.querySelectorAll<FilterChipElement>(chipSelector);
  const items = document.querySelectorAll<HTMLElement>(itemSelector);
  const emptyEl = emptySelector ? document.querySelector<HTMLElement>(emptySelector) : null;
  const listEl = listSelector ? document.querySelector<HTMLElement>(listSelector) : null;
  if (chips.length === 0) {
    return { applyFilter: () => {} };
  }

  let activeValue = allValue;

  const syncChips = (target: string): FilterChipElement | undefined => {
    let matched: FilterChipElement | undefined;
    chips.forEach((chip) => {
      const isTarget = chip.dataset[chipDatasetKey] === target;
      chip.selected = isTarget;
      if (isTarget) matched = chip;
    });
    return matched;
  };

  const applyFilter = (nextValue: string, interactive = true) => {
    const hasMatch = Array.from(chips).some((c) => c.dataset[chipDatasetKey] === nextValue);
    const target = hasMatch ? nextValue : allValue;
    const changed = activeValue !== target;
    activeValue = target;

    const selectedChip = syncChips(target);
    queueMicrotask(() => syncChips(target));

    if (interactive) {
      pulseChipSelection(selectedChip);
    }

    if (!changed && interactive && !urlParam) return;

    const visible: HTMLElement[] = [];
    items.forEach((item) => {
      const match = target === allValue || item.dataset[itemDatasetKey] === target;
      if (!onFilterChange) {
        if (hideMode === 'hidden') {
          item.toggleAttribute('hidden', !match);
        } else {
          item.style.display = match ? '' : 'none';
        }
      }
      if (match) visible.push(item);
    });

    if (interactive && urlParam) {
      const url = new URL(window.location.href);
      if (target === allValue) {
        url.searchParams.delete(urlParam);
      } else {
        url.searchParams.set(urlParam, target);
      }
      window.history.replaceState(window.history.state, '', url);
    }

    if (emptyEl) {
      emptyEl.toggleAttribute('hidden', visible.length > 0);
    }
    if (listEl) {
      listEl.toggleAttribute('hidden', visible.length === 0);
    }

    if (onFilterChange) {
      onFilterChange(visible, target, interactive);
      return;
    }

    if (groupedRadii) {
      applyGroupedRadii(visible);
    }

    if (interactive) {
      animateFilteredItems(visible);
    }
  };

  if (urlParam) {
    const initial = new URLSearchParams(window.location.search).get(urlParam);
    if (initial) applyFilter(initial, false);
  }

  chips.forEach((chip) => {
    chip.addEventListener(
      'click',
      (e) => {
        e.preventDefault();
        const clicked = chip.dataset[chipDatasetKey] || allValue;
        const next = clicked === activeValue && clicked !== allValue ? allValue : clicked;
        applyFilter(next, true);
      },
      { signal }
    );
  });

  return { applyFilter };
}
