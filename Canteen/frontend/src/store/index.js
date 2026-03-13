import { configureStore } from '@reduxjs/toolkit';
import loginReducer from '../slices/auth/login';
import accountReducer from '../slices/auth/account';

const store = configureStore({
    reducer: {
        Login: loginReducer,
        Account: accountReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export default store;
