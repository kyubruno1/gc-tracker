import { editShortcut } from '../utils/editShortcut';
import { useEffect } from 'react';
import { TABS } from '../constants/gameData';

export function useKeyboardShortcuts({
  onUndo, onRedo,
  searchInputRef,
  modals,
  hasActiveFilter,
  clearFilters,
  setActiveTab,
  onToggleQuickSearch,
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      const action = editShortcut(e);
      if (action) {
        if (modals.some(m => m.open) || document.querySelector('dialog[open], [role="dialog"]')) return;
        e.preventDefault();
        if (action === 'undo') onUndo();
        else onRedo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        if (typeof onToggleQuickSearch === 'function') {
          e.preventDefault();
          onToggleQuickSearch();
        }
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const isInputField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        for (const modal of modals) {
          if (modal.open) {
            modal.close();
            return;
          }
        }
        if (document.querySelector('dialog[open], [role="dialog"]')) return;
        if (hasActiveFilter) {
          clearFilters();
        }
        if (isInputField) {
          e.preventDefault();
          searchInputRef.current?.blur();
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }
        return;
      }

      if (isInputField) return;

      if (e.key === '/') {
        e.preventDefault();
        e.stopPropagation();
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
        return;
      }

      if (e.key === '0' && TABS.length >= 10) {
        e.preventDefault();
        setActiveTab(TABS[9].id);
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= Math.min(9, TABS.length)) {
        e.preventDefault();
        setActiveTab(TABS[num - 1].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchInputRef, modals, hasActiveFilter, clearFilters, setActiveTab, onToggleQuickSearch, onUndo, onRedo]);
}
