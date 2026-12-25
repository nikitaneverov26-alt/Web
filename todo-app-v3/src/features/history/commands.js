import { api } from '../../api/api.js';
import { notify } from '../notifications/uiSlice.js';
import { recorded, undone, redone, pendingChanged } from './historySlice.js';
const run = (step) => api.endpoints[step.endpoint].initiate(step.arg);
async function withPending(dispatch, action) { dispatch(pendingChanged(true)); try { await action(); } finally { dispatch(pendingChanged(false)); } }
export const perform = (command) => (dispatch, getState) => {
  if (getState().history.pending) return;
  return withPending(dispatch, async () => {
    await dispatch(run(command.do)).unwrap();
    dispatch(recorded(command));
    if (command.do.endpoint === 'deleteTask') dispatch(notify({ message: 'Задача удалена', undoAvailable: true }));
  }).catch(() => {});
};
export const undo = () => (dispatch, getState) => {
  const { past, pending } = getState().history; if (pending || !past.length) return;
  const command = past[past.length - 1];
  return withPending(dispatch, async () => { await dispatch(run(command.undo)).unwrap(); dispatch(undone()); dispatch(notify(`Отменено: ${command.label}`)); }).catch(() => {});
};
export const redo = () => (dispatch, getState) => {
  const { future, pending } = getState().history; if (pending || !future.length) return;
  const command = future[future.length - 1];
  return withPending(dispatch, async () => { await dispatch(run(command.do)).unwrap(); dispatch(redone()); dispatch(notify(`Повторено: ${command.label}`)); }).catch(() => {});
};
