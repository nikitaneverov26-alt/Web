import { NavLink, useNavigate } from 'react-router';
import { useState } from 'react';
import { useTodos } from '../../state/TodoContext.jsx';
export default function Sidebar({ open, onClose }) {
  const { state, dispatch } = useTodos(); const navigate = useNavigate(); const [name, setName] = useState('');
  function addList(e) { e.preventDefault(); const title = name.trim(); if (!title) return; const list = { id: crypto.randomUUID(), title }; dispatch({ type: 'list/added', list }); setName(''); navigate(`/lists/${list.id}`); onClose?.(); }
  function renameList(list) { const title = window.prompt('Новое название списка', list.title)?.trim(); if (title) dispatch({ type: 'list/updated', id: list.id, title }); }
  function removeList(list) { if (window.confirm(`Удалить список «${list.title}» и все его задачи?`)) { dispatch({ type: 'list/removed', id: list.id }); navigate('/'); } }
  return <><div className={`sidebar-backdrop ${open ? 'is-visible' : ''}`} onClick={onClose} /><aside className={`sidebar ${open ? 'is-open' : ''}`}>
    <div className="brand"><span className="brand-mark">✓</span><span>Todo App <b>V2</b></span></div>
    <div className="sidebar-label">МОИ СПИСКИ</div>
    <nav className="list-nav" aria-label="Списки задач">
      {state.lists.map((list) => { const count = state.tasks.filter((t) => t.listId === list.id && !t.done).length; return <div className="list-nav-row" key={list.id}><NavLink to={`/lists/${list.id}`} onClick={onClose} className={({ isActive }) => `list-link ${isActive ? 'active' : ''}`}><span className="list-dot" /> <span className="list-link-title">{list.title}</span><span className="list-count">{count}</span></NavLink><div className="list-tools"><button title="Переименовать список" aria-label={`Переименовать ${list.title}`} onClick={() => renameList(list)}>···</button><button title="Удалить список" aria-label={`Удалить ${list.title}`} onClick={() => removeList(list)}>×</button></div></div>; })}
    </nav>
    <form className="new-list-form" onSubmit={addList}><input aria-label="Название нового списка" placeholder="Новый список..." value={name} onChange={(e) => setName(e.target.value)} maxLength={50}/><button aria-label="Создать список" type="submit">+</button></form>
    <div className="sidebar-foot">Меньше хаоса — больше сделанного.</div>
  </aside></>;
}
