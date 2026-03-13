import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../slices/auth/login';
import { clearUser } from '../slices/auth/account';

const Logout = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(logout());
        dispatch(clearUser());
    }, [dispatch]);

    return <Navigate to="/login" />;
};

export default Logout;
