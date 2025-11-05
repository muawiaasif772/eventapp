import { BASE_URL } from "@/config/apiConfig";
import { configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import { reduxStorage } from "@/utiles/constants";
import mainReducer, { RootState } from "./reducers";

const persistConfig = {
  key: "root",
  storage: reduxStorage,
  whitelist: ["login"],
};

const persistedReducer = persistReducer(persistConfig, mainReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(),
  devTools: process.env.NODE_ENV !== "production" || BASE_URL?.length > 0,
});

const persistor = persistStore(store);

export { store, persistor };
