import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    user: JSON.parse(localStorage.getItem("authUser")) || null,
    loading: false,
    error: null,
    errorMsg: null,
};

const loginSlice = createSlice({
    name: 'login',
    initialState,
    reducers: {
        loginRequest: (state) => {
            state.loading = true;
            state.error = null;
            state.errorMsg = null;
        },
        loginSuccess: (state, action) => {
            state.loading = false;
            state.user = action.payload;
            state.error = null;
            state.errorMsg = null;
        },
        loginFailure: (state, action) => {
            state.loading = false;
            state.error = true;
            state.errorMsg = action.payload;
        },
        resetLoginFlag: (state) => {
            state.error = null;
            state.errorMsg = null;
        },
        logout: (state) => {
            state.user = null;
            state.loading = false;
            state.error = null;
            state.errorMsg = null;
            localStorage.removeItem("authUser");
        },
    },
});

export const { loginRequest, loginSuccess, loginFailure, resetLoginFlag, logout } = loginSlice.actions;
export default loginSlice.reducer;
