import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { redo, undo } from './commands.js';
const TEXT_FIELDS = 'input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
export function useUndoHotkeys() {
  const dispatch = useDispatch();
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.target.closest?.(TEXT_FIELDS)) return;
      if (event.code === 'KeyZ' && !event.shiftKey) { event.preventDefault(); dispatch(undo()); }
      else if (event.code === 'KeyY' || (event.code === 'KeyZ' && event.shiftKey)) { event.preventDefault(); dispatch(redo()); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);
}
