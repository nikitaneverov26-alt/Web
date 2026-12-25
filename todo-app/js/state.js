// Модуль состояния: данные и функции, которые их меняют.
// К странице (DOM) не обращается.
import { load, save } from './storage.js';

// tasks сохраняются, openId и infoId живут только пока открыта страница
export const state = { ...load(), openId: null, infoId: null };

let onChange = () => {};

export function subscribe(listener) {
  onChange = listener;
}

function commit() {
  save({ tasks: state.tasks });
  onChange(state);
}

export function addTask(title, body = '') {
  state.tasks.push({
    id: crypto.randomUUID(),
    title,
    body,
    done: false,
    createdAt: Date.now(),
  });
  commit();
}

export function toggleTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
  commit();
}

export function editTask(id, title, body) {
  const task = state.tasks.find((t) => t.id === id);
  if (task) {
    task.title = title;
    task.body = body;
  }
  commit();
}

export function removeTask(id) {
  state.tasks = state.tasks.filter((t) => t.id !== id);
  if (state.openId === id) {
    state.openId = null;
    state.infoId = null;
  }
  commit();
}

// открыть/закрыть панель действий у задачи (открыта может быть только одна)
export function toggleOpen(id) {
  state.openId = state.openId === id ? null : id;
  state.infoId = null;
  commit();
}

export function toggleInfo(id) {
  state.infoId = state.infoId === id ? null : id;
  commit();
}
