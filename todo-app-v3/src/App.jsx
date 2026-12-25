import { Routes, Route, useParams } from 'react-router';
import Layout from './pages/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import ListPage from './pages/ListPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import TaskCard from './components/task-card/TaskCard.jsx';
function ListRoute() { const { listId } = useParams(); return <ListPage key={listId} />; }
export default function App() { return <Routes><Route path="/" element={<Layout/>}><Route index element={<HomePage/>}/><Route path="lists/:listId" element={<ListRoute/>}><Route path="tasks/:taskId" element={<TaskCard/>}/></Route><Route path="*" element={<NotFoundPage/>}/></Route></Routes>; }
