import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from '../api/api.js';
import historyReducer from '../features/history/historySlice.js';
import uiReducer from '../features/notifications/uiSlice.js';
export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer, history: historyReducer, ui: uiReducer },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});
setupListeners(store.dispatch);
