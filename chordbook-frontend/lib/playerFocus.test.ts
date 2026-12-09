import { describe, expect, it, vi } from 'vitest';
import {
  focusModeOverlayClassName,
  handleFocusModeKeyDown,
  lockDocumentScroll,
} from './playerFocus';

describe('player focus mode', () => {
  it('uses a full-screen overlay above the site header', () => {
    expect(focusModeOverlayClassName.split(/\s+/)).toEqual(
      expect.arrayContaining(['fixed', 'inset-0', 'z-50', '!mt-0', 'overflow-y-auto', 'overscroll-contain'])
    );
  });

  it('exits on Escape but leaves other key presses alone', () => {
    const exitFocus = vi.fn();
    const preventDefault = vi.fn();

    expect(handleFocusModeKeyDown({ key: 'Enter', preventDefault }, exitFocus)).toBe(false);
    expect(exitFocus).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();

    expect(handleFocusModeKeyDown({ key: 'Escape', preventDefault }, exitFocus)).toBe(true);
    expect(exitFocus).toHaveBeenCalledOnce();
    expect(preventDefault).toHaveBeenCalledOnce();
  });

  it('locks background scrolling and restores prior overflow styles', () => {
    const document = {
      body: { style: { overflow: 'auto' } },
      documentElement: { style: { overflow: 'scroll' } },
    };
    const unlock = lockDocumentScroll(document);

    expect(document.body.style.overflow).toBe('hidden');
    expect(document.documentElement.style.overflow).toBe('hidden');

    unlock();
    expect(document.body.style.overflow).toBe('auto');
    expect(document.documentElement.style.overflow).toBe('scroll');

    unlock();
    expect(document.body.style.overflow).toBe('auto');
  });
});
