import { createSlice } from '@reduxjs/toolkit';
const LIMIT = 50;
const slice = createSlice({
  name: 'history', initialState: { past: [], future: [], pending: false },
  reducers: {
    recorded(state, action) { state.past.push(action.payload); if (state.past.length > LIMIT) state.past.shift(); state.future = []; },
    undone(state) { state.future.push(state.past.pop()); },
    redone(state) { state.past.push(state.future.pop()); },
    pendingChanged(state, action) { state.pending = action.payload; },
  },
});
export const { recorded, undone, redone, pendingChanged } = slice.actions;
export default slice.reducer;
