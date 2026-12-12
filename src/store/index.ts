import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import client from "../api/client";
import { clearSession, loadSession } from "../api/session";
import assetsReducer from "./assetsSlice";
import authReducer, { sessionExpired } from "./authSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    assets: assetsReducer,
  },
});

// Si el backend rechaza el token se cierra la sesión.
// En el login también llega un 401, pero ahí no hay sesión guardada.
client.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && loadSession()) {
    clearSession();
    store.dispatch(sessionExpired());
  }
  return Promise.reject(error);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
