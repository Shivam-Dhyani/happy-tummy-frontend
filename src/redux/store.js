import { configureStore } from "@reduxjs/toolkit";
import allSlice from "./slices/allSlice";
export const createAppStore = () => configureStore({ reducer: { all: allSlice } });
export const store = createAppStore();
