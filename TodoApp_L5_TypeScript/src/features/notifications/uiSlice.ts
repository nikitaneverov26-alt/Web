import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

type Notice = string | { message: string; undoAvailable?: boolean };

const uiSlice = createSlice({
  name: 'ui',
  initialState: { message: '', id: 0, undoAvailable: false },
  reducers: {
    notify(state, { payload }: PayloadAction<Notice>) {
      state.message = typeof payload === 'string' ? payload : payload.message;
      state.undoAvailable = typeof payload === 'string' ? false : (payload.undoAvailable ?? false);
      state.id += 1;
    },
    clearNotice(state) {
      state.message = '';
      state.undoAvailable = false;
    },
  },
});

export const { notify, clearNotice } = uiSlice.actions;
export default uiSlice.reducer;
