import { configureStore } from '@reduxjs/toolkit';
import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from '../api/api';
import historyReducer from '../features/history/historySlice';
import uiReducer from '../features/notifications/uiSlice';

export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer, history: historyReducer, ui: uiReducer },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<Result = void> = ThunkAction<Result, RootState, undefined, UnknownAction>;
