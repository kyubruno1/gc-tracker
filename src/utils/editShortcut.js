export function editShortcut(event) {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.defaultPrevented || event.isComposing) return null;
  if (event.target?.isContentEditable || event.target?.closest?.('input, textarea, select, dialog, [role="dialog"]')) return null;
  const key = event.key.toLowerCase();
  if (key === 'z') return event.shiftKey ? 'redo' : 'undo';
  return key === 'y' ? 'redo' : null;
}
