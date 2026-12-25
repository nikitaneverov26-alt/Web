import { NavLink, useNavigate } from 'react-router';
import { useState } from 'react';
import { useGetListsQuery, useAddListMutation, useRenameListMutation, useDeleteListMutation } from '../../api/api.js';
import { useDispatch } from 'react-redux';
import { perform } from '../../features/history/commands.js';
import { notify } from '../../features/notifications/uiSlice.js';
export default function Sidebar({ open, onClose }) {
  const { data: lists = [], isLoading } = useGetListsQuery();
  const [addList, addState] = useAddListMutation(); const [renameList] = useRenameListMutation(); const [deleteList] = useDeleteListMutation();
  const navigate = useNavigate(); const dispatch = useDispatch(); const [name, setName] = useState('');
  async function createList(e) { e.preventDefault(); const title = name.trim(); if (!title || addState.isLoading) return; const list = { id: crypto.randomUUID(), title, createdAt: Date.now() }; try { await addList(list).unwrap(); setName(''); navigate(`/lists/${list.id}`); onClose?.(); } catch { dispatch(notify('Не удалось создать список')); } }
  function rename(list) { const title = window.prompt('Новое название списка', list.title)?.trim(); if (title && title !== list.title) dispatch(perform({ label: `переименование списка «${list.title}»`, do: { endpoint: 'renameList', arg: { id: list.id, title } }, undo: { endpoint: 'renameList', arg: { id: list.id, title: list.title } } })); }
  async function remove(list) { if (!window.confirm(`Удалить список «${list.title}» и все его задачи?`)) return; try { await deleteList({ id: list.id }).unwrap(); navigate('/'); } catch { dispatch(notify('Не удалось удалить список')); } }
  return <><div className={`sidebar-backdrop ${open ? 'is-visible' : ''}`} onClick={onClose} /><aside className={`sidebar ${open ? 'is-open' : ''}`}>
    <div className="brand"><span className="brand-mark">✓</span><span>Todo App <b>V2</b></span></div><div className="sidebar-label">МОИ СПИСКИ</div>
    <nav className="list-nav" aria-label="Списки задач">{isLoading ? <p className="sidebar-loading">Загрузка…</p> : lists.map((list) => { const count = (list.tasks ?? []).filter((t) => !t.done).length; return <div className="list-nav-row" key={list.id}><NavLink to={`/lists/${list.id}`} onClick={onClose} className={({ isActive }) => `list-link ${isActive ? 'active' : ''}`}><span className="list-dot"/><span className="list-link-title">{list.title}</span><span className="list-count">{count}</span></NavLink><div className="list-tools"><button title="Переименовать список" aria-label={`Переименовать ${list.title}`} onClick={() => rename(list)}>···</button><button title="Удалить список" aria-label={`Удалить ${list.title}`} onClick={() => remove(list)}>×</button></div></div>; })}</nav>
    <form className="new-list-form" onSubmit={createList}><input aria-label="Название нового списка" placeholder="Новый список..." value={name} onChange={(e) => setName(e.target.value)} maxLength={50}/><button aria-label="Создать список" type="submit" disabled={addState.isLoading}>+</button></form><div className="sidebar-foot">Меньше хаоса — больше сделанного.</div>
  </aside></>;
}
