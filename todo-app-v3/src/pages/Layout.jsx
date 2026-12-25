import { Outlet, useLocation } from 'react-router';
import { useState } from 'react';
import Sidebar from '../components/lists/Sidebar.jsx';
import { useTheme } from '../theme/ThemeContext.jsx';
import { useDispatch, useSelector } from 'react-redux';
import { undo, redo } from '../features/history/commands.js';
import { useUndoHotkeys } from '../features/history/useUndoHotkeys.js';
import Notifications from '../features/notifications/Notifications.jsx';
export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false); const { theme, toggleTheme } = useTheme(); const location = useLocation();
  const dispatch = useDispatch(); const history = useSelector((state) => state.history); useUndoHotkeys();
  return <div className="app-shell"><Sidebar open={menuOpen} onClose={() => setMenuOpen(false)}/><main className="workspace"><header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Открыть меню">☰</button><div className="breadcrumb">Рабочее пространство <span>/</span> <b>{location.pathname.includes('/tasks/') ? 'Задача' : 'Мои задачи'}</b></div><div className="history-controls"><button className="history-button" onClick={() => dispatch(undo())} disabled={history.pending || !history.past.length} aria-label={history.past.at(-1)?.label ? `Отменить: ${history.past.at(-1).label}` : 'Отменить'} title={history.past.at(-1)?.label ? `Отменить: ${history.past.at(-1).label}` : 'Отменить'}>↶</button><button className="history-button" onClick={() => dispatch(redo())} disabled={history.pending || !history.future.length} aria-label={history.future.at(-1)?.label ? `Повторить: ${history.future.at(-1).label}` : 'Повторить'} title={history.future.at(-1)?.label ? `Повторить: ${history.future.at(-1).label}` : 'Повторить'}>↷</button></div><button className="theme-toggle" onClick={toggleTheme} aria-label={`Включить ${theme === 'dark' ? 'светлую' : 'тёмную'} тему`}><span>{theme === 'dark' ? '☼' : '☾'}</span><span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span></button></header><div className="page-content"><Outlet /></div><footer className="app-footer">TODO APP V2 <span>·</span> REDUX EDITION <span>·</span> ПЛАНИРУЙ. ДЕЛАЙ. ПОВТОРЯЙ.</footer><Notifications/></main></div>;
}
