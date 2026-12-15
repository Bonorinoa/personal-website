import { describe, expect, it } from 'vitest';
import { isTypingTarget, resolveTerminalKey } from '@/lib/terminalKeys';

const base = { index: 0, count: 4, typing: false, enabled: true };

describe('Consulting terminal shortcuts', () => {
  it('1–4 jump to the matching column and other digits do nothing', () => {
    expect(resolveTerminalKey({ key: '3' }, base)).toEqual({ type: 'select', index: 2 });
    expect(resolveTerminalKey({ key: '4' }, base)).toEqual({ type: 'select', index: 3 });
    expect(resolveTerminalKey({ key: '5' }, base)).toBeNull();
  });

  it('j and k move to the next and previous column and wrap around', () => {
    expect(resolveTerminalKey({ key: 'j' }, { ...base, index: 3 })).toEqual({ type: 'select', index: 0 });
    expect(resolveTerminalKey({ key: 'k' }, { ...base, index: 0 })).toEqual({ type: 'select', index: 3 });
    expect(resolveTerminalKey({ key: 'j' }, { ...base, index: 1 })).toEqual({ type: 'select', index: 2 });
  });

  it('c opens the calendar, d goes to the form, ? shows the keys', () => {
    expect(resolveTerminalKey({ key: 'c' }, base)).toEqual({ type: 'call' });
    expect(resolveTerminalKey({ key: 'd' }, base)).toEqual({ type: 'write' });
    expect(resolveTerminalKey({ key: '?' }, base)).toEqual({ type: 'help' });
  });

  it('shortcuts are off while typing in a field, except Escape', () => {
    const typing = { ...base, typing: true };
    expect(resolveTerminalKey({ key: 'd' }, typing)).toBeNull();
    expect(resolveTerminalKey({ key: '2' }, typing)).toBeNull();
    expect(resolveTerminalKey({ key: 'Escape' }, typing)).toEqual({ type: 'close' });
    expect(isTypingTarget({ tagName: 'TEXTAREA' })).toBe(true);
    expect(isTypingTarget({ tagName: 'input' })).toBe(true);
    expect(isTypingTarget({ tagName: 'BUTTON' })).toBe(false);
  });

  it('shortcuts are off when switched off or combined with a modifier key', () => {
    expect(resolveTerminalKey({ key: '2' }, { ...base, enabled: false })).toBeNull();
    expect(resolveTerminalKey({ key: 'c', metaKey: true }, base)).toBeNull();
    expect(resolveTerminalKey({ key: 'd', ctrlKey: true }, base)).toBeNull();
  });
});
