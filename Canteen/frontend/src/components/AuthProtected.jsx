// src/components/AuthProtected.js
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const AuthProtected = (props) => {
    const location = useLocation();

    // 1. Kiểm tra Token trong LocalStorage (Nơi lưu trữ chính)
    const token = localStorage.getItem("access_token");

    // 2. Nếu không có token -> Đá về Login
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 3. Nếu có token -> Cho phép vào
    return <>{props.children}</>;
};

const AccessRoute = ({ component: Component, ...rest }) => {
    return <Component {...rest} />;
};

export { AuthProtected, AccessRoute };