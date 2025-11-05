import { PayloadAction, createSlice } from "@reduxjs/toolkit";

export interface LoginState {
  userDetail: Object | null;
  accessToken: string | null;
  userUpdate: object | null;
  isLoggedOut: boolean;
  formData: object;
  resEvent: object;
}

export const initialState = {
  userDetail: false,
  accessToken: false,
  userUpdate: {},
  isLoggedOut: false,
  formData: {},
  resEvent: {},
};

const loginSlice = createSlice({
  name: "login",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<any>) {
      state.userDetail = action.payload?.user;
      state.accessToken = action.payload?.access_token;
    },
    updateProfile(state, action: PayloadAction<any>) {
      state.userDetail = action.payload;
    },
    setUserUpdate(state, action: PayloadAction<any>) {
      state.userUpdate = action.payload;
    },
    setUserLogout(state, action: PayloadAction<any>) {
      state.isLoggedOut = action.payload;
    },
    setFormData(state, action: PayloadAction<any>) {
      state.formData = action.payload;
    },
    setResEvent(state, action: PayloadAction<any>) {
      state.resEvent = action.payload;
    },
    reset(state) {
      return initialState;
    },
  },
});

export const {
  setUser,
  reset,
  setUserUpdate,
  updateProfile,
  setUserLogout,
  setFormData,
  setResEvent,
} = loginSlice.actions;

export default loginSlice.reducer;
