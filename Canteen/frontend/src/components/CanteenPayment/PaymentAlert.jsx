import React from 'react';
import { Alert } from 'reactstrap';
import PropTypes from 'prop-types';

const PaymentAlert = ({ isAllowedBooking, dueDate, message, type = 'payment', rating, onClose }) => {
    if (type === 'payment' && isAllowedBooking) return null;
    if (type === 'rating' && (rating === 0 || rating > 2)) return null;
    if (type === 'dashboard' && !message) return null;

    return (
        <Alert color="danger" className="mb-4 d-flex align-items-center shadow-sm">
            <i className="ri-error-warning-line me-2" style={{ fontSize: '1.5rem' }}></i>
            <div className="flex-grow-1">
                <strong>Cảnh báo!</strong>{' '}
                {type === 'payment' && (
                    <>
                        Bạn cần thanh toán để mở khóa đặt suất ăn.
                        {dueDate && <span className="ms-2">(Hạn thanh toán: {dueDate})</span>}
                    </>
                )}
                {type === 'rating' && (
                    <>
                        Bạn đang đánh giá ở mức thấp ({rating} sao). Ý kiến chi tiết của bạn sẽ giúp chúng tôi cải thiện ngay lập tức.
                    </>
                )}
                {type === 'dashboard' && message}
            </div>
            {type === 'dashboard' && onClose && (
                <button
                    type="button"
                    className="btn btn-sm ms-3 d-flex align-items-center"
                    onClick={onClose}
                    style={{
                        backgroundColor: 'rgba(220, 53, 69, 0.05)',
                        color: '#dc3545',
                        border: '1px solid #dc3545',
                        fontWeight: '600',
                        fontSize: '12px',
                        padding: '5px 15px',
                        borderRadius: '8px',
                        transition: 'all 0.2s ease',
                        whiteSpace: 'nowrap'
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = '#dc3545';
                        e.currentTarget.style.color = '#fff';
                        e.currentTarget.style.boxShadow = '0 4px 8px rgba(220, 53, 69, 0.2)';
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(220, 53, 69, 0.05)';
                        e.currentTarget.style.color = '#dc3545';
                        e.currentTarget.style.boxShadow = 'none';
                    }}
                >
                    <i className="ri-check-double-line me-1" style={{ fontSize: '14px' }}></i>
                    XÁC NHẬN ĐÃ ĐỌC
                </button>
            )}
        </Alert>
    );
};

PaymentAlert.propTypes = {
    isAllowedBooking: PropTypes.bool,
    dueDate: PropTypes.string,
    message: PropTypes.string,
    type: PropTypes.oneOf(['payment', 'rating', 'dashboard']),
    rating: PropTypes.number,
    onClose: PropTypes.func
};

export default PaymentAlert;
