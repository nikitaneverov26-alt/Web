import { Outlet, useLocation } from 'react-router';
import { useState } from 'react';
import Sidebar from '../components/lists/Sidebar';
import { useTheme } from '../theme/ThemeContext';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { undo, redo } from '../features/history/commands';
import { useUndoHotkeys } from '../features/history/useUndoHotkeys';
import Notifications from '../features/notifications/Notifications';

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { past, future, pending } = useAppSelector((state) => state.history);
  useUndoHotkeys();

  const undoLabel = past.at(-1)?.label;
  const redoLabel = future.at(-1)?.label;
  const undoText = undoLabel ? `Отменить: ${undoLabel}` : 'Отменить';
  const redoText = redoLabel ? `Повторить: ${redoLabel}` : 'Повторить';
  const themeName = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема';

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)}/>
      <main className="workspace">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMenuOpen((open) => !open)}
            aria-controls="sidebar" aria-expanded={menuOpen} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}>☰</button>
          <div className="breadcrumb">Рабочее пространство <span>/</span> <b>{location.pathname.includes('/tasks/') ? 'Задача' : 'Мои задачи'}</b></div>
          <div className="history-controls">
            <button className="history-button" onClick={() => dispatch(undo())} disabled={pending || !undoLabel}
              aria-label={undoText} title={undoText}>↶</button>
            <button className="history-button" onClick={() => dispatch(redo())} disabled={pending || !redoLabel}
              aria-label={redoText} title={redoText}>↷</button>
          </div>
          <button className="theme-toggle" onClick={toggleTheme} aria-label={themeName}>
            <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span><span>{themeName}</span>
          </button>
        </header>
        <div className="page-content"><Outlet/></div>
        <Notifications/>
      </main>
    </div>
  );
}
