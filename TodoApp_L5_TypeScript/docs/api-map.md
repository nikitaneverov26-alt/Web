# Карта API Л5

Приложение обращается к `/api/`. Прокси Vite передаёт запросы json-server на порту 3001. Для другого сервера можно задать `VITE_API_URL`.

| Endpoint RTK Query | REST | Проверенный ответ | Оптимистичное изменение |
|---|---|---|---|
| `getLists` | `GET /lists` | `List[]` | — |
| `getListsWithTasks` | `GET /lists?_embed=tasks` | `ListWithTasks[]` | — |
| `getTasks(listId)` | `GET /tasks?listId=…&_sort=createdAt` | `Task[]` | — |
| `getTask(taskId)` | `GET /tasks/:id` | `Task` | — |
| `addList` | `POST /lists` | `List` | — |
| `renameList` | `PATCH /lists/:id` | `List` | Название списка |
| `deleteList` | `GET /tasks?listId=…`, `DELETE /tasks/:id`, `DELETE /lists/:id` | Массив задач и пустые объекты | — |
| `addTask` | `POST /tasks` | `Task` | Добавление строки |
| `updateTask` | `PATCH /tasks/:id` | `Task` | Изменение строки и открытой карточки |
| `deleteTask` | `DELETE /tasks/:id` | Пустой объект | Удаление строки |

Ответы проходят через `responseSchema` или `rawResponseSchema` до чтения компонентами. Каскадная операция `deleteList` проверяет ответы через `safeParse` перед каждым следующим шагом. При отказе между запросами список сохраняется с оставшимися задачами, кеш обновляется. Повторный запуск удаляет остаток.

Подзадачи хранятся полем `subtasks` в объекте задачи. Для изменения отправляется `PATCH /tasks/:id` с новым массивом.
