import React from 'react';
import { Table, Button, Badge, Spinner, Card, CardBody } from 'reactstrap';
import PropTypes from 'prop-types';

const RolesList = ({ roles, users, loading, onEdit, onDelete, onManagePermissions }) => {

    const getUserCount = (roleId) => {
        if (!users || users.length === 0) return 0;
        
        return users.filter(user => {
            const userRoleId = user.role_id || user.roleId || (user.role ? user.role.id : null);
            const isMatch = userRoleId == roleId;
            const isMatchArray = Array.isArray(user.roles) && user.roles.some(r => r.id == roleId);

            return isMatch || isMatchArray;
        }).length;
    };

    if (loading) {
        return (
            <div className="text-center py-5">
                <Spinner color="primary" />
                <p className="mt-3 text-muted">Đang tải dữ liệu...</p>
            </div>
        );
    }

    if (roles.length === 0) {
        return (
            <Card>
                <CardBody className="text-center py-5">
                    <i className="ri-shield-user-line" style={{ fontSize: '3rem', color: '#d1d5db' }}></i>
                    <h5 className="mt-3 text-muted">Chưa có vai trò nào</h5>
                    <p className="text-muted">Nhấn "Thêm vai trò" để bắt đầu</p>
                </CardBody>
            </Card>
        );
    }

    return (
        <div className="table-responsive bg-white rounded shadow-sm">
            <Table hover className="align-middle mb-0">
                <thead className="bg-light">
                    <tr>
                        <th className="py-3 ps-4">Tên vai trò</th>
                        <th className="py-3">Mô tả</th>
                        <th className="py-3">Loại</th>
                        <th className="py-3 text-center">Người dùng</th>
                        <th className="py-3 text-center">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {roles.map(role => {
                        const count = getUserCount(role.id);
                        return (
                            <tr key={role.id}>
                                <td className="ps-4 fw-bold text-primary">{role.name}</td>
                                <td className="text-muted small" style={{ maxWidth: '300px' }}>
                                    {role.description || <span className="fst-italic text-muted">Chưa có mô tả</span>}
                                </td>
                                <td>
                                    {role.is_system_role ? (
                                        <Badge color="info" pill className="px-3 py-2">
                                            <i className="ri-lock-2-line me-1"></i>System
                                        </Badge>
                                    ) : (
                                        <Badge color="success" pill className="px-3 py-2">
                                            <i className="ri-user-settings-line me-1"></i>Custom
                                        </Badge>
                                    )}
                                </td>
                                <td className="text-center">
                                    <Badge color="light" className="text-dark border px-3 py-2 fs-6">
                                        {count}
                                    </Badge>
                                </td>
                                <td className="text-center">
                                    <div className="d-flex gap-2 justify-content-center">
                                        <Button
                                            color="primary"
                                            size="sm"
                                            className="btn-icon"
                                            onClick={() => onManagePermissions(role)}
                                            title="Phân quyền"
                                        >
                                            <i className="ri-shield-keyhole-line"></i>
                                        </Button>
                                        <Button
                                            color="warning"
                                            size="sm"
                                            className="btn-icon text-white"
                                            onClick={() => onEdit(role)}
                                            title="Chỉnh sửa thông tin"
                                        >
                                            <i className="ri-edit-line"></i>
                                        </Button>
                                        {!role.is_system_role && (
                                            <Button
                                                color="danger"
                                                size="sm"
                                                className="btn-icon"
                                                onClick={() => onDelete(role)}
                                                title="Xóa vai trò"
                                                disabled={count > 0} 
                                            >
                                                <i className="ri-delete-bin-line"></i>
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </Table>
        </div>
    );
};

RolesList.propTypes = {
    roles: PropTypes.array.isRequired,
    users: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    onManagePermissions: PropTypes.func.isRequired
};

export default RolesList;