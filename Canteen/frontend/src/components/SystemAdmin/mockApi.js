// Mock API Layer for System Administration
// Simulates async CRUD operations with setTimeout

import { mockUsers, mockRoles, mockDepartments, mockPermissions, mockRolePermissions } from './mockData';

// Helper to simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory storage (simulates database)
let users = [...mockUsers];
let roles = [...mockRoles];
let departments = [...mockDepartments];
let permissions = [...mockPermissions];
let rolePermissions = [...mockRolePermissions];

// ==================== USERS API ====================

export const usersApi = {
    async getAll() {
        await delay(600);
        return { success: true, data: users };
    },

    async create(userData) {
        await delay(700);

        // Validation
        const errors = [];
        if (users.some(u => u.username === userData.username)) {
            errors.push('Username đã tồn tại');
        }
        if (users.some(u => u.employee_code === userData.employee_code)) {
            errors.push('Mã nhân viên đã tồn tại');
        }
        if (users.some(u => u.email === userData.email)) {
            errors.push('Email đã tồn tại');
        }

        if (errors.length > 0) {
            return { success: false, errors };
        }

        const newUser = {
            id: `user-${Date.now()}`,
            ...userData,
            password_hash: 'hashed_password',
            created_at: new Date().toISOString()
        };

        users.push(newUser);
        return { success: true, data: newUser };
    },

    async update(id, userData) {
        await delay(700);

        const index = users.findIndex(u => u.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy người dùng' };
        }

        // Check unique constraints (excluding current user)
        const errors = [];
        if (users.some(u => u.id !== id && u.username === userData.username)) {
            errors.push('Username đã tồn tại');
        }
        if (users.some(u => u.id !== id && u.employee_code === userData.employee_code)) {
            errors.push('Mã nhân viên đã tồn tại');
        }
        if (users.some(u => u.id !== id && u.email === userData.email)) {
            errors.push('Email đã tồn tại');
        }

        if (errors.length > 0) {
            return { success: false, errors };
        }

        users[index] = { ...users[index], ...userData };
        return { success: true, data: users[index] };
    },

    async delete(id) {
        await delay(500);

        const index = users.findIndex(u => u.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy người dùng' };
        }

        users.splice(index, 1);
        return { success: true };
    },

    async changePassword(id, newPassword) {
        await delay(600);

        const user = users.find(u => u.id === id);
        if (!user) {
            return { success: false, error: 'Không tìm thấy người dùng' };
        }

        // In real app, hash the password
        user.password_hash = `hashed_${newPassword}`;
        return { success: true, message: 'Đổi mật khẩu thành công' };
    },

    async importExcel(data) {
        await delay(1000);

        const imported = [];
        const errors = [];

        data.forEach((row, index) => {
            const rowNum = index + 2; // Excel row number (header is row 1)
            const rowErrors = [];

            // Validate required fields
            if (!row.username) rowErrors.push('Thiếu username');
            if (!row.employee_code) rowErrors.push('Thiếu mã nhân viên');
            if (!row.full_name) rowErrors.push('Thiếu họ tên');
            if (!row.email) rowErrors.push('Thiếu email');

            // Check email format
            if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
                rowErrors.push('Email không hợp lệ');
            }

            // Check unique constraints
            if (users.some(u => u.username === row.username)) {
                rowErrors.push('Username đã tồn tại');
            }
            if (users.some(u => u.employee_code === row.employee_code)) {
                rowErrors.push('Mã NV đã tồn tại');
            }
            if (users.some(u => u.email === row.email)) {
                rowErrors.push('Email đã tồn tại');
            }

            // Find department by code
            const department = departments.find(d => d.code === row.department_code);
            if (!department) {
                rowErrors.push(`Không tìm thấy phòng ban: ${row.department_code}`);
            }

            // Find role by name
            const role = roles.find(r => r.name === row.role_name);
            if (!role) {
                rowErrors.push(`Không tìm thấy vai trò: ${row.role_name}`);
            }

            if (rowErrors.length > 0) {
                errors.push({ row: rowNum, errors: rowErrors });
            } else {
                const newUser = {
                    id: `user-${Date.now()}-${index}`,
                    username: row.username,
                    employee_code: row.employee_code,
                    full_name: row.full_name,
                    email: row.email,
                    password_hash: 'hashed_default_password',
                    department_id: department.id,
                    role_id: role.id,
                    is_active: row.is_active !== false && row.is_active !== 'false',
                    created_at: new Date().toISOString()
                };
                users.push(newUser);
                imported.push(newUser);
            }
        });

        return {
            success: errors.length === 0,
            imported: imported.length,
            errors,
            data: imported
        };
    }
};

