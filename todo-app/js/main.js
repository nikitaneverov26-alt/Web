// Главный модуль: обработчики событий, связывает состояние и отображение
import {
  state, subscribe, addTask, toggleTask, editTask,
  removeTask, toggleOpen, toggleInfo,
} from './state.js';
import { render } from './view.js';

const form = document.querySelector('[data-add-form]');
const titleInput = document.querySelector('#new-title');
const bodyInput = document.querySelector('#new-body');
const errorEl = document.querySelector('[data-error]');
const list = document.querySelector('[data-list]');
const statusEl = document.querySelector('[data-status]');

const confirmDialog = document.querySelector('[data-confirm]');
const editDialog = document.querySelector('[data-edit]');
const editForm = document.querySelector('[data-edit-form]');
const editError = document.querySelector('[data-edit-error]');
const shareDialog = document.querySelector('[data-share]');

let currentId = null; // задача, с которой сейчас работает окно

subscribe(render);
render(state);

// ---------- вспомогательные функции ----------
function say(text) {
  statusEl.textContent = text; // читается программой экрана (aria-live)
}

function findTask(id) {
  return state.tasks.find((t) => t.id === id);
}

function focusButton(id, action) {
  const el = list.querySelector(`[data-id="${id}"] [data-action="${action}"]`);
  if (el) el.focus();
}

// ---------- добавление ----------
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();

  if (!title) {
    errorEl.textContent = 'Введите название задачи';
    titleInput.setAttribute('aria-invalid', 'true');
    titleInput.focus();
    return;
  }

  addTask(title.slice(0, 100), body.slice(0, 300));
  form.reset();
  errorEl.textContent = '';
  say('Задача добавлена');
  titleInput.focus();
});

titleInput.addEventListener('input', () => {
  errorEl.textContent = '';
  titleInput.removeAttribute('aria-invalid');
});

// ---------- клики по списку (делегирование) ----------
list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const id = button.closest('.task').dataset.id;
  const action = button.dataset.action;

  if (action === 'open') {
    toggleOpen(id);
    focusButton(id, 'open');
  }

  if (action === 'info') {
    toggleInfo(id);
    focusButton(id, 'info');
  }

  if (action === 'delete') {
    currentId = id;
    confirmDialog.showModal();
  }

  if (action === 'edit') {
    const task = findTask(id);
    currentId = id;
    editForm.elements.title.value = task.title;
    editForm.elements.body.value = task.body;
    editError.textContent = '';
    editDialog.showModal();
    editForm.elements.title.focus();
  }

  if (action === 'share') {
    currentId = id;
    openShare(findTask(id));
  }
});

// отметка выполнено
list.addEventListener('change', (event) => {
  if (!event.target.matches('.task__check')) return;
  const id = event.target.closest('.task').dataset.id;
  toggleTask(id);
  list.querySelector(`[data-id="${id}"] .task__check`).focus();
  say(findTask(id).done ? 'Задача выполнена' : 'Отметка снята');
});

// ---------- удаление ----------
document.querySelector('[data-confirm-no]').addEventListener('click', () => {
  confirmDialog.close();
});

document.querySelector('[data-confirm-yes]').addEventListener('click', () => {
  confirmDialog.close();

  // запоминаем соседа, чтобы потом отдать ему фокус
  const items = [...list.children];
  const index = items.findIndex((li) => li.dataset.id === currentId);
  const neighbor = items[index + 1] || items[index - 1];
  const neighborId = neighbor ? neighbor.dataset.id : null;

  removeTask(currentId);
  say('Задача удалена');

  if (neighborId) focusButton(neighborId, 'open');
  else titleInput.focus();
});

// ---------- редактирование ----------
// Enter в поле названия отправляет форму, Escape закрывает окно (делает dialog)
editForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = editForm.elements.title.value.trim();
  const body = editForm.elements.body.value.trim();

  if (!title) {
    editError.textContent = 'Название не может быть пустым';
    return;
  }

  editTask(currentId, title.slice(0, 100), body.slice(0, 300));
  editDialog.close();
  say('Задача изменена');
  focusButton(currentId, 'open');
});

document.querySelector('[data-edit-cancel]').addEventListener('click', () => {
  editDialog.close();
});

// ---------- поделиться ----------
function openShare(task) {
  const text = task.body ? `${task.title}\n${task.body}` : task.title;
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(location.href);

  const links = {
    vk: `https://vk.com/share.php?url=${u}&title=${t}`,
    tg: `https://t.me/share/url?url=${u}&text=${t}`,
    wa: `https://wa.me/?text=${t}`,
    fb: `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${t}`,
  };

  shareDialog.querySelectorAll('[data-share-link]').forEach((a) => {
    a.href = links[a.dataset.shareLink];
  });
  shareDialog.showModal();
}

document.querySelector('[data-share-copy]').addEventListener('click', async () => {
  const task = findTask(currentId);
  const text = task.body ? `${task.title}\n${task.body}` : task.title;
  try {
    await navigator.clipboard.writeText(text);
    say('Текст задачи скопирован');
  } catch (error) {
    say('Не удалось скопировать');
  }
  shareDialog.close();
});

document.querySelector('[data-share-close]').addEventListener('click', () => {
  shareDialog.close();
});

// закрытие окон по клику на затемнённый фон
for (const dialog of [confirmDialog, editDialog, shareDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
