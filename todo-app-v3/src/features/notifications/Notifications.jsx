import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearNotice } from './uiSlice.js';
import { undo } from '../history/commands.js';
export default function Notifications() {
  const { message, id, undoAvailable } = useSelector((state) => state.ui); const dispatch = useDispatch();
  useEffect(() => { if (!message) return undefined; const timer = window.setTimeout(() => dispatch(clearNotice()), 4500); return () => window.clearTimeout(timer); }, [message, id, dispatch]);
  if (!message) return null;
  return <div className="toast" role="status" aria-live="polite">{message}{undoAvailable && <button className="toast-undo" onClick={() => { dispatch(clearNotice()); dispatch(undo()); }}>Отменить</button>}<button onClick={() => dispatch(clearNotice())} aria-label="Закрыть уведомление">×</button></div>;
}
