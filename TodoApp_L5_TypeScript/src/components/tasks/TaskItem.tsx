import { Link } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { perform } from '../../features/history/commands';
import type { Task } from '../../model/schemas';
import { formatDueDate, isOverdue, listPath, PRIORITY_LABEL } from '../../model/taskPresentation';

type Props = { task: Task; search: string; today: string };

export default function TaskItem({ task, search, today }: Props) {
  const dispatch = useAppDispatch();
  const pending = useAppSelector((state) => state.history.pending);
  const completed = task.subtasks.filter((item) => item.done).length;
  const total = task.subtasks.length;
  const { id, listId } = task;
  const overdue = isOverdue(task, today);

  function toggle() {
    void dispatch(perform({
      label: `${task.done ? 'снятие отметки' : 'выполнение'} задачи «${task.title}»`,
      do: { endpoint: 'updateTask', arg: { id, listId, changes: { done: !task.done } } },
      undo: { endpoint: 'updateTask', arg: { id, listId, changes: { done: task.done } } },
    }));
  }

  function remove() {
    if (!window.confirm(`Удалить задачу «${task.title}»?`)) return;
    void dispatch(perform({
      label: `удаление задачи «${task.title}»`,
      do: { endpoint: 'deleteTask', arg: { id, listId } },
      undo: { endpoint: 'addTask', arg: task },
    }));
  }

  return (
    <article className={`task-card${task.done ? ' is-done' : ''}${overdue ? ' is-overdue' : ''}`}>
      <label className="task-check-wrap">
        <input type="checkbox" checked={task.done} onChange={toggle} disabled={pending}
          aria-label={`Отметить «${task.title}» выполненной`}/>
        <span className="custom-check"/>
      </label>
      <Link className="task-main" to={{ pathname: `${listPath(listId)}/tasks/${encodeURIComponent(id)}`, search }}>
        <span className="task-title">{task.title}</span>
        <span className="task-description">{task.description || 'Нет описания'}</span>
        <span className="task-metadata">
          <span className={`task-priority priority-${task.priority}`}>Приоритет: {PRIORITY_LABEL[task.priority]}</span>
          {task.dueDate ? <span>Срок: <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time></span> : <span>Без срока</span>}
          {overdue && <strong className="overdue-label">Просрочено</strong>}
        </span>
        {total > 0 && <span className="task-progress">↳ {completed}/{total} подзадач</span>}
      </Link>
      <button className="icon-button delete-button" onClick={remove} disabled={pending}
        aria-label={`Удалить задачу ${task.title}`}>×</button>
    </article>
  );
}
