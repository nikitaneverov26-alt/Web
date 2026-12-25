import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { invalidDataError } from './errors';
import {
  deletionSchema, listSchema, listsSchema, listsWithTasksSchema, taskSchema, tasksSchema,
} from '../model/schemas';
import type {
  DeleteListArg, DeleteTaskArg, DeletionResult, List, ListWithTasks, RenameListArg, Task, UpdateTaskArg,
} from '../model/schemas';

const listUrl = (id: List['id']) => `lists/${encodeURIComponent(id)}`;
const taskUrl = (id: Task['id']) => `tasks/${encodeURIComponent(id)}`;
const tasksInList = (listId: List['id']) => ({
  url: 'tasks',
  params: { listId, _sort: 'createdAt' },
});

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_URL || '/api/' }),
  catchSchemaFailure: invalidDataError,
  tagTypes: ['List', 'Counts', 'ListTasks', 'Task'],
  endpoints: (build) => ({
    getLists: build.query<List[], void>({
      query: () => 'lists',
      responseSchema: listsSchema,
      providesTags: ['List'],
    }),
    getListsWithTasks: build.query<ListWithTasks[], void>({
      query: () => ({ url: 'lists', params: { _embed: 'tasks' } }),
      rawResponseSchema: listsWithTasksSchema,
      providesTags: ['List', 'Counts'],
    }),
    getTasks: build.query<Task[], List['id']>({
      query: tasksInList,
      rawResponseSchema: tasksSchema,
      providesTags: (_result, _error, id) => [{ type: 'ListTasks', id }],
    }),
    getTask: build.query<Task, Task['id']>({
      query: taskUrl,
      rawResponseSchema: taskSchema,
      providesTags: (_result, _error, id) => [{ type: 'Task', id }],
    }),
    addList: build.mutation<List, List>({
      query: (list) => ({ url: 'lists', method: 'POST', body: list }),
      responseSchema: listSchema,
      invalidatesTags: ['List'],
    }),
    renameList: build.mutation<List, RenameListArg>({
      query: ({ id, title }) => ({ url: listUrl(id), method: 'PATCH', body: { title } }),
      responseSchema: listSchema,
      async onQueryStarted({ id, title }, { dispatch, queryFulfilled }) {
        const applyTitle = (draft: List[]) => {
          const list = draft.find((item) => item.id === id);
          if (list) list.title = title;
        };
        const listsPatch = dispatch(api.util.updateQueryData('getLists', undefined, applyTitle));
        const countsPatch = dispatch(api.util.updateQueryData('getListsWithTasks', undefined, applyTitle));
        try {
          await queryFulfilled;
        } catch {
          listsPatch.undo();
          countsPatch.undo();
        }
      },
      invalidatesTags: ['List'],
    }),
    deleteList: build.mutation<DeletionResult, DeleteListArg>({
      async queryFn({ id }, _api, _extra, baseQuery) {
        const result = await baseQuery(tasksInList(id));
        if (result.error) return { error: result.error };

        const tasks = tasksSchema.safeParse(result.data);
        if (!tasks.success) return { error: invalidDataError() };

        for (const task of tasks.data) {
          const deletion = await baseQuery({ url: taskUrl(task.id), method: 'DELETE' });
          if (deletion.error?.status === 404) continue;
          if (deletion.error) return { error: deletion.error };
          if (!deletionSchema.safeParse(deletion.data).success) return { error: invalidDataError() };
        }

        const deletion = await baseQuery({ url: listUrl(id), method: 'DELETE' });
        if (deletion.error) return { error: deletion.error };
        const parsed = deletionSchema.safeParse(deletion.data);
        return parsed.success ? { data: parsed.data } : { error: invalidDataError() };
      },
      // Каскад может завершиться частично: обновляем кеш и при ошибке.
      invalidatesTags: (_result, _error, { id }) => ['List', { type: 'ListTasks', id }, 'Task'],
    }),
    addTask: build.mutation<Task, Task>({
      query: (task) => ({ url: 'tasks', method: 'POST', body: task }),
      rawResponseSchema: taskSchema,
      async onQueryStarted(task, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getTasks', task.listId, (draft) => {
          draft.push(task);
        }));
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { id, listId }) => [
        'Counts', { type: 'ListTasks', id: listId }, { type: 'Task', id },
      ],
    }),
    updateTask: build.mutation<Task, UpdateTaskArg>({
      query: ({ id, changes }) => ({ url: taskUrl(id), method: 'PATCH', body: changes }),
      rawResponseSchema: taskSchema,
      async onQueryStarted({ id, listId, changes }, { dispatch, queryFulfilled }) {
        const listPatch = dispatch(api.util.updateQueryData('getTasks', listId, (draft) => {
          const task = draft.find((item) => item.id === id);
          if (task) Object.assign(task, changes);
        }));
        const taskPatch = dispatch(api.util.updateQueryData('getTask', id, (draft) => {
          Object.assign(draft, changes);
        }));
        try {
          await queryFulfilled;
        } catch {
          listPatch.undo();
          taskPatch.undo();
        }
      },
      invalidatesTags: (_result, _error, { id, listId }) => [
        'Counts', { type: 'ListTasks', id: listId }, { type: 'Task', id },
      ],
    }),
    deleteTask: build.mutation<DeletionResult, DeleteTaskArg>({
      query: ({ id }) => ({ url: taskUrl(id), method: 'DELETE' }),
      responseSchema: deletionSchema,
      async onQueryStarted({ id, listId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(api.util.updateQueryData('getTasks', listId, (draft) => {
          const index = draft.findIndex((task) => task.id === id);
          if (index >= 0) draft.splice(index, 1);
        }));
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: (_result, _error, { id, listId }) => [
        'Counts', { type: 'ListTasks', id: listId }, { type: 'Task', id },
      ],
    }),
  }),
});

export const {
  useGetListsQuery, useGetListsWithTasksQuery, useGetTasksQuery, useGetTaskQuery,
  useAddListMutation, useDeleteListMutation,
} = api;
