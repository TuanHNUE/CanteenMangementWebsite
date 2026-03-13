import React from 'react';
import { Table, Button, Spinner, Card, CardBody, Badge } from 'reactstrap';
import PropTypes from 'prop-types';

const DepartmentsList = ({ departments, users, loading, onEdit, onDelete }) => {
    console.log("Departments Data:", departments);
    console.log("Loading Status:", loading);
    const getUserCount = (deptId) => {
        const target = String(deptId);

        return users.filter((user) => {
            const uDeptId =
                user.department_id ??
                user.departmentId ??
                user.department?.id ??
                user.department?.department_id;

            if (uDeptId == null) return false;
            return String(uDeptId) === target;
        }).length;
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

    if (departments.length === 0) {
        return (
            <Card>
                <CardBody className="text-center py-5">
                    <i className="ri-building-line" style={{ fontSize: '3rem', color: '#d1d5db' }}></i>
                    <h5 className="mt-3 text-muted">Chưa có phòng ban nào</h5>
                    <p className="text-muted">Nhấn "Thêm phòng ban" để bắt đầu</p>
                </CardBody>
            </Card>
        );
    }

    return (
        <div className="table-responsive bg-white rounded shadow-sm">
            <Table hover className="align-middle mb-0">
                <thead className="bg-light">
                    <tr>
                        <th className="py-3 ps-4">Mã phòng ban</th>
                        <th className="py-3">Tên phòng ban</th>
                        <th className="py-3">Cost Center</th>
                        <th className="py-3 text-center">Nhân sự</th>
                        <th className="py-3">Ngày tạo</th>
                        <th className="py-3 text-center">Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {departments.map(dept => {
                        const userCount = getUserCount(dept.id);
                        return (
                            <tr key={dept.id}>
                                <td className="ps-4 font-monospace fw-bold text-primary">{dept.code}</td>
                                <td className="fw-semibold">{dept.name}</td>
                                <td>
                                    {dept.cost_center_code ? (
                                        <Badge color="light" className="text-secondary border font-monospace">
                                            {dept.cost_center_code}
                                        </Badge>
                                    ) : <span className="text-muted small">-</span>}
                                </td>
                                <td className="text-center">
                                    <Badge color="light" className="text-dark border px-3 py-2 fs-6">
                                        {userCount}
                                    </Badge>
                                </td>
                                <td className="text-muted small">{formatDate(dept.created_at)}</td>
                                <td className="text-center">
                                    <div className="d-flex gap-2 justify-content-center">
                                        <Button
                                            color="primary"
                                            size="sm"
                                            className="btn-icon"
                                            onClick={() => onEdit(dept)}
                                            title="Chỉnh sửa"
                                        >
                                            <i className="ri-edit-line"></i>
                                        </Button>
                                        <Button
                                            color="danger"
                                            size="sm"
                                            className="btn-icon"
                                            onClick={() => onDelete(dept)}
                                            title={userCount > 0 ? "Không thể xóa vì đang có nhân sự" : "Xóa phòng ban"}
                                            disabled={userCount > 0}
                                        >
                                            <i className="ri-delete-bin-line"></i>
                                        </Button>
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

DepartmentsList.propTypes = {
    departments: PropTypes.array.isRequired,
    users: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired
};

export default DepartmentsList;
