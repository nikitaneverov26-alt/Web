import { Link } from 'react-router';
import { useDispatch } from 'react-redux';
import { perform } from '../../features/history/commands.js';
export default function TaskItem({ task, listId, filter }) {
  const dispatch = useDispatch();
  const done = task.subtasks?.filter((s) => s.done).length ?? 0; const total = task.subtasks?.length ?? 0;
  function toggle() { dispatch(perform({ label: `${task.done ? 'снятие отметки' : 'выполнение'} задачи «${task.title}»`, do: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { done: !task.done } } }, undo: { endpoint: 'updateTask', arg: { id: task.id, listId, changes: { done: task.done } } } })); }
  function remove() { if (window.confirm(`Удалить задачу «${task.title}»?`)) dispatch(perform({ label: `удаление задачи «${task.title}»`, do: { endpoint: 'deleteTask', arg: { id: task.id, listId } }, undo: { endpoint: 'addTask', arg: task } })); }
  return <article className={`task-card ${task.done ? 'is-done' : ''}`}><label className="task-check-wrap"><input type="checkbox" checked={task.done} onChange={toggle} aria-label={`Отметить «${task.title}» выполненной`}/><span className="custom-check"/></label><Link className="task-main" to={`/lists/${listId}/tasks/${task.id}?filter=${filter}`}><span className="task-title">{task.title}</span><span className="task-description">{task.description || 'Нет описания'}</span>{total > 0 && <span className="task-progress">↳ {done}/{total} подзадач</span>}</Link><button className="icon-button delete-button" onClick={remove} aria-label={`Удалить задачу ${task.title}`}>×</button></article>;
}
