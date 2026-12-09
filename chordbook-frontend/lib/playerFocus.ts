type ScrollLockDocument = {
  body: { style: { overflow: string } };
  documentElement: { style: { overflow: string } };
};

export const focusModeOverlayClassName =
  'fixed inset-0 z-50 !mt-0 overflow-y-auto overscroll-contain bg-[#fafaf9] dark:bg-[#0b0c0e]';

export function handleFocusModeKeyDown(
  event: Pick<KeyboardEvent, 'key' | 'preventDefault'>,
  exitFocus: () => void
): boolean {
  if (event.key !== 'Escape') return false;
  event.preventDefault();
  exitFocus();
  return true;
}

export function lockDocumentScroll(document: ScrollLockDocument): () => void {
  const elements = [document.documentElement, document.body];
  const previousOverflow = elements.map((element) => element.style.overflow);

  elements.forEach((element) => {
    element.style.overflow = 'hidden';
  });

  let locked = true;
  return () => {
    if (!locked) return;
    locked = false;
    elements.forEach((element, index) => {
      element.style.overflow = previousOverflow[index];
    });
  };
}
