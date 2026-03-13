import React, { useState } from "react";

const DriverEditModal = ({ driver, onClose, onSave, onDelete }) => {
    const [data, setData] = useState(driver);

    const [loading, setLoading] = useState(false);

    if (!driver) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            if (onSave) {
                const success = await onSave(data);
                if (success) onClose();
            }
        } finally {
            setLoading(false);
        }
    };

    const getInitial = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content detail-modal-premium" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="header-title-wrapper">
                        <i className="ri-edit-box-line"></i>
                        <h2>Chỉnh sửa thông tin lái xe</h2>
                    </div>
                    <button className="close-btn" onClick={onClose} disabled={loading}>✕</button>
                </div>

                <div className="modal-body p-0">
                    {/* Header Section */}
                    <div className="profile-header-section">
                        <div className="avatar-side">
                            <div className="avatar-circle-large">{getInitial(data.name)}</div>
                        </div>
                        <div className="info-side">
                            <div className="name-status-badge">
                                <h2 className="driver-full-name">{data.name || "Tên lái xe"}</h2>
                                <span className={`status-pill ${data.status?.toLowerCase() || 'ready'}`}>
                                    <span className="dot"></span> {data.status === 'READY' ? 'Sẵn sàng' :
                                        data.status === 'BUSY' ? 'Đang làm việc' : 'Đang nghỉ'}
                                </span>
                            </div>
                            <p className="text-muted mb-0">Cập nhật thông tin hồ sơ tài xế tại đây</p>
                        </div>
                    </div>

                    <div className="details-container">
                        
                        <div className="info-section personal-zone">
                            <h3 className="section-title">
                                <i className="ri-user-3-line"></i> Thông tin cá nhân
                            </h3>
                            <div className="info-grid-3">
                                <div className="field">
                                    <label><i className="ri-user-line"></i> Họ tên</label>
                                    <input name="name" className="form-control" value={data.name} onChange={handleChange} placeholder="Nguyễn Văn An" disabled={true} />
                                </div>
                                <div className="field">
                                    <label><i className="ri-phone-line"></i> Số điện thoại</label>
                                    <input name="phone" className="form-control" value={data.phone} onChange={handleChange} placeholder="0901234567" disabled={true} />
                                </div>
                                <div className="field">
                                    <label><i className="ri-mail-line"></i> Email</label>
                                    <input name="email" type="email" className="form-control" value={data.email} onChange={handleChange} placeholder="nguyenvanan@email.com" disabled={true} />
                                </div>


                                <div className="field">
                                    <label><i className="ri-map-pin-line"></i> Địa chỉ</label>
                                    <input name="address" className="form-control" value={data.address} onChange={handleChange} placeholder="123 Lê Lợi, Quận 1, TP.HCM" disabled={true} />
                                </div>
                            </div>
                        </div>

                        
                        <div className="info-section license-zone">
                            <h3 className="section-title">
                                <i className="ri-steering-2-line"></i> Giấy phép lái xe
                            </h3>
                            <div className="info-grid-3">
                                <div className="field">
                                    <label>Số GPLX *</label>
                                    <input name="licenseNo" className="form-control" value={data.licenseNo} onChange={handleChange} placeholder="085012345678" disabled={loading} />
                                </div>
                                <div className="field">
                                    <label>Hạng GPLX *</label>
                                    <input name="licenseType" className="form-control" value={data.licenseType} onChange={handleChange} placeholder="B2" disabled={loading} />
                                </div>

                                <div className="field">
                                    <label>Ngày hết hạn *</label>
                                    <input name="licenseTo" type="date" className="form-control" value={data.licenseTo} onChange={handleChange} disabled={loading} />
                                </div>
                            </div>
                        </div>

                        
                        <div className="info-section experience-zone">
                            <h3 className="section-title">
                                <i className="ri-briefcase-line"></i> Kinh nghiệm & Trạng thái
                            </h3>
                            <div className="info-grid-3">
                                <div className="field">
                                    <label>Số năm kinh nghiệm *</label>
                                    <input name="exp" type="number" className="form-control" value={data.exp} onChange={handleChange} disabled={loading} />
                                </div>

                                <div className="field">
                                    <label>Trạng thái *</label>
                                    <select name="status" className="form-select form-control" value={data.status} onChange={handleChange} disabled={loading}>
                                        <option value="READY">Sẵn sàng</option>
                                        <option value="BUSY">Đang làm việc</option>
                                        <option value="OFF">Đang nghỉ</option>
                                    </select>
                                </div>
                            </div>
                        </div>


                    </div>
                </div>

                <div className="modal-footer footer-spaced">
                    <button
                        className="btn-action-solid close"
                        style={{ background: '#ef4444' }}
                        onClick={() => onDelete && onDelete(data.id)}
                        disabled={loading}
                    >
                        <i className="ri-delete-bin-line"></i> {loading ? "Đang xử lý..." : "Xóa lái xe"}
                    </button>
                    <div className="right-actions" style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn-action-outline" onClick={onClose} disabled={loading}>Hủy</button>
                        <button className="btn-action-solid save" style={{ background: '#556ee6' }} onClick={handleSave} disabled={loading}>
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Đang lưu...
                                </>
                            ) : "Cập nhật"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DriverEditModal;
