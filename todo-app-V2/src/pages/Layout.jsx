import { Outlet, useLocation } from 'react-router';
import { useState } from 'react';
import Sidebar from '../components/lists/Sidebar.jsx';
import { useTheme } from '../theme/ThemeContext.jsx';
export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false); const { theme, toggleTheme } = useTheme(); const location = useLocation();
  return <div className="app-shell"><Sidebar open={menuOpen} onClose={() => setMenuOpen(false)}/><main className="workspace"><header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Открыть меню">☰</button><div className="breadcrumb">Рабочее пространство <span>/</span> <b>{location.pathname.includes('/tasks/') ? 'Задача' : 'Мои задачи'}</b></div><button className="theme-toggle" onClick={toggleTheme} aria-label={`Включить ${theme === 'dark' ? 'светлую' : 'тёмную'} тему`}><span>{theme === 'dark' ? '☼' : '☾'}</span><span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span></button></header><div className="page-content"><Outlet /></div><footer className="app-footer">TODO APP V2 <span>·</span> ПЛАНИРУЙ. ДЕЛАЙ. ПОВТОРЯЙ.</footer></main></div>;
}
