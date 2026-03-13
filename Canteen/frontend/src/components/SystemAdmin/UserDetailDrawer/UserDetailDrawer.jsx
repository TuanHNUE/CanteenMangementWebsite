import React, { useState, useEffect } from 'react';
import {
    Offcanvas,
    OffcanvasHeader,
    OffcanvasBody,
    Nav,
    NavItem,
    NavLink,
    Button,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Form,
    FormGroup,
    Label,
    Input,
    FormFeedback
} from 'reactstrap';
import classnames from 'classnames';
import ConfirmModal from '../../Common/ConfirmModal';

import GeneralInfoTab from './GeneralInfoTab';
import MenuPermissionTab from './MenuPermissionTab';
import { useToast } from '../../Common/ToastNotification';
import userService from '../../../services/userService';
import './UserDetailDrawer.scss';

const UserDetailDrawer = ({ open, toggle, user, onUserUpdate }) => {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('info');
    const [menuIds, setMenuIds] = useState([]);
    const [readonlyPermissionIds, setReadonlyPermissionIds] = useState([]);
    const [loadingMenu, setLoadingMenu] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        variant: 'danger',
        onConfirm: () => { }
    });
    const [resetPasswordModal, setResetPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [showResetPassword, setShowResetPassword] = useState(false);

    useEffect(() => {
        const authUserInfo = localStorage.getItem('authUser');
        if (authUserInfo) {
            setCurrentUser(JSON.parse(authUserInfo));
        }
    }, []);

    const isReadOnly = currentUser?.role === 'EMPLOYEE';

    useEffect(() => {
        setActiveTab('info');
        setMenuIds([]);
        setReadonlyPermissionIds([]);
        if (user?.roleId) {
            fetchRolePermissions(user.roleId);
        }
    }, [user]);

    useEffect(() => {
        if (activeTab === 'menu' && user?.id) {
            fetchUserPermissions();
        }
    }, [activeTab, user?.id]);

    const fetchRolePermissions = async (roleId) => {
        try {
            const res = await userService.getRolePermissions(roleId);
            if (res.success) {
                setReadonlyPermissionIds(res.data);
            }
        } catch (error) {
            console.error("Error fetching role permissions:", error);
        }
    };

    const fetchUserPermissions = async () => {
        setLoadingMenu(true);
        try {
            const res = await userService.getUserPermissions(user.id);
            if (res.success) {
                setMenuIds(res.data.allAssignedPermissionIds || []);
            }
        } catch (error) {
            console.error("Error fetching permissions:", error);
            toast.error("Không thể tải danh sách quyền của người dùng");
        } finally {
            setLoadingMenu(false);
        }
    };

    const handleLockUnlock = () => {
        const isLocked = user.isActive === false;
        const action = isLocked ? 'Mở khóa' : 'Khóa';

        setConfirmModal({
            isOpen: true,
            title: `${action} tài khoản`,
            message: `Bạn có chắc chắn muốn ${action.toLowerCase()} tài khoản "${user.username}"?`,
            variant: isLocked ? 'success' : 'warning',
            onConfirm: async () => {
                console.log("Executing Lock/Unlock for user:", user.id);
                try {
                    const res = await userService.toggleLock(user.id);
                    console.log("Lock/Unlock response:", res);
                    if (res.success) {
                        toast.success(res.message);

                        const newIsActive = !user.isActive;
                        const updatedUser = {
                            ...user,
                            isActive: newIsActive,
                            status: newIsActive ? 'active' : 'locked'
                        };

                        if (onUserUpdate) {
                            onUserUpdate(updatedUser);
                        }

                        setConfirmModal(prev => ({ ...prev, isOpen: false }));
                    } else {
                        toast.error(res.message || `Lỗi khi ${action.toLowerCase()} tài khoản`);
                    }
                } catch (error) {
                    console.error("Lock/Unlock error:", error);
                    toast.error(`Lỗi hệ thống khi ${action.toLowerCase()} tài khoản`);
                }
            }
        });
    };

    const handleResetPassword = () => {
        setNewPassword('');
        setConfirmPassword('');
        setPasswordError('');
        setResetPasswordModal(true);
    };

    const handleConfirmResetPassword = async () => {
        if (!newPassword || !confirmPassword) {
            setPasswordError('Vui lòng nhập đầy đủ mật khẩu');
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError('Mật khẩu phải có ít nhất 6 ký tự');
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError('Mật khẩu xác nhận không khớp');
            return;
        }

        setIsSaving(true);
        console.log("Executing Reset Password for user:", user.id);
        try {
            const res = await userService.resetPassword(user.id, { newPassword });
            console.log("Reset Password response:", res);
            if (res.success) {
                toast.success(res.message || "Đã đặt lại mật khẩu thành công!");
                setResetPasswordModal(false);
            } else {
                toast.error(res.message || "Lỗi khi đặt lại mật khẩu");
            }
        } catch (error) {
            console.error("Reset password error:", error);
            toast.error(error.response?.data?.message || "Lỗi khi đặt lại mật khẩu");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSavePermissions = async () => {
        setIsSaving(true);
        try {
            const cleanPermissionIds = menuIds
                .filter(id => !isNaN(Number(id)))
                .map(id => Number(id));

            const res = await userService.updateUserPermissions(user.id, { permissionIds: cleanPermissionIds });
            if (res.success) {
                toast.success("Cập nhật quyền hạn thành công!");
            } else {
                toast.error(res.message || "Lỗi khi cập nhật quyền hạn");
            }
        } catch (error) {
            console.error("Save permissions error:", error);
            toast.error(error.response?.data?.message || "Lỗi khi lưu quyền hạn");
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <Offcanvas isOpen={open} toggle={toggle} direction="end" style={{ width: 550 }}>
            <OffcanvasHeader toggle={toggle} className="border-bottom">
                <i className="ri-user-settings-line me-2 align-middle text-primary"></i>
                Chi tiết nhân sự
            </OffcanvasHeader>

            <OffcanvasBody className="p-0">
                <div className="user-detail-drawer-content p-4">
                    <Nav className="nav-tabs-custom">
                        <NavItem>
                            <NavLink
                                className={classnames({ active: activeTab === 'info' })}
                                onClick={() => setActiveTab('info')}
                            >
                                <i className="ri-information-line me-1 align-bottom"></i> Thông tin chung
                            </NavLink>
                        </NavItem>

                        <NavItem>
                            <NavLink
                                className={classnames({ active: activeTab === 'menu' })}
                                onClick={() => setActiveTab('menu')}
                            >
                                <i className="ri-list-settings-line me-1 align-bottom"></i> Menu hiển thị
                            </NavLink>
                        </NavItem>
                    </Nav>

                    <div className="tab-content-wrapper">
                        {activeTab === 'info' && (
                            <GeneralInfoTab
                                user={user}
                                onLockUnlock={handleLockUnlock}
                                onResetPassword={handleResetPassword}
                            />
                        )}

                        {activeTab === 'menu' && (
                            loadingMenu ? (
                                <div className="text-center p-5">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <p className="mt-3 text-muted">Đang tải cấu hình menu...</p>
                                </div>
                            ) : (
                                <MenuPermissionTab
                                    value={menuIds}
                                    onChange={setMenuIds}
                                    readOnly={isReadOnly}
                                    readonlyPermissionIds={readonlyPermissionIds}
                                />
                            )
                        )}
                    </div>
                </div>
            </OffcanvasBody>

            <div className="offcanvas-footer">
                <Button color="light" onClick={toggle}>
                    Đóng
                </Button>
                {activeTab === 'menu' && !isReadOnly && (
                    <Button
                        color="primary"
                        disabled={isSaving}
                        onClick={handleSavePermissions}
                    >
                        {isSaving ? (
                            <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                        ) : (
                            <i className="ri-save-line me-1 align-bottom"></i>
                        )}
                        Lưu quyền
                    </Button>
                )}
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                toggle={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.variant}
                onConfirm={confirmModal.onConfirm}
                confirmText="Xác nhận"
                cancelText="Hủy"
            />

            <Modal isOpen={resetPasswordModal} toggle={() => setResetPasswordModal(false)} centered>
                <ModalHeader toggle={() => setResetPasswordModal(false)}>
                    Đặt lại mật khẩu
                </ModalHeader>
                <ModalBody>
                    <p className="text-muted mb-3">Đặt mật khẩu mới cho tài khoản: <strong>{user?.name}</strong></p>
                    <Form>
                        <FormGroup>
                            <Label for="newPassword">Mật khẩu mới <span className="text-danger">*</span></Label>
                            <div className="position-relative">
                                <Input
                                    type={showResetPassword ? "text" : "password"}
                                    id="newPassword"
                                    placeholder="Nhập mật khẩu mới..."
                                    value={newPassword}
                                    onChange={(e) => {
                                        setNewPassword(e.target.value);
                                        setPasswordError('');
                                    }}
                                    invalid={!!passwordError}
                                />
                                <button
                                    type="button"
                                    className="btn border-0 position-absolute end-0 top-50 translate-middle-y"
                                    onClick={() => setShowResetPassword(!showResetPassword)}
                                >
                                    <i className={showResetPassword ? "ri-eye-off-line" : "ri-eye-line"}></i>
                                </button>
                            </div>
                        </FormGroup>
                        <FormGroup>
                            <Label for="confirmPassword">Xác nhận mật khẩu <span className="text-danger">*</span></Label>
                            <div className="position-relative">
                                <Input
                                    type={showResetPassword ? "text" : "password"}
                                    id="confirmPassword"
                                    placeholder="Nhập lại mật khẩu..."
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        setPasswordError('');
                                    }}
                                    invalid={!!passwordError}
                                />
                                <button
                                    type="button"
                                    className="btn border-0 position-absolute end-0 top-50 translate-middle-y"
                                    onClick={() => setShowResetPassword(!showResetPassword)}
                                >
                                    <i className={showResetPassword ? "ri-eye-off-line" : "ri-eye-line"}></i>
                                </button>
                            </div>
                            {passwordError && <FormFeedback>{passwordError}</FormFeedback>}
                        </FormGroup>
                    </Form>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={() => setResetPasswordModal(false)} disabled={isSaving}>
                        Hủy
                    </Button>
                    <Button color="primary" onClick={handleConfirmResetPassword} disabled={isSaving}>
                        {isSaving ? (
                            <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                        ) : (
                            <i className="ri-save-line me-1"></i>
                        )}
                        Đặt lại mật khẩu
                    </Button>
                </ModalFooter>
            </Modal>
        </Offcanvas>
    );
};

export default UserDetailDrawer;
