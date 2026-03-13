import React, { useState } from 'react';
import { Button, ButtonGroup } from 'reactstrap';

const GeneralInfoTab = ({ user, onLockUnlock, onResetPassword }) => {
    const [showPassword, setShowPassword] = useState(false);
    const isLocked = user.status === 'locked' || user.status === 'warning' || user.isActive === false;

    return (
        <div className="general-info-container">
            <div className="info-card">
                <div className="user-header mb-4 d-flex align-items-center">
                    <div className="avatar-lg bg-light rounded-circle p-1">
                        <img
                            src={user.avatarUrl || "/user.png"}
                            alt=""
                            className="img-fluid rounded-circle"
                            style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                        />
                    </div>
                    <div className="user-brief ms-3">
                        <h5 className="mb-1">{user.name || user.fullName}</h5>
                        <p className="text-muted mb-0">{user.title || user.jobTitle || 'Chưa xác định'}</p>
                    </div>
                </div>

                {onLockUnlock && onResetPassword && (
                    <div className="action-buttons mb-4">
                        <ButtonGroup className="w-100 gap-2 d-flex">
                            <Button
                                color={isLocked ? 'success' : 'warning'}
                                outline
                                size="sm"
                                onClick={onLockUnlock}
                                className="flex-fill"
                            >
                                <i className={`${isLocked ? 'ri-lock-unlock-line' : 'ri-lock-2-line'} me-1`}></i>
                                {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            </Button>
                            <Button
                                color="primary"
                                outline
                                size="sm"
                                onClick={onResetPassword}
                                className="flex-fill"
                            >
                                <i className="ri-lock-password-line me-1"></i>
                                Đổi mật khẩu
                            </Button>
                        </ButtonGroup>
                    </div>
                )}

                <div className="info-grid">
                    <div className="info-item">
                        <span className="info-label"><i className="ri-fingerprint-line"></i> Mã nhân viên:</span>
                        <span className="info-value fw-semibold text-dark">{user.code || user.employeeCode || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-user-line"></i> Họ tên:</span>
                        <span className="info-value">{user.name || user.fullName}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-lock-line"></i> Mật khẩu:</span>
                        <div className="info-value d-flex align-items-center">
                            <span className="me-2 text-break">
                                {showPassword ? (user.password || user.passwordHash || user.password_hash || 'N/A') : '********'}
                            </span>
                            <Button
                                color="link"
                                size="sm"
                                className="p-0 text-decoration-none"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                <i className={showPassword ? "ri-eye-off-line" : "ri-eye-line"}></i>
                            </Button>
                        </div>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-briefcase-line"></i> Chức danh:</span>
                        <span className="info-value text-primary">{user.title || user.jobTitle || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-checkbox-circle-line"></i> Trạng thái:</span>
                        <span className="info-value">
                            <span className={`badge bg-${user.isActive !== false ? 'success' : 'danger'}-subtle text-${user.isActive !== false ? 'success' : 'danger'} py-1 px-2`}>
                                {user.isActive !== false ? 'Đang hoạt động' : 'Đã khóa'}
                            </span>
                        </span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-phone-line"></i> Số điện thoại:</span>
                        <span className="info-value text-primary font-monospace">{user.phone || user.phoneNumber || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-briefcase-4-line"></i> Chức vụ:</span>
                        <span className="info-value">{user.position || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-community-line"></i> Bộ phận:</span>
                        <span className="info-value">{user.department || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-calendar-check-line"></i> Ngày vào công ty:</span>
                        <span className="info-value">{user.joinDate || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-calendar-close-line"></i> Ngày rời công ty:</span>
                        <span className="info-value">{user.leaveDate || 'N/A'}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label"><i className="ri-genderless-line"></i> Giới tính:</span>
                        <span className="info-value">
                            {user.gender === 'MALE' ? 'Nam' : user.gender === 'FEMALE' ? 'Nữ' : 'Khác'}
                        </span>
                    </div>
                    <div className="info-item full-width">
                        <span className="info-label"><i className="ri-map-pin-line"></i> Địa chỉ:</span>
                        <span className="info-value">{user.address || 'N/A'}</span>
                    </div>
                    <div className="info-item full-width">
                        <span className="info-label"><i className="ri-mail-line"></i> Email:</span>
                        <span className="info-value">{user.email || 'N/A'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GeneralInfoTab;
