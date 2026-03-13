import React, { useState, useEffect } from 'react';
import driverService from '../../services/driverService';

const DriverDetailModal = ({ driver, onClose, onEdit, onRating, isAdmin }) => {
    const [reviews, setReviews] = useState([]);
    const [summary, setSummary] = useState({ average: 5.0, totalReviews: 0 });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (driver?.id) {
            const fetchReviewData = async () => {
                setLoading(true);
                try {
                    const [reviewsRes, summaryRes] = await Promise.all([
                        driverService.getRatings(driver.id, { limit: 5 }),
                        driverService.getRatingSummary(driver.id)
                    ]);

                    if (reviewsRes.success) setReviews(reviewsRes.data);
                    if (summaryRes.success) {
                        setSummary({
                            average: Number(summaryRes.data.overallAverage) || 0,
                            totalReviews: summaryRes.data.totalReviews || 0
                        });
                    }
                } catch (error) {
                    console.error("Error fetching review data:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchReviewData();
        }
    }, [driver?.id]);

    if (!driver) return null;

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
            case 'READY':
            case 'AVAILABLE': return 'Sẵn sàng';
            case 'BUSY':
            case 'ON_TRIP': return 'Đang làm việc';
            case 'LEAVE': return 'Nghỉ phép';
            case 'OFF':
            case 'OFF_DUTY': return 'Đang nghỉ';
            default: return status;
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content detail-modal-premium" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="header-title-wrapper">
                        <i className="ri-user-settings-line"></i>
                        <h2>Hồ sơ chi tiết lái xe</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body p-0">

                    <div className="profile-header-section">
                        <div className="avatar-side">
                            <div className="avatar-circle-large">{getInitial(driver.name)}</div>
                        </div>
                        <div className="info-side">
                            <div className="name-status-badge">
                                <h2 className="driver-full-name">{driver.name}</h2>
                                <span className={`status-pill ${driver.status.toLowerCase()}`}>
                                    <span className="dot"></span> {getStatusText(driver.status)}
                                </span>
                            </div>
                            <div className="rating-row">
                                <span className="rating-stars">
                                    {[...Array(5)].map((_, i) => (
                                        <i key={i} className={i < Math.floor(summary.average) ? "ri-star-fill" : (i < summary.average ? "ri-star-half-fill" : "ri-star-line")}></i>
                                    ))}
                                </span>
                                <span className="rating-number">{Number(summary.average).toFixed(1)}</span>
                                <span className="review-count">({summary.totalReviews} đánh giá từ khách hàng)</span>
                            </div>
                        </div>
                    </div>

                    <div className="details-container">
                        <div className="info-section personal-zone">
                            <h3 className="section-title">
                                <i className="ri-user-3-line"></i> Thông tin cá nhân
                            </h3>
                            <div className="info-grid-3">
                                <div className="field">
                                    <label><i className="ri-phone-line"></i> Số điện thoại</label>
                                    <div className="value highlighted">{driver.phone}</div>
                                </div>
                                <div className="field">
                                    <label><i className="ri-mail-line"></i> Email</label>
                                    <div className="value">{driver.email}</div>
                                </div>
                                <div className="field">
                                    <label><i className="ri-map-pin-line"></i> Địa chỉ</label>
                                    <div className="value">{driver.address}</div>
                                </div>
                            </div>
                        </div>

                        <div className="info-section license-zone">
                            <h3 className="section-title">
                                <i className="ri-steering-2-line"></i> Giấy phép lái xe
                            </h3>
                            <div className="info-grid-3">
                                <div className="field">
                                    <label>Số GPLX</label>
                                    <div className="value">{driver.licenseNo}</div>
                                </div>
                                <div className="field">
                                    <label>Hạng GPLX</label>
                                    <div className="value"><span className="badge-type">{driver.licenseType}</span></div>
                                </div>
                                <div className="field">
                                    <label>Ngày hết hạn</label>
                                    <div className="value important">{formatDate(driver.licenseTo)}</div>
                                </div>
                            </div>
                        </div>

                        <div className="info-section experience-zone">
                            <h3 className="section-title">
                                <i className="ri-briefcase-line"></i> Kinh nghiệm làm việc
                            </h3>
                            <div className="info-grid-2">
                                <div className="field">
                                    <label>Số năm kinh nghiệm</label>
                                    <div className="value-with-icon">
                                        <i className="ri-medal-line"></i>
                                        <span>{driver.exp} năm kinh nghiệm</span>
                                    </div>
                                </div>
                                <div className="field">
                                    <label>Ngày vào làm</label>
                                    <div className="value-with-icon">
                                        <i className="ri-time-line"></i>
                                        <span>{formatDate(driver.joinDate)}</span>
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="info-section review-zone">
                            <h3 className="section-title">
                                <i className="ri-chat-voice-line"></i> Đánh giá từ khách hàng
                            </h3>
                            <div className="reviews-list-compact">
                                {loading ? (
                                    <div className="py-3 text-center text-muted">Đang tải đánh giá...</div>
                                ) : reviews.length > 0 ? (
                                    reviews.map(review => (
                                        <div key={review.id} className="customer-review-card-compact">
                                            <div className="review-header">
                                                <div className="reviewer-info">
                                                    <div className="rev-avatar">{(review.user?.fullName || "K").charAt(0)}</div>
                                                    <div className="rev-meta">
                                                        <h4 className="reviewer-name">{review.user?.fullName || "Khách hàng"}</h4>
                                                        <span className="review-time">{formatDate(review.createdAt)}</span>
                                                    </div>
                                                </div>
                                                <div className="star-rating">
                                                    {[...Array(review.score ? Math.round(Number(review.score)) : 0)].map((_, i) => (
                                                        <i key={i} className="ri-star-fill text-warning"></i>
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="review-comment">{review.comment}</p>
                                            <div className="d-flex text-muted mt-2 gap-3 flex-wrap" style={{ fontSize: '11px' }}>
                                                {review.attitudeScore && <span>Thái độ: {review.attitudeScore} <i className="ri-star-fill text-warning"></i></span>}
                                                {review.vehicleQualityScore && <span>Xe: {review.vehicleQualityScore} <i className="ri-star-fill text-warning"></i></span>}
                                                {review.waitTimeScore && <span>Chờ: {review.waitTimeScore} <i className="ri-star-fill text-warning"></i></span>}
                                                {review.comfortScore && <span>Thoải mái: {review.comfortScore} <i className="ri-star-fill text-warning"></i></span>}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-3 text-center text-muted">Chưa có đánh giá nào</div>
                                )}
                            </div>
                        </div>


                    </div>
                </div>

                <div className="modal-footer footer-spaced">
                    <div className="left-actions">
                        <button className="btn-action-outline rating" onClick={() => { onRating(); onClose(); }}>
                            <i className="ri-star-line"></i> Đánh giá
                        </button>
                        {isAdmin && (
                            <button className="btn-action-outline edit" onClick={() => { onEdit(); onClose(); }}>
                                <i className="ri-edit-line"></i> Sửa thông tin
                            </button>
                        )}
                    </div>
                    <button className="btn-action-solid close" onClick={onClose}>Đóng</button>
                </div>
            </div>
        </div>
    );
};

export default DriverDetailModal;
