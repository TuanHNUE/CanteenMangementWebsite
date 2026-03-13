import React from 'react';
import { Row, Col, Input, Button } from 'reactstrap';
import PropTypes from 'prop-types';

const UserFilters = ({ departments, roles, filters, onChange, onReset }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onChange(name, value);
    };

    return (
        <div className="bg-light p-3 rounded mb-3 border">
            <Row className="g-3 align-items-end">
                <Col xs={12} sm={6} md={3}>
                    <label className="form-label small fw-bold text-muted mb-1">Phòng ban</label>
                    <Input
                        type="select"
                        name="department"
                        bsSize="sm"
                        value={filters.department}
                        onChange={handleChange}
                    >
                        <option value="">Tất cả phòng ban</option>
                        {departments.map(dept => (
                            <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                    </Input>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <label className="form-label small fw-bold text-muted mb-1">Vai trò</label>
                    <Input
                        type="select"
                        name="role"
                        bsSize="sm"
                        value={filters.role}
                        onChange={handleChange}
                    >
                        <option value="">Tất cả vai trò</option>
                        {roles.map(role => (
                            <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                    </Input>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <label className="form-label small fw-bold text-muted mb-1">Trạng thái</label>
                    <Input
                        type="select"
                        name="status"
                        bsSize="sm"
                        value={filters.status}
                        onChange={handleChange}
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="active">Đang hoạt động</option>
                        <option value="inactive">Ngừng hoạt động</option>
                    </Input>
                </Col>
                <Col xs={12} sm={6} md={3}>
                    <Button
                        color="secondary"
                        outline
                        size="sm"
                        className="w-100"
                        onClick={onReset}
                    >
                        <i className="ri-refresh-line me-1"></i>
                        Đặt lại bộ lọc
                    </Button>
                </Col>
            </Row>
        </div>
    );
};

UserFilters.propTypes = {
    departments: PropTypes.array.isRequired,
    roles: PropTypes.array.isRequired,
    filters: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    onReset: PropTypes.func.isRequired
};

export default UserFilters;
