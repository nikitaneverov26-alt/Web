import { Link } from 'react-router';
export default function TaskItem({ task, listId, onToggle, onDelete, filter }) {
  const done = task.subtasks?.filter((s) => s.done).length ?? 0; const total = task.subtasks?.length ?? 0;
  return <article className={`task-card ${task.done ? 'is-done' : ''}`}>
    <label className="task-check-wrap"><input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} aria-label={`Отметить «${task.title}» выполненной`} /><span className="custom-check" /></label>
    <Link className="task-main" to={`/lists/${listId}/tasks/${task.id}?filter=${filter}`}><span className="task-title">{task.title}</span><span className="task-description">{task.description || 'Нет описания'}</span>{total > 0 && <span className="task-progress">↳ {done}/{total} подзадач</span>}</Link>
    <button className="icon-button delete-button" onClick={() => onDelete(task)} aria-label={`Удалить задачу ${task.title}`}>×</button>
  </article>;
}
