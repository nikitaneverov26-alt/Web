import { Link } from 'react-router';
import { useGetListsQuery } from '../api/api.js';
export default function HomePage() {
  const { data: lists = [], isLoading, isFetching, isError, refetch } = useGetListsQuery();
  const tasks = lists.flatMap((list) => list.tasks ?? []);
  if (isLoading) return <section className="welcome-panel"><p>Загружаем ваши списки…</p></section>;
  if (isError) return <section className="welcome-panel"><h1>Не удалось загрузить данные</h1><p>Проверьте, запущен ли сервер задач.</p><button className="button-primary" onClick={refetch}>Повторить запрос</button></section>;
  const first = lists[0];
  return <section className="welcome-panel"><span className="eyebrow">ВАШЕ ПРОСТРАНСТВО</span><h1>Всё важное<br/><span>под контролем.</span></h1><p>Соберите мысли в списки, разбейте большие цели на маленькие шаги и двигайтесь вперёд.</p>{first ? <Link className="button-primary" to={`/lists/${first.id}`}>Открыть мои задачи <span>→</span></Link> : <p>Создайте первый список в боковой панели.</p>}<div className="welcome-stats"><div><b>{lists.length}</b><span>списков</span></div><div><b>{tasks.length}</b><span>всего задач</span></div><div><b>{tasks.filter((t) => t.done).length}</b><span>выполнено</span></div></div>{isFetching && <small>Обновляем данные…</small>}</section>;
}
