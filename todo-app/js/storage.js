// Модуль хранилища: знает только про localStorage
const KEY = 'todo-app:v1';

export function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && Array.isArray(data.tasks)) {
      // оставляем только задачи с правильной структурой
      const tasks = data.tasks.filter(
        (t) => t && typeof t.id === 'string' && typeof t.title === 'string'
      ).map((t) => ({
        id: t.id,
        title: t.title,
        body: typeof t.body === 'string' ? t.body : '',
        done: Boolean(t.done),
        createdAt: Number(t.createdAt) || Date.now(),
      }));
      return { tasks };
    }
  } catch (error) {
    console.warn('Не удалось прочитать сохранённые задачи', error);
  }
  return { tasks: [] };
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Не удалось сохранить задачи', error);
  }
}
