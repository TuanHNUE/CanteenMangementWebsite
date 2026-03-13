import React from 'react';
import { Modal, ModalHeader, ModalBody, Row, Col } from 'reactstrap';

export default function ReviewDetailModal({ isOpen, toggle, review }) {
    if (!review) return null;

    const renderStars = (count) => {
        return [...Array(5)].map((_, i) => (
            <i key={i} className={`ri-star-fill ${i < count ? 'text-warning' : 'text-light'}`} style={{ fontSize: '14px' }}></i>
        ));
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="lg" className="review-detail-modal">
            <ModalHeader toggle={toggle} className="border-bottom-0 pb-0">
                <div className="d-flex align-items-center">
                    <div className="icon-box bg-soft-primary me-3">
                        <i className="ri-file-list-3-line text-primary font-size-24"></i>
                    </div>
                    <div>
                        <h5 className="modal-title fw-bold text-dark mb-0">Chi tiết phản hồi chất lượng</h5>
                        <p className="text-muted font-size-12 mb-0">Mã phản hồi: #REV-{review.id.toString().padStart(5, '0')}</p>
                    </div>
                </div>
            </ModalHeader>
            <ModalBody className="pt-4 pb-4 px-4">
                <div className="review-detail-body">
                    <Row className="g-4">
                        <Col md={6}>
                            <div className="detail-card h-100">
                                <h6 className="detail-card-title">Thông tin nhân viên</h6>
                                <div className="d-flex align-items-center mb-3">
                                    <div className="detail-avatar me-3">
                                        {review.staff ? review.staff.charAt(0) : "U"}
                                    </div>
                                    <div>
                                        <div className="fw-bold text-dark font-size-15">{review.staff || "Ẩn danh"}</div>
                                        <div className="text-muted font-size-13">Mã NV: {review.employeeCode}</div>
                                    </div>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Tổ chức:</span>
                                    <span className="info-value">{review.orgName || "N/A"}</span>
                                </div>
                                <div className="info-row">
                                    <span className="info-label">Ngày thực hiện:</span>
                                    <span className="info-value">{review.date}</span>
                                </div>
                            </div>
                        </Col>

                        {review.dishes && review.dishes.length > 0 && (
                            <Col md={6}>
                                <div className="detail-card h-100">
                                    <h6 className="detail-card-title">Đánh giá các món ăn</h6>
                                    <div className="dish-ratings-list">
                                        {review.dishes.map((item, index) => (
                                            <div key={index} className="info-row align-items-center">
                                                <div className="d-flex flex-column">
                                                    <span className="info-label text-dark fw-bold">{item.name}</span>
                                                </div>
                                                <div className="ms-auto d-flex gap-1">
                                                    {renderStars(item.star)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Col>
                        )}

                        {review.serviceRating || review.cleanRating ? (
                            <Col md={12}>
                                <div className="detail-card">
                                    <h6 className="detail-card-title">Đánh giá chung khác</h6>
                                    <Row>
                                        <Col sm={6}>
                                            <div className="info-row align-items-center">
                                                <span className="info-label">Thái độ phục vụ:</span>
                                                <div className="d-flex gap-1">{renderStars(review.serviceRating || 5)}</div>
                                            </div>
                                        </Col>
                                        <Col sm={6}>
                                            <div className="info-row align-items-center">
                                                <span className="info-label">Không gian & Vệ sinh:</span>
                                                <div className="d-flex gap-1">{renderStars(review.cleanRating || 5)}</div>
                                            </div>
                                        </Col>
                                    </Row>
                                </div>
                            </Col>
                        ) : null}

                        <Col md={12}>
                            <div className="detail-card highlight">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="detail-card-title mb-0">Nội dung đánh giá tổng quát</h6>
                                    <div className="star-display">
                                        <span className={`star-badge-large star-${review.star}`}>
                                            {review.star} <i className="ri-star-fill"></i>
                                        </span>
                                    </div>
                                </div>
                                <div className="feedback-text-container">
                                    <i className="ri-double-quotes-l quote-icon"></i>
                                    <p className="feedback-text mb-0">
                                        {review.note || "Người dùng không để lại ghi chú cụ thể."}
                                    </p>
                                    <i className="ri-double-quotes-r quote-icon-right"></i>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </div>
            </ModalBody>
            <div className="modal-footer border-top-0 pt-0 pb-4 px-4">
                <button className="btn btn-danger px-4 rounded-pill fw-medium" onClick={toggle}>Đóng lại</button>
            </div>
        </Modal>
    );
}
