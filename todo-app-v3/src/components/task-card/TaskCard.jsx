import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useState } from 'react';
import { useGetTasksQuery } from '../../api/api.js';
import { useDispatch } from 'react-redux';
import { perform } from '../../features/history/commands.js';
export default function TaskCard() {
  const { listId, taskId } = useParams(); const [params] = useSearchParams(); const navigate = useNavigate(); const { data: tasks = [], isLoading, isError, refetch } = useGetTasksQuery(listId); const dispatch = useDispatch();
  const task = tasks.find((t) => t.id === taskId); const [subTitle, setSubTitle] = useState(''); const [titleDraft, setTitleDraft] = useState(null); const [descriptionDraft, setDescriptionDraft] = useState(null);
  if (isLoading) return <section className="detail-panel"><p>Загрузка задачи…</p></section>;
  if (isError) return <section className="detail-panel"><h2>Не удалось загрузить задачу</h2><button onClick={refetch}>Повторить</button></section>;
  if (!task) return <section className="detail-panel"><h2>Задача не найдена</h2><Link to={`/lists/${listId}`}>Вернуться к списку</Link></section>;
  const done = task.subtasks.filter((s) => s.done).length; const total = task.subtasks.length;
  function saveField(key, value, previous) { if (value === previous) return; dispatch(perform({ label: `изменение задачи «${task.title}»`, do: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { [key]: value } } }, undo: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { [key]: previous } } } })); }
  function saveSubtasks(next, label) { dispatch(perform({ label, do: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { subtasks: next } } }, undo: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { subtasks: task.subtasks } } } })); }
  function addSubtask(e) { e.preventDefault(); const title = subTitle.trim(); if (!title) return; saveSubtasks([...task.subtasks, { id: crypto.randomUUID(), title, done: false }], `добавление подзадачи «${title}»`); setSubTitle(''); }
  return <section className="detail-panel"><div className="detail-top"><span className="eyebrow">КАРТОЧКА ЗАДАЧИ</span><button className="icon-button" onClick={() => navigate(`/lists/${listId}?filter=${params.get('filter') || 'all'}`)} aria-label="Закрыть карточку">×</button></div>
    <label className="field-label" htmlFor="detail-title">Название</label><input id="detail-title" className="detail-input title-input" value={titleDraft ?? task.title} onChange={(e) => setTitleDraft(e.target.value)} onBlur={() => { const value = (titleDraft ?? task.title).trim() || 'Без названия'; saveField('title', value, task.title); setTitleDraft(null); }} maxLength={200}/>
    <label className="field-label" htmlFor="detail-description">Описание</label><textarea id="detail-description" className="detail-input" rows="4" value={descriptionDraft ?? task.description} onChange={(e) => setDescriptionDraft(e.target.value)} onBlur={() => { saveField('description', descriptionDraft ?? task.description, task.description); setDescriptionDraft(null); }} placeholder="Добавьте описание…" maxLength={1000}/>
    <div className="subtask-heading"><h3>Подзадачи</h3><span>{done} из {total}</span></div><div className="progress-track"><span style={{ width: `${total ? done / total * 100 : 0}%` }}/></div>
    <ul className="subtask-list">{task.subtasks.map((s) => <li key={s.id}><label><input type="checkbox" checked={s.done} onChange={() => saveSubtasks(task.subtasks.map((item) => item.id === s.id ? { ...item, done: !item.done } : item), `изменение подзадачи «${s.title}»`)}/><span className={s.done ? 'subtask-done' : ''}>{s.title}</span></label><button onClick={() => saveSubtasks(task.subtasks.filter((item) => item.id !== s.id), `удаление подзадачи «${s.title}»`)} aria-label={`Удалить подзадачу ${s.title}`}>×</button></li>)}</ul>
    <form className="subtask-form" onSubmit={addSubtask}><input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} placeholder="Новая подзадача…" aria-label="Новая подзадача"/><button type="submit">Добавить</button></form>
    <div className="detail-footer"><button className="text-danger" onClick={() => { if (window.confirm('Удалить эту задачу?')) { dispatch(perform({ label: `удаление задачи «${task.title}»`, do: { endpoint: 'deleteTask', arg: { id: task.id, listId } }, undo: { endpoint: 'addTask', arg: task } })); navigate(`/lists/${listId}`); } }}>Удалить задачу</button><Link className="button-primary" to={`/lists/${listId}?filter=${params.get('filter') || 'all'}`}>Готово</Link></div>
  </section>;
}
