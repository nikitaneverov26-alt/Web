import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { useGetTaskQuery } from '../../api/api';
import { errorMessage } from '../../api/errors';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { perform } from '../../features/history/commands';
import type { Subtask, Task, TaskChanges } from '../../model/schemas';
import { isOverdue, listPath, localToday } from '../../model/taskPresentation';
import TaskSchedule from '../tasks/TaskSchedule';

export default function TaskCardRoute() {
  const { taskId, listId } = useParams();
  if (!taskId) return null;
  return <TaskCard key={taskId} taskId={taskId} expectedListId={listId}/>;
}

function TaskCard({ taskId, expectedListId }: { taskId: Task['id']; expectedListId?: Task['listId'] }) {
  const { data: task, isLoading, isError, error, refetch } = useGetTaskQuery(taskId);
  const { search } = useLocation();

  if (isLoading) return <section className="detail-panel"><p>Загрузка задачи…</p></section>;
  if (isError || !task || (expectedListId && task.listId !== expectedListId)) {
    return (
      <section className="detail-panel">
        <h2>Не удалось открыть задачу</h2>
        <p role="alert">{errorMessage(error, 'Задача не найдена в этом списке.')}</p>
        <div className="detail-footer">
          <Link className="button-secondary" to={expectedListId ? { pathname: listPath(expectedListId), search } : '/'}>Закрыть карточку</Link>
          {isError && <button className="button-primary" onClick={refetch}>Повторить запрос</button>}
        </div>
      </section>
    );
  }
  return <TaskEditor task={task} search={search}/>;
}

function TaskEditor({ task, search }: { task: Task; search: string }) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const pending = useAppSelector((state) => state.history.pending);
  const [subTitle, setSubTitle] = useState('');
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  const [descriptionDraft, setDescriptionDraft] = useState<string | null>(null);
  const { id, listId } = task;
  const back = { pathname: listPath(listId), search };
  const total = task.subtasks.length;
  const completed = task.subtasks.filter((item) => item.done).length;

  function save(changes: TaskChanges, previous: TaskChanges, label = `изменение задачи «${task.title}»`) {
    return dispatch(perform({
      label,
      do: { endpoint: 'updateTask', arg: { id, listId, changes } },
      undo: { endpoint: 'updateTask', arg: { id, listId, changes: previous } },
    }));
  }

  function saveSubtasks(subtasks: Subtask[], label: string) {
    return save({ subtasks }, { subtasks: task.subtasks }, label);
  }

  async function addSubtask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = subTitle.trim();
    if (!title) return;
    const saved = await saveSubtasks(
      [...task.subtasks, { id: crypto.randomUUID(), title, done: false }],
      `добавление подзадачи «${title}»`,
    );
    if (saved) setSubTitle('');
  }

  async function remove() {
    if (!window.confirm('Удалить эту задачу?')) return;
    const deleted = await dispatch(perform({
      label: `удаление задачи «${task.title}»`,
      do: { endpoint: 'deleteTask', arg: { id, listId } },
      undo: { endpoint: 'addTask', arg: task },
    }));
    if (deleted) navigate(back);
  }

  return (
    <section className="detail-panel" aria-label="Карточка задачи">
      <div className="detail-top">
        <h2>Карточка задачи</h2>
        <button className="icon-button" onClick={() => navigate(back)} aria-label="Закрыть карточку">×</button>
      </div>
      <label className="field-label" htmlFor="detail-title">Название</label>
      <input id="detail-title" className="detail-input title-input" value={titleDraft ?? task.title}
        onChange={(event) => setTitleDraft(event.target.value)} disabled={pending} onBlur={() => {
          const title = (titleDraft ?? task.title).trim() || 'Без названия';
          if (title !== task.title) void save({ title }, { title: task.title });
          setTitleDraft(null);
        }} maxLength={200}/>
      <label className="field-label" htmlFor="detail-description">Описание</label>
      <textarea id="detail-description" className="detail-input" rows={4} value={descriptionDraft ?? task.description}
        onChange={(event) => setDescriptionDraft(event.target.value)} disabled={pending} onBlur={() => {
          if (descriptionDraft !== null && descriptionDraft !== task.description) {
            void save({ description: descriptionDraft }, { description: task.description });
          }
          setDescriptionDraft(null);
        }} placeholder="Добавьте описание…" maxLength={1000}/>
      <TaskSchedule prefix="detail" priority={task.priority} dueDate={task.dueDate} disabled={pending}
        onPriorityChange={(priority) => {
          if (priority !== task.priority) void save({ priority }, { priority: task.priority }, `приоритет задачи «${task.title}»`);
        }}
        onDueDateChange={(dueDate) => {
          if (dueDate !== task.dueDate) void save({ dueDate }, { dueDate: task.dueDate }, `срок задачи «${task.title}»`);
        }}/>
      {isOverdue(task, localToday()) && <p className="overdue-label">Просрочено</p>}

      <div className="subtask-heading"><h3>Подзадачи</h3><span>{completed} из {total}</span></div>
      <div className="progress-track" aria-hidden="true"><span style={{ width: `${total ? completed / total * 100 : 0}%` }}/></div>
      <ul className="subtask-list">
        {task.subtasks.map((subtask) => (
          <li key={subtask.id}>
            <label>
              <input type="checkbox" checked={subtask.done} disabled={pending} onChange={() => {
                const subtasks = task.subtasks.map((item) => item.id === subtask.id ? { ...item, done: !item.done } : item);
                void saveSubtasks(subtasks, `изменение подзадачи «${subtask.title}»`);
              }}/>
              <span className={subtask.done ? 'subtask-done' : ''}>{subtask.title}</span>
            </label>
            <button disabled={pending} aria-label={`Удалить подзадачу ${subtask.title}`} onClick={() => {
              void saveSubtasks(task.subtasks.filter((item) => item.id !== subtask.id), `удаление подзадачи «${subtask.title}»`);
            }}>×</button>
          </li>
        ))}
      </ul>
      <form className="subtask-form" onSubmit={addSubtask}>
        <input value={subTitle} onChange={(event) => setSubTitle(event.target.value)} disabled={pending}
          placeholder="Новая подзадача…" aria-label="Новая подзадача" maxLength={200}/>
        <button type="submit" disabled={pending}>Добавить</button>
      </form>
      <div className="detail-footer">
        <button className="text-danger" onClick={remove} disabled={pending}>Удалить задачу</button>
        <Link className="button-primary" to={back}>Готово</Link>
      </div>
    </section>
  );
}
