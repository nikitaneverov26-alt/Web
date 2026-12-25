import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { List } from '../../model/schemas';
import type { Command } from './commands';

const LIMIT = 50;
type HistoryState = { past: Command[]; future: Command[]; pending: boolean };
const initialState: HistoryState = { past: [], future: [], pending: false };

const slice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    recorded(state, { payload }: PayloadAction<Command>) {
      state.past.push(payload);
      if (state.past.length > LIMIT) state.past.shift();
      state.future = [];
    },
    undone(state) {
      const command = state.past.pop();
      if (command) state.future.push(command);
    },
    redone(state) {
      const command = state.future.pop();
      if (command) state.past.push(command);
    },
    pendingChanged(state, { payload }: PayloadAction<boolean>) {
      state.pending = payload;
    },
    forgetList(state, { payload }: PayloadAction<List['id']>) {
      const belongsToAnotherList = ({ do: step }: Command) => (
        step.endpoint === 'renameList' ? step.arg.id !== payload : step.arg.listId !== payload
      );
      state.past = state.past.filter(belongsToAnotherList);
      state.future = state.future.filter(belongsToAnotherList);
    },
  },
});

export const { recorded, undone, redone, pendingChanged, forgetList } = slice.actions;
export default slice.reducer;
