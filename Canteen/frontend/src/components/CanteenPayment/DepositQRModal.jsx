import React from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Badge, Card, CardBody } from 'reactstrap';
import PropTypes from 'prop-types';
import { formatCurrency } from '../../utils/format';

const DepositQRModal = ({ isOpen, toggle, depositData, onCopyContent }) => {
    if (!depositData) return null;

    const { amount, qrUrl, addInfo, status, bankName, accountNo, accountName } = depositData;

    const handleCopy = () => {
        if (onCopyContent) {
            onCopyContent(addInfo, 'nội dung chuyển khoản');
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="md">
            <ModalHeader toggle={toggle}>
                Yêu cầu nạp tiền thành công
            </ModalHeader>
            <ModalBody>
                <div className="text-center mb-3">
                    <Badge color="warning" className="px-3 py-2 font-size-13">
                        <i className="ri-time-line me-1"></i>
                        {status === 'PENDING' ? 'Chờ duyệt' : status}
                    </Badge>
                </div>

                {/* QR Code */}
                {qrUrl && (
                    <div className="text-center mb-4">
                        <img
                            src={qrUrl}
                            alt="QR Code"
                            style={{
                                maxWidth: '280px',
                                width: '100%',
                                border: '2px solid #e9ecef',
                                borderRadius: '8px',
                                padding: '10px'
                            }}
                        />
                    </div>
                )}

                {/* Amount */}
                <Card className="border-0 bg-light mb-3">
                    <CardBody className="p-3">
                        <div className="d-flex justify-content-between align-items-center">
                            <span className="text-muted font-size-13">Số tiền nạp:</span>
                            <h5 className="mb-0 text-primary fw-bold">{formatCurrency(amount)}</h5>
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
                            <small className="text-muted d-block">Ngân hàng:</small>
                            <strong>{bankName}</strong>
                        </div>

                        <div className="mb-2">
                            <small className="text-muted d-block">Số tài khoản:</small>
                            <strong>{accountNo}</strong>
                        </div>

                        <div className="mb-2">
                            <small className="text-muted d-block">Chủ tài khoản:</small>
                            <strong>{accountName}</strong>
                        </div>

                        <div className="mb-2">
                            <small className="text-muted d-block">Nội dung chuyển khoản:</small>
                            <div className="d-flex align-items-center gap-2">
                                <code className="bg-light px-2 py-1 rounded flex-grow-1">
                                    {addInfo}
                                </code>
                                <Button
                                    color="link"
                                    size="sm"
                                    className="p-0 text-primary"
                                    onClick={handleCopy}
                                    title="Sao chép"
                                >
                                    <i className="ri-file-copy-line font-size-16"></i>
                                </Button>
                            </div>
                        </div>
                    </CardBody>
                </Card>

                {/* Instructions */}
                <div className="alert alert-info mb-0" role="alert">
                    <i className="ri-information-line me-2"></i>
                    <strong>Hướng dẫn:</strong> Quét mã QR hoặc chuyển khoản theo thông tin trên.
                    Sau khi chuyển khoản thành công, vui lòng chờ Admin xác nhận và duyệt yêu cầu.
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="primary" onClick={toggle}>
                    Đóng
                </Button>
            </ModalFooter>
        </Modal>
    );
};

DepositQRModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    toggle: PropTypes.func.isRequired,
    depositData: PropTypes.shape({
        id: PropTypes.string,
        amount: PropTypes.number.isRequired,
        qrUrl: PropTypes.string,
        addInfo: PropTypes.string.isRequired,
        status: PropTypes.string.isRequired,
        bankName: PropTypes.string,
        accountNo: PropTypes.string,
        accountName: PropTypes.string,
    }),
    onCopyContent: PropTypes.func,
};

export default DepositQRModal;
