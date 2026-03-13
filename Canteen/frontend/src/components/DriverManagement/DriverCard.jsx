import React from 'react';

const DriverCard = ({ driver, onDetail, onRating, onEdit, isAdmin }) => {
    const getInitial = (name) => {
        if (!name) return "";
        const parts = name.split(" ");
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'READY': return 'Sẵn sàng';
            case 'BUSY': return 'Đang làm việc';
            case 'OFF': return 'Đang nghỉ';
            default: return status;
        }
    };

    const now = new Date();
    const isExpired = driver.licenseTo ? new Date(driver.licenseTo) < now : false;

    return (
        <div className={`driver-card-premium ${isExpired ? 'license-expired' : ''}`}>
            <div className={`status-tag ${driver.status.toLowerCase()}`}>
                {getStatusText(driver.status)}
            </div>

            <div className="card-top-section">
                <div className="driver-avatar-circle">
                    {getInitial(driver.name)}
                </div>
                <div className="driver-main-info">
                    <h3 className="driver-name-text">{driver.name}</h3>
                    <div className="rating-row">
                        <span className="star-icon">★</span>
                        <span className="rating-value">{driver.rating.toFixed(1)}</span>
                        <span className="rating-count">({driver.ratingCount ?? 0})</span>
                        {driver.unratedCount > 0 && (
                            <span className="badge bg-warning text-dark ms-2" style={{ fontSize: '0.7rem' }}>
                                ! Có chuyến chưa đánh giá
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <div className="card-middle-info">
                <div className="info-row-item">
                    <i className="ri-phone-fill"></i>
                    <span className="phone-text">{driver.phone}</span>
                </div>
                <div className="info-row-item">
                    <span className="label-text">GPLX:</span>
                    <span className="value-text">{driver.licenseNo}</span>
                </div>
            </div>

            <div className="info-grid-details">
                <div className="grid-item">
                    <label>Hạng GPLX</label>
                    <div className="badge-value primary">{driver.licenseType}</div>
                </div>
                <div className="grid-item">
                    <label>Hết hạn</label>
                    <div className="value-text-bold">{formatDate(driver.licenseTo)}</div>
                </div>
                <div className="grid-item">
                    <label>Kinh nghiệm</label>
                    <div className="value-text-bold">{driver.exp} năm</div>
                </div>
                <div className="grid-item">
                    <label>Ngày vào</label>
                    <div className="value-text-bold">{formatDate(driver.joinDate)}</div>
                </div>

            </div>

            <div className="card-footer-actions">
                <button onClick={onDetail} className="btn-action btn-detail">Chi tiết</button>
                <button onClick={onRating} className="btn-action btn-rating">Đánh giá</button>
                {isAdmin && <button onClick={onEdit} className="btn-action btn-edit">Sửa</button>}
            </div>
        </div>
    );
};

export default DriverCard;


