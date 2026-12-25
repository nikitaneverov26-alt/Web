import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useState } from 'react';
import { useTodos } from '../../state/TodoContext.jsx';
export default function TaskCard() {
  const { listId, taskId } = useParams(); const [params] = useSearchParams(); const navigate = useNavigate(); const { state, dispatch } = useTodos();
  const task = state.tasks.find((t) => t.id === taskId && t.listId === listId); const [subTitle, setSubTitle] = useState('');
  if (!task) return <section className="detail-panel"><h2>Задача не найдена</h2><Link to={`/lists/${listId}`}>Вернуться к списку</Link></section>;
  const done = task.subtasks.filter((s) => s.done).length; const total = task.subtasks.length;
  const patch = (key, value) => dispatch({ type: 'task/updated', id: task.id, patch: { [key]: value } });
  function addSubtask(e) { e.preventDefault(); const title = subTitle.trim(); if (!title) return; dispatch({ type: 'subtask/added', taskId, subtask: { id: crypto.randomUUID(), title, done: false } }); setSubTitle(''); }
  return <section className="detail-panel"><div className="detail-top"><span className="eyebrow">КАРТОЧКА ЗАДАЧИ</span><button className="icon-button" onClick={() => navigate(`/lists/${listId}?filter=${params.get('filter') || 'all'}`)} aria-label="Закрыть карточку">×</button></div>
    <label className="field-label" htmlFor="detail-title">Название</label><input id="detail-title" className="detail-input title-input" value={task.title} onChange={(e) => patch('title', e.target.value)} onBlur={(e) => { if (!e.target.value.trim()) patch('title', 'Без названия'); }} maxLength={200}/>
    <label className="field-label" htmlFor="detail-description">Описание</label><textarea id="detail-description" className="detail-input" rows="4" value={task.description} onChange={(e) => patch('description', e.target.value)} placeholder="Добавьте описание..." maxLength={1000}/>
    <div className="subtask-heading"><h3>Подзадачи</h3><span>{done} из {total}</span></div><div className="progress-track"><span style={{ width: `${total ? done / total * 100 : 0}%` }}/></div>
    <ul className="subtask-list">{task.subtasks.map((s) => <li key={s.id}><label><input type="checkbox" checked={s.done} onChange={() => dispatch({ type: 'subtask/toggled', taskId, id: s.id })}/><span className={s.done ? 'subtask-done' : ''}>{s.title}</span></label><button onClick={() => dispatch({ type: 'subtask/removed', taskId, id: s.id })} aria-label={`Удалить подзадачу ${s.title}`}>×</button></li>)}</ul>
    <form className="subtask-form" onSubmit={addSubtask}><input value={subTitle} onChange={(e) => setSubTitle(e.target.value)} placeholder="Новая подзадача..." aria-label="Новая подзадача"/><button type="submit">Добавить</button></form>
    <div className="detail-footer"><button className="text-danger" onClick={() => { if (window.confirm('Удалить эту задачу?')) { dispatch({ type: 'task/removed', id: task.id }); navigate(`/lists/${listId}`); } }}>Удалить задачу</button><Link className="button-primary" to={`/lists/${listId}?filter=${params.get('filter') || 'all'}`}>Готово</Link></div>
  </section>;
}
