import { Link } from 'react-router';
import { useGetListsQuery, useGetListsWithTasksQuery } from '../api/api';
import { errorMessage } from '../api/errors';
import { listPath } from '../model/taskPresentation';

export default function HomePage() {
  const lists = useGetListsQuery();
  const overview = useGetListsWithTasksQuery();
  const tasks = overview.data?.flatMap((list) => list.tasks) ?? [];
  const first = lists.data?.at(0);
  const error = lists.error ?? overview.error;

  if (lists.isLoading || overview.isLoading) return <section className="welcome-panel"><p>Загружаем ваши списки…</p></section>;

  return (
    <section className="welcome-panel">
      <h1>Мои задачи</h1>
      {error && <p role="alert">{errorMessage(error, 'Не удалось загрузить данные. Проверьте сервер и повторите запрос.')}</p>}
      {error && (
        <button className="button-secondary" onClick={() => { lists.refetch(); overview.refetch(); }}>Повторить запрос</button>
      )}
      {first && <Link className="button-primary" to={listPath(first.id)}>Открыть мои задачи <span aria-hidden="true">→</span></Link>}
      {!first && !lists.isError && <p>Создайте первый список в боковой панели.</p>}
      {!error && (
        <div className="welcome-stats">
          <div><b>{lists.data?.length ?? 0}</b><span>списков</span></div>
          <div><b>{tasks.length}</b><span>всего задач</span></div>
          <div><b>{tasks.filter((task) => task.done).length}</b><span>выполнено</span></div>
        </div>
      )}
    </section>
  );
}
