import { createSlice } from '@reduxjs/toolkit';
const uiSlice = createSlice({
  name: 'ui', initialState: { message: '', id: 0, undoAvailable: false },
  reducers: { notify(state, action) { const payload = action.payload; state.message = typeof payload === 'string' ? payload : payload.message; state.undoAvailable = Boolean(payload && typeof payload === 'object' && payload.undoAvailable); state.id += 1; }, clearNotice(state) { state.message = ''; state.undoAvailable = false; } },
});
export const { notify, clearNotice } = uiSlice.actions;
export default uiSlice.reducer;