// ==================== ROLES API ====================

export const rolesApi = {
    async getAll() {
        await delay(500);
        return { success: true, data: roles };
    },

    async create(roleData) {
        await delay(600);

        if (roles.some(r => r.name === roleData.name)) {
            return { success: false, error: 'Tên vai trò đã tồn tại' };
        }

        const newRole = {
            id: `role-${Date.now()}`,
            ...roleData,
            is_system_role: false
        };

        roles.push(newRole);
        return { success: true, data: newRole };
    },

    async update(id, roleData) {
        await delay(600);

        const index = roles.findIndex(r => r.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy vai trò' };
        }

        // Check unique name (excluding current role)
        if (roles.some(r => r.id !== id && r.name === roleData.name)) {
            return { success: false, error: 'Tên vai trò đã tồn tại' };
        }

        roles[index] = { ...roles[index], ...roleData };
        return { success: true, data: roles[index] };
    },

    async delete(id) {
        await delay(500);

        const role = roles.find(r => r.id === id);
        if (!role) {
            return { success: false, error: 'Không tìm thấy vai trò' };
        }

        if (role.is_system_role) {
            return { success: false, error: 'Không thể xóa vai trò hệ thống' };
        }

        const userCount = users.filter(u => u.role_id === id).length;
        if (userCount > 0) {
            return { success: false, error: `Không thể xóa. Có ${userCount} người dùng đang sử dụng vai trò này` };
        }

        const index = roles.findIndex(r => r.id === id);
        roles.splice(index, 1);

        // Remove role permissions
        rolePermissions = rolePermissions.filter(rp => rp.role_id !== id);

        return { success: true };
    },

    async getPermissions(roleId) {
        await delay(400);

        const permissionIds = rolePermissions
            .filter(rp => rp.role_id === roleId)
            .map(rp => rp.permission_id);

        return { success: true, data: permissionIds };
    },

    async updatePermissions(roleId, permissionIds) {
        await delay(700);

        // Remove existing permissions for this role
        rolePermissions = rolePermissions.filter(rp => rp.role_id !== roleId);

        // Add new permissions
        permissionIds.forEach(permId => {
            rolePermissions.push({ role_id: roleId, permission_id: permId });
        });

        return { success: true, message: 'Cập nhật quyền thành công' };
    }
};

// ==================== DEPARTMENTS API ====================

export const departmentsApi = {
    async getAll() {
        await delay(500);
        return { success: true, data: departments };
    },

    async create(deptData) {
        await delay(600);

        if (departments.some(d => d.code === deptData.code)) {
            return { success: false, error: 'Mã phòng ban đã tồn tại' };
        }

        const newDept = {
            id: `dept-${Date.now()}`,
            ...deptData,
            created_at: new Date().toISOString()
        };

        departments.push(newDept);
        return { success: true, data: newDept };
    },

    async update(id, deptData) {
        await delay(600);

        const index = departments.findIndex(d => d.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy phòng ban' };
        }

        // Check unique code (excluding current department)
        if (departments.some(d => d.id !== id && d.code === deptData.code)) {
            return { success: false, error: 'Mã phòng ban đã tồn tại' };
        }

        departments[index] = { ...departments[index], ...deptData };
        return { success: true, data: departments[index] };
    },

    async delete(id) {
        await delay(500);

        const index = departments.findIndex(d => d.id === id);
        if (index === -1) {
            return { success: false, error: 'Không tìm thấy phòng ban' };
        }

        const userCount = users.filter(u => u.department_id === id).length;
        if (userCount > 0) {
            return {
                success: false,
                error: `Không thể xóa. Có ${userCount} nhân sự đang thuộc phòng ban này. Vui lòng chuyển nhân sự sang phòng ban khác trước.`
            };
        }

        departments.splice(index, 1);
        return { success: true };
    }
};

// ==================== PERMISSIONS API ====================

export const permissionsApi = {
    async getAll() {
        await delay(400);
        return { success: true, data: permissions };
    }
};
