import { loginRequest, loginSuccess, loginFailure } from './auth/login';
import { setUser } from './auth/account';

import mockUsers from '../common/data/mockUsers';

export const loginUser = (credentials, navigate) => async (dispatch) => {
    dispatch(loginRequest());

    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const user = mockUsers.find(u => u.email === credentials.email && u.password === credentials.password);

        if (user) {
            const userData = {
                email: user.email,
                name: user.name,
                role: user.role,
                token: user.token
            };

            localStorage.setItem("authUser", JSON.stringify(userData));
            dispatch(loginSuccess(userData));
            dispatch(setUser(userData));
            navigate('/dashboard');
        } else {
            dispatch(loginFailure('Invalid email or password'));
        }
    } catch (error) {
        dispatch(loginFailure(error.message || 'Login failed'));
    }
};

export const socialLogin = (type, navigate) => async (dispatch) => {
    dispatch(loginRequest());

    try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const user = {
            email: `user@${type}.com`,
            name: `${type} User`,
            role: 'User',
        };
        dispatch(loginSuccess(user));
        dispatch(setUser(user));
        navigate('/Dashboard');
    } catch (error) {
        dispatch(loginFailure(error.message || 'Social login failed'));
    }
};

export { resetLoginFlag } from './auth/login';
