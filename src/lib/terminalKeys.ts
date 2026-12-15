/** Keyboard shortcuts for the Consulting terminal, kept pure so the rule can be tested. */
export type TerminalAction =
  | { type: 'select'; index: number }
  | { type: 'call' }
  | { type: 'write' }
  | { type: 'help' }
  | { type: 'close' }
  | null;

interface KeyLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
}

interface KeyState {
  /** Index of the column currently shown. */
  index: number;
  /** Number of columns. */
  count: number;
  /** True while the visitor is typing in a field. */
  typing: boolean;
  /** False when the visitor has switched shortcuts off. */
  enabled: boolean;
}

export function isTypingTarget(target: unknown): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean } | null;
  if (!el || typeof el !== 'object') return false;
  if (el.isContentEditable) return true;
  const tag = (el.tagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

export function resolveTerminalKey(event: KeyLike, state: KeyState): TerminalAction {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  // Escape always closes the key list, even from inside a field.
  if (event.key === 'Escape') return { type: 'close' };
  if (state.typing || !state.enabled) return null;

  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (/^[1-9]$/.test(key)) {
    const index = Number(key) - 1;
    return index < state.count ? { type: 'select', index } : null;
  }
  if (key === 'j') return { type: 'select', index: (state.index + 1) % state.count };
  if (key === 'k') return { type: 'select', index: (state.index - 1 + state.count) % state.count };
  if (key === 'c') return { type: 'call' };
  if (key === 'd') return { type: 'write' };
  if (key === '?' || key === 'h') return { type: 'help' };
  return null;
}
