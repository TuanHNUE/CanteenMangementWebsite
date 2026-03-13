import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import PropTypes from 'prop-types';

const UserFormModal = ({ isOpen, toggle, user, departments, roles, onSubmit }) => {
    const isEdit = !!user;

    const [formData, setFormData] = useState({
        username: '',
        employee_code: '',
        full_name: '',
        email: '',
        password: '',
        department_id: '',
        role_id: '',
        is_active: true
    });

    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username,
                employee_code: user.employeeCode,
                full_name: user.fullName,
                email: user.email,
                password: '',
                department_id: user.departmentId,
                role_id: user.roleId,
                is_active: user.isActive
            });
        } else {
            setFormData({
                username: '',
                employee_code: '',
                full_name: '',
                email: '',
                password: '',
                department_id: '',
                role_id: '',
                is_active: true
            });
        }
        setErrors([]);
    }, [user, isOpen]);


    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const validateForm = () => {
        const newErrors = [];

        if (!formData.username.trim()) newErrors.push('Username là bắt buộc');
        else if (formData.username.length < 3) newErrors.push('Username phải có ít nhất 3 ký tự');

        if (!isEdit && !formData.employee_code.trim()) newErrors.push('Mã nhân viên là bắt buộc');

        if (!formData.full_name.trim()) newErrors.push('Họ tên là bắt buộc');
        else if (formData.full_name.length < 2) newErrors.push('Họ tên phải có ít nhất 2 ký tự');

        if (!formData.email.trim()) newErrors.push('Email là bắt buộc');
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.push('Email không hợp lệ');

        if (!isEdit && !formData.password.trim()) newErrors.push('Password là bắt buộc');
        else if (!isEdit && formData.password.length < 6) newErrors.push('Password phải có ít nhất 6 ký tự');
        if (!formData.department_id) newErrors.push('Phòng ban là bắt buộc');
        if (!formData.role_id) newErrors.push('Vai trò là bắt buộc');

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setErrors([]);

        try {
            await onSubmit(formData, user);
            toggle();
        } catch (error) {
            setErrors([error.message || 'Có lỗi xảy ra']);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg">
            <Form onSubmit={handleSubmit}>
                <ModalHeader toggle={toggle}>
                    <i className={`ri-${isEdit ? 'edit' : 'user-add'}-line me-2`}></i>
                    {isEdit ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
                </ModalHeader>
                <ModalBody>
                    {errors.length > 0 && (
                        <Alert color="danger">
                            <ul className="mb-0">
                                {errors.map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </Alert>
                    )}

                    <div className="row">
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="username">Username *</Label>
                                <Input
                                    type="text"
                                    id="username"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    disabled={isEdit}
                                    placeholder="Nhập username"
                                />
                            </FormGroup>
                        </div>
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="employee_code">Mã nhân viên *</Label>
                                <Input
                                    type="text"
                                    id="employee_code"
                                    name="employee_code"
                                    value={formData.employee_code}
                                    onChange={handleChange}
                                    placeholder="VD: EMP001"
                                    disabled={isEdit}
                                />
                            </FormGroup>
                        </div>
                    </div>

                    <FormGroup>
                        <Label for="full_name">Họ tên *</Label>
                        <Input
                            type="text"
                            id="full_name"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            placeholder="Nhập họ và tên đầy đủ"
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="email">Email *</Label>
                        <Input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="email@company.com"
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="password">Password *</Label>
                        <Input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Nhập mật khẩu"
                        />
                    </FormGroup>

                    <div className="row">
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="department_id">Phòng ban *</Label>
                                <Input
                                    type="select"
                                    id="department_id"
                                    name="department_id"
                                    value={formData.department_id}
                                    onChange={handleChange}
                                >
                                    <option value="">-- Chọn phòng ban --</option>
                                    {departments.map(dept => (
                                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                                    ))}
                                </Input>
                            </FormGroup>
                        </div>
                        <div className="col-md-6">
                            <FormGroup>
                                <Label for="role_id">Vai trò *</Label>
                                <Input
                                    type="select"
                                    id="role_id"
                                    name="role_id"
                                    value={formData.role_id}
                                    onChange={handleChange}
                                >
                                    <option value="">-- Chọn vai trò --</option>
                                    {roles.map(role => (
                                        <option key={role.id} value={role.id}>{role.name}</option>
                                    ))}
                                </Input>
                            </FormGroup>
                        </div>
                    </div>

                    <FormGroup className="mt-4 p-3 border rounded bg-light">
                        <div className="d-flex align-items-center custom-checkbox-wrapper">
                            <Input
                                type="checkbox"
                                id="is_active"
                                name="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                style={{ 
                                    width: '25px', 
                                    height: '25px', 
                                    cursor: 'pointer',
                                    marginTop: '0' 
                                }}
                            />
                            <Label 
                                for="is_active" 
                                className="ms-3 mb-0" 
                                style={{ 
                                    fontSize: '15px', 
                                    cursor: 'pointer',
                                    color: formData.is_active ? '#3c64cb' : '#79797a' 
                                }}
                            >
                                {formData.is_active ? 'Tài khoản đang hoạt động' : 'Tài khoản đang tạm khóa'}
                            </Label>
                        </div>
                    </FormGroup>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={toggle} disabled={loading}>
                        Hủy
                    </Button>
                    <Button color="primary" type="submit" disabled={loading}>
                        {loading ? 'Đang xử lý...' : (isEdit ? 'Cập nhật' : 'Thêm mới')}
                    </Button>
                </ModalFooter>
            </Form>
        </Modal>
    );
};

UserFormModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    user: PropTypes.object,
    departments: PropTypes.array.isRequired,
    roles: PropTypes.array.isRequired,
    onSubmit: PropTypes.func.isRequired
};

export default UserFormModal;
