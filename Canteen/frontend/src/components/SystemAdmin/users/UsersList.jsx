import React, { useState } from 'react';
import { Table, Badge, Button, Input, Spinner, Card, CardBody } from 'reactstrap';
import PropTypes from 'prop-types';
import './UsersList.scss';

const UsersList = ({
    users,
    departments,
    roles,
    loading,
    onEdit,
    onDelete,
    onChangePassword,
    searchTerm,
    onSearchChange,
    filters
}) => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const getIsActive = (user) => {
        if (user.is_active !== undefined) return user.is_active;
        if (user.isActive !== undefined) return user.isActive;
        if (user.active !== undefined) return user.active;
        return false;
    };

    const filteredUsers = users.filter(user => {
        const employeeCode = user.employee_code || user.employeeCode || '';
        const fullName = user.full_name || user.fullName || '';
        const email = user.email || '';

        const matchesSearch = !searchTerm ||
            user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
            fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase());

        const deptId = user.department_id || user.departmentId || user.org_id || user.organization_id || user.department?.id;
        const roleId = user.role_id || user.roleId || user.role?.id;
        const isActive = getIsActive(user);

        const matchesDept = !filters.department || deptId == filters.department;
        const matchesRole = !filters.role || roleId == filters.role;
        const matchesStatus = filters.status === 'all' ||
            (filters.status === 'active' && isActive) ||
            (filters.status === 'inactive' && !isActive);

        return matchesSearch && matchesDept && matchesRole && matchesStatus;
    });

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage);

    const getDepartmentName = (user) => {
        if (!user) return 'N/A';
        if (user.department?.name) return user.department.name;

        const deptId = user.department_id || user.departmentId || user.org_id || user.organization_id || user.department?.id;
        if (!deptId) return 'N/A';

        const dept = departments.find(d => d.id == deptId);
        return dept ? dept.name : `N/A (ID: ${deptId})`;
    };

    const getRoleName = (user) => {
        if (!user) return 'N/A';
        if (user.role?.name) return user.role.name;

        const roleId = user.role_id || user.roleId || user.role?.id;
        if (!roleId) return 'N/A';

        const role = roles.find(r => r.id == roleId);
        return role ? role.name : 'N/A';
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('vi-VN');
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <Spinner color="primary" />
                <p className="mt-3 text-muted">Đang tải dữ liệu...</p>
            </div>
        );
    }

    if (filteredUsers.length === 0 && searchTerm) {
        return (
            <Card>
                <CardBody className="text-center py-5">
                    <i className="ri-search-line" style={{ fontSize: '3rem', color: '#d1d5db' }}></i>
                    <h5 className="mt-3 text-muted">Không tìm thấy kết quả</h5>
                    <p className="text-muted">Thử tìm kiếm với từ khóa khác</p>
                </CardBody>
            </Card>
        );
    }

    if (users.length === 0) {
        return (
            <Card>
                <CardBody className="text-center py-5">
                    <i className="ri-user-line" style={{ fontSize: '3rem', color: '#d1d5db' }}></i>
                    <h5 className="mt-3 text-muted">Chưa có tài khoản nào</h5>
                    <p className="text-muted">Nhấn "Thêm tài khoản" để bắt đầu</p>
                </CardBody>
            </Card>
        );
    }

    return (
        <div className="users-list">
            <div className="table-responsive">
                <Table hover className="users-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Mã NV</th>
                            <th>Họ tên</th>
                            <th>Email</th>
                            <th>Phòng ban</th>
                            <th>Vai trò</th>
                            <th>Trạng thái</th>
                            <th>Ngày tạo</th>
                            <th className="text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedUsers.map(user => (
                            <tr key={user.id}>
                                <td className="fw-bold">{user.username}</td>
                                <td>
                                    <span className="badge-code">{user.employee_code || user.employeeCode}</span>
                                </td>
                                <td>{user.full_name || user.fullName}</td>
                                <td className="text-muted">{user.email}</td>
                                <td>{getDepartmentName(user)}</td>
                                <td>{getRoleName(user)}</td>
                                <td>
                                    <Badge color={getIsActive(user) ? 'success' : 'secondary'}>
                                        {getIsActive(user) ? 'Active' : 'Inactive'}
                                    </Badge>
                                </td>
                                <td className="text-muted">{formatDate(user.created_at)}</td>
                                <td>
                                    <div className="d-flex gap-1 justify-content-center">
                                        <Button
                                            color="primary"
                                            size="sm"
                                            onClick={() => onEdit(user)}
                                            title="Chỉnh sửa"
                                        >
                                            <i className="ri-edit-line"></i>
                                        </Button>
                                        <Button
                                            color="info"
                                            size="sm"
                                            onClick={() => onChangePassword(user)}
                                            title="Đổi mật khẩu"
                                        >
                                            <i className="ri-lock-password-line"></i>
                                        </Button>
                                        <Button
                                            color="danger"
                                            size="sm"
                                            onClick={() => onDelete(user)}
                                            title="Xóa"
                                        >
                                            <i className="ri-delete-bin-line"></i>
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>

            {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                    <div className="text-muted">
                        Hiển thị {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredUsers.length)} / {filteredUsers.length} bản ghi
                    </div>
                    <div className="d-flex gap-2">
                        <Button
                            color="light"
                            size="sm"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                        >
                            <i className="ri-arrow-left-s-line"></i>
                        </Button>
                        {[...Array(totalPages)].map((_, i) => (
                            <Button
                                key={i}
                                color={currentPage === i + 1 ? 'primary' : 'light'}
                                size="sm"
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </Button>
                        ))}
                        <Button
                            color="light"
                            size="sm"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(currentPage + 1)}
                        >
                            <i className="ri-arrow-right-s-line"></i>
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

UsersList.propTypes = {
    users: PropTypes.array.isRequired,
    departments: PropTypes.array.isRequired,
    roles: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onChangePassword: PropTypes.func.isRequired,
    searchTerm: PropTypes.string,
    onSearchChange: PropTypes.func,
    filters: PropTypes.object
};

export default UsersList;
