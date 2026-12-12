import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import client, { getErrorMessage } from "../api/client";
import { clearSession, loadSession, saveSession } from "../api/session";
import type { LoginData, RegisterData, Session, Status, User } from "../types";

interface AuthState {
  user: User | null;
  status: Status;
  error: string | null;
  expired: boolean;
}

const initialState: AuthState = {
  user: loadSession()?.user ?? null,
  status: "idle",
  error: null,
  expired: false,
};

export const login = createAsyncThunk<User, LoginData, { rejectValue: string }>(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const response = await client.post<Session>("/auth/login", data);
      saveSession(response.data);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const register = createAsyncThunk<User, RegisterData, { rejectValue: string }>(
  "auth/register",
  async (data, { rejectWithValue }) => {
    try {
      const response = await client.post<Session>("/auth/register", data);
      saveSession(response.data);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const logout = createAsyncThunk("auth/logout", async () => {
  clearSession();
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    // El backend rechazó el token porque venció o no es válido
    sessionExpired: (state) => {
      state.user = null;
      state.expired = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.error = null;
      })
      .addMatcher(isAnyOf(login.pending, register.pending), (state) => {
        state.status = "loading";
        state.error = null;
        state.expired = false;
      })
      .addMatcher(isAnyOf(login.fulfilled, register.fulfilled), (state, action) => {
        state.status = "ready";
        state.user = action.payload;
      })
      .addMatcher(isAnyOf(login.rejected, register.rejected), (state, action) => {
        state.status = "error";
        state.error = action.payload ?? "Ocurrió un error inesperado";
      });
  },
});

export const { clearAuthError, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
