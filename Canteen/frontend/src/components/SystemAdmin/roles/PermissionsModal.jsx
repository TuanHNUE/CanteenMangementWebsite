import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Input, Spinner, Alert } from 'reactstrap';
import PropTypes from 'prop-types';
import PermissionTree from './PermissionTree';
import { rolesApi, permissionsApi } from '../mockApi';

const PermissionsModal = ({ isOpen, toggle, role, onSaveSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [permissions, setPermissions] = useState([]);
    const [selectedPermissions, setSelectedPermissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && role) {
            loadData();
        }
    }, [isOpen, role]);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const permsRes = await permissionsApi.getAll();
            if (permsRes.success) {
                setPermissions(permsRes.data);
            } else {
                throw new Error('Không thể tải danh sách quyền');
            }

            const rolePermsRes = await rolesApi.getPermissions(role.id);
            if (rolePermsRes.success) {
                setSelectedPermissions(rolePermsRes.data);
            } else {
                throw new Error('Không thể tải quyền của vai trò này');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        setError(null);
        try {
            const result = await rolesApi.updatePermissions(role.id, selectedPermissions);
            if (result.success) {
                onSaveSuccess();
                toggle();
            } else {
                throw new Error(result.error || 'Cập nhật thất bại');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const totalSelected = selectedPermissions.length;

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="xl" scrollable>
            <ModalHeader toggle={toggle}>
                <div className="d-flex align-items-center">
                    <i className="ri-shield-keyhole-line me-2 text-primary"></i>
                    Phân quyền cho vai trò: <span className="text-primary ms-1">{role?.name}</span>
                </div>
            </ModalHeader>
            <ModalBody className="bg-light-subtle">
                {error && <Alert color="danger">{error}</Alert>}

                {loading ? (
                    <div className="text-center py-5">
                        <Spinner color="primary" />
                        <p className="mt-2 text-muted">Đang tải dữ liệu quyền...</p>
                    </div>
                ) : (
                    <div className="d-flex flex-column h-100">
                        <div className="d-flex justify-content-between align-items-center mb-3 bg-white p-3 rounded shadow-sm">
                            <div className="d-flex align-items-center">
                                <Input
                                    type="search"
                                    placeholder="Tìm kiếm quyền hoặc module..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: '300px' }}
                                />
                            </div>
                            <div className="fw-bold">
                                Đã chọn: <span className="text-primary fs-5">{totalSelected}</span> quyền
                            </div>
                        </div>

                        <div className="flex-grow-1">
                            <PermissionTree
                                permissions={permissions}
                                selectedPermissions={selectedPermissions}
                                onChange={setSelectedPermissions}
                                searchTerm={searchTerm}
                            />
                        </div>
                    </div>
                )}
            </ModalBody>
            <ModalFooter className="bg-white border-top">
                <Button color="secondary" onClick={toggle} disabled={saving}>
                    Hủy bỏ
                </Button>
                <Button color="primary" onClick={handleSave} disabled={saving || loading} className="px-4">
                    {saving ? (
                        <>
                            <Spinner size="sm" className="me-2" /> Đang lưu...
                        </>
                    ) : (
                        <>
                            <i className="ri-save-line me-1"></i> Lưu thay đổi
                        </>
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

PermissionsModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    role: PropTypes.object,
    onSaveSuccess: PropTypes.func.isRequired
};

export default PermissionsModal;
