# Карта API

Базовый адрес: `http://localhost:3001` (настраивается через `VITE_API_URL`).

| Endpoint RTK Query | REST | Теги | Оптимистично | Обратная операция |
|---|---|---|---|---|
| `getLists` | `GET /lists?_embed=tasks` | List, COUNTS | — | — |
| `getTasks(listId)` | `GET /tasks?listId=&_sort=createdAt` | Task:listId | — | — |
| `addList` | `POST /lists` | List | нет | — |
| `renameList` | `PATCH /lists/:id` | List | да | renameList с прежним title |
| `deleteList` | `DELETE /lists/:id` + удаление задач списка | List, Task | нет | — |
| `addTask` | `POST /tasks` | COUNTS | да | deleteTask |
| `updateTask` | `PATCH /tasks/:id` | COUNTS | да | updateTask с прежними полями |
| `deleteTask` | `DELETE /tasks/:id` | COUNTS | да | addTask с полной записью |

Подзадачи — массив внутри задачи; любое изменение отправляется как `PATCH /tasks/:id` с новым `subtasks`.
