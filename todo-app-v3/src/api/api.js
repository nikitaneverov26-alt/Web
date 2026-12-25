import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { notify } from '../features/notifications/uiSlice.js';
const COUNTS = { type: 'List', id: 'COUNTS' };
const sortTasks = (items) => items.sort((a, b) => a.createdAt - b.createdAt);
export const api = createApi({
  reducerPath: 'api', baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL }),
  tagTypes: ['List', 'Task'],
  endpoints: (build) => ({
    getLists: build.query({ query: () => 'lists?_embed=tasks', providesTags: ['List', COUNTS] }),
    getTasks: build.query({ query: (listId) => `tasks?listId=${encodeURIComponent(listId)}&_sort=createdAt`, providesTags: (r,e,id) => [{ type: 'Task', id }] }),
    addList: build.mutation({ query: (list) => ({ url: 'lists', method: 'POST', body: list }), invalidatesTags: ['List'] }),
    renameList: build.mutation({
      query: ({ id, title }) => ({ url: `lists/${id}`, method: 'PATCH', body: { title } }),
      async onQueryStarted({ id, title }, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getLists', undefined, (draft) => { const item = draft.find((x) => x.id === id); if (item) item.title = title; }));
        try { await queryFulfilled; } catch { patch.undo(); dispatch(notify('Не удалось переименовать список')); }
      }, invalidatesTags: ['List'],
    }),
    deleteList: build.mutation({
      async queryFn({ id }, _api, _extra, baseQuery) {
        const tasks = await baseQuery(`tasks?listId=${encodeURIComponent(id)}`);
        if (tasks.error) return { error: tasks.error };
        for (const task of tasks.data) { const result = await baseQuery({ url: `tasks/${task.id}`, method: 'DELETE' }); if (result.error) return { error: result.error }; }
        return baseQuery({ url: `lists/${id}`, method: 'DELETE' });
      }, invalidatesTags: ['List', { type: 'Task', id: 'LIST' }],
    }),
    addTask: build.mutation({
      query: (task) => ({ url: 'tasks', method: 'POST', body: task }),
      async onQueryStarted(task, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getTasks', task.listId, (draft) => { draft.push(task); sortTasks(draft); }));
        try { await queryFulfilled; } catch { patch.undo(); dispatch(notify('Не удалось добавить задачу')); }
      }, invalidatesTags: [COUNTS],
    }),
    updateTask: build.mutation({
      query: ({ id, changes }) => ({ url: `tasks/${id}`, method: 'PATCH', body: changes }),
      async onQueryStarted({ id, listId, changes }, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getTasks', listId, (draft) => { const task = draft.find((x) => x.id === id); if (task) Object.assign(task, changes); }));
        try { await queryFulfilled; } catch { patch.undo(); dispatch(notify('Не удалось сохранить изменения')); }
      }, invalidatesTags: [COUNTS],
    }),
    deleteTask: build.mutation({
      query: ({ id }) => ({ url: `tasks/${id}`, method: 'DELETE' }),
      async onQueryStarted({ id, listId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getTasks', listId, (draft) => { const index = draft.findIndex((x) => x.id === id); if (index >= 0) draft.splice(index, 1); }));
        try { await queryFulfilled; } catch { patch.undo(); dispatch(notify('Не удалось удалить задачу')); }
      }, invalidatesTags: [COUNTS],
    }),
  }),
});
export const { useGetListsQuery, useGetTasksQuery, useAddListMutation, useRenameListMutation, useDeleteListMutation, useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } = api;
