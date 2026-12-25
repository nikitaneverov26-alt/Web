import { api } from '../../api/api';
import { errorMessage } from '../../api/errors';
import type { AppDispatch, AppThunk } from '../../app/store';
import type { DeleteTaskArg, RenameListArg, Task, UpdateTaskArg } from '../../model/schemas';
import { notify } from '../notifications/uiSlice';
import { recorded, undone, redone, pendingChanged } from './historySlice';

export type Step =
  | { endpoint: 'addTask'; arg: Task }
  | { endpoint: 'deleteTask'; arg: DeleteTaskArg }
  | { endpoint: 'updateTask'; arg: UpdateTaskArg }
  | { endpoint: 'renameList'; arg: RenameListArg };

export type Command = { label: string; do: Step; undo: Step };

function assertNever(step: never): never {
  throw new Error(`Неизвестный шаг истории: ${JSON.stringify(step)}`);
}

async function run(step: Step, dispatch: AppDispatch): Promise<void> {
  const { endpoint, arg } = step;
  switch (endpoint) {
    case 'addTask':
      await dispatch(api.endpoints.addTask.initiate(arg, { track: false })).unwrap();
      return;
    case 'deleteTask':
      await dispatch(api.endpoints.deleteTask.initiate(arg, { track: false })).unwrap();
      return;
    case 'updateTask':
      await dispatch(api.endpoints.updateTask.initiate(arg, { track: false })).unwrap();
      return;
    case 'renameList':
      await dispatch(api.endpoints.renameList.initiate(arg, { track: false })).unwrap();
      return;
    default:
      assertNever(step);
  }
}

async function withPending(dispatch: AppDispatch, action: () => Promise<void>, fallback: string) {
  dispatch(pendingChanged(true));
  try {
    await action();
    return true;
  } catch (error) {
    dispatch(notify(errorMessage(error, fallback)));
    return false;
  } finally {
    dispatch(pendingChanged(false));
  }
}

export const perform = (command: Command): AppThunk<Promise<boolean>> => async (dispatch, getState) => {
  if (getState().history.pending) return false;

  return withPending(dispatch, async () => {
    await run(command.do, dispatch);
    dispatch(recorded(command));
    if (command.do.endpoint === 'deleteTask') {
      dispatch(notify({ message: 'Задача удалена', undoAvailable: true }));
    }
  }, `Сервер отклонил действие «${command.label}». Попробуйте ещё раз.`);
};

export const undo = (): AppThunk => (dispatch, getState) => {
  const { past, pending } = getState().history;
  const command = past.at(-1);
  if (pending || !command) return;

  void withPending(dispatch, async () => {
    await run(command.undo, dispatch);
    dispatch(undone());
    dispatch(notify(`Отменено: ${command.label}`));
  }, `Не удалось отменить действие «${command.label}».`);
};

export const redo = (): AppThunk => (dispatch, getState) => {
  const { future, pending } = getState().history;
  const command = future.at(-1);
  if (pending || !command) return;

  void withPending(dispatch, async () => {
    await run(command.do, dispatch);
    dispatch(redone());
    dispatch(notify(`Повторено: ${command.label}`));
  }, `Не удалось повторить действие «${command.label}».`);
};
