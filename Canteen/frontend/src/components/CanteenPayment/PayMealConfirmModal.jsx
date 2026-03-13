import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Badge, Card, CardBody, Alert } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency } from '../../utils/format';

/**
 * PayMealConfirmModal - QR Payment modal for meals
 * Shows QR code and bank transfer info for meal payment request
 */
const PayMealConfirmModal = ({ isOpen, meals, totalAmount, qrData, onConfirm, onCancel, isLoading }) => {
    const mealCount = meals.length;

    // If no QR data yet, show confirmation screen
    if (!qrData) {
        return (
            <Modal isOpen={isOpen} toggle={onCancel} centered size="lg">
                <ModalHeader toggle={onCancel}>
                    <i className="ri-shopping-cart-line text-success me-2"></i>
                    Xác nhận thanh toán
                </ModalHeader>
                <ModalBody>
                    <div className="mb-4">
                        <h6 className="text-muted mb-3">Chi tiết thanh toán</h6>

                        {mealCount === 1 ? (
                            // Single meal payment
                            <div className="meal-detail-card p-3 border rounded mb-3">
                                <div className="row">
                                    <div className="col-md-8">
                                        <div className="fw-semibold mb-1">{meals[0]?.dishNames || 'Suất ăn'}</div>
                                        <div className="text-muted small">
                                            {meals[0]?.shiftName} - {new Date(meals[0]?.bookingDate).toLocaleDateString('vi-VN')}
                                        </div>
                                    </div>
                                    <div className="col-md-4 text-md-end">
                                        <div className="fw-bold text-primary">
                                            {formatCurrency(meals[0]?.totalPrice)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Multiple meals payment
                            <>
                                <div className="alert alert-info">
                                    <i className="ri-information-line me-2"></i>
                                    Thanh toán cho <strong>{mealCount}</strong> suất ăn
                                </div>
                                <div className="meal-list-summary">
                                    {meals.slice(0, 3).map((meal, index) => (
                                        <div key={meal.id} className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="text-truncate me-2">{index + 1}. {meal.dishNames || meal.id}</span>
                                            <span className="text-nowrap fw-semibold">{formatCurrency(meal.totalPrice)}</span>
                                        </div>
                                    ))}
                                    {mealCount > 3 && (
                                        <div className="text-muted small">
                                            ... và {mealCount - 3} suất ăn khác
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        <div className="total-summary p-3 bg-light rounded mt-3">
                            <div className="d-flex justify-content-between align-items-center">
                                <span className="fw-semibold">Tổng cộng:</span>
                                <span className="fw-bold text-primary fs-5">
                                    {formatCurrency(totalAmount)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <Alert color="info">
                        <i className="ri-information-line me-2"></i>
                        Sau khi xác nhận, bạn sẽ nhận được mã QR để thanh toán.
                        Vui lòng chuyển khoản và chờ admin duyệt.
                    </Alert>
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={onCancel} disabled={isLoading}>
                        Hủy
                    </Button>
                    <Button
                        color="success"
                        onClick={onConfirm}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Đang xử lý...
                            </>
                        ) : (
                            <>
                                <i className="ri-qr-code-line me-2"></i>
                                Tạo mã QR thanh toán
                            </>
                        )}
                    </Button>
                </ModalFooter>
            </Modal>
        );
    }

    // QR Code display screen
    const { transactionId, amount, content, qrImage, qrLink, bookingCount } = qrData;

    const handleCopy = (text, label) => {
        navigator.clipboard.writeText(text).then(() => {
            // You can add toast notification here if needed
            console.log(`Copied ${label}: ${text}`);
        });
    };

    return (
        <Modal isOpen={isOpen} toggle={onCancel} centered size="md">
            <ModalHeader toggle={onCancel}>
                <i className="ri-qr-code-line text-success me-2"></i>
                Thanh toán suất ăn
            </ModalHeader>
            <ModalBody>
                <div className="text-center mb-3">
                    <Badge color="warning" className="px-3 py-2 font-size-13">
                        <i className="ri-time-line me-1"></i>
                        Chờ duyệt
                    </Badge>
                </div>

                {/* QR Code - ưu tiên qrLink (VietQR URL) để quét 1 lần */}
                {(qrLink || qrImage) && (
                    <div className="text-center mb-4">
                        <img
                            src={qrLink || qrImage}
                            alt="QR Thanh toán VietQR"
                            style={{
                                maxWidth: '280px',
                                width: '100%',
                                border: '2px solid #e9ecef',
                                borderRadius: '8px',
                                padding: '10px'
                            }}
                        />
                        {qrLink && (
                            <div className="mt-2">
                                <a href={qrLink} target="_blank" rel="noopener noreferrer" className="btn btn-link btn-sm p-0 font-size-12">
                                    <i className="ri-external-link-line me-1"></i>
                                    Mở link VietQR
                                </a>
                            </div>
                        )}
                    </div>
                )}

                {/* Amount */}
                <Card className="border-0 bg-light mb-3">
                    <CardBody className="p-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="text-muted font-size-13">Số tiền thanh toán:</span>
                            <h5 className="mb-0 text-primary fw-bold">{formatCurrency(amount)}</h5>
                        </div>
                        <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted font-size-12">Số suất ăn:</span>
                            <span className="font-size-13">{bookingCount} suất</span>
                        </div>
                    </CardBody>
                </Card>

                {/* Transfer Info */}
                <Card className="border mb-3">
                    <CardBody className="p-3">
                        <h6 className="font-size-14 mb-3 text-uppercase text-muted">
                            Thông tin chuyển khoản
                        </h6>

                        <div className="mb-2">
                            <small className="text-muted d-block">Nội dung chuyển khoản:</small>
                            <div className="d-flex align-items-center gap-2">
                                <code className="bg-light px-2 py-1 rounded flex-grow-1">
                                    {content}
                                </code>
                                <Button
                                    color="link"
                                    size="sm"
                                    className="p-0 text-primary"
                                    onClick={() => handleCopy(content, 'nội dung')}
                                    title="Sao chép"
                                >
                                    <i className="ri-file-copy-line font-size-16"></i>
                                </Button>
                            </div>
                        </div>

                        <div className="mb-2">
                            <small className="text-muted d-block">Mã giao dịch:</small>
                            <code className="font-size-12">{transactionId}</code>
                        </div>
                    </CardBody>
                </Card>

                {/* Instructions */}
                <div className="alert alert-info mb-0" role="alert">
                    <i className="ri-information-line me-2"></i>
                    <strong>Hướng dẫn:</strong> Mở app ngân hàng, chọn <strong>Quét mã QR</strong> và quét ảnh trên để chuyển khoản tự động.
                    Sau khi chuyển khoản thành công, vui lòng chờ Admin xác nhận và duyệt yêu cầu.
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="primary" onClick={onCancel}>
                    Đóng
                </Button>
            </ModalFooter>
        </Modal>
    );
};

PayMealConfirmModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    meals: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        dishNames: PropTypes.string,
        shiftName: PropTypes.string,
        bookingDate: PropTypes.string,
        quantity: PropTypes.number,
        totalPrice: PropTypes.number.isRequired,
    })).isRequired,
    totalAmount: PropTypes.number.isRequired,
    qrData: PropTypes.shape({
        transactionId: PropTypes.string,
        amount: PropTypes.number,
        bookingCount: PropTypes.number,
        content: PropTypes.string,
        qrImage: PropTypes.string,
        qrLink: PropTypes.string,
    }),
    onConfirm: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    isLoading: PropTypes.bool,
};

PayMealConfirmModal.defaultProps = {
    qrData: null,
    isLoading: false,
};

export default PayMealConfirmModal;
