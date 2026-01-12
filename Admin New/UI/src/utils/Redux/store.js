import { configureStore } from '@reduxjs/toolkit';
import workspaceReducer from './workspaceSlicer';
import { persistStore, persistReducer } from 'redux-persist';
import storage from 'redux-persist/lib/storage';

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['workspace'],
};

const persistedReducer = persistReducer(persistConfig, workspaceReducer);

const store = configureStore({
  reducer: {
    workspace: persistedReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'], 
      },
    }),
});

const persistor = persistStore(store);

export default { store, persistor };
