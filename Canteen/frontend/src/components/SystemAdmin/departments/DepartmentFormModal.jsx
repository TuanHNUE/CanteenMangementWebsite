import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import PropTypes from 'prop-types';

const DepartmentFormModal = ({ isOpen, toggle, department, onSubmit }) => {
    const isEdit = !!department;

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        cost_center_code: ''
    });

    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (department) {
            setFormData({
                code: department.code,
                name: department.name,
                cost_center_code: department.cost_center_code || ''
            });
        } else {
            setFormData({
                code: '',
                name: '',
                cost_center_code: ''
            });
        }
        setErrors([]);
    }, [department, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        const newValue = (name === 'code' || name === 'cost_center_code') ? value.toUpperCase() : value;
        setFormData(prev => ({ ...prev, [name]: newValue }));
    };

    const validateForm = () => {
        const newErrors = [];

        if (!formData.code.trim()) newErrors.push('Mã phòng ban là bắt buộc');
        else if (!/^[A-Z0-9_-]+$/.test(formData.code)) newErrors.push('Mã phòng ban chỉ chứa chữ hoa, số và dấu gạch');

        if (!formData.name.trim()) newErrors.push('Tên phòng ban là bắt buộc');

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setErrors([]);

        try {
            await onSubmit(formData, department);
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
                    <i className={`ri-${isEdit ? 'edit' : 'building-2'}-line me-2`}></i>
                    {isEdit ? 'Chỉnh sửa phòng ban' : 'Thêm phòng ban mới'}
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

                    <FormGroup>
                        <Label for="code">Mã phòng ban *</Label>
                        <Input
                            type="text"
                            id="code"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="VD: IT, HR, FIN"
                            disabled={isEdit} 
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="name">Tên phòng ban *</Label>
                        <Input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Nhập tên phòng ban"
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="cost_center_code">Mã Cost Center</Label>
                        <Input
                            type="text"
                            id="cost_center_code"
                            name="cost_center_code"
                            value={formData.cost_center_code}
                            onChange={handleChange}
                            placeholder="VD: CC-IT-001"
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

DepartmentFormModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    department: PropTypes.object,
    onSubmit: PropTypes.func.isRequired
};

export default DepartmentFormModal;
