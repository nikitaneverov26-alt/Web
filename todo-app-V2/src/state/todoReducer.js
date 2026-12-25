export function todoReducer(state, action) {
  switch (action.type) {
    case 'list/added': return { ...state, lists: [...state.lists, action.list] };
    case 'list/updated': return { ...state, lists: state.lists.map((l) => l.id === action.id ? { ...l, title: action.title } : l) };
    case 'list/removed': return { lists: state.lists.filter((l) => l.id !== action.id), tasks: state.tasks.filter((t) => t.listId !== action.id) };
    case 'task/added': return { ...state, tasks: [...state.tasks, action.task] };
    case 'task/updated': return { ...state, tasks: state.tasks.map((t) => t.id === action.id ? { ...t, ...action.patch } : t) };
    case 'task/toggled': return { ...state, tasks: state.tasks.map((t) => t.id === action.id ? { ...t, done: !t.done } : t) };
    case 'task/removed': return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case 'tasks/cleared': return { ...state, tasks: state.tasks.filter((t) => t.listId !== action.listId || !t.done) };
    case 'subtask/added': return { ...state, tasks: state.tasks.map((t) => t.id === action.taskId ? { ...t, subtasks: [...t.subtasks, action.subtask] } : t) };
    case 'subtask/toggled': return { ...state, tasks: state.tasks.map((t) => t.id === action.taskId ? { ...t, subtasks: t.subtasks.map((s) => s.id === action.id ? { ...s, done: !s.done } : s) } : t) };
    case 'subtask/removed': return { ...state, tasks: state.tasks.map((t) => t.id === action.taskId ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== action.id) } : t) };
    default: return state;
  }
}
