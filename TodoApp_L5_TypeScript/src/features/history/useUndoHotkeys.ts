import { useEffect } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { redo, undo } from './commands';

const TEXT_FIELDS = 'input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

export function useUndoHotkeys() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.target instanceof Element && event.target.closest(TEXT_FIELDS)) return;
      if (event.code === 'KeyZ' && !event.shiftKey) {
        event.preventDefault();
        dispatch(undo());
      } else if (event.code === 'KeyY' || (event.code === 'KeyZ' && event.shiftKey)) {
        event.preventDefault();
        dispatch(redo());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);
}
