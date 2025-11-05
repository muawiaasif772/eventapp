import { combineReducers } from "@reduxjs/toolkit";
import loginSlice, { LoginState } from "@/redux/auth/reducer";

import { persistReducer } from "redux-persist";
import { reduxStorage } from "@/utiles/constants";

const appPersistConfig = {
  key: "login",
  storage: reduxStorage,
  timeout: undefined,
};

export const rootReducer = combineReducers({
  login: persistReducer(appPersistConfig, loginSlice),
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;
