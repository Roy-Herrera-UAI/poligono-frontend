import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import client, { getErrorMessage } from "../api/client";
import type { Asset, AssetData, Role, Status } from "../types";
import { logout, sessionExpired } from "./authSlice";

interface AssetList {
  items: Asset[];
  status: Status;
  error: string | null;
}

interface AssetsState {
  publicList: AssetList;
  adminList: AssetList;
}

const emptyList: AssetList = { items: [], status: "idle", error: null };

const initialState: AssetsState = {
  publicList: emptyList,
  adminList: emptyList,
};

type ThunkConfig = { rejectValue: string };

export const fetchPublicAssets = createAsyncThunk<Asset[], void, ThunkConfig>(
  "assets/fetchPublic",
  async (_, { rejectWithValue }) => {
    try {
      return (await client.get<Asset[]>("/assets")).data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// El admin ve todos los modelos, los demás solo los suyos
export const fetchManagedAssets = createAsyncThunk<Asset[], Role, ThunkConfig>(
  "assets/fetchManaged",
  async (role, { rejectWithValue }) => {
    try {
      return (await client.get<Asset[]>(role === "admin" ? "/assets/all" : "/assets/mine")).data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const createAsset = createAsyncThunk<Asset, AssetData, ThunkConfig>(
  "assets/create",
  async (data, { rejectWithValue }) => {
    try {
      return (await client.post<Asset>("/assets", data)).data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateAsset = createAsyncThunk<Asset, { id: string; data: AssetData }, ThunkConfig>(
  "assets/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      return (await client.put<Asset>(`/assets/${id}`, data)).data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// Baja lógica (active: false) o reactivación (active: true)
export const changeAssetStatus = createAsyncThunk<
  Asset,
  { id: string; active: boolean },
  ThunkConfig
>("assets/changeStatus", async ({ id, active }, { rejectWithValue }) => {
  try {
    return (await client.patch<Asset>(`/assets/${id}/status`, { active })).data;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

// Baja física
export const deleteAsset = createAsyncThunk<string, string, ThunkConfig>(
  "assets/delete",
  async (id, { rejectWithValue }) => {
    try {
      await client.delete(`/assets/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const setLoading = (list: AssetList) => {
  list.status = "loading";
  list.error = null;
};

const setItems = (list: AssetList, items: Asset[]) => {
  list.status = "ready";
  list.items = items;
};

const setError = (list: AssetList, error?: string) => {
  list.status = "error";
  list.error = error ?? "Ocurrió un error inesperado";
};

const replaceItem = (list: AssetList, asset: Asset) => {
  list.items = list.items.map((item) => (item._id === asset._id ? asset : item));
};

const assetsSlice = createSlice({
  name: "assets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPublicAssets.pending, (state) => setLoading(state.publicList))
      .addCase(fetchPublicAssets.fulfilled, (state, action) =>
        setItems(state.publicList, action.payload)
      )
      .addCase(fetchPublicAssets.rejected, (state, action) =>
        setError(state.publicList, action.payload)
      )
      .addCase(fetchManagedAssets.pending, (state) => setLoading(state.adminList))
      .addCase(fetchManagedAssets.fulfilled, (state, action) =>
        setItems(state.adminList, action.payload)
      )
      .addCase(fetchManagedAssets.rejected, (state, action) =>
        setError(state.adminList, action.payload)
      )
      .addCase(createAsset.fulfilled, (state, action) => {
        state.adminList.items.unshift(action.payload);
      })
      .addCase(updateAsset.fulfilled, (state, action) =>
        replaceItem(state.adminList, action.payload)
      )
      .addCase(changeAssetStatus.fulfilled, (state, action) =>
        replaceItem(state.adminList, action.payload)
      )
      .addCase(deleteAsset.fulfilled, (state, action) => {
        state.adminList.items = state.adminList.items.filter(
          (item) => item._id !== action.payload
        );
      })
      // Para que no aparezcan los modelos de la cuenta anterior al cambiar de usuario
      .addCase(logout.fulfilled, (state) => {
        state.adminList = emptyList;
      })
      .addCase(sessionExpired, (state) => {
        state.adminList = emptyList;
      });
  },
});

export default assetsSlice.reducer;
