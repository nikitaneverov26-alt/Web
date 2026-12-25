import { createContext, useContext, useEffect, useReducer } from 'react';
import { todoReducer } from './todoReducer.js';
const TodoContext = createContext(null);
const KEY = 'todo-app:v2';
function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    if (parsed && Array.isArray(parsed.lists) && Array.isArray(parsed.tasks)) return parsed;
  } catch { /* invalid saved data */ }
  // Перенос задач из формата Л2 (todo-app:v1) во входящий список Л3.
  try {
    const legacy = JSON.parse(localStorage.getItem('todo-app:v1'));
    if (legacy && Array.isArray(legacy.tasks)) return {
      lists: [{ id: 'inbox', title: 'Входящие' }],
      tasks: legacy.tasks.filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string').map((t) => ({
        id: t.id, listId: 'inbox', title: t.title, description: typeof t.body === 'string' ? t.body : '',
        done: Boolean(t.done), createdAt: Number(t.createdAt) || Date.now(), subtasks: []
      }))
    };
  } catch { /* legacy storage may be damaged */ }
  return { lists: [{ id: 'inbox', title: 'Входящие' }, { id: 'personal', title: 'Личное' }], tasks: [
    { id: 'task-1', listId: 'inbox', title: 'Спланировать неделю', description: 'Собрать основные задачи и расставить приоритеты.', done: false, createdAt: Date.now(), subtasks: [{ id: 'sub-1', title: 'Проверить календарь', done: true }, { id: 'sub-2', title: 'Выбрать главные цели', done: false }] },
    { id: 'task-2', listId: 'inbox', title: 'Подготовить проект', description: 'Продумать структуру и следующий шаг.', done: false, createdAt: Date.now() - 5000, subtasks: [] },
    { id: 'task-3', listId: 'personal', title: 'Купить продукты', description: 'Составить список покупок.', done: true, createdAt: Date.now() - 10000, subtasks: [] }
  ] };
}
export function TodoProvider({ children }) {
  const [state, dispatch] = useReducer(todoReducer, undefined, loadState);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ } }, [state]);
  return <TodoContext value={{ state, dispatch }}>{children}</TodoContext>;
}
export function useTodos() { const value = useContext(TodoContext); if (!value) throw new Error('useTodos должен вызываться внутри TodoProvider'); return value; }
