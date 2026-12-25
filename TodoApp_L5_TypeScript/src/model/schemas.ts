import { z } from 'zod';

const idSchema = z.string().min(1);
export const prioritySchema = z.enum(['low', 'medium', 'high']);
export const dueDateSchema = z.iso.date().nullable();

export const subtaskSchema = z.object({
  id: idSchema,
  title: z.string(),
  done: z.boolean(),
});

export const taskSchema = z.object({
  id: idSchema,
  listId: idSchema,
  title: z.string(),
  description: z.string().default(''),
  done: z.boolean(),
  priority: prioritySchema.default('medium'),
  dueDate: dueDateSchema.default(null),
  subtasks: z.array(subtaskSchema).default([]),
  createdAt: z.number(),
});

export const listSchema = z.object({
  id: idSchema,
  title: z.string(),
  createdAt: z.number(),
});

export const listsSchema = z.array(listSchema);
export const tasksSchema = z.array(taskSchema);
export const listsWithTasksSchema = z.array(listSchema.extend({ tasks: tasksSchema }));
export const deletionSchema = z.strictObject({});

export type Subtask = z.infer<typeof subtaskSchema>;
export type Task = z.infer<typeof taskSchema>;
export type List = z.infer<typeof listSchema>;
export type ListWithTasks = z.infer<typeof listsWithTasksSchema>[number];
export type Priority = z.infer<typeof prioritySchema>;
export type DeletionResult = z.infer<typeof deletionSchema>;

type ListId = { id: List['id'] };
export type RenameListArg = ListId & Pick<List, 'title'>;
export type DeleteListArg = ListId;
export type DeleteTaskArg = Pick<Task, 'id' | 'listId'>;
export type TaskChanges = Partial<Omit<Task, 'id' | 'listId' | 'createdAt'>>;
export type UpdateTaskArg = DeleteTaskArg & { changes: TaskChanges };
