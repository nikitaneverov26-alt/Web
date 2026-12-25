import { useState } from 'react';
import type { FormEvent } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useGetListsQuery, useGetListsWithTasksQuery, useAddListMutation, useDeleteListMutation } from '../../api/api';
import { errorMessage } from '../../api/errors';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { perform } from '../../features/history/commands';
import { forgetList, pendingChanged } from '../../features/history/historySlice';
import { notify } from '../../features/notifications/uiSlice';
import type { List } from '../../model/schemas';
import { listPath } from '../../model/taskPresentation';

type Props = { open: boolean; onClose: () => void };

export default function Sidebar({ open, onClose }: Props) {
  const { data: lists = [], isLoading, error } = useGetListsQuery();
  const countsQuery = useGetListsWithTasksQuery();
  const [addList, addState] = useAddListMutation();
  const [deleteList] = useDeleteListMutation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const pending = useAppSelector((state) => state.history.pending);
  const [name, setName] = useState('');
  const counts = new Map((countsQuery.data ?? []).map(({ id, tasks }) => [id, tasks.filter((task) => !task.done).length]));

  async function createList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = name.trim();
    if (!title || addState.isLoading || pending) return;
    try {
      const list = await addList({ id: crypto.randomUUID(), title, createdAt: Date.now() }).unwrap();
      setName('');
      navigate(listPath(list.id));
      onClose();
    } catch (failure) {
      dispatch(notify(errorMessage(failure, 'Не удалось создать список.')));
    }
  }

  function rename(list: List) {
    const title = window.prompt('Новое название списка', list.title)?.trim();
    if (!title || title === list.title) return;
    void dispatch(perform({
      label: `переименование списка «${list.title}»`,
      do: { endpoint: 'renameList', arg: { id: list.id, title } },
      undo: { endpoint: 'renameList', arg: { id: list.id, title: list.title } },
    }));
  }

  async function remove(list: List) {
    if (pending || !window.confirm(`Удалить список «${list.title}» и все его задачи?`)) return;
    dispatch(pendingChanged(true));
    try {
      await deleteList({ id: list.id }).unwrap();
      dispatch(forgetList(list.id));
      navigate('/');
      onClose();
    } catch (failure) {
      dispatch(notify(errorMessage(failure, 'Не удалось удалить список целиком. Проверьте оставшиеся задачи и повторите попытку.')));
    } finally {
      dispatch(pendingChanged(false));
    }
  }

  return (
    <>
      {open && <button className="sidebar-backdrop is-visible" type="button" onClick={onClose} aria-label="Закрыть меню"/>}
      <aside className={`sidebar${open ? ' is-open' : ''}`} id="sidebar">
        <div className="brand"><span className="brand-mark" aria-hidden="true">✓</span><NavLink to="/" onClick={onClose}>Todo App</NavLink></div>
        <div className="sidebar-label">МОИ СПИСКИ</div>
        <nav className="list-nav" aria-label="Списки задач">
          {isLoading && <p className="sidebar-loading">Загрузка…</p>}
          {error && <p className="sidebar-loading">{errorMessage(error, 'Списки недоступны.')}</p>}
          {lists.map((list) => {
            const count = countsQuery.isError ? undefined : counts.get(list.id);
            return (
              <div className="list-nav-row" key={list.id}>
                <NavLink to={listPath(list.id)} onClick={onClose} className={({ isActive }) => `list-link ${isActive ? 'active' : ''}`}>
                  <span className="list-dot"/><span className="list-link-title">{list.title}</span>
                  {count !== undefined && <span className="list-count" aria-label={`Активных задач: ${count}`}>{count}</span>}
                </NavLink>
                <div className="list-tools">
                  <button disabled={pending} title="Переименовать список" aria-label={`Переименовать ${list.title}`}
                    onClick={() => rename(list)}>···</button>
                  <button disabled={pending} title="Удалить список" aria-label={`Удалить ${list.title}`}
                    onClick={() => remove(list)}>×</button>
                </div>
              </div>
            );
          })}
        </nav>
        <form className="new-list-form" onSubmit={createList}>
          <input aria-label="Название нового списка" placeholder="Новый список…" value={name}
            onChange={(event) => setName(event.target.value)} maxLength={50}/>
          <button aria-label="Создать список" type="submit" disabled={addState.isLoading || pending}>+</button>
        </form>
      </aside>
    </>
  );
}
