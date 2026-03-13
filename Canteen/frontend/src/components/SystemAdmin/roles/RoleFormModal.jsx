import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import PropTypes from 'prop-types';

const RoleFormModal = ({ isOpen, toggle, role, onSubmit }) => {
    const isEdit = !!role;

    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });

    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (role) {
            setFormData({
                name: role.name,
                description: role.description || ''
            });
        } else {
            setFormData({
                name: '',
                description: ''
            });
        }
        setErrors([]);
    }, [role, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const newErrors = [];

        if (!formData.name.trim()) newErrors.push('Tên vai trò là bắt buộc');
        else if (formData.name.length < 2) newErrors.push('Tên vai trò phải có ít nhất 2 ký tự');

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setErrors([]);

        try {
            await onSubmit(formData, role);
            toggle();
        } catch (error) {
            setErrors([error.message || 'Có lỗi xảy ra']);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle}>
            <Form onSubmit={handleSubmit}>
                <ModalHeader toggle={toggle}>
                    <i className={`ri-${isEdit ? 'edit' : 'shield-user'}-line me-2`}></i>
                    {isEdit ? 'Chỉnh sửa vai trò' : 'Thêm vai trò mới'}
                </ModalHeader>
                <ModalBody>
                    {role && role.is_system_role && (
                        <Alert color="info" className="d-flex align-items-center mb-3">
                            <i className="ri-information-line fs-4 me-2"></i>
                            <div>
                                <strong>System Role:</strong> Bạn chỉ có thể chỉnh sửa mô tả cho vai trò hệ thống này.
                            </div>
                        </Alert>
                    )}

                    {errors.length > 0 && (
                        <Alert color="danger">
                            <ul className="mb-0">
                                {errors.map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                            </ul>
                        </Alert>
                    )}

                    <FormGroup>
                        <Label for="name">Tên vai trò *</Label>
                        <Input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Nhập tên vai trò"
                            disabled={role && role.is_system_role}
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="description">Mô tả</Label>
                        <Input
                            type="textarea"
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            placeholder="Mô tả chi tiết về vai trò này"
                        />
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

RoleFormModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    role: PropTypes.object,
    onSubmit: PropTypes.func.isRequired
};

export default RoleFormModal;
