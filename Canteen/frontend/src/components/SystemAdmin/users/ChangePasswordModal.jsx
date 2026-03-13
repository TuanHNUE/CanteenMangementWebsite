import React, { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Form, FormGroup, Label, Input, Button, Alert } from 'reactstrap';
import PropTypes from 'prop-types';

const ChangePasswordModal = ({ isOpen, toggle, user, onSubmit }) => {
    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors([]);
    };

    const validateForm = () => {
        const newErrors = [];

        if (!formData.newPassword) {
            newErrors.push('Mật khẩu mới là bắt buộc');
        } else if (formData.newPassword.length < 6) {
            newErrors.push('Mật khẩu phải có ít nhất 6 ký tự');
        }

        if (formData.newPassword !== formData.confirmPassword) {
            newErrors.push('Mật khẩu xác nhận không khớp');
        }

        setErrors(newErrors);
        return newErrors.length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);

        try {
            await onSubmit(user.id, formData.newPassword);
            setFormData({ newPassword: '', confirmPassword: '' });
            toggle();
        } catch (error) {
            setErrors([error.message || 'Có lỗi xảy ra']);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({ newPassword: '', confirmPassword: '' });
        setErrors([]);
        toggle();
    };

    if (!user) return null;

    return (
        <Modal isOpen={isOpen} toggle={handleClose}>
            <Form onSubmit={handleSubmit}>
                <ModalHeader toggle={handleClose}>
                    <i className="ri-lock-password-line me-2"></i>
                    Đổi mật khẩu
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

                    <div className="mb-3 p-3 bg-light rounded">
                        <strong>Người dùng:</strong> {user.full_name} ({user.username})
                    </div>

                    <FormGroup>
                        <Label for="newPassword">Mật khẩu mới *</Label>
                        <Input
                            type="password"
                            id="newPassword"
                            name="newPassword"
                            value={formData.newPassword}
                            onChange={handleChange}
                            placeholder="Nhập mật khẩu mới"
                        />
                    </FormGroup>

                    <FormGroup>
                        <Label for="confirmPassword">Xác nhận mật khẩu *</Label>
                        <Input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Nhập lại mật khẩu mới"
                        />
                    </FormGroup>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={handleClose} disabled={loading}>
                        Hủy
                    </Button>
                    <Button color="primary" type="submit" disabled={loading}>
                        {loading ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                    </Button>
                </ModalFooter>
            </Form>
        </Modal>
    );
};

ChangePasswordModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    user: PropTypes.object,
    onSubmit: PropTypes.func.isRequired
};

export default ChangePasswordModal;
