import { Route, Routes, useParams } from 'react-router';
import Layout from './pages/Layout';
import HomePage from './pages/HomePage';
import ListPage from './pages/ListPage';
import NotFoundPage from './pages/NotFoundPage';
import TaskCard from './components/task-card/TaskCard';

function ListRoute() {
  const { listId } = useParams();
  return listId ? <ListPage key={listId} listId={listId}/> : <NotFoundPage/>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout/>}>
        <Route index element={<HomePage/>}/>
        <Route path="lists/:listId" element={<ListRoute/>}>
          <Route path="tasks/:taskId" element={<TaskCard/>}/>
        </Route>
        <Route path="tasks/:taskId" element={<TaskCard/>}/>
        <Route path="*" element={<NotFoundPage/>}/>
      </Route>
    </Routes>
  );
}
