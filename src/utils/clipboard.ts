type LegacyCopyDocument = {
  execCommand?: (commandId: string) => boolean;
};

function fallbackExecCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) return false;

  const activeBefore = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';

  document.body.appendChild(textarea);
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return Boolean((document as unknown as LegacyCopyDocument).execCommand?.('copy'));
  } catch {
    return false;
  } finally {
    textarea.remove();
    activeBefore?.focus({ preventScroll: true });
  }
}

/**
 * Copy text to the system clipboard with a synchronous `execCommand('copy')`
 * fallback for non-HTTPS origins or contexts where `navigator.clipboard` is
 * unavailable or denied.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  const canUseAsyncClipboard =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.writeText === 'function' &&
    (typeof window === 'undefined' || window.isSecureContext);

  if (!canUseAsyncClipboard) {
    return fallbackExecCopy(text);
  }

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return fallbackExecCopy(text);
  }
}
