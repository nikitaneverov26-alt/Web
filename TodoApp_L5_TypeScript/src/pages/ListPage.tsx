import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Outlet, useLocation, useSearchParams } from 'react-router';
import { useGetListsQuery, useGetTasksQuery } from '../api/api';
import { errorMessage } from '../api/errors';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { perform } from '../features/history/commands';
import { useDebounce } from '../hooks/useDebounce';
import type { List, Task } from '../model/schemas';
import { FILTER_LABEL, SORT_LABEL, filterSchema, localToday, sortSchema, sortTasks } from '../model/taskPresentation';
import TaskItem from '../components/tasks/TaskItem';
import TaskSchedule from '../components/tasks/TaskSchedule';

export default function ListPage({ listId }: { listId: List['id'] }) {
  const dispatch = useAppDispatch();
  const pending = useAppSelector((state) => state.history.pending);
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const listsQuery = useGetListsQuery();
  const tasksQuery = useGetTasksQuery(listId);
  const list = listsQuery.data?.find((item) => item.id === listId);
  const listTasks = tasksQuery.data ?? [];
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [dueDate, setDueDate] = useState<Task['dueDate']>(null);
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  const filter = filterSchema.catch('all').parse(params.get('filter'));
  const sort = sortSchema.catch('created').parse(params.get('sort'));
  const query = params.get('q') ?? '';
  const delayed = useDebounce(query, 300).trim();
  const today = localToday();

  function setOption(key: 'filter' | 'sort' | 'q', value: string, defaultValue: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value === defaultValue) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: key === 'q' });
  }

  if (listsQuery.isLoading || tasksQuery.isLoading) {
    return <section className="welcome-panel"><p>Загружаем задачи…</p></section>;
  }
  if (listsQuery.isError || tasksQuery.isError) {
    return (
      <section className="welcome-panel">
        <h1>Не удалось загрузить данные</h1>
        <p role="alert">{errorMessage(listsQuery.error ?? tasksQuery.error, 'Проверьте сервер и повторите запрос.')}</p>
        <button className="button-primary" onClick={() => { listsQuery.refetch(); tasksQuery.refetch(); }}>Повторить запрос</button>
      </section>
    );
  }
  if (!list) {
    return <section className="welcome-panel"><h1>Список не найден</h1><p>Возможно, он был удалён или ссылка устарела.</p><Link className="button-primary" to="/">На главную</Link></section>;
  }

  const searchTerm = delayed.toLocaleLowerCase('ru');
  const filtered = listTasks.filter((task) => {
    const matchesStatus = filter === 'all' || (filter === 'completed' ? task.done : !task.done);
    return matchesStatus && task.title.toLocaleLowerCase('ru').includes(searchTerm);
  });
  const visible = sortTasks(filtered, sort);
  const active = listTasks.filter((task) => !task.done).length;
  const completed = listTasks.length - active;

  async function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError('Введите название задачи');
      titleRef.current?.focus();
      return;
    }
    const task: Task = {
      id: crypto.randomUUID(), listId, title: clean, description: description.trim(),
      done: false, subtasks: [], createdAt: Date.now(), priority, dueDate,
    };
    const saved = await dispatch(perform({
      label: `добавление задачи «${clean}»`,
      do: { endpoint: 'addTask', arg: task },
      undo: { endpoint: 'deleteTask', arg: { id: task.id, listId } },
    }));
    if (saved) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(null);
      setError('');
    }
  }

  async function clearCompleted() {
    if (!completed || !window.confirm('Удалить все выполненные задачи?')) return;
    for (const task of listTasks.filter((item) => item.done)) {
      const removed = await dispatch(perform({
        label: `удаление задачи «${task.title}»`,
        do: { endpoint: 'deleteTask', arg: { id: task.id, listId } },
        undo: { endpoint: 'addTask', arg: task },
      }));
      if (!removed) break;
    }
  }

  return (
    <div className="list-layout">
      <section className="list-main">
        <div className="list-heading">
          <div>
            <span className="eyebrow">ВАШ СПИСОК</span>
            <h1>{list.title}<span className="heading-count">{listTasks.length}</span></h1>
          </div>
          <button className="clear-button" onClick={clearCompleted} disabled={!completed || pending}>Очистить выполненные</button>
        </div>

        <form className="task-create" onSubmit={addTask} noValidate aria-label="Новая задача">
          <div className="task-create-fields">
            <input ref={titleRef} value={title} onChange={(event) => { setTitle(event.target.value); setError(''); }}
              placeholder="Название задачи…" aria-label="Название задачи" aria-invalid={Boolean(error)}
              aria-describedby={error ? 'task-title-error' : undefined} maxLength={200} disabled={pending}/>
            <input value={description} onChange={(event) => setDescription(event.target.value)}
              placeholder="Краткое описание (необязательно)" aria-label="Описание задачи" maxLength={300} disabled={pending}/>
            <TaskSchedule prefix="create" priority={priority} dueDate={dueDate} disabled={pending}
              onPriorityChange={setPriority} onDueDateChange={setDueDate}/>
          </div>
          <button className="add-button" type="submit" aria-label="Добавить задачу" disabled={pending}>+</button>
          {error && <p className="form-error" id="task-title-error" role="alert">{error}</p>}
        </form>

        <div className="task-toolbar">
          <div className="filter-tabs" role="group" aria-label="Фильтр задач">
            {filterSchema.options.map((value) => (
              <button key={value} aria-pressed={filter === value} className={filter === value ? 'selected' : ''}
                onClick={() => setOption('filter', value, 'all')}>{FILTER_LABEL[value]}</button>
            ))}
          </div>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input type="search" value={query} onChange={(event) => setOption('q', event.target.value, '')}
              placeholder="Поиск задач…" aria-label="Поиск задач"/>
          </label>
          <label className="task-sort">
            Сортировка
            <select value={sort} onChange={(event) => {
              const value = sortSchema.safeParse(event.target.value);
              if (value.success) setOption('sort', value.data, 'created');
            }}>
              {sortSchema.options.map((key) => <option key={key} value={key}>{SORT_LABEL[key]}</option>)}
            </select>
          </label>
        </div>
        <div className="result-line" aria-live="polite">
          Найдено задач: {visible.length}{tasksQuery.isFetching ? ' · обновление…' : ''}
        </div>
        {visible.length > 0 ? (
          <div className="task-list">
            {visible.map((task) => <TaskItem key={task.id} task={task} search={search} today={today}/>)}
          </div>
        ) : (
          <div className="empty-state">
            <h2>{delayed ? 'Ничего не найдено' : filter === 'completed' ? 'Пока нет выполненных задач' : filter === 'active' ? 'Нет активных задач' : 'Список пуст'}</h2>
            {delayed && <button className="button-secondary" onClick={() => setOption('q', '', '')}>Сбросить поиск</button>}
          </div>
        )}
      </section>
      <aside className="list-aside" aria-label="Статистика списка">
        <div className="summary-card">
          <div className="summary-number">{active}</div>
          <p>задач осталось выполнить</p>
          <div className="summary-divider"/>
          <div className="summary-row"><span>Выполнено</span><b>{completed}</b></div>
          <div className="summary-row"><span>Всего</span><b>{listTasks.length}</b></div>
        </div>
      </aside>
      <Outlet/>
    </div>
  );
}
