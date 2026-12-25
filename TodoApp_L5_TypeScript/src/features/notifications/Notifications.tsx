import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { clearNotice } from './uiSlice';
import { undo } from '../history/commands';

export default function Notifications() {
  const { message, id, undoAvailable } = useAppSelector((state) => state.ui);
  const pending = useAppSelector((state) => state.history.pending);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => dispatch(clearNotice()), 4500);
    return () => window.clearTimeout(timer);
  }, [message, id, dispatch]);

  if (!message) return null;
  return (
    <div className="toast">
      <span role="status">{message}</span>
      {undoAvailable && <button className="toast-undo" disabled={pending} onClick={() => {
        dispatch(clearNotice());
        dispatch(undo());
      }}>Отменить</button>}
      <button onClick={() => dispatch(clearNotice())} aria-label="Закрыть уведомление">×</button>
    </div>
  );
}
