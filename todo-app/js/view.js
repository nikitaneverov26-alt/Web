// Модуль отображения: строит разметку по состоянию
const list = document.querySelector('[data-list]');
const empty = document.querySelector('[data-empty]');
const template = document.querySelector('#task-template');

export function render(state) {
  list.replaceChildren(...state.tasks.map((task) => createItem(task, state)));
  empty.hidden = state.tasks.length > 0;
}

function createItem(task, state) {
  const item = template.content.firstElementChild.cloneNode(true);
  const check = item.querySelector('.task__check');
  const main = item.querySelector('[data-action="open"]');
  const info = item.querySelector('.task__info');
  const actions = item.querySelector('.task__actions');

  item.dataset.id = task.id;
  item.classList.toggle('task--done', task.done);

  // пользовательский текст - только через textContent
  item.querySelector('.task__title').textContent = task.title;
  item.querySelector('.task__body').textContent = task.body;

  check.checked = task.done;
  check.setAttribute('aria-label', `Выполнено: ${task.title}`);

  const isOpen = state.openId === task.id;
  item.classList.toggle('task--open', isOpen);
  main.setAttribute('aria-expanded', String(isOpen));
  main.setAttribute('aria-label', `Открыть задачу ${task.title}`);
  actions.hidden = !isOpen;

  info.hidden = !(isOpen && state.infoId === task.id);
  info.textContent = `Создано: ${new Date(task.createdAt).toLocaleString('ru-RU')}`;

  setLabel(item, 'delete', `Удалить задачу ${task.title}`);
  setLabel(item, 'share', `Поделиться задачей ${task.title}`);
  setLabel(item, 'info', `Информация о задаче ${task.title}`);
  setLabel(item, 'edit', `Редактировать задачу ${task.title}`);

  return item;
}

function setLabel(item, action, text) {
  item.querySelector(`[data-action="${action}"]`).setAttribute('aria-label', text);
}
