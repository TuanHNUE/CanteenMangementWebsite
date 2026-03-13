// src/components/RoleProtected.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';

const RoleProtected = ({ children, allowedRoles }) => {
    // Lấy user từ localStorage
    const authUser = localStorage.getItem('authUser');
    const user = authUser ? JSON.parse(authUser) : null;

    // Chưa đăng nhập
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Nếu không có allowedRoles → cho phép tất cả
    if (!allowedRoles || allowedRoles.length === 0) {
        return <>{children}</>;
    }

    // Kiểm tra quyền
    const userRole = user.role;
    const hasPermission = allowedRoles.includes(userRole);

    if (!hasPermission) {
        return <Navigate to="/403" replace />;
    }

    return <>{children}</>;
};

export { RoleProtected };