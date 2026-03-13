import React, { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency } from '../../../utils/format';

/**
 * ApproveRejectModal - Modal for approving or rejecting payment transactions
 * Displays transaction details and allows admin to add notes
 */
const ApproveRejectModal = ({ isOpen, transaction, actionType, onConfirm, onCancel, isLoading }) => {
    const [adminNote, setAdminNote] = useState('');

    const handleConfirm = () => {
        onConfirm(adminNote);
        setAdminNote(''); // Reset after confirm
    };

    const handleCancel = () => {
        setAdminNote(''); // Reset on cancel
        onCancel();
    };

    if (!transaction) return null;

    const isApprove = actionType === 'SUCCESS';
    const title = isApprove ? 'Duyệt giao dịch' : 'Từ chối giao dịch';
    const confirmText = isApprove ? 'Xác nhận duyệt' : 'Xác nhận từ chối';
    const variant = isApprove ? 'success' : 'danger';
    const icon = isApprove ? 'ri-checkbox-circle-line' : 'ri-close-circle-line';

    return (
        <Modal isOpen={isOpen} toggle={handleCancel} centered size="lg">
            <ModalHeader toggle={handleCancel}>
                <i className={`${icon} text-${variant} me-2`}></i>
                {title}
            </ModalHeader>
            <ModalBody>
                <div className="mb-4">
                    <h6 className="text-muted mb-3">Thông tin giao dịch</h6>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Mã giao dịch</div>
                            <div className="fw-semibold">{transaction.id}</div>
                        </div>
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Mã nhân viên</div>
                            <div className="fw-semibold">{transaction.employeeCode || '--'}</div>
                        </div>
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Tên nhân viên</div>
                            <div className="fw-semibold">{transaction.fullName || '--'}</div>
                        </div>
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Email</div>
                            <div className="fw-semibold">{transaction.email || '--'}</div>
                        </div>
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Số tiền</div>
                            <div className="fw-bold text-primary" style={{ fontSize: '1.1rem' }}>
                                {formatCurrency(transaction.amount)}
                            </div>
                        </div>
                        <div className="col-md-6 mb-3">
                            <div className="text-muted small">Ngày tạo</div>
                            <div className="fw-semibold">
                                {transaction.createdAt
                                    ? new Date(transaction.createdAt).toLocaleString('vi-VN')
                                    : '--'}
                            </div>
                        </div>
                        {transaction.description && (
                            <div className="col-12 mb-3">
                                <div className="text-muted small">Mô tả</div>
                                <div className="fw-semibold">{transaction.description}</div>
                            </div>
                        )}
                    </div>
                </div>

                <FormGroup>
                    <Label for="adminNote">
                        Ghi chú của Admin <span className="text-muted">(không bắt buộc)</span>
                    </Label>
                    <Input
                        type="textarea"
                        id="adminNote"
                        rows="3"
                        placeholder={isApprove
                            ? "Nhập ghi chú khi duyệt (ví dụ: Đã xác nhận thanh toán)"
                            : "Nhập lý do từ chối (ví dụ: Thông tin không hợp lệ)"}
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                        disabled={isLoading}
                    />
                </FormGroup>

                <div className={`alert alert-${variant} mt-3`}>
                    <i className={`${icon} me-2`}></i>
                    {isApprove
                        ? 'Bạn có chắc chắn muốn duyệt giao dịch này? Số tiền sẽ được cộng vào ví người dùng.'
                        : 'Bạn có chắc chắn muốn từ chối giao dịch này? Giao dịch sẽ không được xử lý.'}
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={handleCancel} disabled={isLoading}>
                    Hủy
                </Button>
                <Button color={variant} onClick={handleConfirm} disabled={isLoading}>
                    {isLoading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Đang xử lý...
                        </>
                    ) : (
                        confirmText
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

ApproveRejectModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    transaction: PropTypes.object,
    actionType: PropTypes.oneOf(['SUCCESS', 'FAILED']).isRequired,
    onConfirm: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    isLoading: PropTypes.bool,
};

ApproveRejectModal.defaultProps = {
    isLoading: false,
};

export default ApproveRejectModal;
